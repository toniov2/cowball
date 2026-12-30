import { Rng } from './core/rng';
import { FixedStepLoop } from './core/loop';
import { Fsm } from './core/fsm';
import { GAME_STATES, isGameState, type GameState } from './core/game-states';
import { migrate } from './save/migrations';
import { listHistory, readLatest, writeSnapshot } from './save/storage';
import { initI18n, t } from './i18n';
import { Profiler } from './perf/profiler';
import { recommendTier, type Tier } from './perf/quality';
import { createSimClient } from './workers';
import { runJob } from './sim/tournament';
import { createCowballEngine, type CowballEngineApi } from './engine';
import type { CoreBridgeApi, CowballModulesRegistry } from './modules/bridge';
import * as traitsMod from './modules/traits';
import * as settingsMod from './modules/settings';
import { createCareerModule } from './modules/career';
import { createUtModule } from './modules/ut';
import { createNetModule, type NetRuntimeHooks } from './modules/net';
import { createModesModule } from './modules/modes';
import { createReplayModule } from './modules/replay';
import * as i18nDictMod from './modules/i18n-dict';
import { createCowballAssetAudio } from './modules/audio-assets';
import * as matchTelemetryMod from './core/matchTelemetry';
import * as cameraRigMod from './core/camera-rig';
import * as lodQualityMod from './core/lod-quality';
import * as cowRigMod from './core/cow-rig';
import * as loadingScreensMod from './core/loading-screens';
import * as gpuProfileMod from './core/gpu-profile';
import * as proceduralMaterialsMod from './core/procedural-materials';

interface LegacyHook {
  renderer?: { info?: unknown };
  onState?: (from: string, to: string) => void;
  onSave?: (payload: string) => void;
  onFrame?: (ms: number) => void;
}
type Win = Window & {
  CowballV2Hook?: LegacyHook;
  Cowball2?: unknown;
  CowballEngine?: CowballEngineApi;
  CowballModules?: CowballModulesRegistry & {
    attachNetHooks?: (hooks: NetRuntimeHooks) => void;
  };
  CowballTest?: { state: string; settings(): { lang?: string; gfx?: string } };
  __cbErrors?: unknown[];
  __cbBootStarted?: boolean;
};
const w = window as Win;
w.__cbBootStarted = true;

const log = (e: unknown) => {
  (w.__cbErrors ??= []).push(String(e));
};
const fsm = new Fsm<GameState>('menu');
const profiler = new Profiler();
const engine = createCowballEngine();
w.CowballEngine = engine;
const hook: LegacyHook = (w.CowballV2Hook ??= {});
const saveStatus = { mirrored: 0, rejected: 0, lastError: '' as string, restored: false };

const simRng = new Rng(0x434f5742);
const fxRng = new Rng(0x9e3779b9);

let coreApi: CoreBridgeApi | null = null;
let netHooks: NetRuntimeHooks | null = null;

const careerMod = createCareerModule(() => coreApi, simRng);
const utMod = createUtModule(() => coreApi, simRng);
const netMod = createNetModule(() => netHooks);
const modesMod = createModesModule(
  () => coreApi,
  (coins, reason) => utMod.addRewardCoins(coins, reason),
);
const replayMod = createReplayModule();
const audioAssetsMod = createCowballAssetAudio(() => coreApi?.getSettings() ?? {});

const allActions: Record<string, (d?: Record<string, unknown>) => unknown> = {
  ...careerMod.actions,
  ...utMod.actions,
  ...netMod.actions,
  ...modesMod.actions,
};

let utIntervalId = 0;

const registry: CowballModulesRegistry & { attachNetHooks: (hooks: NetRuntimeHooks) => void } = {
  ready: true,
  rng: {
    sim: simRng,
    fx: fxRng,
    reseed(seed: number) {
      simRng.state = Number(seed) >>> 0 || 1;
    },
    next() {
      return simRng.next();
    },
    fxNext() {
      return fxRng.next();
    },
  },
  createFixedLoop(stepSec = 1 / 60) {
    return new FixedStepLoop({ step: stepSec, maxFrame: 0.08, maxSteps: 3 });
  },
  traits: traitsMod as unknown as Record<string, unknown>,
  settings: settingsMod as unknown as Record<string, unknown>,
  career: careerMod as unknown as Record<string, unknown>,
  ut: utMod as unknown as Record<string, unknown>,
  net: netMod as unknown as Record<string, unknown>,
  modes: modesMod as unknown as Record<string, unknown>,
  replay: replayMod as unknown as Record<string, unknown>,
  i18nDict: i18nDictMod as unknown as Record<string, unknown>,
  audioAssets: audioAssetsMod as unknown as Record<string, unknown>,
  matchTelemetry: matchTelemetryMod as unknown as Record<string, unknown>,
  cameraRig: cameraRigMod as unknown as Record<string, unknown>,
  lodQuality: lodQualityMod as unknown as Record<string, unknown>,
  cowRig: cowRigMod as unknown as Record<string, unknown>,
  loadingScreens: loadingScreensMod as unknown as Record<string, unknown>,
  gpuProfile: gpuProfileMod as unknown as Record<string, unknown>,
  proceduralMaterials: proceduralMaterialsMod as unknown as Record<string, unknown>,
  core: null,
  attachCore(api: CoreBridgeApi) {
    coreApi = api;
    registry.core = api;
    utMod.ensureUt();
    audioAssetsMod.preloadCoreSfx();
    if (!utIntervalId) {
      utIntervalId = window.setInterval(() => {
        if (!document.hidden) utMod.tickBackground();
      }, 2000);
    }
    window.setTimeout(() => netMod.tryAutoJoinUrl(), 80);
  },
  attachNetHooks(hooks: NetRuntimeHooks) {
    netHooks = hooks;
  },
  actions: allActions,
};

w.CowballModules = registry;
window.dispatchEvent(new Event('cowball-modules-ready'));

document.addEventListener('input', (e) => {
  careerMod.onDocumentChange(e);
  utMod.onDocumentInput(e);
  netMod.onDocumentInput(e);
  modesMod.onDocumentInput(e);
});

document.addEventListener('change', (e) => {
  careerMod.onDocumentChange(e);
  utMod.onDocumentChange(e);
  netMod.onDocumentChange(e);
  modesMod.onDocumentChange(e);
});

document.addEventListener('keydown', (e) => {
  netMod.onDocumentKeydown(e);
});

hook.onState = (_from, to) => {
  if (isGameState(to)) fsm.observe(to);
};
hook.onFrame = (ms) => {
  profiler.recordFrame(ms);
};
hook.onSave = (payload) => {
  const r = migrate(
    (() => {
      try {
        return JSON.parse(payload);
      } catch {
        return null;
      }
    })(),
  );
  if (!r.ok) {
    saveStatus.rejected++;
    saveStatus.lastError = r.error;
    log('save rejected: ' + r.error);
    return;
  }
  writeSnapshot(JSON.stringify(r.save)).then(() => {
    saveStatus.mirrored++;
  }, log);
};
if (w.CowballTest && isGameState(w.CowballTest.state)) fsm.observe(w.CowballTest.state);

async function restoreIfLost(): Promise<void> {
  let has = false;
  let alreadyRestored = false;
  try {
    has = !!localStorage.getItem('cowball');
    alreadyRestored = !!sessionStorage.getItem('cb2-restored');
  } catch {
    return;
  }
  if (has || alreadyRestored) return;
  const snap = await readLatest();
  if (!snap) return;
  try {
    localStorage.setItem('cowball', snap.json);
    sessionStorage.setItem('cb2-restored', '1');
  } catch {
    return;
  }
  saveStatus.restored = true;
  location.reload();
}

const sim = createSimClient();

async function boot() {
  profiler.getRenderer = () => hook.renderer as { info?: never } | undefined;
  profiler.start();
  let lang = 'ru';
  try {
    lang = w.CowballTest?.settings().lang ?? 'ru';
    if (!w.CowballTest?.settings().lang && typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem('cowball');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.lang === 'string') lang = parsed.lang;
      }
    }
  } catch {
    // Blocked or corrupt storage gracefully falls back to Russian default.
  }
  await initI18n(lang);
  await restoreIfLost().catch(() => undefined);
}

w.Cowball2 = {
  version: '72.0',
  states: GAME_STATES,
  fsm,
  Rng,
  FixedStepLoop,
  sim: { run: runJob, client: sim },
  engine,
  save: { migrate, readLatest, listHistory, status: saveStatus },
  perf: {
    profiler,
    snapshot: () => profiler.snapshot(),
    recommend: (current?: Tier) =>
      recommendTier(current ?? ((w.CowballTest?.settings().gfx as Tier) || 'ultra'), profiler.stats.report()),
  },
  t,
};

boot().catch(log);

import { writeSnapshot } from '../save/storage';
import { migrate } from '../save/migrations';

const BACKUP_KEY = 'cowball_backup_v31';
const PREIMPORT_KEY = 'cowball_preimport_v31';

export function sanitizeSettings(settings: Record<string, unknown>, def: Record<string, unknown>): void {
  const clampNum = (v: unknown, lo: number, hi: number, fb: number) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : fb;
  };

  if (![3, 5, 11].includes(Number(settings.size))) settings.size = def.size;
  if (!['ru', 'en', 'fr', 'es', 'tr', 'az'].includes(String(settings.lang || ''))) settings.lang = 'ru';
  settings.fourShadows = false;
  if (![0, 1, 2, 4].includes(Number(settings.shadowRate))) settings.shadowRate = 0;
  if (!['auto', 'min', 'low', 'med', 'high', 'ultra', 'custom'].includes(String(settings.gfx || ''))) {
    settings.gfx = def.gfx;
  }
  if (!['off', 'low', 'medium', 'high', 'auto'].includes(String(settings.shadowQ || ''))) {
    settings.shadowQ = def.shadowQ;
  }
  if (![30, 45, 60, 90, 120, 0].includes(Number(settings.fpsCap))) settings.fpsCap = def.fpsCap;

  const ranges: Record<string, [number, number]> = {
    res: [100, 150],
    btn: [70, 140],
    opac: [30, 100],
    vMaster: [0, 100],
    vMusic: [0, 100],
    vSfx: [0, 100],
    vCrowd: [0, 100],
    brightness: [50, 150],
    contrast: [50, 150],
    saturation: [0, 150],
    viewDist: [70, 160],
    cameraFov: [40, 75],
    cameraHeight: [70, 150],
    cameraDistance: [70, 150],
    cameraSmooth: [50, 150],
    weatherIntensity: [0, 150],
    sensitivity: [50, 150],
    deadZone: [0, 40],
  };
  for (const [k, [lo, hi]] of Object.entries(ranges)) {
    settings[k] = clampNum(settings[k], lo, hi, Number(def[k] ?? lo));
  }

  const boolKeys = [
    'dynamicRes', 'powerSave', 'crowdAnimate', 'grassDetail', 'reflections', 'vignette',
    'glow', 'shaderFXV36', 'shaderFXAA', 'cameraShake', 'ballTrail', 'rulesEnabled',
    'minimapV21', 'oneButtonV21', 'localTouchV21', 'commentaryVoiceV21',
    'mutNoOut', 'mutGoldenGoal', 'mutLowGrav', 'mutBigBall', 'mutTurbo',
    'mutSuperCurve', 'mutMagnet', 'coatVariety', 'useCustomForm',
  ];
  for (const k of boolKeys) {
    if (typeof settings[k] !== 'boolean') settings[k] = Boolean(def[k]);
  }

  if (!['float', 'fixed'].includes(String(settings.joyMode || ''))) settings.joyMode = def.joyMode;
  if (!['classic', 'blue', 'gold', 'crimson', 'emerald', 'neon'].includes(String(settings.stadiumSeatPal || ''))) {
    settings.stadiumSeatPal = def.stadiumSeatPal;
  }
  if (!['white', 'gold', 'neon', 'cyan', 'red'].includes(String(settings.stadiumNetColor || ''))) {
    settings.stadiumNetColor = def.stadiumNetColor;
  }
  if (!['classic', 'fireworks', 'smoke', 'neon'].includes(String(settings.stadiumPyro || ''))) {
    settings.stadiumPyro = def.stadiumPyro;
  }
  if (!['cinematic', 'sport', 'neon', 'natural', 'custom'].includes(String(settings.shaderPreset || ''))) {
    settings.shaderPreset = def.shaderPreset;
  }
  if (!['balanced', 'high', 'ultra', 'auto'].includes(String(settings.shaderQuality || ''))) {
    settings.shaderQuality = def.shaderQuality;
  }
  if (!['full', 'reduced', 'off'].includes(String(settings.uiAnim || ''))) settings.uiAnim = def.uiAnim;
  if (!['auto', 'low', 'medium', 'high'].includes(String(settings.stadiumDetail || ''))) {
    settings.stadiumDetail = def.stadiumDetail;
  }
  if (![0, 1, 2].includes(Number(settings.diff))) settings.diff = def.diff;

  if (!Array.isArray(settings.achievementsV21)) settings.achievementsV21 = [];
  if (!Array.isArray(settings.customClubs)) settings.customClubs = [];
  if (!settings.challengeStars || typeof settings.challengeStars !== 'object') settings.challengeStars = {};
  if (!Array.isArray(settings.savedReplays)) settings.savedReplays = [];
  if (!settings.dailyStats || typeof settings.dailyStats !== 'object') {
    settings.dailyStats = { played: 0, bestPoints: 0, lastDate: '' };
  }
  if (!settings.arcadeBest || typeof settings.arcadeBest !== 'object') {
    settings.arcadeBest = { gkSurvival: 0, footTennisWins: 0 };
  }
}

export function loadPersistedSettings(def: Record<string, unknown>): {
  settings: Record<string, unknown>;
  recovered: boolean;
} {
  const settings: Record<string, unknown> = { ...def };
  let recovered = false;

  const tryRead = (key: string): Record<string, unknown> | null => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const res = migrate(parsed);
      return res.ok ? res.save : null;
    } catch {
      return null;
    }
  };

  const main = tryRead('cowball');
  if (main) {
    Object.assign(settings, main);
  } else {
    const backup = tryRead(BACKUP_KEY) || tryRead(PREIMPORT_KEY);
    if (backup) {
      Object.assign(settings, backup);
      recovered = true;
      try {
        localStorage.setItem('cowball', JSON.stringify(backup));
      } catch {
        // ignore storage quota errors
      }
    }
  }

  sanitizeSettings(settings, def);
  return { settings, recovered };
}

export function persistSettings(settings: Record<string, unknown>): boolean {
  try {
    const json = JSON.stringify(settings);
    localStorage.setItem('cowball', json);
    localStorage.setItem(BACKUP_KEY, json);
    void writeSnapshot(json).catch(() => {});
    return true;
  } catch {
    return false;
  }
}

export function exportSettingsJson(settings: Record<string, unknown>): string {
  return JSON.stringify(
    {
      app: 'Cowball',
      version: '1.9.3',
      exportedAt: new Date().toISOString(),
      settings,
    },
    null,
    2,
  );
}

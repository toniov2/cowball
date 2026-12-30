import type { Rng } from '../core/rng';
import type { FixedStepLoop } from '../core/loop';

export type TraitId =
  | 'bulldozer'
  | 'longshot'
  | 'playmaker'
  | 'acrobat'
  | 'firsttouch'
  | 'engine'
  | 'sweeper';

export interface CustomClubDef {
  id: string;
  name: string;
  code: string;
  c1: string;
  c2: string;
  pat: number;
  shield: number;
  emblem: number;
  stadium: string;
  pyro: string;
  spd: number;
  pow: number;
  def: number;
  trait: TraitId;
}

export interface CoreTeamRef {
  id: string;
  name: string;
  code: string;
  c1: number;
  c2: number;
  gk?: number;
  spd: number;
  pow: number;
  def: number;
  pat?: number;
  feat?: string;
  trait?: TraitId;
  league?: string;
  nation?: boolean;
  flag?: string;
  tag?: string;
  tier?: string;
  custom?: boolean;
  crestSvg?: string;
  stadium?: string;
  pyro?: string;
}

export interface MatchResultPayload {
  cfg: Record<string, unknown> & {
    tA?: CoreTeamRef;
    tB?: CoreTeamRef;
    comp?: boolean;
    versus?: boolean;
    ko?: boolean;
    net?: boolean;
    training?: boolean;
    utManaged?: boolean;
    utMode?: string;
    challengeId?: string;
    dailyDate?: string;
    customMode?: 'foottennis' | 'gkSurvival' | string;
    careerCup?: boolean;
    twoLeg?: boolean;
  };
  score: [number, number];
  stats: {
    shots: [number, number];
    on: [number, number];
    saves: [number, number];
    pass: [number, number];
    cross: [number, number];
    poss: [number, number];
    pick: [number, number];
    xg?: [number, number];
    bestStreak?: [number, number];
    steals?: [number, number];
    headers?: [number, number];
    longGoals?: [number, number];
  };
  seed?: number;
  replayLog?: unknown;
}

export interface CoreBridgeApi {
  getSettings: () => Record<string, unknown>;
  saveSettings: () => void;
  getTeams: () => CoreTeamRef[];
  teamById: (id: string) => CoreTeamRef;
  registerCustomClubInTeams: (club: CustomClubDef) => void;
  unregisterCustomClubFromTeams: (id: string) => void;
  setScreen: (name: string | null) => void;
  showScreen: (name: string) => void;
  goHome: () => void;
  enterHub: () => void;
  openTeams: (flow: string) => void;
  launchMatch: (cfg: Record<string, unknown>) => void;
  startMatchNow: (cfg: Record<string, unknown>) => void;
  newComp: (type: string, teamId: string, customSpec?: Record<string, unknown>) => Record<string, unknown>;
  getComp: () => Record<string, unknown> | null;
  setComp: (c: Record<string, unknown> | null) => void;
  openFeatureModal: (id: string, title: string, html: string) => void;
  closeFeatureModal: () => void;
  alertDialog: (msg: string) => void;
  promptDialog: (msg: string, def?: string) => Promise<string | null>;
  toast: (msg: string) => void;
  translate: (s: string) => string;
  translateDom: (el: HTMLElement | null) => void;
  locale: () => string;
  esc: (s: unknown) => string;
  hex: (n: number) => string;
  getState: () => string;
  getMatchCfg: () => Record<string, unknown> | null;
  getCows: () => Array<Record<string, unknown>>;
  applyEnv: (tod: string, weather: string) => void;
  renderHome: () => void;
  playReplayCode: (code: string) => boolean;
  getLastReplayCode: () => string;
}

export interface CowballModulesRegistry {
  ready: boolean;
  rng: {
    sim: Rng;
    fx: Rng;
    reseed: (seed: number) => void;
    next: () => number;
    fxNext: () => number;
  };
  createFixedLoop: (stepSec?: number) => FixedStepLoop;
  traits: Record<string, unknown>;
  settings: Record<string, unknown>;
  career: Record<string, unknown>;
  ut: Record<string, unknown>;
  net: Record<string, unknown>;
  modes: Record<string, unknown>;
  replay: Record<string, unknown>;
  i18nDict: Record<string, unknown>;
  audioAssets: Record<string, unknown>;
  matchTelemetry?: Record<string, unknown>;
  cameraRig?: Record<string, unknown>;
  lodQuality?: Record<string, unknown>;
  cowRig?: Record<string, unknown>;
  loadingScreens?: Record<string, unknown>;
  gpuProfile?: Record<string, unknown>;
  proceduralMaterials?: Record<string, unknown>;
  core: CoreBridgeApi | null;
  attachCore: (api: CoreBridgeApi) => void;
  actions: Record<string, (d?: Record<string, unknown>) => unknown>;
}

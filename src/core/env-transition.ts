import type { TimeOfDay, WeatherKind } from './lighting-sun';

export interface EnvBlendState {
  bg: number;
  fogColor: number;
  fogNear: number;
  fogFar: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  dirColor: number;
  dirIntensity: number;
  rimColor: number;
  rimIntensity: number;
  spotIntensity: number;
  haloOpacity: number;
  lampGlow: number;
  wetness: number;
  snowLevel: number;
  skyZenith: number;
  skyMid: number;
  skyHorizon: number;
  skySunGlow: number;
  duskMix: number;
  nightMix: number;
}

export interface EnvTargetInput {
  tod: TimeOfDay;
  weather: WeatherKind;
  stadiumSkyHex: number;
  stadiumNightHex: number;
  stadiumFogFar: number;
  viewDistPct: number;
  grassDetail: boolean;
  beamBoost: number;
}

export interface StadiumBannerInput {
  mode: string;
  tournamentName?: string;
  stadiumName: string;
  weather: WeatherKind;
  tod: TimeOfDay;
  teamA: string;
  teamB: string;
  scoreA: number;
  scoreB: number;
  clockSec: number;
  half: number;
}

export function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * Frame-rate independent exponential smoothing factor:
 * t = 1 - exp(-lambda * dt)
 */
export function dampFactor(dt: number, ratePerSec = 2.4): number {
  if (!Number.isFinite(dt) || dt <= 0) return 0;
  if (!Number.isFinite(ratePerSec) || ratePerSec <= 0) return 1;
  return 1 - Math.exp(-ratePerSec * Math.min(0.25, dt));
}

export function lerpScalar(cur: number, target: number, alpha: number): number {
  const t = clamp01(alpha);
  return cur + (target - cur) * t;
}

export function lerpHexColor(hexA: number, hexB: number, alpha: number): number {
  const t = clamp01(alpha);
  const rA = (hexA >> 16) & 255;
  const gA = (hexA >> 8) & 255;
  const bA = hexA & 255;
  const rB = (hexB >> 16) & 255;
  const gB = (hexB >> 8) & 255;
  const bB = hexB & 255;
  const r = Math.round(rA + (rB - rA) * t) & 255;
  const g = Math.round(gA + (gB - gA) * t) & 255;
  const b = Math.round(bA + (bB - bA) * t) & 255;
  return (r << 16) | (g << 8) | b;
}

export function computeEnvStateTarget(input: EnvTargetInput): EnvBlendState {
  const isNight = input.tod === 'night';
  const isDusk = input.tod === 'dusk';
  const isFog = input.weather === 'fog';
  const isRain = input.weather === 'rain';
  const isSnow = input.weather === 'snow';

  let bg = isNight ? input.stadiumNightHex : isDusk ? 0x261d40 : input.stadiumSkyHex;
  let fogNear = 70;
  let fogFar = Math.max(80, Math.min(260, input.stadiumFogFar || 170));
  let hemiMul = 1.0;
  let dirMul = 1.0;

  if (isRain) {
    bg = isNight ? 0x101726 : isDusk ? 0x383a54 : 0x62748c;
    fogNear = 28;
    fogFar *= 0.64;
    hemiMul = 0.85;
    dirMul = 0.76;
  } else if (isSnow) {
    bg = isNight ? 0x162238 : isDusk ? 0x5c5372 : 0xbdd2ea;
    fogNear = 36;
    fogFar *= 0.74;
    hemiMul = 0.94;
    dirMul = 0.9;
  } else if (isFog) {
    bg = isNight ? 0x182130 : isDusk ? 0x5b5169 : 0x9aaec2;
    fogNear = 12;
    fogFar *= 0.42;
    hemiMul = 0.72;
    dirMul = 0.62;
  }

  const distMul = Math.max(0.5, Math.min(2.0, (input.viewDistPct || 100) / 100));
  fogFar = Math.round(fogFar * distMul);

  const hemiSky = isNight ? 0x3b4d82 : isDusk ? 0xd9a0b8 : 0xeaf4ff;
  const hemiGround = isNight ? 0x0d1b12 : isDusk ? 0x30241c : 0x285a26;
  const hemiIntensity = (isNight ? 0.44 : isDusk ? 0.52 : 0.66) * hemiMul;
  const dirColor = isNight ? 0xaec8ff : isDusk ? 0xffae6e : 0xfff7e4;
  const dirIntensity = (isNight ? 0.56 : isDusk ? 0.84 : 1.06) * dirMul;
  const rimColor = isNight ? 0x70a2ff : isDusk ? 0xff8c52 : 0x99ccff;
  const rimIntensity = isNight ? 0.52 : isDusk ? 0.46 : 0.34;

  const lamp = isNight ? 1.08 : isDusk ? 0.7 : isRain || isFog ? 0.5 : 0.0;
  const spotIntensity = lamp * 0.74 * (isRain ? 1.15 : 1.0);
  const haloOpacity = lamp * (isRain ? 0.46 : 0.34) * (input.beamBoost || 1);

  const wetness = isRain ? (input.grassDetail ? 0.88 : 0.48) : isSnow ? 0.14 : 0;
  const snowLevel = isSnow ? 0.76 : 0;

  return {
    bg,
    fogColor: bg,
    fogNear,
    fogFar,
    hemiSky,
    hemiGround,
    hemiIntensity,
    dirColor,
    dirIntensity,
    rimColor,
    rimIntensity,
    spotIntensity,
    haloOpacity,
    lampGlow: Math.min(1.2, lamp),
    wetness,
    snowLevel,
    skyZenith: isNight ? 0x030714 : isDusk ? 0x262968 : 0x1d68d8,
    skyMid: isNight ? 0x0b1636 : isDusk ? 0xd15d7c : 0x62b6ff,
    skyHorizon: isNight ? 0x1f3366 : isDusk ? 0xffa463 : 0xd4ecff,
    skySunGlow: isNight ? 0x89b8ff : isDusk ? 0xff8c42 : 0xfff1cc,
    duskMix: isDusk ? 1.0 : 0.0,
    nightMix: isNight ? 1.0 : isDusk ? 0.2 : 0.0,
  };
}

export function stepEnvState(
  current: EnvBlendState,
  target: EnvBlendState,
  dt: number,
  ratePerSec = 2.4,
): EnvBlendState {
  const a = dampFactor(dt, ratePerSec);
  if (a <= 0) return current;
  return {
    bg: lerpHexColor(current.bg, target.bg, a),
    fogColor: lerpHexColor(current.fogColor, target.fogColor, a),
    fogNear: lerpScalar(current.fogNear, target.fogNear, a),
    fogFar: lerpScalar(current.fogFar, target.fogFar, a),
    hemiSky: lerpHexColor(current.hemiSky, target.hemiSky, a),
    hemiGround: lerpHexColor(current.hemiGround, target.hemiGround, a),
    hemiIntensity: lerpScalar(current.hemiIntensity, target.hemiIntensity, a),
    dirColor: lerpHexColor(current.dirColor, target.dirColor, a),
    dirIntensity: lerpScalar(current.dirIntensity, target.dirIntensity, a),
    rimColor: lerpHexColor(current.rimColor, target.rimColor, a),
    rimIntensity: lerpScalar(current.rimIntensity, target.rimIntensity, a),
    spotIntensity: lerpScalar(current.spotIntensity, target.spotIntensity, a),
    haloOpacity: lerpScalar(current.haloOpacity, target.haloOpacity, a),
    lampGlow: lerpScalar(current.lampGlow, target.lampGlow, a),
    wetness: lerpScalar(current.wetness, target.wetness, a),
    snowLevel: lerpScalar(current.snowLevel, target.snowLevel, a),
    skyZenith: lerpHexColor(current.skyZenith, target.skyZenith, a),
    skyMid: lerpHexColor(current.skyMid, target.skyMid, a),
    skyHorizon: lerpHexColor(current.skyHorizon, target.skyHorizon, a),
    skySunGlow: lerpHexColor(current.skySunGlow, target.skySunGlow, a),
    duskMix: lerpScalar(current.duskMix, target.duskMix, a),
    nightMix: lerpScalar(current.nightMix, target.nightMix, a),
  };
}

/**
 * Prevents the pass-receiver coat bug:
 * Only explicit captain-customized coats (av.customCoat === true and non-default)
 * may override the cow's procedural coat color. Passing or switching control
 * between teammates must NEVER swap or bleach another cow's fur to default white.
 */
export function shouldEnableCustomCoatFlag(coatHex: string | undefined | null, defaultHex = '#d8dce2'): boolean {
  if (!coatHex || typeof coatHex !== 'string') return false;
  return coatHex.trim().toLowerCase() !== defaultHex.trim().toLowerCase();
}

export function resolveEffectiveCowCoat(options: {
  baseCoatHex: string;
  isCaptainAvatar: boolean;
  avatarCoatHex?: string | null;
  avatarCustomCoat?: boolean;
  coatVarietyEnabled: boolean;
  defaultCoatHex?: string;
}): string {
  const def = (options.defaultCoatHex || '#d8dce2').toLowerCase();
  if (
    options.isCaptainAvatar &&
    options.avatarCustomCoat === true &&
    options.avatarCoatHex &&
    options.avatarCoatHex.trim().toLowerCase() !== def
  ) {
    return options.avatarCoatHex;
  }
  if (!options.coatVarietyEnabled && options.baseCoatHex) {
    return options.baseCoatHex;
  }
  return options.baseCoatHex || def;
}

export function formatStadiumBannerTitle(input: StadiumBannerInput): {
  championshipLine: string;
  matchLine: string;
  metaLine: string;
} {
  const modeLabelMap: Record<string, string> = {
    tournament: 'COWBALL CHAMPIONS CUP',
    league: 'COWBALL PREMIER LEAGUE',
    career: 'COWBALL CAREER LEAGUE',
    ut: 'ULTIMATE HERD CHAMPIONS',
    blitz: 'COWBALL BLITZ SERIES',
    penalties: 'PENALTY SHOOTOUT CUP',
    training: 'PRE-MATCH TRAINING',
    exhibition: 'COWBALL PRO CHAMPIONSHIP',
  };
  const customTitle = (input.tournamentName || '').trim().toUpperCase();
  const championshipLine = customTitle || modeLabelMap[input.mode] || 'COWBALL PRO CHAMPIONSHIP';
  const matchLine = `${input.teamA}  ${input.scoreA} : ${input.scoreB}  ${input.teamB}`;
  const mins = Math.max(0, Math.floor(input.clockSec / 60));
  const secs = Math.max(0, Math.floor(input.clockSec % 60));
  const clockStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const halfLabel = input.half >= 2 ? '2H' : '1H';
  const weatherLabels: Record<WeatherKind, string> = {
    clear: 'CLEAR',
    rain: 'RAIN',
    snow: 'SNOW',
    fog: 'FOG',
  };
  const metaLine = `${input.stadiumName.toUpperCase()}  •  ${halfLabel} ${clockStr}  •  ${weatherLabels[input.weather] || 'CLEAR'}`;
  return { championshipLine, matchLine, metaLine };
}

/**
 * EA FC 27 micro-dribble responsiveness: crisp lateral cut responsiveness
 * while preserving authentic cow sprint momentum and wet-turf grip penalties.
 */
export function computeFc27DribbleTurn(options: {
  speed: number;
  maxSpeed: number;
  dotDesired: number;
  wetness: number;
  agileAttr: number;
}): { cutAssist: number; stepLenMul: number } {
  const spRatio = clamp01(options.speed / Math.max(0.1, options.maxSpeed));
  const sharpTurn = clamp01((0.45 - options.dotDesired) * 0.9);
  const wetPenalty = 1 - clamp01(options.wetness) * 0.16;
  const agilityBoost = 0.9 + clamp01(options.agileAttr) * 0.35;
  const cutAssist = clamp01((0.35 + sharpTurn * 0.65) * agilityBoost * wetPenalty * (1 - spRatio * 0.25));
  const stepLenMul = 0.88 + spRatio * 0.22 - sharpTurn * 0.14;
  return { cutAssist, stepLenMul };
}

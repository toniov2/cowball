export type GfxTier = 'low' | 'med' | 'high' | 'ultra';
export type CowLodTier = 0 | 1 | 2;
export type StadiumLodTier = 0 | 1 | 2 | 3;

export interface PerformanceBudgetInput {
  gfxTier: GfxTier | string;
  isTouch: boolean;
  isSoftwareGl: boolean;
  powerSave: boolean;
  autoPerfTier: number;
  resPct: number;
  shaderFxOn: boolean;
  fxaaOn: boolean;
  gpuMsaaCap?: 0 | 2 | 4;
  gpuShadowCap?: number;
  gpuAllowAoDof?: boolean;
}

export interface PerformanceBudgets {
  tier: GfxTier;
  dprCap: number;
  effectivePixelRatioScale: number;
  shadowEnabled: boolean;
  shadowMapSize: number;
  shadowSkipInterval: number;
  msaaSamples: 0 | 2 | 4;
  fxaaFallback: boolean;
  bloomPasses: 0 | 1 | 2;
  aoEnabled: boolean;
  dofEnabled: boolean;
  grassCount: number;
  grassShaderTier: 0 | 1 | 2;
  skyFastMode: boolean;
  particleScale: number;
  crowdLevel: 0 | 1 | 2 | 3;
  usePmrem: boolean;
  mistEnabled: boolean;
  dugoutAnimStride: number;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function normalizeGfxTier(tier: string | undefined | null): GfxTier {
  if (tier === 'low' || tier === 'med' || tier === 'high' || tier === 'ultra') return tier;
  return 'med';
}

/**
 * 3-tier per-cow LOD selector:
 * 0 = Full detail (iris/eyelids/jaw/ear-tags/hoof-cleats/tail-tip)
 * 1 = Medium detail (hides tiny facial/jaw micro-parts, keeps silhouette & kits crisp)
 * 2 = Far detail (hides ears, hoof accents, tail-tip, skips facial bone math)
 */
export function computeCowLodTier(
  distSq: number,
  gfxTier: GfxTier | string,
  autoLodTier = 0,
  isTouch = false,
): CowLodTier {
  const tier = normalizeGfxTier(gfxTier);
  const auto = Math.max(0, Math.floor(autoPerfTierClamp(autoLodTier)));
  if (!Number.isFinite(distSq) || distSq < 0) return tier === 'low' ? 2 : 1;

  if (tier === 'low' || auto >= 2) {
    return distSq > 140 ? 2 : 1;
  }

  if (tier === 'med' || auto === 1 || isTouch) {
    if (distSq > 400) return 2;
    if (distSq > (isTouch ? 140 : 180)) return 1;
    return 0;
  }

  if (tier === 'high') {
    if (distSq > 640) return 2;
    if (distSq > 260) return 1;
    return 0;
  }

  // ultra desktop
  if (distSq > 900) return 2;
  if (distSq > 360) return 1;
  return 0;
}

function autoPerfTierClamp(v: number): number {
  return Number.isFinite(v) ? clamp(v, 0, 3) : 0;
}

/**
 * 2-tier soccer ball LOD selector (0 = 28x22 high detail sphere, 1 = 14x10 far sphere).
 */
export function computeBallLodTier(
  distSq: number,
  gfxTier: GfxTier | string,
  autoLodTier = 0,
  isTouch = false,
): 0 | 1 {
  const tier = normalizeGfxTier(gfxTier);
  const auto = Math.floor(autoPerfTierClamp(autoLodTier));
  if (!Number.isFinite(distSq) || distSq < 0) return tier === 'low' ? 1 : 0;
  if (tier === 'low' || auto >= 2) return distSq > 180 ? 1 : 0;
  if (tier === 'med' || auto === 1 || isTouch) return distSq > 340 ? 1 : 0;
  return distSq > 540 ? 1 : 0;
}

export interface CrowdLodState {
  count: number;
  showHorns: boolean;
  showEars: boolean;
  showMuzzles: boolean;
  showScarves: boolean;
}

/**
 * Dynamic crowd LOD state controlling both visible spectator count and micro-feature visibility
 * based on camera altitude, distance, quality tier, and auto-perf level.
 */
export function computeCrowdLodState(
  camHeight: number,
  gfxTier: GfxTier | string,
  autoLodTier = 0,
  totalCount = 0,
  isTouch = false,
): CrowdLodState {
  const tier = normalizeGfxTier(gfxTier);
  const auto = Math.floor(autoPerfTierClamp(autoLodTier));
  const total = Math.max(0, Math.floor(Number(totalCount) || 0));
  const h = Number.isFinite(camHeight) ? Math.max(0, camHeight) : 16;
  let density = 1.0;
  if (tier === 'low' || auto >= 2) density = 0.55;
  else if (tier === 'med' || auto === 1 || isTouch) density = h > 22 ? 0.72 : 0.88;
  else if (h > 25) density = 0.86;
  const veryFar = h > 24.5;
  const showEars = tier !== 'low' && auto < 2 && h < 23.5;
  const showHorns = tier !== 'low' && auto < 2 && !veryFar && !(isTouch && tier === 'med' && h > 16);
  const showMuzzles = tier !== 'low' && auto < 2 && h < 23.5;
  const showScarves = auto < 2 && (tier === 'high' || tier === 'ultra' || h < 17) && !veryFar;
  return {
    count: Math.min(total, Math.max(0, Math.round(total * density))),
    showHorns,
    showEars,
    showMuzzles,
    showScarves,
  };
}

/**
 * 4-tier stadium sector micro-detail LOD selector.
 * Maps camera-to-sector squared distance & quality preset to max visible detail level:
 * Sector children tagged with userData.cbLodMax (0..3) remain visible when cbLodMax <= maxAllowed.
 * Returns maxAllowed detail tier (3 = show all details down to screws/drainage, 0 = primary structural only).
 */
export function computeStadiumMaxDetailLevel(
  distSq: number,
  gfxTier: GfxTier | string,
  autoLodTier = 0,
  isTouch = false,
): StadiumLodTier {
  const tier = normalizeGfxTier(gfxTier);
  const auto = Math.floor(autoPerfTierClamp(autoLodTier));
  const dSq = Number.isFinite(distSq) ? Math.max(0, distSq) : 9999;

  if (tier === 'low' || auto >= 2) {
    return dSq < 340 ? 1 : 0;
  }
  if (tier === 'med' || auto === 1 || (isTouch && tier === 'high')) {
    if (dSq < 300) return 3;
    if (dSq < 680) return 2;
    if (dSq < 1250) return 1;
    return 0;
  }
  if (dSq < 460) return 3;
  if (dSq < 960) return 2;
  if (dSq < 1750) return 1;
  return 0;
}

/**
 * Unified performance, anti-aliasing, shadow, and particle budgets tailored for smooth
 * mobile & desktop frame pacing without muddy visuals.
 */
export function computePerformanceBudgets(input: PerformanceBudgetInput): PerformanceBudgets {
  const baseTier = normalizeGfxTier(input.gfxTier);
  const auto = Math.floor(autoPerfTierClamp(input.autoPerfTier));
  const isSw = Boolean(input.isSoftwareGl);
  const isTouch = Boolean(input.isTouch);
  const powerSave = Boolean(input.powerSave);
  const resPct = Number.isFinite(input.resPct) ? clamp(input.resPct, 50, 125) : 100;

  let tier: GfxTier = baseTier;
  if (powerSave && tier === 'ultra') tier = 'high';
  if (powerSave && tier === 'high') tier = 'med';

  let dprCap = 1.0;
  if (!isSw && !powerSave) {
    if (tier === 'ultra') dprCap = isTouch ? 1.15 : 1.35;
    else if (tier === 'high') dprCap = isTouch ? 1.05 : 1.2;
    else if (tier === 'med') dprCap = 1.0;
    else dprCap = 1.0;
  }
  if (auto >= 1 && dprCap > 1.0) {
    dprCap = Math.max(1.0, Number((dprCap - auto * 0.15).toFixed(2)));
  }

  const effectivePixelRatioScale = Number(((resPct / 100) * (auto >= 2 ? 0.85 : 1)).toFixed(3));

  const shadowEnabled = !isSw && !powerSave && tier !== 'low' && auto < 2;
  const rawShadowSize = !shadowEnabled
    ? 512
    : tier === 'ultra' && !isTouch
      ? 1024
      : tier === 'high' && !isTouch
        ? 1024
        : 768;
  const shadowMapSize =
    input.gpuShadowCap && input.gpuShadowCap > 0
      ? Math.min(rawShadowSize === 1024 && input.gpuShadowCap >= 2048 && tier === 'ultra' ? 2048 : rawShadowSize, input.gpuShadowCap)
      : rawShadowSize;
  const shadowSkipInterval = !shadowEnabled ? 0 : isTouch ? (tier === 'ultra' ? 2 : 3) : tier === 'med' ? 2 : 1;

  const wantsAA = Boolean(input.fxaaOn) && !isSw && !powerSave;
  let msaaSamples: 0 | 2 | 4 = 0;
  if (wantsAA && tier !== 'low' && auto < 2) {
    if ((tier === 'ultra' || tier === 'high') && !isTouch && auto === 0) msaaSamples = 4;
    else msaaSamples = 2;
  }
  if (input.gpuMsaaCap !== undefined) {
    msaaSamples = Math.min(msaaSamples, input.gpuMsaaCap) as 0 | 2 | 4;
  }

  const fxaaFallback = Boolean(input.fxaaOn) && msaaSamples === 0 && !isSw;

  const fxActive = Boolean(input.shaderFxOn) && !isSw && !powerSave && tier !== 'low' && auto < 2;
  const bloomPasses: 0 | 1 | 2 = !fxActive ? 0 : tier === 'ultra' && !isTouch && auto === 0 ? 2 : 1;
  const allowGpuAoDof = input.gpuAllowAoDof !== undefined ? Boolean(input.gpuAllowAoDof) : true;
  const aoEnabled = fxActive && allowGpuAoDof && tier === 'ultra' && !isTouch && auto === 0;
  const dofEnabled = fxActive && allowGpuAoDof && tier === 'ultra' && !isTouch && auto === 0;

  let grassCount = 0;
  if (tier === 'ultra') grassCount = isTouch ? 3600 : 8800;
  else if (tier === 'high') grassCount = isTouch ? 2400 : 5400;
  else if (tier === 'med') grassCount = isTouch ? 1200 : 2600;
  if (powerSave || auto >= 2) grassCount = Math.round(grassCount * 0.55);

  const grassShaderTier: 0 | 1 | 2 = tier === 'low' || auto >= 2 ? 0 : tier === 'med' || isTouch ? 1 : 2;
  const skyFastMode = isSw || powerSave || tier === 'low' || (isTouch && tier === 'med') || auto >= 1;

  let particleScale = 1.0;
  if (tier === 'low' || powerSave) particleScale = 0.25;
  else if (tier === 'med') particleScale = isTouch ? 0.45 : 0.65;
  else if (tier === 'high') particleScale = isTouch ? 0.65 : 0.85;
  if (auto >= 1) particleScale = Math.max(0.25, Number((particleScale * (auto >= 2 ? 0.5 : 0.75)).toFixed(2)));

  const crowdLevel: 0 | 1 | 2 | 3 =
    tier === 'low' || powerSave || auto >= 2 ? 0 : tier === 'med' ? 1 : tier === 'high' || isTouch ? 2 : 3;

  const usePmrem = !isSw && tier !== 'low';
  const mistEnabled = !isSw && !powerSave && tier !== 'low' && !(isTouch && tier === 'med') && auto < 1;
  const dugoutAnimStride = tier === 'low' || powerSave || auto >= 2 ? 0 : isTouch ? (tier === 'med' ? 4 : 2) : 1;

  return {
    tier,
    dprCap,
    effectivePixelRatioScale,
    shadowEnabled,
    shadowMapSize,
    shadowSkipInterval,
    msaaSamples,
    fxaaFallback,
    bloomPasses,
    aoEnabled,
    dofEnabled,
    grassCount,
    grassShaderTier,
    skyFastMode,
    particleScale,
    crowdLevel,
    usePmrem,
    mistEnabled,
    dugoutAnimStride,
  };
}

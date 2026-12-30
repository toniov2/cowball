export interface ViewportFramingInput {
  width: number;
  height: number;
  isTouch: boolean;
  camIdx: number;
  baseFov?: number;
}

export interface ViewportFramingResult {
  aspect: number;
  shortSide: number;
  isCompact: boolean;
  isPortrait: boolean;
  aspectFactor: number;
  mobileDistScale: number;
  mobileHeightScale: number;
  fovShift: number;
  effectiveFov: number;
}

export interface PlayCameraInput {
  camIdx: number;
  viewportW: number;
  viewportH: number;
  isTouch: boolean;
  fieldScale: number;
  hx: number;
  hz: number;
  ballX: number;
  ballZ: number;
  playerX: number;
  playerZ: number;
  playerTeam: number;
  hasPlayer: boolean;
  leadX: number;
  leadZ: number;
  heightPct: number;
  distPct: number;
  baseFov: number;
}

export interface PlayCameraTarget {
  px: number;
  py: number;
  pz: number;
  lx: number;
  ly: number;
  lz: number;
  wantFov: number;
  camF: number;
}

// Tuned 5-mode camera presets [height, zDistance]
export const CAMERA_PRESETS: readonly [number, number][] = [
  [19.6, 22.8], // 0: TV broadcast (full-pitch framing with BOTH goals comfortably inside frame)
  [10.8, 10.2], // 1: Dynamic action
  [23.2, 9.6],  // 2: Tactical bird's-eye
  [3.4, 5.6],   // 3: Pro behind-player
  [14.6, 12.6], // 4: Elevated grandstand gantry (clear of south seats/stewards)
];

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function applyDeadzone(current: number, target: number, deadzone: number): number {
  const dz = Math.max(0, Number(deadzone) || 0);
  const delta = target - current;
  if (Math.abs(delta) <= dz) return current;
  return target - Math.sign(delta) * dz;
}

/**
 * Critically-damped spring smoother (exact, frame-rate independent, zero overshoot, C1 smooth).
 * Replaces stick-slip deadzone snapping with silky broadcast camera glides.
 */
export function stepSmoothAxis(
  current: number,
  velocity: number,
  target: number,
  smoothTimeSec: number,
  maxSpeed: number,
  dtSec: number,
  out: { value: number; velocity: number },
): void {
  const dt = clamp(Number(dtSec) || 0, 0, 0.1);
  const st = Math.max(0.02, Number(smoothTimeSec) || 0.25);
  const omega = 2 / st;
  const x = omega * dt;
  const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  let change = current - target;
  const maxChange = Math.max(0.1, Number(maxSpeed) || 100) * st;
  change = clamp(change, -maxChange, maxChange);
  const clampedTarget = current - change;
  const temp = (velocity + omega * change) * dt;
  const newVel = (velocity - omega * temp) * exp;
  let newVal = clampedTarget + (change + temp) * exp;
  // Prevent overshoot past target
  if ((target - current > 0) === (newVal > target)) {
    newVal = target;
    out.velocity = 0;
  } else {
    out.velocity = newVel;
  }
  out.value = newVal;
}

/**
 * Computes responsive aspect & smartphone framing multipliers so cows stay crisp
 * and comfortably sized on both wide mobile landscape (e.g. 844x390) and portrait (390x844).
 */
export function computeViewportFraming(input: ViewportFramingInput): ViewportFramingResult {
  const w = Math.max(240, Number(input.width) || 1280);
  const h = Math.max(240, Number(input.height) || 720);
  const aspect = w / h;
  const shortSide = Math.min(w, h);
  const isPortrait = aspect < 0.96;
  const isCompact = Boolean(input.isTouch) || shortSide <= 560 || (aspect > 1.75 && h <= 560);

  // Never let portrait aspect balloon distance 4x; cap gracefully at 1.48x.
  const aspectFactor = isPortrait
    ? clamp(0.96 + (1.0 - aspect) * 0.72, 1.0, 1.48)
    : 1.0;

  let mobileDistScale = 1.0;
  let mobileHeightScale = 1.0;
  let fovShift = 0;

  if (isCompact) {
    const tCompact = clamp((shortSide - 320) / 260, 0, 1);
    if (isPortrait) {
      mobileDistScale = input.camIdx === 2 ? 0.86 : input.camIdx === 0 ? 0.84 : 0.78;
      mobileHeightScale = input.camIdx === 2 ? 0.90 : input.camIdx === 0 ? 0.96 : 0.80;
      fovShift = input.camIdx === 0 ? clamp((1.0 - aspect) * 28, 6, 16) : -2.0;
    } else {
      // Landscape smartphone: bring broadcast/dynamic/stand cameras noticeably closer
      // and slightly tighten vertical FOV so cows read 50-70% larger in CSS pixels.
      const baseZoom = lerp(0.64, 0.78, tCompact);
      mobileDistScale = input.camIdx === 3 ? 0.88 : input.camIdx === 2 ? 0.78 : baseZoom;
      mobileHeightScale = input.camIdx === 3 ? 0.90 : input.camIdx === 2 ? 0.76 : baseZoom;
      fovShift = input.camIdx === 3 ? -2.0 : -4.8;
    }
  }

  const baseFov = clamp(Number(input.baseFov) || 50, 35, 78);
  const effectiveFov = clamp(baseFov + fovShift, 36, 78);

  return {
    aspect,
    shortSide,
    isCompact,
    isPortrait,
    aspectFactor,
    mobileDistScale,
    mobileHeightScale,
    fovShift,
    effectiveFov,
  };
}

/**
 * Computes play-state camera position, look-at point, and target FOV across all 5 camera modes.
 */
export function computePlayCameraTarget(input: PlayCameraInput): PlayCameraTarget {
  const camIdx = clamp(Math.round(input.camIdx) || 0, 0, CAMERA_PRESETS.length - 1);
  const cm = CAMERA_PRESETS[camIdx] || CAMERA_PRESETS[0];
  const f = clamp(Number(input.fieldScale) || 1, 0.65, 2.2);
  const hScale = clamp((Number(input.heightPct) || 100) / 100, 0.65, 1.6);
  const dScale = clamp((Number(input.distPct) || 100) / 100, 0.65, 1.6);
  const framing = computeViewportFraming({
    width: input.viewportW,
    height: input.viewportH,
    isTouch: input.isTouch,
    camIdx,
    baseFov: input.baseFov,
  });

  const hx = Math.max(8, Number(input.hx) || 18);
  const hz = Math.max(5, Number(input.hz) || 9);
  const bX = Number(input.ballX) || 0;
  const bZ = Number(input.ballZ) || 0;
  const leadX = Number(input.leadX) || 0;
  const leadZ = Number(input.leadZ) || 0;

  if (camIdx === 3 && input.hasPlayer) {
    const gDir = input.playerTeam === 0 ? 1 : -1;
    const fx = Number(input.playerX) || 0;
    const fz = Number(input.playerZ) || 0;
    const bxMix = lerp(fx, bX, 0.24);
    const bzMix = lerp(fz, bZ, 0.28);
    // Keep Pro camera behind player inside stadium bowl (never clipping west/east end stands)
    const rawX = bxMix - gDir * cm[1] * dScale * framing.mobileDistScale;
    const px = clamp(rawX, -hx * f - 1.5, hx * f + 1.5);
    const py = clamp(cm[0] * framing.aspectFactor * hScale * framing.mobileHeightScale * (1 + 0.12 * (f - 1)), 2.3, 6.2);
    const sideOffset = bzMix >= 0 ? -1.15 : 1.35;
    const pz = clamp(bzMix * 0.72 + sideOffset, -hz * f - 0.9, hz * f + 2.8);
    const lx = clamp(lerp(bX, fx + gDir * 10.2, 0.54) + leadX * 0.35, -hx * f - 1.4, hx * f + 1.4);
    const ly = 0.88;
    const lz = clamp(lerp(fz, bZ, 0.44) + leadZ * 0.28, -hz * f * 0.85, hz * f * 0.85);
    return {
      px,
      py,
      pz,
      lx,
      ly,
      lz,
      wantFov: clamp(framing.effectiveFov + 5.5, 40, 82),
      camF: framing.aspectFactor,
    };
  }

  const boxPull = clamp((Math.abs(bX) - hx * 0.56) / Math.max(1, hx * 0.44), 0, 1);
  const baseFollow = camIdx === 1 ? 0.72 : camIdx === 4 ? 0.60 : camIdx === 2 ? 0.34 : 0.22;
  const follow = framing.isCompact ? clamp(baseFollow * 1.18, 0.32, 0.88) : baseFollow;
  const baseLim = camIdx === 1 ? 13.4 : camIdx === 4 ? 11.0 : camIdx === 2 ? 8.2 : 5.2;
  const lim = (framing.isCompact ? baseLim * 1.12 : baseLim) * f;

  const focusX = input.hasPlayer ? lerp(bX, input.playerX, 0.14) : bX;
  const leadScale = camIdx === 0 ? 0.10 : 0.22;
  const tx = clamp((focusX + leadX * leadScale) * follow, -lim, lim);
  const zoomFactor = 1 - boxPull * (camIdx === 0 ? 0.02 : camIdx === 2 ? 0.05 : 0.10);

  let heightMul = framing.aspectFactor * zoomFactor * hScale * framing.mobileHeightScale * (1 + 0.16 * (f - 1));
  let distMul = framing.aspectFactor * zoomFactor * dScale * framing.mobileDistScale * f;

  // Guarantee TV broadcast camera (cam 0) fits BOTH goals horizontally on narrow/4:3/portrait viewports
  if (camIdx === 0) {
    const baseDist = Math.hypot(cm[0] * heightMul, cm[1] * distMul + 0.8);
    const halfTanH = Math.tan((framing.effectiveFov * Math.PI) / 360) * Math.max(0.45, framing.aspect);
    const neededHalfW = (hx * f + 3.2 * f);
    const minDistForGoals = neededHalfW / Math.max(0.30, halfTanH);
    const goalScale = framing.isPortrait
      ? clamp(minDistForGoals / Math.max(1, baseDist), 1.0, 1.48)
      : clamp(minDistForGoals / Math.max(1, baseDist), 1.0, 1.38);
    if (goalScale > 1.001) {
      heightMul *= framing.isPortrait ? goalScale * 1.12 : goalScale;
      distMul *= framing.isPortrait ? Math.min(goalScale, 1.24) : goalScale;
    }
  }

  const py = cm[0] * heightMul;
  const pz = cm[1] * distMul + 0.8 + (framing.isCompact ? clamp(bZ * 0.14, -1.6, 1.6) : 0);

  const depthTrack = (camIdx === 1 || camIdx === 4 || framing.isCompact) ? 0.22 : camIdx === 0 ? 0.08 : 0.14;
  const lz = clamp(0.15 + bZ * depthTrack + leadZ * 0.05, -3.2 * f, 3.4 * f);
  const lx = tx * (camIdx === 0 ? 0.82 : camIdx === 4 ? 0.94 : 0.92) + leadX * (camIdx === 0 ? 0.05 : 0.10);

  return {
    px: tx,
    py,
    pz,
    lx,
    ly: 0.15,
    lz,
    wantFov: framing.effectiveFov,
    camF: framing.aspectFactor,
  };
}

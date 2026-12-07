export interface ShadowBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
  near: number;
  far: number;
}

export interface MateCandidate {
  x: number;
  y: number;
  role?: string;
}

export interface MateSelection<T extends MateCandidate> {
  passMate: T | null;
  openMate: T | null;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

/**
 * Fits the directional light shadow frustum tightly to the visible playing pitch
 * scaled by fieldVisualScale so every shadow-map texel lands on players, goals, and the ball.
 */
export function computePitchShadowBounds(fieldScale: number): ShadowBounds {
  const s = Number.isFinite(fieldScale) ? clamp(fieldScale, 0.65, 1.8) : 1;
  const rx = 19.5 * s;
  const rz = 12.2 * s;
  return {
    left: -rx,
    right: rx,
    top: rz,
    bottom: -rz,
    near: 8,
    far: Math.round(52 + s * 4),
  };
}

/**
 * Returns turf wetness [0..1] used by the grass PBR Fresnel/roughness shader.
 */
export function computeGrassWetness(weather: string, grassDetail: boolean): number {
  if (weather === 'rain') return grassDetail ? 0.88 : 0.42;
  if (weather === 'snow') return grassDetail ? 0.16 : 0;
  return 0;
}

/**
 * Computes corner flag yaw & cloth roll flutter driven by match wind vector and time.
 */
export function computeFlagFlutter(
  windX: number,
  windY: number,
  timeSec: number,
  cornerIdx: number,
  baseFlip = 0,
): { yaw: number; roll: number } {
  const speed = Math.hypot(windX || 0, windY || 0);
  const wAngle = speed > 0.15 ? Math.atan2(-(windY || 0), windX || 0) : baseFlip;
  const flutterAmp = 0.09 + Math.min(0.24, speed * 0.045);
  const phase = timeSec * (3.6 + Math.min(3.4, speed * 0.65)) + cornerIdx * 1.37;
  const yaw = wAngle + Math.sin(phase) * flutterAmp;
  const roll = Math.sin(phase * 1.45 + 0.6) * (0.04 + Math.min(0.08, speed * 0.015));
  return { yaw, roll };
}

/**
 * Detects whether a 2-column menu grid would leave an orphan trailing half-width cell.
 */
export function shouldBalanceLastTile(nonWideCount: number): boolean {
  return nonWideCount > 0 && nonWideCount % 2 === 1;
}

/**
 * Single-pass linear selection of nearest pass option and most open forward teammate.
 * Avoids per-frame array cloning/sorting in the match radar loop.
 */
export function pickNearestAndOpenMate<T extends MateCandidate>(
  mates: readonly T[],
  active: T | null,
  ballX: number,
  ballY: number,
): MateSelection<T> {
  let passMate: T | null = null;
  let openMate: T | null = null;
  let bestPassDistSq = Infinity;
  let bestOpenScore = -Infinity;

  for (let i = 0; i < mates.length; i++) {
    const m = mates[i];
    if (!m || m === active) continue;
    const dx = m.x - ballX;
    const dy = m.y - ballY;
    const distSq = dx * dx + dy * dy;
    if (distSq < bestPassDistSq) {
      bestPassDistSq = distSq;
      passMate = m;
    }
    const openScore = m.x - Math.sqrt(distSq) * 0.25;
    if (openScore > bestOpenScore) {
      bestOpenScore = openScore;
      openMate = m;
    }
  }

  return { passMate, openMate: openMate || passMate };
}

/**
 * Returns true if a corner flag pole has meaningful bend or angular velocity and requires a matrix upload.
 */
export function isCornerPoleDeflected(bx: number, bz: number, vx: number, vz: number): boolean {
  return Math.abs(bx) + Math.abs(bz) + Math.abs(vx) + Math.abs(vz) > 0.0005;
}

/**
 * Attenuates optical screen-space sun flare during steep downward broadcast angles while
 * preserving full lens flare & god-rays when tilted toward the sky or horizon.
 */
export function computeBroadcastSunGlareFactor(camForwardY: number): number {
  const t = clamp((camForwardY + 0.42) / 0.38, 0, 1);
  const smooth = t * t * (3 - 2 * t);
  return 0.12 + 0.88 * smooth;
}

/**
 * Deterministic coat index selection capped to maxCoats so cow geometry caches maximize hits.
 */
export function pickDeterministicCoatIndex(teamId: string, slotIndex: number, maxCoats = 3): number {
  const n = Math.max(1, Math.floor(maxCoats));
  const id = String(teamId || '');
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(h + Math.max(0, Math.floor(slotIndex))) % n;
}

/**
 * Computes chalk line visibility multiplier [0.35..1.0] based on turf mud/scuff wear and wetness.
 */
export function computeWeatheredLineIntensity(mudWear: number, scuffWear: number, wetness: number): number {
  const mud = clamp(Number.isFinite(mudWear) ? mudWear : 0, 0, 1);
  const scuff = clamp(Number.isFinite(scuffWear) ? scuffWear : 0, 0, 1);
  const wet = clamp(Number.isFinite(wetness) ? wetness : 0, 0, 1);
  const wearDrop = mud * 0.42 + scuff * 0.16;
  const wetDamp = wet * 0.10;
  return clamp(1 - wearDrop - wetDamp, 0.35, 1.0);
}

/**
 * Estimates scene node & draw-call counts for batched cow rigs and stadium structures.
 */
export function computeRigBatchBudget(
  cowCount: number,
  roofedStands: number,
): { cowNodes: number; cowNodesLegacy: number; nodesSaved: number; standDrawsSaved: number } {
  const cows = Math.max(0, Math.floor(cowCount));
  const stands = Math.max(0, Math.floor(roofedStands));
  const cowNodesLegacy = cows * 67;
  const cowNodes = cows * 39;
  const standDrawsSaved = stands * 14 + 24; // roof columns/speakers/truss chords + 4 floodlight towers
  return {
    cowNodes,
    cowNodesLegacy,
    nodesSaved: cowNodesLegacy - cowNodes,
    standDrawsSaved,
  };
}


export type Vec3 = [number, number, number];

export interface HornSegmentSpec {
  pos: Vec3;
  rot: Vec3;
  len: number;
  rTop: number;
  rBot: number;
}

export interface HornRigSpec {
  points: [Vec3, Vec3, Vec3, Vec3];
  collar: HornSegmentSpec;
  shaft: HornSegmentSpec;
  tip: HornSegmentSpec;
}

export interface CowDynamicsInput {
  spd: number;
  jump: number;
  kickAnim: number;
  kickKind: string;
  diveT: number;
  ragActive: boolean;
  isGk: boolean;
  cheer: boolean;
  clock: number;
  phase: number;
  seedOffset: number;
}

export interface CowDynamicsOutput {
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  neckReachX: number;
  strideLift: number;
  gkReadyBounce: number;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export function orientYSegment(p0: Vec3, p1: Vec3): { pos: Vec3; rot: Vec3; len: number } {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz) || 0.001;
  const ux = dx / len;
  const uy = dy / len;
  const uz = dz / len;
  const rz = Math.asin(-clamp(ux, -0.9999, 0.9999));
  const rx = Math.atan2(uz, uy);
  return {
    pos: [(p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5, (p0[2] + p1[2]) * 0.5],
    rot: [rx, 0, rz],
    len,
  };
}

export function computeHornRig(side: -1 | 1, big: boolean): HornRigSpec {
  const s = side >= 0 ? 1 : -1;
  // Skull cube is 0.62 x 0.58 x 0.58 (half extents: x=0.31, y=0.29, z=0.29).
  // Anchors emerge cleanly from the side-temple ridge right above each ear and curve outward + forward.
  const p0: Vec3 = [-0.03, 0.18, s * 0.245];
  const p1: Vec3 = [-0.005, 0.215, s * (big ? 0.37 : 0.345)];
  const p2: Vec3 = [0.075, 0.255, s * (big ? 0.455 : 0.405)];
  const p3: Vec3 = [big ? 0.185 : 0.145, big ? 0.325 : 0.295, s * (big ? 0.43 : 0.375)];

  const s0 = orientYSegment(p0, p1);
  const s1 = orientYSegment(p1, p2);
  const s2 = orientYSegment(p2, p3);

  const rBase = big ? 0.088 : 0.074;
  const rMid = big ? 0.068 : 0.054;
  const rTip = big ? 0.052 : 0.041;

  return {
    points: [p0, p1, p2, p3],
    collar: { ...s0, rBot: rBase, rTop: rMid * 1.08 },
    shaft: { ...s1, rBot: rMid * 1.04, rTop: rTip },
    tip: { ...s2, rBot: rTip * 0.98, rTop: 0 },
  };
}

export function computeCowMotionDynamics(input: CowDynamicsInput): CowDynamicsOutput {
  const spd = Math.max(0, Number.isFinite(input.spd) ? input.spd : 0);
  const runFrac = clamp(spd / 2.6, 0, 1);
  const jump = Math.max(0, Number.isFinite(input.jump) ? input.jump : 0);
  const kick = clamp(Number.isFinite(input.kickAnim) ? input.kickAnim : 0, 0, 1.5);
  const diveT = Math.max(0, Number.isFinite(input.diveT) ? input.diveT : 0);

  // Dynamic squash & stretch during leaps, shot follow-through, and dives
  let stretchY = 1 + Math.min(0.14, jump * 0.11);
  let stretchXZ = 1 / Math.sqrt(stretchY);

  if (kick > 0.05) {
    const kickPower = input.kickKind === 'shot' ? 0.095 : input.kickKind === 'cross' ? 0.075 : 0.04;
    const pulse = Math.sin(clamp(kick, 0, 1) * Math.PI);
    stretchY += pulse * kickPower * 0.5;
    stretchXZ -= pulse * kickPower * 0.22;
  }

  if (diveT > 0) {
    const diveStretch = Math.sin(clamp(1 - diveT / 26, 0, 1) * Math.PI) * 0.12;
    stretchXZ += diveStretch;
    stretchY -= diveStretch * 0.45;
  }

  if (input.cheer) {
    const hop = Math.abs(Math.sin(input.clock * 0.24 + input.seedOffset));
    stretchY += hop * 0.075;
    stretchXZ -= hop * 0.032;
  }

  const gkReadyBounce =
    input.isGk && !input.ragActive && diveT <= 0
      ? Math.abs(Math.sin(input.clock * 0.17 + input.seedOffset)) * 0.036 * (1 - runFrac * 0.5)
      : 0;

  const neckReachX =
    runFrac * 0.075 +
    (kick > 0 ? Math.sin(clamp(kick, 0, 1) * Math.PI) * 0.055 : 0) -
    (input.ragActive ? 0.04 : 0);

  const strideLift = Math.abs(Math.sin(input.phase * 2)) * 0.03 * runFrac;

  return {
    scaleX: clamp(stretchXZ + runFrac * 0.035, 0.84, 1.18),
    scaleY: clamp(stretchY - runFrac * 0.018, 0.85, 1.18),
    scaleZ: clamp(stretchXZ, 0.84, 1.16),
    neckReachX,
    strideLift,
    gkReadyBounce,
  };
}

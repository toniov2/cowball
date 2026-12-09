import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeCowMotionDynamics, computeHornRig, orientYSegment, type Vec3 } from './cow-rig.ts';

function transformLocalY(pos: Vec3, rot: Vec3, yLocal: number): Vec3 {
  const [rx, , rz] = rot;
  // Rz(rz) applied to (0, yLocal, 0)
  const x1 = -yLocal * Math.sin(rz);
  const y1 = yLocal * Math.cos(rz);
  // Rx(rx) applied to (x1, y1, 0)
  const x2 = x1;
  const y2 = y1 * Math.cos(rx);
  const z2 = y1 * Math.sin(rx);
  return [pos[0] + x2, pos[1] + y2, pos[2] + z2];
}

describe('cow-rig', () => {
  it('connects every horn segment end-to-end without gaps and anchors horns on the skull sides', () => {
    for (const side of [-1, 1] as const) {
      for (const big of [false, true]) {
        const rig = computeHornRig(side, big);
        const [p0, p1, p2, p3] = rig.points;

        // Base stays inside skull bounds (x in [-0.31,0.31], y in [-0.29,0.29], z in [-0.29,0.29])
        assert.ok(Math.abs(p0[2]) < 0.29, `base z=${p0[2]} must sit inside skull side`);
        assert.ok(p0[1] > 0.10 && p0[1] < 0.25, `base y=${p0[1]} must sit on temple side`);
        // Horn sweeps outward along side and never floats absurdly high above the skull (y<=0.29)
        assert.ok(side * p1[2] > side * p0[2], 'horn must sweep outward from skull');
        assert.ok(p3[1] <= 0.35, `horn tip y=${p3[1]} must stay compact near skull crown`);
        assert.ok(p3[0] > p0[0], 'horn tips curve naturally forward toward snout');

        const pairs: Array<[typeof rig.collar, Vec3, Vec3]> = [
          [rig.collar, p0, p1],
          [rig.shaft, p1, p2],
          [rig.tip, p2, p3],
        ];
        for (const [seg, a, b] of pairs) {
          const start = transformLocalY(seg.pos, seg.rot, -seg.len * 0.5);
          const end = transformLocalY(seg.pos, seg.rot, seg.len * 0.5);
          for (let k = 0; k < 3; k++) {
            assert.ok(Math.abs(start[k] - a[k]) < 1e-5, `start mismatch axis ${k}`);
            assert.ok(Math.abs(end[k] - b[k]) < 1e-5, `end mismatch axis ${k}`);
          }
        }
      }
    }
  });

  it('orientYSegment handles arbitrary positive and negative 3D directions accurately', () => {
    const a: Vec3 = [0.1, 0.2, -0.3];
    const b: Vec3 = [0.4, 0.55, -0.62];
    const seg = orientYSegment(a, b);
    const start = transformLocalY(seg.pos, seg.rot, -seg.len * 0.5);
    const end = transformLocalY(seg.pos, seg.rot, seg.len * 0.5);
    for (let k = 0; k < 3; k++) {
      assert.ok(Math.abs(start[k] - a[k]) < 1e-5);
      assert.ok(Math.abs(end[k] - b[k]) < 1e-5);
    }
  });

  it('produces bounded squash/stretch and goalkeeper bounce dynamics', () => {
    const rest = computeCowMotionDynamics({
      spd: 0,
      jump: 0,
      kickAnim: 0,
      kickKind: 'kick',
      diveT: 0,
      ragActive: false,
      isGk: false,
      cheer: false,
      clock: 10,
      phase: 0,
      seedOffset: 0,
    });
    assert.ok(Math.abs(rest.scaleX - 1) < 0.05 && Math.abs(rest.scaleY - 1) < 0.05);

    const shot = computeCowMotionDynamics({
      spd: 2.8,
      jump: 0.9,
      kickAnim: 0.6,
      kickKind: 'shot',
      diveT: 0,
      ragActive: false,
      isGk: false,
      cheer: false,
      clock: 24,
      phase: 1.1,
      seedOffset: 0.4,
    });
    assert.ok(shot.scaleY > rest.scaleY, 'leap + shot stretches vertically');
    assert.ok(shot.neckReachX > 0.08, 'sprint + shot reaches head forward');

    const gk = computeCowMotionDynamics({
      spd: 0.1,
      jump: 0,
      kickAnim: 0,
      kickKind: 'kick',
      diveT: 0,
      ragActive: false,
      isGk: true,
      cheer: false,
      clock: 12,
      phase: 0,
      seedOffset: 0,
    });
    assert.ok(gk.gkReadyBounce >= 0 && gk.gkReadyBounce <= 0.04);
  });
});

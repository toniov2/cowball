import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBroadcastSunGlareFactor,
  computeFlagFlutter,
  computeGrassWetness,
  computePitchShadowBounds,
  computeRigBatchBudget,
  computeWeatheredLineIntensity,
  isCornerPoleDeflected,
  pickDeterministicCoatIndex,
  pickNearestAndOpenMate,
  shouldBalanceLastTile,
} from './v61-visual-perf';

describe('v61-visual-perf', () => {
  it('computes tight pitch shadow frustum scaled by field scale', () => {
    const b1 = computePitchShadowBounds(1);
    assert.equal(b1.left, -19.5);
    assert.equal(b1.right, 19.5);
    assert.equal(b1.far, 56);

    const bLarge = computePitchShadowBounds(1.5);
    assert.ok(bLarge.right > b1.right);
    assert.equal(bLarge.far, 58);
  });

  it('evaluates turf wetness and corner flag flutter bounds', () => {
    assert.equal(computeGrassWetness('rain', true), 0.88);
    assert.equal(computeGrassWetness('rain', false), 0.42);
    assert.equal(computeGrassWetness('clear', true), 0);

    const f = computeFlagFlutter(3.5, 1.0, 2.0, 1);
    assert.ok(Number.isFinite(f.yaw) && Number.isFinite(f.roll));
    assert.ok(Math.abs(f.roll) <= 0.15);
  });

  it('detects corner pole deflection threshold cleanly', () => {
    assert.equal(isCornerPoleDeflected(0, 0, 0, 0), false);
    assert.equal(isCornerPoleDeflected(0.0001, -0.0001, 0, 0), false);
    assert.equal(isCornerPoleDeflected(0.02, 0, 0, 0), true);
    assert.equal(isCornerPoleDeflected(0, 0, 0, -0.005), true);
  });

  it('attenuates sun glare on steep downward broadcast cameras while keeping low angles full', () => {
    const steepDown = computeBroadcastSunGlareFactor(-0.65);
    const horizon = computeBroadcastSunGlareFactor(0.05);
    assert.equal(steepDown, 0.12);
    assert.equal(horizon, 1);
    assert.ok(computeBroadcastSunGlareFactor(-0.22) > steepDown);
    assert.ok(computeBroadcastSunGlareFactor(-0.22) < horizon);
  });

  it('picks deterministic coat indices bounded to maxCoats and selects teammates', () => {
    const idxA = pickDeterministicCoatIndex('arsenal', 0, 3);
    const idxB = pickDeterministicCoatIndex('arsenal', 1, 3);
    assert.equal(pickDeterministicCoatIndex('arsenal', 0, 3), idxA);
    assert.ok(idxA >= 0 && idxA < 3 && idxB >= 0 && idxB < 3);

    const mates = [
      { x: 100, y: 100, role: 'gk' },
      { x: 520, y: 310, role: 'fw' },
      { x: 400, y: 200, role: 'df' },
    ];
    const picked = pickNearestAndOpenMate(mates, mates[2], 500, 300);
    assert.equal(picked.passMate?.role, 'fw');
    assert.equal(picked.openMate?.role, 'fw');
    assert.equal(shouldBalanceLastTile(5), true);
    assert.equal(shouldBalanceLastTile(4), false);
  });

  it('computes weathered chalk line intensity and cow/stadium batch savings', () => {
    assert.equal(computeWeatheredLineIntensity(0, 0, 0), 1);
    assert.ok(computeWeatheredLineIntensity(0.8, 0.4, 0.9) < 0.6);
    assert.equal(computeWeatheredLineIntensity(2, 2, 2), 0.35);

    const b10 = computeRigBatchBudget(10, 2);
    assert.equal(b10.cowNodesLegacy, 670);
    assert.equal(b10.cowNodes, 390);
    assert.equal(b10.nodesSaved, 280);
    assert.equal(b10.standDrawsSaved, 52);
  });
});

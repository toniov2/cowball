import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONTROL_BUTTON_IDS,
  DEFAULT_CONTROL_POSITIONS,
  DEFAULT_CONTROL_SIZES,
  clampControlSize,
  sanitizeControlPositions,
  sanitizeControlSizes,
  swapControlPair,
  mirrorControlPositions,
  computeButtonScaleFactor,
} from './controlsLayout.ts';

test('sanitizeControlPositions clamps coordinates and preserves defaults for missing entries', () => {
  const result = sanitizeControlPositions({
    bKick: { x: 120, y: 2 },
    bPass: { x: Number.NaN, y: 50 },
  });
  assert.deepEqual(result.bKick, { x: 94, y: 14 });
  assert.deepEqual(result.bPass, { x: DEFAULT_CONTROL_POSITIONS.bPass.x, y: 50 });
  assert.deepEqual(result.bSprint, DEFAULT_CONTROL_POSITIONS.bSprint);
});

test('sanitizeControlSizes clamps individual button sizes to 65..145', () => {
  const sizes = sanitizeControlSizes({
    bKick: 200,
    bPass: 12,
    bSprint: 118.6,
    bSwitch: undefined,
  });
  assert.equal(sizes.bKick, 145);
  assert.equal(sizes.bPass, 65);
  assert.equal(sizes.bSprint, 119);
  assert.equal(sizes.bSwitch, DEFAULT_CONTROL_SIZES.bSwitch);
  assert.equal(Object.keys(sizes).length, CONTROL_BUTTON_IDS.length);
});

test('swapControlPair swaps exact coordinates of two buttons without mutating input', () => {
  const initial = sanitizeControlPositions(DEFAULT_CONTROL_POSITIONS);
  const swapped = swapControlPair(initial, 'bKick', 'bPass');
  assert.deepEqual(swapped.bKick, DEFAULT_CONTROL_POSITIONS.bPass);
  assert.deepEqual(swapped.bPass, DEFAULT_CONTROL_POSITIONS.bKick);
  assert.deepEqual(initial.bKick, DEFAULT_CONTROL_POSITIONS.bKick);
});

test('mirrorControlPositions reflects horizontal coordinates around 50% and preserves y', () => {
  const mirrored = mirrorControlPositions(DEFAULT_CONTROL_POSITIONS);
  assert.deepEqual(mirrored.bKick, { x: 11, y: DEFAULT_CONTROL_POSITIONS.bKick.y });
  assert.deepEqual(mirrored.bCross, { x: 39, y: DEFAULT_CONTROL_POSITIONS.bCross.y });
});

test('computeButtonScaleFactor combines global and per-button percentages cleanly', () => {
  assert.equal(clampControlSize(100), 100);
  assert.equal(computeButtonScaleFactor(100, 100), 1);
  assert.equal(computeButtonScaleFactor(120, 125), 1.5);
  assert.equal(computeButtonScaleFactor(65, 65), 0.423);
});

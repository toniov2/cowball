import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeShotTelemetry,
  computeStaminaPct,
  formatGoalBroadcastMeta,
  staminaTier,
} from './matchTelemetry';

test('computeStaminaPct and staminaTier clamp values cleanly across thresholds', () => {
  assert.equal(computeStaminaPct(1.2), 100);
  assert.equal(computeStaminaPct(-0.1), 0);
  assert.equal(computeStaminaPct(Number.NaN), 100);
  assert.equal(computeStaminaPct(0.646), 65);
  assert.equal(staminaTier(65), 'high');
  assert.equal(staminaTier(49), 'mid');
  assert.equal(staminaTier(22), 'mid');
  assert.equal(staminaTier(21), 'low');
});

test('computeShotTelemetry converts simulation velocity and field distance into football telemetry', () => {
  const powerShot = computeShotTelemetry({
    speedSim: 20,
    distUnits: 160,
    knuckle: true,
  });
  assert.equal(powerShot.kmh, 112);
  assert.equal(powerShot.meters, 22);
  assert.equal(powerShot.tag, 'Мощный выстрел');
  assert.equal(powerShot.notable, true);

  const chip = computeShotTelemetry({
    speedSim: 10,
    distUnits: 72,
    chip: true,
  });
  assert.equal(chip.kmh, 60);
  assert.equal(chip.meters, 10);
  assert.equal(chip.tag, 'Переброс');
  assert.equal(chip.notable, false);
});

test('formatGoalBroadcastMeta includes minute and shot speed/distance for regular goals', () => {
  const meta = formatGoalBroadcastMeta({
    scorerName: 'Буренка',
    teamName: 'Арсенал',
    scoreA: 2,
    scoreB: 1,
    matchMin: 64,
    shotMeta: { kmh: 108, meters: 19, tag: 'Закрученный', notable: true },
  });
  assert.equal(meta.headlineLine, 'Буренка · Арсенал · 2 : 1');
  assert.equal(meta.detailLine, "64' · Закрученный · 108 км/ч · 19 м");

  const og = formatGoalBroadcastMeta({
    scorerName: 'Защитник',
    teamName: 'Спартак',
    scoreA: 1,
    scoreB: 0,
    matchMin: 12,
    ownGoal: true,
    shotMeta: null,
  });
  assert.equal(og.detailLine, "12' · Автогол");
});

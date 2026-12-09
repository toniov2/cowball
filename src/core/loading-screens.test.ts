import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMatchLoadingModel,
  computeLaunchIntroPlan,
  getBootStageInfo,
  getLoadingCopy,
  normalizeBootLocale,
} from './loading-screens';

test('normalizeBootLocale handles regional codes and falls back to ru', () => {
  assert.equal(normalizeBootLocale('en-US'), 'en');
  assert.equal(normalizeBootLocale('FR'), 'fr');
  assert.equal(normalizeBootLocale('az'), 'az');
  assert.equal(normalizeBootLocale('unknown'), 'ru');
  assert.equal(normalizeBootLocale(undefined), 'ru');
});

test('getBootStageInfo clamps percentage and maps tips cleanly across steps', () => {
  const s0 = getBootStageInfo('ru', -10, 0);
  assert.equal(s0.pct, 0);
  assert.ok(s0.stageText.length > 0);
  assert.ok(s0.tip.length > 0);

  const s3 = getBootStageInfo('en', 142, 9);
  assert.equal(s3.pct, 100);
  assert.equal(s3.stageText, getLoadingCopy('en').stages[3]);
});

test('computeLaunchIntroPlan skips intro on autostart or reduced motion', () => {
  const normal = computeLaunchIntroPlan({
    autostart: false,
    prefersReducedMotion: false,
    uiAnim: 'full',
  });
  assert.equal(normal.play, true);
  assert.ok(normal.durationMs >= 2000 && normal.durationMs <= 3000);
  assert.ok(normal.wipeStartMs < normal.durationMs);

  const auto = computeLaunchIntroPlan({
    autostart: true,
    prefersReducedMotion: false,
    uiAnim: 'full',
  });
  assert.equal(auto.play, false);
  assert.equal(auto.durationMs, 0);

  const reduced = computeLaunchIntroPlan({
    autostart: false,
    prefersReducedMotion: true,
    uiAnim: 'full',
  });
  assert.equal(reduced.play, false);

  const uiOff = computeLaunchIntroPlan({
    autostart: false,
    prefersReducedMotion: false,
    uiAnim: 'off',
  });
  assert.equal(uiOff.play, false);
});

test('buildMatchLoadingModel builds clean dot-separated metadata without pill clutter', () => {
  const model = buildMatchLoadingModel({
    lang: 'ru',
    teamAName: 'Буренка Юнайтед',
    teamACode: 'БУР',
    teamBName: 'Рога и Копыта',
    teamBCode: 'РОГ',
    stadiumLabel: 'Классика',
    weatherLabel: 'Ясно',
    todLabel: 'Ночь',
    formatLabel: '5×5',
    seed: 2,
  });

  assert.equal(model.teamACode, 'БУР');
  assert.equal(model.teamBCode, 'РОГ');
  assert.equal(model.metaLine, 'Классика · Ясно · Ночь · 5×5');
  assert.ok(model.tip.length > 0);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMatchLoadingModel,
  computeLaunchIntroPlan,
  evalLaunch3DCamSpline,
  evalMatchVs3DCam,
  evalShowcaseHeroMotion,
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
  assert.ok(normal.durationMs >= 2400 && normal.durationMs <= 3600);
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

test('evalLaunch3DCamSpline sweeps smoothly across hero cow and expands distance for portrait', () => {
  const p0 = evalLaunch3DCamSpline(0, false);
  const pMid = evalLaunch3DCamSpline(0.55, false);
  const pEnd = evalLaunch3DCamSpline(1, false);
  const pPort = evalLaunch3DCamSpline(0.55, true);

  assert.ok(p0.pz > pMid.pz);
  assert.ok(pEnd.pz > pMid.pz);
  assert.ok(pPort.pz > pMid.pz);
  assert.ok(pPort.fov > pMid.fov);
  for (const pose of [p0, pMid, pEnd, pPort]) {
    assert.ok(Number.isFinite(pose.px) && Number.isFinite(pose.py) && Number.isFinite(pose.pz));
    assert.ok(pose.py > 0.5);
  }
});

test('evalMatchVs3DCam frames both captains cleanly on desktop and mobile portrait', () => {
  const d0 = evalMatchVs3DCam(0, false);
  const d1 = evalMatchVs3DCam(1, false);
  const m0 = evalMatchVs3DCam(0.5, true);

  assert.ok(d0.px < 0 && d1.px > 0);
  assert.ok(m0.pz > d0.pz);
  assert.ok(m0.fov > d0.fov);
});

test('evalShowcaseHeroMotion returns bounded positive heights even for edge inputs', () => {
  const mNeg = evalShowcaseHeroMotion(-5);
  const mPos = evalShowcaseHeroMotion(1.25);

  assert.equal(mNeg.ballSpinY, 0);
  assert.ok(mPos.heroLift >= 0 && mPos.heroLift <= 0.2);
  assert.ok(mPos.ballY >= 1.0 && mPos.ballY <= 1.6);
});

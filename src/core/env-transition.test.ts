import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeEnvStateTarget,
  computeFc27DribbleTurn,
  dampFactor,
  formatStadiumBannerTitle,
  lerpHexColor,
  resolveEffectiveCowCoat,
  shouldEnableCustomCoatFlag,
  stepEnvState,
} from './env-transition';

test('dampFactor and lerpHexColor interpolate smoothly without snapping on small dt', () => {
  const a0 = dampFactor(0, 2.5);
  assert.equal(a0, 0);
  const aStep = dampFactor(1 / 60, 2.5);
  assert.ok(aStep > 0.03 && aStep < 0.06);

  const mid = lerpHexColor(0x000000, 0xffffff, 0.5);
  assert.equal(mid, 0x808080);
});

test('stepEnvState gradually converges from clear day to stormy rain night', () => {
  const day = computeEnvStateTarget({
    tod: 'day',
    weather: 'clear',
    stadiumSkyHex: 0x67b7f5,
    stadiumNightHex: 0x0a1326,
    stadiumFogFar: 170,
    viewDistPct: 100,
    grassDetail: true,
    beamBoost: 1,
  });
  const rainNight = computeEnvStateTarget({
    tod: 'night',
    weather: 'rain',
    stadiumSkyHex: 0x67b7f5,
    stadiumNightHex: 0x0a1326,
    stadiumFogFar: 170,
    viewDistPct: 100,
    grassDetail: true,
    beamBoost: 1,
  });

  let cur = day;
  cur = stepEnvState(cur, rainNight, 1 / 60, 2.4);
  assert.ok(cur.wetness > 0 && cur.wetness < rainNight.wetness * 0.25);
  assert.ok(cur.nightMix > 0 && cur.nightMix < 0.25);

  for (let i = 0; i < 240; i++) {
    cur = stepEnvState(cur, rainNight, 1 / 60, 2.4);
  }
  assert.ok(Math.abs(cur.wetness - rainNight.wetness) < 0.01);
  assert.ok(Math.abs(cur.nightMix - rainNight.nightMix) < 0.01);
  assert.ok(Math.abs(cur.fogFar - rainNight.fogFar) < 1.5);
});

test('resolveEffectiveCowCoat prevents passing or switching from bleaching black/brown cows to white', () => {
  // Default avatar coat (#d8dce2) must NOT override a black or brown receiver
  assert.equal(
    resolveEffectiveCowCoat({
      baseCoatHex: '#1b1d22',
      isCaptainAvatar: true,
      avatarCoatHex: '#d8dce2',
      avatarCustomCoat: true,
      coatVarietyEnabled: true,
    }),
    '#1b1d22',
  );

  // Non-captain receiver must always keep its own fur coat even when avatar is custom red
  assert.equal(
    resolveEffectiveCowCoat({
      baseCoatHex: '#7d4d2c',
      isCaptainAvatar: false,
      avatarCoatHex: '#d8dce2',
      avatarCustomCoat: true,
      coatVarietyEnabled: false,
    }),
    '#7d4d2c',
  );

  // Explicit custom coat on captain still applies when explicitly non-default
  assert.equal(
    resolveEffectiveCowCoat({
      baseCoatHex: '#1b1d22',
      isCaptainAvatar: true,
      avatarCoatHex: '#b8682b',
      avatarCustomCoat: true,
      coatVarietyEnabled: true,
    }),
    '#b8682b',
  );

  assert.equal(shouldEnableCustomCoatFlag('#d8dce2'), false);
  assert.equal(shouldEnableCustomCoatFlag('#B8682B'), true);
});

test('formatStadiumBannerTitle formats championship, stadium, clock, and weather cleanly', () => {
  const banner = formatStadiumBannerTitle({
    mode: 'tournament',
    stadiumName: 'Му-Арена Элит',
    weather: 'rain',
    tod: 'night',
    teamA: 'MU',
    teamB: 'COW',
    scoreA: 2,
    scoreB: 1,
    clockSec: 125,
    half: 2,
  });
  assert.equal(banner.championshipLine, 'COWBALL CHAMPIONS CUP');
  assert.equal(banner.matchLine, 'MU  2 : 1  COW');
  assert.ok(banner.metaLine.includes('МУ-АРЕНА ЭЛИТ'));
  assert.ok(banner.metaLine.includes('2H 02:05'));
  assert.ok(banner.metaLine.includes('RAIN'));
});

test('computeFc27DribbleTurn gives higher cut assist on sharp direction change on dry grass vs wet turf', () => {
  const dryCut = computeFc27DribbleTurn({
    speed: 3.0,
    maxSpeed: 7.5,
    dotDesired: -0.4,
    wetness: 0,
    agileAttr: 0.85,
  });
  const wetCut = computeFc27DribbleTurn({
    speed: 3.0,
    maxSpeed: 7.5,
    dotDesired: -0.4,
    wetness: 0.9,
    agileAttr: 0.85,
  });
  assert.ok(dryCut.cutAssist > wetCut.cutAssist);
  assert.ok(dryCut.stepLenMul > 0.7 && dryCut.stepLenMul < 1.2);
});

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CAMERA_PRESETS,
  computeViewportFraming,
  computePlayCameraTarget,
} from './camera-rig';

describe('camera-rig', () => {
  it('zooms broadcast camera noticeably closer on smartphone landscape so cows read larger', () => {
    const desktop = computePlayCameraTarget({
      camIdx: 0,
      viewportW: 1440,
      viewportH: 900,
      isTouch: false,
      fieldScale: 1,
      hx: 18,
      hz: 9,
      ballX: 0,
      ballZ: 0,
      playerX: -4,
      playerZ: 0,
      playerTeam: 0,
      hasPlayer: true,
      leadX: 0,
      leadZ: 0,
      heightPct: 100,
      distPct: 100,
      baseFov: 50,
    });
    const phoneLand = computePlayCameraTarget({
      camIdx: 0,
      viewportW: 844,
      viewportH: 390,
      isTouch: true,
      fieldScale: 1,
      hx: 18,
      hz: 9,
      ballX: 0,
      ballZ: 0,
      playerX: -4,
      playerZ: 0,
      playerTeam: 0,
      hasPlayer: true,
      leadX: 0,
      leadZ: 0,
      heightPct: 100,
      distPct: 100,
      baseFov: 50,
    });

    const dDesktop = Math.hypot(desktop.py, desktop.pz);
    const dPhone = Math.hypot(phoneLand.py, phoneLand.pz);
    assert.ok(dPhone < dDesktop * 0.78, `expected phone distance ${dPhone} < 0.78 * desktop ${dDesktop}`);
    assert.ok(phoneLand.wantFov < desktop.wantFov, 'expected tighter FOV on compact smartphone landscape');
  });

  it('prevents portrait mobile aspect ratio from blasting camera 4x away into tiny ant dots', () => {
    const portrait = computeViewportFraming({
      width: 390,
      height: 844,
      isTouch: true,
      camIdx: 0,
      baseFov: 50,
    });
    assert.equal(portrait.isPortrait, true);
    assert.ok(portrait.aspectFactor <= 1.48, `expected bounded aspectFactor <= 1.48, got ${portrait.aspectFactor}`);
    assert.ok(portrait.mobileDistScale < 0.85, 'expected compact portrait zoom-in');
  });

  it('keeps Pro camera (cam 3) behind the active player and inside stadium bounds without sideways bug', () => {
    const proNearOwnGoal = computePlayCameraTarget({
      camIdx: 3,
      viewportW: 1280,
      viewportH: 720,
      isTouch: false,
      fieldScale: 1,
      hx: 18,
      hz: 9,
      ballX: -14,
      ballZ: 1.5,
      playerX: -15.5,
      playerZ: 1.0,
      playerTeam: 0,
      hasPlayer: true,
      leadX: 1,
      leadZ: 0,
      heightPct: 100,
      distPct: 100,
      baseFov: 50,
    });
    assert.ok(proNearOwnGoal.px >= -19.5, `Pro cam X clipped west stand: ${proNearOwnGoal.px}`);
    assert.ok(proNearOwnGoal.pz < 4.5, `Pro cam Z had runaway sideways offset: ${proNearOwnGoal.pz}`);
    assert.ok(proNearOwnGoal.lx > proNearOwnGoal.px, 'Pro cam should look toward opponent goal');
  });

  it('keeps Stand camera (cam 4) clear of south grandstand roof and stewards', () => {
    const standPreset = CAMERA_PRESETS[4];
    assert.ok(standPreset[1] <= 13.5, `Stand cam Z preset too deep into south stand: ${standPreset[1]}`);
    const stand = computePlayCameraTarget({
      camIdx: 4,
      viewportW: 1440,
      viewportH: 900,
      isTouch: false,
      fieldScale: 1,
      hx: 18,
      hz: 9,
      ballX: 2,
      ballZ: 0,
      playerX: 0,
      playerZ: 0,
      playerTeam: 0,
      hasPlayer: true,
      leadX: 0,
      leadZ: 0,
      heightPct: 100,
      distPct: 100,
      baseFov: 50,
    });
    assert.ok(stand.pz <= 14.2, `Stand cam world Z clipped into south stand: ${stand.pz}`);
  });
});

import { beforeAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {
  ATMOSPHERE_PRESETS,
  computeAtmosphereFog,
  computeDirectionalShadowRig,
  computeFloodlightBeamOpacity,
  computeFogModulation,
  computeSpotLightProfile,
} from '../../src/core/lighting-sun';
import { decodeReplayCode, encodeReplayCode } from '../../src/modules/replay';

interface PhysicsApi {
  moveVelocity(vx: number, vy: number, targetX: number, targetY: number, dt: number, out?: { vx: number; vy: number }): { vx: number; vy: number };
  shotLift(charge: number): number;
  isGoalHeightClear(ballHeight: number, ballRadius: number, visualScale: number): boolean;
  touchesCrossbar(ballHeight: number, ballRadius: number, visualScale: number): boolean;
  dampAlpha(ratePerFrame: number, dt: number): number;
  dribbleBallTarget(cowX: number, cowY: number, inputX: number, inputY: number, reach: number, out?: { x: number; y: number }): { x: number; y: number };
  applyBallSpin(vx: number, vy: number, spin: number, dt: number, out?: { vx: number; vy: number; spin: number }): { vx: number; vy: number; spin: number };
  applyWeatherWind(vx: number, vy: number, h: number, windX: number, windY: number, weather: string, dt: number, out?: { vx: number; vy: number }): { vx: number; vy: number };
  timedShotBonus(charge: number): { tier: 'normal' | 'perfect' | 'over'; powerMul: number; curlMul: number; spread: number };
  shotExpectedGoals(distToGoal: number, angleOffCenter: number, isOpenGoal: boolean): number;
  computeDirectionalShadowRig(
    sunDir: readonly [number, number, number],
    halfW: number,
    halfD: number,
    scale: number,
  ): { lightPos: [number, number, number]; left: number; right: number; top: number; bottom: number; near: number; far: number };
  stepRealisticDribble(
    st: {
      cowX: number;
      cowY: number;
      cowVx: number;
      cowVy: number;
      cowAng: number;
      inputX: number;
      inputY: number;
      ballX: number;
      ballY: number;
      ballVx: number;
      ballVy: number;
      reach: number;
      phase: number;
      sprinting?: boolean;
    },
    dt?: number,
  ): { x: number; y: number; vx: number; vy: number; sharpCut: boolean };
  computeQuadrupedGait(
    phase: number,
    gait: number,
    isFront: boolean,
    isLeft: boolean,
    kickAmt: number,
    kickKind: string,
  ): { rotZ: number; posY: number; hoofPitch: number; planted: boolean };
  computeRagdollPose(
    ragT: number,
    ragMax: number,
    ragDirX: number,
    ragDirZ: number,
  ): { active: boolean; roll: number; pitch: number; heightOffset: number; legSplay: number; headFlop: number };
  moveVelocitySurface(
    vx: number,
    vy: number,
    targetX: number,
    targetY: number,
    surface: { wetness?: number; snow?: boolean },
    dt: number,
    out?: { vx: number; vy: number },
  ): { vx: number; vy: number };
  stepBallDynamics(
    vx: number,
    vy: number,
    h: number,
    vh: number,
    spin: number,
    topspin: number,
    windX: number,
    windY: number,
    weather: string,
    wetness: number,
    lowGrav: boolean,
    dt: number,
    out?: { vx: number; vy: number; h: number; vh: number; spin: number; topspin: number; bounced: number },
  ): { vx: number; vy: number; h: number; vh: number; spin: number; topspin: number; bounced: number };
  computeFirstTouch(
    ballVx: number,
    ballVy: number,
    cowVx: number,
    cowVy: number,
    dirX: number,
    dirY: number,
    isSprinting: boolean,
    passStat: number,
    out?: { vx: number; vy: number; knockDist: number; cleanTrap: boolean },
  ): { vx: number; vy: number; knockDist: number; cleanTrap: boolean };
}

interface AiApi {
  chooseDribbleHeading(input: {
    x: number;
    y: number;
    goalX: number;
    goalY: number;
    left: number;
    right: number;
    top: number;
    bottom: number;
    opponents: Array<{ x: number; y: number; role?: string }>;
  }): { x: number; y: number } | null;
  chooseOffBallRun(
    input: {
      x: number;
      y: number;
      team: number;
      role?: string;
      goalX: number;
      goalY: number;
      ballX: number;
      ballY: number;
      homeY?: number;
      oppLineX?: number;
      left: number;
      right: number;
      top: number;
      bottom: number;
      opponents?: Array<{ x: number; y: number; role?: string }>;
    },
    out?: { x: number; y: number },
  ): { x: number; y: number } | null;
  chooseDefensiveShift(
    input: {
      team: number;
      role?: string;
      ownGoalX: number;
      goalY: number;
      ballX: number;
      ballY: number;
      homeY?: number;
      trapActive?: boolean;
      pressActive?: boolean;
      left: number;
      right: number;
      top: number;
      bottom: number;
    },
    out?: { x: number; y: number },
  ): { x: number; y: number } | null;
}

const sandbox: { window: Record<string, unknown> } = { window: {} };

beforeAll(() => {
  const root = process.cwd();
  const physicsSrc = fs.readFileSync(path.join(root, 'js', 'cowball-physics.js'), 'utf8');
  const aiSrc = fs.readFileSync(path.join(root, 'js', 'cowball-ai.js'), 'utf8');
  vm.createContext(sandbox);
  vm.runInContext(physicsSrc, sandbox);
  vm.runInContext(aiSrc, sandbox);
});

describe('cowball-physics helpers', () => {
  it('moveVelocity decelerates smoothly to stop and steers toward target', () => {
    const api = sandbox.window.CowballPhysicsV47 as PhysicsApi;
    const stop = api.moveVelocity(0.1, 0, 0, 0, 1);
    expect(stop).toEqual({ vx: 0, vy: 0 });

    const accel = api.moveVelocity(0, 0, 1.8, 0, 1);
    expect(accel.vx).toBeGreaterThan(0);
    expect(accel.vy).toBeCloseTo(0, 5);
  });

  it('shotLift, goal clearance and crossbar checks are monotonic and accurate', () => {
    const api = sandbox.window.CowballPhysicsV47 as PhysicsApi;
    expect(api.shotLift(0)).toBeCloseTo(0.03, 5);
    expect(api.shotLift(1)).toBeCloseTo(0.205, 5);
    expect(api.shotLift(0.5)).toBeGreaterThan(api.shotLift(0));

    expect(api.isGoalHeightClear(1.0, 0.3, 0.92)).toBe(true);
    expect(api.isGoalHeightClear(2.2, 0.3, 0.92)).toBe(false);
    expect(api.touchesCrossbar(2.1, 0.3, 0.92)).toBe(true);
    expect(api.touchesCrossbar(0.2, 0.3, 0.92)).toBe(false);
  });

  it('dampAlpha is frame-rate consistent and dribbleBallTarget projects along input', () => {
    const api = sandbox.window.CowballPhysicsV47 as PhysicsApi;
    const oneStep = api.dampAlpha(0.2, 1);
    const twoHalfStepsRemain = Math.pow(1 - api.dampAlpha(0.2, 0.5), 2);
    expect(1 - oneStep).toBeCloseTo(twoHalfStepsRemain, 6);

    const idleTarget = api.dribbleBallTarget(10, 20, 0, 0, 26);
    expect(idleTarget).toEqual({ x: 10, y: 20 });

    const ahead = api.dribbleBallTarget(10, 20, 3, 4, 25);
    expect(ahead.x).toBeCloseTo(25, 4);
    expect(ahead.y).toBeCloseTo(40, 4);
  });

  it('supports zero-allocation out-buffer reuse with exact numerical parity', () => {
    const api = sandbox.window.CowballPhysicsV47 as PhysicsApi;

    const velBuf = { vx: 99, vy: 99 };
    const velRef = api.moveVelocity(1.2, -0.4, 2.1, 0.9, 0.8, velBuf);
    expect(velRef).toBe(velBuf);
    expect(velBuf).toEqual(api.moveVelocity(1.2, -0.4, 2.1, 0.9, 0.8));

    const dribBuf = { x: 0, y: 0 };
    const dribRef = api.dribbleBallTarget(100, 200, 0.6, -0.8, 30, dribBuf);
    expect(dribRef).toBe(dribBuf);
    expect(dribBuf).toEqual(api.dribbleBallTarget(100, 200, 0.6, -0.8, 30));

    const spinBuf = { vx: 0, vy: 0, spin: 0 };
    const spinRef = api.applyBallSpin(12, 2, 0.045, 1, spinBuf);
    expect(spinRef).toBe(spinBuf);
    expect(spinBuf).toEqual(api.applyBallSpin(12, 2, 0.045, 1));

    const windBuf = { vx: 0, vy: 0 };
    const windRef = api.applyWeatherWind(8, -1, 1.4, 3.2, -1.5, 'snow', 1, windBuf);
    expect(windRef).toBe(windBuf);
    expect(windBuf).toEqual(api.applyWeatherWind(8, -1, 1.4, 3.2, -1.5, 'snow', 1));
  });

  it('timedShotBonus rewards 0.72..0.88 sweet spot and penalizes overcharge', () => {
    const api = sandbox.window.CowballPhysicsV47 as PhysicsApi;

    const norm = api.timedShotBonus(0.5);
    expect(norm.tier).toBe('normal');
    expect(norm.powerMul).toBe(1);
    expect(norm.spread).toBe(0);

    for (const c of [0.72, 0.8, 0.88]) {
      const perf = api.timedShotBonus(c);
      expect(perf.tier).toBe('perfect');
      expect(perf.powerMul).toBeCloseTo(1.12, 5);
      expect(perf.curlMul).toBeCloseTo(1.25, 5);
      expect(perf.spread).toBe(0);
    }

    const over = api.timedShotBonus(0.98);
    expect(over.tier).toBe('over');
    expect(over.spread).toBeGreaterThan(0);
    expect(over.curlMul).toBeLessThan(1);
  });

  it('shotExpectedGoals scales monotonically with distance, angle, and open goal', () => {
    const api = sandbox.window.CowballPhysicsV47 as PhysicsApi;
    const closeCentral = api.shotExpectedGoals(55, 0.05, false);
    const farCentral = api.shotExpectedGoals(310, 0.05, false);
    const wideAngle = api.shotExpectedGoals(55, 1.15, false);
    const openGoal = api.shotExpectedGoals(55, 0.05, true);

    expect(closeCentral).toBeGreaterThan(farCentral);
    expect(closeCentral).toBeGreaterThan(wideAngle);
    expect(openGoal).toBeGreaterThan(closeCentral);
    expect(farCentral).toBeGreaterThanOrEqual(0.02);
    expect(openGoal).toBeLessThanOrEqual(0.92);
  });
});

describe('cowball-ai chooseDribbleHeading', () => {
  it('steers directly toward open goal when lane is clear', () => {
    const ai = sandbox.window.CowballAIV47 as AiApi;
    const h = ai.chooseDribbleHeading({
      x: 0,
      y: 0,
      goalX: 400,
      goalY: 0,
      left: -450,
      right: 450,
      top: -280,
      bottom: 280,
      opponents: [],
    });
    expect(h).not.toBeNull();
    expect(h!.x).toBeGreaterThan(0.95);
    expect(Math.abs(h!.y)).toBeLessThan(0.25);
  });

  it('avoids direct defender in lane and stays away from touchline', () => {
    const ai = sandbox.window.CowballAIV47 as AiApi;
    const dodge = ai.chooseDribbleHeading({
      x: 0,
      y: 0,
      goalX: 400,
      goalY: 0,
      left: -450,
      right: 450,
      top: -280,
      bottom: 280,
      opponents: [{ x: 45, y: 0, role: 'df' }],
    });
    expect(dodge).not.toBeNull();
    expect(Math.abs(dodge!.y)).toBeGreaterThan(0.18);

    const nearTopTouchline = ai.chooseDribbleHeading({
      x: 0,
      y: -265,
      goalX: 400,
      goalY: 0,
      left: -450,
      right: 450,
      top: -280,
      bottom: 280,
      opponents: [],
    });
    expect(nearTopTouchline).not.toBeNull();
    expect(nearTopTouchline!.y).toBeGreaterThanOrEqual(0);
  });
});

describe('texture asset manifest integrity', () => {
  it('all PNG textures referenced in sw.js and cowball-core.js exist with valid PNG signatures', () => {
    const root = process.cwd();
    const coreSrc = fs.readFileSync(path.join(root, 'js', 'cowball-core.js'), 'utf8');
    const swSrc = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
    const referenced = new Set<string>();
    for (const m of coreSrc.matchAll(/cbLoadTex\(['"]([^'"]+\.png)['"]/g)) {
      if (m[1]) referenced.add(path.basename(m[1]));
    }
    for (const m of coreSrc.matchAll(/\.src\s*=\s*['"]([^'"]+\.png)['"]/g)) {
      if (m[1]) referenced.add(path.basename(m[1]));
    }
    expect(referenced.size).toBe(18);
    const pngSig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
    for (const file of referenced) {
      expect(swSrc).toContain(file);
      const fullPath = path.join(root, 'assets', 'textures', file);
      expect(fs.existsSync(fullPath), `${file} should exist`).toBe(true);
      const head = fs.readFileSync(fullPath).subarray(0, 8);
      expect(head.equals(pngSig), `${file} should be a valid PNG`).toBe(true);
    }
  });
});

describe('lighting atmosphere and floodlights', () => {
  it('defines day, dusk, and night atmosphere presets with floodlight progression', () => {
    expect(ATMOSPHERE_PRESETS.day.floodlightPower).toBe(0);
    expect(ATMOSPHERE_PRESETS.dusk.floodlightPower).toBeGreaterThan(0.5);
    expect(ATMOSPHERE_PRESETS.night.floodlightPower).toBeGreaterThan(ATMOSPHERE_PRESETS.dusk.floodlightPower);
  });

  it('computeAtmosphereFog scales near/far bounds by weather and view distance', () => {
    const clear = computeAtmosphereFog('clear', 170, 100);
    const rain = computeAtmosphereFog('rain', 170, 100);
    const fog = computeAtmosphereFog('fog', 170, 100);
    const wide = computeAtmosphereFog('rain', 200, 140);

    expect(clear.near).toBe(70);
    expect(clear.far).toBe(170);
    expect(rain.near).toBeLessThan(clear.near);
    expect(rain.far).toBeLessThan(clear.far);
    expect(fog.far).toBeLessThan(rain.far);
    expect(fog.dirMul).toBeLessThan(rain.dirMul);
    expect(wide.far).toBeGreaterThan(rain.far);
  });

  it('computeFloodlightBeamOpacity suppresses software/low modes and boosts in haze', () => {
    expect(computeFloodlightBeamOpacity(1.1, 'clear', true, false)).toBe(0);
    expect(computeFloodlightBeamOpacity(1.1, 'clear', false, true)).toBe(0);
    expect(computeFloodlightBeamOpacity(0.05, 'clear', false, false)).toBe(0);

    const nightClear = computeFloodlightBeamOpacity(1.1, 'clear', false, false);
    const nightRain = computeFloodlightBeamOpacity(1.1, 'rain', false, false);
    const nightFog = computeFloodlightBeamOpacity(1.1, 'fog', false, false);

    expect(nightClear).toBeGreaterThan(0.1);
    expect(nightRain).toBeGreaterThan(nightClear);
    expect(nightFog).toBeGreaterThanOrEqual(nightRain);
    expect(nightFog).toBeLessThanOrEqual(0.26);
  });

  it('computeFogModulation preserves view-distance bounds and only breathes in fog', () => {
    const rain = computeFogModulation('rain', 28, 125, 100);
    expect(rain).toEqual({ near: 28, far: 125 });

    const fogA = computeFogModulation('fog', 12, 95, 0);
    const fogB = computeFogModulation('fog', 12, 95, 250);
    expect(fogA.near).toBe(12);
    expect(fogA.far).toBe(95);
    expect(fogB.near).not.toBe(fogA.near);
    expect(fogB.far).toBeGreaterThan(85);
    expect(fogB.far).toBeLessThan(105);
  });

  it('computeSpotLightProfile scales active floodlights to 2 on high/med/low/touch and 4 on desktop ultra', () => {
    expect(computeSpotLightProfile(0, 'clear', 'ultra', false, false).activeIndices).toEqual([]);
    expect(computeSpotLightProfile(1, 'clear', 'min', false, false).activeIndices).toEqual([]);

    const deskUltra = computeSpotLightProfile(1.0, 'clear', 'ultra', false, false);
    const deskHigh = computeSpotLightProfile(1.0, 'clear', 'high', false, false);
    const deskMed = computeSpotLightProfile(1.0, 'clear', 'med', false, false);
    const touchUltra = computeSpotLightProfile(1.0, 'rain', 'ultra', true, false);

    expect(deskUltra.activeIndices).toEqual([0, 1, 2, 3]);
    expect(deskHigh.activeIndices).toEqual([0, 3]);
    expect(deskMed.activeIndices).toEqual([0, 3]);
    expect(deskMed.intensity).toBeGreaterThan(deskUltra.intensity);
    expect(touchUltra.activeIndices).toEqual([0, 3]);
  });

  it('computeDirectionalShadowRig encloses both halves of the pitch across day, dusk, night, and 11v11 scale', () => {
    const api = sandbox.window.CowballPhysicsV47 as PhysicsApi;
    const sunDirs: Array<[number, number, number]> = [
      [-0.56, 0.64, -0.52],
      [-0.74, 0.22, -0.63],
      [0.54, 0.56, -0.62],
    ];
    for (const dir of sunDirs) {
      for (const scale of [1.0, 1.55, 1.95]) {
        const tsRig = computeDirectionalShadowRig(dir, 19, 10.75, scale);
        const jsRig = api.computeDirectionalShadowRig(dir, 19, 10.75, scale);
        expect(jsRig.left).toBeCloseTo(tsRig.left, 4);
        expect(jsRig.right).toBeCloseTo(tsRig.right, 4);
        expect(jsRig.top).toBeCloseTo(tsRig.top, 4);
        expect(jsRig.bottom).toBeCloseTo(tsRig.bottom, 4);
        expect(jsRig.near).toBeCloseTo(tsRig.near, 4);
        expect(jsRig.far).toBeCloseTo(tsRig.far, 4);

        const len = Math.hypot(...tsRig.lightPos) || 1;
        const zx = tsRig.lightPos[0] / len;
        const zy = tsRig.lightPos[1] / len;
        const zz = tsRig.lightPos[2] / len;
        let rx = zz, rz = -zx;
        const rl = Math.hypot(rx, rz) || 1;
        rx /= rl; rz /= rl;
        const yx = zy * rz, yy = zz * rx - zx * rz, yz = -zy * rx;
        const hw = 19 * scale, hd = 10.75 * scale;
        // Verify all 4 pitch corners (-X,-Z to +X,+Z) and 2m height sit strictly inside the shadow frustum.
        for (const px of [-hw, hw]) {
          for (const pz of [-hd, hd]) {
            for (const py of [0, 2.4]) {
              const vx = px - tsRig.lightPos[0], vy = py - tsRig.lightPos[1], vz = pz - tsRig.lightPos[2];
              const lx = vx * rx + vz * rz;
              const ly = vx * yx + vy * yy + vz * yz;
              const depth = -(vx * zx + vy * zy + vz * zz);
              expect(lx).toBeGreaterThan(tsRig.left);
              expect(lx).toBeLessThan(tsRig.right);
              expect(ly).toBeGreaterThan(tsRig.bottom);
              expect(ly).toBeLessThan(tsRig.top);
              expect(depth).toBeGreaterThan(tsRig.near);
              expect(depth).toBeLessThan(tsRig.far);
            }
          }
        }
      }
    }
  });
});

describe('cow kinematics, sharp-turn dribble & ragdoll', () => {
  it('stepRealisticDribble arcs around the player rather than snapping through body on sharp reversal', () => {
    const api = sandbox.window.CowballPhysicsV47 as PhysicsApi;
    const res = api.stepRealisticDribble(
      {
        cowX: 100,
        cowY: 100,
        cowVx: 2.2,
        cowVy: 0,
        cowAng: 0.1,
        inputX: -1,
        inputY: 0,
        ballX: 127,
        ballY: 100,
        ballVx: 2.2,
        ballVy: 0,
        reach: 27,
        phase: 0.4,
      },
      1,
    );
    expect(res.sharpCut).toBe(true);
    // Must stay outside body radius instead of jumping through cowX=100.
    expect(Math.hypot(res.x - 100, res.y - 100)).toBeGreaterThan(22);
    expect(res.x).toBeGreaterThan(100);
  });

  it('computeQuadrupedGait keeps stance hooves grounded and lifts swing hooves', () => {
    const api = sandbox.window.CowballPhysicsV47 as PhysicsApi;
    const stance = api.computeQuadrupedGait(Math.PI, 0.9, true, true, 0, 'kick');
    const swing = api.computeQuadrupedGait(0, 0.9, true, true, 0, 'kick');
    expect(stance.planted).toBe(true);
    expect(stance.posY).toBeLessThanOrEqual(0.62);
    expect(swing.planted).toBe(false);
    expect(swing.posY).toBeGreaterThan(0.68);
  });

  it('computeRagdollPose tumbles on impact and recovers smoothly to zero', () => {
    const api = sandbox.window.CowballPhysicsV47 as PhysicsApi;
    const inactive = api.computeRagdollPose(0, 28, 1, 1);
    expect(inactive.active).toBe(false);
    expect(inactive.roll).toBe(0);

    const midFall = api.computeRagdollPose(18, 28, 0.8, 1);
    expect(midFall.active).toBe(true);
    expect(Math.abs(midFall.roll)).toBeGreaterThan(0.9);
    expect(midFall.legSplay).toBeGreaterThan(0.3);

    const almostUp = api.computeRagdollPose(1, 28, 0.8, 1);
    expect(Math.abs(almostUp.roll)).toBeLessThan(0.12);
  });
});

describe('FC 27 physics, dynamic weather, grass & PC controls', () => {
  it('moveVelocitySurface models wet turf slip and snow drag cleanly', () => {
    const api = sandbox.window.CowballPhysicsV47 as PhysicsApi;
    const dryStop = api.moveVelocitySurface(1.8, 0, 0, 0, { wetness: 0, snow: false }, 1);
    const wetStop = api.moveVelocitySurface(1.8, 0, 0, 0, { wetness: 1, snow: false }, 1);
    const snowStop = api.moveVelocitySurface(1.8, 0, 0, 0, { wetness: 0, snow: true }, 1);

    expect(wetStop.vx).toBeGreaterThan(dryStop.vx);
    expect(snowStop.vx).toBeLessThan(dryStop.vx);

    const outBuf = { vx: 0, vy: 0 };
    const ref = api.moveVelocitySurface(1.2, 0.4, 0, 1.5, { wetness: 0.7 }, 1, outBuf);
    expect(ref).toBe(outBuf);
  });

  it('stepBallDynamics applies topspin dip, backspin float, quadratic drag, and wet turf bounce', () => {
    const api = sandbox.window.CowballPhysicsV47 as PhysicsApi;

    let topH = 0.8;
    let topVh = 0.25;
    let topSpin = 0.035;
    let backH = 0.8;
    let backVh = 0.25;
    let backSpin = -0.035;
    for (let i = 0; i < 12; i++) {
      const t = api.stepBallDynamics(14, 0, topH, topVh, 0, topSpin, 0, 0, 'clear', 0, false, 1);
      topH = t.h; topVh = t.vh; topSpin = t.topspin;
      const b = api.stepBallDynamics(14, 0, backH, backVh, 0, backSpin, 0, 0, 'clear', 0, false, 1);
      backH = b.h; backVh = b.vh; backSpin = b.topspin;
    }
    expect(topH).toBeLessThan(backH);

    const dryBounce = api.stepBallDynamics(12, 0, 0.04, -0.25, 0.02, 0, 0, 0, 'clear', 0, false, 1);
    const wetBounce = api.stepBallDynamics(12, 0, 0.04, -0.25, 0.02, 0, 0, 0, 'rain', 0.95, false, 1);
    const snowBounce = api.stepBallDynamics(12, 0, 0.04, -0.25, 0.02, 0, 0, 0, 'snow', 0, false, 1);
    expect(dryBounce.bounced).toBeGreaterThan(0);
    expect(wetBounce.vx).toBeGreaterThan(dryBounce.vx);
    expect(wetBounce.vh).toBeGreaterThan(snowBounce.vh);
  });

  it('computeFirstTouch cushions calm receptions and knocks ahead on sprinting receptions', () => {
    const api = sandbox.window.CowballPhysicsV47 as PhysicsApi;
    const calm = api.computeFirstTouch(4.0, 0, 0.4, 0, 1, 0, false, 78);
    expect(calm.cleanTrap).toBe(true);
    expect(calm.knockDist).toBe(0);

    const sprint = api.computeFirstTouch(9.0, 0, 1.5, 0, 1, 0, true, 72);
    expect(sprint.cleanTrap).toBe(false);
    expect(sprint.knockDist).toBeGreaterThan(0.8);
    expect(sprint.vx).toBeGreaterThan(2.0);
  });

  it('includes dynamic weather UI/timeline, dense short 3D grass, and complete PC controls', () => {
    const root = process.cwd();
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const core = fs.readFileSync(path.join(root, 'js', 'cowball-core.js'), 'utf8');
    const gfx = fs.readFileSync(path.join(root, 'js', 'cowball-v68-gfx.js'), 'utf8');

    expect(html).toContain('id="pauseWeatherBtn"');
    expect(html).toContain('F / Shift+E');
    expect(html).toContain('Z / Ctrl');
    expect(core).toContain("['dynamic', 'Динамическая']");
    expect(core).toContain('stepDynamicWeatherV70');
    expect(core).toContain("'KeyZ'");
    expect(core).toContain("'KeyF'");
    expect(core).toContain("'Tab'");
    expect(core).toContain('4200');
    expect(gfx).toContain('0.046');
    expect(gfx).toContain('uFocusXZ');
  });

  it('chooseOffBallRun targets open half-spaces and stays onside relative to oppLineX', () => {
    const ai = sandbox.window.CowballAIV47 as AiApi;
    const buf = { x: 0, y: 0 };
    const run = ai.chooseOffBallRun(
      {
        x: 50,
        y: -40,
        team: 0,
        role: 'fw',
        goalX: 380,
        goalY: 0,
        ballX: 90,
        ballY: 10,
        homeY: -80,
        oppLineX: 210,
        left: -400,
        right: 400,
        top: -225,
        bottom: 225,
        opponents: [{ x: 205, y: 15, role: 'df' }, { x: 375, y: 0, role: 'gk' }],
      },
      buf,
    );
    expect(run).toBe(buf);
    expect(run!.x).toBeGreaterThan(120);
    expect(run!.x).toBeLessThanOrEqual(202);
  });

  it('chooseDefensiveShift tracks ball-side compactness, cutback lanes, and offside trap push', () => {
    const ai = sandbox.window.CowballAIV47 as AiApi;
    const baseOut = { x: 0, y: 0 };
    const trapOut = { x: 0, y: 0 };
    const base = ai.chooseDefensiveShift({
      team: 0,
      role: 'df',
      ownGoalX: -380,
      goalY: 0,
      ballX: -190,
      ballY: 165,
      homeY: -60,
      trapActive: false,
      pressActive: false,
      left: -400,
      right: 400,
      top: -225,
      bottom: 225,
    }, baseOut);
    const trap = ai.chooseDefensiveShift({
      team: 0,
      role: 'df',
      ownGoalX: -380,
      goalY: 0,
      ballX: -190,
      ballY: 165,
      homeY: -60,
      trapActive: true,
      pressActive: false,
      left: -400,
      right: 400,
      top: -225,
      bottom: 225,
    }, trapOut);
    expect(base).toBe(baseOut);
    expect(trap).toBe(trapOut);
    expect(base!.y).toBeGreaterThan(-10);
    expect(trap!.x).toBeGreaterThan(base!.x + 40);
  });

  it('includes FC-27 possession skills, live tactics, crowd audio, replay hotkeys, and career depth', () => {
    const root = process.cwd();
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const css = fs.readFileSync(path.join(root, 'styles', 'cowball-v47-ui.css'), 'utf8');
    const core = fs.readFileSync(path.join(root, 'js', 'cowball-core.js'), 'utf8');
    const career = fs.readFileSync(path.join(root, 'src', 'modules', 'career.ts'), 'utf8');

    expect(html).toContain('ложный замах');
    expect(html).toContain('Shift+F / Z+F');
    expect(css).toContain('.chip-tac-live');
    expect(css).toContain('.cbNegPanel');

    expect(core).toContain("'KeyX'");
    expect(core).toContain('shieldT');
    expect(core).toContain('giveGoT');
    expect(core).toContain('triggerLiveTacticV71');
    expect(core).toContain('swapRestartTakerV71');
    expect(core).toContain('RealSnd.chant');
    expect(career).toContain('careerOpenNegotiateV71');
    expect(career).toContain('careerMatchCampV71');
    expect(career).toContain('careerToggleRotateV71');
    expect(career).toContain('wageCap');
  });

  it('supports FC-27 sprint knock-on dribble, directional first touch, and late-flight Magnus curl', () => {
    const api = sandbox.window.CowballPhysicsV47 as PhysicsApi;

    const jog = api.stepRealisticDribble({
      cowX: 100, cowY: 100, cowVx: 2.1, cowVy: 0, cowAng: 0,
      inputX: 1, inputY: 0, ballX: 124, ballY: 100, ballVx: 2.1, ballVy: 0,
      reach: 26, phase: 0.6, sprinting: false,
    });
    const sprint = api.stepRealisticDribble({
      cowX: 100, cowY: 100, cowVx: 2.1, cowVy: 0, cowAng: 0,
      inputX: 1, inputY: 0, ballX: 124, ballY: 100, ballVx: 2.1, ballVy: 0,
      reach: 26, phase: 0.6, sprinting: true,
    });
    expect(sprint.x - 100).toBeGreaterThan(jog.x - 100);

    const alignedTouch = api.computeFirstTouch(10, 0, 1, 0, 1, 0, true, 88);
    const awkwardTouch = api.computeFirstTouch(10, 0, 1, 0, 0, 1, true, 62);
    expect(awkwardTouch.knockDist).toBeGreaterThan(alignedTouch.knockDist);

    const airStep = api.stepBallDynamics(14, 0, 1.2, 0.05, 0.04, 0, 0, 0, 'clear', 0, false, 1);
    expect(Math.abs(airStep.vy)).toBeGreaterThan(0);
    expect(airStep.spin).toBeGreaterThan(0.039);
  });

  it('encodes and decodes CBREP1 replay codes in TypeScript module and locks cow coats across passes', () => {
    const f0 = new Float32Array([10, 20, 0.5, 0, 0.1, 30, 40, -0.2, 0.1, 1.2, 15, 25, 0.4, 0.2, 0.5]);
    const f1 = new Float32Array([12, 21, 0.6, 0, 0.15, 29, 41, -0.2, 0.1, 1.25, 18, 27, 0.5, 0.2, 0.8]);
    const f2 = new Float32Array([14, 22, 0.7, 0, 0.2, 28, 42, -0.2, 0.1, 1.3, 21, 29, 0.6, 0.2, 0.6]);
    const f3 = new Float32Array([16, 23, 0.8, 0, 0.25, 27, 43, -0.2, 0.1, 1.35, 24, 31, 0.7, 0.2, 0.3]);
    const code = encodeReplayCode([f0, f1, f2, f3]);
    expect(code.startsWith('CBREP1:')).toBe(true);
    const decoded = decodeReplayCode(code);
    expect(decoded).not.toBeNull();
    expect(decoded!.n).toBe(2);
    expect(decoded!.frames.length).toBe(4);
    expect(decoded!.frames[3][0]).toBeCloseTo(16, 1);

    const root = process.cwd();
    const core = fs.readFileSync(path.join(root, 'js', 'cowball-core.js'), 'utf8');
    const ut = fs.readFileSync(path.join(root, 'src', 'modules', 'ut.ts'), 'utf8');
    const career = fs.readFileSync(path.join(root, 'src', 'modules', 'career.ts'), 'utf8');
    const v72Css = fs.readFileSync(path.join(root, 'styles', 'cowball-v72.css'), 'utf8');

    expect(core).toContain('isAvatarCow');
    expect(core).toContain('customCoat');
    expect(ut).toContain('uxPitchHud');
    expect(career).toContain('c42ClubHeader');
    expect(v72Css).toContain('cb74MenuRise');
  });
});






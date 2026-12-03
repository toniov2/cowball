import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { migrate } from '../../src/save/migrations';
import { TacticalWorkerClient } from '../../src/workers/tactical-client';

function createMockCanvas() {
  return {
    width: 0,
    height: 0,
    getContext() {
      const self = this as unknown as { width: number; height: number };
      return {
        createImageData(w: number, h: number) {
          return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) };
        },
        putImageData() {},
        fillRect() {},
        clearRect() {},
        beginPath() {},
        arc() {},
        fill() {},
        save() {},
        restore() {},
        translate() {},
        rotate() {},
        scale() {},
        createRadialGradient() {
          return { addColorStop() {} };
        },
        getImageData() {
          return { data: new Uint8ClampedArray((self.width || 1) * (self.height || 1) * 4) };
        },
      };
    },
  };
}

describe('v75 EA FC 27 physics, 32-panel match ball, player PBR textures & hardening', () => {
  it('supports FC 27 agile dribble, jockeying, knuckleball, body duels, aerial traps/headers, and cylindrical post deflections', () => {
    const root = process.cwd();
    const physicsSrc = fs.readFileSync(path.join(root, 'js', 'cowball-physics.js'), 'utf8');
    const sandbox: { window: Record<string, any> } = { window: {} };
    vm.createContext(sandbox);
    vm.runInContext(physicsSrc, sandbox);
    const api = sandbox.window.CowballPhysicsV47;

    // 1. Agile dribble vs standard vs jockeying turn responsiveness
    const stdCut = api.moveVelocitySurface(1.8, 0.0, 0.0, 1.8, { wetness: 0, snow: false }, 1);
    const agileCut = api.moveVelocitySurface(1.8, 0.0, 0.0, 1.8, { wetness: 0, snow: false, agile: true }, 1);
    expect(agileCut.vy).toBeGreaterThan(stdCut.vy);

    const stdStop = api.moveVelocitySurface(1.8, 0.0, 0.0, 0.0, { wetness: 0, snow: false }, 1);
    const jockeyStop = api.moveVelocitySurface(1.8, 0.0, 0.0, 0.0, { wetness: 0, snow: false, jockey: true }, 1);
    expect(jockeyStop.vx).toBeLessThan(stdStop.vx);

    // 2. Knuckleball low-spin vortex flutter vs calm zero-wind kick
    const knuckA = api.stepBallDynamics(16.0, 0, 1.8, 0.1, 0, 0, 0, 0, 'clear', 0, false, 1);
    expect(Math.abs(knuckA.vy)).toBeGreaterThan(0);

    // 3. Body duel with shielding vs non-shielding
    const duelOut = { impAx: 0, impAy: 0, impBx: 0, impBy: 0, stumbleA: 0, stumbleB: 0, impact: 0 };
    const duelRes = api.resolveBodyDuel(1.8, 0, 1.25, -1.0, 0, 0.9, 1, 0, true, false, duelOut);
    expect(duelRes).toBe(duelOut);
    expect(duelRes.impact).toBeGreaterThan(0.3);
    expect(duelRes.stumbleB).toBeGreaterThan(duelRes.stumbleA);
    expect(Math.hypot(duelRes.impBx, duelRes.impBy)).toBeGreaterThan(Math.hypot(duelRes.impAx, duelRes.impAy));

    // 4. Aerial chest trap vs header deflection
    const trapOut = { vx: 0, vy: 0, vh: 0, h: 0, mode: 'chest' };
    const trapRes = api.computeAerialDeflection(-8.0, 1.0, -0.2, 1.1, 0.6, 0, 1, 0, false, 84, trapOut);
    expect(trapRes).toBe(trapOut);
    expect(trapRes.mode).toBe('chest');
    expect(Math.hypot(trapRes.vx, trapRes.vy)).toBeLessThan(5.0);

    const headOut = { vx: 0, vy: 0, vh: 0, h: 0, mode: 'header' };
    const headRes = api.computeAerialDeflection(2.0, 0, -0.1, 2.0, 1.2, 0.2, 1, 0, true, 88, headOut);
    expect(headRes.mode).toBe('header');
    expect(headRes.vx).toBeGreaterThan(8.0);

    // 5. Cylindrical goalpost spin deflection
    const postOut = { vx: 0, vy: 0, curve: 0, hitSpeed: 0 };
    const postRes = api.deflectOffCylindricalPost(12.0, 2.0, 0.04, -1, 0, postOut);
    expect(postRes).toBe(postOut);
    expect(postRes.vx).toBeLessThan(0);
    expect(Number.isFinite(postRes.curve)).toBe(true);
    expect(postRes.hitSpeed).toBeGreaterThan(0);
  });

  it('builds 32-panel truncated icosahedron match ball geometry and actor PBR textures in Three.js r128', () => {
    const root = process.cwd();
    const threeSrc = fs.readFileSync(path.join(root, 'js', 'three.min.js'), 'utf8');
    const gfxSrc = fs.readFileSync(path.join(root, 'js', 'cowball-v68-gfx.js'), 'utf8');

    const win: Record<string, any> = {
      document: {
        createElement: (tag: string) => (tag === 'canvas' ? createMockCanvas() : {}),
      },
      self: null as any,
    };
    win.window = win;
    win.self = win;
    vm.createContext(win);
    vm.runInContext(threeSrc, win);
    vm.runInContext(gfxSrc, win);

    const gfx = win.CowballGfxV68;
    expect(gfx).toBeTruthy();

    const maps = gfx.getActorMaps(null, false);
    for (const k of ['kitNormal', 'kitRough', 'furNormal', 'furRough', 'hoofNormal', 'hoofRough', 'ballNormal', 'ballRough', 'ballAlbedo']) {
      expect(maps[k]).toBeTruthy();
      expect(maps[k].isTexture).toBe(true);
    }

    const ball = gfx.buildMatchBall32Panel(0.25, false);
    expect(ball.pentCount).toBe(12);
    expect(ball.hexCount).toBe(20);
    expect(ball.seamGeo.attributes.position.count).toBeGreaterThan(100);
    expect(ball.hexGeo.attributes.position.count).toBeGreaterThan(1000);
    expect(ball.pentGeo.attributes.position.count).toBeGreaterThan(500);
    expect(ball.valveGeo.attributes.position.count).toBeGreaterThan(20);

    const pos = ball.hexGeo.attributes.position.array as Float32Array;
    const uv = ball.hexGeo.attributes.uv.array as Float32Array;
    for (let i = 0; i < pos.length; i += 3) {
      const rad = Math.hypot(pos[i], pos[i + 1], pos[i + 2]);
      expect(rad).toBeGreaterThan(0.23);
      expect(rad).toBeLessThan(0.26);
    }
    for (let i = 0; i < uv.length; i++) {
      expect(uv[i]).toBeGreaterThanOrEqual(0);
      expect(uv[i]).toBeLessThanOrEqual(1);
    }
  }, 15000);

  it('hardens save migrations and tactical worker sequence/timeout handling', () => {
    expect(migrate(null).ok).toBe(false);
    expect(migrate([]).ok).toBe(false);

    const res = migrate({
      v: 1,
      lang: 'ru',
      ut: { coins: -250, cards: 'corrupted', squad: null, chem: Number.NaN },
      career: { season: 0, week: -5, points: 999999, budget: -100 },
      av: { number: 300, surname: 'ExtremelyLongCowSurname', coat: 42 },
      savedReplays: 'not-an-array',
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.save.v).toBe(2);
      expect(res.save.savedReplays).toEqual([]);
      const ut = res.save.ut as Record<string, any>;
      expect(ut.coins).toBe(0);
      expect(ut.cards).toEqual([]);
      expect(ut.squad).toEqual([]);
      expect(ut.chem).toBe(0);
      const career = res.save.career as Record<string, any>;
      expect(career.season).toBe(1);
      expect(career.week).toBe(0);
      expect(career.points).toBe(9999);
      expect(career.budget).toBe(0);
      const av = res.save.av as Record<string, any>;
      expect(av.number).toBe(99);
      expect(av.surname.length).toBeLessThanOrEqual(16);
      expect(av.coat).toBeUndefined();
    }

    const client = new TacticalWorkerClient();
    const freshApplied = client.applyResponse({
      seq: 5,
      ballPred: {
        landingX: 10,
        landingY: 20,
        landingT: 1,
        interceptX: 10,
        interceptY: 20,
        interceptT: 1,
        goalArrivalSide: -1,
        goalArrivalY: null,
        samples: [],
      },
      advice: [{ idx: 1, dribbleDx: 1, dribbleDy: 0, runX: 20, runY: 30 }],
    });
    expect(freshApplied).toBe(true);
    expect(client.getAdvice(1)?.runX).toBe(20);

    // Out-of-order older packet must be ignored cleanly
    const staleApplied = client.applyResponse({
      seq: 3,
      ballPred: {
        landingX: 999,
        landingY: 999,
        landingT: 9,
        interceptX: 999,
        interceptY: 999,
        interceptT: 9,
        goalArrivalSide: -1,
        goalArrivalY: null,
        samples: [],
      },
      advice: [{ idx: 1, dribbleDx: -1, dribbleDy: 0, runX: -99, runY: -99 }],
    });
    expect(staleApplied).toBe(false);
    expect(client.droppedStale).toBe(1);
    expect(client.getAdvice(1)?.runX).toBe(20);
  });

  it('keeps cowball-core.js deterministic and wired with FC 27 physics, 32-panel ball & model details', () => {
    const root = process.cwd();
    const core = fs.readFileSync(path.join(root, 'js', 'cowball-core.js'), 'utf8');
    expect(core.match(/Math\.random\s*\(/g) || []).toHaveLength(0);
    expect(core).toContain('buildMatchBall32Panel');
    expect(core).toContain('ballSeamCoreMatV75');
    expect(core).toContain('resolveBodyDuel');
    expect(core).toContain('computeAerialDeflection');
    expect(core).toContain('deflectOffCylindricalPost');
    expect(core).toContain('eyeIrisGeo');
    expect(core).toContain('earInnerGeo');
    expect(core).toContain('armPalm');
    expect(core).toContain('hoofNormal');
  });
});

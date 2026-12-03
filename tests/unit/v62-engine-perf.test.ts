import { describe, expect, it } from 'vitest';
import { createScratchMathPool, RingBufferPool } from '../../src/engine/math-pool';
import {
  evaluateSectorsBatch,
  evaluateSectorVisibility,
  FlatbushSectorIndex,
  SpatialHashGrid2D,
} from '../../src/engine/spatial-index';
import { NoiseField } from '../../src/engine/noise-field';
import {
  computeInfluenceGrid,
  predictBallTrajectory,
  sampleInfluenceGrid,
} from '../../src/engine/ballistics';

describe('v62 engine algorithms and performance modules', () => {
  it('queries nearby entities via zero-allocation SpatialHashGrid2D', () => {
    const grid = new SpatialHashGrid2D(0, 0, 800, 500, 50, 32);
    const cows = [
      { x: 120, y: 200, dismissed: false },
      { x: 142, y: 215, dismissed: false },
      { x: 640, y: 380, dismissed: false },
      { x: 130, y: 205, dismissed: true },
    ];
    grid.rebuild(cows);
    const near = grid.queryRadius(125, 205, 45);
    expect(near).toContain(0);
    expect(near).toContain(1);
    expect(near).not.toContain(2);
    expect(near).not.toContain(3);
  });

  it('indexes stadium sectors with Flatbush and culls rear/off-frustum sectors', () => {
    const sectors = [
      { id: 0, minX: -12, minZ: 16, maxX: 12, maxZ: 24, minY: 0, maxY: 6, nx: 0, nz: -1 },
      { id: 1, minX: -12, minZ: -24, maxX: 12, maxZ: -16, minY: 0, maxY: 6, nx: 0, nz: 1 },
      { id: 2, minX: 48, minZ: -8, maxX: 56, maxZ: 8, minY: 0, maxY: 6, nx: -1, nz: 0 },
    ];
    const index = new FlatbushSectorIndex(sectors);
    expect(index.count).toBe(3);
    expect(index.searchBox(-15, 14, 15, 26)).toEqual([0]);

    const s0 = sectors[0]!;
    const s1 = sectors[1]!;
    const s2 = sectors[2]!;

    // Camera near north stand looking toward south (+Z)
    const front = evaluateSectorVisibility(0, -10, 0, 1, 0.55, s0, 60);
    expect(front.visible).toBe(true);

    // Behind-camera stand far outside viewing cone (camera at z=6 looking +Z)
    const behind = evaluateSectorVisibility(0, 6, 0, 1, 0.65, s1, 60);
    expect(behind.visible).toBe(false);

    // Beyond max distance
    const tooFar = evaluateSectorVisibility(0, 0, 1, 0, 0.55, s2, 35);
    expect(tooFar.visible).toBe(false);
  });

  it('generates deterministic organic wind gusts with NoiseField', () => {
    const a = new NoiseField(27012026);
    const b = new NoiseField(27012026);
    const ga = a.windGust(12.5, 0.6, 2.0);
    const gb = b.windGust(12.5, 0.6, 2.0);
    expect(ga.x).toBeCloseTo(gb.x, 6);
    expect(ga.y).toBeCloseTo(gb.y, 6);
    expect(ga.speed).toBeGreaterThan(0);

    const lut = a.generateLut(16);
    expect(lut.length).toBe(256);
  });

  it('predicts curved & bouncing ball trajectory and computes 12x8 influence map', () => {
    const pred = predictBallTrajectory({
      x: 200,
      y: 225,
      h: 2.2,
      vx: 6.5,
      vy: 0.4,
      vh: 0.25,
      curve: 0.04,
      bounds: { left: 20, right: 780, top: 10, bottom: 440 },
    });
    expect(pred.samples.length).toBeGreaterThan(5);
    expect(pred.landingX).toBeGreaterThan(200);
    expect(pred.landingT).toBeGreaterThan(0);

    const grid = computeInfluenceGrid(
      [
        { x: 180, y: 120, team: 0, role: 'fwd' },
        { x: 620, y: 310, team: 1, role: 'fwd' },
      ],
      20,
      10,
      760,
      430,
    );
    expect(grid.cells.length).toBe(96);
    expect(sampleInfluenceGrid(grid, 180, 120)).toBeGreaterThan(0.4);
    expect(sampleInfluenceGrid(grid, 620, 310)).toBeLessThan(-0.4);
  });

  it('reuses objects cleanly in ScratchMathPool and RingBufferPool', () => {
    const math = createScratchMathPool();
    const out = math.norm2(3, 4);
    expect(out[0]).toBeCloseTo(0.6, 5);
    expect(out[1]).toBeCloseTo(0.8, 5);
    const seg = math.pointSegmentDistSq2(5, 3, 0, 0, 10, 0);
    expect(seg.distSq).toBeCloseTo(9, 5);
    expect(seg.t).toBeCloseTo(0.5, 5);

    const pool = new RingBufferPool(3, (i) => ({ id: i }));
    const first = pool.acquire();
    pool.acquire();
    pool.acquire();
    expect(pool.acquire()).toBe(first);
  });

  it('evaluates sector batch visibility into caller-owned Uint8Arrays without allocations', () => {
    const sectors = [
      { id: 0, minX: -12, minZ: 16, maxX: 12, maxZ: 24, minY: 0, maxY: 6, nx: 0, nz: -1 },
      { id: 1, minX: -12, minZ: -24, maxX: 12, maxZ: -16, minY: 0, maxY: 6, nx: 0, nz: 1 },
      { id: 2, minX: 120, minZ: -8, maxX: 128, maxZ: 8, minY: 0, maxY: 6, nx: -1, nz: 0 },
    ];
    const index = new FlatbushSectorIndex(sectors);
    const outVis = new Uint8Array(3);
    const outLod = new Uint8Array(3);
    const res = evaluateSectorsBatch(index, 0, 6, 0, 1, 0.65, 60, null, null, outVis, outLod);
    expect(res.vis).toBe(outVis);
    expect(res.lod).toBe(outLod);
    expect(outVis[0]).toBe(1);
    expect(outVis[1]).toBe(0);
    expect(outVis[2]).toBe(0);
    expect(res.culledCount).toBe(2);
  });

  it('computes accurate edge-cell influence with bounded Gaussian window', () => {
    const buf = new Float32Array(96);
    const grid = computeInfluenceGrid(
      [
        { x: 25, y: 15, team: 0, role: 'df' },
        { x: 775, y: 435, team: 1, role: 'fw' },
        { x: 30, y: 225, team: 0, role: 'gk' },
      ],
      20,
      10,
      760,
      430,
      12,
      8,
      buf,
    );
    expect(grid.cells).toBe(buf);
    expect(sampleInfluenceGrid(grid, 25, 15)).toBeGreaterThan(0.7);
    expect(sampleInfluenceGrid(grid, 775, 435)).toBeLessThan(-0.7);
    // Mid-pitch should remain negligible beyond cutoff
    expect(Math.abs(sampleInfluenceGrid(grid, 400, 225))).toBeLessThan(0.05);
  });
});

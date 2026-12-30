import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBallLodTier,
  computeCowLodTier,
  computeCrowdLodState,
  computePerformanceBudgets,
  computeStadiumMaxDetailLevel,
  normalizeGfxTier,
} from './lod-quality';

describe('lod-quality', () => {
  it('normalizes unknown tiers safely to med', () => {
    assert.equal(normalizeGfxTier('ultra'), 'ultra');
    assert.equal(normalizeGfxTier('invalid'), 'med');
    assert.equal(normalizeGfxTier(undefined), 'med');
  });

  it('selects 3-tier cow LODs across camera distances and touch/low presets', () => {
    assert.equal(computeCowLodTier(50, 'ultra', 0, false), 0);
    assert.equal(computeCowLodTier(600, 'ultra', 0, false), 1);
    assert.equal(computeCowLodTier(1300, 'ultra', 0, false), 2);

    assert.equal(computeCowLodTier(50, 'low', 0, false), 1);
    assert.equal(computeCowLodTier(300, 'low', 0, false), 2);
    assert.equal(computeCowLodTier(200, 'med', 0, true), 1);
  });

  it('selects 4-tier stadium micro-detail ceilings by distance and preset', () => {
    assert.equal(computeStadiumMaxDetailLevel(120, 'high', 0, false), 3);
    assert.equal(computeStadiumMaxDetailLevel(700, 'high', 0, false), 2);
    assert.equal(computeStadiumMaxDetailLevel(1600, 'high', 0, false), 1);
    assert.equal(computeStadiumMaxDetailLevel(2500, 'high', 0, false), 0);

    assert.equal(computeStadiumMaxDetailLevel(120, 'low', 0, false), 1);
    assert.equal(computeStadiumMaxDetailLevel(900, 'low', 0, false), 0);
  });

  it('keeps mobile/low budgets light while enabling WebGL2 MSAA when appropriate', () => {
    const deskUltra = computePerformanceBudgets({
      gfxTier: 'ultra',
      isTouch: false,
      isSoftwareGl: false,
      powerSave: false,
      autoPerfTier: 0,
      resPct: 100,
      shaderFxOn: true,
      fxaaOn: true,
    });
    assert.equal(deskUltra.msaaSamples, 4);
    assert.equal(deskUltra.fxaaFallback, false);
    assert.equal(deskUltra.shadowEnabled, true);
    assert.equal(deskUltra.dprCap, 1.35);

    const touchMed = computePerformanceBudgets({
      gfxTier: 'med',
      isTouch: true,
      isSoftwareGl: false,
      powerSave: false,
      autoPerfTier: 0,
      resPct: 100,
      shaderFxOn: true,
      fxaaOn: true,
    });
    assert.equal(touchMed.msaaSamples, 2);
    assert.equal(touchMed.dprCap, 1.0);
    assert.equal(touchMed.mistEnabled, false);
    assert.ok(touchMed.grassCount <= 1400);

    const lowTier = computePerformanceBudgets({
      gfxTier: 'low',
      isTouch: true,
      isSoftwareGl: false,
      powerSave: false,
      autoPerfTier: 0,
      resPct: 100,
      shaderFxOn: true,
      fxaaOn: true,
    });
    assert.equal(lowTier.msaaSamples, 0);
    assert.equal(lowTier.fxaaFallback, true);
    assert.equal(lowTier.shadowEnabled, false);
    assert.equal(lowTier.bloomPasses, 0);
    assert.equal(lowTier.grassCount, 0);
  });

  it('switches ball and crowd LOD tiers cleanly by distance, height, and preset', () => {
    assert.equal(computeBallLodTier(120, 'high', 0, false), 0);
    assert.equal(computeBallLodTier(700, 'high', 0, false), 1);
    assert.equal(computeBallLodTier(220, 'low', 0, false), 1);

    const closeCrowd = computeCrowdLodState(11, 'high', 0, 260, false);
    assert.equal(closeCrowd.count, 260);
    assert.equal(closeCrowd.showHorns, true);
    assert.equal(closeCrowd.showEars, true);

    const highCamCrowd = computeCrowdLodState(26, 'med', 0, 260, false);
    assert.ok(highCamCrowd.count < 260);
    assert.equal(highCamCrowd.showHorns, false);
    assert.equal(highCamCrowd.showMuzzles, false);

    const lowCrowd = computeCrowdLodState(10, 'low', 0, 200, false);
    assert.equal(lowCrowd.count, 110);
    assert.equal(lowCrowd.showEars, false);
  });
});

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  GRAPHICS_PIPELINE_FEATURES,
  sampleTileableNoise,
  sampleTileableFbm,
  buildProceduralHeightfield,
  buildRoughnessProfile,
  buildSoftContactAoRgba,
  buildEdgeCreaseAoRgba,
  buildVerticalAoMapRgba,
  computeAcesExposure,
  computeContactAoTransform,
  computeDirectionalShadowConfig,
  heightfieldToNormalRgba,
  heightfieldToAlbedoNoiseRgba,
  heightfieldToRoughnessRgba,
  heightfieldToSpecularRgba,
  computeFresnelRimLighting,
  computeSubsurfaceProfile,
  evaluateRimAndSssFactor,
  computeVolumetricFogConfig,
  evaluateVolumetricBeamFalloff,
  computeGoalFlashEnvelope,
  computeEmissiveBloomConfig,
  computePlanarReflectionConfig,
  computeWaterCausticsConfig,
  evaluateWaterFresnelAndCaustic,
} from './procedural-materials';

describe('procedural-materials', () => {
  it('wraps periodic value noise seamlessly across [0, 1] edges', () => {
    for (let i = 0; i < 16; i++) {
      const v = i / 16;
      const a = sampleTileableNoise(0, v, 8, 8, 42);
      const b = sampleTileableNoise(1, v, 8, 8, 42);
      assert.ok(Math.abs(a - b) < 1e-6, `horizontal seam mismatch at v=${v}: ${a} vs ${b}`);
      const c = sampleTileableNoise(v, 0, 8, 8, 42);
      const d = sampleTileableNoise(v, 1, 8, 8, 42);
      assert.ok(Math.abs(c - d) < 1e-6, `vertical seam mismatch at v=${v}: ${c} vs ${d}`);
    }
    const fbmA = sampleTileableFbm(0, 0.25, 4, 4, 4, 99);
    const fbmB = sampleTileableFbm(1, 0.25, 4, 4, 4, 99);
    assert.ok(Math.abs(fbmA - fbmB) < 1e-6, 'fBm must be seamless across edges');
  });

  it('produces deterministic bounded heightfields with real variance for every surface kind', () => {
    const kinds = ['grass', 'concrete', 'track', 'leather', 'fabric', 'ground', 'metal'] as const;
    for (const kind of kinds) {
      const h1 = buildProceduralHeightfield(kind, 32, 777);
      const h2 = buildProceduralHeightfield(kind, 32, 777);
      assert.equal(h1.length, 32 * 32);
      let min = 1, max = 0;
      for (let i = 0; i < h1.length; i++) {
        assert.equal(h1[i], h2[i], `${kind} heightfield should be deterministic`);
        assert.ok(h1[i] >= 0 && h1[i] <= 1, `${kind} value out of [0,1]: ${h1[i]}`);
        if (h1[i] < min) min = h1[i];
        if (h1[i] > max) max = h1[i];
      }
      assert.ok(max - min > 0.12, `${kind} heightfield looks flat: range ${(max - min).toFixed(3)}`);
    }
  });

  it('encodes normalized tangent-space RGB normals facing +Z with alpha=255', () => {
    const hf = buildProceduralHeightfield('grass', 32, 123);
    const rgba = heightfieldToNormalRgba(hf, 32, 2.4);
    assert.equal(rgba.length, 32 * 32 * 4);
    let nonFlat = 0;
    for (let i = 0; i < 32 * 32; i++) {
      const nx = rgba[i * 4] / 127.5 - 1;
      const ny = rgba[i * 4 + 1] / 127.5 - 1;
      const nz = rgba[i * 4 + 2] / 127.5 - 1;
      const len = Math.hypot(nx, ny, nz);
      assert.ok(Math.abs(len - 1) < 0.04, `normal length deviated from 1: ${len}`);
      assert.ok(nz > 0.1, `tangent-space normal must face +Z, got ${nz}`);
      assert.equal(rgba[i * 4 + 3], 255);
      if (Math.abs(nx) > 0.04 || Math.abs(ny) > 0.04) nonFlat++;
    }
    assert.ok(nonFlat > 200, `expected textured normal variation, got ${nonFlat} non-flat pixels`);
  });

  it('produces mid-bright albedo noise RGBA without NaN or clipping artifacts', () => {
    const hf = buildProceduralHeightfield('concrete', 16, 55);
    const rgba = heightfieldToAlbedoNoiseRgba(hf, 16, 0.25, 0.1);
    assert.equal(rgba.length, 16 * 16 * 4);
    for (let i = 0; i < 16 * 16; i++) {
      assert.equal(rgba[i * 4 + 3], 255);
      assert.ok(rgba[i * 4] >= 120 && rgba[i * 4] <= 255);
    }
  });

  it('maps grass rougher than leather and metal, and encodes inverse specular RGBA accurately', () => {
    const size = 32;
    const meanByte = (arr: Uint8ClampedArray): number => {
      let sum = 0;
      for (let i = 0; i < arr.length; i += 4) sum += arr[i];
      return sum / (arr.length / 4);
    };
    const grassHf = buildProceduralHeightfield('grass', size, 101);
    const leatherHf = buildProceduralHeightfield('leather', size, 101);
    const metalHf = buildProceduralHeightfield('metal', size, 101);

    const grassRough = heightfieldToRoughnessRgba(grassHf, size, 'grass');
    const leatherRough = heightfieldToRoughnessRgba(leatherHf, size, 'leather');
    const metalRough = heightfieldToRoughnessRgba(metalHf, size, 'metal');
    const metalSpec = heightfieldToSpecularRgba(metalHf, size, 'metal');

    assert.ok(meanByte(grassRough) > meanByte(leatherRough), 'grass must be rougher than leather ball');
    assert.ok(meanByte(leatherRough) > meanByte(metalRough), 'leather ball must be rougher than brushed metal');
    for (let i = 0; i < metalRough.length; i += 4) {
      assert.equal(metalSpec[i], 255 - metalRough[i], 'specular must invert roughness exactly');
      assert.equal(metalSpec[i + 3], 255, 'alpha must remain opaque');
    }
    assert.ok(buildRoughnessProfile('metal').shininess > buildRoughnessProfile('grass').shininess);
  });

  it('computes balanced bounded ACES Filmic exposure across time of day and weather', () => {
    const day = computeAcesExposure('day', 'clear');
    const dusk = computeAcesExposure('dusk', 'clear');
    const night = computeAcesExposure('night', 'clear');
    const nightRain = computeAcesExposure('night', 'rain');
    assert.ok(day >= 0.85 && day <= 1.45);
    assert.ok(day <= dusk && dusk <= night, 'exposure should brighten gently from day to night');
    assert.ok(nightRain > night, 'rainy night should receive a small visibility boost');
    assert.equal(computeAcesExposure('unknown', 'clear'), day);
  });

  it('computes tightly fitted directional shadow frustums and Software GL cap cleanly', () => {
    const dayGpu = computeDirectionalShadowConfig('day', 1, 2048, false);
    const duskScaled = computeDirectionalShadowConfig('dusk', 1.4, 1024, false);
    const swGl = computeDirectionalShadowConfig('night', 1, 2048, true);

    assert.equal(dayGpu.mapSize, 2048);
    assert.ok(dayGpu.right >= 19 && dayGpu.top >= 12);
    assert.ok(duskScaled.posY < dayGpu.posY * 1.4 && duskScaled.radius > dayGpu.radius, 'dusk should cast softer, lower-angle shadows');
    assert.ok(duskScaled.right > dayGpu.right, 'larger field scale expands shadow frustum');
    assert.equal(swGl.mapSize, 512, 'Software GL caps shadow resolution to 512 for speed');
  });

  it('builds seamless radial contact AO, edge crease AO, and vertical crevice aoMap textures', () => {
    const contact = buildSoftContactAoRgba(32, 0.5);
    const centerAlpha = contact[(16 * 32 + 16) * 4 + 3];
    const edgeAlpha = contact[3];
    assert.ok(centerAlpha > 110 && edgeAlpha === 0, `expected dense center (${centerAlpha}) and zero outer rim (${edgeAlpha})`);

    const crease = buildEdgeCreaseAoRgba(8, 32, 0.4);
    assert.ok(crease[3] > crease[(31 * 8) * 4 + 3] && crease[(31 * 8) * 4 + 3] === 0);

    const vertAo = buildVerticalAoMapRgba(16, 132);
    assert.equal(vertAo[0], 132);
    assert.equal(vertAo[(15 * 16) * 4], 255);

    const grounded = computeContactAoTransform(0, 1.2, 0.8);
    const airborne = computeContactAoTransform(1.5, 1.2, 0.8, 2.5);
    assert.equal(grounded.opacity, 1);
    assert.ok(airborne.opacity < 0.4 && airborne.scaleX < grounded.scaleX);
  });

  it('computes calibrated Fresnel rim and subsurface scattering profiles across tod and angles', () => {
    const dayRim = computeFresnelRimLighting('day', 'clear');
    const duskRim = computeFresnelRimLighting('dusk', 'clear');
    const rainRim = computeFresnelRimLighting('day', 'rain');
    assert.ok(duskRim.strength > dayRim.strength && duskRim.colorHex !== dayRim.colorHex);
    assert.ok(rainRim.strength < dayRim.strength);

    const earSss = computeSubsurfaceProfile('ear', 'day', 'clear');
    const flagSss = computeSubsurfaceProfile('flag', 'dusk', 'clear');
    const netSss = computeSubsurfaceProfile('net', 'night', 'clear');
    assert.ok(earSss.strength > 0.3 && flagSss.strength > earSss.strength && netSss.strength > 0.2);

    const grazingBacklit = evaluateRimAndSssFactor(0.1, 0.7, 0.92);
    const centerFront = evaluateRimAndSssFactor(0.95, -0.5, 0.0);
    assert.ok(grazingBacklit.rimFactor > centerFront.rimFactor * 10, 'grazing sunlit silhouette gets strong Fresnel rim');
    assert.ok(grazingBacklit.sssFactor > centerFront.sssFactor * 4, 'backlit view produces strong SSS transmission');
  });

  it('computes Volumetric Fog & beam falloff cleanly across tod/weather without hard edges', () => {
    const dayClear = computeVolumetricFogConfig('day', 'clear');
    const nightClear = computeVolumetricFogConfig('night', 'clear');
    const nightFog = computeVolumetricFogConfig('night', 'fog');
    assert.ok(nightClear.beamOpacity > dayClear.beamOpacity * 2.5, 'night floodlight beams should be much stronger than noon');
    assert.ok(nightFog.fogDensity > nightClear.fogDensity * 2.0, 'fog weather must densify volumetric mist');
    assert.ok(nightFog.beamOpacity > nightClear.beamOpacity, 'foggy air must scatter floodlight beams stronger');

    assert.equal(evaluateVolumetricBeamFalloff(0, 0.4), 0, 'silhouette edge NdotV=0 must vanish completely');
    assert.equal(evaluateVolumetricBeamFalloff(0.9, 0), 0, 'top cap axialT=0 must start seamlessly at 0');
    assert.equal(evaluateVolumetricBeamFalloff(0.9, 1), 0, 'bottom tail axialT=1 must dissolve cleanly to 0');
    assert.ok(evaluateVolumetricBeamFalloff(0.85, 0.25) > evaluateVolumetricBeamFalloff(0.25, 0.25));
  });

  it('computes Emissive Bloom halos & goal strobe envelope properly', () => {
    const dayBloom = computeEmissiveBloomConfig('day', 'clear', 0);
    const nightBloom = computeEmissiveBloomConfig('night', 'clear', 0);
    const goalPeak = computeGoalFlashEnvelope(14, true);
    const goalBloom = computeEmissiveBloomConfig('night', 'clear', goalPeak);

    assert.ok(nightBloom.lampHaloOpacity > dayBloom.lampHaloOpacity * 2);
    assert.ok(nightBloom.boardHaloOpacity > dayBloom.boardHaloOpacity);
    assert.ok(goalPeak > 0.35 && goalPeak <= 1);
    assert.equal(computeGoalFlashEnvelope(14, false), 0);
    assert.equal(computeGoalFlashEnvelope(300, true), 0);
    assert.ok(goalBloom.lampHaloOpacity > nightBloom.lampHaloOpacity);
    assert.ok(goalBloom.lampHaloScale > nightBloom.lampHaloScale);
  });

  it('computes Planar Reflection & Water Caustics across coastal/rain/tod cleanly', () => {
    const dryClassic = computePlanarReflectionConfig('classic', 'clear', 'day', false, false);
    const rainGpu = computePlanarReflectionConfig('classic', 'rain', 'night', false, false);
    const coastalSw = computePlanarReflectionConfig('coastal', 'clear', 'dusk', true, false);
    assert.equal(dryClassic.active, false);
    assert.equal(rainGpu.active, true);
    assert.equal(rainGpu.rtWidth, 512);
    assert.equal(coastalSw.active, true);
    assert.equal(coastalSw.rtWidth, 256, 'Software GL caps planar RT resolution for fast rendering');
    assert.ok(rainGpu.reflectivity > dryClassic.reflectivity);

    const causticsDay = computeWaterCausticsConfig('coastal', 'clear', 'day');
    const causticsDusk = computeWaterCausticsConfig('coastal', 'clear', 'dusk');
    assert.equal(causticsDay.active, true);
    assert.ok(causticsDusk.intensity > causticsDay.intensity && causticsDusk.tintHex !== causticsDay.tintHex);

    const grazing = evaluateWaterFresnelAndCaustic(0.08, 1.2, 0.8, 1.0);
    const straightDown = evaluateWaterFresnelAndCaustic(0.96, 1.2, 0.8, 1.0);
    assert.ok(grazing.fresnel > straightDown.fresnel * 4, 'water Fresnel must rise sharply at grazing angles');
    assert.ok(grazing.caustic >= 0 && grazing.caustic <= 1);
  });

  it('lists all 12 graphics pipeline features with Stages 1-5 (all 12) active', () => {
    assert.equal(GRAPHICS_PIPELINE_FEATURES.length, 12);
    const noise = GRAPHICS_PIPELINE_FEATURES.find(f => f.id === 'proceduralNoise');
    const aces = GRAPHICS_PIPELINE_FEATURES.find(f => f.id === 'acesToneMap');
    const rim = GRAPHICS_PIPELINE_FEATURES.find(f => f.id === 'fresnelRim');
    const norm = GRAPHICS_PIPELINE_FEATURES.find(f => f.id === 'normalMap');
    const rough = GRAPHICS_PIPELINE_FEATURES.find(f => f.id === 'roughnessMap');
    const shadows = GRAPHICS_PIPELINE_FEATURES.find(f => f.id === 'softShadows');
    const ao = GRAPHICS_PIPELINE_FEATURES.find(f => f.id === 'ambientOcclusion');
    const sss = GRAPHICS_PIPELINE_FEATURES.find(f => f.id === 'sss');
    const fog = GRAPHICS_PIPELINE_FEATURES.find(f => f.id === 'volumetricFog');
    const bloom = GRAPHICS_PIPELINE_FEATURES.find(f => f.id === 'emissiveBloom');
    const refl = GRAPHICS_PIPELINE_FEATURES.find(f => f.id === 'planarReflection');
    const caustics = GRAPHICS_PIPELINE_FEATURES.find(f => f.id === 'waterCaustics');
    assert.ok(noise?.lockedOn && noise.implemented, 'procedural noise must be locked ON and live');
    assert.ok(aces?.lockedOn && aces.implemented, 'ACES tone mapping must be locked ON and live');
    assert.ok(rim?.lockedOn && rim.implemented, 'Fresnel rim light must be locked ON and live');
    assert.ok(norm && !norm.lockedOn && norm.implemented && norm.key === 'gfxNormalMap', 'normal mapping must be toggleable and live');
    assert.ok(rough && !rough.lockedOn && rough.implemented && rough.key === 'gfxRoughnessMap', 'roughness mapping must be toggleable and live');
    assert.ok(shadows && !shadows.lockedOn && shadows.implemented && shadows.key === 'gfxShadows', 'soft directional shadows must be toggleable and live');
    assert.ok(ao && !ao.lockedOn && ao.implemented && ao.key === 'gfxAo', 'ambient occlusion must be toggleable and live');
    assert.ok(sss && !sss.lockedOn && sss.implemented && sss.key === 'gfxSss', 'subsurface scattering must be toggleable and live');
    assert.ok(fog && !fog.lockedOn && fog.implemented && fog.key === 'gfxVolumetricFog', 'volumetric fog must be toggleable and live');
    assert.ok(bloom && !bloom.lockedOn && bloom.implemented && bloom.key === 'gfxEmissiveBloom', 'emissive bloom must be toggleable and live');
    assert.ok(refl && !refl.lockedOn && refl.implemented && refl.key === 'gfxPlanarReflection', 'planar reflection must be toggleable and live');
    assert.ok(caustics && !caustics.lockedOn && caustics.implemented && caustics.key === 'gfxWaterCaustics', 'water caustics must be toggleable and live');
    assert.equal(GRAPHICS_PIPELINE_FEATURES.filter(f => !f.implemented).length, 0, 'all 12 graphics pipeline effects must now be implemented');
  });
});

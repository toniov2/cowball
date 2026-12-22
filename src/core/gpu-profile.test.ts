import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { classifyGpuHardware } from './gpu-profile';

describe('gpu-profile', () => {
  it('enables full HDR HalfFloat, 4x MSAA, 8x anisotropy, and 2048 shadows on NVIDIA/AMD/Apple Silicon', () => {
    const rtx = classifyGpuHardware({
      renderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Direct3D11 vs_5_0 ps_5_0)',
      vendor: 'Google Inc. (NVIDIA)',
      isWebGL2: true,
      maxSamples: 8,
      maxAnisotropy: 16,
      maxTextureSize: 16384,
      hasHalfFloatRT: true,
      hasFloatLinear: true,
    });
    assert.equal(rtx.family, 'nvidia');
    assert.equal(rtx.tierClass, 'discrete');
    assert.equal(rtx.recommendedAnisotropy, 8);
    assert.equal(rtx.recommendedMsaaSamples, 4);
    assert.equal(rtx.preferHalfFloatRT, true);
    assert.equal(rtx.shadowMapCap, 2048);
    assert.equal(rtx.allowAoAndDof, true);

    const apple = classifyGpuHardware({
      renderer: 'Apple M3 Pro',
      vendor: 'Apple',
      isWebGL2: true,
      maxSamples: 4,
      maxAnisotropy: 16,
      maxTextureSize: 16384,
      hasHalfFloatRT: true,
      hasFloatLinear: true,
    });
    assert.equal(apple.family, 'apple');
    assert.equal(apple.tierClass, 'apple_silicon');
    assert.equal(apple.recommendedMsaaSamples, 4);
    assert.equal(apple.preferHalfFloatRT, true);

    const rx = classifyGpuHardware({
      renderer: 'AMD Radeon RX 7800 XT',
      vendor: 'ATI Technologies Inc.',
      isWebGL2: true,
      maxSamples: 4,
      maxAnisotropy: 16,
      maxTextureSize: 16384,
      hasHalfFloatRT: true,
      hasFloatLinear: true,
    });
    assert.equal(rx.family, 'amd');
    assert.equal(rx.tierClass, 'discrete');
  });

  it('protects fillrate on Intel integrated GPUs and mobile Adreno/Mali GPUs', () => {
    const intel = classifyGpuHardware({
      renderer: 'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11 vs_5_0 ps_5_0)',
      vendor: 'Intel',
      isWebGL2: true,
      maxSamples: 4,
      maxAnisotropy: 16,
      maxTextureSize: 16384,
      hasHalfFloatRT: true,
      hasFloatLinear: true,
    });
    assert.equal(intel.family, 'intel');
    assert.equal(intel.tierClass, 'integrated');
    assert.equal(intel.recommendedMsaaSamples, 2);
    assert.equal(intel.recommendedAnisotropy, 4);
    assert.equal(intel.preferHalfFloatRT, false);
    assert.equal(intel.shadowMapCap, 1024);
    assert.equal(intel.allowAoAndDof, false);

    const adreno = classifyGpuHardware({
      renderer: 'Adreno (TM) 740',
      vendor: 'Qualcomm',
      isWebGL2: true,
      maxSamples: 4,
      maxAnisotropy: 16,
      maxTextureSize: 8192,
      hasHalfFloatRT: true,
      hasFloatLinear: true,
      isTouch: true,
    });
    assert.equal(adreno.family, 'adreno');
    assert.equal(adreno.tierClass, 'mobile');
    assert.equal(adreno.recommendedMsaaSamples, 2);
    assert.equal(adreno.preferHalfFloatRT, false);
  });

  it('disables expensive features on Software GL renderers', () => {
    const sw = classifyGpuHardware({
      renderer: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)))',
      vendor: 'Google Inc.',
      isWebGL2: true,
      maxSamples: 4,
      maxAnisotropy: 4,
      hasHalfFloatRT: true,
      hasFloatLinear: true,
    });
    assert.equal(sw.isSoftwareGl, true);
    assert.equal(sw.family, 'software');
    assert.equal(sw.recommendedMsaaSamples, 0);
    assert.equal(sw.recommendedAnisotropy, 1);
    assert.equal(sw.shadowMapCap, 512);
    assert.equal(sw.dprMaxCap, 1.0);
  });
});

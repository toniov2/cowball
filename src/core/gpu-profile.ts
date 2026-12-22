export type GpuFamily =
  | 'nvidia'
  | 'amd'
  | 'apple'
  | 'intel'
  | 'adreno'
  | 'mali'
  | 'powervr'
  | 'software'
  | 'other';

export type GpuTierClass =
  | 'discrete'
  | 'apple_silicon'
  | 'integrated'
  | 'mobile'
  | 'software';

export interface GpuProbeInput {
  renderer?: string;
  vendor?: string;
  isWebGL2?: boolean;
  maxSamples?: number;
  maxAnisotropy?: number;
  maxTextureSize?: number;
  hasHalfFloatRT?: boolean;
  hasFloatLinear?: boolean;
  isTouch?: boolean;
}

export interface GpuHardwareProfile {
  family: GpuFamily;
  tierClass: GpuTierClass;
  isSoftwareGl: boolean;
  isWebGL2: boolean;
  rendererName: string;
  vendorName: string;
  recommendedAnisotropy: number;
  recommendedMsaaSamples: 0 | 2 | 4;
  preferHalfFloatRT: boolean;
  shadowMapCap: 512 | 1024 | 2048;
  dprMaxCap: number;
  allowAoAndDof: boolean;
  label: string;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function classifyGpuHardware(input: GpuProbeInput = {}): GpuHardwareProfile {
  const rendererName = String(input.renderer || '').trim();
  const vendorName = String(input.vendor || '').trim();
  const sig = `${vendorName} ${rendererName}`;
  const isWebGL2 = Boolean(input.isWebGL2);
  const isTouch = Boolean(input.isTouch);
  const hwSamples = Math.max(0, Math.floor(Number(input.maxSamples) || 0));
  const hwAniso = Math.max(1, Math.floor(Number(input.maxAnisotropy) || 1));
  const maxTex = Math.max(1024, Math.floor(Number(input.maxTextureSize) || 4096));
  const hasHalfFloatRT = Boolean(input.hasHalfFloatRT);
  const hasFloatLinear = Boolean(input.hasFloatLinear);

  const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render|Mesa OffScreen/i.test(sig);

  let family: GpuFamily = 'other';
  let tierClass: GpuTierClass = isTouch ? 'mobile' : 'integrated';

  if (isSoftwareGl) {
    family = 'software';
    tierClass = 'software';
  } else if (/\bNVIDIA\b|GeForce|RTX\s?\d|GTX\s?\d|Quadro|TITAN|Tegra/i.test(sig)) {
    family = 'nvidia';
    tierClass = /Tegra/i.test(sig) && isTouch ? 'mobile' : 'discrete';
  } else if (/\bApple\b|\bM[1-9]\b|Apple GPU/i.test(sig)) {
    family = 'apple';
    tierClass = isTouch ? 'mobile' : 'apple_silicon';
  } else if (/\bAMD\b|Radeon|FirePro|\bATI\b/i.test(sig)) {
    family = 'amd';
    const isApu = /Radeon\(TM\) Graphics|Radeon Graphics|Vega\s?(3|6|7|8|9|10|11)\b|780M|760M|680M|660M/i.test(rendererName);
    tierClass = isApu ? 'integrated' : 'discrete';
  } else if (/\bIntel\b|Iris|UHD|HD Graphics|\bArc\b/i.test(sig)) {
    family = 'intel';
    const isArcDiscrete = /\bArc\b\s*(A|B)\d{3}/i.test(rendererName);
    tierClass = isArcDiscrete ? 'discrete' : 'integrated';
  } else if (/Adreno/i.test(sig)) {
    family = 'adreno';
    tierClass = 'mobile';
  } else if (/Mali|Immortalis/i.test(sig)) {
    family = 'mali';
    tierClass = 'mobile';
  } else if (/PowerVR|ImgTec/i.test(sig)) {
    family = 'powervr';
    tierClass = 'mobile';
  } else if (!isTouch && maxTex >= 16384 && hwSamples >= 4) {
    tierClass = 'discrete';
  }

  let recommendedAnisotropy = 1;
  if (!isSoftwareGl) {
    const targetAniso = tierClass === 'discrete' || tierClass === 'apple_silicon' ? 8 : 4;
    recommendedAnisotropy = clamp(Math.min(hwAniso, targetAniso), 1, 8);
  }

  let recommendedMsaaSamples: 0 | 2 | 4 = 0;
  if (!isSoftwareGl && isWebGL2 && hwSamples >= 2) {
    if (tierClass === 'discrete' || tierClass === 'apple_silicon') {
      recommendedMsaaSamples = hwSamples >= 4 ? 4 : 2;
    } else {
      recommendedMsaaSamples = 2;
    }
  }

  const preferHalfFloatRT =
    !isSoftwareGl &&
    hasHalfFloatRT &&
    hasFloatLinear &&
    (tierClass === 'discrete' || tierClass === 'apple_silicon');

  const shadowMapCap: 512 | 1024 | 2048 = isSoftwareGl
    ? 512
    : tierClass === 'discrete' || tierClass === 'apple_silicon'
      ? (maxTex >= 4096 ? 2048 : 1024)
      : 1024;

  const dprMaxCap = isSoftwareGl
    ? 1.0
    : tierClass === 'discrete' || tierClass === 'apple_silicon'
      ? 2.0
      : tierClass === 'integrated'
        ? 1.35
        : 1.25;

  const allowAoAndDof = !isSoftwareGl && (tierClass === 'discrete' || tierClass === 'apple_silicon');

  const label = isSoftwareGl
    ? 'Software GL'
    : rendererName
      ? rendererName.replace(/^ANGLE\s*\([^,]*,\s*/i, '').replace(/,\s*OpenGL.*$|\)$/, '').slice(0, 48)
      : `${family.toUpperCase()} (${tierClass})`;

  return {
    family,
    tierClass,
    isSoftwareGl,
    isWebGL2,
    rendererName,
    vendorName,
    recommendedAnisotropy,
    recommendedMsaaSamples,
    preferHalfFloatRT,
    shadowMapCap,
    dprMaxCap,
    allowAoAndDof,
    label,
  };
}

export type TimeOfDay = 'day' | 'dusk' | 'night';
export type WeatherKind = 'clear' | 'rain' | 'snow' | 'fog';

export interface SunPreset {
  dir: [number, number, number];
  sunColor: number;
  coronaColor: number;
  glareStrength: number;
  discSize: number;
}

export const SUN_PRESETS: Record<TimeOfDay, SunPreset> = {
  day: {
    dir: [-0.56, 0.64, -0.52],
    sunColor: 0xfff6dd,
    coronaColor: 0xffdf99,
    glareStrength: 0.78,
    discSize: 0.052,
  },
  dusk: {
    dir: [-0.74, 0.23, -0.63],
    sunColor: 0xffae5e,
    coronaColor: 0xff6e38,
    glareStrength: 1.05,
    discSize: 0.068,
  },
  night: {
    dir: [0.54, 0.56, -0.62],
    sunColor: 0xdcecff,
    coronaColor: 0x89b8ff,
    glareStrength: 0.24,
    discSize: 0.04,
  },
};

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Computes screen-space solar glare visibility from sun-to-camera alignment dot product and NDC coords.
 * Fades cleanly near screen edges, behind the camera, and in overcast rain/fog.
 */
export function computeSunGlareVisibility(
  viewDotSun: number,
  ndcX: number,
  ndcY: number,
  tod: TimeOfDay,
  weather: WeatherKind,
): number {
  if (!Number.isFinite(viewDotSun) || viewDotSun <= 0.05) return 0;
  const preset = SUN_PRESETS[tod] ?? SUN_PRESETS.day;
  const weatherAtten =
    weather === 'fog' ? 0.14 : weather === 'rain' ? 0.26 : weather === 'snow' ? 0.45 : 1.0;

  const forwardMask = smoothstep(0.08, 0.72, viewDotSun);
  const edgeX = 1.0 - smoothstep(0.85, 1.45, Math.abs(ndcX));
  const edgeY = 1.0 - smoothstep(0.85, 1.45, Math.abs(ndcY));
  return clamp(preset.glareStrength * weatherAtten * forwardMask * edgeX * edgeY, 0, 1.25);
}

/**
 * Recommends quarter-res bloom scale divisor from target shader quality & device load.
 */
export function getBloomDivisor(qualityTier: number, isTouch: boolean): number {
  if (qualityTier <= 0) return 4;
  if (isTouch && qualityTier === 1) return 4;
  return qualityTier >= 2 ? 2 : 3;
}

export interface AtmospherePreset {
  zenith: number;
  midSky: number;
  horizon: number;
  scatterColor: number;
  duskMix: number;
  nightMix: number;
  floodlightPower: number;
  exposureMul: number;
}

export const ATMOSPHERE_PRESETS: Record<TimeOfDay, AtmospherePreset> = {
  day: {
    zenith: 0x1d68d8,
    midSky: 0x62b6ff,
    horizon: 0xd4ecff,
    scatterColor: 0xfff1cc,
    duskMix: 0.0,
    nightMix: 0.0,
    floodlightPower: 0.0,
    exposureMul: 1.0,
  },
  dusk: {
    zenith: 0x262968,
    midSky: 0xd15d7c,
    horizon: 0xffa463,
    scatterColor: 0xff8c42,
    duskMix: 1.0,
    nightMix: 0.2,
    floodlightPower: 0.72,
    exposureMul: 1.04,
  },
  night: {
    zenith: 0x030714,
    midSky: 0x0b1636,
    horizon: 0x1f3366,
    scatterColor: 0x89b8ff,
    duskMix: 0.0,
    nightMix: 1.0,
    floodlightPower: 1.12,
    exposureMul: 1.02,
  },
};

export function computeAtmosphereFog(
  weather: WeatherKind,
  stadiumFogFar: number,
  viewDistPct: number,
): { near: number; far: number; hemiMul: number; dirMul: number } {
  const baseFar = Number.isFinite(stadiumFogFar) ? clamp(stadiumFogFar, 80, 260) : 170;
  const distScale = clamp((Number.isFinite(viewDistPct) ? viewDistPct : 100) / 100, 0.5, 2.0);
  let near = 70;
  let farMul = 1.0;
  let hemiMul = 1.0;
  let dirMul = 1.0;

  if (weather === 'rain') {
    near = 28;
    farMul = 0.62;
    hemiMul = 0.85;
    dirMul = 0.78;
  } else if (weather === 'snow') {
    near = 38;
    farMul = 0.74;
    hemiMul = 0.94;
    dirMul = 0.9;
  } else if (weather === 'fog') {
    near = 12;
    farMul = 0.4;
    hemiMul = 0.72;
    dirMul = 0.62;
  }

  return {
    near,
    far: Math.round(baseFar * farMul * distScale),
    hemiMul,
    dirMul,
  };
}

export function computeFloodlightBeamOpacity(
  lampLevel: number,
  weather: WeatherKind,
  isSoftwareGl: boolean,
  qualityLow: boolean,
): number {
  if (isSoftwareGl || qualityLow || lampLevel <= 0.1) return 0;
  const weatherBoost = weather === 'fog' ? 1.55 : weather === 'rain' ? 1.32 : 1.0;
  return clamp((lampLevel - 0.1) * 0.16 * weatherBoost, 0, 0.26);
}

/**
 * Computes breathing fog bounds for heavy fog without overwriting stadium/viewDist scaling.
 */
export function computeFogModulation(
  weather: WeatherKind,
  baseNear: number,
  baseFar: number,
  phaseRad: number,
): { near: number; far: number } {
  if (weather !== 'fog') {
    return { near: baseNear, far: baseFar };
  }
  const mod = 0.045 * Math.sin(phaseRad * 0.006);
  return {
    near: Math.max(4, baseNear * (1 + mod)),
    far: Math.max(24, baseFar * (1 + mod) + Math.sin(phaseRad * 0.003) * 2),
  };
}

/**
 * Selects active stadium spotlight count (4 on desktop high/ultra, 2 diagonal on med/low/touch)
 * and boosts active light intensity when reduced so pitch brightness stays consistent.
 */
export function computeSpotLightProfile(
  lampLevel: number,
  weather: WeatherKind,
  qualityLevel: string,
  isTouch: boolean,
  isSoftwareGl: boolean,
  powerSave = false,
): { activeIndices: number[]; intensity: number } {
  if (lampLevel <= 0.01 || qualityLevel === 'min') {
    return { activeIndices: [], intensity: 0 };
  }
  const rainMul = weather === 'rain' ? 1.15 : 1.0;
  const fullRig = !isTouch && !isSoftwareGl && !powerSave && qualityLevel === 'ultra';
  if (fullRig) {
    return {
      activeIndices: [0, 1, 2, 3],
      intensity: lampLevel * 0.74 * rainMul,
    };
  }
  return {
    activeIndices: [0, 3],
    intensity: lampLevel * 0.74 * rainMul * 1.46,
  };
}

export interface DirectionalShadowRig {
  lightPos: [number, number, number];
  left: number;
  right: number;
  top: number;
  bottom: number;
  near: number;
  far: number;
}

/**
 * Computes a world-space directional light position and tight light-space orthographic
 * frustum covering 100% of both halves of the pitch, runoff, and goal heights.
 */
export function computeDirectionalShadowRig(
  sunDir: readonly [number, number, number],
  halfW: number,
  halfD: number,
  scale = 1,
): DirectionalShadowRig {
  const s = Number.isFinite(scale) ? clamp(scale, 0.65, 2.5) : 1;
  const hw = (Number.isFinite(halfW) ? Math.max(8, halfW) : 19) * s + 2.6 * s;
  const hd = (Number.isFinite(halfD) ? Math.max(6, halfD) : 10.75) * s + 2.6 * s;

  const dxRaw = Number.isFinite(sunDir[0]) ? sunDir[0] : -0.56;
  const dyRaw = Math.max(0.42, Number.isFinite(sunDir[1]) ? sunDir[1] : 0.64);
  const dzRaw = Number.isFinite(sunDir[2]) ? sunDir[2] : -0.52;
  const dLen = Math.hypot(dxRaw, dyRaw, dzRaw) || 1;
  const dir: [number, number, number] = [dxRaw / dLen, dyRaw / dLen, dzRaw / dLen];

  const dist = 56 * s;
  const lightPos: [number, number, number] = [dir[0] * dist, dir[1] * dist, dir[2] * dist];

  // Camera looks from lightPos toward origin; +Z axis points toward lightPos.
  const zAxis = dir;
  let rx = zAxis[2]; // cross((0,1,0), zAxis) = (z, 0, -x)
  let rz = -zAxis[0];
  let rLen = Math.hypot(rx, rz);
  if (rLen < 1e-4) {
    rx = 1;
    rz = 0;
    rLen = 1;
  }
  const xAxis: [number, number, number] = [rx / rLen, 0, rz / rLen];
  // yAxis = cross(zAxis, xAxis)
  const yAxis: [number, number, number] = [
    zAxis[1] * xAxis[2] - zAxis[2] * xAxis[1],
    zAxis[2] * xAxis[0] - zAxis[0] * xAxis[2],
    zAxis[0] * xAxis[1] - zAxis[1] * xAxis[0],
  ];

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  const ys = [-0.5, 3.8];
  const xs = [-hw, hw];
  const zs = [-hd, hd];

  for (let ix = 0; ix < 2; ix++) {
    for (let iy = 0; iy < 2; iy++) {
      for (let iz = 0; iz < 2; iz++) {
        const vx = xs[ix] - lightPos[0];
        const vy = ys[iy] - lightPos[1];
        const vz = zs[iz] - lightPos[2];
        const lx = vx * xAxis[0] + vy * xAxis[1] + vz * xAxis[2];
        const ly = vx * yAxis[0] + vy * yAxis[1] + vz * yAxis[2];
        const depth = -(vx * zAxis[0] + vy * zAxis[1] + vz * zAxis[2]);
        if (lx < minX) minX = lx;
        if (lx > maxX) maxX = lx;
        if (ly < minY) minY = ly;
        if (ly > maxY) maxY = ly;
        if (depth < minZ) minZ = depth;
        if (depth > maxZ) maxZ = depth;
      }
    }
  }

  const pad = 1.2 * s;
  return {
    lightPos,
    left: minX - pad,
    right: maxX + pad,
    bottom: minY - pad,
    top: maxY + pad,
    near: Math.max(4, minZ - 2.5),
    far: maxZ + 3.5,
  };
}




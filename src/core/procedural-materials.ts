/**
 * Pure, deterministic, seamless procedural noise & tangent-space normal map synthesis.
 * Zero DOM dependencies so every heightfield and normal-encoding formula is unit-tested in Node.
 */

export type NoiseSurfaceKind = 'grass' | 'concrete' | 'track' | 'leather' | 'fabric' | 'ground' | 'metal';

export interface GraphicsPipelineFeature {
  id: string;
  key?: string;
  label: string;
  desc: string;
  stage: number;
  lockedOn: boolean;
  implemented: boolean;
  defaultOn: boolean;
}

/**
 * Master roadmap list of all 12 rendering techniques shown in Settings → Графика.
 * Only Procedural Noise (locked ON) and Normal Mapping (toggleable) are active right now;
 * later stages remain honestly marked as planned until implemented.
 */
export const GRAPHICS_PIPELINE_FEATURES: readonly GraphicsPipelineFeature[] = [
  {
    id: 'proceduralNoise',
    label: 'Procedural Noise (процедурный шум)',
    desc: 'Живой рельеф и вариации газона, бетона, дорожки и ткани вместо плоской заливки.',
    stage: 1,
    lockedOn: true,
    implemented: true,
    defaultOn: true,
  },
  {
    id: 'normalMap',
    key: 'gfxNormalMap',
    label: 'Normal Mapping (карты нормалей)',
    desc: 'Микрорельеф травинок, бетона, ткани формы и швов мяча без лишних полигонов.',
    stage: 1,
    lockedOn: false,
    implemented: true,
    defaultOn: true,
  },
  {
    id: 'roughnessMap',
    key: 'gfxRoughnessMap',
    label: 'Roughness Map (карты шероховатости)',
    desc: 'Матовая шерсть и трава, лёгкий сатин формы, блестящий металл и мяч.',
    stage: 1,
    lockedOn: false,
    implemented: true,
    defaultOn: true,
  },
  {
    id: 'acesToneMap',
    label: 'ACES Filmic Tone Mapping (баланс цвета)',
    desc: 'Сбалансированный контраст без выбитых белых линий и прожекторов.',
    stage: 1,
    lockedOn: true,
    implemented: true,
    defaultOn: true,
  },
  {
    id: 'softShadows',
    key: 'gfxShadows',
    label: 'Soft Directional Shadows (мягкие тени)',
    desc: 'Аккуратные тени от коров, мяча и ворот на игровом поле.',
    stage: 2,
    lockedOn: false,
    implemented: true,
    defaultOn: true,
  },
  {
    id: 'ambientOcclusion',
    key: 'gfxAo',
    label: 'Ambient Occlusion (затенение углов)',
    desc: 'Мягкое затенение в стыках трибун, под копытами и у основания ворот.',
    stage: 2,
    lockedOn: false,
    implemented: true,
    defaultOn: true,
  },
  {
    id: 'fresnelRim',
    label: 'Fresnel Rim Light (контровой свет)',
    desc: 'Тонкая подсветка силуэтов коров, рогов и мяча со стороны солнца.',
    stage: 3,
    lockedOn: true,
    implemented: true,
    defaultOn: true,
  },
  {
    id: 'sss',
    key: 'gfxSss',
    label: 'Subsurface Scattering (просвечивание)',
    desc: 'Мягкий свет сквозь угловые флажки, сетку ворот и уши коров.',
    stage: 3,
    lockedOn: false,
    implemented: true,
    defaultOn: true,
  },
  {
    id: 'volumetricFog',
    key: 'gfxVolumetricFog',
    label: 'Volumetric Fog (воздушная дымка)',
    desc: 'Лёгкая дальняя дымка за стадионом, мягкая атмосфера и лучи от прожекторов.',
    stage: 4,
    lockedOn: false,
    implemented: true,
    defaultOn: true,
  },
  {
    id: 'emissiveBloom',
    key: 'gfxEmissiveBloom',
    label: 'Emissive Bloom (мягкое свечение)',
    desc: 'Деликатный ореол вокруг прожекторов, табло и вспышек гола.',
    stage: 4,
    lockedOn: false,
    implemented: true,
    defaultOn: true,
  },
  {
    id: 'planarReflection',
    key: 'gfxPlanarReflection',
    label: 'Planar Reflection (отражения)',
    desc: 'Отражения в лужах во время дождя и на воде у прибрежного стадиона.',
    stage: 5,
    lockedOn: false,
    implemented: true,
    defaultOn: true,
  },
  {
    id: 'waterCaustics',
    key: 'gfxWaterCaustics',
    label: 'Water Caustics (водные блики)',
    desc: 'Живые световые узоры на воде вокруг морского стадиона и в лужах.',
    stage: 5,
    lockedOn: false,
    implemented: true,
    defaultOn: true,
  },
];

function hash2Periodic(ix: number, iy: number, periodX: number, periodY: number, seed: number): number {
  const px = ((ix % periodX) + periodX) % periodX;
  const py = ((iy % periodY) + periodY) % periodY;
  let h = (Math.imul(px, 374761393) ^ Math.imul(py, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function fade(t: number): number {
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Seamlessly tileable 2D value noise in [0, 1] with exact periodic integer lattice wrapping.
 */
export function sampleTileableNoise(
  u: number,
  v: number,
  freqX: number,
  freqY: number,
  seed: number,
): number {
  const fx = Math.max(1, Math.round(freqX));
  const fy = Math.max(1, Math.round(freqY));
  const x = u * fx;
  const y = v * fy;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = fade(x - x0);
  const ty = fade(y - y0);

  const n00 = hash2Periodic(x0, y0, fx, fy, seed);
  const n10 = hash2Periodic(x0 + 1, y0, fx, fy, seed);
  const n01 = hash2Periodic(x0, y0 + 1, fx, fy, seed);
  const n11 = hash2Periodic(x0 + 1, y0 + 1, fx, fy, seed);

  return lerp(lerp(n00, n10, tx), lerp(n01, n11, tx), ty);
}

/**
 * Seamlessly tileable multi-octave fractal Brownian motion (fBm) in [0, 1].
 */
export function sampleTileableFbm(
  u: number,
  v: number,
  baseFreqX: number,
  baseFreqY: number,
  octaves: number,
  seed: number,
): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let fx = Math.max(1, Math.round(baseFreqX));
  let fy = Math.max(1, Math.round(baseFreqY));
  const count = Math.max(1, Math.min(6, Math.round(octaves)));
  for (let i = 0; i < count; i++) {
    sum += sampleTileableNoise(u, v, fx, fy, seed + i * 97) * amp;
    norm += amp;
    amp *= 0.5;
    fx *= 2;
    fy *= 2;
  }
  return norm > 0 ? sum / norm : 0.5;
}

/**
 * Generates a tileable grayscale heightfield [0..1] tuned for each stadium/entity material.
 */
export function buildProceduralHeightfield(
  kind: NoiseSurfaceKind,
  size: number,
  seed = 1337,
): Float32Array {
  const s = Math.max(16, Math.round(size));
  const out = new Float32Array(s * s);
  for (let y = 0; y < s; y++) {
    const v = y / s;
    for (let x = 0; x < s; x++) {
      const u = x / s;
      let h = 0.5;
      if (kind === 'grass') {
        // Anisotropic grass blades + soft organic turf clumping
        const clump = sampleTileableFbm(u, v, 4, 4, 3, seed);
        const blades = sampleTileableFbm(u, v, 24, 6, 3, seed + 19);
        const micro = sampleTileableNoise(u, v, 32, 32, seed + 71);
        h = clump * 0.34 + blades * 0.44 + micro * 0.22;
      } else if (kind === 'concrete') {
        const macro = sampleTileableFbm(u, v, 4, 4, 3, seed);
        const grit = sampleTileableNoise(u, v, 24, 24, seed + 41);
        const fine = sampleTileableNoise(u, v, 48, 48, seed + 83);
        h = macro * 0.45 + grit * 0.35 + fine * 0.20;
      } else if (kind === 'track') {
        // Rubberized tartan track granule speckles
        const broad = sampleTileableFbm(u, v, 6, 2, 2, seed);
        const pebble = sampleTileableNoise(u, v, 40, 40, seed + 33);
        h = broad * 0.30 + pebble * 0.70;
      } else if (kind === 'leather') {
        // Soft pebble leather texture for stitched soccer ball
        const grain = sampleTileableNoise(u, v, 28, 28, seed + 11);
        const dimple = Math.sin(u * Math.PI * 16) * Math.sin(v * Math.PI * 16) * 0.5 + 0.5;
        const soft = sampleTileableFbm(u, v, 8, 8, 2, seed + 53);
        h = grain * 0.45 + dimple * 0.28 + soft * 0.27;
      } else if (kind === 'fabric') {
        // Fine athletic jersey knit micro-grain + subtle soft cloth folds (avoids coarse plaid aliasing)
        const knit = sampleTileableNoise(u, v, 64, 64, seed + 17);
        const microRib = Math.sin(u * Math.PI * 128) * 0.04 + Math.sin(v * Math.PI * 128) * 0.04;
        const fold = sampleTileableFbm(u, v, 4, 4, 2, seed + 29);
        h = knit * 0.56 + fold * 0.36 + microRib + 0.04;
      } else if (kind === 'metal') {
        // Fine brushed aluminum/steel streaks along U for goalposts and stadium metalwork
        const streak = sampleTileableFbm(u, v, 3, 28, 3, seed + 13);
        const micro = sampleTileableNoise(u, v, 16, 48, seed + 79);
        h = streak * 0.72 + micro * 0.28;
      } else {
        // Outer stadium ground turf/soil blend
        const macro = sampleTileableFbm(u, v, 6, 6, 3, seed + 7);
        const fine = sampleTileableNoise(u, v, 28, 28, seed + 61);
        h = macro * 0.62 + fine * 0.38;
      }
      out[y * s + x] = h < 0 ? 0 : h > 1 ? 1 : h;
    }
  }
  return out;
}

/**
 * Converts a tileable heightfield [0..1] into an RGBA tangent-space normal map (Uint8ClampedArray)
 * using wrap-around Sobel derivatives so tiled edges stay perfectly seamless.
 */
export function heightfieldToNormalRgba(
  heightfield: Float32Array,
  size: number,
  strength = 2.2,
): Uint8ClampedArray {
  const s = Math.max(2, Math.round(size));
  const rgba = new Uint8ClampedArray(s * s * 4);
  const k = Number.isFinite(strength) ? Math.max(0.05, strength) : 2.2;
  const sample = (x: number, y: number): number => {
    const wx = ((x % s) + s) % s;
    const wy = ((y % s) + s) % s;
    return heightfield[wy * s + wx];
  };

  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br) - (tl + 2 * l + bl);
      const dy = (bl + 2 * b + br) - (tl + 2 * t + tr);
      const nx = -dx * k;
      const ny = -dy * k;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);

      const off = (y * s + x) * 4;
      rgba[off] = Math.max(0, Math.min(255, Math.round((nx * invLen * 0.5 + 0.5) * 255)));
      rgba[off + 1] = Math.max(0, Math.min(255, Math.round((ny * invLen * 0.5 + 0.5) * 255)));
      rgba[off + 2] = Math.max(0, Math.min(255, Math.round((nz * invLen * 0.5 + 0.5) * 255)));
      rgba[off + 3] = 255;
    }
  }
  return rgba;
}

/**
 * Generates a tileable grayscale procedural noise albedo modulation RGBA texture
 * centered near mid-bright gray (210–255) so multiplying against base color never darkens turf muddy.
 */
export function heightfieldToAlbedoNoiseRgba(
  heightfield: Float32Array,
  size: number,
  contrast = 0.22,
  warmTint = 0,
): Uint8ClampedArray {
  const s = Math.max(2, Math.round(size));
  const rgba = new Uint8ClampedArray(s * s * 4);
  const c = Math.max(0, Math.min(0.8, contrast));
  const base = 242;
  for (let i = 0; i < s * s; i++) {
    const h = (heightfield[i] - 0.5) * 2; // [-1, 1]
    const v = base + h * c * 120;
    const off = i * 4;
    rgba[off] = Math.max(0, Math.min(255, Math.round(v + warmTint * 10)));
    rgba[off + 1] = Math.max(0, Math.min(255, Math.round(v)));
    rgba[off + 2] = Math.max(0, Math.min(255, Math.round(v - warmTint * 12)));
    rgba[off + 3] = 255;
  }
  return rgba;
}

export interface RoughnessProfile {
  minRough: number;
  maxRough: number;
  shininess: number;
  specHex: number;
  baseShininess: number;
  baseSpecHex: number;
}

/**
 * Physically-inspired matte vs satin vs brushed-metal response profiles.
 * Mapped to MeshPhongMaterial specularMap = (1 - roughness) for fast WebGL2/mobile rendering.
 */
export function buildRoughnessProfile(kind: NoiseSurfaceKind): RoughnessProfile {
  if (kind === 'metal') {
    return { minRough: 0.14, maxRough: 0.34, shininess: 110, specHex: 0xecf4ff, baseShininess: 32, baseSpecHex: 0x677282 };
  }
  if (kind === 'leather') {
    return { minRough: 0.28, maxRough: 0.46, shininess: 46, specHex: 0x7a8598, baseShininess: 20, baseSpecHex: 0x353c48 };
  }
  if (kind === 'fabric') {
    return { minRough: 0.72, maxRough: 0.86, shininess: 10, specHex: 0x262c36, baseShininess: 4, baseSpecHex: 0x161a22 };
  }
  if (kind === 'track') {
    return { minRough: 0.64, maxRough: 0.86, shininess: 14, specHex: 0x3e2d2d, baseShininess: 4, baseSpecHex: 0x1a1515 };
  }
  if (kind === 'concrete') {
    return { minRough: 0.76, maxRough: 0.92, shininess: 10, specHex: 0x2e3545, baseShininess: 3, baseSpecHex: 0x171b26 };
  }
  if (kind === 'grass') {
    return { minRough: 0.72, maxRough: 0.92, shininess: 14, specHex: 0x38583c, baseShininess: 3, baseSpecHex: 0x0b140c };
  }
  // ground
  return { minRough: 0.82, maxRough: 0.96, shininess: 8, specHex: 0x213224, baseShininess: 2, baseSpecHex: 0x081008 };
}

/**
 * Generates grayscale roughness RGBA [0..255] mapped linearly to the surface's physical roughness range.
 */
export function heightfieldToRoughnessRgba(
  heightfield: Float32Array,
  size: number,
  kind: NoiseSurfaceKind,
): Uint8ClampedArray {
  const s = Math.max(2, Math.round(size));
  const rgba = new Uint8ClampedArray(s * s * 4);
  const prof = buildRoughnessProfile(kind);
  const span = prof.maxRough - prof.minRough;
  for (let i = 0; i < s * s; i++) {
    const h = heightfield[i] < 0 ? 0 : heightfield[i] > 1 ? 1 : heightfield[i];
    const rough = prof.minRough + (1 - h) * span;
    const v = Math.max(0, Math.min(255, Math.round(rough * 255)));
    const off = i * 4;
    rgba[off] = v;
    rgba[off + 1] = v;
    rgba[off + 2] = v;
    rgba[off + 3] = 255;
  }
  return rgba;
}

/**
 * Generates a Phong specularMap RGBA derived directly as the inverse of the surface roughness map
 * (smooth ridges catch highlights; matte crevices absorb light).
 */
export function heightfieldToSpecularRgba(
  heightfield: Float32Array,
  size: number,
  kind: NoiseSurfaceKind,
): Uint8ClampedArray {
  const roughRgba = heightfieldToRoughnessRgba(heightfield, size, kind);
  const out = new Uint8ClampedArray(roughRgba.length);
  for (let i = 0; i < roughRgba.length; i += 4) {
    const v = 255 - roughRgba[i];
    out[i] = v;
    out[i + 1] = v;
    out[i + 2] = v;
    out[i + 3] = 255;
  }
  return out;
}

/**
 * Computes balanced ACES Filmic tone-mapping exposure by time of day and weather
 * so bright white lines/floodlights stay crisp without darkening lush midtone turf.
 */
export function computeAcesExposure(tod: string, weather = 'clear'): number {
  const t = String(tod || 'day').toLowerCase();
  const w = String(weather || 'clear').toLowerCase();
  let exp = 0.98;
  if (t === 'dusk') exp = 1.01;
  else if (t === 'night') exp = 1.04;
  if (w === 'rain' || w === 'fog') exp += 0.05;
  return Math.max(0.85, Math.min(1.45, Number(exp.toFixed(3))));
}

export interface DirectionalShadowConfig {
  posX: number;
  posY: number;
  posZ: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  near: number;
  far: number;
  mapSize: 512 | 1024 | 2048;
  bias: number;
  normalBias: number;
  radius: number;
}

/**
 * Computes tightly fitted orthographic directional shadow frustum & sun vector
 * scaled to fieldVisualScale and GPU tier (512 on Software GL, up to 2048 on GPU).
 */
export function computeDirectionalShadowConfig(
  tod: string,
  fieldScale = 1,
  shadowMapCap = 1024,
  isSoftwareGl = false,
): DirectionalShadowConfig {
  const t = String(tod || 'day').toLowerCase();
  const s = Number.isFinite(fieldScale) ? Math.max(0.65, Math.min(1.8, fieldScale)) : 1;
  const rx = 32.0 * s;
  const rz = 23.5 * s;

  let posX = -14 * s;
  let posY = 21.0 * s;
  let posZ = 14 * s;
  let radius = 2.8;
  if (t === 'dusk') {
    posX = -20 * s;
    posY = 12.0 * s;
    posZ = 14.5 * s;
    radius = 3.4;
  } else if (t === 'night') {
    posX = -10 * s;
    posY = 24.5 * s;
    posZ = 11.5 * s;
    radius = 2.6;
  }

  let mapSize: 512 | 1024 | 2048 = 1024;
  if (isSoftwareGl || shadowMapCap <= 512) mapSize = 512;
  else if (shadowMapCap >= 2048) mapSize = 2048;

  return {
    posX,
    posY,
    posZ,
    left: -rx,
    right: rx,
    top: rz,
    bottom: -rz,
    near: 4,
    far: Math.round(92 + s * 12),
    mapSize,
    bias: -0.00035,
    normalBias: 0.022,
    radius,
  };
}

/**
 * Generates an elliptical radial Ambient Occlusion texture (black RGB with smooth Gaussian alpha)
 * for grounded hoof/ball contact shadows without hard oval outlines.
 */
export function buildSoftContactAoRgba(size = 64, maxAlpha = 0.44): Uint8ClampedArray {
  const s = Math.max(8, Math.round(size));
  const out = new Uint8ClampedArray(s * s * 4);
  const peak = Math.max(0.05, Math.min(0.85, maxAlpha));
  for (let y = 0; y < s; y++) {
    const ny = ((y + 0.5) / s) * 2 - 1;
    for (let x = 0; x < s; x++) {
      const nx = ((x + 0.5) / s) * 2 - 1;
      const r = Math.hypot(nx, ny);
      const u = Math.max(0, 1 - r);
      // Smooth quintic falloff so outer alpha reaches 0 cleanly with dense core
      const falloff = u * u * u * (u * (u * 6 - 15) + 10);
      const off = (y * s + x) * 4;
      out[off] = 6;
      out[off + 1] = 14;
      out[off + 2] = 10;
      out[off + 3] = Math.round(falloff * peak * 255);
    }
  }
  return out;
}

/**
 * Generates a linear gradient AO strip texture (darkest at v=0 against wall/board crease, fading to 0 at v=1).
 */
export function buildEdgeCreaseAoRgba(width = 16, height = 64, maxAlpha = 0.38): Uint8ClampedArray {
  const w = Math.max(2, Math.round(width));
  const h = Math.max(4, Math.round(height));
  const out = new Uint8ClampedArray(w * h * 4);
  const peak = Math.max(0.05, Math.min(0.85, maxAlpha));
  for (let y = 0; y < h; y++) {
    const v = y / (h - 1); // y=0 top in Canvas/DataTexture -> edge crease, y=h-1 -> 0 alpha
    const t = Math.max(0, 1 - v);
    const smooth = t * t * (3 - 2 * t);
    const alpha = Math.round(smooth * peak * 255);
    for (let x = 0; x < w; x++) {
      const off = (y * w + x) * 4;
      out[off] = 5;
      out[off + 1] = 11;
      out[off + 2] = 9;
      out[off + 3] = alpha;
    }
  }
  return out;
}

/**
 * Generates a grayscale crevice AO texture [minBrightness..255] along V (0 = inner crease, 1 = exposed top)
 * for Three.js `aoMap` (indirect hemisphere/ambient occlusion on stadium concrete stands & cow underbellies).
 */
export function buildVerticalAoMapRgba(
  size = 64,
  minBrightness = 132,
): Uint8ClampedArray {
  const s = Math.max(4, Math.round(size));
  const out = new Uint8ClampedArray(s * s * 4);
  const lo = Math.max(60, Math.min(245, Math.round(minBrightness)));
  for (let y = 0; y < s; y++) {
    // Three.js DataTexture default flipY=false -> row 0 corresponds to uv2.y = 0 (inner crease/belly)
    const v = y / (s - 1);
    const t = Math.pow(Math.max(0, Math.min(1, v)), 0.72);
    const val = Math.round(lo + (255 - lo) * t);
    for (let x = 0; x < s; x++) {
      const off = (y * s + x) * 4;
      out[off] = val;
      out[off + 1] = val;
      out[off + 2] = val;
      out[off + 3] = 255;
    }
  }
  return out;
}

/**
 * Computes height-attenuated contact AO scale & opacity as a cow or ball rises off the turf.
 */
export function computeContactAoTransform(
  heightAboveTurf: number,
  baseRadiusX: number,
  baseRadiusZ: number,
  maxHeight = 2.6,
): { scaleX: number; scaleZ: number; opacity: number } {
  const h = Math.max(0, Number.isFinite(heightAboveTurf) ? heightAboveTurf : 0);
  const mh = Math.max(0.25, maxHeight);
  const t = Math.max(0, Math.min(1, h / mh));
  const shrink = 1 - t * 0.48;
  const fade = (1 - t) * (1 - t * 0.45);
  return {
    scaleX: Math.max(0.1, baseRadiusX * shrink),
    scaleZ: Math.max(0.1, baseRadiusZ * shrink),
    opacity: Math.max(0, Math.min(1, fade)),
  };
}

export type SubsurfaceTargetKind = 'ear' | 'flag' | 'net';

export interface FresnelRimConfig {
  colorHex: number;
  strength: number;
  power: number;
  sunBias: number;
  ambientLift: number;
}

export interface SubsurfaceProfileConfig {
  scatterColorHex: number;
  strength: number;
  power: number;
  wrap: number;
  thicknessBias: number;
}

/**
 * Computes sun/floodlight-driven Fresnel rim lighting parameters by time of day & weather.
 * Warm sunlit rim in day, golden-orange rim at dusk, cool stadium rim at night.
 */
export function computeFresnelRimLighting(
  tod: string,
  weather = 'clear',
): FresnelRimConfig {
  const t = String(tod || 'day').toLowerCase();
  const w = String(weather || 'clear').toLowerCase();
  let colorHex = 0xfff3cb;
  let strength = 0.90;
  let power = 2.25;
  let sunBias = 0.60;
  let ambientLift = 0.28;

  if (t === 'dusk') {
    colorHex = 0xff9b3e;
    strength = 1.18;
    power = 2.0;
    sunBias = 0.72;
    ambientLift = 0.24;
  } else if (t === 'night') {
    colorHex = 0x8fd0ff;
    strength = 0.96;
    power = 2.28;
    sunBias = 0.46;
    ambientLift = 0.36;
  }

  if (w === 'fog' || w === 'rain') {
    strength *= 0.82;
  } else if (w === 'snow') {
    strength *= 0.92;
  }

  return {
    colorHex,
    strength: Number(strength.toFixed(3)),
    power: Number(power.toFixed(2)),
    sunBias,
    ambientLift,
  };
}

/**
 * Computes translucent subsurface scattering parameters for cow ears, corner flags, and goal nets.
 */
export function computeSubsurfaceProfile(
  kind: SubsurfaceTargetKind,
  tod: string,
  weather = 'clear',
): SubsurfaceProfileConfig {
  const t = String(tod || 'day').toLowerCase();
  const w = String(weather || 'clear').toLowerCase();
  const weatherAtten = (w === 'fog' || w === 'rain') ? 0.80 : 1.0;
  const todMul = t === 'dusk' ? 1.20 : t === 'night' ? 0.86 : 1.0;

  if (kind === 'ear') {
    return {
      scatterColorHex: t === 'dusk' ? 0xff5a3c : t === 'night' ? 0xff9080 : 0xff6b57,
      strength: Number((1.05 * weatherAtten * todMul).toFixed(3)),
      power: 1.65,
      wrap: 0.70,
      thicknessBias: 0.36,
    };
  }
  if (kind === 'net') {
    return {
      scatterColorHex: t === 'dusk' ? 0xffcd94 : t === 'night' ? 0xc4e8ff : 0xfff9ea,
      strength: Number((0.92 * weatherAtten * todMul).toFixed(3)),
      power: 1.58,
      wrap: 0.74,
      thicknessBias: 0.44,
    };
  }
  // 'flag'
  return {
    scatterColorHex: t === 'dusk' ? 0xffbf66 : t === 'night' ? 0xaedaff : 0xfff2b2,
    strength: Number((1.18 * weatherAtten * todMul).toFixed(3)),
    power: 1.62,
    wrap: 0.72,
    thicknessBias: 0.40,
  };
}

/**
 * Evaluates grazing Fresnel rim factor and view-aligned subsurface transmission factor
 * in [0, 1+] for deterministic unit validation.
 */
export function evaluateRimAndSssFactor(
  nDotV: number,
  nDotL: number,
  vDotMinusL: number,
  fresnelPower = 3.1,
  sssPower = 2.0,
  wrap = 0.6,
): { rimFactor: number; sssFactor: number } {
  const nv = Math.max(0, Math.min(1, nDotV));
  const fres = Math.pow(1 - nv, Math.max(0.5, fresnelPower));
  const u = Math.max(0, Math.min(1, (nDotL * 0.65 + 0.35 + 0.40) / 1.25));
  const sunMask = u * u * (3 - 2 * u);
  const rimFactor = fres * (0.16 + 0.84 * sunMask);

  const vl = Math.max(0, Math.min(1, vDotMinusL));
  const backTrans = Math.pow(vl, Math.max(0.5, sssPower));
  const wrapTerm = Math.max(0, (nDotL + wrap) / (1 + wrap)) * 0.45;
  const sssFactor = backTrans + wrapTerm;

  return {
    rimFactor: Number(rimFactor.toFixed(4)),
    sssFactor: Number(sssFactor.toFixed(4)),
  };
}

export interface VolumetricFogConfig {
  fogColorHex: number;
  fogDensity: number;
  beamColorHex: number;
  beamOpacity: number;
  beamLength: number;
  horizonColorHex: number;
  horizonOpacity: number;
}

export interface EmissiveBloomConfig {
  lampColorHex: number;
  lampHaloOpacity: number;
  lampHaloScale: number;
  lampFaceHex: number;
  boardHaloColorHex: number;
  boardHaloOpacity: number;
  boardFaceHex: number;
  stripColorHex: number;
  goalFlashBoost: number;
}

/**
 * Computes calibrated Exponential-Squared atmospheric fog, volumetric floodlight shaft opacity,
 * and distant stadium horizon veil parameters per time of day & weather.
 */
export function computeVolumetricFogConfig(
  tod: string,
  weather = 'clear',
): VolumetricFogConfig {
  const t = String(tod || 'day').toLowerCase();
  const w = String(weather || 'clear').toLowerCase();

  let fogColorHex = 0x9ed2ff;
  let fogDensity = 0.0030;
  let beamColorHex = 0xfff4d6;
  let beamOpacity = 0.085;
  let horizonColorHex = 0xc2e2ff;
  let horizonOpacity = 0.14;

  if (t === 'dusk') {
    fogColorHex = 0xc86d42;
    fogDensity = 0.0056;
    beamColorHex = 0xffc070;
    beamOpacity = 0.28;
    horizonColorHex = 0xff9254;
    horizonOpacity = 0.26;
  } else if (t === 'night') {
    fogColorHex = 0x030816;
    fogDensity = 0.0074;
    beamColorHex = 0xdcf2ff;
    beamOpacity = 0.44;
    horizonColorHex = 0x0d1f44;
    horizonOpacity = 0.24;
  }

  if (w === 'fog') {
    fogColorHex = t === 'night' ? 0x0d192e : t === 'dusk' ? 0xaa7268 : 0xb8cede;
    fogDensity *= 2.45;
    beamOpacity *= 1.56;
    horizonOpacity = Math.min(0.48, horizonOpacity * 1.9);
  } else if (w === 'rain') {
    fogColorHex = t === 'night' ? 0x071020 : t === 'dusk' ? 0x6a5868 : 0x708a9f;
    fogDensity *= 1.72;
    beamOpacity *= 1.44;
    horizonOpacity = Math.min(0.38, horizonOpacity * 1.55);
  } else if (w === 'snow') {
    fogColorHex = t === 'night' ? 0x101c34 : t === 'dusk' ? 0xb4929c : 0xcce2f4;
    fogDensity *= 1.58;
    beamOpacity *= 1.32;
    horizonOpacity = Math.min(0.34, horizonOpacity * 1.45);
  }

  return {
    fogColorHex,
    fogDensity: Number(fogDensity.toFixed(5)),
    beamColorHex,
    beamOpacity: Number(Math.min(0.58, beamOpacity).toFixed(4)),
    beamLength: 29.0,
    horizonColorHex,
    horizonOpacity: Number(horizonOpacity.toFixed(3)),
  };
}

/**
 * Evaluates smooth edge-free volumetric cone shaft intensity from radial N·V and axial position [0..1].
 * Strictly 0 at silhouette edges (radialNdotV=0) and at both ends (axialT=0 or 1).
 */
export function evaluateVolumetricBeamFalloff(
  radialNdotV: number,
  axialT: number,
): number {
  const nv = Math.max(0, Math.min(1, Number.isFinite(radialNdotV) ? radialNdotV : 0));
  const t = Math.max(0, Math.min(1, Number.isFinite(axialT) ? axialT : 0));
  const radial = Math.pow(nv, 2.35);
  const u = Math.max(0, Math.min(1, t / 0.14));
  const topFade = u * u * (3 - 2 * u);
  const tailFade = Math.pow(1 - t, 1.65);
  return Number((radial * topFade * tailFade).toFixed(5));
}

/**
 * Computes punchy multi-burst stadium strobe/flash envelope [0..1] during goal celebrations.
 */
export function computeGoalFlashEnvelope(goalT: number, active = true): number {
  if (!active || !Number.isFinite(goalT) || goalT < 0) return 0;
  // Goal timer ticks ~60 per second across ~180–220 ticks
  const tSec = goalT / 60;
  if (tSec > 3.6) return 0;
  const rise = Math.min(1, tSec / 0.12);
  const decay = Math.exp(-tSec * 0.85);
  const pulse = 0.58 + 0.42 * Math.abs(Math.sin(tSec * 7.8));
  return Number(Math.max(0, Math.min(1, rise * decay * pulse)).toFixed(4));
}

/**
 * Computes additive Emissive Bloom halo intensity, radius scale, scoreboard aura, and goal surge.
 */
export function computeEmissiveBloomConfig(
  tod: string,
  weather = 'clear',
  goalPulse = 0,
): EmissiveBloomConfig {
  const t = String(tod || 'day').toLowerCase();
  const w = String(weather || 'clear').toLowerCase();
  const gp = Math.max(0, Math.min(1, Number.isFinite(goalPulse) ? goalPulse : 0));

  let lampColorHex = 0xfff8de;
  let lampHaloOpacity = 0.32;
  let lampHaloScale = 6.0;
  let boardHaloColorHex = 0xa8f84e;
  let boardHaloOpacity = 0.24;
  let stripColorHex = 0xb4f244;

  if (t === 'dusk') {
    lampColorHex = 0xffca80;
    lampHaloOpacity = 0.70;
    lampHaloScale = 8.0;
    boardHaloColorHex = 0xc6ff52;
    boardHaloOpacity = 0.44;
    stripColorHex = 0xccff52;
  } else if (t === 'night') {
    lampColorHex = 0xe8f6ff;
    lampHaloOpacity = 0.94;
    lampHaloScale = 9.4;
    boardHaloColorHex = 0x74d2ff;
    boardHaloOpacity = 0.54;
    stripColorHex = 0x94f04c;
  }

  if (w === 'fog' || w === 'rain') {
    lampHaloOpacity *= 1.22;
    lampHaloScale *= 1.18;
    boardHaloOpacity *= 1.18;
  }

  const goalFlashBoost = Number((gp * (t === 'day' ? 0.62 : 0.80)).toFixed(4));
  return {
    lampColorHex,
    lampHaloOpacity: Number(Math.min(0.98, lampHaloOpacity + goalFlashBoost * 0.36).toFixed(4)),
    lampHaloScale: Number((lampHaloScale * (1 + goalFlashBoost * 0.30)).toFixed(3)),
    lampFaceHex: 0xfffdf0,
    boardHaloColorHex,
    boardHaloOpacity: Number(Math.min(0.90, boardHaloOpacity + goalFlashBoost * 0.36).toFixed(4)),
    boardFaceHex: 0xf6f9ff,
    stripColorHex,
    goalFlashBoost,
  };
}

export interface PlanarReflectionConfig {
  active: boolean;
  rtWidth: number;
  rtHeight: number;
  reflectivity: number;
  distortion: number;
  fresnelBias: number;
  fresnelPower: number;
}

export interface WaterCausticsConfig {
  active: boolean;
  intensity: number;
  scale: number;
  speed: number;
  tintHex: number;
}

/**
 * Computes Planar Reflection render-target budget and Schlick-Fresnel response
 * for coastal ocean water and rain puddles.
 */
export function computePlanarReflectionConfig(
  stadium: string,
  weather = 'clear',
  tod = 'day',
  isSoftwareGl = false,
  isTouch = false,
): PlanarReflectionConfig {
  const st = String(stadium || 'classic').toLowerCase();
  const w = String(weather || 'clear').toLowerCase();
  const t = String(tod || 'day').toLowerCase();
  const active = st === 'coastal' || w === 'rain';
  const lowTier = isSoftwareGl || isTouch;

  let reflectivity = st === 'coastal' ? 0.82 : 0.90;
  if (t === 'dusk') reflectivity += 0.06;
  else if (t === 'night') reflectivity += 0.08;

  return {
    active,
    rtWidth: lowTier ? 256 : 512,
    rtHeight: lowTier ? 128 : 256,
    reflectivity: Number(Math.min(0.98, reflectivity).toFixed(3)),
    distortion: w === 'rain' ? 0.009 : 0.013,
    fresnelBias: st === 'coastal' ? 0.06 : 0.07,
    fresnelPower: st === 'coastal' ? 3.1 : 2.9,
  };
}

/**
 * Computes Water Caustics intensity, frequency, speed, and color tint by stadium/weather/tod.
 */
export function computeWaterCausticsConfig(
  stadium: string,
  weather = 'clear',
  tod = 'day',
): WaterCausticsConfig {
  const st = String(stadium || 'classic').toLowerCase();
  const w = String(weather || 'clear').toLowerCase();
  const t = String(tod || 'day').toLowerCase();
  const active = st === 'coastal' || w === 'rain';

  let intensity = st === 'coastal' ? 0.76 : 0.42;
  let tintHex = 0xb0faff;
  if (t === 'dusk') {
    intensity *= 1.15;
    tintHex = 0xffdaa0;
  } else if (t === 'night') {
    intensity *= 0.92;
    tintHex = 0x80d6ff;
  }
  if (w === 'rain' && st !== 'coastal') {
    intensity *= 0.88;
  }

  return {
    active,
    intensity: Number(Math.min(0.92, intensity).toFixed(3)),
    scale: st === 'coastal' ? 0.40 : 0.92,
    speed: w === 'rain' ? 1.18 : 0.80,
    tintHex,
  };
}

/**
 * Evaluates Schlick Fresnel reflectance and dual-wave interference Water Caustics in [0, 1].
 */
export function evaluateWaterFresnelAndCaustic(
  nDotV: number,
  wx: number,
  wz: number,
  timeSec: number,
  fresnelBias = 0.08,
  fresnelPower = 3.4,
): { fresnel: number; caustic: number } {
  const nv = Math.max(0, Math.min(1, Number.isFinite(nDotV) ? nDotV : 0));
  const fresnel = fresnelBias + (1 - fresnelBias) * Math.pow(1 - nv, Math.max(1, fresnelPower));

  const t = Number.isFinite(timeSec) ? timeSec : 0;
  const x = Number.isFinite(wx) ? wx : 0;
  const z = Number.isFinite(wz) ? wz : 0;
  const w1 = Math.sin(x * 1.3 + z * 0.9 + t * 1.4);
  const w2 = Math.sin(x * -1.1 + z * 1.45 - t * 1.15);
  const w3 = Math.cos((x + z) * 1.85 + t * 0.85);
  const ridge = Math.max(0, 1 - Math.abs(w1 + w2 * 0.8 + w3 * 0.5) * 0.65);
  const caustic = Math.pow(ridge, 3.0);

  return {
    fresnel: Number(Math.max(0, Math.min(1, fresnel)).toFixed(4)),
    caustic: Number(Math.max(0, Math.min(1, caustic)).toFixed(4)),
  };
}






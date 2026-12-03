import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const TEXTURES_DIR = path.resolve('assets/textures');
fs.mkdirSync(TEXTURES_DIR, { recursive: true });

// Minimal lossless PNG writer (RGBA/RGB) with CRC32
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  crcTable[n] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const body = Buffer.concat([t, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}
function writePng(filename, width, height, channels, pixels) {
  // channels: 3 (RGB) or 4 (RGBA)
  const stride = width * channels;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // filter None (fast & clean)
    pixels.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = channels === 4 ? 6 : 2; // RGBA or RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const compressed = zlib.deflateSync(raw, { level: 9 });
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const out = Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', compressed), chunk('IEND', Buffer.alloc(0))]);
  const targetPath = path.join(TEXTURES_DIR, filename);
  fs.writeFileSync(targetPath, out);
  console.log(`wrote ${path.relative(process.cwd(), targetPath)} (${width}x${height}x${channels}, ${out.length} bytes)`);
}

// Deterministic hash & seamless periodic 2D FBM noise
function hash2(ix, iy, seed) {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const smooth = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

function periodicNoise(u, v, period, seed) {
  const x = u * period;
  const y = v * period;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = smooth(x - ix);
  const fy = smooth(y - iy);
  const x0 = ((ix % period) + period) % period;
  const y0 = ((iy % period) + period) % period;
  const x1 = (x0 + 1) % period;
  const y1 = (y0 + 1) % period;
  const a = hash2(x0, y0, seed);
  const b = hash2(x1, y0, seed);
  const c = hash2(x0, y1, seed);
  const d = hash2(x1, y1, seed);
  return lerp(lerp(a, b, fx), lerp(c, d, fx), fy);
}

function fbm(u, v, baseFreq, octaves, seed) {
  let sum = 0, amp = 0.5, norm = 0, freq = baseFreq;
  for (let o = 0; o < octaves; o++) {
    sum += amp * periodicNoise(u, v, freq, seed + o * 97);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

function makeBuf(w, h, ch, fn) {
  const buf = Buffer.alloc(w * h * ch);
  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      fn(x, y, u, v, buf, (y * w + x) * ch);
    }
  }
  return buf;
}

function setRGB(buf, idx, r, g, b) {
  buf[idx] = clamp(Math.round(r), 0, 255);
  buf[idx + 1] = clamp(Math.round(g), 0, 255);
  buf[idx + 2] = clamp(Math.round(b), 0, 255);
}
function setRGBA(buf, idx, r, g, b, a) {
  setRGB(buf, idx, r, g, b);
  buf[idx + 3] = clamp(Math.round(a), 0, 255);
}

// 1. grass-field.png (1024x1024 grayscale/neutral-tinted lush turf detail for stripe color multiplication)
{
  const W = 1024, H = 1024;
  const buf = makeBuf(W, H, 3, (x, y, u, v, b, idx) => {
    const broad = fbm(u, v, 6, 4, 11);
    const med = fbm(u, v, 24, 3, 23);
    const blade = periodicNoise(u * 1.4, v * 0.45, 192, 37);
    const blade2 = periodicNoise(u * 0.9, v * 1.7, 160, 59);
    const streak = Math.sin(u * Math.PI * 2 * 16 + med * 3.0) * 0.5 + 0.5;
    const base = 186 + (broad - 0.5) * 44 + (med - 0.5) * 34 + (blade - 0.5) * 46 + (blade2 - 0.5) * 28 + (streak - 0.5) * 10;
    const r = base - 10 + (blade2 - 0.5) * 10;
    const g = base + 8 + (blade - 0.5) * 8;
    const bl = base - 16;
    setRGB(b, idx, r, g, bl);
  });
  writePng('grass-field.png', W, H, 3, buf);
}

// 2. grass-bump.png (512x512 crisp blade micro-height map)
{
  const W = 512, H = 512;
  const buf = makeBuf(W, H, 3, (x, y, u, v, b, idx) => {
    const n1 = periodicNoise(u * 1.3, v * 0.55, 192, 71);
    const n2 = periodicNoise(u * 0.7, v * 1.4, 144, 83);
    const tuft = fbm(u, v, 20, 3, 91);
    const h = clamp(90 + n1 * 95 + n2 * 55 + (tuft - 0.5) * 40, 0, 255);
    setRGB(b, idx, h, h, h);
  });
  writePng('grass-bump.png', W, H, 3, buf);
}

// 3. pitch-wear.png (512x256 RGBA subtle keeper box & center wear + crisp cross-cut mower diamond sheen)
{
  const W = 512, H = 256;
  const buf = makeBuf(W, H, 4, (x, y, u, v, b, idx) => {
    const n = fbm(u * 2, v, 10, 4, 131);
    // Subtle cross-cut stadium mower stripes
    const checker = ((Math.floor(u * 16) + Math.floor(v * 8)) & 1) === 0 ? 1 : -1;
    // Goal box wear near u=0.05..0.14 and u=0.86..0.95 around v=0.5
    const dv = Math.abs(v - 0.5) / 0.24;
    const dBoxL = Math.hypot((u - 0.055) / 0.08, dv);
    const dBoxR = Math.hypot((u - 0.945) / 0.08, dv);
    const dCenter = Math.hypot((u - 0.5) / 0.05, (v - 0.5) / 0.08);
    const wear = Math.max(0, 1 - Math.min(dBoxL, dBoxR)) * 0.7 + Math.max(0, 1 - dCenter) * 0.35;
    if (wear > 0.05) {
      const a = clamp((wear * (0.45 + n * 0.55)) * 85, 0, 110);
      setRGBA(b, idx, 128, 108, 66, a);
    } else {
      const bright = checker > 0;
      const a = bright ? 16 : 20;
      if (bright) setRGBA(b, idx, 210, 255, 165, a);
      else setRGBA(b, idx, 10, 42, 16, a);
    }
  });
  writePng('pitch-wear.png', W, H, 4, buf);
}

// 4. pitch-track.png (512x256 RGB stadium tartan running track & technical apron)
{
  const W = 512, H = 256;
  const buf = makeBuf(W, H, 3, (x, y, u, v, b, idx) => {
    const grit = periodicNoise(u * 2, v, 128, 211);
    const med = fbm(u * 2, v, 16, 3, 223);
    // Crisp white lane lines every 1/4 height
    const laneDist = Math.abs(((v * 4) % 1) - 0.5);
    const isLine = Math.abs(v - 0.06) < 0.012 || Math.abs(v - 0.94) < 0.012 || laneDist > 0.485;
    if (isLine) {
      setRGB(b, idx, 238, 240, 236);
    } else {
      const base = (grit - 0.5) * 26 + (med - 0.5) * 18;
      setRGB(b, idx, 152 + base, 58 + base * 0.5, 48 + base * 0.45);
    }
  });
  writePng('pitch-track.png', W, H, 3, buf);
}

// 5. ground-turf.png (512x512 RGB rich outer stadium meadow turf)
{
  const W = 512, H = 512;
  const buf = makeBuf(W, H, 3, (x, y, u, v, b, idx) => {
    const broad = fbm(u, v, 4, 4, 307);
    const med = fbm(u, v, 18, 3, 313);
    const fine = periodicNoise(u, v, 128, 331);
    const shade = 185 + (broad - 0.5) * 48 + (med - 0.5) * 32 + (fine - 0.5) * 30;
    setRGB(b, idx, shade * 0.92, shade * 1.04, shade * 0.86);
  });
  writePng('ground-turf.png', W, H, 3, buf);
}

// 6 & 7. ball-pebble.png + ball-bump.png (512x512 stitched leather pebble texture)
{
  const W = 512, H = 512;
  const albedo = Buffer.alloc(W * H * 3);
  const bump = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const idx = (y * W + x) * 3;
      // Cellular pebble micro-bumps (repeating 32x32 grid)
      const gx = u * 32, gy = v * 32;
      const ix = Math.floor(gx), iy = Math.floor(gy);
      let minD = 9;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const cx = ((ix + ox) % 32 + 32) % 32;
          const cy = ((iy + oy) % 32 + 32) % 32;
          const px = ix + ox + 0.25 + hash2(cx, cy, 401) * 0.5;
          const py = iy + oy + 0.25 + hash2(cx, cy, 409) * 0.5;
          const d = Math.hypot(gx - px, gy - py);
          if (d < minD) minD = d;
        }
      }
      const pebble = clamp(1 - minD * 1.45, 0, 1);
      // Subtle hexagonal panel seam grid (4x4 repeating)
      const hx = u * 4, hy = v * 4 * 1.1547;
      const row = Math.floor(hy);
      const fx = (hx + (row & 1 ? 0.5 : 0)) % 1 - 0.5;
      const fy = (hy % 1) - 0.5;
      const hexDist = Math.max(Math.abs(fx), Math.abs(fx) * 0.5 + Math.abs(fy) * 0.866);
      const seam = clamp((hexDist - 0.455) / 0.045, 0, 1);
      const micro = periodicNoise(u, v, 128, 421);
      const lum = 238 - (1 - pebble) * 20 - seam * 56 + (micro - 0.5) * 10;
      const bmp = 165 * pebble + 45 - seam * 130 + (micro - 0.5) * 18;
      setRGB(albedo, idx, lum, lum, lum - 2);
      setRGB(bump, idx, bmp, bmp, bmp);
    }
  }
  writePng('ball-pebble.png', W, H, 3, albedo);
  writePng('ball-bump.png', W, H, 3, bump);
}

// 8. kit-weave.png (512x512 breathable sports jersey diamond mesh)
{
  const W = 512, H = 512;
  const buf = makeBuf(W, H, 3, (x, y, u, v, b, idx) => {
    const diag1 = Math.abs(Math.sin((u + v) * Math.PI * 48));
    const diag2 = Math.abs(Math.sin((u - v) * Math.PI * 48));
    const mesh = Math.pow(diag1 * diag2, 0.45);
    const rib = Math.sin(u * Math.PI * 2 * 32) * 0.5 + 0.5;
    const fine = periodicNoise(u, v, 128, 503);
    const val = 218 + (mesh - 0.5) * 34 + (rib - 0.5) * 14 + (fine - 0.5) * 10;
    setRGB(b, idx, val, val, val);
  });
  writePng('kit-weave.png', W, H, 3, buf);
}

// 9 & 10. stadium-concrete.png + stadium-concrete-bump.png (512x512 poured concrete panels & treads)
{
  const W = 512, H = 512;
  const col = Buffer.alloc(W * H * 3);
  const bmp = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const idx = (y * W + x) * 3;
      const n1 = fbm(u, v, 8, 4, 601);
      const grit = periodicNoise(u, v, 128, 613);
      const seamX = Math.abs(((u * 4) % 1) - 0.5) > 0.488;
      const seamY = Math.abs(((v * 4) % 1) - 0.5) > 0.488;
      const tread = (Math.sin(v * Math.PI * 2 * 24) * 0.5 + 0.5) * 10;
      const isSeam = seamX || seamY;
      // Tie-rod holes in concrete panels
      const px = ((u * 4) % 1) - 0.5, py = ((v * 4) % 1) - 0.5;
      const tie = Math.min(Math.hypot(Math.abs(px) - 0.34, Math.abs(py) - 0.34));
      const isTie = tie < 0.028;
      const c = (isSeam ? 148 : isTie ? 132 : 206) + (n1 - 0.5) * 28 + (grit - 0.5) * 20 + tread * 0.5;
      const h = (isSeam ? 55 : isTie ? 40 : 165) + (grit - 0.5) * 45 + tread * 1.4;
      setRGB(col, idx, c, c + 1, c + 4);
      setRGB(bmp, idx, h, h, h);
    }
  }
  writePng('stadium-concrete.png', W, H, 3, col);
  writePng('stadium-concrete-bump.png', W, H, 3, bmp);
}

// 11. stadium-seats.png (512x256 sculpted stadium seats with aisles & shading)
{
  const W = 512, H = 256;
  const palettes = [
    [214, 52, 58],
    [46, 108, 224],
    [240, 194, 24],
    [232, 238, 245],
    [42, 168, 78],
    [245, 124, 32],
  ];
  const buf = makeBuf(W, H, 3, (x, y, u, v, b, idx) => {
    const sector = Math.floor(u * 4);
    const colIdx = Math.floor(u * 32);
    const rowIdx = Math.floor(v * 6);
    const cellU = (u * 32) % 1;
    const cellV = (v * 6) % 1;
    // Vertical concrete aisle step every 16th column
    if ((colIdx % 16) === 0) {
      const s = 68 + periodicNoise(u, v, 64, 701) * 18;
      setRGB(b, idx, s, s + 4, s + 10);
      return;
    }
    const base = palettes[(sector + (rowIdx % 2 === 0 ? 0 : 1)) % palettes.length];
    const inSeat = cellU > 0.12 && cellU < 0.88 && cellV > 0.14 && cellV < 0.88;
    if (!inSeat) {
      setRGB(b, idx, 28, 36, 52);
      return;
    }
    // Rounded backrest highlight + bottom shadow
    const bevelX = 1 - Math.pow(Math.abs(cellU - 0.5) * 2.2, 2) * 0.28;
    const gradY = cellV < 0.35 ? 1.16 : cellV > 0.72 ? 0.72 : 0.96;
    const shade = bevelX * gradY;
    setRGB(b, idx, base[0] * shade, base[1] * shade, base[2] * shade);
  });
  writePng('stadium-seats.png', W, H, 3, buf);
}

// 12. roof-metal.png (512x512 corrugated architectural canopy steel)
{
  const W = 512, H = 512;
  const buf = makeBuf(W, H, 3, (x, y, u, v, b, idx) => {
    const rib = Math.sin(u * Math.PI * 2 * 24) * 0.5 + 0.5;
    const panel = Math.abs(((v * 4) % 1) - 0.5) > 0.485;
    const grain = periodicNoise(u, v, 96, 809);
    const lum = (panel ? 145 : 196) + (rib - 0.5) * 44 + (grain - 0.5) * 16;
    setRGB(b, idx, lum * 0.94, lum * 0.97, lum * 1.03);
  });
  writePng('roof-metal.png', W, H, 3, buf);
}

// 13. goal-post-metal.png (256x256 brushed aluminum goal frame)
{
  const W = 256, H = 256;
  const buf = makeBuf(W, H, 3, (x, y, u, v, b, idx) => {
    const brush = periodicNoise(u * 0.25, v * 4, 64, 907);
    const fine = periodicNoise(u, v, 96, 919);
    const val = 236 + (brush - 0.5) * 18 + (fine - 0.5) * 10;
    setRGB(b, idx, val, val, val + 2);
  });
  writePng('goal-post-metal.png', W, H, 3, buf);
}

// 14. wood-bark.png (256x256 vertical tree bark)
{
  const W = 256, H = 256;
  const buf = makeBuf(W, H, 3, (x, y, u, v, b, idx) => {
    const furrow = Math.sin(u * Math.PI * 2 * 14 + fbm(u, v, 8, 3, 1009) * 4.5) * 0.5 + 0.5;
    const rough = periodicNoise(u * 2, v * 0.5, 64, 1013);
    const lum = 0.72 + furrow * 0.35 + (rough - 0.5) * 0.22;
    setRGB(b, idx, 118 * lum, 84 * lum, 54 * lum);
  });
  writePng('wood-bark.png', W, H, 3, buf);
}

// 15. tree-foliage.png (256x256 layered pine needle & leaf texture)
{
  const W = 256, H = 256;
  const buf = makeBuf(W, H, 3, (x, y, u, v, b, idx) => {
    const frond = fbm(u, v, 10, 4, 1103);
    const needles = periodicNoise(u * 2, v * 1.2, 96, 1117);
    const tip = Math.sin(v * Math.PI * 2 * 8 + frond * 3.0) * 0.5 + 0.5;
    const lum = 0.72 + frond * 0.36 + (needles - 0.5) * 0.28 + tip * 0.14;
    setRGB(b, idx, 165 * lum, 215 * lum, 155 * lum);
  });
  writePng('tree-foliage.png', W, H, 3, buf);
}

// 16. sand-desert.png (512x512 wind-rippled desert sand)
{
  const W = 512, H = 512;
  const buf = makeBuf(W, H, 3, (x, y, u, v, b, idx) => {
    const dune = fbm(u, v, 4, 4, 1201);
    const ripple = Math.sin((u * 18 + v * 6 + dune * 2.5) * Math.PI * 2) * 0.5 + 0.5;
    const grain = periodicNoise(u, v, 128, 1217);
    const k = 0.86 + (ripple - 0.5) * 0.14 + (dune - 0.5) * 0.14 + (grain - 0.5) * 0.08;
    setRGB(b, idx, 224 * k, 188 * k, 128 * k);
  });
  writePng('sand-desert.png', W, H, 3, buf);
}

// 17. snow-sparkle.png (512x512 crisp packed alpine snow)
{
  const W = 512, H = 512;
  const buf = makeBuf(W, H, 3, (x, y, u, v, b, idx) => {
    const drift = fbm(u, v, 6, 4, 1301);
    const glint = periodicNoise(u, v, 128, 1319) > 0.965 ? 24 : 0;
    const val = 232 + (drift - 0.5) * 24 + glint;
    setRGB(b, idx, val - 4, val, clamp(val + 8, 0, 255));
  });
  writePng('snow-sparkle.png', W, H, 3, buf);
}

// 18. sky-clouds.png (1024x512 RGBA painted sky cloud layer for skyDome)
{
  const W = 1024, H = 512;
  const buf = makeBuf(W, H, 4, (x, y, u, v, b, idx) => {
    // Only populate upper dome / horizon band (v in 0..0.58)
    const band = clamp(1 - Math.abs(v - 0.34) / 0.26, 0, 1);
    const f1 = fbm(u * 2, v * 3, 4, 5, 1409);
    const f2 = fbm(u * 3, v * 4, 8, 4, 1423);
    const density = clamp((f1 * 0.72 + f2 * 0.28 - 0.44) * 2.5 * band, 0, 1);
    const highlight = clamp(190 + (1 - v) * 65 - (1 - f2) * 32, 165, 255);
    setRGBA(b, idx, highlight, highlight + 2, 255, density * 215);
  });
  writePng('sky-clouds.png', W, H, 4, buf);
}

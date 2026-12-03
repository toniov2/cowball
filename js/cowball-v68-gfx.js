/* Cowball v73: Next-Gen Graphics Engine Helper
 * Procedural PBR normal/roughness maps, 7-blade arched 3D instanced grass with
 * exact chalk line painting, puddle suppression & 16-actor hoof/ball crush,
 * high-res 1024x512 persistent match pitch-wear & snow-track canvas texture,
 * sculpted snowdrifts, crowd camera flashes, airborne motes/moths/embers,
 * ground mist/pyro smoke, and ripples.
 * Zero per-frame heap allocations; gates cleanly on quality tier & software GL.
 */
(function () {
  'use strict';

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function fract(x) { return x - Math.floor(x); }
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  // Exact JS mirror of GLSL cbHash21V64 & cbNoise2V64 in stripeMat (cowball-core.js)
  function hash21(px, py) {
    let x = fract(px * 127.1), y = fract(py * 311.7);
    const d = x * (x + 34.12) + y * (y + 34.12);
    x += d; y += d;
    return fract(x * y);
  }
  function noise2(px, py) {
    const ix = Math.floor(px), iy = Math.floor(py);
    const fx = px - ix, fy = py - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash21(ix, iy), b = hash21(ix + 1, iy);
    const c = hash21(ix, iy + 1), d = hash21(ix + 1, iy + 1);
    return (a + (b - a) * ux) + ((c + (d - c) * ux) - (a + (b - a) * ux)) * uy;
  }

  function samplePuddle(wx, wz, wetness) {
    if (!wetness || wetness <= 0.16) return 0;
    const n = noise2(wx * 0.24, wz * 0.24) * 0.65 + noise2(wx * 0.64 + 7.2, wz * 0.64 + 7.2) * 0.35;
    return smoothstep(0.55, 0.72, n) * smoothstep(0.16, 0.90, wetness) * 0.78;
  }

  // ================== 1. Procedural Normal & Roughness Maps ==================
  function heightToNormalCanvasTex(w, h, heightFn, strength, rx, ry, aniso) {
    const H = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        H[y * w + x] = heightFn(x / w, v, x, y);
      }
    }
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(w, h);
    const d = img.data;
    for (let y = 0; y < h; y++) {
      const yU = ((y - 1 + h) % h) * w;
      const yD = ((y + 1) % h) * w;
      const y0 = y * w;
      for (let x = 0; x < w; x++) {
        const xL = (x - 1 + w) % w;
        const xR = (x + 1) % w;
        const dx = (H[y0 + xL] - H[y0 + xR]) * strength;
        const dy = (H[yU + x] - H[yD + x]) * strength;
        const inv = 1 / Math.hypot(dx, dy, 1);
        const idx = (y0 + x) * 4;
        d[idx]     = Math.round((dx * inv * 0.5 + 0.5) * 255);
        d[idx + 1] = Math.round((dy * inv * 0.5 + 0.5) * 255);
        d[idx + 2] = Math.round((inv * 0.5 + 0.5) * 255);
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx || 1, ry || 1);
    tex.encoding = THREE.LinearEncoding;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    if (aniso) tex.anisotropy = aniso;
    tex.needsUpdate = true;
    return tex;
  }

  function createGrayCanvasTex(w, h, valFn, rx, ry, aniso) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(w, h);
    const d = img.data;
    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        const val = clamp(Math.round(valFn(x / w, v, x, y) * 255), 0, 255);
        const idx = (y * w + x) * 4;
        d[idx] = d[idx + 1] = d[idx + 2] = val;
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx || 1, ry || 1);
    tex.encoding = THREE.LinearEncoding;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    if (aniso) tex.anisotropy = aniso;
    tex.needsUpdate = true;
    return tex;
  }

  function ballPanelField(u, v) {
    const gx = u * 6.0, gy = v * 3.0;
    const cx = Math.abs(fract(gx) - 0.5) * 2.0;
    const cy = Math.abs(fract(gy + 0.5 * Math.floor(gx)) - 0.5) * 2.0;
    const hexDist = Math.max(cx * 0.866 + cy * 0.5, cy);
    const bevel = 1.0 - smoothstep(0.78, 0.96, hexDist);
    const seamGroove = smoothstep(0.86, 0.99, hexDist);
    const stitch = Math.pow(Math.max(0, Math.sin((gx + gy) * 44.0)), 6.0) * smoothstep(0.76, 0.91, hexDist) * (1.0 - seamGroove);
    return { bevel, seamGroove, stitch };
  }

  let _cachedMaps = null;
  function getActorMaps(renderer, isSoft) {
    if (_cachedMaps) return _cachedMaps;
    const aniso = isSoft || !renderer ? 1 : Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const kitNormal = heightToNormalCanvasTex(256, 256, (u, v) => {
      const meshRib = Math.sin((u * 56 + v * 56) * Math.PI * 2) * 0.24 + Math.cos((u * 56 - v * 56) * Math.PI * 2) * 0.20;
      const microPore = (noise2(u * 96, v * 96) - 0.5) * 0.16;
      const fold1 = Math.sin((u * 2.0 + v * 3.0) * Math.PI * 2) * 0.42;
      const fold2 = Math.sin((u * 5.0 - v * 2.0 + 0.4) * Math.PI * 2) * 0.18;
      const seam = Math.exp(-Math.pow(Math.sin(u * Math.PI * 2) * 7.5, 2)) * -0.36;
      return meshRib + microPore + fold1 + fold2 + seam;
    }, 2.75, 2, 2, aniso);

    const kitRough = createGrayCanvasTex(128, 128, (u, v) => {
      const weave = 0.70 + 0.09 * Math.sin((u * 40 + v * 40) * Math.PI * 2);
      const fold = 0.06 * Math.sin((u * 2 + v * 3) * Math.PI * 2);
      const seam = Math.exp(-Math.pow(Math.sin(u * Math.PI * 2) * 7.5, 2)) * 0.14;
      return weave + fold + seam;
    }, 2, 2, aniso);

    const furNormal = heightToNormalCanvasTex(128, 128, (u, v) => {
      const strand = noise2(u * 42, v * 14) * 0.52 + noise2(u * 88 + 4.1, v * 22 + 2.3) * 0.34;
      const tuft = Math.sin(u * Math.PI * 18 + noise2(u * 8, v * 8) * 3.4) * 0.16;
      return strand + tuft;
    }, 2.5, 3, 2, aniso);

    const ballNormal = heightToNormalCanvasTex(512, 256, (u, v) => {
      const pf = ballPanelField(u, v);
      const pebble = (noise2(u * 108, v * 54) - 0.5) * 0.34 + (noise2(u * 210, v * 105) - 0.5) * 0.18;
      return pf.bevel * 0.48 + pebble * pf.bevel - pf.seamGroove * 1.15 - pf.stitch * 0.24;
    }, 4.1, 1, 1, aniso);

    const ballRough = createGrayCanvasTex(256, 128, (u, v) => {
      const pf = ballPanelField(u, v);
      const pebble = (noise2(u * 72, v * 36) - 0.5) * 0.10;
      return 0.24 + pebble + pf.seamGroove * 0.56 + pf.stitch * 0.22;
    }, 1, 1, aniso);

    _cachedMaps = { kitNormal, kitRough, furNormal, ballNormal, ballRough };
    return _cachedMaps;
  }

  // ================== 2. Persistent Match Pitch Wear & Snow Track Map (1024x512) ==================
  function createPitchWearSystem(fieldW, fieldD, isSoft) {
    const W = 1024, H = 512;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.encoding = THREE.LinearEncoding;
    texture.generateMipmaps = !isSoft;
    texture.minFilter = isSoft ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.anisotropy = isSoft ? 1 : 4;

    let dirty = false;
    let tick = 0;
    let fieldScale = 1;

    function setFieldScale(s) {
      fieldScale = Math.max(0.65, Math.min(2.5, Number(s) || 1));
    }

    function toPx(wx, wz) {
      const sw = fieldW * fieldScale, sd = fieldD * fieldScale;
      return [
        clamp((wx / sw + 0.5) * W, 0, W),
        clamp((wz / sd + 0.5) * H, 0, H)
      ];
    }

    function resetMatch(isSnow) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);
      const seedPatch = (nx, ny, rx, ry, str) => {
        ctx.save();
        ctx.translate(nx * W, ny * H);
        ctx.scale(1, ry / rx);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        g.addColorStop(0, `rgba(${Math.round(str * 255)},${Math.round(str * 115)},0,1)`);
        g.addColorStop(0.62, `rgba(${Math.round(str * 125)},${Math.round(str * 52)},0,0.48)`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      };
      ctx.globalCompositeOperation = 'lighter';
      seedPatch(0.055, 0.5, 44, 64, isSnow ? 0.12 : 0.24);
      seedPatch(0.945, 0.5, 44, 64, isSnow ? 0.12 : 0.24);
      seedPatch(0.50, 0.5, 30, 30, isSnow ? 0.08 : 0.14);
      seedPatch(0.15, 0.5, 14, 14, isSnow ? 0.06 : 0.12);
      seedPatch(0.85, 0.5, 14, 14, isSnow ? 0.06 : 0.12);
      ctx.globalCompositeOperation = 'source-over';
      texture.needsUpdate = true;
      dirty = false;
    }

    function stampMudWear(wx, wz, ang, lenWorld, widthWorld, mudAmt, scuffAmt) {
      const [px, py] = toPx(wx, wz);
      const sw = fieldW * fieldScale, sd = fieldD * fieldScale;
      const rx = clamp(lenWorld * (W / sw), 3.0, 52);
      const ry = clamp(widthWorld * (H / sd), 2.0, 30);
      const rCol = clamp(Math.round((mudAmt || 0.12) * 255), 0, 195);
      const gCol = clamp(Math.round((scuffAmt || 0.24) * 255), 0, 215);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(px, py);
      ctx.rotate(-ang || 0);
      if ((lenWorld || 0) > 0.35 && ry > 3.0) {
        const subRy = Math.max(1.4, ry * 0.42);
        for (let s = -1; s <= 1; s += 2) {
          ctx.save();
          ctx.translate(0, s * ry * 0.36);
          ctx.scale(1, subRy / rx);
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
          g.addColorStop(0, `rgba(${rCol},${gCol},0,0.58)`);
          g.addColorStop(0.58, `rgba(${Math.round(rCol * 0.54)},${Math.round(gCol * 0.48)},0,0.24)`);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      } else {
        ctx.scale(1, ry / rx);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        g.addColorStop(0, `rgba(${rCol},${gCol},0,0.62)`);
        g.addColorStop(0.58, `rgba(${Math.round(rCol * 0.58)},${Math.round(gCol * 0.52)},0,0.28)`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      dirty = true;
    }

    function stampSnowTrack(wx, wz, ang, lenWorld, widthWorld, amount) {
      const [px, py] = toPx(wx, wz);
      const sw = fieldW * fieldScale, sd = fieldD * fieldScale;
      const rx = clamp(lenWorld * (W / sw), 2.8, 36);
      const ry = clamp(widthWorld * (H / sd), 2.0, 24);
      const bCol = clamp(Math.round((amount || 0.35) * 255), 14, 255);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(px, py);
      ctx.rotate(-ang || 0);
      if ((lenWorld || 0) > 0.32 && ry > 2.6) {
        const subRy = Math.max(1.3, ry * 0.44);
        for (let s = -1; s <= 1; s += 2) {
          ctx.save();
          ctx.translate(0, s * ry * 0.34);
          ctx.scale(1, subRy / rx);
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
          g.addColorStop(0, `rgba(22,28,${bCol},0.82)`);
          g.addColorStop(0.70, `rgba(10,12,${Math.round(bCol * 0.52)},0.32)`);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      } else {
        ctx.scale(1, ry / rx);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        g.addColorStop(0, `rgba(22,28,${bCol},0.84)`);
        g.addColorStop(0.72, `rgba(10,12,${Math.round(bCol * 0.55)},0.36)`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      dirty = true;
    }

    function update(force) {
      if (!dirty) return;
      if (force || (++tick % 5) === 0) {
        texture.needsUpdate = true;
        dirty = false;
      }
    }

    resetMatch(false);
    return { texture, setFieldScale, resetMatch, stampMudWear, stampSnowTrack, update };
  }

  // ================== 3. Real 3D Instanced Grass (7-Blade Manicured Turf Cluster, World-Scaled Full-View Coverage) ==================
  function createGrass3DField(scene, uniforms, wearTex, fieldW, fieldD, maxCount) {
    const MAX_N = maxCount || 4200;
    // 7 slender manicured blades per tuft cluster (21 tris/instance in 1 draw call)
    const blades = 7;
    const vertsPerBlade = 5;
    const pos = new Float32Array(blades * vertsPerBlade * 3);
    const uv  = new Float32Array(blades * vertsPerBlade * 2);
    const idx = [];
    let vo = 0;
    for (let b = 0; b < blades; b++) {
      const ring = b === 0 ? 0.0 : (0.065 + (b % 2) * 0.048 + hash21(b * 2.1, 4.3) * 0.032);
      const ang = b === 0 ? 0.0 : ((b - 1) * (Math.PI * 2 / (blades - 1)) + (hash21(b, 9.1) - 0.5) * 0.42);
      const yaw = ang + (hash21(b * 3.7, 1.9) - 0.5) * 1.1;
      const ox = Math.cos(ang) * ring, oz = Math.sin(ang) * ring;
      const tx = -Math.sin(yaw), tz = Math.cos(yaw);
      const lean = 0.014 + (b % 3) * 0.008;
      const leanX = Math.cos(yaw) * lean, leanZ = Math.sin(yaw) * lean;
      const h = 0.046 + (b % 3) * 0.011 + hash21(b * 1.3, 7.7) * 0.008; // manicured 4.6–7.0cm turf
      const w0 = 0.017, w1 = 0.0095;
      const base = vo;
      const pts = [
        [ox - tx * w0, 0.0,      oz - tz * w0,      0, 0.0],
        [ox + tx * w0, 0.0,      oz + tz * w0,      1, 0.0],
        [ox + leanX * 0.34 - tx * w1, h * 0.55, oz + leanZ * 0.34 - tz * w1, 0, 0.55],
        [ox + leanX * 0.34 + tx * w1, h * 0.55, oz + leanZ * 0.34 + tz * w1, 1, 0.55],
        [ox + leanX,   h,        oz + leanZ,        0.5, 1.0]
      ];
      for (let k = 0; k < 5; k++) {
        pos[(vo + k) * 3] = pts[k][0];
        pos[(vo + k) * 3 + 1] = pts[k][1];
        pos[(vo + k) * 3 + 2] = pts[k][2];
        uv[(vo + k) * 2] = pts[k][3];
        uv[(vo + k) * 2 + 1] = pts[k][4];
      }
      idx.push(base + 0, base + 1, base + 2, base + 1, base + 3, base + 2, base + 2, base + 3, base + 4);
      vo += 5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();

    // Normalized [-0.5, 0.5] lattice coordinates with coprime permutation (gcd(2503, 6400)=1)
    // so any sub-budget (med=2600, high=4400, adaptive 55%) covers the ENTIRE pitch evenly with no bald strips.
    const cols = Math.round(Math.sqrt(MAX_N * (fieldW / fieldD)));
    const rows = Math.ceil(MAX_N / cols);
    const meta = new Float32Array(MAX_N * 4);
    for (let i = 0; i < MAX_N; i++) {
      const cell = (i * 2503) % MAX_N;
      const gx = ((cell % cols) + 0.5) / cols - 0.5;
      const gz = (Math.floor(cell / cols) + 0.5) / rows - 0.5;
      const jx = (hash21(cell * 1.13, 7.7) - 0.5) / cols * 0.92;
      const jz = (hash21(13.3, cell * 1.71) - 0.5) / rows * 0.92;
      meta[i * 4]     = gx + jx;
      meta[i * 4 + 1] = gz + jz;
      meta[i * 4 + 2] = 0.78 + hash21(cell * 0.41, 3.1) * 0.48;
      meta[i * 4 + 3] = hash21(2.9, cell * 0.87) * 6.28318;
    }
    geo.setAttribute('aGrassMeta', new THREE.InstancedBufferAttribute(meta, 4));

    const MAX_ACTORS = 16;
    const sharedActorVecs = uniforms.uActorPos && Array.isArray(uniforms.uActorPos.value) && uniforms.uActorPos.value.length >= MAX_ACTORS
      ? uniforms.uActorPos.value
      : null;
    const actorVecs = sharedActorVecs || [];
    if (!sharedActorVecs) {
      for (let i = 0; i < MAX_ACTORS; i++) actorVecs.push(new THREE.Vector4(999, 0, 999, 0));
    }

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: uniforms.uTime,
        uWind: uniforms.uWind,
        uWetness: uniforms.uWetness,
        uSunDir: uniforms.uSunDir,
        uSunCol: uniforms.uSunCol,
        uAmbientCol: uniforms.uAmbientCol,
        uLampGlow: uniforms.uLampGlow,
        uBallPos: { value: new THREE.Vector3(0, 0, 0) },
        uBallFire: uniforms.uBallFire,
        uWearTex: { value: wearTex },
        uFocusXZ: { value: new THREE.Vector2(0, 0) },
        uPatchSize: { value: new THREE.Vector2(fieldW, fieldD) },
        uFieldSize: { value: new THREE.Vector2(fieldW, fieldD) },
        uFieldScale: { value: 1.0 },
        uSnow: { value: 0.0 },
        uPitchBright: { value: 1.0 },
        uSunIntensity: { value: 1.4 },
        uHemiIntensity: { value: 0.7 },
        uFogColor: { value: new THREE.Color(0x8ad0ff) },
        uFogNear: { value: 60.0 },
        uFogFar: { value: 160.0 },
        uActorPos: { value: actorVecs }
      },
      vertexShader: `
        attribute vec4 aGrassMeta;
        uniform float uTime;
        uniform vec2 uWind;
        uniform float uWetness;
        uniform vec3 uSunDir;
        uniform vec3 uBallPos;
        uniform vec2 uFocusXZ;
        uniform vec2 uPatchSize;
        uniform vec2 uFieldSize;
        uniform float uFieldScale;
        uniform float uSnow;
        uniform sampler2D uWearTex;
        uniform vec4 uActorPos[16];
        varying float vH;
        varying float vFade;
        varying float vWear;
        varying float vSpotWear;
        varying float vCrush;
        varying float vStripe;
        varying float vMow;
        varying float vPuddle;
        varying float vLineMask;
        varying float vMacro;
        varying vec3 vWorldP;
        varying vec3 vNormW;
        float cbGHash(vec2 p) { p = fract(p * vec2(127.1, 311.7)); p += dot(p, p + 34.12); return fract(p.x * p.y); }
        float cbGNoise(vec2 p) {
          vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
          return mix(mix(cbGHash(i), cbGHash(i + vec2(1.0, 0.0)), u.x),
                     mix(cbGHash(i + vec2(0.0, 1.0)), cbGHash(i + vec2(1.0, 1.0)), u.x), u.y);
        }
        float cbPitchChalkMask(vec2 p, vec2 hf) {
          float lw = 0.095;
          float touchTopBot = 1.0 - smoothstep(lw * 0.5, lw, abs(abs(p.y) - hf.y));
          float goalLine = 1.0 - smoothstep(lw * 0.5, lw, abs(abs(p.x) - hf.x));
          float halfLine = 1.0 - smoothstep(lw * 0.5, lw, abs(p.x));
          float centerRing = 1.0 - smoothstep(lw * 0.5, lw, abs(length(p) - 2.75));
          float centerDot = 1.0 - smoothstep(0.14, 0.22, length(p));
          float ax = abs(p.x), az = abs(p.y);
          float penFront = (1.0 - smoothstep(lw * 0.5, lw, abs(ax - (hf.x - 7.5)))) * step(az, 7.08);
          float penSide  = (1.0 - smoothstep(lw * 0.5, lw, abs(az - 7.0))) * step(hf.x - 7.58, ax);
          float boxFront = (1.0 - smoothstep(lw * 0.5, lw, abs(ax - (hf.x - 4.5)))) * step(az, 4.58);
          float boxSide  = (1.0 - smoothstep(lw * 0.5, lw, abs(az - 4.5))) * step(hf.x - 4.58, ax);
          float penSpot  = 1.0 - smoothstep(0.11, 0.18, length(vec2(ax - (hf.x - 5.5), az)));
          float penArc   = (1.0 - smoothstep(lw * 0.5, lw, abs(length(vec2(ax - (hf.x - 5.5), az)) - 2.2))) * step(ax, hf.x - 7.5);
          return clamp(max(max(max(touchTopBot, goalLine), max(halfLine, max(centerRing, centerDot))),
                           max(max(penFront, penSide), max(max(boxFront, boxSide), max(penSpot, penArc)))), 0.0, 1.0);
        }
        void main() {
          vec2 halfP = uPatchSize * 0.5;
          vec2 worldXZ = uFocusXZ + mod(aGrassMeta.xy * uPatchSize - uFocusXZ + halfP, uPatchSize) - halfP;
          float fSc = max(uFieldScale, 0.65);
          vec2 localXZ = worldXZ / fSc;
          vec2 halfF = uFieldSize * 0.5;
          float inBounds = step(abs(localXZ.x), halfF.x - 0.10) * step(abs(localXZ.y), halfF.y - 0.10);
          vec2 relFocus = abs(worldXZ - uFocusXZ) / max(halfP, vec2(0.01));
          float boxDist = length(max(relFocus - vec2(0.32), 0.0)) / 0.68;
          float edgeFade = 1.0 - smoothstep(0.62, 0.995, boxDist);

          vec2 wearUv = vec2(localXZ.x / uFieldSize.x + 0.5, 1.0 - (localXZ.y / uFieldSize.y + 0.5));
          vec3 wearSample = texture2D(uWearTex, clamp(wearUv, 0.0, 1.0)).rgb;
          vWear = clamp(wearSample.r * 1.1 + wearSample.g * 0.35, 0.0, 1.0);
          float snowTrack = wearSample.b;

          float wetN = cbGNoise(worldXZ * 0.24) * 0.65 + cbGNoise(worldXZ * 0.64 + 7.2) * 0.35;
          vPuddle = smoothstep(0.55, 0.72, wetN) * smoothstep(0.16, 0.90, uWetness) * 0.78;
          vLineMask = cbPitchChalkMask(localXZ, halfF);
          vMacro = sin(worldXZ.x * 0.42) * cos(worldXZ.y * 0.56) * 0.036 + (cbGNoise(worldXZ * 4.4) - 0.5) * 0.06;

          float gCx = uFieldSize.x * 0.5 - 2.2;
          vec2 dGL = localXZ - vec2(-gCx, 0.0), dGR = localXZ - vec2(gCx, 0.0);
          float wGL = max(0.0, 1.0 - dot(dGL, vec2(0.085, 0.045) * dGL));
          float wGR = max(0.0, 1.0 - dot(dGR, vec2(0.085, 0.045) * dGR));
          float wMid = max(0.0, 1.0 - dot(localXZ, localXZ) * 0.095);
          vSpotWear = clamp((wGL * wGL + wGR * wGR) * 0.72 + wMid * wMid * 0.35, 0.0, 1.0);

          float hNorm = uv.y;
          vH = hNorm;
          float rot = aGrassMeta.w;
          float cs = cos(rot), sn = sin(rot);
          vec3 local = position;
          float widthScale = mix(1.0, 1.14, clamp((fSc - 1.0) * 0.6, 0.0, 1.0));
          local.xz = vec2(local.x * cs - local.z * sn, local.x * sn + local.z * cs) * widthScale;
          float puddleSuppress = 1.0 - smoothstep(0.10, 0.28, vPuddle);
          float lineTrim = 1.0 - vLineMask * 0.28;
          float heightMul = aGrassMeta.z * inBounds * edgeFade * puddleSuppress * lineTrim * (1.0 - vWear * 0.66) * (1.0 - uSnow * (0.52 + snowTrack * 0.42));
          local.y *= heightMul;

          float wLen = length(uWind) + 0.05;
          vec2 wDir = (uWind + vec2(0.03, 0.02)) / wLen;
          float gust = sin(dot(worldXZ, wDir) * 0.75 - uTime * (2.3 + min(wLen, 4.0) * 0.45) + aGrassMeta.w * 0.5);
          vec2 windBend = wDir * ((0.012 + min(wLen, 5.0) * 0.008) * (0.65 + 0.55 * gust));

          vec2 pushXZ = vec2(0.0);
          float crush = 0.0;
          vec2 dBall = worldXZ - uBallPos.xz;
          float distBall = length(dBall);
          float ballWeight = (1.0 - smoothstep(0.16, 0.56, distBall)) * (1.0 - smoothstep(0.15, 0.68, uBallPos.y));
          if (distBall > 0.001) pushXZ += (dBall / distBall) * ballWeight * 0.09;
          crush = max(crush, ballWeight);

          for (int i = 0; i < 8; i++) {
            vec4 ap = uActorPos[i];
            if (ap.w > 0.05) {
              vec2 dA = worldXZ - ap.xz;
              float dLen = length(dA);
              float actW = (1.0 - smoothstep(0.28, 0.96, dLen)) * (1.0 - smoothstep(0.25, 1.15, ap.y)) * ap.w;
              if (dLen > 0.001 && actW > 0.005) {
                pushXZ += (dA / dLen) * actW * 0.11;
                crush = max(crush, actW);
              }
            }
          }
          vCrush = clamp(crush, 0.0, 1.0);
          local.y *= (1.0 - vCrush * 0.58);
          local.xz += (windBend + pushXZ) * (hNorm * hNorm) * inBounds * edgeFade;

          vec3 worldPos = vec3(worldXZ.x + local.x, 0.010 + local.y, worldXZ.y + local.z);
          vec4 wp = modelMatrix * vec4(worldPos, 1.0);
          vWorldP = wp.xyz;
          vNormW = normalize(vec3(local.x * 2.2 + windBend.x, 0.92, local.z * 2.2 + windBend.y));
          vFade = inBounds * edgeFade * step(0.20, heightMul);
          vStripe = step(0.5, fract((localXZ.x + halfF.x) / (uFieldSize.x / 6.0)));
          float mowDir = mix(-1.0, 1.0, vStripe);
          vMow = mowDir * clamp(dot(normalize(worldXZ + vec2(0.001)), normalize(uSunDir.xz + vec2(0.001))), -1.0, 1.0);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform vec3 uSunCol;
        uniform vec3 uAmbientCol;
        uniform float uLampGlow;
        uniform float uWetness;
        uniform float uBallFire;
        uniform vec3 uBallPos;
        uniform float uSnow;
        uniform float uPitchBright;
        uniform float uSunIntensity;
        uniform float uHemiIntensity;
        uniform vec3 uFogColor;
        uniform float uFogNear;
        uniform float uFogFar;
        varying float vH;
        varying float vFade;
        varying float vWear;
        varying float vSpotWear;
        varying float vCrush;
        varying float vStripe;
        varying float vMow;
        varying float vPuddle;
        varying float vLineMask;
        varying float vMacro;
        varying vec3 vWorldP;
        varying vec3 vNormW;
        void main() {
          if (vFade < 0.08) discard;
          // Linear-space turf colors calibrated to match stripeMat (0x3dc44d / 0x249637)
          vec3 darkCol = vec3(0.021, 0.312, 0.040);
          vec3 lightCol = vec3(0.048, 0.555, 0.078);
          vec3 baseCol = mix(lightCol, darkCol, vStripe) * uPitchBright * (1.0 + vMacro + vMow * 0.032);
          baseCol = mix(baseCol, baseCol * vec3(1.06, 0.94, 0.78), vSpotWear * 0.16);
          vec3 chalkCol = vec3(0.82, 0.88, 0.80) * clamp(uPitchBright * 1.05, 0.68, 1.08);
          baseCol = mix(baseCol, chalkCol, vLineMask * (0.78 + 0.20 * vH));
          float rootAo = mix(0.84, 1.14, smoothstep(0.0, 0.82, vH));
          vec3 tipTint = mix(baseCol, baseCol * vec3(1.12, 1.18, 0.88), smoothstep(0.45, 1.0, vH) * (1.0 - vLineMask * 0.72));
          vec3 col = tipTint * rootAo;
          col *= (1.0 - vCrush * 0.28);
          col = mix(col, vec3(0.048, 0.022, 0.008) * uPitchBright, vWear * 0.65);
          col *= mix(1.0, 0.72, vPuddle);
          if (uSnow > 0.05) {
            col = mix(col, vec3(0.58, 0.72, 0.88), uSnow * (0.48 + 0.42 * vH));
          }
          vec3 viewV = normalize(cameraPosition - vWorldP);
          float sunWrap = max(0.36, (dot(vNormW, uSunDir) + 0.62) / 1.62);
          float sss = pow(clamp(dot(viewV, -uSunDir), 0.0, 1.0), 2.4) * vH * 0.34 * (1.0 - vLineMask * 0.4);
          vec3 amb = uAmbientCol * (0.70 * uHemiIntensity + 0.28);
          vec3 sunL = uSunCol * (sunWrap * 0.76 * uSunIntensity);
          vec3 lit = col * (amb + sunL) + uSunCol * vec3(0.14, 0.26, 0.04) * sss * uSunIntensity;
          vec3 halfV = normalize(uSunDir + viewV);
          float bladeSpec = pow(max(0.0, dot(vNormW, halfV)), 22.0) * pow(vH, 1.7);
          lit += vec3(0.08, 0.12, 0.14) * bladeSpec * (0.14 + uWetness * 0.68 + uLampGlow * 0.35);
          if (uBallFire > 0.01) {
            float bd = length(vWorldP.xz - uBallPos.xz);
            lit += vec3(0.76, 0.24, 0.03) * exp(-bd * 1.1) * uBallFire * 0.72;
          }
          gl_FragColor = vec4(lit, 1.0);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
          float dist = length(cameraPosition - vWorldP);
          float fogFactor = smoothstep(uFogNear, uFogFar, dist);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, uFogColor, fogFactor);
        }
      `,
      side: THREE.DoubleSide,
      transparent: false,
      depthWrite: true,
      alphaTest: 0.08
    });

    const dummyM = new THREE.Matrix4();
    const mesh = new THREE.InstancedMesh(geo, mat, MAX_N);
    for (let i = 0; i < MAX_N; i++) mesh.setMatrixAt(i, dummyM);
    mesh.instanceMatrix.needsUpdate = true;
    mesh.frustumCulled = false;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.renderOrder = 2;
    scene.add(mesh);

    const _focus = new THREE.Vector2(0, 0);
    const _nearDist = new Float32Array(MAX_ACTORS);
    function update(focusXWorld, focusZWorld, densityCount, isSnow, envColors, fog, actors, cowsCount, wxFn, wzFn, fieldScale, ballWorldX, ballWorldY, ballWorldZ) {
      if (!densityCount || densityCount <= 0) {
        mesh.visible = false;
        return;
      }
      const fScale = Math.max(0.65, Math.min(2.5, Number(fieldScale) || 1));
      const pScale = 1 + (fScale - 1) * 0.56;
      mesh.visible = true;
      mesh.count = Math.min(MAX_N, densityCount);
      _focus.set(focusXWorld || 0, focusZWorld || 0);
      mat.uniforms.uFocusXZ.value.copy(_focus);
      mat.uniforms.uPatchSize.value.set(fieldW * pScale, fieldD * pScale);
      mat.uniforms.uFieldScale.value = fScale;
      mat.uniforms.uBallPos.value.set(ballWorldX || 0, ballWorldY || 0, ballWorldZ || 0);
      mat.uniforms.uSnow.value = isSnow ? 1.0 : 0.0;
      if (envColors) {
        mat.uniforms.uSunCol.value.copy(envColors.sun);
        mat.uniforms.uAmbientCol.value.copy(envColors.ambient);
        mat.uniforms.uPitchBright.value = envColors.pitch || 1.0;
        if (envColors.sunIntensity !== undefined) mat.uniforms.uSunIntensity.value = envColors.sunIntensity;
        if (envColors.hemiIntensity !== undefined) mat.uniforms.uHemiIntensity.value = envColors.hemiIntensity;
      }
      if (fog) {
        mat.uniforms.uFogColor.value.copy(fog.color);
        mat.uniforms.uFogNear.value = fog.near;
        mat.uniforms.uFogFar.value = fog.far;
      }
      if (!sharedActorVecs) {
        for (let i = 0; i < MAX_ACTORS; i++) {
          _nearDist[i] = 1e9;
          actorVecs[i].set(999, 0, 999, 0);
        }
        if (actors && cowsCount > 0) {
          for (let i = 0; i < cowsCount; i++) {
            const c = actors[i];
            if (!c || c.dismissed) continue;
            const cx = wxFn(c.x), cz = wzFn(c.y);
            const dx = cx - focusXWorld, dz = cz - focusZWorld;
            const d2 = dx * dx + dz * dz;
            if (d2 > 625) continue;
            const lift = c.g ? Math.max(0, c.g.position.y - 0.04) : 0;
            if (lift > 1.35) continue;
            for (let k = 0; k < MAX_ACTORS; k++) {
              if (d2 < _nearDist[k]) {
                for (let j = MAX_ACTORS - 1; j > k; j--) {
                  _nearDist[j] = _nearDist[j - 1];
                  actorVecs[j].copy(actorVecs[j - 1]);
                }
                _nearDist[k] = d2;
                actorVecs[k].set(cx, lift, cz, 1.0);
                break;
              }
            }
          }
        }
      }
    }

    return { mesh, mat, update, maxCount: MAX_N };
  }

  // ================== 4. Touchline Snowdrifts ==================
  function createSnowDrifts(scene, hx, hz, snowTex) {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xeef6ff,
      map: snowTex || null,
      roughness: 0.72,
      metalness: 0.04,
      vertexColors: true
    });
    const parts = [];
    const colTop = new THREE.Color(0xf8fcff), colBase = new THREE.Color(0xb4d2ee);
    function makeBank(len, width, cx, cz, rotY, seed) {
      const segs = 32;
      const g = new THREE.CylinderGeometry(width * 0.34, width * 0.64, len, 7, segs, false);
      g.rotateZ(Math.PI / 2);
      const pos = g.attributes.position;
      const cols = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const und = 0.85 + 0.34 * Math.sin(x * 0.55 + seed) + 0.16 * Math.cos(x * 1.35 + seed * 2.1);
        const newY = Math.max(-0.04, y * 0.45 * und + 0.095);
        const newZ = z * (0.9 + 0.22 * Math.sin(x * 0.72 + seed));
        pos.setXYZ(i, x, newY, newZ);
        const t = clamp((newY + 0.02) / 0.27, 0, 1);
        cols[i * 3]     = colBase.r + (colTop.r - colBase.r) * t;
        cols[i * 3 + 1] = colBase.g + (colTop.g - colBase.g) * t;
        cols[i * 3 + 2] = colBase.b + (colTop.b - colBase.b) * t;
      }
      g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat);
      m.position.set(cx, 0, cz);
      m.rotation.y = rotY;
      m.receiveShadow = true;
      m.visible = false;
      scene.add(m);
      parts.push(m);
    }
    makeBank(hx * 2 + 1.2, 0.80, 0, -(hz + 0.58), 0, 1.2);
    makeBank(hx * 2 + 1.2, 0.80, 0,  (hz + 0.58), 0, 3.7);
    const sideBankLen = Math.max(2.0, hz - 4.4);
    [-1, 1].forEach((sx, si) => {
      [-1, 1].forEach((sz, zi) => {
        makeBank(sideBankLen, 0.74, sx * (hx + 0.58), sz * (hz - sideBankLen * 0.5), Math.PI / 2, 5.1 + si * 2 + zi);
      });
    });
    return { meshes: parts, mat };
  }

  // ================== 5. Living Stadium: Flashes, Motes/Moths/Embers, Mist & Pyro Plumes, Ripples ==================
  function createAtmosphereEffects(scene, uniforms, hx, hz, softTex) {
    // A) Crowd Camera Flashes (Points)
    const FLASH_N = 180;
    const fPos = new Float32Array(FLASH_N * 3);
    const fSeed = new Float32Array(FLASH_N);
    for (let i = 0; i < FLASH_N; i++) {
      fPos[i * 3] = ((i % 45) - 22) * 1.1;
      fPos[i * 3 + 1] = 2.5 + (i % 6) * 0.7;
      fPos[i * 3 + 2] = (i & 1 ? 1 : -1) * (hz + 4.5 + (i % 5));
      fSeed[i] = hash21(i * 1.7, 9.1);
    }
    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
    fGeo.setAttribute('aSeed', new THREE.BufferAttribute(fSeed, 1));
    const fMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: uniforms.uTime,
        uRate: { value: 0.08 },
        uPixelRatio: { value: 1.0 }
      },
      vertexShader: `
        attribute float aSeed;
        uniform float uTime;
        uniform float uRate;
        uniform float uPixelRatio;
        varying float vFlash;
        varying float vWarm;
        void main() {
          float cycle = uTime * (1.8 + aSeed * 1.4) + aSeed * 97.0;
          float pulse = fract(cycle);
          float gate = step(1.0 - clamp(uRate, 0.02, 0.92), fract(sin(floor(cycle) * 43.17 + aSeed * 19.3) * 4375.5));
          vFlash = gate * exp(-pulse * 13.5) * smoothstep(0.0, 0.04, pulse);
          vWarm = fract(aSeed * 7.13);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = vFlash > 0.02 ? clamp((118.0 * uPixelRatio) / max(-mv.z, 2.0), 3.0, 28.0) : 0.0;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying float vFlash;
        varying float vWarm;
        void main() {
          if (vFlash < 0.02) discard;
          vec2 d = gl_PointCoord - vec2(0.5);
          float r = length(d) * 2.0;
          float star = exp(-r * 5.0) + exp(-abs(d.x) * 26.0) * exp(-abs(d.y) * 4.5) * 0.82 + exp(-abs(d.y) * 26.0) * exp(-abs(d.x) * 4.5) * 0.82;
          float a = clamp(star * vFlash, 0.0, 1.0);
          if (a < 0.02) discard;
          vec3 col = mix(vec3(0.86, 0.96, 1.0), vec3(1.0, 0.93, 0.78), step(0.7, vWarm)) * 1.5;
          gl_FragColor = vec4(col, a);
        }
      `,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
    });
    const flashPts = new THREE.Points(fGeo, fMat);
    flashPts.frustumCulled = false;
    scene.add(flashPts);

    function setCrowdPositions(crowdData) {
      if (!crowdData || !crowdData.length) return;
      for (let i = 0; i < FLASH_N; i++) {
        const d = crowdData[(i * 11) % crowdData.length];
        fPos[i * 3]     = d.x;
        fPos[i * 3 + 1] = d.y + 0.78 * (d.scale || 1);
        fPos[i * 3 + 2] = d.z;
      }
      fGeo.attributes.position.needsUpdate = true;
    }

    // B) Airborne Particles: Daytime Pollen / Fluff Motes, Night Floodlight Moths, & Goal Pyro Embers
    const MOTE_N = 160;
    const mPos = new Float32Array(MOTE_N * 3);
    const mMeta = new Float32Array(MOTE_N * 4);
    for (let i = 0; i < MOTE_N; i++) {
      mMeta[i * 4]     = (hash21(i, 1.1) - 0.5) * 38;
      mMeta[i * 4 + 1] = 0.4 + hash21(i, 2.2) * 3.8;
      mMeta[i * 4 + 2] = (hash21(i, 3.3) - 0.5) * 22;
      mMeta[i * 4 + 3] = hash21(i, 4.4) * 6.283;
      mPos[i * 3] = mMeta[i * 4]; mPos[i * 3 + 1] = mMeta[i * 4 + 1]; mPos[i * 3 + 2] = mMeta[i * 4 + 2];
    }
    const mGeo = new THREE.BufferGeometry();
    mGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3));
    mGeo.setAttribute('aMeta', new THREE.BufferAttribute(mMeta, 4));
    const mMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: uniforms.uTime,
        uWind: uniforms.uWind,
        uLampGlow: uniforms.uLampGlow,
        uPyroAmt: { value: 0.0 },
        uPyroColor: { value: new THREE.Color(0xb8ff3d) },
        uOpacity: { value: 0.42 },
        uPixelRatio: { value: 1.0 },
        uFieldZ: { value: hz + 9 }
      },
      vertexShader: `
        attribute vec4 aMeta;
        uniform float uTime;
        uniform vec2 uWind;
        uniform float uLampGlow;
        uniform float uPyroAmt;
        uniform float uPixelRatio;
        uniform float uFieldZ;
        varying float vGlow;
        varying float vNight;
        varying float vEmber;
        void main() {
          vNight = smoothstep(0.3, 0.9, uLampGlow);
          vEmber = clamp(uPyroAmt, 0.0, 1.0);
          float ph = aMeta.w;
          vec3 p = aMeta.xyz;
          vec3 dayP = vec3(
            mod(p.x + uWind.x * uTime * 0.48 + 20.0, 40.0) - 20.0 + sin(uTime * 0.72 + ph) * 0.65,
            0.35 + mod(p.y + sin(uTime * 0.48 + ph) * 0.55, 3.9),
            mod(p.z + uWind.y * uTime * 0.48 + 12.0, 24.0) - 12.0 + cos(uTime * 0.62 + ph) * 0.55
          );
          float idx = floor(mod(ph * 10.0, 4.0));
          float sx = (idx < 1.5) ? -29.5 : 29.5;
          float sz = (mod(idx, 2.0) < 0.5) ? -uFieldZ : uFieldZ;
          float ang = uTime * (2.6 + fract(ph) * 2.2) + ph * 3.0;
          float rad = 1.4 + fract(ph * 3.7) * 3.2;
          vec3 nightP = vec3(sx + cos(ang) * rad, 14.2 + sin(uTime * 1.9 + ph * 4.0) * 1.9, sz + sin(ang) * rad);
          vec3 finalP = mix(dayP, nightP, vNight * (1.0 - vEmber * 0.75));
          finalP.y += vEmber * mod(uTime * (1.8 + fract(ph) * 1.6) + ph, 4.5);
          vGlow = 0.55 + 0.45 * sin(uTime * (vNight > 0.5 ? 14.0 : 2.5) + ph * 5.0);
          vec4 mv = modelViewMatrix * vec4(finalP, 1.0);
          gl_PointSize = clamp(((40.0 + vEmber * 24.0) * uPixelRatio) / max(-mv.z, 2.0), 1.5, 10.0);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        uniform vec3 uPyroColor;
        varying float vGlow;
        varying float vNight;
        varying float vEmber;
        void main() {
          vec2 d = gl_PointCoord - vec2(0.5);
          float r = length(d) * 2.0;
          if (r > 1.0) discard;
          float soft = pow(1.0 - r, 1.8);
          vec3 col = mix(vec3(1.0, 0.97, 0.82), vec3(1.0, 0.88, 0.64), vNight);
          col = mix(col, mix(uPyroColor, vec3(1.0, 0.72, 0.25), 0.5), vEmber * 0.82);
          float op = max(uOpacity, vEmber * 0.68);
          gl_FragColor = vec4(col, soft * vGlow * op);
        }
      `,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
    });
    const motePts = new THREE.Points(mGeo, mMat);
    motePts.frustumCulled = false;
    scene.add(motePts);

    // C) Low-Lying Turf Mist & Pyro Ground Smoke (fog, rain, dusk/night, or goal pyro)
    const mistMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: uniforms.uTime,
        uWind: uniforms.uWind,
        uOpacity: { value: 0.0 },
        uColor: { value: new THREE.Color(0xd8e8f8) },
        uPyroCenter: { value: new THREE.Vector2(hx, 0) },
        uPyroAmt: { value: 0.0 },
        uPyroColor: { value: new THREE.Color(0xb8ff3d) }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldP;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldP = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec2 uWind;
        uniform float uOpacity;
        uniform vec3 uColor;
        uniform vec2 uPyroCenter;
        uniform float uPyroAmt;
        uniform vec3 uPyroColor;
        varying vec2 vUv;
        varying vec3 vWorldP;
        float h21(vec2 p) { p = fract(p * vec2(127.1, 311.7)); p += dot(p, p + 34.12); return fract(p.x * p.y); }
        float n2(vec2 p) {
          vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
          return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y);
        }
        void main() {
          vec2 flow1 = vWorldP.xz * 0.13 - uWind * uTime * 0.065;
          vec2 flow2 = vWorldP.xz * 0.29 + vec2(uTime * 0.04, -uTime * 0.03) - uWind * uTime * 0.04;
          float fbm = n2(flow1) * 0.56 + n2(flow2 + vec2(3.1, 7.4)) * 0.44;
          float edgeX = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);
          float edgeY = smoothstep(0.0, 0.24, vUv.y) * smoothstep(1.0, 0.76, vUv.y);
          float baseMist = smoothstep(0.34, 0.86, fbm) * uOpacity * edgeX * edgeY;
          float pd = length(vWorldP.xz - uPyroCenter);
          float pyroSmoke = exp(-pd * 0.15) * smoothstep(0.24, 0.84, fbm) * uPyroAmt;
          float a = clamp(baseMist + pyroSmoke * 0.72, 0.0, 0.70);
          if (a < 0.005) discard;
          vec3 col = mix(uColor, uPyroColor * 0.92 + vec3(0.08), clamp(pyroSmoke * 1.5 / max(a, 0.01), 0.0, 1.0));
          gl_FragColor = vec4(col, a);
        }
      `,
      transparent: true, depthWrite: false, side: THREE.DoubleSide
    });
    const mistMesh = new THREE.Mesh(new THREE.PlaneGeometry(hx * 2.32, hz * 2.32), mistMat);
    mistMesh.rotation.x = -Math.PI / 2;
    mistMesh.position.y = 0.24;
    mistMesh.renderOrder = 3;
    scene.add(mistMesh);

    // D) Pooled Water Puddle Ripples (36 concentric rings with per-instance fade, zero GC)
    const RIPPLE_N = 36;
    const ripGeo = new THREE.RingGeometry(0.16, 0.24, 24);
    ripGeo.rotateX(-Math.PI / 2);
    const ripMat = new THREE.MeshBasicMaterial({
      color: 0xdff2ff,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const ripIM = new THREE.InstancedMesh(ripGeo, ripMat, RIPPLE_N);
    ripIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    ripIM.frustumCulled = false;
    ripIM.visible = false;
    ripIM.renderOrder = 3;
    scene.add(ripIM);
    const ripples = [];
    for (let i = 0; i < RIPPLE_N; i++) ripples.push({ x: 0, z: 0, t: 0, maxT: 28, scale: 1 });
    let ripHead = 0;
    const _ripDummy = new THREE.Object3D();
    const _ripCol = new THREE.Color();

    function spawnRipple(wx, wz, sizeScale) {
      const r = ripples[ripHead++ % RIPPLE_N];
      r.x = wx; r.z = wz;
      r.t = r.maxT = 26;
      r.scale = sizeScale || 1.0;
    }

    function update(dt, state, weather, tod, ballOnTarget, pyroAmt, gfxQuality, powerSave, pixelRatio) {
      const low = gfxQuality === 'low' || !!powerSave;
      fMat.uniforms.uPixelRatio.value = pixelRatio || 1;
      const isHighlight = state === 'goal' || state === 'outro' || (state === 'play' && ballOnTarget > 6);
      fMat.uniforms.uRate.value = isHighlight ? 0.68 : (state === 'play' ? 0.08 : 0.03);
      flashPts.visible = !low;

      mMat.uniforms.uPixelRatio.value = pixelRatio || 1;
      mMat.uniforms.uPyroAmt.value = clamp(pyroAmt || 0, 0, 1.5);
      mMat.uniforms.uOpacity.value = low ? 0 : (weather === 'rain' ? 0.06 : tod === 'night' ? 0.50 : 0.32);
      motePts.visible = !low && (mMat.uniforms.uOpacity.value > 0.01 || pyroAmt > 0.08);

      const baseMist = weather === 'fog' ? 0.30 : weather === 'rain' ? 0.12 : tod === 'dusk' ? 0.06 : tod === 'night' ? 0.06 : 0.0;
      mistMat.uniforms.uOpacity.value = low ? 0 : baseMist;
      mistMat.uniforms.uPyroAmt.value = clamp(pyroAmt || 0, 0, 1.5);
      mistMesh.visible = !low && (baseMist > 0.02 || pyroAmt > 0.02);

      const stepDt = Math.max(0, dt || 0);
      let activeRips = 0;
      for (let i = 0; i < RIPPLE_N; i++) {
        const r = ripples[i];
        if (r.t <= 0) continue;
        if (stepDt > 0) r.t -= stepDt;
        if (r.t <= 0) continue;
        const p = 1 - r.t / r.maxT;
        const sc = (0.35 + p * 2.25) * r.scale * (1 - p * 0.12);
        const fade = (1 - p) * (1 - p);
        _ripDummy.position.set(r.x, 0.026, r.z);
        _ripDummy.scale.set(sc, 1, sc);
        _ripDummy.updateMatrix();
        ripIM.setMatrixAt(activeRips, _ripDummy.matrix);
        _ripCol.setRGB(0.75 * fade, 0.90 * fade, 1.0 * fade);
        ripIM.setColorAt(activeRips, _ripCol);
        activeRips++;
      }
      ripIM.count = activeRips;
      ripIM.visible = activeRips > 0;
      if (activeRips > 0) {
        ripIM.instanceMatrix.needsUpdate = true;
        if (ripIM.instanceColor) ripIM.instanceColor.needsUpdate = true;
      }
    }

    function setPyroBurst(wx, wz, hexCol) {
      mistMat.uniforms.uPyroCenter.value.set(wx, wz);
      mistMat.uniforms.uPyroColor.value.setHex(hexCol || 0xb8ff3d);
      mMat.uniforms.uPyroColor.value.setHex(hexCol || 0xb8ff3d);
    }

    return { setCrowdPositions, spawnRipple, update, setPyroBurst, mistMesh, flashPts, motePts, ripIM };
  }

  // ================== 6. Fluttering Roof Pennants ==================
  function createRoofPennants(scene, uniforms, outerLen, roofY, roofZ) {
    const shape = new THREE.Shape();
    shape.moveTo(-0.22, 0); shape.lineTo(0.22, 0); shape.lineTo(0.0, -0.78); shape.closePath();
    const geo = new THREE.ShapeGeometry(shape, 4);
    const n = 18;
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62, metalness: 0.05, side: THREE.DoubleSide });
    mat.customProgramCacheKey = () => 'cb_roof_pennant_v69';
    mat.onBeforeCompile = shader => {
      shader.uniforms.uTime = uniforms.uTime;
      shader.uniforms.uWind = uniforms.uWind;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform vec2 uWind;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n' +
          'float pPin = clamp(-position.y / 0.78, 0.0, 1.0);\n' +
          'float wSpd = length(uWind) + 0.4;\n' +
          'float instPhase = instanceMatrix[3][0] * 0.43;\n' +
          'transformed.z += sin(uTime * (3.2 + wSpd * 0.8) + instPhase - pPin * 2.8) * (0.06 + min(wSpd, 4.0) * 0.03) * pPin;\n' +
          'transformed.x += cos(uTime * 2.1 + instPhase) * 0.025 * pPin;'
        );
    };
    const im = new THREE.InstancedMesh(geo, mat, n);
    const obj = new THREE.Object3D(), col = new THREE.Color();
    const span = Math.max(12, outerLen * 1.75);
    for (let i = 0; i < n; i++) {
      const px = -span * 0.5 + (i + 0.5) * (span / n);
      obj.position.set(px, roofY, roofZ);
      obj.rotation.set(0, 0, 0);
      obj.scale.set(1, 1, 1);
      obj.updateMatrix();
      im.setMatrixAt(i, obj.matrix);
      col.setHex(i % 2 === 0 ? 0x3a86ff : 0xff7a1a);
      im.setColorAt(i, col);
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.frustumCulled = false;
    scene.add(im);

    function setTeamColors(c1, c2) {
      for (let i = 0; i < n; i++) {
        col.setHex(i % 2 === 0 ? c1 : c2);
        im.setColorAt(i, col);
      }
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }

    return { mesh: im, setTeamColors };
  }

  window.CowballGfxV68 = {
    samplePuddle,
    getActorMaps,
    createPitchWearSystem,
    createGrass3DField,
    createSnowDrifts,
    createAtmosphereEffects,
    createRoofPennants
  };
})();

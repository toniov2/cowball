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
    // Radial-polygon UV space centered at (0.5, 0.5) where r ~ 0.0 -> 0.96 inside each curved panel
    const dx = (u - 0.5) * 2.0, dy = (v - 0.5) * 2.0;
    const r = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx);
    const bevel = 1.0 - smoothstep(0.76, 0.96, r);
    const seamGroove = smoothstep(0.84, 0.985, r);
    const stitchBand = smoothstep(0.71, 0.80, r) * (1.0 - smoothstep(0.82, 0.90, r));
    const stitch = Math.pow(Math.max(0, Math.sin(ang * 24.0)), 6.0) * stitchBand;
    return { r, ang, bevel, seamGroove, stitch, stitchBand };
  }

  let _cachedMaps = null;
  function getActorMaps(renderer, isSoft) {
    if (_cachedMaps) return _cachedMaps;
    const gpuProf = window.__cbGpuProfileV88;
    const aniso = isSoft || !renderer ? 1 : Math.min((gpuProf && gpuProf.recommendedAnisotropy) || 4, renderer.capabilities.getMaxAnisotropy());
    const kitSz = isSoft ? 128 : (gpuProf && (gpuProf.tierClass === 'discrete' || gpuProf.tierClass === 'apple_silicon') ? 256 : 128);
    const kitNormal = heightToNormalCanvasTex(kitSz, kitSz, (u, v) => {
      const warp = Math.sin((u * 64 + v * 64) * Math.PI * 2) * 0.20 + Math.cos((u * 64 - v * 64) * Math.PI * 2) * 0.18;
      const hexMesh = Math.sin(u * Math.PI * 48) * Math.sin(v * Math.PI * 48) * 0.12;
      const microPore = (noise2(u * 112, v * 112) - 0.5) * 0.15;
      const fold1 = Math.sin((u * 2.0 + v * 3.0) * Math.PI * 2) * 0.34;
      const fold2 = Math.sin((u * 5.0 - v * 2.0 + 0.4) * Math.PI * 2) * 0.14;
      const seam = Math.exp(-Math.pow(Math.sin(u * Math.PI * 2) * 8.5, 2)) * -0.34;
      const stitchDots = Math.exp(-Math.pow(Math.sin(u * Math.PI * 2) * 14.0, 2)) * Math.pow(Math.max(0, Math.sin(v * Math.PI * 42)), 4) * 0.18;
      return warp + hexMesh + microPore + fold1 + fold2 + seam + stitchDots;
    }, 2.85, 2, 2, aniso);

    const kitRough = createGrayCanvasTex(isSoft ? 128 : 256, isSoft ? 128 : 256, (u, v) => {
      const weave = 0.72 + 0.08 * Math.sin((u * 48 + v * 48) * Math.PI * 2);
      const fold = 0.05 * Math.sin((u * 2 + v * 3) * Math.PI * 2);
      const seam = Math.exp(-Math.pow(Math.sin(u * Math.PI * 2) * 8.5, 2)) * 0.16;
      return clamp(weave + fold + seam, 0.25, 0.96);
    }, 2, 2, aniso);

    const furSz = isSoft ? 128 : 256;
    const furNormal = heightToNormalCanvasTex(furSz, furSz, (u, v) => {
      const flow = (noise2(u * 6, v * 6) - 0.5) * 0.45;
      const strand = noise2(u * 48 + flow * 4.0, v * 16) * 0.50 + noise2(u * 96 + 4.1, v * 28 + 2.3) * 0.32;
      const tuft = Math.sin((u + flow * 0.25) * Math.PI * 22 + noise2(u * 10, v * 10) * 3.1) * 0.18;
      return strand + tuft;
    }, 3.05, 3, 2, aniso);

    const furRough = createGrayCanvasTex(128, 128, (u, v) => {
      const hide = noise2(u * 16, v * 16) * 0.09 + noise2(u * 42, v * 18) * 0.06;
      return clamp(0.74 + hide, 0.62, 0.93);
    }, 2, 2, aniso);

    const hoofNormal = heightToNormalCanvasTex(128, 128, (u, v) => {
      const cleatUpper = v < 0.72 ? (Math.sin(u * Math.PI * 28) * Math.sin(v * Math.PI * 28) * 0.14 + (noise2(u * 48, v * 48) - 0.5) * 0.18) : 0;
      const welt = Math.exp(-Math.pow((v - 0.72) * 26, 2)) * -0.45;
      const sole = v >= 0.72 ? Math.sin(v * Math.PI * 36) * 0.12 : 0;
      return cleatUpper + welt + sole;
    }, 2.55, 1, 1, aniso);

    const hoofRough = createGrayCanvasTex(128, 128, (u, v) => {
      if (v > 0.74) return 0.20; // glossy soleplate/keratin rim
      if (v < 0.20) return 0.68; // upper sock/keratin transition
      return 0.34 + (noise2(u * 32, v * 32) - 0.5) * 0.08;
    }, 1, 1, aniso);

    const ballSz = isSoft ? 128 : 256;
    const ballNormal = heightToNormalCanvasTex(ballSz, ballSz, (u, v) => {
      const pf = ballPanelField(u, v);
      const pebble = (noise2(u * 96, v * 96) - 0.5) * 0.34 + (noise2(u * 192, v * 192) - 0.5) * 0.20;
      const microDimple = Math.sin(u * Math.PI * 34) * Math.sin(v * Math.PI * 34) * 0.09 * pf.bevel;
      return pf.bevel * 0.48 + (pebble + microDimple) * pf.bevel - pf.seamGroove * 1.18 - pf.stitch * 0.34;
    }, 4.1, 1, 1, aniso);

    const ballRough = createGrayCanvasTex(isSoft ? 128 : 256, isSoft ? 128 : 256, (u, v) => {
      const pf = ballPanelField(u, v);
      const pebble = (noise2(u * 68, v * 68) - 0.5) * 0.09;
      return clamp(0.18 + pebble + pf.seamGroove * 0.60 + pf.stitch * 0.26, 0.13, 0.92);
    }, 1, 1, aniso);

    // Subtle off-white tintable panel leather albedo with crisp thermal-bond rim shadow & micro-print arcs
    const ballAlbedo = (() => {
      const sz = isSoft ? 128 : 256;
      const c = document.createElement('canvas');
      c.width = sz; c.height = sz;
      const ctx = c.getContext('2d');
      const img = ctx.createImageData(sz, sz);
      const d = img.data;
      for (let y = 0; y < sz; y++) {
        const v = y / sz;
        for (let x = 0; x < sz; x++) {
          const u = x / sz;
          const pf = ballPanelField(u, v);
          const grain = (noise2(u * 96, v * 96) - 0.5) * 0.045;
          const techArc = Math.exp(-Math.pow((pf.r - 0.46) * 20.0, 2)) * 0.065 * (0.5 + 0.5 * Math.cos(pf.ang * 3.0));
          const shade = clamp(0.985 + grain - pf.seamGroove * 0.22 - pf.stitch * 0.11 - techArc, 0.62, 1.0);
          const ch = Math.round(shade * 255);
          const idx = (y * sz + x) * 4;
          d[idx] = ch; d[idx + 1] = ch; d[idx + 2] = Math.min(255, Math.round(ch * 1.005)); d[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.encoding = THREE.sRGBEncoding;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      if (aniso) tex.anisotropy = aniso;
      tex.needsUpdate = true;
      return tex;
    })();

    _cachedMaps = { kitNormal, kitRough, furNormal, furRough, hoofNormal, hoofRough, ballNormal, ballRough, ballAlbedo };
    return _cachedMaps;
  }

  // ================== 1b. Detailed 32-Panel Truncated Icosahedron Match Ball ==================
  function buildMatchBall32Panel(radius, isSoft) {
    const r = Math.max(0.05, Number(radius) || 0.25);
    const phi = (1 + Math.sqrt(5)) / 2;
    // 12 normalized icosahedron vertices (pentagon centers)
    const icoRaw = [
      [0, 1, phi], [0, -1, phi], [0, 1, -phi], [0, -1, -phi],
      [1, phi, 0], [-1, phi, 0], [1, -phi, 0], [-1, -phi, 0],
      [phi, 0, 1], [-phi, 0, 1], [phi, 0, -1], [-phi, 0, -1]
    ];
    const ico = icoRaw.map(v => {
      const l = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / l, v[1] / l, v[2] / l];
    });
    const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cross3 = (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
    const norm3 = v => {
      const l = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / l, v[1] / l, v[2] / l];
    };
    const slerpMix = (a, b, t) => norm3([a[0] * (1 - t) + b[0] * t, a[1] * (1 - t) + b[1] * t, a[2] * (1 - t) + b[2] * t]);
    const truncVertex = (a, b) => norm3([a[0] * 2 / 3 + b[0] / 3, a[1] * 2 / 3 + b[1] / 3, a[2] * 2 / 3 + b[2] / 3]);

    // Adjacency: each icosahedron vertex has 5 neighbors with dot ~ 1/sqrt(5) ~ 0.4472
    const adj = ico.map(() => []);
    for (let i = 0; i < ico.length; i++) {
      for (let j = i + 1; j < ico.length; j++) {
        if (dot3(ico[i], ico[j]) > 0.35) {
          adj[i].push(j);
          adj[j].push(i);
        }
      }
    }

    const tangentFrame = n => {
      const ref = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      const u = norm3(cross3(ref, n));
      const v = norm3(cross3(n, u));
      return { u, v };
    };

    // 12 Pentagon corner lists (ordered CCW around n)
    const pentagons = [];
    for (let i = 0; i < ico.length; i++) {
      const n = ico[i];
      const { u, v } = tangentFrame(n);
      const sortedNb = adj[i].slice().sort((a, b) => {
        const va = ico[a], vb = ico[b];
        return Math.atan2(dot3(va, v), dot3(va, u)) - Math.atan2(dot3(vb, v), dot3(vb, u));
      });
      pentagons.push({
        center: n,
        corners: sortedNb.map(nb => truncVertex(n, ico[nb]))
      });
    }

    // 20 Icosahedron faces -> 20 Hexagon corner lists
    const hexagons = [];
    for (let i = 0; i < ico.length; i++) {
      for (let j = i + 1; j < ico.length; j++) {
        if (dot3(ico[i], ico[j]) <= 0.35) continue;
        for (let k = j + 1; k < ico.length; k++) {
          if (dot3(ico[i], ico[k]) <= 0.35 || dot3(ico[j], ico[k]) <= 0.35) continue;
          const center = norm3([
            ico[i][0] + ico[j][0] + ico[k][0],
            ico[i][1] + ico[j][1] + ico[k][1],
            ico[i][2] + ico[j][2] + ico[k][2]
          ]);
          const e1 = [ico[j][0] - ico[i][0], ico[j][1] - ico[i][1], ico[j][2] - ico[i][2]];
          const e2 = [ico[k][0] - ico[i][0], ico[k][1] - ico[i][1], ico[k][2] - ico[i][2]];
          const ordered = dot3(cross3(e1, e2), center) >= 0 ? [i, j, k] : [i, k, j];
          const [a, b, c] = ordered;
          hexagons.push({
            center,
            corners: [
              truncVertex(ico[a], ico[b]),
              truncVertex(ico[b], ico[a]),
              truncVertex(ico[b], ico[c]),
              truncVertex(ico[c], ico[b]),
              truncVertex(ico[c], ico[a]),
              truncVertex(ico[a], ico[c])
            ]
          });
        }
      }
    }

    const edgeSub = isSoft ? 1 : 2;
    const rings = [
      { inset: 0.48, radMul: 1.005, bevelMix: 0.0 },
      { inset: 0.84, radMul: 1.001, bevelMix: 0.08 },
      { inset: 0.955, radMul: 0.985, bevelMix: 0.55 },
      { inset: 0.968, radMul: 0.972, bevelMix: 0.72 }
    ];

    function buildPanelGroupGeo(panels) {
      const posArr = [];
      const norArr = [];
      const uvArr = [];

      const pushVert = (dir, radMul, center, uAxis, vAxis, maxR, bevelMix) => {
        const px = dir[0] * r * radMul;
        const py = dir[1] * r * radMul;
        const pz = dir[2] * r * radMul;
        posArr.push(px, py, pz);
        // Smooth radial normal blended outward from panel center at bevel lip for sunlit seam highlights
        const outDir = norm3([
          dir[0] * (1 - bevelMix) + (dir[0] - center[0]) * bevelMix * 2.2,
          dir[1] * (1 - bevelMix) + (dir[1] - center[1]) * bevelMix * 2.2,
          dir[2] * (1 - bevelMix) + (dir[2] - center[2]) * bevelMix * 2.2
        ]);
        norArr.push(outDir[0], outDir[1], outDir[2]);
        const du = dot3(dir, uAxis) / maxR;
        const dv = dot3(dir, vAxis) / maxR;
        uvArr.push(clamp(0.5 + du * 0.47, 0.01, 0.99), clamp(0.5 + dv * 0.47, 0.01, 0.99));
      };

      const pushTri = (a, b, c) => {
        pushVert(a.dir, a.radMul, a.center, a.u, a.v, a.maxR, a.bevelMix);
        pushVert(b.dir, b.radMul, b.center, b.u, b.v, b.maxR, b.bevelMix);
        pushVert(c.dir, c.radMul, c.center, c.u, c.v, c.maxR, c.bevelMix);
      };

      for (let pi = 0; pi < panels.length; pi++) {
        const p = panels[pi];
        const center = p.center;
        const corners = p.corners;
        const { u, v } = tangentFrame(center);
        let maxR = 0.001;
        for (let ci = 0; ci < corners.length; ci++) {
          const d = Math.hypot(dot3(corners[ci], u), dot3(corners[ci], v));
          if (d > maxR) maxR = d;
        }
        // Build perimeter edge points (nSides * edgeSub)
        const perim = [];
        const nSides = corners.length;
        for (let si = 0; si < nSides; si++) {
          const c0 = corners[si];
          const c1 = corners[(si + 1) % nSides];
          for (let ei = 0; ei < edgeSub; ei++) {
            perim.push(slerpMix(c0, c1, ei / edgeSub));
          }
        }
        const m = perim.length;
        const ringDirs = rings.map(rg => perim.map(ep => slerpMix(center, ep, rg.inset)));

        // Center fan -> ring 0
        const cv = { dir: center, radMul: 1.007, center, u, v, maxR, bevelMix: 0 };
        for (let k = 0; k < m; k++) {
          const kn = (k + 1) % m;
          const v1 = { dir: ringDirs[0][k], radMul: rings[0].radMul, center, u, v, maxR, bevelMix: rings[0].bevelMix };
          const v2 = { dir: ringDirs[0][kn], radMul: rings[0].radMul, center, u, v, maxR, bevelMix: rings[0].bevelMix };
          pushTri(cv, v1, v2);
        }
        // Concentric rings -> outer bevel skirt
        for (let ri = 0; ri < rings.length - 1; ri++) {
          const rA = rings[ri], rB = rings[ri + 1];
          for (let k = 0; k < m; k++) {
            const kn = (k + 1) % m;
            const a0 = { dir: ringDirs[ri][k],     radMul: rA.radMul, center, u, v, maxR, bevelMix: rA.bevelMix };
            const a1 = { dir: ringDirs[ri][kn],    radMul: rA.radMul, center, u, v, maxR, bevelMix: rA.bevelMix };
            const b0 = { dir: ringDirs[ri + 1][k], radMul: rB.radMul, center, u, v, maxR, bevelMix: rB.bevelMix };
            const b1 = { dir: ringDirs[ri + 1][kn],radMul: rB.radMul, center, u, v, maxR, bevelMix: rB.bevelMix };
            pushTri(a0, b0, b1);
            pushTri(a0, b1, a1);
          }
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(posArr), 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(norArr), 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uvArr), 2));
      geo.computeBoundingSphere();
      return geo;
    }

    const seamGeo = new THREE.SphereGeometry(r * 0.976, isSoft ? 20 : 32, isSoft ? 14 : 24);
    const hexGeo = buildPanelGroupGeo(hexagons);
    const pentGeo = buildPanelGroupGeo(pentagons);
    // Inflation valve eyelet positioned slightly off-center on pentagon 0
    const valveDir = slerpMix(pentagons[0].center, pentagons[0].corners[0], 0.36);
    const valveGeo = new THREE.TorusGeometry(r * 0.048, r * 0.015, 6, 12);
    const qV = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(valveDir[0], valveDir[1], valveDir[2]));
    const mV = new THREE.Matrix4().compose(
      new THREE.Vector3(valveDir[0] * r * 1.005, valveDir[1] * r * 1.005, valveDir[2] * r * 1.005),
      qV,
      new THREE.Vector3(1, 1, 1)
    );
    valveGeo.applyMatrix4(mV);

    return {
      seamGeo,
      hexGeo,
      pentGeo,
      valveGeo,
      pentCount: pentagons.length,
      hexCount: hexagons.length
    };
  }

  // ================== 2. Persistent Match Pitch Wear & Snow Track Map (1024x512) ==================
  function createPitchWearSystem(fieldW, fieldD, isSoft) {
    const W = isSoft ? 512 : 1024, H = isSoft ? 256 : 512, pxScale = W / 1024;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.encoding = THREE.LinearEncoding;
    texture.generateMipmaps = !isSoft;
    texture.minFilter = isSoft ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.anisotropy = isSoft ? 1 : Math.min(8, (window.__cbGpuProfileV88 && window.__cbGpuProfileV88.recommendedAnisotropy) || 4);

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
        rx *= pxScale; ry *= pxScale;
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
      if (force || (++tick % 8) === 0) {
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
          float boxDist = length(max(relFocus - vec2(0.28), 0.0)) / 0.72;
          float edgeFade = 1.0 - smoothstep(0.55, 0.995, boxDist);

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
            if (ap.w <= 0.05) break;
            vec2 dA = worldXZ - ap.xz;
            float d2A = dot(dA, dA);
            if (d2A < 0.9216) {
              float dLen = sqrt(d2A);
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
          // Linear-space turf colors calibrated to match deepened stripeMat (0x156825 / 0x28923c)
          vec3 darkCol = vec3(0.015, 0.250, 0.030);
          vec3 lightCol = vec3(0.036, 0.445, 0.060);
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
          float sunWrap = max(0.38, (dot(vNormW, uSunDir) + 0.64) / 1.64);
          float sss = pow(clamp(dot(viewV, -uSunDir), 0.0, 1.0), 2.3) * vH * 0.38 * (1.0 - vLineMask * 0.4);
          vec3 amb = uAmbientCol * (0.72 * uHemiIntensity + 0.28);
          vec3 sunL = uSunCol * (sunWrap * 0.78 * uSunIntensity);
          vec3 lit = col * (amb + sunL) + uSunCol * vec3(0.15, 0.29, 0.05) * sss * uSunIntensity;
          vec3 halfV = normalize(uSunDir + viewV);
          float bladeSpec = pow(max(0.0, dot(vNormW, halfV)), 22.0) * pow(vH, 1.6);
          float dewGlint = smoothstep(0.92, 0.99, sin(vWorldP.x * 19.3 + vWorldP.z * 27.1) * 0.5 + 0.5) * pow(max(0.0, dot(vNormW, halfV)), 32.0) * vH;
          lit += vec3(0.09, 0.14, 0.16) * bladeSpec * (0.14 + uWetness * 0.74 + uLampGlow * 0.36);
          lit += uSunCol * dewGlint * (0.12 + uWetness * 0.28) * uSunIntensity;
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
      const pScale = 1 + (fScale - 1) * 0.78;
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
          gl_PointSize = vFlash > 0.02 ? clamp((74.0 * uPixelRatio) / max(-mv.z, 2.0), 2.5, 14.0) : 0.0;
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
          float star = exp(-r * 5.6) + exp(-abs(d.x) * 26.0) * exp(-abs(d.y) * 5.0) * 0.65 + exp(-abs(d.y) * 26.0) * exp(-abs(d.x) * 5.0) * 0.65;
          float a = clamp(star * vFlash, 0.0, 1.0);
          if (a < 0.02) discard;
          vec3 col = mix(vec3(0.86, 0.96, 1.0), vec3(1.0, 0.93, 0.78), step(0.7, vWarm)) * 1.05;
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
          float op = vEmber > 0.05 ? max(uOpacity, vEmber * 0.62) : uOpacity;
          if (op <= 0.005) discard;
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

    // D) Pooled Water Puddle Ripples (36 subtle cool-water rings with per-instance fade, zero white glow)
    const RIPPLE_N = 36;
    const ripGeo = new THREE.RingGeometry(0.15, 0.21, 24);
    ripGeo.rotateX(-Math.PI / 2);
    const ripMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      blending: THREE.AdditiveBlending,
      toneMapped: false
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

    // E) Clear-Weather Volumetric Sunlit Stadium Shafts (angled warm sunbeams across the pitch)
    const sunShaftMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: uniforms.uTime,
        uOpacity: { value: 0.0 },
        uColor: { value: new THREE.Color(0xffe7b8) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uOpacity;
        uniform vec3 uColor;
        varying vec2 vUv;
        void main() {
          float edgeX = smoothstep(0.0, 0.32, vUv.x) * smoothstep(1.0, 0.68, vUv.x);
          float topFade = smoothstep(1.0, 0.55, vUv.y);
          float botFade = smoothstep(0.0, 0.28, vUv.y);
          float streak = 0.65 + 0.35 * sin(vUv.x * 18.0 + uTime * 0.28) * cos(vUv.x * 9.0 - uTime * 0.18);
          float a = uOpacity * edgeX * topFade * botFade * streak;
          if (a <= 0.002) discard;
          gl_FragColor = vec4(uColor, a);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false
    });
    const sunShaftGroup = new THREE.Group();
    const shaftGeo = new THREE.PlaneGeometry(16, 26);
    for (let si = 0; si < 3; si++) {
      const sh = new THREE.Mesh(shaftGeo, sunShaftMat);
      sh.position.set(-10 + si * 10.5, 11.2, -5.5 + (si % 2) * 3.2);
      sh.rotation.set(0.34, 0.42, -0.44);
      sunShaftGroup.add(sh);
    }
    sunShaftGroup.visible = false;
    sunShaftGroup.renderOrder = 4;
    sunShaftGroup.userData.fieldDynamic = true;
    scene.add(sunShaftGroup);

    function spawnRipple(wx, wz, sizeScale) {
      const r = ripples[ripHead++ % RIPPLE_N];
      r.x = wx; r.z = wz;
      r.t = r.maxT = 26;
      r.scale = sizeScale || 1.0;
    }

    const _isTouchFx = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    function update(dt, state, weather, tod, ballOnTarget, pyroAmt, gfxQuality, powerSave, pixelRatio, sunShaftAmt) {
      const low = gfxQuality === 'low' || !!powerSave;
      const isLight = low || (_isTouchFx && gfxQuality === 'med');
      fMat.uniforms.uPixelRatio.value = pixelRatio || 1;
      const isHighlight = state === 'goal' || state === 'outro' || (state === 'play' && ballOnTarget > 6);
      fMat.uniforms.uRate.value = isHighlight ? 0.42 : (state === 'play' ? 0.018 : 0.01);
      flashPts.visible = !low && (isHighlight || tod === 'night' || tod === 'dusk');

      mMat.uniforms.uPixelRatio.value = pixelRatio || 1;
      mMat.uniforms.uPyroAmt.value = isLight ? 0 : clamp(pyroAmt || 0, 0, 1.5);
      // Only show floodlight moths at night around floodlight towers or goal pyro embers — never scatter white dots across daytime turf
      mMat.uniforms.uOpacity.value = isLight ? 0 : ((weather !== 'rain' && tod === 'night') ? 0.36 : 0.0);
      motePts.visible = !isLight && (mMat.uniforms.uOpacity.value > 0.01 || pyroAmt > 0.08);

      const wantShaftOp = (isLight || weather !== 'clear' || tod === 'night')
        ? 0.0
        : clamp((tod === 'dusk' ? 0.042 : 0.022) * (sunShaftAmt !== undefined ? sunShaftAmt : 0.0), 0.0, 0.05);
      sunShaftMat.uniforms.uOpacity.value = wantShaftOp;
      if (tod === 'dusk') sunShaftMat.uniforms.uColor.value.setHex(0xffb86b);
      else sunShaftMat.uniforms.uColor.value.setHex(0xffe9bd);
      sunShaftGroup.visible = wantShaftOp > 0.004;

      const baseMist = isLight ? 0.0 : (weather === 'fog' ? 0.34 : weather === 'rain' ? 0.14 : tod === 'dusk' ? 0.08 : tod === 'night' ? 0.07 : 0.0);
      mistMat.uniforms.uOpacity.value = baseMist;
      mistMat.uniforms.uPyroAmt.value = isLight ? 0 : clamp(pyroAmt || 0, 0, 1.5);
      mistMesh.visible = !isLight && (baseMist > 0.02 || pyroAmt > 0.02);

      const stepDt = Math.max(0, dt || 0);
      let activeRips = 0;
      for (let i = 0; i < RIPPLE_N; i++) {
        const r = ripples[i];
        if (r.t <= 0) continue;
        if (stepDt > 0) r.t -= stepDt;
        if (r.t <= 0) continue;
        const p = 1 - r.t / r.maxT;
        const sc = (0.35 + p * 2.15) * r.scale * (1 - p * 0.12);
        const fade = (1 - p) * (1 - p);
        _ripDummy.position.set(r.x, 0.023, r.z);
        _ripDummy.scale.set(sc, 1, sc);
        _ripDummy.updateMatrix();
        ripIM.setMatrixAt(activeRips, _ripDummy.matrix);
        _ripCol.setRGB(0.56 * fade, 0.74 * fade, 0.90 * fade);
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

    return { setCrowdPositions, spawnRipple, update, setPyroBurst, mistMesh, flashPts, motePts, ripIM, sunShaftGroup };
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

  // ================== 7. New Match VFX System (Turf Clods, Shockwaves, Speed Wake Ribbon & Air Rings) ==================
  function createMatchVfxSystem(scene, brw) {
    const _vfxRand = (() => {
      let s = 133742;
      return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    })();

    // A) Expanding Turf Impact Shockwaves (shots, saves, tackles, goals)
    const SHOCK_N = 12;
    const shockGeo = new THREE.RingGeometry(0.36, 0.62, 28);
    const shockWaves = [];
    for (let i = 0; i < SHOCK_N; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false
      });
      const mesh = new THREE.Mesh(shockGeo, mat);
      mesh.visible = false;
      mesh.renderOrder = 6;
      mesh.frustumCulled = false;
      scene.add(mesh);
      shockWaves.push({ mesh, mat, t: 0, maxT: 1, maxScale: 1, col: new THREE.Color(0xffffff) });
    }
    let shockHead = 0;

    function spawnShockwave(x, y, z, colorHex, maxScale, life, tiltY, tiltX) {
      const w = shockWaves[shockHead++ % SHOCK_N];
      w.col.setHex(colorHex || 0xb8ff3d);
      w.mat.color.copy(w.col);
      w.mesh.position.set(x, Math.max(0.035, y || 0.04), z);
      w.mesh.rotation.set(tiltX !== undefined ? tiltX : -Math.PI / 2, tiltY || 0, 0);
      w.mesh.scale.setScalar(0.22);
      w.maxScale = maxScale || 2.8;
      w.t = w.maxT = Math.max(8, life || 22);
      w.mesh.visible = true;
    }

    // B) 3D Instanced Turf Clods / Soil & Snow Chunks
    const CLOD_N = 64;
    const clodGeo = new THREE.DodecahedronGeometry(0.064, 0);
    const clodMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const clodIM = new THREE.InstancedMesh(clodGeo, clodMat, CLOD_N);
    clodIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    clodIM.frustumCulled = false;
    clodIM.visible = false;
    clodIM.count = 0;
    scene.add(clodIM);

    const clods = [];
    for (let i = 0; i < CLOD_N; i++) {
      clods.push({ x: 0, y: -10, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rvx: 0, rvy: 0, t: 0, maxT: 28, sc: 1, col: 0x2f8f3c });
    }
    let clodHead = 0;
    const _clodDummy = new THREE.Object3D();
    const _clodCol = new THREE.Color();
    const TURF_PAL = [0x267b32, 0x38a346, 0x4b331d, 0x1e5c26, 0x624326];
    const SNOW_PAL = [0xe8f4ff, 0xd4e8fa, 0xffffff, 0xc3ddf5];

    function spawnClods(x, z, vxDir, vzDir, count, isSnow) {
      const n = Math.min(20, Math.max(1, count || 4));
      const baseA = Math.hypot(vxDir || 0, vzDir || 0) > 0.05 ? Math.atan2(vzDir, vxDir) : _vfxRand() * 6.283;
      const pal = isSnow ? SNOW_PAL : TURF_PAL;
      for (let i = 0; i < n; i++) {
        const c = clods[clodHead++ % CLOD_N];
        const a = baseA + (_vfxRand() - 0.5) * 2.2;
        const spd = 0.05 + _vfxRand() * 0.14;
        c.x = x + (_vfxRand() - 0.5) * 0.25;
        c.y = 0.09 + _vfxRand() * 0.10;
        c.z = z + (_vfxRand() - 0.5) * 0.25;
        c.vx = Math.cos(a) * spd;
        c.vy = 0.065 + _vfxRand() * 0.115;
        c.vz = Math.sin(a) * spd;
        c.rx = _vfxRand() * 6.283;
        c.ry = _vfxRand() * 6.283;
        c.rvx = (_vfxRand() - 0.5) * 0.35;
        c.rvy = (_vfxRand() - 0.5) * 0.35;
        c.sc = 0.65 + _vfxRand() * 0.78;
        c.t = c.maxT = 24 + _vfxRand() * 18;
        c.col = pal[(_vfxRand() * pal.length) | 0];
      }
    }

    // C) Supersonic Ball Speed Rings (Toruses emitted perpendicular to flight direction)
    const RING_N = 8;
    const ringGeo = new THREE.TorusGeometry(Math.max(0.24, (brw || 0.25) * 1.15), 0.022, 6, 20);
    const speedRings = [];
    for (let i = 0; i < RING_N; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xb8ff3d,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false
      });
      const mesh = new THREE.Mesh(ringGeo, mat);
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.renderOrder = 6;
      scene.add(mesh);
      speedRings.push({ mesh, mat, t: 0, maxT: 16 });
    }
    let ringHead = 0, ringCooldown = 0;
    const _ringDir = new THREE.Vector3(), _ringTarget = new THREE.Vector3();

    function spawnSpeedRing(bx, by, bz, vx, vz, colorHex) {
      const r = speedRings[ringHead++ % RING_N];
      r.mat.color.setHex(colorHex || 0x7dd3fc);
      r.mesh.position.set(bx, Math.max(0.16, by), bz);
      _ringDir.set(vx || 1, 0, vz || 0);
      if (_ringDir.lengthSq() < 0.0001) _ringDir.set(1, 0, 0);
      _ringDir.normalize();
      _ringTarget.copy(r.mesh.position).add(_ringDir);
      r.mesh.lookAt(_ringTarget);
      r.mesh.scale.setScalar(0.55);
      r.t = r.maxT = 16;
      r.mesh.visible = true;
    }

    // D) Volumetric 3D Ball Speed Wake Ribbon (triangle strip with smooth RGB fade)
    const RIB_N = 22;
    const ribPts = new Float32Array(RIB_N * 3);
    const ribPos = new Float32Array(RIB_N * 2 * 3);
    const ribCol = new Float32Array(RIB_N * 2 * 3);
    const ribGeo = new THREE.BufferGeometry();
    ribGeo.setAttribute('position', new THREE.BufferAttribute(ribPos, 3));
    ribGeo.setAttribute('color', new THREE.BufferAttribute(ribCol, 3));
    const ribIdx = [];
    for (let i = 0; i < RIB_N - 1; i++) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      ribIdx.push(a, c, b, b, c, d);
    }
    ribGeo.setIndex(ribIdx);
    const ribMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false
    });
    const ribMesh = new THREE.Mesh(ribGeo, ribMat);
    ribMesh.frustumCulled = false;
    ribMesh.visible = false;
    ribMesh.renderOrder = 5;
    scene.add(ribMesh);

    let ribHead = 0, ribCount = 0, prevBX = 0, prevBZ = 0;
    const baseHalfW = Math.max(0.14, (brw || 0.25) * 0.85);

    // E) Dynamic Ground Light Halo beneath High-Speed / Fire Ball
    const groundHaloGeo = new THREE.RingGeometry(0.01, Math.max(0.85, (brw || 0.25) * 3.8), 24);
    groundHaloGeo.rotateX(-Math.PI / 2);
    const groundHaloMat = new THREE.MeshBasicMaterial({
      color: 0xff7b29,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    });
    const groundHalo = new THREE.Mesh(groundHaloGeo, groundHaloMat);
    groundHalo.position.y = 0.032;
    groundHalo.visible = false;
    groundHalo.renderOrder = 4;
    scene.add(groundHalo);

    // F) Multi-FX Pooled Particle Layer (Water/Snow Spray, Chalk Dust, Metallic Post Sparks & Stadium Pyro Cannon Jets)
    const SPRAY_N = 140;
    const spPos = new Float32Array(SPRAY_N * 3), spVel = new Float32Array(SPRAY_N * 3), spCol = new Float32Array(SPRAY_N * 3);
    const spLife = new Float32Array(SPRAY_N), spMaxL = new Float32Array(SPRAY_N), spGrav = new Float32Array(SPRAY_N);
    for (let i = 0; i < SPRAY_N; i++) spPos[i * 3 + 1] = -100;
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    spGeo.setAttribute('color', new THREE.BufferAttribute(spCol, 3));
    const spTex = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 32;
      const g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 1, 16, 16, 16);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.65)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
      const t = new THREE.CanvasTexture(c); t.needsUpdate = true; return t;
    })();
    const spMat = new THREE.PointsMaterial({
      size: 0.21,
      map: spTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      alphaTest: 0.015,
      depthWrite: false,
      blending: THREE.NormalBlending
    });
    const spPts = new THREE.Points(spGeo, spMat);
    spPts.frustumCulled = false; spPts.renderOrder = 5;
    scene.add(spPts);
    let spHead = 0, spActive = false;

    const ADD_N = 160;
    const adPos = new Float32Array(ADD_N * 3), adVel = new Float32Array(ADD_N * 3), adCol = new Float32Array(ADD_N * 3);
    const adLife = new Float32Array(ADD_N), adMaxL = new Float32Array(ADD_N), adGrav = new Float32Array(ADD_N);
    for (let i = 0; i < ADD_N; i++) adPos[i * 3 + 1] = -100;
    const adGeo = new THREE.BufferGeometry();
    adGeo.setAttribute('position', new THREE.BufferAttribute(adPos, 3));
    adGeo.setAttribute('color', new THREE.BufferAttribute(adCol, 3));
    const adMat = new THREE.PointsMaterial({
      size: 0.25,
      map: spTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      alphaTest: 0.012,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    const adPts = new THREE.Points(adGeo, adMat);
    adPts.frustumCulled = false; adPts.renderOrder = 6;
    scene.add(adPts);
    let adHead = 0, adActive = false;
    const _fxTmpC = new THREE.Color();

    function _pushMatParticle(x, y, z, vx, vy, vz, hexC, life, grav) {
      const i = spHead++ % SPRAY_N, k = i * 3;
      _fxTmpC.setHex(hexC);
      spPos[k] = x; spPos[k + 1] = y; spPos[k + 2] = z;
      spVel[k] = vx; spVel[k + 1] = vy; spVel[k + 2] = vz;
      spCol[k] = _fxTmpC.r; spCol[k + 1] = _fxTmpC.g; spCol[k + 2] = _fxTmpC.b;
      spLife[i] = spMaxL[i] = life; spGrav[i] = grav; spActive = true;
    }

    function _pushAddParticle(x, y, z, vx, vy, vz, hexC, life, grav) {
      const i = adHead++ % ADD_N, k = i * 3;
      _fxTmpC.setHex(hexC);
      adPos[k] = x; adPos[k + 1] = y; adPos[k + 2] = z;
      adVel[k] = vx; adVel[k + 1] = vy; adVel[k + 2] = vz;
      adCol[k] = _fxTmpC.r; adCol[k + 1] = _fxTmpC.g; adCol[k + 2] = _fxTmpC.b;
      adLife[i] = adMaxL[i] = life; adGrav[i] = grav; adActive = true;
    }

    function spawnSpray(x, y, z, vxDir, vzDir, count, isSnow) {
      const n = Math.min(18, Math.max(1, count || 5));
      for (let i = 0; i < n; i++) {
        const spread = 0.025 + _vfxRand() * 0.065;
        const a = _vfxRand() * 6.283;
        const hexC = isSnow ? (_vfxRand() < 0.5 ? 0xf2f8ff : 0xd9ecff) : (_vfxRand() < 0.45 ? 0xc8e4ff : 0x9ec8f2);
        _pushMatParticle(
          x + (_vfxRand() - 0.5) * 0.22,
          Math.max(0.06, y || 0.08),
          z + (_vfxRand() - 0.5) * 0.22,
          (vxDir || 0) * 0.25 + Math.cos(a) * spread,
          (isSnow ? 0.035 : 0.05) + _vfxRand() * 0.075,
          (vzDir || 0) * 0.25 + Math.sin(a) * spread,
          hexC,
          isSnow ? (20 + _vfxRand() * 14) : (14 + _vfxRand() * 10),
          isSnow ? 0.0022 : 0.0048
        );
      }
    }

    function spawnChalkDust(x, z, count) {
      const n = Math.min(12, Math.max(2, count || 6));
      for (let i = 0; i < n; i++) {
        const a = _vfxRand() * 6.283, sp = 0.015 + _vfxRand() * 0.04;
        _pushMatParticle(
          x + (_vfxRand() - 0.5) * 0.28,
          0.07 + _vfxRand() * 0.06,
          z + (_vfxRand() - 0.5) * 0.28,
          Math.cos(a) * sp,
          0.016 + _vfxRand() * 0.032,
          Math.sin(a) * sp,
          _vfxRand() < 0.7 ? 0xf4f7f2 : 0xd6e6d0,
          18 + _vfxRand() * 14,
          0.0008
        );
      }
    }

    function spawnPostSparks(x, y, z, colHex) {
      spawnShockwave(x, Math.max(0.25, y || 1.2), z, colHex || 0xffd25a, 2.2, 16, 0, 0);
      for (let i = 0; i < 16; i++) {
        const a = _vfxRand() * 6.283, sp = 0.04 + _vfxRand() * 0.13;
        _pushAddParticle(
          x, Math.max(0.25, y || 1.2), z,
          Math.cos(a) * sp, (_vfxRand() - 0.2) * 0.14, Math.sin(a) * sp,
          _vfxRand() < 0.6 ? (colHex || 0xffcf56) : 0xfff4c2,
          14 + _vfxRand() * 12,
          0.0042
        );
      }
    }

    function spawnNetPuff(x, y, z, colHex) {
      for (let i = 0; i < 8; i++) {
        const a = _vfxRand() * 6.283, sp = 0.02 + _vfxRand() * 0.045;
        _pushMatParticle(
          x + (_vfxRand() - 0.5) * 0.42,
          clamp(y + (_vfxRand() - 0.5) * 0.35, 0.25, 2.2),
          z + (_vfxRand() - 0.5) * 0.42,
          Math.cos(a) * sp,
          0.015 + _vfxRand() * 0.032,
          Math.sin(a) * sp,
          0xf2f7ff,
          16 + _vfxRand() * 12,
          0.0005
        );
      }
      for (let i = 0; i < 6; i++) {
        const a = _vfxRand() * 6.283, sp = 0.035 + _vfxRand() * 0.075;
        _pushAddParticle(
          x, clamp(y, 0.25, 2.2), z,
          Math.cos(a) * sp, (_vfxRand() - 0.2) * 0.06, Math.sin(a) * sp,
          colHex || 0xb8ff3d,
          12 + _vfxRand() * 10,
          0.0022
        );
      }
    }

    const pyroJets = [];
    function spawnPyroJet(gx, zHalf, colHex) {
      pyroJets.push({ x: gx, z: -zHalf, t: 54, col: colHex || 0xff9234 });
      pyroJets.push({ x: gx, z:  zHalf, t: 54, col: colHex || 0xff9234 });
      if (pyroJets.length > 8) pyroJets.splice(0, pyroJets.length - 8);
    }

    function update(dt, active, allowTrail, bx, by, bz, bvx, bvz, ballSpd, isFire, qualityLow) {
      const stepDt = Math.max(0, dt || 0);

      // 0. Stadium Goal Pyro Cannon Jets
      if (stepDt > 0 && pyroJets.length) {
        for (let pi = pyroJets.length - 1; pi >= 0; pi--) {
          const pj = pyroJets[pi];
          pj.t -= stepDt;
          if (pj.t <= 0) { pyroJets.splice(pi, 1); continue; }
          if (!qualityLow) {
            for (let k = 0; k < 2; k++) {
              _pushAddParticle(
                pj.x + (_vfxRand() - 0.5) * 0.25, 0.25, pj.z + (_vfxRand() - 0.5) * 0.25,
                (_vfxRand() - 0.5) * 0.045, 0.14 + _vfxRand() * 0.12, (_vfxRand() - 0.5) * 0.045,
                _vfxRand() < 0.55 ? 0xff9c38 : (pj.col || 0xffe072),
                20 + _vfxRand() * 14,
                0.0028
              );
            }
          }
        }
      }

      // 0b. Update Spray/Chalk & Additive Post/Pyro Sparks
      if (spActive) {
        let anySp = false;
        for (let i = 0; i < SPRAY_N; i++) {
          if (spLife[i] <= 0) continue;
          if (stepDt > 0) {
            spLife[i] -= stepDt;
            const k = i * 3;
            spVel[k + 1] -= spGrav[i] * stepDt;
            spPos[k] += spVel[k] * stepDt;
            spPos[k + 1] += spVel[k + 1] * stepDt;
            spPos[k + 2] += spVel[k + 2] * stepDt;
            if (spPos[k + 1] < 0.04) { spPos[k + 1] = 0.04; spVel[k + 1] *= -0.18; spVel[k] *= 0.72; spVel[k + 2] *= 0.72; }
            if (spLife[i] <= 0) spPos[k + 1] = -100;
            else anySp = true;
          } else anySp = true;
        }
        spActive = anySp;
        spGeo.attributes.position.needsUpdate = true;
      }
      if (adActive) {
        let anyAd = false;
        for (let i = 0; i < ADD_N; i++) {
          if (adLife[i] <= 0) continue;
          if (stepDt > 0) {
            adLife[i] -= stepDt;
            const k = i * 3;
            adVel[k + 1] -= adGrav[i] * stepDt;
            adPos[k] += adVel[k] * stepDt;
            adPos[k + 1] += adVel[k + 1] * stepDt;
            adPos[k + 2] += adVel[k + 2] * stepDt;
            if (adPos[k + 1] < 0.04) { adPos[k + 1] = 0.04; adVel[k + 1] *= -0.35; adVel[k] *= 0.75; adVel[k + 2] *= 0.75; }
            if (adLife[i] <= 0) adPos[k + 1] = -100;
            else {
              const f = clamp(adLife[i] / adMaxL[i], 0, 1);
              adCol[k] *= (0.94 + 0.06 * f);
              anyAd = true;
            }
          } else anyAd = true;
        }
        adActive = anyAd;
        adGeo.attributes.position.needsUpdate = true;
      }

      // 1. Update Shockwaves
      for (let i = 0; i < SHOCK_N; i++) {
        const w = shockWaves[i];
        if (w.t <= 0) continue;
        if (stepDt > 0) w.t -= stepDt;
        if (w.t <= 0) { w.mesh.visible = false; continue; }
        const p = 1 - w.t / w.maxT;
        const sc = 0.25 + (w.maxScale - 0.25) * Math.pow(p, 0.65);
        w.mesh.scale.setScalar(sc);
        w.mat.opacity = (1 - p) * (1 - p) * 0.72;
      }

      // 2. Update 3D Turf Clods
      let activeClods = 0;
      for (let i = 0; i < CLOD_N; i++) {
        const c = clods[i];
        if (c.t <= 0) continue;
        if (stepDt > 0) {
          c.t -= stepDt;
          c.vy -= 0.0055 * stepDt;
          c.x += c.vx * stepDt;
          c.y += c.vy * stepDt;
          c.z += c.vz * stepDt;
          c.rx += c.rvx * stepDt;
          c.ry += c.rvy * stepDt;
          if (c.y < 0.05) {
            c.y = 0.05;
            c.vy = Math.abs(c.vy) * 0.34;
            c.vx *= 0.62;
            c.vz *= 0.62;
          }
        }
        if (c.t <= 0) continue;
        const p = c.t / c.maxT;
        const s = c.sc * Math.min(1, p * 2.2);
        _clodDummy.position.set(c.x, c.y, c.z);
        _clodDummy.rotation.set(c.rx, c.ry, 0);
        _clodDummy.scale.set(s, s * 0.75, s);
        _clodDummy.updateMatrix();
        clodIM.setMatrixAt(activeClods, _clodDummy.matrix);
        _clodCol.setHex(c.col);
        clodIM.setColorAt(activeClods, _clodCol);
        activeClods++;
      }
      clodIM.count = activeClods;
      clodIM.visible = activeClods > 0;
      if (activeClods > 0) {
        clodIM.instanceMatrix.needsUpdate = true;
        if (clodIM.instanceColor) clodIM.instanceColor.needsUpdate = true;
      }

      // 3. Update Supersonic Speed Rings
      if (ringCooldown > 0 && stepDt > 0) ringCooldown -= stepDt;
      if (active && allowTrail && !qualityLow && (isFire || ballSpd > 13.5) && ringCooldown <= 0 && stepDt > 0) {
        spawnSpeedRing(bx, by, bz, bvx, bvz, isFire ? 0xff7b29 : 0x7dd3fc);
        ringCooldown = isFire ? 3.2 : 5.5;
      }
      for (let i = 0; i < RING_N; i++) {
        const r = speedRings[i];
        if (r.t <= 0) continue;
        if (stepDt > 0) r.t -= stepDt;
        if (r.t <= 0) { r.mesh.visible = false; continue; }
        const p = 1 - r.t / r.maxT;
        r.mesh.scale.setScalar(0.55 + p * 1.45);
        r.mat.opacity = (1 - p) * (1 - p) * 0.62;
      }

      // 4. Update Volumetric Ball Wake Ribbon
      const dJump = Math.hypot(bx - prevBX, bz - prevBZ);
      prevBX = bx; prevBZ = bz;
      if (!active || !allowTrail || qualityLow || dJump > 3.5) {
        ribCount = 0; ribHead = 0; ribMesh.visible = false;
      } else {
        if (ballSpd > 8.2 || isFire) {
          const o = ribHead * 3;
          ribPts[o] = bx; ribPts[o + 1] = by; ribPts[o + 2] = bz;
          ribHead = (ribHead + 1) % RIB_N;
          if (ribCount < RIB_N) ribCount++;
        } else if (ribCount > 0 && stepDt > 0) {
          ribCount = Math.max(0, ribCount - 1);
        }

        if (ribCount > 2) {
          const start = (ribHead - ribCount + RIB_N) % RIB_N;
          const rBase = isFire ? 1.0 : 0.48;
          const gBase = isFire ? 0.44 : 0.88;
          const bBase = isFire ? 0.08 : 1.0;
          const spdGlow = clamp((ballSpd - 6.5) / 11, 0.25, 1.0) * (isFire ? 1.25 : 0.9);
          for (let i = 0; i < ribCount; i++) {
            const idx0 = ((start + i) % RIB_N) * 3;
            const px = ribPts[idx0], py = ribPts[idx0 + 1], pz = ribPts[idx0 + 2];
            const prevIdx = i > 0 ? ((start + i - 1) % RIB_N) * 3 : idx0;
            const nextIdx = i < ribCount - 1 ? ((start + i + 1) % RIB_N) * 3 : idx0;
            let tx = ribPts[nextIdx] - ribPts[prevIdx];
            let tz = ribPts[nextIdx + 2] - ribPts[prevIdx + 2];
            const tLen = Math.hypot(tx, tz) || 1;
            tx /= tLen; tz /= tLen;
            // Perpendicular vector on XZ plane
            const nx = -tz, nz = tx;
            const tNorm = i / (ribCount - 1);
            const hw = baseHalfW * (0.12 + 0.88 * tNorm) * (isFire ? 1.35 : 1.0);
            const vi = i * 6;
            ribPos[vi]     = px + nx * hw; ribPos[vi + 1] = py; ribPos[vi + 2] = pz + nz * hw;
            ribPos[vi + 3] = px - nx * hw; ribPos[vi + 4] = py; ribPos[vi + 5] = pz - nz * hw;
            const lum = tNorm * tNorm * spdGlow;
            ribCol[vi]     = rBase * lum; ribCol[vi + 1] = gBase * lum; ribCol[vi + 2] = bBase * lum;
            ribCol[vi + 3] = rBase * lum; ribCol[vi + 4] = gBase * lum; ribCol[vi + 5] = bBase * lum;
          }
          ribGeo.setDrawRange(0, (ribCount - 1) * 6);
          ribGeo.attributes.position.needsUpdate = true;
          ribGeo.attributes.color.needsUpdate = true;
          ribMesh.visible = true;
        } else {
          ribMesh.visible = false;
        }
      }

      // 5. Dynamic Ground Halo under Fast / Fire Ball
      const wantHalo = active && !qualityLow && (isFire || ballSpd > 11.5);
      groundHalo.visible = wantHalo;
      if (wantHalo) {
        const hAtt = Math.max(0, 1 - Math.max(0, by - (brw || 0.25)) * 0.42);
        groundHalo.position.set(bx, 0.032, bz);
        groundHalo.scale.setScalar((isFire ? 1.35 : 0.95) * (0.7 + hAtt * 0.35));
        groundHaloMat.color.setHex(isFire ? 0xff7b29 : 0x7dd3fc);
        groundHaloMat.opacity = hAtt * (isFire ? 0.56 : clamp((ballSpd - 11.5) / 14, 0.12, 0.38));
      }
    }

    function clear() {
      for (let i = 0; i < SHOCK_N; i++) { shockWaves[i].t = 0; shockWaves[i].mesh.visible = false; }
      for (let i = 0; i < CLOD_N; i++) clods[i].t = 0;
      clodIM.count = 0; clodIM.visible = false;
      for (let i = 0; i < RING_N; i++) { speedRings[i].t = 0; speedRings[i].mesh.visible = false; }
      ribCount = 0; ribHead = 0; ribMesh.visible = false;
      groundHalo.visible = false;
      pyroJets.length = 0;
      spLife.fill(0); for (let i = 0; i < SPRAY_N; i++) spPos[i * 3 + 1] = -100; spGeo.attributes.position.needsUpdate = true; spActive = false;
      adLife.fill(0); for (let i = 0; i < ADD_N; i++) adPos[i * 3 + 1] = -100; adGeo.attributes.position.needsUpdate = true; adActive = false;
    }

    return { spawnShockwave, spawnClods, spawnSpeedRing, spawnSpray, spawnChalkDust, spawnPostSparks, spawnNetPuff, spawnPyroJet, update, clear };
  }

  window.CowballGfxV68 = {
    samplePuddle,
    getActorMaps,
    buildMatchBall32Panel,
    createPitchWearSystem,
    createGrass3DField,
    createSnowDrifts,
    createAtmosphereEffects,
    createRoofPennants,
    createMatchVfxSystem
  };
})();

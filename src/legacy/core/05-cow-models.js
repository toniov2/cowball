// ================== Коровы-игроки (у каждой команды своя «фишка») ==================
const matCow = typeof attachSurfaceLightShaderV109 === 'function'
  ? attachSurfaceLightShaderV109(new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }), { rimScale: 0.36 })
  : new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });
const _cowEarMatV109 = typeof attachSurfaceLightShaderV109 === 'function'
  ? attachSurfaceLightShaderV109(new THREE.MeshPhongMaterial({ color: 0xffffff, vertexColors: true, specular: 0x0b090a, shininess: 2 }), { rimScale: 0.42, sssKind: 'ear' })
  : matCow;
const matGlass = new THREE.MeshLambertMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.28 });
const cowCache = {};
// v24: rounded-edge box used by cow models and spectators. Faces stay stylized, but corners/normals are softened.
var _roundBoxCacheV24 = _roundBoxCacheV24 || Object.create(null);   // var: функция RBX вызывается раньше этой строки (зрители), const давал ошибку запуска
function RBX(w,h,d,r) {
  if (!_roundBoxCacheV24) _roundBoxCacheV24 = Object.create(null);
  r = Math.min(Number.isFinite(r) ? r : Math.min(w,h,d)*0.16, w*0.22, h*0.22, d*0.22);
  const seg = __cbIsSoftwareGl ? 2 : (Math.max(w, h, d) < 0.35 ? 2 : 3);
  const key = [w,h,d,r].map(v=>Number(v).toFixed(4)).join('|') + '|' + seg;
  if (_roundBoxCacheV24[key]) return _roundBoxCacheV24[key];
  const g = new THREE.BoxGeometry(w,h,d,seg,seg,seg), p = g.attributes.position;
  const half=[w/2,h/2,d/2], pos=p.array, normals=new Float32Array(pos.length);
  for(let i=0;i<pos.length;i+=3){
    const orig=[pos[i],pos[i+1],pos[i+2]], inner=orig.map((v,a)=>clamp(v,-half[a]+r,half[a]-r));
    let dx=orig[0]-inner[0],dy=orig[1]-inner[1],dz=orig[2]-inner[2],len=Math.hypot(dx,dy,dz);
    if(len>1e-6){pos[i]=inner[0]+dx*r/len;pos[i+1]=inner[1]+dy*r/len;pos[i+2]=inner[2]+dz*r/len;normals[i]=dx/len;normals[i+1]=dy/len;normals[i+2]=dz/len;}
    else {const ax=Math.abs(orig[0])/half[0],ay=Math.abs(orig[1])/half[1],az=Math.abs(orig[2])/half[2];if(ax>=ay&&ax>=az){normals[i]=Math.sign(orig[0]);}else if(ay>=az){normals[i+1]=Math.sign(orig[1]);}else{normals[i+2]=Math.sign(orig[2]);}}
  }
  p.needsUpdate=true;g.setAttribute('normal',new THREE.BufferAttribute(normals,3));g.computeBoundingSphere();
  return (_roundBoxCacheV24[key]=g);
}
// ================== Smooth Unified 3D Cow Geometry Builders (V90) ==================
function _avgSeamAndPoleNormalsV90(geo, rings, segs) {
  const nAttr = geo.attributes.normal;
  if (!nAttr) return;
  const n = nAttr.array, row = segs + 1;
  // Average circumferential seam normals (j=0 and j=segs) so shading wraps 360° with zero crease.
  for (let i = 0; i <= rings; i++) {
    const a = (i * row) * 3, b = (i * row + segs) * 3;
    let nx = n[a] + n[b], ny = n[a + 1] + n[b + 1], nz = n[a + 2] + n[b + 2];
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;
    n[a] = n[b] = nx; n[a + 1] = n[b + 1] = ny; n[a + 2] = n[b + 2] = nz;
  }
  // Point end-cap pole rings purely outward along -X / +X to eliminate pinch artifacts.
  for (let j = 0; j <= segs; j++) {
    const a = j * 3, b = (rings * row + j) * 3;
    n[a] = -1; n[a + 1] = 0; n[a + 2] = 0;
    n[b] = 1; n[b + 1] = 0; n[b + 2] = 0;
  }
  nAttr.needsUpdate = true;
}
function _buildSmoothLoftXGeoV90(rings, segs, x0, x1, profileFn, sqY, sqZ) {
  const row = segs + 1, vCount = (rings + 1) * row;
  const pos = new Float32Array(vCount * 3);
  const uv = new Float32Array(vCount * 2);
  const idx = [];
  const py = sqY || 1, pz = sqZ || 1;
  const sgnPow = (val, p) => (val === 0 ? 0 : (val > 0 ? Math.pow(val, p) : -Math.pow(-val, p)));
  for (let i = 0; i <= rings; i++) {
    const phi = (i / rings) * Math.PI;
    // Cosine spacing keeps smooth rounded end-cap geometry, while linear u keeps textures 100% unstretched!
    const u = (1 - Math.cos(phi)) * 0.5;
    const x = x0 + (x1 - x0) * u;
    const uLin = i === 0 ? 0 : (i === rings ? 1 : clamp((x - x0) / Math.max(1e-5, x1 - x0), 0, 1));
    const pr = profileFn(u, phi);
    const ry = pr[0], rz = pr[1], yOff = pr[2], topFlat = pr[3], botFull = pr[4];
    for (let j = 0; j <= segs; j++) {
      const v = j / segs;
      const theta = Math.PI - v * Math.PI * 2;
      const ct = py === 1 ? Math.cos(theta) : sgnPow(Math.cos(theta), py);
      const st = pz === 1 ? Math.sin(theta) : sgnPow(Math.sin(theta), pz);
      const yMul = ct >= 0 ? topFlat : botFull;
      const k = i * row + j;
      pos[k * 3] = x;
      pos[k * 3 + 1] = yOff + ct * ry * yMul;
      pos[k * 3 + 2] = st * rz;
      uv[k * 2] = uLin;
      uv[k * 2 + 1] = v;
    }
  }
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < segs; j++) {
      const a = i * row + j, b = (i + 1) * row + j, c = b + 1, d = a + 1;
      idx.push(a, b, c, a, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  const uv2 = new Float32Array(vCount * 2);
  for (let k = 0; k < vCount; k++) {
    uv2[k * 2] = uv[k * 2];
    uv2[k * 2 + 1] = clamp((pos[k * 3 + 1] + 0.46) / 0.92, 0, 1);
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('uv2', new THREE.BufferAttribute(uv2, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  _avgSeamAndPoleNormalsV90(g, rings, segs);
  g.computeBoundingSphere();
  return g;
}
function _buildSmoothTorsoGeoV90() {
  // Unified athletic slightly-squared torso with integrated shoulders, brisket/dewlap & haunches (no protruding sphere blobs!)
  return _buildSmoothLoftXGeoV90(18, 20, -1.04, 1.04, (u, phi) => {
    const cap = (phi <= 0.0001 || phi >= Math.PI - 0.0001) ? 0 : Math.pow(Math.sin(phi), 0.28);
    const barrel = Math.sin(u * Math.PI * 0.94 + 0.08);
    const withers = Math.exp(-Math.pow((u - 0.78) / 0.16, 2));
    const brisket = Math.exp(-Math.pow((u - 0.85) / 0.13, 2));
    const haunch = Math.exp(-Math.pow((u - 0.20) / 0.17, 2));
    const waist = Math.exp(-Math.pow((u - 0.48) / 0.19, 2));
    const ry = cap * (0.422 + 0.052 * barrel + 0.068 * withers + 0.036 * brisket + 0.034 * haunch - 0.014 * waist);
    const rz = cap * (0.448 + 0.044 * barrel + 0.072 * withers + 0.056 * haunch - 0.014 * waist);
    const yOff = 0.014 * Math.sin(u * Math.PI - 0.18) + 0.044 * withers - 0.022 * brisket + 0.014 * haunch;
    return [ry, rz, yOff, 0.86, 1.04];
  }, 0.56, 0.54);
}
function _buildSmoothHeadGeoV90() {
  // Sculpted beveled slightly-squared bovine head + broad expressive muzzle with defined forehead/brow ridge
  return _buildSmoothLoftXGeoV90(16, 20, -0.35, 0.63, (u, phi) => {
    const cap = (phi <= 0.0001 || phi >= Math.PI - 0.0001) ? 0 : Math.pow(Math.sin(phi), 0.28);
    const skullW = Math.exp(-Math.pow((u - 0.26) / 0.27, 2));
    const cheekW = Math.exp(-Math.pow((u - 0.42) / 0.18, 2));
    const muzzleW = Math.exp(-Math.pow((u - 0.86) / 0.21, 2));
    const bridgeDip = Math.exp(-Math.pow((u - 0.61) / 0.13, 2));
    const ry = cap * (0.18 + 0.135 * skullW + 0.062 * muzzleW - 0.022 * bridgeDip);
    const rz = cap * (0.188 + 0.120 * skullW + 0.032 * cheekW + 0.095 * muzzleW - 0.016 * bridgeDip);
    const smoothStep = u * u * (3 - 2 * u);
    const yOff = 0.054 * (1 - smoothStep) - 0.092 * smoothStep + 0.022 * skullW;
    return [ry, rz, yOff, 0.88, 1.02];
  }, 0.52, 0.52);
}
function _buildForelockGeoV102() {
  // Single smooth swept forelock tuft replacing 4 intersecting hair spheres
  return _buildSmoothLoftXGeoV90(10, 12, -0.22, 0.25, (u, phi) => {
    const cap = (phi <= 0.0001 || phi >= Math.PI - 0.0001) ? 0 : Math.pow(Math.sin(phi), 0.38);
    const crest = Math.sin(u * Math.PI * 0.88 + 0.15);
    const ry = cap * (0.048 + 0.032 * crest * (1 - u * 0.35));
    const rz = cap * (0.165 + 0.048 * Math.sin(u * Math.PI) - 0.075 * u * u);
    const yOff = 0.025 * Math.sin(u * Math.PI) - 0.032 * u * u;
    return [ry, rz, yOff, 0.92, 0.72];
  }, 0.72, 0.68);
}
function _buildTailTuftGeoV102() {
  // Single smooth sculpted teardrop tuft via LatheGeometry (zero sphere seams!)
  const pts = [
    new THREE.Vector2(0.001, -0.24),
    new THREE.Vector2(0.028, -0.21),
    new THREE.Vector2(0.068, -0.14),
    new THREE.Vector2(0.088, -0.05),
    new THREE.Vector2(0.076, 0.04),
    new THREE.Vector2(0.046, 0.11),
    new THREE.Vector2(0.026, 0.15),
    new THREE.Vector2(0.001, 0.16)
  ];
  const g = new THREE.LatheGeometry(pts, 10);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}
function _buildSmoothNeckGeoV90() {
  // Anchored deeply into both torso chest (0.58) and skull base (1.16) so no gap ever appears during breathing or head turn
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.58, 1.03, 0),
    new THREE.Vector3(0.79, 1.16, 0),
    new THREE.Vector3(0.98, 1.30, 0),
    new THREE.Vector3(1.16, 1.41, 0)
  ]);
  const tub = 6, rad = 10, row = rad + 1;
  const frames = curve.computeFrenetFrames(tub, false);
  const pos = new Float32Array((tub + 1) * row * 3);
  const idx = [];
  const pt = new THREE.Vector3(), nrm = new THREE.Vector3(), bin = new THREE.Vector3();
  const sgnPow = (val, p) => (val === 0 ? 0 : (val > 0 ? Math.pow(val, p) : -Math.pow(-val, p)));
  for (let i = 0; i <= tub; i++) {
    const t = i / tub;
    curve.getPointAt(t, pt);
    nrm.copy(frames.normals[i]);
    bin.copy(frames.binormals[i]);
    const ry = 0.34 * (1 - t) + 0.23 * t + Math.sin(t * Math.PI) * 0.025;
    const rz = 0.33 * (1 - t) + 0.22 * t;
    for (let j = 0; j <= rad; j++) {
      const a = (j / rad) * Math.PI * 2;
      const ca = sgnPow(Math.cos(a), 0.64), sa = sgnPow(Math.sin(a), 0.64);
      const k = i * row + j;
      pos[k * 3] = pt.x + nrm.x * ca * ry + bin.x * sa * rz;
      pos[k * 3 + 1] = pt.y + nrm.y * ca * ry + bin.y * sa * rz;
      pos[k * 3 + 2] = pt.z + nrm.z * ca * ry + bin.z * sa * rz;
    }
  }
  for (let i = 0; i < tub; i++) {
    for (let j = 0; j < rad; j++) {
      const a = i * row + j, b = (i + 1) * row + j, c = b + 1, d = a + 1;
      idx.push(a, c, b, a, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}
function _buildTaperedTubeGeoV90(pts, tub, rad, rFn, colFn) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])));
  const frames = curve.computeFrenetFrames(tub, false);
  const row = rad + 1, vCount = (tub + 1) * row;
  const pos = new Float32Array(vCount * 3);
  const col = new Float32Array(vCount * 3);
  const idx = [];
  const pt = new THREE.Vector3(), tmpC = new THREE.Color();
  for (let i = 0; i <= tub; i++) {
    const t = i / tub;
    curve.getPointAt(t, pt);
    const r = Math.max(0.001, rFn(t));
    tmpC.setHex(colFn(t));
    const nrm = frames.normals[i], bin = frames.binormals[i];
    for (let j = 0; j <= rad; j++) {
      const a = (j / rad) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const k = i * row + j;
      pos[k * 3] = pt.x + (nrm.x * ca + bin.x * sa) * r;
      pos[k * 3 + 1] = pt.y + (nrm.y * ca + bin.y * sa) * r;
      pos[k * 3 + 2] = pt.z + (nrm.z * ca + bin.z * sa) * r;
      col[k * 3] = tmpC.r; col[k * 3 + 1] = tmpC.g; col[k * 3 + 2] = tmpC.b;
    }
  }
  for (let i = 0; i < tub; i++) {
    for (let j = 0; j < rad; j++) {
      const a = i * row + j, b = (i + 1) * row + j, c = b + 1, d = a + 1;
      idx.push(a, c, b, a, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}
function _buildLeafEarGeoV90(rx, ry, rz) {
  const g = new THREE.SphereGeometry(1, 6, 4);
  const p = g.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i], y = p[i + 1], z = p[i + 2];
    const tipTaper = 0.66 + 0.34 * (1 - Math.abs(z) * 0.62);
    const cup = -0.18 * (1 - y * y) * Math.max(0, 1 - Math.abs(z));
    p[i] = (x * rx * tipTaper) + cup * rx;
    p[i + 1] = y * ry * tipTaper;
    p[i + 2] = z * rz;
  }
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

const cowTorsoMatCacheV54 = new Map();
function getCowTorsoMaterialsV54(opts) {
  const fur = opts.fur, dark = opts.dark, c1 = opts.c1, c2 = opts.c2, pat = opts.pat | 0, feat = opts.feat || '', gk = opts.gk ? 1 : 0;
  const num = String(opts.num || 10), pname = String(opts.pname || '').replace(/[^A-Za-z\u00C0-\u024FА-Яа-яЁё0-9 .'-]/g, '').slice(0, 11).toUpperCase();
  const cap = opts.isCaptain ? 1 : 0, scarfOn = opts.scarfOn ? 1 : 0, scarf = opts.scarf || '';
  const key = 'u116|' + [fur, dark, c1, c2, pat, feat, gk, num, pname, cap, scarfOn, scarf].join('|');
  const hit = cowTorsoMatCacheV54.get(key);
  if (hit) return hit;

  const furCol = hex(fur), darkCol = hex(dark), kitCol = hex(c1), secCol = hex(c2);
  const aniso = getOptimalAnisotropyV88(4);
  // 512x512 crisp torso canvas with exact circumference/length aspect compensation (2.86 / 2.08 ≈ 1.374)
  const w = 512, h = 512, aspU = 1.374;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');

  // Seamless matte fur base with subtle organic coat grain (faded clean of UV poles so ZERO starburst wrinkles!)
  ctx.fillStyle = furCol;
  ctx.fillRect(0, 0, w, h);

  // Soft organic Holstein / breed spots on rump, chest, and flanks (aspect-compensated to stay truly round!)
  const seed = (teamIdHash(opts.teamId || '') % 7) * 0.06;
  const spots = [
    [0.095 + seed * 0.25, 0.34, 0.056, 0.078],
    [0.135 + seed * 0.20, 0.68, 0.050, 0.070],
    [0.905 - seed * 0.22, 0.38, 0.052, 0.072],
    [0.865 - seed * 0.25, 0.66, 0.048, 0.066],
    [0.125, 0.50, 0.040, 0.056],
    [0.915, 0.52, 0.036, 0.050]
  ];
  spots.forEach((sp, si) => {
    ctx.save();
    ctx.translate(sp[0] * w, sp[1] * h);
    ctx.scale(aspU, 1);
    ctx.rotate(si % 2 ? 0.35 : -0.35);
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = darkCol;
    ctx.beginPath(); ctx.ellipse(0, 0, sp[2] * w * 1.18 / aspU, sp[3] * h * 1.18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.96;
    ctx.beginPath(); ctx.ellipse(0, 0, sp[2] * w / aspU, sp[3] * h, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });

  // Short directional dairy-coat fur texture & matte micro-stipple ONLY across safe mid-UV bands (u=0.07..0.93)
  let _fSeed = (teamIdHash(opts.teamId || '') * 7919 + 1337) >>> 0;
  const fRnd = () => { _fSeed = (_fSeed * 1664525 + 1013904223) >>> 0; return _fSeed / 4294967296; };
  for (let i = 0; i < 520; i++) {
    const uBand = fRnd() < 0.5 ? (0.07 + fRnd() * 0.12) : (0.81 + fRnd() * 0.12);
    const fx = uBand * w, fy = fRnd() * h;
    const edgeFade = Math.min(1, Math.min(uBand - 0.06, 0.94 - uBand) / 0.05);
    const len = (5 + fRnd() * 8) * edgeFade;
    const darkHair = fRnd() < 0.54;
    ctx.strokeStyle = darkHair ? 'rgba(52,42,34,' + (0.125 * edgeFade).toFixed(3) + ')' : 'rgba(255,248,236,' + (0.175 * edgeFade).toFixed(3) + ')';
    ctx.lineWidth = 1.2 + fRnd() * 1.0;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx - len, fy + (fRnd() - 0.5) * 3.4);
    ctx.stroke();
  }
  // Soft coat tonal mottling patches on chest/rump shoulders for natural suede depth (no glossy capsule look)
  for (let i = 0; i < 68; i++) {
    const uBand = fRnd() < 0.5 ? (0.08 + fRnd() * 0.11) : (0.81 + fRnd() * 0.11);
    ctx.fillStyle = fRnd() < 0.5 ? 'rgba(58,46,36,0.048)' : 'rgba(255,246,232,0.055)';
    ctx.beginPath();
    ctx.ellipse(uBand * w, fRnd() * h, 7 + fRnd() * 10, 9 + fRnd() * 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Seamless wrap-around jersey (u: 0.18..0.82, wraps 360° smoothly over integrated shoulders & hips)
  const x0 = w * 0.18, x1 = w * 0.82, bw = x1 - x0;
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, 0, bw, h); ctx.clip();
  ctx.fillStyle = kitCol;
  ctx.fillRect(x0, 0, bw, h);

  if (!gk) {
    ctx.fillStyle = secCol;
    if (pat === 1) { // crisp hoop rings around torso
      ctx.fillRect(x0 + bw * 0.21, 0, bw * 0.14, h);
      ctx.fillRect(x0 + bw * 0.63, 0, bw * 0.14, h);
    } else if (pat === 2) { // longitudinal athletic stripes along spine & flanks
      for (let k = 0; k < 4; k++) ctx.fillRect(x0, h * (0.08 + k * 0.24), bw, h * 0.092);
    } else if (pat === 3) { // split halves
      ctx.fillRect(x0, h * 0.5, bw, h * 0.5);
    } else if (pat === 4) { // diagonal sash wrapping spine
      ctx.beginPath();
      ctx.moveTo(x0, h * 0.18); ctx.lineTo(x1, h * 0.64);
      ctx.lineTo(x1, h * 0.84); ctx.lineTo(x0, h * 0.38);
      ctx.closePath(); ctx.fill();
    } else if (pat === 5) { // opposite split flank
      ctx.fillRect(x0, 0, bw, h * 0.5);
    }
    if (feat === 'ladybug') {
      ctx.fillStyle = '#14161d';
      [[0.26, 0.30], [0.44, 0.70], [0.68, 0.30], [0.74, 0.68]].forEach(pt => {
        ctx.save(); ctx.translate(x0 + bw * pt[0], h * pt[1]); ctx.scale(aspU, 1);
        ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      });
    } else if (feat === 'scarab') {
      ctx.save(); ctx.translate(x0 + bw * 0.5, h * 0.5); ctx.scale(aspU, 1);
      ctx.fillStyle = secCol; ctx.beginPath(); ctx.ellipse(0, 0, 40, 46, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    } else if (feat === 'phone') {
      ctx.fillStyle = '#0d1322';
      const pw = bw * 0.34, ph = h * 0.28;
      ctx.fillRect(x0 + (bw - pw) / 2, h * 0.5 - ph / 2, pw, ph);
      ctx.strokeStyle = secCol; ctx.lineWidth = 4;
      ctx.strokeRect(x0 + (bw - pw) / 2, h * 0.5 - ph / 2, pw, ph);
    }
  }

  // Tactile breathable diamond-mesh jersey knit & woven crosshatch fabric grain (eliminates smooth plastic look!)
  ctx.fillStyle = 'rgba(0,0,0,0.075)';
  for (let gx = x0; gx < x1; gx += 6) {
    for (let gy = ((gx / 6) & 1) * 3; gy < h; gy += 6) ctx.fillRect(gx, gy, 2, 2);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.056)';
  for (let gx = x0 + 3; gx < x1; gx += 6) {
    for (let gy = (((gx - 3) / 6) & 1) * 3; gy < h; gy += 6) ctx.fillRect(gx, gy, 2, 1.5);
  }
  // Subtle organic woven linen variation across jersey panels
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = fRnd() < 0.5 ? 'rgba(0,0,0,0.025)' : 'rgba(255,255,255,0.028)';
    ctx.fillRect(x0 + fRnd() * bw, fRnd() * h, 14 + fRnd() * 24, 6 + fRnd() * 14);
  }

  // Soft natural athletic contour shading (matte cloth depth without plastic specular bands)
  const gFab = ctx.createLinearGradient(0, 0, 0, h);
  gFab.addColorStop(0.0, 'rgba(0,0,0,0.14)');
  gFab.addColorStop(0.24, 'rgba(0,0,0,0.03)');
  gFab.addColorStop(0.50, 'rgba(255,255,255,0.05)');
  gFab.addColorStop(0.76, 'rgba(0,0,0,0.03)');
  gFab.addColorStop(1.0, 'rgba(0,0,0,0.14)');
  ctx.fillStyle = gFab;
  ctx.fillRect(x0, 0, bw, h);

  // Double-layered stitched V-trim collar, twin athletic shoulder stripes & rear hem piping
  ctx.fillStyle = secCol;
  ctx.fillRect(x1 - bw * 0.068, 0, bw * 0.068, h);
  ctx.fillRect(x0, 0, bw * 0.044, h);
  ctx.beginPath();
  ctx.moveTo(x1 - bw * 0.068, h * 0.42);
  ctx.lineTo(x1 - bw * 0.128, h * 0.50);
  ctx.lineTo(x1 - bw * 0.068, h * 0.58);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.78;
  [h * 0.16, h * 0.84].forEach(sy => {
    ctx.fillRect(x0 + bw * 0.56, sy - 12, bw * 0.30, 8);
    ctx.fillRect(x0 + bw * 0.56, sy + 4, bw * 0.30, 8);
  });
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,255,255,0.40)';
  ctx.fillRect(x1 - bw * 0.076, 0, 3, h);
  ctx.fillRect(x0 + bw * 0.046, 0, 2.5, h);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(x0, h * 0.20, bw, 3);
  ctx.fillRect(x0, h * 0.80, bw, 3);

  // Side crest badges (aspect-compensated so shields & inner emblems are perfectly proportioned!)
  const drawCrestBadge = (cx, cy, sz) => {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(aspU, 1.0);
    ctx.beginPath();
    ctx.moveTo(0, -sz * 0.55); ctx.lineTo(sz * 0.46, -sz * 0.36); ctx.lineTo(sz * 0.40, sz * 0.18);
    ctx.lineTo(0, sz * 0.56); ctx.lineTo(-sz * 0.40, sz * 0.18); ctx.lineTo(-sz * 0.46, -sz * 0.36);
    ctx.closePath();
    ctx.fillStyle = secCol; ctx.fill();
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3.0; ctx.stroke();
    ctx.fillStyle = kitCol;
    ctx.beginPath(); ctx.arc(0, 0, sz * 0.20, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };
  drawCrestBadge(x0 + bw * 0.75, h * 0.28, 28);
  drawCrestBadge(x0 + bw * 0.75, h * 0.72, 28);

  // Captain armband on both shoulders (undistorted square proportion)
  if (cap) {
    [h * 0.26, h * 0.74].forEach(cy => {
      ctx.save(); ctx.translate(x0 + bw * 0.55, cy); ctx.scale(aspU, 1);
      ctx.fillStyle = '#141824'; ctx.fillRect(-16, -20, 32, 40);
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(-13, -17, 26, 34);
      ctx.fillStyle = '#161b26'; ctx.font = '900 22px Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('C', 0, 2);
      ctx.restore();
    });
  }

  // Dorsal spine jersey number + surname (scaled along text-Y by aspU = 1.374 so glyphs are crisp & 0% stretched!)
  ctx.save();
  ctx.translate(x0 + bw * 0.50, h * 0.5);
  ctx.rotate(Math.PI / 2);
  ctx.scale(1, aspU);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (pname) {
    ctx.font = '800 23px Arial, sans-serif';
    ctx.lineWidth = 6.2; ctx.strokeStyle = 'rgba(0,0,0,.92)'; ctx.fillStyle = '#ffffff';
    ctx.strokeText(pname, 0, -48, 185); ctx.fillText(pname, 0, -48, 185);
  }
  ctx.font = '900 84px Arial, sans-serif';
  ctx.lineWidth = 11.5; ctx.strokeStyle = 'rgba(0,0,0,.92)'; ctx.fillStyle = '#ffffff';
  ctx.strokeText(num, 0, 4); ctx.fillText(num, 0, 4);
  ctx.restore();
  ctx.restore();

  if (scarfOn && scarf) {
    ctx.fillStyle = scarf;
    ctx.fillRect(w * 0.78, 0, w * 0.08, h);
  }

  const tx = new THREE.CanvasTexture(cv);
  tx.encoding = THREE.sRGBEncoding;
  tx.anisotropy = aniso;
  tx.needsUpdate = true;
  // Skip coarse normal/roughness maps on the polar-lofted torso to prevent starburst chest wrinkles & aged grey blotches;
  // use true velvety matte shading with rich baked fur & knit grain so cows never read as glossy plastic capsules!
  const mat = new THREE.MeshPhongMaterial({ color: 0xffffff, map: tx, specular: 0x07080b, shininess: 2 });
  if (typeof attachSurfaceLightShaderV109 === 'function') {
    attachSurfaceLightShaderV109(mat, { rimScale: 0.34 });
  }
  if (typeof registerAoMapTargetV108 === 'function' && typeof getVerticalAoTexV108 === 'function') {
    registerAoMapTargetV108(mat, getVerticalAoTexV108(216), 0.22);
  }

  if (cowTorsoMatCacheV54.size >= 96) {
    const firstKey = cowTorsoMatCacheV54.keys().next().value;
    const oldVal = cowTorsoMatCacheV54.get(firstKey);
    [].concat(oldVal).forEach(m => {
      if (typeof unregisterNormalMapTargetV106 === 'function') unregisterNormalMapTargetV106(m);
      if (typeof unregisterRoughnessMapTargetV107 === 'function') unregisterRoughnessMapTargetV107(m);
      if (typeof unregisterAoMapTargetV108 === 'function') unregisterAoMapTargetV108(m);
      if (m && m.map) m.map.dispose();
      if (m && m.dispose) m.dispose();
    });
    cowTorsoMatCacheV54.delete(firstKey);
  }
  cowTorsoMatCacheV54.set(key, mat);
  return mat;
}
function teamIdHash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
const cowHeadHoofMatCacheV55 = new Map();
function getCowHeadMaterialsV55(teamId, fur, dark) {
  const key = 'head115|' + teamIdHash(String(teamId || '')) + '|' + fur + '|' + dark;
  const hit = cowHeadHoofMatCacheV55.get(key);
  if (hit) return hit;
  const furCol = hex(fur), darkCol = hex(dark), aniso = getOptimalAnisotropyV88(4);
  // 512x512 crisp head canvas with exact circumference/length aspect compensation (1.92 / 0.98 ≈ 1.95)
  const w = 512, h = 512, aspU = 1.95;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = furCol;
  ctx.fillRect(0, 0, w, h);

  const seed = teamIdHash(String(teamId || '')) % 5;
  // Soft organic crown & cheek spots (aspect-compensated so zero stretching!)
  const spots = [
    [0.24 + seed * 0.02, 0.28, 0.085, 0.12, 0.3],
    [0.34 - seed * 0.015, 0.72, 0.080, 0.11, -0.3],
    [0.14, 0.50, 0.068, 0.10, 0.15]
  ];
  spots.forEach(sp => {
    ctx.save(); ctx.translate(sp[0] * w, sp[1] * h); ctx.scale(aspU, 1); ctx.rotate(sp[4]);
    ctx.globalAlpha = 0.22; ctx.fillStyle = darkCol;
    ctx.beginPath(); ctx.ellipse(0, 0, sp[2] * w * 1.15 / aspU, sp[3] * h * 1.15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.ellipse(0, 0, sp[2] * w / aspU, sp[3] * h, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });

  // Soft cream forehead blaze along nasal bridge (spine v = 0.50)
  ctx.save();
  ctx.translate(w * 0.50, h * 0.50); ctx.scale(aspU, 1);
  const blz = ctx.createRadialGradient(0, 0, 8, 0, 0, 86);
  blz.addColorStop(0, 'rgba(255,252,245,0.52)');
  blz.addColorStop(1, 'rgba(255,252,245,0)');
  ctx.fillStyle = blz;
  ctx.fillRect(-90, -90, 180, 180);
  ctx.restore();

  // Rosy cheek blush tucked cleanly below eye line (round in 3D!)
  [h * 0.24, h * 0.76].forEach(cy => {
    ctx.save(); ctx.translate(w * 0.56, cy); ctx.scale(aspU, 1);
    const ch = ctx.createRadialGradient(0, 0, 4, 0, 0, 38);
    ch.addColorStop(0, 'rgba(255,152,178,0.36)');
    ch.addColorStop(1, 'rgba(255,152,178,0)');
    ctx.fillStyle = ch;
    ctx.fillRect(-42, -42, 84, 84);
    ctx.restore();
  });

  // Smooth damp pink bovine muzzle (u: 0.72..1.0) with feathered fur blend
  const mz = ctx.createLinearGradient(w * 0.64, 0, w * 0.76, 0);
  mz.addColorStop(0, 'rgba(243,165,184,0)');
  mz.addColorStop(1, '#f3a3b7');
  ctx.fillStyle = mz;
  ctx.fillRect(w * 0.64, 0, w * 0.13, h);
  ctx.fillStyle = '#f3a3b7';
  ctx.fillRect(w * 0.76, 0, w * 0.24, h);
  const snShade = ctx.createLinearGradient(0, 0, 0, h);
  snShade.addColorStop(0, 'rgba(128,46,68,0.24)');
  snShade.addColorStop(0.35, 'rgba(255,255,255,0.08)');
  snShade.addColorStop(0.5, 'rgba(255,238,242,0.20)');
  snShade.addColorStop(0.65, 'rgba(255,255,255,0.08)');
  snShade.addColorStop(1, 'rgba(128,46,68,0.24)');
  ctx.fillStyle = snShade;
  ctx.fillRect(w * 0.72, 0, w * 0.28, h);

  // Rich short dairy-cow fur strokes & fine suede coat grain across cheeks, brow, and forehead (faded clear of tip poles)
  let _hSeed = (teamIdHash(String(teamId || '')) * 4999 + 911) >>> 0;
  const hRnd = () => { _hSeed = (_hSeed * 1664525 + 1013904223) >>> 0; return _hSeed / 4294967296; };
  for (let fi = 0; fi < 280; fi++) {
    const fx = 34 + hRnd() * 318, fy = 18 + hRnd() * 476;
    const fLen = 8 + hRnd() * 14;
    const isDarkHair = hRnd() < 0.48;
    ctx.strokeStyle = isDarkHair ? 'rgba(54,40,34,0.082)' : 'rgba(255,250,240,0.135)';
    ctx.lineWidth = 1.2 + hRnd() * 0.9;
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + fLen, fy + (hRnd() - 0.5) * 4.5); ctx.stroke();
  }
  // Subtle velvety muzzle skin stippling / natural pores so nose reads organic instead of glossy plastic
  for (let mi = 0; mi < 120; mi++) {
    const mx = w * (0.72 + hRnd() * 0.24), my = 36 + hRnd() * 440;
    ctx.fillStyle = hRnd() < 0.5 ? 'rgba(130,44,68,0.09)' : 'rgba(255,224,232,0.10)';
    ctx.fillRect(mx, my, 2.2, 2.2);
  }

  // Sculpted damp twin nostrils (aspect-corrected so naturally oval, not squashed!) + wet highlight & smile seam
  ctx.save(); ctx.translate(w * 0.80, h * 0.50); ctx.scale(aspU, 1);
  ctx.fillStyle = 'rgba(255,248,251,0.40)';
  ctx.beginPath(); ctx.ellipse(0, 0, 14, 72, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath(); ctx.ellipse(6, -24, 6, 16, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  [h * 0.39, h * 0.61].forEach(ny => {
    ctx.save(); ctx.translate(w * 0.89, ny); ctx.scale(aspU, 1); ctx.rotate(ny < h * 0.5 ? -0.32 : 0.32);
    ctx.fillStyle = 'rgba(248,196,210,0.88)';
    ctx.beginPath(); ctx.ellipse(0, 0, 14.5, 19.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a1422';
    ctx.beginPath(); ctx.ellipse(1.5, 0, 9.5, 12.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14050a';
    ctx.beginPath(); ctx.ellipse(2.8, 0, 5.4, 7.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
  ctx.save(); ctx.translate(w * 0.94, h * 0.50); ctx.scale(aspU, 1);
  ctx.strokeStyle = 'rgba(84,24,42,0.38)'; ctx.lineWidth = 3.8;
  ctx.beginPath(); ctx.arc(0, 0, 44, Math.PI * 0.66, Math.PI * 1.34); ctx.stroke();
  ctx.restore();

  const tx = new THREE.CanvasTexture(cv);
  tx.encoding = THREE.sRGBEncoding; tx.anisotropy = aniso; tx.needsUpdate = true;
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, map: tx });
  if (typeof attachSurfaceLightShaderV109 === 'function') attachSurfaceLightShaderV109(mat, { rimScale: 0.32 });

  if (cowHeadHoofMatCacheV55.size >= 64) {
    const firstKey = cowHeadHoofMatCacheV55.keys().next().value;
    const oldVal = cowHeadHoofMatCacheV55.get(firstKey);
    [].concat(oldVal).forEach(m => { if (m && m.map) m.map.dispose(); if (m && m.dispose) m.dispose(); });
    cowHeadHoofMatCacheV55.delete(firstKey);
  }
  cowHeadHoofMatCacheV55.set(key, mat);
  return mat;
}
function getCowHoofMaterialV55(hoof) {
  const key = 'hoof|' + hoof;
  const hit = cowHeadHoofMatCacheV55.get(key);
  if (hit) return hit;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = hex(hoof); ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(0, 6, 64, 8);
  ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.fillRect(0, 46, 64, 18);
  const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; tx.needsUpdate = true;
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, map: tx });
  if (typeof attachSurfaceLightShaderV109 === 'function') attachSurfaceLightShaderV109(mat, { rimScale: 0.38 });
  if (cowHeadHoofMatCacheV55.size >= 64) {
    const firstKey = cowHeadHoofMatCacheV55.keys().next().value;
    const oldVal = cowHeadHoofMatCacheV55.get(firstKey);
    [].concat(oldVal).forEach(m => { if (m && m.map) m.map.dispose(); if (m && m.dispose) m.dispose(); });
    cowHeadHoofMatCacheV55.delete(firstKey);
  }
  cowHeadHoofMatCacheV55.set(key, mat);
  return mat;
}

const _sharedTorsoGeoV63 = _buildSmoothTorsoGeoV90();
const _sharedHeadBoxGeoV63 = _buildSmoothHeadGeoV90();
const _sharedNeckGeoV90 = _buildSmoothNeckGeoV90();
const _sharedForelockGeoV102 = _buildForelockGeoV102();
const _sharedTailTuftGeoV102 = _buildTailTuftGeoV102();
function cowGeos(team, kit, hat, gk) {
  const key = 'v102|' + team.id + '|' + kit + '|' + hat + '|' + (gk ? 1 : 0); if (cowCache[key]) return cowCache[key];
  const fur = team.fur !== undefined ? team.fur : CW, dark = team.dark !== undefined ? team.dark : CB, f = team.feat;
  const torsoGeo = _sharedTorsoGeoV63;
  const headBoxGeo = _sharedHeadBoxGeoV63;

  // Unified torso accessories: snug neck collar + tucked smooth udder (shoulders & brisket now sculpted directly into torsoGeo!)
  const body = [
    mp(TR(.262, .032, 7, 16), team.c2, [.72, 1.08, 0], [0, Math.PI / 2, -.54]),
    mp(SP(.185, 8, 6), CP, [-.46, .62, 0], [0, 0, 0], [1.12, .48, .84]),
    mp(CY(.020, .015, .056, 5), 0xf09eb2, [-.52, .51, -.068]),
    mp(CY(.020, .015, .056, 5), 0xf09eb2, [-.52, .51,  .068]),
    mp(CY(.020, .015, .056, 5), 0xf09eb2, [-.40, .51, -.068]),
    mp(CY(.020, .015, .056, 5), 0xf09eb2, [-.40, .51,  .068])
  ];
  if (f === 'bell') {
    body.push(
      mp(TR(.055, .018, 5, 10), 0x8a5a18, [0.95, .89, 0], [0, Math.PI / 2, 0]),
      mp(CY(.062, .132, .165, 8), 0xf2c200, [0.95, .77, 0]),
      mp(SP(.044, 6, 4), 0xd9a700, [0.95, .66, 0])
    );
  }

  // Single unified sculpted forelock tuft (no protruding spheres!) + smooth curved horns & team hats/features
  const head = [
    mp(_sharedForelockGeoV102, dark, [.04, .29, 0], [0, 0, -.16])
  ];
  const big = f === 'horns';
  [-1, 1].forEach(s => {
    if (f !== 'straw' && f !== 'helmet') {
      const p0 = [-0.04, 0.21, s * 0.205];
      const p1 = [-0.01, 0.265, s * (big ? 0.365 : 0.315)];
      const p2 = [0.095, 0.32, s * (big ? 0.445 : 0.375)];
      const p3 = [big ? 0.23 : 0.165, big ? 0.41 : 0.36, s * (big ? 0.415 : 0.345)];
      const rBase = big ? 0.072 : 0.058;
      head.push(mp(TR(rBase * 0.94, 0.016, 6, 10), dark, p0, [Math.PI * 0.42 * s, 0, 0.18]));
      const hornGeo = _buildTaperedTubeGeoV90(
        [p0, p1, p2, p3], 10, 7,
        t => rBase * Math.pow(1 - t * 0.92, 0.72),
        t => t < 0.20 ? dark : t > 0.78 ? dark : (big ? 0xf5e9c8 : CC)
      );
      head.push(mp(hornGeo, -1, [0, 0, 0]));
    }
  });
  if (f === 'shades') head.push(mp(RBX(.05, .13, .54, .02), 0x111111, [.26, .12, 0]), mp(RBX(.04, .11, .21, .015), 0x4aa8ff, [.27, .12, .145]), mp(RBX(.04, .11, .21, .015), 0x4aa8ff, [.27, .12, -.145]));
  if (f === 'ring') head.push(mp(TR(.085, .02, 6, 12), 0xf2c200, [.55, -.20, 0], [0, 1.57, 0]));
  if (f === 'rhino') head.push(mp(_buildTaperedTubeGeoV90([[.36, .08, 0], [.50, .18, 0], [.62, .32, 0]], 6, 6, t => 0.095 * (1 - t * 0.92), () => 0xefe3c8), -1, [0, 0, 0]));
  if (f === 'crown') { head.push(mp(CY(.24, .22, .09, 10), 0xf2c200, [0, .35, 0])); [-.14, 0, .14].forEach(x => head.push(mp(CN(.06, .20, 5), 0xf2c200, [x, .48, 0]))); }
  if (f === 'straw') head.push(mp(CY(.4, .4, .04, 12), 0xe6c870, [0, .33, 0]), mp(CY(.2, .24, .22, 10), 0xe6c870, [0, .45, 0]), mp(CY(.245, .245, .05, 10), team.c1, [0, .37, 0]));
  if (f === 'grass') [[0, .40, 0], [.12, .38, .08], [-.1, .38, -.08], [.05, .37, -.14]].forEach(g => head.push(mp(CN(.048, .30, 5), 0x4cc23a, g, [g[2], 0, -g[0]])));
  if (f === 'bow') head.push(mp(SP(.09, 7, 5), 0xff4d8d, [-.05, .35, .26], [0, 0, 0], [.8, .75, 1.1]), mp(SP(.09, 7, 5), 0xff4d8d, [-.05, .35, .10], [0, 0, 0], [.8, .75, 1.1]), mp(SP(.065, 6, 5), 0xff2d6d, [-.05, .35, .18]));
  if (f === 'phone') head.push(mp(RBX(.11, .09, .055, .015), 0x111111, [-.08, .14, .37]), mp(RBX(.035, .035, .18, .01), 0x111111, [0, .05, .40], [0, .5, 0]));
  if (f === 'ladybug') [-1, 1].forEach(s => head.push(mp(_buildTaperedTubeGeoV90([[.02, .28, s * .10], [.06, .42, s * .18], [.10, .52, s * .23]], 5, 5, () => 0.018, () => 0x111111), -1, [0, 0, 0]), mp(SP(.052, 6, 5), 0x111111, [.10, .52, s * .23])));
  if (hat === 1) head.push(mp(SP(.32, 10, 6), team.c1, [-.02, .30, 0], [0, 0, 0], [1.05, .52, .96]), mp(CY(.24, .26, .035, 10), team.c1, [.28, .28, 0], [0, 0, -.12], [1.0, 1, .92]));
  if (hat === 2) { head.push(mp(CN(.28, .32, 8), 0xf2c200, [0, .48, 0])); [0, 1, 2, 3, 4].forEach(i => head.push(mp(SP(.048, 5, 4), 0xff4d6d, [Math.cos(i * 1.256) * .25, .36, Math.sin(i * 1.256) * .25]))); }
  if (hat === 3) head.push(mp(CY(.19, .19, .36, 10), 0x111111, [0, .53, 0]), mp(CY(.33, .33, .035, 10), 0x111111, [0, .35, 0]), mp(CY(.196, .196, .055, 10), 0xff4d6d, [0, .40, 0]));
  if (hat === 4) head.push(mp(CN(.19, .54, 8), 0xff7ac8, [0, .59, 0]), mp(SP(.058, 6, 5), 0xffd23f, [0, .88, 0]));

  const hoof = gk ? kit : (f === 'bow' ? 0xff7ac8 : dark === 0x14151a ? 0x111111 : CB);
  const kc = new THREE.Color(kit), shorts = (kc.r * 0.3 + kc.g * 0.59 + kc.b * 0.11) > 0.55 ? 0x20252f : 0xf4f6fa;

  // Unified 2-segment athletic leg: flush hip & knee sockets (no bulging round spheres!) + integrated cleat boot
  const legUpper = mergeParts([
    mp(CY(.156, .156, .06, 10), shorts, [0, .01, 0]),
    mp(CY(.156, .114, .22, 10), shorts, [0, -.10, 0]),
    mp(CY(.118, .112, .034, 10), team.c2, [0, -.198, 0]),
    mp(CY(.106, .092, .145, 10), fur, [0, -.272, 0])
  ]);
  const legLower = mergeParts([
    mp(CY(.092, .092, .042, 10), fur, [0, .002, 0]),
    mp(CY(.096, .092, .032, 10), team.c2, [0, -.036, 0]),
    mp(CY(.094, .090, .052, 10), 0xf8fafc, [0, -.068, 0]),
    mp(CY(.090, .084, .034, 10), team.c2, [0, -.104, 0]),
    mp(CY(.086, .072, .165, 10), kit, [0, -.185, 0]),
    mp(CY(.074, .070, .048, 10), 0xf8fafc, [0, -.265, 0]),
    // Rounded athletic football boot/cleat with contrasting toe-cap & studs (sole flush at y = -0.360)
    mp(CY(.084, .100, .064, 10), hoof, [0.008, -.306, 0]),
    mp(RBX(0.22, 0.054, 0.148, 0.024), hoof, [0.052, -.322, 0]),
    mp(RBX(0.068, 0.036, 0.132, 0.015), team.c2, [0.132, -.320, 0]),
    mp(RBX(0.08, 0.050, 0.132, 0.018), team.c2, [-0.032, -.316, 0]),
    mp(RBX(0.23, 0.016, 0.152, 0.007), 0xd8e0ec, [0.050, -.344, 0]),
    mp(CY(.016, .013, .014, 5), 0x1b2029, [0.125, -.353,  0.044]),
    mp(CY(.016, .013, .014, 5), 0x1b2029, [0.125, -.353, -0.044]),
    mp(CY(.016, .013, .014, 5), 0x1b2029, [-0.025, -.353,  0.044]),
    mp(CY(.016, .013, .014, 5), 0x1b2029, [-0.025, -.353, -0.044])
  ]);

  // Smooth curved tapered tail + single sculpted teardrop LatheGeometry tuft (zero intersecting spheres!)
  const tailUpper = _buildTaperedTubeGeoV90(
    [[0, 0, 0], [-.06, -.16, 0], [-.10, -.36, 0]], 6, 6,
    t => 0.044 * (1 - t * 0.34),
    () => fur
  );
  const tailLower = mergeParts([
    mp(_buildTaperedTubeGeoV90([[0, 0, 0], [-.02, -.14, 0], [-.02, -.28, 0]], 5, 6, t => 0.029 * (1 - t * 0.38), () => fur), -1, [0, 0, 0]),
    mp(_sharedTailTuftGeoV102, dark, [-.02, -.36, 0], [0, 0, -.06], [1.0, 1.05, 0.96])
  ]);
  return (cowCache[key] = { torsoGeo, headBoxGeo, hoofCol: hoof, body: mergeParts(body), head: mergeParts(head), legUpper, legLower, leg: legUpper, tailUpper, tailLower, tail: tailUpper });
}
function colorDist(a, b) { const A = new THREE.Color(a), B = new THREE.Color(b); return Math.hypot(A.r - B.r, A.g - B.g, A.b - B.b) * 255; }
// Если цвета формы похожи, второй команде выдаётся запасной комплект (гостевая форма) — команды всегда различимы.
function kitFor(team, other) {
  if (colorDist(team.c1, other.c1) >= 110) return team;
  let best = null, bd = 110;
  [team.c2, 0xffffff, 0x1a1a1f, 0xffd23f, 0x2f6bff].forEach(c => { const d = colorDist(c, other.c1); if (d > bd) { bd = d; best = c; } });
  return best === null ? team : Object.assign({}, team, { id: team.id + '~k', c1: best, c2: team.c1 });
}
const _cowSharedGeoV57 = {
  helmetGlass: null, helmetCollar: null, helmetCollarMat: null,
  armSleeve: null, armGlove: null, armPalm: null, armThumb: null, armCuff: null, armGloveMat: null, armPalmMat: null, sleeveMats: Object.create(null),
  armMergedGeos: Object.create(null),
  eyeScleraGeo: null, eyeIrisGeo: null, eyePupilGeo: null, eyeGlintGeo: null, eyelidGeo: null,
  eyeIrisMerged: Object.create(null), eyeGlossMat: null,
  jawLipGeo: null, jawMouthGeo: null, jawMergedGeo: null,
  earGeo: null, earInnerGeo: null, earTagGeo: null, earMergedGeos: Object.create(null),
  eyeWhiteMat: null, eyeIrisMat: null, eyePupilMat: null, lipMat: null, mouthMat: null, earTagMat: null, faceCoatMats: Object.create(null)
};
function _getFaceCoatMatV67(colHex) {
  const k = Number(colHex) || 0;
  if (_cowSharedGeoV57.faceCoatMats[k]) return _cowSharedGeoV57.faceCoatMats[k];
  const m = new THREE.MeshLambertMaterial({ color: k });
  if (typeof attachSurfaceLightShaderV109 === 'function') attachSurfaceLightShaderV109(m, { rimScale: 0.92 });
  return (_cowSharedGeoV57.faceCoatMats[k] = m);
}
function _getCowEarGeoV83(coatHex, side) {
  const k = `v90|${Number(coatHex) || 0}|${side}`;
  if (_cowSharedGeoV57.earMergedGeos[k]) return _cowSharedGeoV57.earMergedGeos[k];
  return (_cowSharedGeoV57.earMergedGeos[k] = mergeParts([
    mp(_cowSharedGeoV57.earGeo, coatHex, [0, 0, side * 0.14], [side * 0.24, -side * 0.12, 0]),
    mp(_cowSharedGeoV57.earInnerGeo, 0xee96aa, [0.026, -0.008, side * 0.14], [side * 0.24, -side * 0.12, 0]),
    mp(_cowSharedGeoV57.earTagGeo, 0xffd23f, [0.01, -0.095, side * 0.24])
  ]));
}
function _getCowArmGeoV83(kit, c2, side) {
  const k = `v90|${Number(kit) || 0}|${Number(c2) || 0}|${side}`;
  if (_cowSharedGeoV57.armMergedGeos[k]) return _cowSharedGeoV57.armMergedGeos[k];
  return (_cowSharedGeoV57.armMergedGeos[k] = mergeParts([
    mp(_cowSharedGeoV57.armSleeve, kit, [0.04, -0.08, side * 0.06], [side * -0.22, 0, 0]),
    mp(_cowSharedGeoV57.armCuff, c2, [0.12, -0.20, side * 0.10]),
    mp(_cowSharedGeoV57.armGlove, 0xf4f6fa, [0.15, -0.29, side * 0.12]),
    mp(_cowSharedGeoV57.armPalm, 0x1f2937, [0.27, -0.29, side * 0.12]),
    mp(_cowSharedGeoV57.armThumb, 0xf4f6fa, [0.21, -0.27, side * 0.02])
  ]));
}
function makeCow(team, role, hatIdx) {
  const gk = role === 'gk', kit = gk ? team.gk : team.c1, G = cowGeos(team, kit, hatIdx || 0, gk);
  const g = new THREE.Group(), fl = new THREE.Group(), body = new THREE.Group();
  fl.position.y = 1; body.position.y = -1; g.add(fl); fl.add(body);
  const fur = team.fur !== undefined ? team.fur : CW, dark = team.dark !== undefined ? team.dark : CB;
  const furFaceMat = _getFaceCoatMatV67(fur);

  const torsoMat = getCowTorsoMaterialsV54({ teamId: team.id, fur, dark, c1: kit, c2: team.c2, pat: team.pat | 0, feat: team.feat || '', gk, num: 10, pname: '', isCaptain: false });
  const torsoMesh = new THREE.Mesh(G.torsoGeo, torsoMat);
  torsoMesh.position.set(0, 1.02, 0);
  body.add(torsoMesh);

  // Seamless smooth neck bridging torso chest -> skull base (shares fur coat material so custom coats match!)
  const neckMesh = new THREE.Mesh(_sharedNeckGeoV90, furFaceMat);
  body.add(neckMesh);
  body.add(new THREE.Mesh(G.body, matCow));

  const head = new THREE.Group(); head.position.set(1.12, 1.40, 0);
  const headBoxMesh = new THREE.Mesh(G.headBoxGeo, getCowHeadMaterialsV55(team.id, fur, dark));
  head.add(headBoxMesh);
  head.add(new THREE.Mesh(G.head, matCow));

  // Sleek oval almond eyes (properly scaled via fixed mergeGeos!), curved leaf ears, and beveled lower jaw
  if (!_cowSharedGeoV57.eyeScleraMerged) {
    _cowSharedGeoV57.eyeScleraGeo = new THREE.SphereGeometry(0.068, 8, 6);
    _cowSharedGeoV57.eyeScleraMerged = mergeGeos([
      { g: _cowSharedGeoV57.eyeScleraGeo, x: 0.14, y: 0.11, z: -0.268, sx: 1.08, sy: 0.88, sz: 0.42 },
      { g: _cowSharedGeoV57.eyeScleraGeo, x: 0.14, y: 0.11, z:  0.268, sx: 1.08, sy: 0.88, sz: 0.42 }
    ]);
    _cowSharedGeoV57.eyeIrisGeo = new THREE.SphereGeometry(0.044, 6, 5);
    _cowSharedGeoV57.eyePupilGeo = new THREE.SphereGeometry(0.030, 6, 5);
    _cowSharedGeoV57.eyeGlintGeo = new THREE.SphereGeometry(0.013, 5, 4);
    _cowSharedGeoV57.eyelidGeo = new THREE.SphereGeometry(0.072, 7, 5);
    _cowSharedGeoV57.jawLipGeo = new THREE.SphereGeometry(0.165, 8, 5);
    _cowSharedGeoV57.jawMouthGeo = new THREE.SphereGeometry(0.135, 7, 5);
    _cowSharedGeoV57.earGeo = _buildLeafEarGeoV90(0.062, 0.056, 0.185);
    _cowSharedGeoV57.earInnerGeo = _buildLeafEarGeoV90(0.040, 0.038, 0.132);
    _cowSharedGeoV57.earTagGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.016, 6);
    _cowSharedGeoV57.eyeWhiteMat = MPBR(0xffffff, { roughness: 0.22, metalness: 0.02 });
    _cowSharedGeoV57.eyeGlossMat = MPBR(0xffffff, { vertexColors: true, roughness: 0.16, metalness: 0.06 });
    _cowSharedGeoV57.lipMat = MPBR(0xe68da0, { roughness: 0.62, metalness: 0.02 });
    _cowSharedGeoV57.mouthMat = MPBR(0x6b2838, { roughness: 0.72, metalness: 0.0 });
    _cowSharedGeoV57.earTagMat = MPBR(0xffd23f, { roughness: 0.38, metalness: 0.32 });
    [-1, 1].forEach(s => {
      _cowSharedGeoV57.eyeIrisMerged[s] = mergeParts([
        mp(_cowSharedGeoV57.eyeIrisGeo, 0x6b3e18, [-0.002, 0, 0], [0, 0, 0], [1.0, 1.0, 0.44]),
        mp(_cowSharedGeoV57.eyePupilGeo, 0x111218, [0, 0, s * 0.007], [0, 0, 0], [0.95, 1.05, 0.42]),
        mp(_cowSharedGeoV57.eyeGlintGeo, 0xffffff, [0.014, 0.016, s * 0.016])
      ]);
    });
    _cowSharedGeoV57.jawMergedGeo = mergeParts([
      mp(_cowSharedGeoV57.jawMouthGeo, 0x6b2838, [0.16, 0.012, 0], [0, 0, 0], [1.22, 0.28, 0.94]),
      mp(_cowSharedGeoV57.jawLipGeo, 0xe894a8, [0.17, -0.02, 0], [0, 0, 0], [1.16, 0.30, 0.96])
    ]);
  }
  if (!_cowSharedGeoV57.browGeo) _cowSharedGeoV57.browGeo = RBX(0.052, 0.030, 0.135, 0.012);
  if (!_cowSharedGeoV57.lashGeo) _cowSharedGeoV57.lashGeo = RBX(0.095, 0.016, 0.032, 0.006);
  const faceEyes = [], faceEars = [], faceBrows = [];
  const scleraMesh = new THREE.Mesh(_cowSharedGeoV57.eyeScleraMerged, _cowSharedGeoV57.eyeWhiteMat);
  head.add(scleraMesh);
  const browMat = _getFaceCoatMatV67(dark);
  const lashMat = _getFaceCoatMatV67(0x161922);
  [-1, 1].forEach(s => {
    const iris = new THREE.Mesh(_cowSharedGeoV57.eyeIrisMerged[s], _cowSharedGeoV57.eyeGlossMat);
    iris.position.set(0.155, 0.11, s * 0.284);
    head.add(iris);
    const lid = new THREE.Mesh(_cowSharedGeoV57.eyelidGeo, furFaceMat);
    lid.position.set(0.145, 0.150, s * 0.272);
    lid.scale.set(1.06, 0.14, 0.48);
    head.add(lid);
    const lash = new THREE.Mesh(_cowSharedGeoV57.lashGeo, lashMat);
    lash.position.set(0.145, 0.164, s * 0.292);
    lash.rotation.set(0, 0, -0.05);
    head.add(lash);
    const brow = new THREE.Mesh(_cowSharedGeoV57.browGeo, browMat);
    brow.position.set(0.155, 0.205, s * 0.258);
    brow.rotation.set(s * 0.06, -s * 0.38, -0.04);
    head.add(brow);
    faceBrows.push({ mesh: brow, side: s, baseY: 0.205 });
    faceEyes.push({ iris, lid, lash, side: s, baseZ: s * 0.284 });

    const earMesh = new THREE.Mesh(_getCowEarGeoV83(s > 0 ? dark : fur, s), _cowEarMatV109);
    earMesh.position.set(-0.14, 0.13, s * 0.295);
    head.add(earMesh);
    faceEars.push({ pivot: earMesh, side: s });
  });
  const jaw = new THREE.Mesh(_cowSharedGeoV57.jawMergedGeo, matCow);
  jaw.position.set(0.24, -0.20, 0);
  head.add(jaw);
  const face = { sclera: scleraMesh, eyes: faceEyes, ears: faceEars, brows: faceBrows, jaw, blinkT: 1.0 + _fxRandV72() * 4.0, blinkDur: 0, mouthAmt: 0, earFlickT: 1.5 + _fxRandV72() * 3.5, earFlickDur: 0, earFlickSide: 1, mood: 'neutral' };
  body.add(head);
  if (team.feat === 'helmet') {
    if (!_cowSharedGeoV57.helmetGlass) _cowSharedGeoV57.helmetGlass = new THREE.SphereGeometry(0.58, 12, 10);
    if (!_cowSharedGeoV57.helmetCollar) _cowSharedGeoV57.helmetCollar = new THREE.TorusGeometry(0.4, 0.06, 6, 12);
    if (!_cowSharedGeoV57.helmetCollarMat) _cowSharedGeoV57.helmetCollarMat = MPBR(0xcfd6e2, { roughness: 0.35, metalness: 0.5 });
    const gl = new THREE.Mesh(_cowSharedGeoV57.helmetGlass, matGlass); head.add(gl);
    const col = new THREE.Mesh(_cowSharedGeoV57.helmetCollar, _cowSharedGeoV57.helmetCollarMat); col.rotation.y = Math.PI / 2; col.position.set(-0.2, -0.3, 0); head.add(col);
  }

  // Smooth 2-segment articulated legs (cleat hoof integrated into legLower, bottom flush at y=0.00!)
  const legs = [], knees = [], hoofs = null;
  [[0.62, 0.30], [0.62, -0.30], [-0.62, 0.30], [-0.62, -0.30]].forEach(([lx, lz]) => {
    const pv = new THREE.Group(); pv.position.set(lx, 0.700, lz);
    pv.add(new THREE.Mesh(G.legUpper, matCow));
    const knee = new THREE.Group(); knee.position.set(0, -0.34, 0);
    knee.add(new THREE.Mesh(G.legLower, matCow));
    pv.add(knee);
    body.add(pv);
    legs.push(pv); knees.push(knee);
  });

  // Goalkeeper rounded arms + gloves
  if (!_cowSharedGeoV57.armSleeve) _cowSharedGeoV57.armSleeve = new THREE.CylinderGeometry(0.11, 0.13, 0.44, 8);
  if (!_cowSharedGeoV57.armGlove) _cowSharedGeoV57.armGlove = new THREE.SphereGeometry(0.145, 8, 6);
  if (!_cowSharedGeoV57.armPalm) _cowSharedGeoV57.armPalm = new THREE.SphereGeometry(0.105, 6, 5);
  if (!_cowSharedGeoV57.armThumb) _cowSharedGeoV57.armThumb = new THREE.SphereGeometry(0.058, 6, 5);
  if (!_cowSharedGeoV57.armCuff) _cowSharedGeoV57.armCuff = new THREE.CylinderGeometry(0.125, 0.125, 0.06, 8);
  const arms = [];
  [-1, 1].forEach(side => {
    const arm = new THREE.Mesh(_getCowArmGeoV83(kit, team.c2, side), matCow);
    arm.visible = gk;
    arm.position.set(0.18, 1.24, side * 0.46);
    body.add(arm); arms.push(arm);
  });

  const tail = new THREE.Group(); tail.position.set(-0.96, 1.22, 0); tail.rotation.z = -0.26;
  tail.add(new THREE.Mesh(G.tailUpper, matCow));
  const tailTip = new THREE.Group(); tailTip.position.set(-0.10, -0.36, 0);
  tailTip.add(new THREE.Mesh(G.tailLower, matCow));
  tail.add(tailTip); body.add(tail);

  g.scale.setScalar((CR / 22) * 0.68);
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  if (typeof registerShadowCasterV108 === 'function') {
    registerShadowCasterV108(torsoMesh);
    registerShadowCasterV108(neckMesh);
    registerShadowCasterV108(headBoxMesh);
    legs.forEach(pv => pv.traverse(o => { if (o.isMesh) registerShadowCasterV108(o); }));
    arms.forEach(a => registerShadowCasterV108(a));
    tail.traverse(o => { if (o.isMesh) registerShadowCasterV108(o); });
  }
  scene.add(g);
  return { g, fl, body, torsoMesh, neckMesh, headBoxMesh, head, legs, knees, hoofs, face, arms, tail, tailTip, _cowLodTier: -1, tailPhase: _fxRandV72() * 6.28, phase: _fxRandV72() * 6, kickAnim: 0, ragT: 0, ragMax: 26, ragDirX: 0, ragDirZ: 0, baseTeam: team, baseKit: kit, isGk: gk, baseFur: fur, baseDark: dark };
}
function applyCowSkinV54(c, av) {
  if (!c || !c.torsoMesh) return;
  const t = c.baseTeam || c.tdef || TEAMS[0];
  const isAvatarCow = !!(av && typeof v21AvatarCow !== 'undefined' && v21AvatarCow === c);
  const useCustomCoat = !!(isAvatarCow && av.coat && av.customCoat === true && String(av.coat).toLowerCase() !== String(DEF.playerProfileV21.coat).toLowerCase());
  const fur = useCustomCoat ? parseInt(String(av.coat).replace('#', ''), 16) : (c.baseFur !== undefined ? c.baseFur : CW);
  const num = isAvatarCow && av.number ? av.number : (c.num || 10);
  const pname = isAvatarCow && av.surname ? av.surname : (c.pname || '');
  const scarfOn = isAvatarCow && av.scarfOn;
  const scarf = isAvatarCow && av.scarf ? av.scarf : '';
  const skinKey = 'u102|' + [t.id, fur, c.baseDark, c.baseKit, t.c2, t.pat | 0, t.feat || '', c.isGk ? 1 : 0, num, pname, c.isCaptain ? 1 : 0, scarfOn ? 1 : 0, scarf].join('|');
  if (c._skinKeyV54 === skinKey) return;
  c._skinKeyV54 = skinKey;
  const safeFur = Number.isFinite(fur) ? fur : CW;
  if (c.neckMesh) c.neckMesh.material = _getFaceCoatMatV67(safeFur);
  if (c.headBoxMesh) c.headBoxMesh.material = getCowHeadMaterialsV55(t.id, safeFur, c.baseDark);
  c.torsoMesh.material = getCowTorsoMaterialsV54({
    teamId: t.id, fur: safeFur, dark: c.baseDark, c1: c.baseKit, c2: t.c2,
    pat: t.pat | 0, feat: t.feat || '', gk: c.isGk, num, pname, isCaptain: !!c.isCaptain, scarfOn, scarf
  });
}
function attachCowNumber(c) {
  if (!c || !c.body) return;
  applyCowSkinV54(c);
}
function disposeCow(c) { if (!c) return; if (c.g && typeof unregisterShadowCasterV108 === 'function') unregisterShadowCasterV108(c.g); if (typeof v21AvatarCow !== 'undefined' && v21AvatarCow === c) v21AvatarCow = null; if (c.v21Decor) { c.v21Decor.forEach(o => { o.parent && o.parent.remove(o); if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); c.v21Decor = null; } if (c.cupV16) { const mats = new Set(); c.cupV16.traverse(o => { if (o.geometry && o.geometry.dispose) o.geometry.dispose(); if (o.material) { if (Array.isArray(o.material)) o.material.forEach(m => mats.add(m)); else mats.add(o.material); } }); mats.forEach(m => m && m.dispose && m.dispose()); c.cupV16 = null; } if (c.g) c.g.traverse(o => { if (o.isMesh && o.userData && o.userData.v21CoatMaterial && o.material && o.material.dispose) o.material.dispose(); }); scene.remove(c.g); if (c.numberTexture) c.numberTexture.dispose(); if (c.numberMesh) { c.numberMesh.geometry.dispose(); c.numberMesh.material.dispose(); } if (c.captainBand) { c.captainBand.geometry.dispose(); c.captainBand.material.dispose(); } }

// маркеры управляемой коровы (по одному на игрока)
function makeMarker(color) {
  const r = new THREE.Mesh(new THREE.RingGeometry(0.86, 1.02, 28), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  r.userData.fieldDynamic = true;
  r.rotation.x = -Math.PI / 2; r.position.y = 0.026; r.renderOrder = 4; r.visible = false; scene.add(r);
  const a = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.44, 4), new THREE.MeshBasicMaterial({ color })); a.userData.fieldDynamic = true;
  a.rotation.x = Math.PI; a.visible = false; scene.add(a);
  return { r, a };
}
const markers = [makeMarker(0xb8ff3d), makeMarker(0xffffff)];
const passTargetRingV81 = (() => {
  const geo = new THREE.RingGeometry(0.94, 1.13, 28);
  const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.fieldDynamic = true;
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.044;
  mesh.renderOrder = 5;
  mesh.visible = false;
  scene.add(mesh);
  return mesh;
})();
// Судья удалён: церемония проходит без отдельного персонажа.
const referee = { visible: false, position: { set() {} }, rotation: { y: 0 } };

// ================== Мяч (512x256 stitched truncated-icosahedron + 2 LODs) ==================
const BRW = BR * S, BVIS = 0.92, ballMesh = new THREE.Group();
const _ballLeatherPackV106 = typeof getProcSurfacePackV106 === 'function' ? getProcSurfacePackV106('leather', 128, 3, 2, 1.4, 0.08, 0.0) : null;
const ballBaseMat = new THREE.MeshPhongMaterial({ color: 0xffffff, specular: 0x454e5e, shininess: 24 });
if (_ballLeatherPackV106) {
  if (typeof registerNormalMapTargetV106 === 'function') registerNormalMapTargetV106(ballBaseMat, _ballLeatherPackV106.normalTex, 0.36, 0.36);
  if (typeof registerRoughnessMapTargetV107 === 'function') registerRoughnessMapTargetV107(ballBaseMat, _ballLeatherPackV106);
}
if (typeof attachSurfaceLightShaderV109 === 'function') {
  attachSurfaceLightShaderV109(ballBaseMat, { rimScale: 1.32 });
}
if (typeof registerAoMapTargetV108 === 'function' && typeof getVerticalAoTexV108 === 'function') {
  registerAoMapTargetV108(ballBaseMat, getVerticalAoTexV108(204), 0.22);
}
const ballPatchMat = typeof attachSurfaceLightShaderV109 === 'function'
  ? attachSurfaceLightShaderV109(new THREE.MeshLambertMaterial({ color: 0x1b1b1b }), { rimScale: 1.24 })
  : new THREE.MeshLambertMaterial({ color: 0x1b1b1b });
const _ballTexCacheV96 = new Map();
const _icoVertsV96 = (() => {
  const phi = (1 + Math.sqrt(5)) / 2;
  const raw = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
  ];
  return raw.map(v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; });
})();
// Precompute the 20 hexagon face centers (exact centroids of the 20 icosahedron triangles!)
const _icoFacesV102 = (() => {
  const faces = [];
  for (let a = 0; a < 12; a++) {
    for (let b = a + 1; b < 12; b++) {
      const dab = _icoVertsV96[a][0] * _icoVertsV96[b][0] + _icoVertsV96[a][1] * _icoVertsV96[b][1] + _icoVertsV96[a][2] * _icoVertsV96[b][2];
      if (dab < 0.40 || dab > 0.50) continue;
      for (let c = b + 1; c < 12; c++) {
        const dac = _icoVertsV96[a][0] * _icoVertsV96[c][0] + _icoVertsV96[a][1] * _icoVertsV96[c][1] + _icoVertsV96[a][2] * _icoVertsV96[c][2];
        const dbc = _icoVertsV96[b][0] * _icoVertsV96[c][0] + _icoVertsV96[b][1] * _icoVertsV96[c][1] + _icoVertsV96[b][2] * _icoVertsV96[c][2];
        if (dac > 0.40 && dac < 0.50 && dbc > 0.40 && dbc < 0.50) {
          const mx = _icoVertsV96[a][0] + _icoVertsV96[b][0] + _icoVertsV96[c][0];
          const my = _icoVertsV96[a][1] + _icoVertsV96[b][1] + _icoVertsV96[c][1];
          const mz = _icoVertsV96[a][2] + _icoVertsV96[b][2] + _icoVertsV96[c][2];
          const ml = Math.hypot(mx, my, mz) || 1;
          faces.push([mx / ml, my / ml, mz / ml]);
        }
      }
    }
  }
  return faces;
})();
function _getSoccerBallTexV96(baseHex, patchHex) {
  const key = 'v102|' + baseHex + '|' + patchHex;
  const hit = _ballTexCacheV96.get(key);
  if (hit) return hit;
  const w = 512, h = 256;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(w, h), d = img.data;
  const bc = new THREE.Color(baseHex), pc = new THREE.Color(patchHex);
  const br = (bc.r * 255) | 0, bg = (bc.g * 255) | 0, bb = (bc.b * 255) | 0;
  const pr = (pc.r * 255) | 0, pg = (pc.g * 255) | 0, pb = (pc.b * 255) | 0;
  const sr = (br * 0.28 + pr * 0.28) | 0, sg = (bg * 0.28 + pg * 0.28) | 0, sb = (bb * 0.28 + pb * 0.28) | 0;
  const nF = _icoFacesV102.length;
  // Exact Voronoi of 32 truncated-icosahedron centers: weighted dot so pentagons & hexagons have authentic soccer proportions!
  const pBias = 0.0082;
  for (let py = 0; py < h; py++) {
    const theta = (py + 0.5) / h * Math.PI, sinT = Math.sin(theta), cosT = Math.cos(theta);
    for (let px = 0; px < w; px++) {
      const phi = (px + 0.5) / w * Math.PI * 2;
      const vx = sinT * Math.cos(phi), vy = cosT, vz = sinT * Math.sin(phi);
      let d1 = -2, d2 = -2, isPent = false;
      for (let i = 0; i < 12; i++) {
        const q = _icoVertsV96[i], dot = vx * q[0] + vy * q[1] + vz * q[2] - pBias;
        if (dot > d1) { d2 = d1; d1 = dot; isPent = true; } else if (dot > d2) { d2 = dot; }
      }
      for (let i = 0; i < nF; i++) {
        const q = _icoFacesV102[i], dot = vx * q[0] + vy * q[1] + vz * q[2];
        if (dot > d1) { d2 = d1; d1 = dot; isPent = false; } else if (dot > d2) { d2 = dot; }
      }
      const gap = d1 - d2;
      const o = (py * w + px) * 4;
      // Subtle pebbled leather grain
      const grain = ((((px * 73 + py * 41) ^ (px * 13 - py * 29)) & 15) - 7) * 0.9;
      // Subtle spherical cushion shading toward panel seams for crisp 3D depth with flat Lambert lighting!
      const bevel = gap < 0.028 ? (0.76 + (gap / 0.028) * 0.24) : 1.0;
      const stitch = gap > 0.0045 && gap < 0.011 && (((px + py) & 3) === 0);
      if (gap < 0.0085) {
        d[o] = sr; d[o + 1] = sg; d[o + 2] = sb;
      } else if (stitch) {
        d[o] = (sr * 0.65) | 0; d[o + 1] = (sg * 0.65) | 0; d[o + 2] = (sb * 0.65) | 0;
      } else if (isPent) {
        d[o] = clamp((pr + grain) * bevel, 0, 255);
        d[o + 1] = clamp((pg + grain) * bevel, 0, 255);
        d[o + 2] = clamp((pb + grain) * bevel, 0, 255);
      } else {
        d[o] = clamp((br + grain) * bevel, 0, 255);
        d[o + 1] = clamp((bg + grain) * bevel, 0, 255);
        d[o + 2] = clamp((bb + grain) * bevel, 0, 255);
      }
      d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  // Tiny subtle inflation valve dot on one white hexagon
  ctx.fillStyle = 'rgba(30,36,44,0.85)';
  ctx.beginPath(); ctx.arc(w * 0.25, h * 0.50, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(200,210,224,0.5)';
  ctx.beginPath(); ctx.arc(w * 0.25, h * 0.50, 1.0, 0, Math.PI * 2); ctx.fill();

  const tx = new THREE.CanvasTexture(cv);
  tx.encoding = THREE.sRGBEncoding;
  tx.anisotropy = getOptimalAnisotropyV88(4);
  tx.needsUpdate = true;
  if (_ballTexCacheV96.size >= 16) {
    const first = _ballTexCacheV96.keys().next().value;
    const old = _ballTexCacheV96.get(first); if (old) old.dispose();
    _ballTexCacheV96.delete(first);
  }
  _ballTexCacheV96.set(key, tx);
  return tx;
}
ballBaseMat.map = _getSoccerBallTexV96(0xffffff, 0x1a1d24);
ballMesh.userData.fieldDynamic = true;
const ballLod0V102 = new THREE.Mesh(new THREE.SphereGeometry(BRW, 28, 22), ballBaseMat);
const ballLod1V102 = new THREE.Mesh(new THREE.SphereGeometry(BRW, 14, 10), ballBaseMat);
[ballLod0V102, ballLod1V102].forEach(bm => {
  if (bm.geometry && bm.geometry.attributes.uv) bm.geometry.setAttribute('uv2', bm.geometry.attributes.uv);
});
ballLod1V102.visible = false;
ballMesh.add(ballLod0V102, ballLod1V102);
ballMesh.userData.lodMeshes = [ballLod0V102, ballLod1V102];
ballMesh.userData.lodTier = 0;
ballMesh.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
if (typeof registerShadowCasterV108 === 'function') {
  registerShadowCasterV108(ballLod0V102);
  registerShadowCasterV108(ballLod1V102);
}
scene.add(ballMesh);
ballMesh.scale.setScalar(BVIS);
function setBallStyle(i) {
  const b = BALLS[i] || BALLS[0];
  ballBaseMat.color.setHex(0xffffff);
  ballBaseMat.map = _getSoccerBallTexV96(b.base, b.patch);
  ballBaseMat.needsUpdate = true;
  ballPatchMat.color.setHex(b.patch);
}
const coinPropV53 = new THREE.Mesh(
  new THREE.CylinderGeometry(0.18, 0.18, 0.035, 16),
  new THREE.MeshLambertMaterial({ color: 0xffd24a })
);
coinPropV53.userData.fieldDynamic = true; coinPropV53.visible = false; scene.add(coinPropV53);
const champPodiumV53 = new THREE.Group();
champPodiumV53.name = 'CowballChampionPodium'; champPodiumV53.userData.fieldDynamic = true;
const podiumBaseV53 = new THREE.Mesh(
  new THREE.CylinderGeometry(1.75, 2.05, 0.42, 24),
  new THREE.MeshLambertMaterial({ color: 0x101c2d })
);
podiumBaseV53.position.y = 0.21; champPodiumV53.add(podiumBaseV53);
const podiumRimV53 = new THREE.Mesh(
  new THREE.TorusGeometry(1.76, 0.045, 8, 32),
  new THREE.MeshBasicMaterial({ color: 0xb8ff3d })
);
podiumRimV53.rotation.x = Math.PI / 2; podiumRimV53.position.y = 0.42; champPodiumV53.add(podiumRimV53);
champPodiumV53.visible = false; scene.add(champPodiumV53);

// ================== Эффекты: сетка, след мяча, удар, трава, качество ==================
function netHit(team, by, bh, sp) {
  const n = nets.find(q => q.sd === (team === 0 ? 1 : -1)); if (!n) return;
  if (sp > 1.4) SFX.net(sPan(ball.x), sp);
  n.cz = (by - H / 2) * S / fieldVisualScale; n.cy = clamp(BRW + bh, 0.25, 2.2); n.vel = Math.min(0.45, n.vel + 0.045 + sp * 0.015); n.amp = n.amp || 0.002;
}
function updateNets(dt) {
  if (dt <= 0 || isWorldFrozenV73()) return;
  for (let ni = 0; ni < nets.length; ni++) {
    const n = nets[ni];
    if (n.amp === 0 && n.vel === 0) continue;
    n.vel += (-0.16 * n.amp - 0.055 * n.vel) * dt; n.amp += n.vel * dt;
    if (Math.abs(n.amp) < 0.002 && Math.abs(n.vel) < 0.002) n.amp = n.vel = 0;
    const p = n.geo.attributes.position.array, b = n.base, span = Math.abs(n.back - n.front);
    for (let i = 0; i < b.length; i += 3) {
      const depth = Math.min(1, Math.abs(b[i] - n.front) / span), dz = b[i + 2] - n.cz, dy = b[i + 1] - n.cy;
      const wave = Math.exp(-(dz * dz + dy * dy) / 1.35) * depth;
      p[i] = b[i] + n.sd * n.amp * (0.25 + 0.85 * wave);
      p[i + 1] = b[i + 1] + n.amp * 0.22 * wave * (b[i + 1] > 0.2 ? 1 : 0);
      p[i + 2] = b[i + 2] - dz * n.amp * 0.16 * wave;
    }
    n.geo.attributes.position.needsUpdate = true; n.mat.opacity = 0.29 + Math.min(0.46, Math.abs(n.amp) * 0.84);
  }
}
function clearFx() {
  for (let i = 0; i < nets.length; i++) { const n = nets[i]; n.amp = n.vel = 0; n.geo.attributes.position.array.set(n.base); n.geo.attributes.position.needsUpdate = true; n.mat.opacity = 0.22; }
}

// ================== Бонусы на поле ==================
const PICK_TYPES = ['hay', 'bell', 'milk'];
function makePickupMesh(type) {
  const g = new THREE.Group();
  if (type === 'hay') {
    const hayMat = MPBR(0xe6c24a, { roughness: 0.9, metalness: 0.02 }), twineMat = MPBR(0x9b6d1e, { roughness: 0.85 });
    const bale = new THREE.Mesh(RBX(0.92, 0.56, 0.62, 0.07), hayMat); g.add(bale);
    [-0.14, 0.14].forEach(y => { const strap = new THREE.Mesh(RBX(0.94, 0.055, 0.64, 0.015), twineMat); strap.position.y = y; g.add(strap); });
    const topTuft = new THREE.Mesh(RBX(0.54, 0.18, 0.36, 0.04), hayMat); topTuft.position.set(0.06, 0.32, 0); g.add(topTuft);
  } else if (type === 'bell') {
    const goldM = MPBR(0xf6c933, { roughness: 0.22, metalness: 0.82, envMapIntensity: 1.05 }), clapperM = MPBR(0x9b6d12, { roughness: 0.35, metalness: 0.72 });
    const bellGeo = new THREE.LatheGeometry([new THREE.Vector2(0, 0.38), new THREE.Vector2(0.18, 0.36), new THREE.Vector2(0.28, 0.18), new THREE.Vector2(0.36, -0.18), new THREE.Vector2(0.44, -0.32), new THREE.Vector2(0.41, -0.35), new THREE.Vector2(0.33, -0.20)], 14);
    g.add(new THREE.Mesh(bellGeo, goldM));
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.032, 6, 12), goldM); loop.position.y = 0.42; g.add(loop);
    const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), clapperM); clapper.position.y = -0.34; g.add(clapper);
  } else {
    const milkM = MPBR(0xf4f8ff, { roughness: 0.16, metalness: 0.08, envMapIntensity: 0.92 }), capM = MPBR(0x3a86ff, { roughness: 0.3, metalness: 0.15, envMapIntensity: 0.75 });
    const bottleGeo = new THREE.LatheGeometry([new THREE.Vector2(0, -0.36), new THREE.Vector2(0.25, -0.36), new THREE.Vector2(0.26, 0.18), new THREE.Vector2(0.14, 0.36), new THREE.Vector2(0.12, 0.56), new THREE.Vector2(0.145, 0.58)], 14);
    g.add(new THREE.Mesh(bottleGeo, milkM));
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.12, 12), capM); cap.position.y = 0.62; g.add(cap);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.025, 6, 12), capM); collar.rotation.x = Math.PI / 2; collar.position.y = 0.52; g.add(collar);
    const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.266, 0.266, 0.24, 14, 1, true), capM); lab.position.y = -0.04; g.add(lab);
  }
  g.userData.fieldDynamic = true;
  g.visible = false; scene.add(g); return g;
}
const pickupMeshes = { hay: makePickupMesh('hay'), bell: makePickupMesh('bell'), milk: makePickupMesh('milk') };


function resizeGL() {
  _opaqueMenuRendered = false;
  applyRes(); camera.aspect = window.innerWidth / window.innerHeight; camera.fov = settings.cameraFov || 50; camera.updateProjectionMatrix();
  const rigMod = window.CowballModules && window.CowballModules.cameraRig;
  camF = rigMod && typeof rigMod.computeViewportFraming === 'function'
    ? rigMod.computeViewportFraming({ width: window.innerWidth, height: window.innerHeight, isTouch: IS_TOUCH, camIdx: Number(settings.cam) || 0, baseFov: settings.cameraFov || 50 }).aspectFactor
    : Math.min(1.48, Math.max(1, 1.45 / Math.max(0.42, camera.aspect)));
  if (resizeGL._sceneReady && typeof renderer !== 'undefined' && typeof scene !== 'undefined') {
    if (typeof updateRimSssViewUniformsV109 === 'function') updateRimSssViewUniformsV109();
    try { renderer.render(scene, camera); } catch (_) {}
  }
}


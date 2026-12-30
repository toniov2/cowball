// ================== Коровы-зрители (цвета + InstancedMesh толпа) ==================
const CW = 0xf7f2e8, CB = 0x232323, CP = 0xf2a7b5, CC = 0xf3e6c4;
const specCols = [0x2f6bff, 0xe23b3b], specCols2 = [0xf2c200, 0xf8fafc];
const _CROWD_CASUAL_PAL_V105 = [0xe23b3b, 0x2f6bff, 0xf2c200, 0x2aa84a, 0xff7a1a, 0x8a4bd8, 0x14b8a6, 0x9f1239, 0x0f766e, 0xd97706, 0x475569, 0xeab308, 0xf43f5e, 0x3b82f6, 0x65a30d, 0xf1f5f9];
function _applyCrowdFanPaletteV105(d, c1A, c2A, c1B, c2B, outShirt, outScarf, outCap) {
  let baseHex = d.casualHex || 0x475569;
  if (d.kitRole === 'home1') baseHex = c1A;
  else if (d.kitRole === 'home2') baseHex = c2A;
  else if (d.kitRole === 'away1') baseHex = c1B;
  else if (d.kitRole === 'away2') baseHex = c2B;
  else if (d.kitRole === 'white') baseHex = 0xf4f5f7;
  else if (d.kitRole === 'dark') baseHex = 0x1f2937;
  outShirt.setHex(baseHex);
  if (d.shadeH || d.shadeS || d.shadeL) outShirt.offsetHSL(d.shadeH || 0, d.shadeS || 0, d.shadeL || 0);
  // Contrasting scarves & caps (team secondary / crisp white / gold / opposing primary)
  const scarfTeam = (d.side === 0 || d.fan === 0) ? (d.kitRole === 'home1' ? c2A : c1A) : (d.kitRole === 'away1' ? c2B : c1B);
  const scarfHex = d.accMode === 0 ? scarfTeam : d.accMode === 1 ? 0xf8fafc : d.accMode === 2 ? 0xfacc15 : d.casualAccHex || scarfTeam;
  if (outScarf) outScarf.setHex(scarfHex);
  const capHex = d.capMode === 0 ? ((d.side === 0 || d.fan === 0) ? c1A : c1B) : d.capMode === 1 ? ((d.side === 0 || d.fan === 0) ? c2A : c2B) : d.capMode === 2 ? 0x1e293b : d.casualAccHex || 0xdc2626;
  if (outCap) outCap.setHex(capHex);
}
let standRoot = null;
const _standProcPackV106 = typeof getProcSurfacePackV106 === 'function' ? getProcSurfacePackV106('concrete', 128, 6, 2, 1.4, 0.16, 0.0) : null;
const standM = MPBR(0x2c3a66, { useNormal: true, specular: 0x18202c, shininess: 4, map: _standProcPackV106 ? _standProcPackV106.albedoTex : null }), roofM = MPBR(0x2b3345, { roughness: 0.42, metalness: 0.48 }), ledM = new THREE.MeshBasicMaterial({ color: 0xd6d0bc }), seatMats = [];
if (_standProcPackV106) {
  if (typeof registerNormalMapTargetV106 === 'function') registerNormalMapTargetV106(standM, _standProcPackV106.normalTex, 0.55, 0.55);
  if (typeof registerRoughnessMapTargetV107 === 'function') registerRoughnessMapTargetV107(standM, _standProcPackV106);
}
if (typeof registerAoMapTargetV108 === 'function' && typeof getVerticalAoTexV108 === 'function') {
  registerAoMapTargetV108(standM, getVerticalAoTexV108(162), 0.56);
}
cbLoadTex('stadium-concrete.png', { rx: 2, ry: 2, aniso: 4 }, tx => { standM.map = tx; standM.needsUpdate = true; });
cbLoadTex('roof-metal.png', { rx: 8, ry: 2, aniso: 4 }, tx => { roofM.map = tx; roofM.needsUpdate = true; });
const seatTexBase = (() => {   // сиденья: цветные секции вместо голого серого бетона
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'), pal = ['#d8333a', '#2a67d8', '#f2c200', '#f4f4f4', '#2aa84a', '#ff7a1a'];
  g.fillStyle = '#222a3a'; g.fillRect(0, 0, 512, 128);
  for (let sec = 0; sec < 4; sec++) { g.fillStyle = pal[(_fxRandV72() * pal.length) | 0]; for (let x = 0; x < 128; x += 16) for (let y = 6; y < 128; y += 30) g.fillRect(sec * 128 + x + 2, y, 12, 22); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding;
  t.anisotropy = getOptimalAnisotropyV88(8);
  try { const im = new Image(); im.onload = () => { t.image = im; t.needsUpdate = true; seatMats.forEach(sm => { if (sm.map) { sm.map.image = im; sm.map.needsUpdate = true; } }); }; im.src = window.__cbTexURL('stadium-seats'); } catch (_) { window.__cbLog && window.__cbLog(_); }
  return t;
})();
function mergeGeos(parts) {   // слияние статичных геометрий со сдвигом и масштабом (position/normal/uv/index)
  let nv = 0, ni = 0; parts.forEach(p => { nv += p.g.attributes.position.count; ni += p.g.index ? p.g.index.count : p.g.attributes.position.count; });
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let vo = 0, io = 0;
  parts.forEach(p => {
    const a = p.g.attributes, n = a.position.count;
    const sx = p.sx !== undefined ? p.sx : 1, sy = p.sy !== undefined ? p.sy : 1, sz = p.sz !== undefined ? p.sz : 1;
    const isx = 1 / (sx || 1), isy = 1 / (sy || 1), isz = 1 / (sz || 1);
    for (let i = 0; i < n; i++) {
      pos[(vo + i) * 3] = a.position.getX(i) * sx + p.x; pos[(vo + i) * 3 + 1] = a.position.getY(i) * sy + p.y; pos[(vo + i) * 3 + 2] = a.position.getZ(i) * sz + p.z;
      let nx = a.normal.getX(i) * isx, ny = a.normal.getY(i) * isy, nz = a.normal.getZ(i) * isz;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nor[(vo + i) * 3] = nx / nl; nor[(vo + i) * 3 + 1] = ny / nl; nor[(vo + i) * 3 + 2] = nz / nl;
      uv[(vo + i) * 2] = a.uv.getX(i); uv[(vo + i) * 2 + 1] = a.uv.getY(i);
    }
    if (p.g.index) { for (let i = 0; i < p.g.index.count; i++) idx[io++] = p.g.index.getX(i) + vo; } else { for (let i = 0; i < n; i++) idx[io++] = vo + i; }
    vo += n;
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); return g;
}
function buildStand(root, cx, cz, rotY, len, steps, roof) {
  const gp = new THREE.Group(); gp.position.set(cx, 0, cz); gp.rotation.y = rotY; root.add(gp); gp.updateMatrixWorld(true);
  const own = root.userData.own || (root.userData.own = []);
  const tex = seatTexBase.clone(); tex.needsUpdate = true; tex.repeat.set(len / 8, 1);
  const seatMat = new THREE.MeshLambertMaterial({ map: tex }), pg = new THREE.PlaneGeometry(len, 1.25), pgBack = new THREE.PlaneGeometry(len, 0.34);
  {
    const uvAttr = pgBack.attributes.uv;
    for (let vi = 0; vi < uvAttr.count; vi++) {
      uvAttr.setY(vi, uvAttr.getY(vi) > 0.5 ? 0.23 : 0.05);
    }
    uvAttr.needsUpdate = true;
    pgBack.rotateX(-0.34);
  }
  seatMats.push(seatMat); own.push(seatMat, tex, pg, pgBack);
  const stepParts = [], seatParts = [], pgFlat = pg.clone().rotateX(-Math.PI / 2); own.push(pgFlat);
  for (let i = 0; i < steps; i++) {
    const h = 0.7 * (i + 1), z = -i * 1.25;
    const stepBox = new THREE.BoxGeometry(len, h, 1.25); own.push(stepBox);
    stepParts.push({ g: stepBox, x: 0, y: h / 2, z });
    seatParts.push({ g: pgFlat, x: 0, y: h + 0.015, z });
    seatParts.push({ g: pgBack, x: 0, y: h + 0.18, z: z - 0.36 });
  }
  const lowWall = !roof && steps <= 4;
  const backH = lowWall ? (0.7 * steps + 0.55) : (0.7 * steps + 2.5);
  const backGeo = new THREE.BoxGeometry(len, backH, 0.3); own.push(backGeo);
  stepParts.push({ g: backGeo, x: 0, y: backH / 2, z: -steps * 1.25 - 0.2 });
  // v52: ступени, задняя стена и сиденья одной трибуны сливаются в 2 меша; при любой ошибке слияния работает прежний путь
  let merged = false;
  try {
    const stM = new THREE.Mesh(mergeGeos(stepParts), standM), seM = new THREE.Mesh(mergeGeos(seatParts), seatMat);
    // Compute smooth step crease AO in uv2: inner riser/tread corners darken naturally under Ambient Occlusion
    {
      const pAttr = stM.geometry.attributes.position, pa = pAttr.array, uv2 = new Float32Array((pa.length / 3) * 2);
      for (let vi = 0; vi < pa.length; vi += 3) {
        const y = pa[vi + 1], z = pa[vi + 2];
        const stepPos = -z / 1.25;
        const stepIdx = Math.max(0, Math.min(steps - 1, Math.round(stepPos)));
        const stepTop = 0.7 * (stepIdx + 1);
        const treadBackDist = Math.abs(z - (-stepIdx * 1.25 - 0.625));
        const riserTopProx = Math.max(0, Math.min(1, (y - Math.max(0, stepTop - 0.7)) / 0.7));
        const backCorner = z < -steps * 1.25 ? Math.max(0, Math.min(1, y / (0.7 * steps + 2.5))) : Math.min(riserTopProx, Math.min(1, treadBackDist / 0.45));
        const k = (vi / 3) * 2;
        uv2[k] = 0.5;
        uv2[k + 1] = 0.12 + 0.88 * Math.max(0, Math.min(1, backCorner));
      }
      stM.geometry.setAttribute('uv2', new THREE.BufferAttribute(uv2, 2));
    }
    stM.geometry.computeBoundingBox(); stM.geometry.computeBoundingSphere();
    seM.geometry.computeBoundingBox(); seM.geometry.computeBoundingSphere();
    stM.userData._standShadowRec = true;
    if (typeof registerShadowReceiverV108 === 'function') registerShadowReceiverV108(stM);
    stM.frustumCulled = seM.frustumCulled = true; gp.add(stM, seM); own.push(stM.geometry, seM.geometry); merged = true;
  } catch (err) { console.warn('stand merge fallback', err); }
  if (!merged) {
    stepParts.forEach(p => { const m = new THREE.Mesh(p.g, standM); m.position.set(p.x, p.y, p.z); gp.add(m); });
    seatParts.forEach(p => { const m = new THREE.Mesh(p.g, seatMat); m.position.set(p.x, p.y, p.z); gp.add(m); });
  }
  const roofDetailParts = [], roofDetailTmp = [];
  if (!lowWall) {
    const tierTrimG = new THREE.BoxGeometry(len + 0.4, 0.22, 0.38); roofDetailTmp.push(tierTrimG);
    roofDetailParts.push({ g: tierTrimG, x: 0, y: 0.7 * steps + 1.05, z: -steps * 1.25 + 0.06 });
  }
  // Slim raised aisle handrails cleanly above step edges (eliminates diagonal concrete z-fighting) + framed vomitory arches
  const railMat = MPBR(0x64748b, { roughness: 0.38, metalness: 0.65 }); own.push(railMat);
  const railCount = Math.max(2, Math.floor(len / 13));
  const railSpan = Math.max(1, steps - 1);
  const railLen = Math.hypot(railSpan * 1.25, 0.7 * railSpan);
  const railGeo = new THREE.BoxGeometry(0.06, 0.06, railLen); own.push(railGeo);
  const railIM = new THREE.InstancedMesh(railGeo, railMat, railCount);
  const rObj = new THREE.Object3D();
  const railSlope = Math.atan2(0.7, 1.25);
  const railPostG = new THREE.BoxGeometry(0.06, 0.36, 0.06); roofDetailTmp.push(railPostG);
  for (let ri = 0; ri < railCount; ri++) {
    const rx = -len * 0.40 + (railCount > 1 ? ri * ((len * 0.80) / (railCount - 1)) : 0);
    rObj.position.set(rx, 0.7 * (steps + 1) * 0.5 + 0.28, -railSpan * 0.625);
    rObj.rotation.set(railSlope, 0, 0);
    rObj.updateMatrix(); railIM.setMatrixAt(ri, rObj.matrix);
    [0, 0.5, 1].forEach(t => {
      const sIdx = t * railSpan;
      roofDetailParts.push({ g: railPostG, x: rx, y: 0.7 * (sIdx + 1) + 0.14, z: -sIdx * 1.25 });
    });
  }
  railIM.instanceMatrix.needsUpdate = true; railIM.userData.cbLodMax = 1; gp.add(railIM);
  const vomMat = M(0x090f1a); own.push(vomMat);
  const vomGeo = new THREE.BoxGeometry(2.35, 1.72, 0.45), vomY = 0.7 * Math.floor(steps * 0.45) + 0.88, vomZ = -Math.floor(steps * 0.45) * 1.25 - 0.14;
  const vomMesh = new THREE.Mesh(mergeGeos([{ g: vomGeo, x: -len * 0.28, y: vomY, z: vomZ }, { g: vomGeo, x: len * 0.28, y: vomY, z: vomZ }]), vomMat);
  vomMesh.userData.cbLodMax = 1; gp.add(vomMesh); own.push(vomMesh.geometry); vomGeo.dispose();
  const vomSideG = new THREE.BoxGeometry(0.22, 1.88, 0.58), vomLintelG = new THREE.BoxGeometry(2.8, 0.24, 0.62);
  roofDetailTmp.push(vomSideG, vomLintelG);
  [-len * 0.28, len * 0.28].forEach(vx => {
    roofDetailParts.push(
      { g: vomSideG, x: vx - 1.28, y: vomY, z: vomZ + 0.02 },
      { g: vomSideG, x: vx + 1.28, y: vomY, z: vomZ + 0.02 },
      { g: vomLintelG, x: vx, y: vomY + 0.98, z: vomZ + 0.04 }
    );
  });
  if (roof) {   // навес над главной трибуной: плита, светящийся край, пресс-ложа, акустические порталы и колонны
    const top = 0.7 * steps + 4.4, rf = new THREE.Mesh(new THREE.BoxGeometry(len, 0.22, 7), roofM); rf.position.set(0, top, -2.9); rf.rotation.x = 0.1; if (typeof registerShadowCasterV108 === 'function') registerShadowCasterV108(rf); gp.add(rf); own.push(rf.geometry);
    const fascia = box(len + 0.2, 0.32, 0.24, MPBR(0x161d2b, { roughness: 0.36, metalness: 0.58 })); fascia.position.set(0, top - 0.14, 0.62); fascia.userData.cbLodMax = 1; gp.add(fascia); own.push(fascia.geometry);
    const pressMat = M(0x1b3454);
    const pressBox = box(Math.min(18, len * 0.42), 1.45, 0.9, pressMat); pressBox.position.set(0, 0.7 * steps + 1.85, -steps * 1.25 + 0.25); pressBox.userData.cbLodMax = 1; gp.add(pressBox); own.push(pressBox.geometry, pressMat);
    // Roof acoustic PA speaker clusters + columns + upper/lower truss chords batched into 1 roofDetailMesh
    const spkGeo = new THREE.BoxGeometry(1.1, 0.65, 0.55); spkGeo.rotateX(0.32); roofDetailTmp.push(spkGeo);
    for (let sx = -len * 0.36; sx <= len * 0.36; sx += len * 0.24) {
      roofDetailParts.push({ g: spkGeo, x: sx, y: top - 0.52, z: 0.25 });
    }
    const led = box(len, 0.12, 0.1, ledM); led.position.set(0, top - 0.34, 0.56); led.userData.cbLodMax = 1; gp.add(led); own.push(led.geometry);
    const colGeo = new THREE.CylinderGeometry(0.18, 0.22, top + 0.3, 8); roofDetailTmp.push(colGeo);
    for (let x = -len / 2 + 3; x < len / 2; x += 14) {
      roofDetailParts.push({ g: colGeo, x, y: (top + 0.3) / 2, z: -steps * 1.25 - 0.1 });
    }
    const chGeo = new THREE.BoxGeometry(len, 0.1, 0.1); roofDetailTmp.push(chGeo);
    [top - 0.15, top - 0.85].forEach(y => { roofDetailParts.push({ g: chGeo, x: 0, y, z: -2.9 }); });
    const span = 3.5, nD = Math.max(1, Math.floor(len / span)), dG = new THREE.BoxGeometry(0.08, Math.hypot(span, 0.7), 0.08), tr = new THREE.InstancedMesh(dG, roofM, nD), to = new THREE.Object3D(), ang = Math.atan2(span, 0.7);
    for (let i = 0; i < nD; i++) { to.position.set(-len / 2 + span * (i + 0.5), top - 0.5, -2.9); to.rotation.set(0, 0, (i % 2 ? 1 : -1) * ang); to.updateMatrix(); tr.setMatrixAt(i, to.matrix); }
    tr.instanceMatrix.needsUpdate = true; tr.frustumCulled = false; tr.userData.cbLodMax = 0; gp.add(tr); own.push(dG);
  }
  if (roofDetailParts.length) {
    const roofDetailMesh = new THREE.Mesh(mergeGeos(roofDetailParts), roofM);
    roofDetailMesh.userData.cbLodMax = 1; gp.add(roofDetailMesh); own.push(roofDetailMesh.geometry);
    roofDetailTmp.forEach(tg => tg.dispose());
  }
  const standBox = new THREE.Box3().setFromObject(gp);
  if (!standBox.isEmpty()) {
    registerStadiumSectorV62(`stand-${Math.round(cx)}-${Math.round(cz)}`, gp, standBox.min.x, standBox.min.y, standBox.min.z, standBox.max.x, standBox.max.y, standBox.max.z, 0, true, Math.sin(rotY), Math.cos(rotY));
  }
}
function applyStadiumCustomizationV57(baseSeatHex) {
  const seatPalHex = { classic: baseSeatHex || 0xffffff, blue: 0x6cb4ff, gold: 0xffe066, crimson: 0xff6e7f, emerald: 0x70ecab, neon: 0xd685ff }[settings.stadiumSeatPal || 'classic'];
  const netHex = { white: 0xf4f8ff, gold: 0xffd24a, neon: 0xb8ff3d, cyan: 0x4ef0ff, red: 0xff5e72 }[settings.stadiumNetColor || 'white'] || 0xf4f8ff;
  if (seatPalHex != null) seatMats.forEach(m => m.color.setHex(seatPalHex));
  nets.forEach(n => { if (n.mat) n.mat.color.setHex(netHex); });
}
function applyStadiumStyle() {
  const mode = settings.stadium || 'classic';
  // Lightweight stadium presets: different architecture palettes & biome textures without extra draw calls.
  const palettes = {
    classic: { stand: 0x2c3a66, ad: 0xffffff, seat: 0xffffff, track: 0xffffff },
    arena:   { stand: 0x34476e, ad: 0xc6d6ff, seat: 0xd6e4ff, track: 0xd8e4ff },
    dome:    { stand: 0x4a5170, ad: 0xe6eaff, seat: 0xe8ecff, track: 0xc8d2ea },
    coastal: { stand: 0x1d6a82, ad: 0x8cf0e4, seat: 0xb8f6ee, track: 0xf4dca8 },
    neon:    { stand: 0x3b2a78, ad: 0xc7ff3d, seat: 0xe0c8ff, track: 0x7a65c8 },
    royal:   { stand: 0x4a2d62, ad: 0xffd66b, seat: 0xffe0a0, track: 0xe6b89c },
    desert:  { stand: 0x8a5a3c, ad: 0xffd19b, seat: 0xffd6a8, track: 0xf0c08a },
    winter:  { stand: 0x5a7690, ad: 0xe8f6ff, seat: 0xe8f6ff, track: 0xd2e6f8 }
  };
  const pal = palettes[mode] || palettes.classic;
  standM.color.setHex(pal.stand);
  roofM.color.setHex(pal.stand).multiplyScalar(1.3);
  applyStadiumCustomizationV57(pal.seat);
  if (typeof trackMat !== 'undefined') trackMat.color.setHex(pal.track);
  const nextGroundTex = mode === 'desert' ? groundTexPack.sand : groundTexPack.turf;
  if (nextGroundTex && groundMat.map !== nextGroundTex) { groundMat.map = nextGroundTex; groundMat.needsUpdate = true; }
  groundMat.color.setHex(mode === 'desert' ? 0xd9b77a : mode === 'winter' ? 0xeaf4ff : ENVS[curEnv.tod].ground);
  if (typeof adMat !== 'undefined' && adMat) {
    adMat.color.setHex(pal.ad);
    if (typeof adMat2 !== 'undefined' && adMat2) adMat2.color.setHex(pal.ad);
  }
  if (typeof configureStage5WaterV111 === 'function') {
    configureStage5WaterV111(mode, (typeof curEnv !== 'undefined' && curEnv.tod) || 'day', (typeof curEnv !== 'undefined' && curEnv.weather) || 'clear');
  }
}
let crowdBodies = null, crowdHeads = null, crowdPantsV104 = null, crowdMuzzlesV24 = null, crowdEarsV24 = null, crowdHornsV24 = null, crowdScarvesV24 = null, crowdCapsV104 = null, crowdPopcornV104 = null, crowdDrumsV104 = null;
let crowdInstData = [], _crowdScarfIdxV104 = [], _crowdCapIdxV104 = [], _crowdPopIdxV104 = [], _crowdDrumIdxV104 = [];
let crowdWaveTick = 0, crowdWaveTime = 0, _crowdSettledV104 = true, _crowdLastGoalKeyV104 = -1, _crowdTexPackV103 = null;
const crowdInstObj = new THREE.Object3D();
function _getCrowdCowTexturesV103() {
  if (_crowdTexPackV103) return _crowdTexPackV103;
  // 1. Jersey texture (greyscale-shaded so instanceColor tints cleanly to team kits)
  const jCv = document.createElement('canvas'); jCv.width = 128; jCv.height = 128;
  const jg = jCv.getContext('2d');
  const jGrad = jg.createLinearGradient(0, 0, 0, 128);
  jGrad.addColorStop(0, '#ffffff');
  jGrad.addColorStop(0.55, '#ececec');
  jGrad.addColorStop(1, '#bcbcbc');
  jg.fillStyle = jGrad; jg.fillRect(0, 0, 128, 128);
  jg.fillStyle = 'rgba(255,255,255,0.16)';
  for (let x = 0; x < 128; x += 24) jg.fillRect(x, 0, 10, 128);
  // Crisp collar ring & V-neck placket
  jg.fillStyle = 'rgba(255,255,255,0.95)';
  jg.fillRect(0, 0, 128, 13);
  jg.fillStyle = '#e5dccb';
  jg.beginPath(); jg.moveTo(52, 8); jg.lineTo(76, 8); jg.lineTo(64, 28); jg.closePath(); jg.fill();
  // Bottom jersey hem trim
  jg.fillStyle = 'rgba(0,0,0,0.18)';
  jg.fillRect(0, 114, 128, 14);
  const jerseyTex = new THREE.CanvasTexture(jCv);
  jerseyTex.encoding = THREE.sRGBEncoding;

  // 2. Cow face texture (white base so instanceColor creates Holstein/brown/black coats; u=0.5 faces +Z after rotateY(-pi/2))
  const hCv = document.createElement('canvas'); hCv.width = 128; hCv.height = 128;
  const hg = hCv.getContext('2d');
  hg.fillStyle = '#fcfaf4'; hg.fillRect(0, 0, 128, 128);
  hg.fillStyle = 'rgba(30,28,28,0.68)';
  hg.beginPath(); hg.ellipse(38, 36, 15, 19, -0.32, 0, Math.PI * 2); hg.fill();
  hg.beginPath(); hg.ellipse(96, 46, 13, 15, 0.35, 0, Math.PI * 2); hg.fill();
  hg.beginPath(); hg.ellipse(22, 84, 16, 14, 0.1, 0, Math.PI * 2); hg.fill();
  hg.beginPath(); hg.ellipse(110, 80, 14, 12, -0.2, 0, Math.PI * 2); hg.fill();
  hg.fillStyle = 'rgba(255,252,244,0.88)';
  hg.beginPath(); hg.ellipse(64, 52, 13, 24, 0, 0, Math.PI * 2); hg.fill();
  hg.strokeStyle = 'rgba(25,22,22,0.82)'; hg.lineWidth = 3.2; hg.lineCap = 'round';
  hg.beginPath(); hg.moveTo(42, 46); hg.quadraticCurveTo(49, 41, 56, 46); hg.stroke();
  hg.beginPath(); hg.moveTo(72, 46); hg.quadraticCurveTo(79, 41, 86, 46); hg.stroke();
  [49, 79].forEach(ex => {
    hg.fillStyle = '#ffffff';
    hg.beginPath(); hg.ellipse(ex, 58, 7.6, 8.8, 0, 0, Math.PI * 2); hg.fill();
    hg.fillStyle = '#1b1d22';
    hg.beginPath(); hg.ellipse(ex, 59, 4.8, 5.8, 0, 0, Math.PI * 2); hg.fill();
    hg.fillStyle = '#ffffff';
    hg.beginPath(); hg.arc(ex - 1.8, 56.5, 2.0, 0, Math.PI * 2); hg.fill();
  });
  hg.fillStyle = 'rgba(242,146,164,0.42)';
  hg.beginPath(); hg.ellipse(39, 71, 6.2, 3.8, 0, 0, Math.PI * 2); hg.fill();
  hg.beginPath(); hg.ellipse(89, 71, 6.2, 3.8, 0, 0, Math.PI * 2); hg.fill();
  const headTex = new THREE.CanvasTexture(hCv);
  headTex.encoding = THREE.sRGBEncoding;

  // 3. Cute pink cow muzzle texture
  const mCv = document.createElement('canvas'); mCv.width = 128; mCv.height = 64;
  const mg = mCv.getContext('2d');
  const mGrad = mg.createLinearGradient(0, 0, 0, 64);
  mGrad.addColorStop(0, '#fbc5d0'); mGrad.addColorStop(0.55, '#f29eb0'); mGrad.addColorStop(1, '#d87a90');
  mg.fillStyle = mGrad; mg.fillRect(0, 0, 128, 64);
  mg.fillStyle = '#47252f';
  mg.beginPath(); mg.ellipse(50, 29, 5.2, 7.2, 0.25, 0, Math.PI * 2); mg.fill();
  mg.beginPath(); mg.ellipse(78, 29, 5.2, 7.2, -0.25, 0, Math.PI * 2); mg.fill();
  mg.strokeStyle = 'rgba(92,42,56,0.68)'; mg.lineWidth = 2.6; mg.lineCap = 'round';
  mg.beginPath(); mg.moveTo(46, 46); mg.quadraticCurveTo(64, 54, 82, 46); mg.stroke();
  const muzzleTex = new THREE.CanvasTexture(mCv);
  muzzleTex.encoding = THREE.sRGBEncoding;

  // 4. Red & white striped stadium popcorn bucket texture
  const pCv = document.createElement('canvas'); pCv.width = 128; pCv.height = 64;
  const pg = pCv.getContext('2d');
  pg.fillStyle = '#fff9ee'; pg.fillRect(0, 0, 128, 64);
  pg.fillStyle = '#d92632';
  for (let x = 0; x < 128; x += 16) pg.fillRect(x, 0, 8, 64);
  pg.fillStyle = '#b91c26'; pg.fillRect(0, 0, 128, 7);
  pg.fillStyle = '#facc15'; pg.fillRect(0, 24, 128, 12);
  const popcornTex = new THREE.CanvasTexture(pCv);
  popcornTex.encoding = THREE.sRGBEncoding;

  // 5. Classic stadium fan drum texture (rim + criss-cross cords)
  const dCv = document.createElement('canvas'); dCv.width = 128; dCv.height = 64;
  const dg = dCv.getContext('2d');
  dg.fillStyle = '#b91c28'; dg.fillRect(0, 0, 128, 64);
  dg.fillStyle = '#e5e7eb'; dg.fillRect(0, 0, 128, 9); dg.fillRect(0, 55, 128, 9);
  dg.strokeStyle = '#f8f0dc'; dg.lineWidth = 3;
  dg.beginPath();
  for (let x = 0; x <= 128; x += 16) { dg.moveTo(x, 9); dg.lineTo(x + 8, 55); dg.lineTo(x + 16, 9); }
  dg.stroke();
  const drumTex = new THREE.CanvasTexture(dCv);
  drumTex.encoding = THREE.sRGBEncoding;

  _crowdTexPackV103 = { jerseyTex, headTex, muzzleTex, popcornTex, drumTex };
  return _crowdTexPackV103;
}
function _buildCrowdCowGeosV103() {
  // 1. Tailored jersey upper torso + natural tucked sleeves + forearms reaching forward (ZERO T-pose or blob spheres!)
  const torso = new THREE.CylinderGeometry(0.195, 0.222, 0.45, 10);
  torso.scale(1.10, 1.0, 0.76);
  const slvL = new THREE.CylinderGeometry(0.066, 0.058, 0.17, 7); slvL.rotateZ(0.14); slvL.rotateX(-0.22);
  const slvR = new THREE.CylinderGeometry(0.066, 0.058, 0.17, 7); slvR.rotateZ(-0.14); slvR.rotateX(-0.22);
  const armL = new THREE.CylinderGeometry(0.054, 0.046, 0.20, 6); armL.rotateX(1.12); armL.rotateZ(-0.28);
  const armR = new THREE.CylinderGeometry(0.054, 0.046, 0.20, 6); armR.rotateX(1.12); armR.rotateZ(0.28);
  const bodyGeo = mergeGeos([
    { g: torso, x: 0, y: -0.025, z: 0 },
    { g: slvL, x: -0.215, y: 0.075, z: 0.02 },
    { g: slvR, x: 0.215, y: 0.075, z: 0.02 },
    { g: armL, x: -0.18, y: -0.035, z: 0.13 },
    { g: armR, x: 0.18, y: -0.035, z: 0.13 }
  ]);
  torso.dispose(); slvL.dispose(); slvR.dispose(); armL.dispose(); armR.dispose();

  // 2. Properly seated lower body (hips/shorts on step + thighs forward + vertical shins over bench front + boots!)
  const hips = new THREE.BoxGeometry(0.41, 0.125, 0.26);
  const thighL = new THREE.CylinderGeometry(0.072, 0.068, 0.28, 7); thighL.rotateX(Math.PI * 0.5);
  const thighR = thighL.clone();
  const shinL = new THREE.CylinderGeometry(0.064, 0.054, 0.28, 7);
  const shinR = shinL.clone();
  const bootL = new THREE.BoxGeometry(0.105, 0.072, 0.16);
  const bootR = bootL.clone();
  const pantsGeo = mergeGeos([
    { g: hips, x: 0, y: 0.07, z: 0.0 },
    { g: thighL, x: -0.115, y: 0.085, z: 0.155 },
    { g: thighR, x: 0.115, y: 0.085, z: 0.155 },
    { g: shinL, x: -0.115, y: -0.055, z: 0.28 },
    { g: shinR, x: 0.115, y: -0.055, z: 0.28 },
    { g: bootL, x: -0.115, y: -0.19, z: 0.325 },
    { g: bootR, x: 0.115, y: -0.19, z: 0.325 }
  ]);
  hips.dispose(); thighL.dispose(); thighR.dispose(); shinL.dispose(); shinR.dispose(); bootL.dispose(); bootR.dispose();

  // 3. Sculpted friendly rounded cow head (u=0.5 rotated onto +Z front)
  const headGeo = new THREE.SphereGeometry(0.195, 10, 8);
  headGeo.scale(1.06, 0.95, 1.02);
  headGeo.rotateY(-Math.PI * 0.5);

  // 4. Cute wide rounded cow muzzle (u=0.5 rotated onto +Z front)
  const muzzleGeo = new THREE.SphereGeometry(0.14, 8, 6);
  muzzleGeo.scale(1.18, 0.72, 0.76);
  muzzleGeo.rotateY(-Math.PI * 0.5);

  // 5. Merged dual curved cow horns (1 instance per spectator!)
  const hSegA = new THREE.CylinderGeometry(0.031, 0.046, 0.10, 5);
  const hSegB = new THREE.ConeGeometry(0.030, 0.11, 5);
  const hL1 = hSegA.clone(); hL1.rotateZ(0.68);
  const hL2 = hSegB.clone(); hL2.rotateZ(0.22);
  const hR1 = hSegA.clone(); hR1.rotateZ(-0.68);
  const hR2 = hSegB.clone(); hR2.rotateZ(-0.22);
  const hornPairGeo = mergeGeos([
    { g: hL1, x: -0.13, y: 0.02, z: -0.02 },
    { g: hL2, x: -0.175, y: 0.10, z: -0.015 },
    { g: hR1, x: 0.13, y: 0.02, z: -0.02 },
    { g: hR2, x: 0.175, y: 0.10, z: -0.015 }
  ]);
  hSegA.dispose(); hSegB.dispose(); hL1.dispose(); hL2.dispose(); hR1.dispose(); hR2.dispose();

  // 6. Merged dual leaf-shaped drooping cow ears (1 instance per spectator!)
  const eBase = new THREE.SphereGeometry(0.075, 6, 5);
  eBase.scale(1.36, 0.46, 0.68);
  const eL = eBase.clone(); eL.rotateZ(0.38); eL.rotateY(0.22);
  const eR = eBase.clone(); eR.rotateZ(-0.38); eR.rotateY(-0.22);
  const earPairGeo = mergeGeos([
    { g: eL, x: -0.23, y: 0.0, z: 0.0 },
    { g: eR, x: 0.23, y: 0.0, z: 0.0 }
  ]);
  eBase.dispose(); eL.dispose(); eR.dispose();

  // 7. Cozy team scarf wrap + hanging front tail
  const sCollar = new THREE.CylinderGeometry(0.175, 0.19, 0.07, 8);
  sCollar.scale(1.10, 1.0, 0.94);
  const sTail = new THREE.BoxGeometry(0.08, 0.20, 0.04); sTail.rotateX(-0.18);
  const scarfGeo = mergeGeos([
    { g: sCollar, x: 0, y: 0.02, z: 0.0 },
    { g: sTail, x: 0.075, y: -0.085, z: 0.18 }
  ]);
  sCollar.dispose(); sTail.dispose();

  // 8. Team baseball cap (crown dome + curved visor brim)
  const capDome = new THREE.SphereGeometry(0.175, 9, 5, 0, Math.PI * 2, 0, Math.PI * 0.56);
  capDome.scale(1.06, 0.80, 1.04);
  const capBrim = new THREE.BoxGeometry(0.24, 0.026, 0.15); capBrim.rotateX(0.10);
  const capGeo = mergeGeos([
    { g: capDome, x: 0, y: 0.0, z: 0 },
    { g: capBrim, x: 0, y: 0.015, z: 0.19 }
  ]);
  capDome.dispose(); capBrim.dispose();

  // 9. Striped stadium popcorn bucket + overflowing warm golden popcorn top
  const pCup = new THREE.CylinderGeometry(0.115, 0.085, 0.22, 8);
  const pPuff = new THREE.DodecahedronGeometry(0.056, 0);
  const popcornBucketGeo = pCup;
  const popcornTopGeo = mergeGeos([
    { g: pPuff, x: 0.0, y: 0.125, z: 0.0 },
    { g: pPuff, x: -0.052, y: 0.115, z: 0.032 },
    { g: pPuff, x: 0.052, y: 0.115, z: 0.028 },
    { g: pPuff, x: -0.032, y: 0.118, z: -0.048 },
    { g: pPuff, x: 0.040, y: 0.120, z: -0.040 }
  ]);
  pPuff.dispose();

  // 10. Stadium fan drum (side cylinder + cream drumhead + drumsticks)
  const drumShellGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.17, 12);
  const dHead = new THREE.CylinderGeometry(0.168, 0.168, 0.018, 12);
  const dStickA = new THREE.CylinderGeometry(0.011, 0.011, 0.26, 5); dStickA.rotateZ(Math.PI * 0.45); dStickA.rotateY(0.45);
  const dStickB = new THREE.CylinderGeometry(0.011, 0.011, 0.26, 5); dStickB.rotateZ(-Math.PI * 0.45); dStickB.rotateY(-0.45);
  const drumTopGeo = mergeGeos([
    { g: dHead, x: 0, y: 0.088, z: 0 },
    { g: dStickA, x: -0.03, y: 0.115, z: 0.02 },
    { g: dStickB, x: 0.03, y: 0.115, z: -0.02 }
  ]);
  dHead.dispose(); dStickA.dispose(); dStickB.dispose();

  return { bodyGeo, pantsGeo, headGeo, muzzleGeo, hornPairGeo, earPairGeo, scarfGeo, capGeo, popcornBucketGeo, popcornTopGeo, drumShellGeo, drumTopGeo };
}
let crowdPopTopV104 = null, crowdDrumTopV104 = null;
function _writeSpectatorPoseV104(i, standAmt, bounceY) {
  const d = crowdInstData[i]; if (!d) return;
  const sc = d.scale, yR = d.rot + Math.sin(d.ph) * 0.08, ch = Math.cos(yR), sh = Math.sin(yR);
  const standY = standAmt * 0.22 * sc + bounceY * sc;
  const cheerTilt = -standAmt * 0.06 - bounceY * 0.28;
  const obj = crowdInstObj, nod = 0.05 + cheerTilt * 0.5;
  obj.scale.set(sc, sc, sc);

  // Jersey upper torso (hem sits flush with pants waist both seated & standing!)
  obj.position.set(d.x, d.y + 0.33 * sc + standY, d.z); obj.rotation.set(cheerTilt, yR, 0); obj.updateMatrix();
  crowdBodies.setMatrixAt(i, obj.matrix);

  // Seated pants & legs (track torso rise closely so waist never separates when cheering!)
  if (crowdPantsV104) {
    obj.scale.set(sc, sc * (1 + standAmt * 0.24), sc * (1 - standAmt * 0.26));
    obj.position.set(d.x, d.y + 0.015 * sc + standY * 0.82, d.z); obj.rotation.set(0, yR, 0); obj.updateMatrix();
    crowdPantsV104.setMatrixAt(i, obj.matrix);
    obj.scale.set(sc, sc, sc);
  }

  // Head + muzzle + horns + ears
  const hx = d.x + 0.025 * sh * sc, hy = d.y + 0.69 * sc + standY, hz_ = d.z + 0.025 * ch * sc;
  obj.position.set(hx, hy, hz_); obj.rotation.set(nod, yR, Math.sin(d.ph * 1.7 + bounceY * 8) * 0.05); obj.updateMatrix();
  crowdHeads.setMatrixAt(i, obj.matrix);
  if (crowdMuzzlesV24) {
    obj.position.set(hx + 0.16 * sh * sc, hy - 0.05 * sc, hz_ + 0.16 * ch * sc); obj.rotation.set(nod, yR, 0); obj.updateMatrix();
    crowdMuzzlesV24.setMatrixAt(i, obj.matrix);
  }
  if (crowdHornsV24) {
    obj.position.set(hx, hy + 0.145 * sc, hz_); obj.rotation.set(nod - 0.10, yR, 0); obj.updateMatrix();
    crowdHornsV24.setMatrixAt(i, obj.matrix);
  }
  if (crowdEarsV24) {
    obj.position.set(hx, hy + 0.03 * sc, hz_); obj.rotation.set(nod, yR, 0); obj.updateMatrix();
    crowdEarsV24.setMatrixAt(i, obj.matrix);
  }
  if (d.scarfSlot >= 0 && crowdScarvesV24) {
    obj.position.set(d.x, d.y + 0.52 * sc + standY, d.z); obj.rotation.set(cheerTilt * 0.5, yR, 0); obj.updateMatrix();
    crowdScarvesV24.setMatrixAt(d.scarfSlot, obj.matrix);
  }
  if (d.capSlot >= 0 && crowdCapsV104) {
    obj.position.set(hx, hy + 0.105 * sc, hz_); obj.rotation.set(nod - 0.05, yR, 0); obj.updateMatrix();
    crowdCapsV104.setMatrixAt(d.capSlot, obj.matrix);
  }
  if (d.popSlot >= 0 && crowdPopcornV104) {
    const px = d.x + 0.22 * sh * sc, py = d.y + 0.28 * sc + standY + bounceY * 0.25 * sc, pz = d.z + 0.22 * ch * sc;
    obj.position.set(px, py, pz); obj.rotation.set(cheerTilt * 0.4, yR, 0); obj.updateMatrix();
    crowdPopcornV104.setMatrixAt(d.popSlot, obj.matrix);
    if (crowdPopTopV104) crowdPopTopV104.setMatrixAt(d.popSlot, obj.matrix);
  }
  if (d.drumSlot >= 0 && crowdDrumsV104) {
    const dx = d.x + 0.23 * sh * sc, dy = d.y + 0.29 * sc + standY + bounceY * 0.18 * sc, dz = d.z + 0.23 * ch * sc;
    obj.position.set(dx, dy, dz); obj.rotation.set(0.18 + cheerTilt * 0.3, yR, 0); obj.updateMatrix();
    crowdDrumsV104.setMatrixAt(d.drumSlot, obj.matrix);
    if (crowdDrumTopV104) crowdDrumTopV104.setMatrixAt(d.drumSlot, obj.matrix);
  }
}
function updateCrowdAnimV104(dt) {
  if (!crowdBodies || !crowdInstData.length) return;
  const cheering = (state === 'goal' || state === 'outro' || (state === 'pens' && typeof penCheerT !== 'undefined' && penCheerT > 0));
  if (!cheering && _crowdSettledV104) return;
  // Throttle slightly during celebrations for rock-solid FPS
  crowdWaveTick++;
  if (crowdWaveTick < ((IS_TOUCH || __cbIsSoftwareGl) ? 6 : 4)) return;
  const step = Math.min(3.5, crowdWaveTick * Math.max(0.5, dt || 1));
  crowdWaveTick = 0;
  crowdWaveTime += step * 0.11;
  let allSettled = true;
  const n = crowdInstData.length;
  for (let i = 0; i < n; i++) {
    const d = crowdInstData[i];
    const isHappy = cheering && (state === 'outro' || d.fan === lastScorer || d.side >= 2);
    const wantStand = isHappy ? 1.0 : (cheering ? 0.10 : 0.0);
    const rate = wantStand > (d.standAmt || 0) ? 0.24 : 0.14;
    const prevS = d.standAmt || 0;
    const nextS = prevS + (wantStand - prevS) * Math.min(1, rate * step);
    d.standAmt = Math.abs(nextS - wantStand) < 0.01 ? wantStand : nextS;
    const bounceY = isHappy && d.standAmt > 0.2 ? Math.abs(Math.sin(crowdWaveTime * 1.6 + d.ph * 2.1)) * 0.19 * d.standAmt : 0;
    if (d.standAmt > 0.005 || prevS > 0.005 || bounceY > 0.004) {
      _writeSpectatorPoseV104(i, d.standAmt, bounceY);
      if (d.standAmt !== wantStand || bounceY > 0.004) allSettled = false;
    }
  }
  if (!allSettled || cheering || !_crowdSettledV104) {
    const dirtyMeshes = [crowdBodies, crowdPantsV104, crowdHeads, crowdMuzzlesV24, crowdHornsV24, crowdEarsV24, crowdScarvesV24, crowdCapsV104, crowdPopcornV104, crowdPopTopV104, crowdDrumsV104, crowdDrumTopV104];
    for (let mi = 0; mi < dirtyMeshes.length; mi++) {
      if (dirtyMeshes[mi]) dirtyMeshes[mi].instanceMatrix.needsUpdate = true;
    }
  }
  _crowdSettledV104 = !cheering && allSettled;
}
function buildCrowdInstances(root, E, outer, fill) {
  crowdInstData = []; _crowdScarfIdxV104 = []; _crowdCapIdxV104 = []; _crowdPopIdxV104 = []; _crowdDrumIdxV104 = [];
  crowdBodies = crowdHeads = crowdPantsV104 = crowdMuzzlesV24 = crowdEarsV24 = crowdHornsV24 = crowdScarvesV24 = crowdCapsV104 = crowdPopcornV104 = crowdPopTopV104 = crowdDrumsV104 = crowdDrumTopV104 = null;
  _crowdSettledV104 = true;
  if (typeof _crowdLodKeyV103 !== 'undefined') _crowdLodKeyV103 = '';
  if (fill <= 0) return;
  const budget = __cbIsSoftwareGl ? 380 : 780;
  const isCoastal = (settings.stadium || 'classic') === 'coastal';
  const sides = isCoastal ? [
    {cx:0,cz:-hz-3,rot:0,len:outer*2,steps:3,w:0.44},
    {cx:0,cz:hz+3,rot:Math.PI,len:outer*2,steps:8,w:0.30},
    {cx:-E,cz:0,rot:Math.PI/2,len:fieldD+6,steps:8,w:0.26}
  ] : [
    {cx:0,cz:-hz-3,rot:0,len:outer*2,steps:10,w:0.56},
    {cx:0,cz:hz+3,rot:Math.PI,len:outer*2,steps:8,w:0.14},
    {cx:E,cz:0,rot:-Math.PI/2,len:fieldD+6,steps:8,w:0.15},
    {cx:-E,cz:0,rot:Math.PI/2,len:fieldD+6,steps:8,w:0.15}
  ];
  const pickList=[];
  sides.forEach((sd,si)=>{
    const cols=Math.max(12,Math.floor(sd.len/(__cbIsSoftwareGl?.86:.56)));
    const railCount=Math.max(2,Math.floor(sd.len/13));
    const railXs=[];
    for(let ri=0;ri<railCount;ri++) railXs.push(-sd.len*0.40+(railCount>1?ri*((sd.len*0.80)/(railCount-1)):0));
    const vomRow=Math.floor(sd.steps*0.45);
    const local=[];
    for(let row=0;row<sd.steps;row++) for(let col=0;col<cols;col++) {
      if (_fxRandV72()>Math.min(.99,fill+0.26)) continue;
      const lx=-sd.len/2+(col+.5)*sd.len/cols+(_fxRandV72()-.5)*.10, lz=-row*1.25+0.04;
      if (si===0 && Math.abs(lx)<3.8 && row<5) continue;
      if (si===0 && row<=1 && Math.abs(Math.abs(lx)-6.5)<2.65) continue;
      if (railXs.some(rx=>Math.abs(lx-rx)<0.85)) continue;
      if (row>=vomRow-1 && row<=vomRow+2 && Math.abs(Math.abs(lx)-sd.len*0.28)<1.65) continue;
      const wx0=sd.cx+Math.cos(sd.rot)*lx+Math.sin(sd.rot)*lz, wz0=sd.cz-Math.sin(sd.rot)*lx+Math.cos(sd.rot)*lz;
      local.push({x:wx0,z:wz0,y:.7*(row+1),row,scale:.82+_fxRandV72()*.28,ph:_fxRandV72()*6.28,side:si,rot:sd.rot,fan:si<2?si:(_fxRandV72()<.5?0:1),look:0,standAmt:0,scarfSlot:-1,capSlot:-1,popSlot:-1,drumSlot:-1,sector:Math.floor(col/Math.max(1,cols/4))});
    }
    for(let i=local.length-1;i>0;i--){const j=(_fxRandV72()*(i+1))|0;[local[i],local[j]]=[local[j],local[i]];}
    const take=Math.min(local.length,Math.round(budget*sd.w));
    for(let i=0;i<take;i++) pickList.push(local[i]);
  });
  crowdInstData=pickList.slice(0,budget);
  if(!crowdInstData.length) return;
  const texPack = _getCrowdCowTexturesV103();
  const geos = _buildCrowdCowGeosV103();
  const _crowdFabPackV106 = typeof getProcSurfacePackV106 === 'function' ? getProcSurfacePackV106('fabric', 128, 2, 2, 0.55, 0.05, 0.0) : null;
  const mat = new THREE.MeshPhongMaterial({ color: 0xffffff, map: texPack.jerseyTex, specular: 0x14181e, shininess: 4 });
  if (_crowdFabPackV106) {
    if (typeof registerNormalMapTargetV106 === 'function') registerNormalMapTargetV106(mat, _crowdFabPackV106.normalTex, 0.14, 0.14);
    if (typeof registerRoughnessMapTargetV107 === 'function') registerRoughnessMapTargetV107(mat, _crowdFabPackV106);
  }
  const pantsMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const headMat = new THREE.MeshLambertMaterial({ color: 0xffffff, map: texPack.headTex });
  const earMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const muzzleMat = new THREE.MeshLambertMaterial({ color: 0xffffff, map: texPack.muzzleTex });
  const hornMat = new THREE.MeshLambertMaterial({ color: 0xf4e8cb });
  const scarfMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const capMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const popMat = new THREE.MeshLambertMaterial({ color: 0xffffff, map: texPack.popcornTex });
  const popTopMat = new THREE.MeshLambertMaterial({ color: 0xfde68a });
  const drumMat = new THREE.MeshLambertMaterial({ color: 0xffffff, map: texPack.drumTex });
  const drumTopMat = new THREE.MeshLambertMaterial({ color: 0xf6eedb });

  const n = crowdInstData.length;
  // Assign tasteful mutually-exclusive random accessories
  for (let i = 0; i < n; i++) {
    const d = crowdInstData[i];
    if (_fxRandV72() < 0.42) { d.scarfSlot = _crowdScarfIdxV104.length; _crowdScarfIdxV104.push(i); }
    if (_fxRandV72() < 0.24) { d.capSlot = _crowdCapIdxV104.length; _crowdCapIdxV104.push(i); }
    const propRoll = _fxRandV72();
    if (propRoll < 0.17) { d.popSlot = _crowdPopIdxV104.length; _crowdPopIdxV104.push(i); }
    else if (propRoll < 0.27) { d.drumSlot = _crowdDrumIdxV104.length; _crowdDrumIdxV104.push(i); }
  }

  crowdBodies = new THREE.InstancedMesh(geos.bodyGeo, mat, n);
  crowdPantsV104 = new THREE.InstancedMesh(geos.pantsGeo, pantsMat, n);
  crowdHeads = new THREE.InstancedMesh(geos.headGeo, headMat, n);
  const crowdMuzzles = new THREE.InstancedMesh(geos.muzzleGeo, muzzleMat, n); crowdMuzzlesV24 = crowdMuzzles;
  const crowdHorns = new THREE.InstancedMesh(geos.hornPairGeo, hornMat, n); crowdHornsV24 = crowdHorns;
  const crowdEars = new THREE.InstancedMesh(geos.earPairGeo, earMat, n); crowdEarsV24 = crowdEars;
  const meshes = [crowdBodies, crowdPantsV104, crowdHeads, crowdMuzzles, crowdHorns, crowdEars];

  if (_crowdScarfIdxV104.length) { crowdScarvesV24 = new THREE.InstancedMesh(geos.scarfGeo, scarfMat, _crowdScarfIdxV104.length); meshes.push(crowdScarvesV24); }
  if (_crowdCapIdxV104.length) { crowdCapsV104 = new THREE.InstancedMesh(geos.capGeo, capMat, _crowdCapIdxV104.length); meshes.push(crowdCapsV104); }
  if (_crowdPopIdxV104.length) {
    crowdPopcornV104 = new THREE.InstancedMesh(geos.popcornBucketGeo, popMat, _crowdPopIdxV104.length);
    crowdPopTopV104 = new THREE.InstancedMesh(geos.popcornTopGeo, popTopMat, _crowdPopIdxV104.length);
    meshes.push(crowdPopcornV104, crowdPopTopV104);
  }
  if (_crowdDrumIdxV104.length) {
    crowdDrumsV104 = new THREE.InstancedMesh(geos.drumShellGeo, drumMat, _crowdDrumIdxV104.length);
    crowdDrumTopV104 = new THREE.InstancedMesh(geos.drumTopGeo, drumTopMat, _crowdDrumIdxV104.length);
    meshes.push(crowdDrumsV104, crowdDrumTopV104);
  }

  meshes.forEach(m => m.instanceMatrix.setUsage(THREE.DynamicDrawUsage));
  const color = new THREE.Color(), headCol = new THREE.Color(), pantsCol = new THREE.Color(), scarfCol = new THREE.Color(), capCol = new THREE.Color();
  const coats = [0xfcf8ef, 0xf2e8d5, 0xd8b48a, 0xa8764c, 0x705442, 0x4b3f39];
  const trousers = [0x1e293b, 0x26416b, 0x374151, 0x475569, 0x5c4b3b, 0x3f4e3c, 0x27272a, 0x52525b, 0x3b4d63];

  for (let i = 0; i < n; i++) {
    const d = crowdInstData[i];
    // Realistic mixed stadium crowd: team primary + secondary + retro white/dark + casual jackets/hoodies!
    const roleRoll = _fxRandV72();
    if (d.side === 0) {
      d.kitRole = roleRoll < 0.40 ? 'home1' : roleRoll < 0.56 ? 'home2' : roleRoll < 0.62 ? 'white' : roleRoll < 0.66 ? 'dark' : 'casual';
    } else if (d.side === 1) {
      d.kitRole = roleRoll < 0.40 ? 'away1' : roleRoll < 0.56 ? 'away2' : roleRoll < 0.62 ? 'white' : roleRoll < 0.66 ? 'dark' : 'casual';
    } else {
      d.kitRole = roleRoll < 0.24 ? 'home1' : roleRoll < 0.34 ? 'home2' : roleRoll < 0.58 ? 'away1' : roleRoll < 0.68 ? 'away2' : roleRoll < 0.74 ? 'white' : 'casual';
    }
    d.casualHex = _CROWD_CASUAL_PAL_V105[(_fxRandV72() * _CROWD_CASUAL_PAL_V105.length) | 0];
    d.casualAccHex = _CROWD_CASUAL_PAL_V105[(_fxRandV72() * _CROWD_CASUAL_PAL_V105.length) | 0];
    d.accMode = (_fxRandV72() * 4) | 0;
    d.capMode = (_fxRandV72() * 4) | 0;
    d.shadeH = (_fxRandV72() - 0.5) * 0.05;
    d.shadeS = (_fxRandV72() - 0.5) * 0.16;
    d.shadeL = (_fxRandV72() - 0.5) * 0.16;

    _applyCrowdFanPaletteV105(d, specCols[0], specCols2[0], specCols[1], specCols2[1], color, scarfCol, capCol);
    d.color = color.getHex();
    crowdBodies.setColorAt(i, color);

    pantsCol.setHex(trousers[(_fxRandV72() * trousers.length) | 0]);
    crowdPantsV104.setColorAt(i, pantsCol);

    const coatHex = coats[(_fxRandV72() * coats.length) | 0];
    d.headColor = coatHex; headCol.setHex(coatHex);
    crowdHeads.setColorAt(i, headCol);
    crowdEars.setColorAt(i, headCol);

    if (d.scarfSlot >= 0 && crowdScarvesV24) crowdScarvesV24.setColorAt(d.scarfSlot, scarfCol);
    if (d.capSlot >= 0 && crowdCapsV104) crowdCapsV104.setColorAt(d.capSlot, capCol);
    _writeSpectatorPoseV104(i, 0, 0);
  }
  meshes.forEach(m => {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false;
    if (m.geometry && !m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
    root.add(m);
  });
  root.userData.own.push(
    geos.bodyGeo, geos.pantsGeo, geos.headGeo, geos.muzzleGeo, geos.hornPairGeo, geos.earPairGeo,
    geos.scarfGeo, geos.capGeo, geos.popcornBucketGeo, geos.popcornTopGeo, geos.drumShellGeo, geos.drumTopGeo,
    mat, pantsMat, headMat, earMat, muzzleMat, hornMat, scarfMat, capMat, popMat, popTopMat, drumMat, drumTopMat
  );
}
function poseCrowd() {}
function buildStands() {
  _opaqueMenuRendered = false;
  if (typeof pruneShadowReceiversByTagV108 === 'function') pruneShadowReceiversByTagV108('_standShadowRec');
  if (standRoot) {
    for (let i = _stadiumSectorsV62.length - 1; i >= 0; i--) {
      if (_stadiumSectorsV62[i].id.startsWith('stand-')) _stadiumSectorsV62.splice(i, 1);
    }
    (standRoot.userData.own || []).forEach(o => o.dispose && o.dispose()); scene.remove(standRoot);
  }
  seatMats.length = 0; standRoot = new THREE.Group(); scene.add(standRoot); standRoot.userData.own = [];
  const isCoastal = (settings.stadium || 'classic') === 'coastal';
  const f = [0, 0.3, 0.62, 0.85][effCrowd()], E = hx + gDepth + 3.6, outer = E + 4.4;
  buildStand(standRoot, 0, -hz - 3, 0, outer * 2, isCoastal ? 3 : 10, !isCoastal);
  buildStand(standRoot, 0, hz + 3, Math.PI, outer * 2, 8, false);
  if (!isCoastal) buildStand(standRoot, E, 0, -Math.PI / 2, fieldD + 6, 8, false);
  buildStand(standRoot, -E, 0, Math.PI / 2, fieldD + 6, 8, false);
  // Batched corner bowl retaining walls + parapet coping sealing all stand joints seamlessly (2 draw calls)
  {
    const cBlockN = new THREE.BoxGeometry(12.2, 9.6, 13.4);
    const cBlockS = new THREE.BoxGeometry(12.2, 8.2, 11.4);
    const cCopingN = new THREE.BoxGeometry(12.6, 0.44, 13.8);
    const cCopingS = new THREE.BoxGeometry(12.6, 0.44, 11.8);
    const cornersN = isCoastal ? [
      [-(outer + 1.8), -(hz + 9.2)]
    ] : [
      [-(outer + 1.8), -(hz + 9.2)],
      [outer + 1.8, -(hz + 9.2)]
    ];
    const cornersS = isCoastal ? [
      [-(outer + 1.8), hz + 8.0]
    ] : [
      [-(outer + 1.8), hz + 8.0],
      [outer + 1.8, hz + 8.0]
    ];
    const cWallParts = [
      ...cornersN.map(([x, z]) => ({ g: cBlockN, x, y: 4.8, z })),
      ...cornersS.map(([x, z]) => ({ g: cBlockS, x, y: 4.1, z }))
    ];
    const cCopParts = [
      ...cornersN.map(([x, z]) => ({ g: cCopingN, x, y: 9.76, z })),
      ...cornersS.map(([x, z]) => ({ g: cCopingS, x, y: 8.36, z }))
    ];
    const cWallMesh = new THREE.Mesh(mergeGeos(cWallParts), standM);
    {
      const pa = cWallMesh.geometry.attributes.position.array, uv2 = new Float32Array((pa.length / 3) * 2);
      for (let vi = 0; vi < pa.length; vi += 3) {
        const k = (vi / 3) * 2;
        uv2[k] = 0.5;
        uv2[k + 1] = Math.max(0, Math.min(1, pa[vi + 1] / 9.6));
      }
      cWallMesh.geometry.setAttribute('uv2', new THREE.BufferAttribute(uv2, 2));
    }
    // Architectural fascia bands & cornice trim so sealed corners read as sleek modern bowl concrete (1 extra draw call)
    const bandN = new THREE.BoxGeometry(12.5, 0.36, 13.7), bandS = new THREE.BoxGeometry(12.5, 0.36, 11.7);
    const trimParts = [
      ...cCopParts,
      ...cornersN.flatMap(([x, z]) => [{ g: bandN, x, y: 6.4, z }, { g: bandN, x, y: 3.2, z }]),
      ...cornersS.flatMap(([x, z]) => [{ g: bandS, x, y: 5.4, z }, { g: bandS, x, y: 2.7, z }])
    ];
    const cCopingMesh = new THREE.Mesh(mergeGeos(trimParts), roofM);
    cWallMesh.userData._standShadowRec = true;
    if (typeof registerShadowReceiverV108 === 'function') registerShadowReceiverV108(cWallMesh);
    if (typeof registerShadowCasterV108 === 'function') registerShadowCasterV108(cWallMesh);
    cBlockN.dispose(); cBlockS.dispose(); cCopingN.dispose(); cCopingS.dispose(); bandN.dispose(); bandS.dispose();
    standRoot.add(cWallMesh, cCopingMesh);
    standRoot.userData.own.push(cWallMesh.geometry, cCopingMesh.geometry);
  }
  buildCrowdInstances(standRoot, E, outer, f);
  applyStadiumStyle();
  freezeStatic(standRoot);
  syncStadiumSectorIndexV62();
}
function refreshSpectatorTeams(tA, tB) {
  const c1A = tA.c1, c2A = tA.c2 !== undefined ? tA.c2 : 0xf8fafc;
  const c1B = tB.c1, c2B = tB.c2 !== undefined ? tB.c2 : 0xf8fafc;
  specCols[0] = c1A; specCols2[0] = c2A;
  specCols[1] = c1B; specCols2[1] = c2B;
  if (crowdBodies && crowdHeads) {
    const col = new THREE.Color(), scarfCol = new THREE.Color(), capCol = new THREE.Color();
    for (let i = 0; i < crowdInstData.length; i++) {
      const d = crowdInstData[i];
      _applyCrowdFanPaletteV105(d, c1A, c2A, c1B, c2B, col, scarfCol, capCol);
      d.color = col.getHex();
      crowdBodies.setColorAt(i, col);
      if (d.scarfSlot >= 0 && crowdScarvesV24) crowdScarvesV24.setColorAt(d.scarfSlot, scarfCol);
      if (d.capSlot >= 0 && crowdCapsV104) crowdCapsV104.setColorAt(d.capSlot, capCol);
    }
    if (crowdBodies.instanceColor) crowdBodies.instanceColor.needsUpdate = true;
    if (crowdScarvesV24 && crowdScarvesV24.instanceColor) crowdScarvesV24.instanceColor.needsUpdate = true;
    if (crowdCapsV104 && crowdCapsV104.instanceColor) crowdCapsV104.instanceColor.needsUpdate = true;
    if (typeof _crowdLodKeyV103 !== 'undefined') _crowdLodKeyV103 = '';
  }
  goalMats[0].color.setHex(tA.c1); goalMats[1].color.setHex(tB.c1);
}


// ================== v24: focused cow/stadium/ball-boundary fixes ==================
// The tunnel is created in scene space after the stadium objects are scaled. Keep it aligned to the selected pitch size.
const _ensureTunnelV24 = ensureTunnelEntrance;
ensureTunnelEntrance = function(){
  _ensureTunnelV24();
  if (_tunnelObjV83) _tunnelObjV83.visible = false;
};

// Shared city facade window-grid CanvasTexture updated dynamically for Day / Dusk / Night
let _cityMatV115 = null, _cityGlowTexDayV115 = null, _cityGlowTexNightV115 = null, _cityLampGlowMatV115 = null, _cityBeaconMatV115 = null;
function _makeCityFacadeTexV115(isNight) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = isNight ? '#0e1624' : '#3a485e';
  ctx.fillRect(0, 0, 256, 512);
  // Subtle concrete/glass vertical curtain mullions
  for (let x = 0; x < 256; x += 32) {
    ctx.fillStyle = isNight ? 'rgba(0,0,0,0.28)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(x, 0, 3, 512);
  }
  let s = isNight ? 9137 : 4219;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let row = 0; row < 28; row++) {
    const wy = 10 + row * 18;
    // Floor slab ledge
    ctx.fillStyle = isNight ? '#080e18' : '#2c3749';
    ctx.fillRect(0, wy - 4, 256, 3);
    for (let col = 0; col < 10; col++) {
      const wx = 8 + col * 24;
      const roll = r();
      if (isNight) {
        if (roll < 0.34) ctx.fillStyle = roll < 0.14 ? '#ffe099' : (roll < 0.25 ? '#ffbe6b' : '#b8e0ff');
        else if (roll < 0.42) ctx.fillStyle = '#334d6e';
        else ctx.fillStyle = '#090f1a';
      } else {
        ctx.fillStyle = roll < 0.25 ? '#7aa4cc' : (roll < 0.60 ? '#5c82a8' : '#4a6b8c');
      }
      ctx.fillRect(wx, wy, 15, 11);
      if (!isNight && roll < 0.35) {
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(wx, wy, 15, 3);
      }
    }
  }
  const tx = new THREE.CanvasTexture(cv);
  tx.wrapS = THREE.RepeatWrapping; tx.wrapT = THREE.RepeatWrapping;
  tx.encoding = THREE.sRGBEncoding;
  return tx;
}
function _makeTunnelSignTexV115() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, 512, 96);
  ctx.fillStyle = '#b8ff3d'; ctx.fillRect(0, 0, 512, 8); ctx.fillRect(0, 88, 512, 8);
  ctx.fillStyle = '#f8fafc'; ctx.font = '900 42px Arial, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('COWBALL ARENA', 256, 49);
  const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding;
  return tx;
}
function syncCityLightsV115(tod, weather) {
  if (!_cityMatV115) return;
  const isN = tod === 'night', isD = tod === 'dusk';
  const tex = (isN || isD) ? _cityGlowTexNightV115 : _cityGlowTexDayV115;
  if (_cityMatV115.map !== tex) { _cityMatV115.map = tex; _cityMatV115.needsUpdate = true; }
  _cityMatV115.color.setHex(isN ? 0xdbeafe : isD ? 0xffe4c4 : 0xeef4fa);
  if (_cityLampGlowMatV115) {
    _cityLampGlowMatV115.color.setHex(isN ? 0xffe5a8 : isD ? 0xffcf88 : 0xe2e8f0);
  }
  if (_cityBeaconMatV115) {
    _cityBeaconMatV115.color.setHex((isN || isD) ? 0xff2a3c : 0x7f1d1d);
  }
}

// Render kit number, surname, and captain stripe flush on the torso texture instead of floating decals/blocks.
function ensureCowKitLabelV24(c){
  if(!c||!c.g)return;
  applyCowSkinV54(c, (typeof v21AvatarCow!=='undefined'&&v21AvatarCow===c)?v21SafeProfile():null);
}

// Keep the active language on the document root after every language change, and update newly generated
// scoreboard overlays through the observers established above.
const _applyLanguageGroup1V26=utxApplyLanguage;
utxApplyLanguage=function(){const r=_applyLanguageGroup1V26();document.documentElement.lang=settings.lang||'ru';utxTranslateAll();return r;};

/* v28 UT card renderer delegated to /src/modules/ut.ts */

// v28: новые детализированные стадионы — у каждого стиля своя архитектура и окружение.
// Всё строится один раз (InstancedMesh, общие материалы, без работы в кадре), не добавляет света и теней.
let dugoutCowsV57 = [];
var _sdV28 = null;
var _dugoutKitMatsV28 = null;
function syncDugoutKitColorsV28() {
  if (!_dugoutKitMatsV28) return;
  const c0 = (typeof sideKit !== 'undefined' && sideKit[0] && sideKit[0] !== 0xffffff)
    ? sideKit[0]
    : ((typeof sideTeam !== 'undefined' && sideTeam[0] && sideTeam[0].c1) ? sideTeam[0].c1 : 0x2f6bff);
  const c1 = (typeof sideKit !== 'undefined' && sideKit[1] && sideKit[1] !== 0xffffff)
    ? sideKit[1]
    : ((typeof sideTeam !== 'undefined' && sideTeam[1] && sideTeam[1].c1) ? sideTeam[1].c1 : 0xe23b3b);
  const { kit0, kit1, seat0M, seat1M } = _dugoutKitMatsV28;
  if (kit0 && kit0.color) kit0.color.setHex(c0);
  if (kit1 && kit1.color) kit1.color.setHex(c1);
  if (seat0M && seat0M.color) seat0M.color.setHex(c0).multiplyScalar(0.58);
  if (seat1M && seat1M.color) seat1M.color.setHex(c1).multiplyScalar(0.58);
}
function stadiumDetailV28() {
  try {
    dugoutCowsV57 = [];
    _dugoutKitMatsV28 = null;
    for (let i = _stadiumSectorsV62.length - 1; i >= 0; i--) { if (_stadiumSectorsV62[i].id && _stadiumSectorsV62[i].id.startsWith('sd-')) _stadiumSectorsV62.splice(i, 1); }
    if (_sdV28) {
      if (typeof unregisterShadowCasterV108 === 'function') unregisterShadowCasterV108(_sdV28);
      if (_sdV28.parent) _sdV28.parent.remove(_sdV28);
      (_sdV28.userData.own || []).forEach(o => o && o.dispose && o.dispose());
      _sdV28 = null;
    }
    if (!standRoot) return;
    if (!_cityGlowTexDayV115) _cityGlowTexDayV115 = _makeCityFacadeTexV115(false);
    if (!_cityGlowTexNightV115) _cityGlowTexNightV115 = _makeCityFacadeTexV115(true);
    const mode = settings.stadium || 'classic';
    const g = new THREE.Group(), own = []; g.userData.own = own;
    const sdNorth = new THREE.Group(), sdSouth = new THREE.Group(), sdWest = new THREE.Group(), sdEast = new THREE.Group(), sdExt = new THREE.Group();
    g.add(sdNorth, sdSouth, sdWest, sdEast, sdExt);
    const E = hx + gDepth + 3.6, outer = E + 4.4, Xo = E + 8 * 1.25 + 4, Zn = hz + 3 + 10 * 1.25 + 4, Zs = hz + 3 + 8 * 1.25 + 4;
    let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const lam = c => { const m = new THREE.MeshLambertMaterial({ color: c }); own.push(m); return m; };
    const bas = c => { const m = new THREE.MeshBasicMaterial({ color: c }); own.push(m); return m; };
    const dummy = new THREE.Object3D();
    const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 8), CON = new THREE.ConeGeometry(1, 1, 8), PYR = new THREE.ConeGeometry(1, 1, 4), SPH = new THREE.SphereGeometry(1, 8, 6);
    own.push(BOX, CYL, CON, PYR, SPH);
    // t = [x, y, z, rotY, sx, sy, sz]; y — центр объекта
    const _instBuckets = new Map();
    const inst = (geo, mat, list, targetGrp, lodMax) => {
      if (!list.length) return;
      const grp = targetGrp || g;
      const key = `${grp.uuid}|${geo.uuid}|${mat.uuid}|${lodMax === undefined ? 'a' : lodMax}`;
      let b = _instBuckets.get(key);
      if (!b) { b = { geo, mat, grp, lodMax, list: [] }; _instBuckets.set(key, b); }
      for (let i = 0; i < list.length; i++) b.list.push(list[i]);
    };
    const flushInstBuckets = () => {
      _instBuckets.forEach(b => {
        const { geo, mat, grp, lodMax, list } = b;
        if (!list.length) return;
        const im = new THREE.InstancedMesh(geo, mat, list.length);
        for (let i = 0; i < list.length; i++) {
          const t = list[i], sx = t[4] === undefined ? 1 : t[4], sy = t[5] === undefined ? sx : t[5], sz = t[6] === undefined ? sx : t[6];
          dummy.position.set(t[0], t[1], t[2]); dummy.rotation.set(0, t[3] || 0, 0); dummy.scale.set(sx, sy, sz); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
        }
        im.instanceMatrix.needsUpdate = true;
        if (im.computeBoundingSphere) im.computeBoundingSphere();
        im.frustumCulled = false;
        if (lodMax !== undefined) im.userData.cbLodMax = lodMax;
        grp.add(im);
      });
      _instBuckets.clear();
    };
    const mergedPlanes = (mat, rects, targetGrp, lodMax) => {
      const parts = [], tmp = [];
      for (let i = 0; i < rects.length; i++) {
        const [x0, x1, z0, z1] = rects[i];
        const p = new THREE.PlaneGeometry(Math.abs(x1 - x0), Math.abs(z1 - z0));
        p.rotateX(-Math.PI / 2); tmp.push(p);
        parts.push({ g: p, x: (x0 + x1) / 2, y: -0.012, z: (z0 + z1) / 2 });
      }
      const m = new THREE.Mesh(mergeGeos(parts), mat);
      if (lodMax !== undefined) m.userData.cbLodMax = lodMax;
      own.push(m.geometry); (targetGrp || g).add(m);
      tmp.forEach(p => p.dispose());
    };
    const dark = lam(0x2a303c), steel = lam(0x8a94a6), glow = bas(0xfff6d8);

    // --- прожекторные мачты в четырёх углах + сервисные площадки и лестницы (LOD 0..2) ---
    const corners = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(c => [c[0] * (mode === 'coastal' && c[0] > 0 ? E + 6.2 : E + 10), c[1] * (hz + 8)]);
    inst(CYL, dark, corners.map(c => [c[0], 13, c[1], 0, 0.55, 26, 0.55]), sdExt);
    inst(BOX, dark, corners.map(c => [c[0], 26.6, c[1], Math.atan2(-c[0], -c[1]), 8, 3.6, 0.8]), sdExt);
    inst(BOX, glow, corners.map(c => { const l = Math.hypot(c[0], c[1]), o = 0.55; return [c[0] - c[0] / l * o, 26.6, c[1] - c[1] / l * o, Math.atan2(-c[0], -c[1]), 7.2, 3, 0.2]; }), sdExt);
    inst(BOX, steel, corners.map(c => [c[0], 24.4, c[1], Math.atan2(-c[0], -c[1]), 8.4, 0.22, 1.8]), sdExt, 1);
    const ladderRungs = [];
    corners.forEach(c => {
      const ang = Math.atan2(-c[0], -c[1]);
      for (let ry = 2.5; ry <= 23.5; ry += 1.6) ladderRungs.push([c[0], ry, c[1], ang, 0.62, 0.07, 0.72]);
    });
    inst(BOX, steel, ladderRungs, sdExt, 0);

    const xs = (a, b, st) => { const r = []; for (let x = a; x <= b + 0.01; x += st) r.push(x); return r; };
    if (mode === 'classic') {
      const px = xs(-outer, outer, 6), brick = lam(0x7a4a3a), cream = lam(0xd8cfb8);
      // Keep tall colonnade & cream cornice on the north stand only so south broadcast/portrait cameras stay unobstructed
      inst(BOX, brick, px.map(x => [x, 7, -Zn + 2, 0, 1.4, 14, 1.4]), sdExt);
      inst(BOX, cream, [[0, 14.4, -Zn + 2, 0, outer * 2 + 2, 1.2, 1.8]], sdExt);
      const fl = []; for (let z = -hz; z <= hz; z += 12) { fl.push([-(Xo + 2), 5, z, 0, .12, 10, .12]); fl.push([(Xo + 2), 5, z, 0, .12, 10, .12]); }
      inst(BOX, steel, fl, sdExt, 2); inst(BOX, lam(0xd0384a), fl.map(f => [f[0] + .5, 9.2, f[2], 0, 1, .7, .05]), sdExt, 1);
    } else if (mode === 'arena') {
      const frame = lam(0x161b26), scr = bas(0x4fa3ff), led = bas(0xc6d6ff);
      [-1, 1].forEach(s => { const a = s > 0 ? -Math.PI / 2 : Math.PI / 2; inst(BOX, frame, [[s * (Xo + 6), 13, 0, a, 22, 9, .8]], sdExt); inst(BOX, scr, [[s * (Xo + 5.5), 13, 0, a, 20.5, 7.6, .2]], sdExt); inst(BOX, steel, [[s * (Xo + 6), 5, 0, 0, .8, 10, .8]], sdExt); });
      inst(BOX, led, [[0, 9.5, -Zn + 1, 0, outer * 2, .3, .3], [0, 9.5, Zs - 1, 0, outer * 2, .3, .3]], sdExt);
    } else if (mode === 'dome') {
      const beam = lam(0xaab4cc), ry = 22;
      inst(BOX, beam, [[0, ry, -Zn + 3, 0, Xo * 2, 1, 1.2], [0, ry, Zs - 3, 0, Xo * 2, 1, 1.2], [-Xo + 1, ry, (Zs - Zn) / 2, 0, 1.2, 1, Zn + Zs], [Xo - 1, ry, (Zs - Zn) / 2, 0, 1.2, 1, Zn + Zs]], sdExt);
      const cols = []; xs(-Xo + 1, Xo - 1, (Xo - 1) / 3).forEach(x => { cols.push([x, ry / 2, -Zn + 3, 0, .7, ry, .7], [x, ry / 2, Zs - 3, 0, .7, ry, .7]); });
      xs(-Zn + 3, Zs - 3, (Zn + Zs - 6) / 3).forEach(z => { cols.push([-Xo + 1, ry / 2, z, 0, .7, ry, .7], [Xo - 1, ry / 2, z, 0, .7, ry, .7]); });
      inst(BOX, steel, cols, sdExt);
      inst(BOX, glow, [[0, ry - .7, -Zn + 3, 0, Xo * 2 - 6, .25, .4], [0, ry - .7, Zs - 3, 0, Xo * 2 - 6, .25, .4]], sdExt, 2);
    } else if (mode === 'coastal') {
      const sandMat = lam(0xe6d29a); cbLoadTex('sand-desert.png', { rx: 10, ry: 10 }, tx => { sandMat.map = tx; sandMat.needsUpdate = true; });
      const shoreWestX = E + 16.0, shoreEastX = E + 8.5, shoreNorthZ = -(hz + 11.5), shoreSouthZ = hz + 19.0;
      mergedPlanes(sandMat, [
        [-shoreWestX, -E, shoreNorthZ, shoreSouthZ],
        [E - 1.2, shoreEastX, shoreNorthZ, shoreSouthZ],
        [-E, E - 1.2, shoreNorthZ, -(hz + 6.6)],
        [-E, E - 1.2, hz + 12.0, shoreSouthZ]
      ], sdExt);
      const trunks = [], fronds = [], n = 22;
      for (let i = 0; i < n; i++) {
        let x, z;
        if (i < 10) {
          const side = i % 2 ? 1 : -1;
          z = side > 0 ? (11 + rnd() * (hz + 6)) : -(11 + rnd() * (hz + 6));
          x = side > 0 ? (E + 5.2 + rnd() * 2.6) : -(E + 11.2 + rnd() * 3.6);
        } else {
          const side = i % 2 ? 1 : -1;
          x = side * (12.0 + rnd() * (E - 5.5));
          z = -(hz + 8.6 + rnd() * 2.8);
        }
        const h = 4.6 + rnd() * 2.1;
        trunks.push([x, h / 2, z, rnd() * 6, 0.21, h, 0.21]);
        // Graceful 5-frond arched palm crown instead of stacked cones
        for (let f = 0; f < 5; f++) {
          const a = (f / 5) * Math.PI * 2 + rnd() * 0.4;
          fronds.push([x + Math.cos(a) * 1.15, h + 0.12 + rnd() * 0.25, z + Math.sin(a) * 1.15, a, 1.35, 0.28, 0.56]);
        }
        fronds.push([x, h + 0.42, z, rnd() * 6, 0.72, 0.42, 0.72]);
      }
      const pTrunk = lam(0x8a643f), pTop = lam(0x2e8540);
      cbLoadTex('wood-bark.png', { rx: 2, ry: 3 }, tx => { pTrunk.map = tx; pTrunk.needsUpdate = true; });
      cbLoadTex('tree-foliage.png', { rx: 2, ry: 2 }, tx => { pTop.map = tx; pTop.needsUpdate = true; });
      inst(CYL, pTrunk, trunks, sdExt, 2); inst(SPH, pTop, fronds, sdExt, 2);
      const lhX = E + 21.0, lhZ = -(hz + 12.0);
      inst(CYL, sandMat, [[lhX, 0.28, lhZ, 0, 2.8, 0.65, 2.8]], sdExt);
      inst(CYL, lam(0xf4f4f4), [[lhX, 6.2, lhZ, 0, 1.35, 12.0, 1.35]], sdExt);
      inst(CYL, lam(0xd0384a), [[lhX, 9.2, lhZ, 0, 1.42, 2.8, 1.42]], sdExt);
      inst(CON, lam(0x2a303c), [[lhX, 13.0, lhZ, 0, 1.65, 2.2, 1.65]], sdExt);
      inst(SPH, glow, [[lhX, 12.1, lhZ, 0, 0.65, 0.65, 0.65]], sdExt);
    } else if (mode === 'neon') {
      const mg = bas(0xff2fd6), cy = bas(0x2ff3ff), lime = bas(0xc7ff3d);
      inst(BOX, mg, [[0, 11, -Zn + 1, 0, outer * 2, .35, .35], [0, 11, Zs - 1, 0, outer * 2, .35, .35]], sdExt);
      inst(BOX, cy, [[-Xo + 1, 11, (Zs - Zn) / 2, 0, .35, .35, Zn + Zs], [Xo - 1, 11, (Zs - Zn) / 2, 0, .35, .35, Zn + Zs]], sdExt);
      const st = []; for (let i = -3; i <= 3; i++) { st.push([i * (outer / 3.2), 9, -Zn - 2, 0, .5, 18, .5]); st.push([i * (outer / 3.2), 9, Zs + 2, 0, .5, 18, .5]); }
      inst(BOX, lime, st, sdExt);
      mergedPlanes(lam(0x1a1030), [[-170, 170, -170, -Zn], [-170, 170, Zs, 170]], sdExt);
    } else if (mode === 'royal') {
      const gold = lam(0xe0b341), stone = lam(0xcfc5d8), red = lam(0x9b1d3a);
      inst(CYL, stone, corners.map(c => [c[0] * 1.25, 6, c[1] * 1.1, 0, 2.4, 12, 2.4]), sdExt); inst(CON, gold, corners.map(c => [c[0] * 1.25, 14, c[1] * 1.1, 0, 3.1, 5, 3.1]), sdExt); inst(SPH, gold, corners.map(c => [c[0] * 1.25, 17.2, c[1] * 1.1, 0, .6, .6, .6]), sdExt);
      const bn = []; xs(-outer + 8, outer - 8, 14).forEach(x => { bn.push([x, 8, -Zn + 1.2, 0, 3, 8, .15], [x, 8, Zs - 1.2, 0, 3, 8, .15]); });
      inst(BOX, red, bn, sdExt, 2); inst(BOX, gold, bn.map(b => [b[0], b[1] + 4.3, b[2], 0, 3.4, .35, .3]), sdExt, 2);
      inst(BOX, stone, [[-6, 8, Zs + 1, 0, 2.2, 16, 2.2], [6, 8, Zs + 1, 0, 2.2, 16, 2.2], [0, 15.5, Zs + 1, 0, 14, 2.5, 2.4]], sdExt);
    } else if (mode === 'desert') {
      const sandGround = lam(0xd9b77a), sand = lam(0xc99a5c), sandD = lam(0xb98a4e), pyrM = lam(0xd8b06a), p = [];
      cbLoadTex('sand-desert.png', { rx: 18, ry: 18 }, tx => { sandGround.map = tx; sandGround.needsUpdate = true; });
      cbLoadTex('sand-desert.png', { rx: 4, ry: 4 }, tx => { pyrM.map = tx; sand.map = tx; pyrM.needsUpdate = sand.needsUpdate = true; });
      mergedPlanes(sandGround, [[-170, 170, -170, -Zn], [-170, 170, Zs, 170], [-170, -Xo, -Zn, Zs], [Xo, 170, -Zn, Zs]], sdExt);
      xs(-outer, outer, 9).forEach(x => { p.push([x, 6, -Zn + 2, 0, 2, 12, 2], [x, 6, Zs - 2, 0, 2, 12, 2]); });
      inst(BOX, sand, p, sdExt); inst(BOX, sandD, [[0, 12.6, -Zn + 2, 0, outer * 2 + 3, 1.4, 2.6], [0, 12.6, Zs - 2, 0, outer * 2 + 3, 1.4, 2.6]], sdExt);
      inst(PYR, pyrM, [[-(Xo + 40), 17, -hz - 20, Math.PI / 4, 24, 34, 24], [-(Xo + 70), 12, hz + 20, Math.PI / 4, 16, 24, 16], [Xo + 55, 14, -hz - 10, Math.PI / 4, 20, 28, 20]], sdExt);
      const dn = [], cc = [], n = 16;
      for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1; dn.push([side * (Xo + 8 + rnd() * 50), 0, (rnd() - .5) * 150, rnd() * 3, 12 + rnd() * 14, 2.5 + rnd() * 2, 8 + rnd() * 6]); if (i < 8) cc.push([side * (Xo + 4 + rnd() * 10), 1.3, (rnd() - .5) * 90, 0, .3, 2.6, .3]); }
      inst(SPH, sand, dn, sdExt, 2); inst(CYL, lam(0x3f8f45), cc, sdExt, 1);
    } else if (mode === 'winter') {
      const snowG = lam(0xeef6ff), snowM = lam(0xffffff), wTrunk = lam(0x6c482c), wPine = lam(0x22784d);
      cbLoadTex('wood-bark.png', { rx: 2, ry: 2 }, tx => { wTrunk.map = tx; wTrunk.needsUpdate = true; });
      cbLoadTex('tree-foliage.png', { rx: 2, ry: 2 }, tx => { wPine.map = tx; wPine.needsUpdate = true; });
      mergedPlanes(snowG, [[-170, 170, -170, -Zn], [-170, 170, Zs, 170], [-170, -Xo, -Zn, Zs], [Xo, 170, -Zn, Zs]], sdExt);
      const pine = [], pine2 = [], trunk = [], n = 40;
      for (let i = 0; i < n; i++) { const ring = rnd(), sx = rnd() < .5 ? -1 : 1, onSide = rnd() < .5; let x, z;
        if (onSide) { x = sx * (Xo + 3 + rnd() * 26); z = (rnd() * (Zn + Zs)) - Zn; } else { x = (rnd() - .5) * 2 * (outer + 20); z = (rnd() < .5 ? -(Zn + 3 + rnd() * 22) : (Zs + 3 + rnd() * 22)); }
        const h = 6 + rnd() * 5 + ring; trunk.push([x, 1, z, 0, .35, 2, .35]); pine.push([x, 2.5 + h * .3, z, 0, 2.3 + ring, h * .6, 2.3 + ring]); pine2.push([x, 2.5 + h * .62, z, 0, 1.6 + ring * .6, h * .5, 1.6 + ring * .6]); }
      inst(CYL, wTrunk, trunk, sdExt, 2); inst(CON, wPine, pine, sdExt, 2); inst(CON, snowM, pine2, sdExt, 2);
      const dr = []; for (let i = 0; i < 22; i++) dr.push([(rnd() - .5) * 2 * Xo, 0, rnd() < .5 ? -(Zn + 1 + rnd() * 6) : (Zs + 1 + rnd() * 6), rnd() * 3, 6 + rnd() * 6, 1.6 + rnd(), 3 + rnd() * 3]);
      inst(SPH, snowM, dr, sdExt, 2);
    }

    // --- Surrounding urban skyline, concourse plaza, parkland trees & streetlamps (eliminates empty ocean/void look!) ---
    if (mode === 'coastal') {
      // Open turquoise Mediterranean bay across the East horizon with pier, sailboats, low coastal headlands & sunlit flank villas
      const pierWood = lam(0x7c5a38), townWall = lam(0xefe6d4), townRoof = lam(0xc46042), cliffM = lam(0x365b4c), sailM = lam(0xf8fafc), winWarm = lam(0x28435a);
      _cityMatV115 = new THREE.MeshBasicMaterial({ map: _cityGlowTexDayV115, color: 0xeef4fa }); own.push(_cityMatV115);
      _cityLampGlowMatV115 = bas(0xffe5a8); own.push(_cityLampGlowMatV115);
      _cityBeaconMatV115 = bas(0xff2a3c); own.push(_cityBeaconMatV115);
      // Wooden pier extending East from beach into the clear blue bay
      inst(BOX, pierWood, [[E + 13.5, 0.42, 6.0, 0, 12.0, 0.28, 3.0], [E + 19.6, 0.42, 6.0, 0, 3.8, 0.28, 5.8]], sdExt);
      const pierPosts = [];
      for (let px = E + 8.5; px <= E + 21.0; px += 3.0) { pierPosts.push([px, 0.0, 4.8, 0, 0.22, 1.2, 0.22], [px, 0.0, 7.2, 0, 0.22, 1.2, 0.22]); }
      inst(CYL, pierWood, pierPosts, sdExt, 1);
      // Sailboats floating freely in the open East bay
      const boatPts = [[E + 25, 0.35, -10], [E + 34, 0.35, 3], [E + 29, 0.35, 16], [E + 44, 0.35, -6], [E + 52, 0.35, 11]];
      inst(BOX, townWall, boatPts.map(b => [b[0], b[1], b[2], (rnd() - 0.5) * 0.5, 1.5, 0.55, 4.2]), sdExt, 2);
      inst(CON, sailM, boatPts.map(b => [b[0], b[1] + 2.4, b[2], 0, 1.35, 4.0, 0.2]), sdExt, 2);
      // Low distant Mediterranean headlands — keep center East sea wide open under the sky!
      const cliffs = [], houses = [], roofs = [], shutters = [];
      for (let i = 0; i < 12; i++) {
        const ang = -1.7 + (i / 11) * 1.45; // arc mainly along far North-West to North-East
        const dist = 112 + rnd() * 22;
        const hxC = Math.cos(ang) * dist + 10, hzC = Math.sin(ang) * dist - 14;
        cliffs.push([hxC, 0.2 + rnd() * 1.0, hzC, rnd() * 3, 28 + rnd() * 16, 4.2 + rnd() * 2.8, 16 + rnd() * 10]);
      }
      // Sunny Mediterranean terracotta-roofed villas tucked along the North backdrop & far South-East cape (never blocking center East bay!)
      for (let i = 0; i < 16; i++) {
        const bx = -62 + i * 7.8 + rnd() * 2.4;
        const bz = -60 - rnd() * 16;
        const bw = 4.6 + rnd() * 3.6, bh = 3.8 + rnd() * 4.2, bd = 4.4 + rnd() * 3.2;
        houses.push([bx, bh * 0.5, bz, 0, bw, bh, bd]);
        roofs.push([bx, bh + 0.9, bz, Math.PI / 4, bw * 0.8, 1.8, bd * 0.8]);
        shutters.push([bx, bh * 0.58, bz + bd * 0.5 + 0.04, 0, bw * 0.22, bh * 0.22, 0.08], [bx + bw * 0.24, bh * 0.58, bz + bd * 0.5 + 0.04, 0, bw * 0.16, bh * 0.22, 0.08]);
      }
      // 4 quaint cape cottages far to the South-East & North-East flanks framing the bay
      [[E + 48, -32], [E + 56, -24], [E + 46, 30], [E + 54, 38]].forEach(([bx, bz]) => {
        const bw = 5.0 + rnd() * 2.6, bh = 3.6 + rnd() * 2.4, bd = 4.8 + rnd() * 2.0;
        houses.push([bx, bh * 0.5, bz, 0, bw, bh, bd]);
        roofs.push([bx, bh + 0.9, bz, Math.PI / 4, bw * 0.82, 1.8, bd * 0.82]);
      });
      inst(SPH, cliffM, cliffs, sdExt, 2);
      inst(BOX, townWall, houses, sdExt, 2);
      inst(PYR, townRoof, roofs, sdExt, 2);
      inst(BOX, winWarm, shutters, sdExt, 2);
      syncCityLightsV115((typeof curEnv !== 'undefined' && curEnv.tod) || 'day', (typeof curEnv !== 'undefined' && curEnv.weather) || 'clear');
    } else {
      // Concrete urban concourse plaza anchoring the stadium solidly on ground (eliminates floating-in-ocean look!)
      const plazaMat = lam(mode === 'winter' ? 0xcad8e8 : mode === 'desert' ? 0xbaa078 : mode === 'neon' ? 0x1e1938 : 0x515b6b);
      mergedPlanes(plazaMat, [
        [-84, 84, -70, -Zn + 0.5],
        [-84, 84, Zs - 0.5, 64],
        [-84, -Xo + 0.5, -Zn, Zs],
        [Xo - 0.5, 84, -Zn, Zs]
      ], sdExt);
      // Outer boulevard asphalt ring marking the stadium campus
      const roadMat = lam(mode === 'winter' ? 0x4b5868 : 0x262c36);
      mergedPlanes(roadMat, [
        [-94, 94, -78, -68],
        [-94, 94, 62, 72],
        [-94, -82, -70, 64],
        [82, 94, -70, 64]
      ], sdExt);
      // City skyline with dynamic Day/Night lit window grid facade! (only 3 static draw calls for 46 towers!)
      const isNightNow = (typeof curEnv !== 'undefined' && (curEnv.tod === 'night' || curEnv.tod === 'dusk'));
      _cityMatV115 = new THREE.MeshBasicMaterial({ map: isNightNow ? _cityGlowTexNightV115 : _cityGlowTexDayV115, color: isNightNow ? 0xdbeafe : 0xeef4fa });
      _cityLampGlowMatV115 = bas(0xffe5a8);
      _cityBeaconMatV115 = bas(0xff2a3c);
      own.push(_cityMatV115, _cityLampGlowMatV115, _cityBeaconMatV115);
      const bldgShells = [], bldgCaps = [], bldgBeacons = [];
      const addTower = (tx, tz, tw, th, td) => {
        bldgShells.push([tx, th * 0.5, tz, 0, tw, th, td]);
        bldgCaps.push([tx, th + 0.85, tz, 0, tw * 0.72, 1.7, td * 0.72]);
        if (th >= 26) {
          bldgCaps.push([tx, th + 3.4, tz, 0, 0.24, 3.8, 0.24]);
          bldgBeacons.push([tx, th + 5.4, tz, 0, 0.42, 0.42, 0.42]);
        }
      };
      // Dramatic North skyline backdrop (main view behind North stand & Players Tunnel!)
      for (let i = 0; i < 18; i++) {
        const tx = -86 + i * 10.2 + (rnd() - 0.5) * 2.8;
        const tz = -(Zn + 24 + (i % 2) * 16 + rnd() * 14);
        const tw = 6.5 + rnd() * 6.5, td = 6.5 + rnd() * 5.5;
        const th = 14 + rnd() * 28 + (Math.abs(tx) < 42 ? 8 : 0);
        addTower(tx, tz, tw, th, td);
      }
      // East & West layered flanking towers
      [-1, 1].forEach(sx => {
        for (let i = 0; i < 10; i++) {
          const tx = sx * (Xo + 24 + (i % 2) * 15 + rnd() * 12);
          const tz = -48 + i * 10.5 + (rnd() - 0.5) * 3.0;
          const tw = 6.5 + rnd() * 5.5, td = 7.0 + rnd() * 6.0;
          const th = 12 + rnd() * 22;
          addTower(tx, tz, tw, th, td);
        }
      });
      // Lower South flanking blocks (keep center TV/Dynamic sightline completely clear!)
      [-58, -42, 42, 58].forEach(tx => {
        const tz = Zs + 28 + rnd() * 10;
        addTower(tx, tz, 9 + rnd() * 5, 9 + rnd() * 11, 8 + rnd() * 4);
      });
      inst(BOX, _cityMatV115, bldgShells, sdExt, 2);
      inst(BOX, dark, bldgCaps, sdExt, 2);
      inst(SPH, _cityBeaconMatV115, bldgBeacons, sdExt, 2);

      // Outer parkland trees lining stadium perimeter plaza (batched 2 draw calls)
      if (mode !== 'desert' && mode !== 'winter') {
        const tTrunks = [], tCrowns = [];
        const treeMatT = lam(0x6c4c34), treeMatC = lam(mode === 'neon' ? 0x1e5c4c : 0x2e6f3a);
        const addTree = (x, z) => {
          const th = 2.6 + rnd() * 2.2;
          tTrunks.push([x, th * 0.5, z, 0, 0.24, th, 0.24]);
          tCrowns.push([x, th + 1.3, z, rnd() * 3, 2.0 + rnd() * 0.9, 2.4 + rnd() * 1.1, 2.0 + rnd() * 0.9]);
        };
        for (let tx = -72; tx <= 72; tx += 12) { addTree(tx + (rnd() - 0.5) * 3, -(Zn + 13)); }
        for (let tz = -34; tz <= 34; tz += 12) { addTree(-(Xo + 14), tz); addTree(Xo + 14, tz); }
        inst(CYL, treeMatT, tTrunks, sdExt, 2);
        inst(SPH, treeMatC, tCrowns, sdExt, 2);
      }

      // Avenue streetlamps ringing the concourse plaza
      const lampPoles = [], lampHeads = [];
      for (let lx = -62; lx <= 62; lx += 18) {
        lampPoles.push([lx, 2.5, -(Zn + 8.5), 0, 0.12, 5.0, 0.12]);
        lampHeads.push([lx, 5.2, -(Zn + 8.5), 0, 0.34, 0.34, 0.34]);
      }
      for (let lz = -28; lz <= 28; lz += 18) {
        [-1, 1].forEach(sx => {
          lampPoles.push([sx * (Xo + 8.5), 2.5, lz, 0, 0.12, 5.0, 0.12]);
          lampHeads.push([sx * (Xo + 8.5), 5.2, lz, 0, 0.34, 0.34, 0.34]);
        });
      }
      inst(CYL, dark, lampPoles, sdExt, 1);
      inst(SPH, _cityLampGlowMatV115, lampHeads, sdExt, 1);
      syncCityLightsV115((typeof curEnv !== 'undefined' && curEnv.tod) || 'day', (typeof curEnv !== 'undefined' && curEnv.weather) || 'clear');
    }

    // Touchline/goal micro-details partitioned across North, South, West & East sectors with 4-tier cbLodMax (0=near .. 3=far)
    const dgZ = -(hz + 2.25);
    const matGlass = new THREE.MeshLambertMaterial({ color: 0x18253a, transparent: true, opacity: 0.62 });
    const tallyM = new THREE.MeshBasicMaterial({ color: 0xff2b3a });
    const hiVisM = lam(0xeef036), orangeConeM = lam(0xff6b1a), bottleM = bas(0x38bdf8), boardM = lam(0x28743c), blackLensM = lam(0x0d121d);
    const coolerM = lam(0x1d6fe8), medKitM = lam(0xf8fafc), medCrossM = bas(0xef4444), carpetM = lam(0x9b1c2c), grateM = lam(0x475569);
    own.push(matGlass, tallyM);

    // Goal-line rear diagonal stabilizer struts & ground counterweight bags (West / East sectors)
    [[-1, sdWest], [1, sdEast]].forEach(([sx, grp]) => {
      const gx = sx * (hx + gDepth * 0.85);
      inst(CYL, steel, [[gx, 0.95, -gw * 0.48, 0, 0.045, 1.9, 0.045], [gx, 0.95, gw * 0.48, 0, 0.045, 1.9, 0.045]], grp, 1);
      inst(BOX, dark, [[gx, 0.09, -gw * 0.48, 0, 0.44, 0.18, 0.30], [gx, 0.09, gw * 0.48, 0, 0.44, 0.18, 0.30]], grp, 0);
    });

    {
      // Permanent architectural Players Tunnel matching split North ad-board opening (x in [-2.15, +2.15])!
      const tConcreteM = lam(0x5f6b7d), tDarkWallM = lam(0x141b26), tCanopyM = lam(0x1c2536), tRedCarpetM = lam(0xa01d2e);
      const tLightStripM = bas(0xfff4d4);
      const signTex = _makeTunnelSignTexV115(); own.push(signTex);
      const tSignM = new THREE.MeshBasicMaterial({ map: signTex }); own.push(tSignM);

      // Solid concrete portal frame & piers flush with North stand front face (casts crisp shadows!)
      const _tpTmp = [
        { g: BOX, x: -2.45, y: 1.68, z: -(hz + 1.95), sx: 0.62, sy: 3.36, sz: 1.90 },
        { g: BOX, x:  2.45, y: 1.68, z: -(hz + 1.95), sx: 0.62, sy: 3.36, sz: 1.90 },
        { g: BOX, x:  0,    y: 3.12, z: -(hz + 1.95), sx: 5.52, sy: 0.56, sz: 2.00 },
        // Retractable corrugated canopy roof extending toward pitch apron
        { g: BOX, x:  0,    y: 2.76, z: -(hz + 0.92), sx: 4.50, sy: 0.16, sz: 1.65 }
      ].map(p => { const cg = p.g.clone(); cg.scale(p.sx, p.sy, p.sz); return { g: cg, x: p.x, y: p.y, z: p.z }; });
      const tunnelPortal = new THREE.Mesh(mergeGeos(_tpTmp), tConcreteM);
      _tpTmp.forEach(p => p.g.dispose());
      if (typeof registerShadowCasterV108 === 'function') registerShadowCasterV108(tunnelPortal);
      if (typeof registerShadowReceiverV108 === 'function') registerShadowReceiverV108(tunnelPortal);
      own.push(tunnelPortal.geometry);
      sdNorth.add(tunnelPortal);

      // Corrugated dark slate canopy shell ribs & side cheeks
      inst(BOX, tCanopyM, [
        [0, 2.86, -(hz + 0.92), 0, 4.44, 0.14, 1.56],
        [-2.08, 1.44, -(hz + 0.95), 0, 0.14, 2.70, 1.25],
        [ 2.08, 1.44, -(hz + 0.95), 0, 0.14, 2.70, 1.25],
        // Canopy structural ribs
        [-1.4, 2.94, -(hz + 0.92), 0, 0.10, 0.08, 1.60],
        [-0.45, 2.94, -(hz + 0.92), 0, 0.10, 0.08, 1.60],
        [ 0.45, 2.94, -(hz + 0.92), 0, 0.10, 0.08, 1.60],
        [ 1.4, 2.94, -(hz + 0.92), 0, 0.10, 0.08, 1.60]
      ], sdNorth, 3);

      // Deep recessed interior walkout corridor (z = -hz - 1.05 .. -hz - 7.8) + rear double-door wall
      inst(BOX, tDarkWallM, [
        [-2.02, 1.40, -(hz + 4.40), 0, 0.22, 2.80, 6.90],
        [ 2.02, 1.40, -(hz + 4.40), 0, 0.22, 2.80, 6.90],
        [ 0,    2.78, -(hz + 4.40), 0, 4.26, 0.20, 6.90],
        [ 0,    1.40, -(hz + 7.75), 0, 4.26, 2.80, 0.24]
      ], sdNorth, 3);
      // Warm interior ceiling LED strips + recessed exit doorway glow illuminating the deep corridor day & night!
      inst(BOX, tLightStripM, [
        [0, 2.66, -(hz + 1.8), 0, 2.4, 0.06, 0.18],
        [0, 2.66, -(hz + 3.2), 0, 2.4, 0.06, 0.18],
        [0, 2.66, -(hz + 4.8), 0, 2.4, 0.06, 0.18],
        [0, 2.66, -(hz + 6.3), 0, 2.4, 0.06, 0.18]
      ], sdNorth, 2);
      // Sleek dark cornice cap trim crowning the tunnel arch + subtle green interior EXIT sign strip & warm backlit doorway
      inst(BOX, tCanopyM, [[0, 3.44, -(hz + 1.95), 0, 5.76, 0.16, 2.16]], sdNorth, 3);
      inst(BOX, bas(0x22c55e), [[0, 2.48, -(hz + 7.56), 0, 0.72, 0.16, 0.04]], sdNorth, 2);
      inst(BOX, bas(0x334155), [[0, 1.05, -(hz + 7.58), 0, 1.85, 2.10, 0.06]], sdNorth, 2);
      // Interior metal safety skirting rails along corridor walls
      inst(BOX, steel, [
        [-1.88, 0.42, -(hz + 4.40), 0, 0.06, 0.12, 6.4],
        [ 1.88, 0.42, -(hz + 4.40), 0, 0.06, 0.12, 6.4]
      ], sdNorth, 1);

      // High-res COWBALL ARENA fascia sign right above the tunnel portal opening
      const tSignMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.72), tSignM);
      tSignMesh.position.set(0, 3.12, -(hz + 0.92));
      tSignMesh.userData.cbLodMax = 3;
      own.push(tSignMesh.geometry);
      sdNorth.add(tSignMesh);

      // Wide crimson walkout carpet running seamlessly from deep inside tunnel out through the split ad board to pitch edge!
      inst(BOX, tRedCarpetM, [[0, 0.016, -(hz + 3.85), 0, 2.90, 0.024, 7.60]], sdNorth, 3);
      // Subtle white carpet border stripes
      inst(BOX, bas(0xe2e8f0), [
        [-1.40, 0.020, -(hz + 3.85), 0, 0.08, 0.022, 7.56],
        [ 1.40, 0.020, -(hz + 3.85), 0, 0.08, 0.022, 7.56]
      ], sdNorth, 1);
      // Chrome crowd-control stanchions & horizontal handrails flanking the tunnel mouth
      inst(CYL, steel, [
        [-1.72, 0.44, -(hz + 0.45), 0, 0.04, 0.88, 0.04],
        [ 1.72, 0.44, -(hz + 0.45), 0, 0.04, 0.88, 0.04],
        [-1.72, 0.44, -(hz + 1.25), 0, 0.04, 0.88, 0.04],
        [ 1.72, 0.44, -(hz + 1.25), 0, 0.04, 0.88, 0.04]
      ], sdNorth, 1);
      inst(BOX, steel, [
        [-1.72, 0.84, -(hz + 0.85), 0, 0.05, 0.05, 0.84],
        [ 1.72, 0.84, -(hz + 0.85), 0, 0.05, 0.05, 0.84],
        [-1.72, 0.48, -(hz + 0.85), 0, 0.04, 0.04, 0.84],
        [ 1.72, 0.48, -(hz + 0.85), 0, 0.04, 0.04, 0.84]
      ], sdNorth, 1);

      // Upgraded 4th-official desk + glowing substitution/VAR monitor booth (x = +3.15) & match-ball plinth (x = -2.85)
      inst(BOX, dark, [
        [3.15, 0.46, -(hz + 1.62), 0, 0.92, 0.92, 0.46],
        [3.15, 1.18, -(hz + 1.62), 0, 0.78, 0.46, 0.12]
      ], sdNorth, 2);
      inst(BOX, bas(0x38bdf8), [[3.15, 1.18, -(hz + 1.55), 0, 0.64, 0.34, 0.03]], sdNorth, 1);
      inst(CYL, steel, [[-2.85, 0.46, -(hz + 1.48), 0, 0.14, 0.92, 0.14]], sdNorth, 1);
      inst(BOX, dark, [[-2.85, 0.04, -(hz + 1.48), 0, 0.46, 0.08, 0.46]], sdNorth, 1);
      inst(SPH, lam(0xf8fafc), [[-2.85, 1.12, -(hz + 1.48), 0, 0.22, 0.22, 0.22]], sdNorth, 1);

      // Dashed painted technical area markings cleanly between north touchline & perimeter boards
      const techParts = [], techFrontZ = -(hz + 0.24), techBackZ = -(hz + 0.84);
      const techTmp = new THREE.PlaneGeometry(1, 1); techTmp.rotateX(-Math.PI / 2);
      const addTechDash = (x, z, w, d) => {
        const pg = techTmp.clone(); pg.scale(w, 1, d);
        techParts.push({ g: pg, x, y: 0.018, z });
      };
      [-6.5, 6.5].forEach(cx => {
        for (let dx = -2.4; dx <= 2.45; dx += 0.85) addTechDash(cx + dx, techFrontZ, 0.52, 0.08);
        for (let sx = -1; sx <= 1; sx += 2) {
          for (let dz = techBackZ; dz <= techFrontZ; dz += 0.28) addTechDash(cx + sx * 2.55, dz, 0.08, 0.18);
        }
      });
      const techMat = bas(0xe4ebf2);
      techMat.polygonOffset = true; techMat.polygonOffsetFactor = -3; techMat.polygonOffsetUnits = -3;
      const techMesh = new THREE.Mesh(mergeGeos(techParts), techMat);
      techMesh.renderOrder = 3; techMesh.userData.cbLodMax = 1;
      own.push(techMesh.geometry); techParts.forEach(p => p.g.dispose()); techTmp.dispose();
      sdNorth.add(techMesh);

      // Dugout steel ribs + sloped smoked-glass roof canopy + rear panel (sdNorth)
      inst(BOX, matGlass, [[-6.5, 1.66, dgZ + 0.02, 0, 4.42, 0.08, 1.44], [6.5, 1.66, dgZ + 0.02, 0, 4.42, 0.08, 1.44]], sdNorth, 2);
      inst(BOX, matGlass, [[-6.5, 0.94, dgZ - 0.66, 0, 4.38, 1.44, 0.06], [6.5, 0.94, dgZ - 0.66, 0, 4.38, 1.44, 0.06]], sdNorth, 2);
      inst(BOX, dark, [
        [-8.64, 0.85, dgZ - 0.55, 0, 0.14, 1.66, 0.14], [-4.36, 0.85, dgZ - 0.55, 0, 0.14, 1.66, 0.14],
        [4.36, 0.85, dgZ - 0.55, 0, 0.14, 1.66, 0.14], [8.64, 0.85, dgZ - 0.55, 0, 0.14, 1.66, 0.14],
        [-8.64, 1.62, dgZ, 0, 0.10, 0.12, 1.48], [-4.36, 1.62, dgZ, 0, 0.10, 0.12, 1.48],
        [4.36, 1.62, dgZ, 0, 0.10, 0.12, 1.48], [8.64, 1.62, dgZ, 0, 0.10, 0.12, 1.48]
      ], sdNorth, 2);
      const kit0 = lam(0x2f6bff), kit1 = lam(0xe23b3b), seat0M = lam(0x1b3e99), seat1M = lam(0x882323);
      _dugoutKitMatsV28 = { kit0, kit1, seat0M, seat1M };
      syncDugoutKitColorsV28();
      const seat0 = [], seat1 = [];
      [-1.35, -0.45, 0.45, 1.35].forEach(ox => {
        seat0.push([-6.5 + ox, 0.34, dgZ - 0.15, 0, 0.56, 0.14, 0.54], [-6.5 + ox, 0.66, dgZ - 0.40, 0, 0.52, 0.60, 0.12]);
        seat1.push([6.5 + ox, 0.34, dgZ - 0.15, 0, 0.56, 0.14, 0.54], [6.5 + ox, 0.66, dgZ - 0.40, 0, 0.52, 0.60, 0.12]);
      });
      inst(BOX, seat0M, seat0, sdNorth, 1);
      inst(BOX, seat1M, seat1, sdNorth, 1);

      // Drinks crates, insulated ice coolers, medical kits, water bottles, warm-up cones & coaching tactic board
      inst(BOX, coolerM, [[-9.15, 0.21, dgZ + 0.15, 0, 0.60, 0.38, 0.42], [9.15, 0.21, dgZ + 0.15, 0, 0.60, 0.38, 0.42]], sdNorth, 0);
      inst(BOX, medKitM, [[-9.15, 0.41, dgZ + 0.15, 0, 0.62, 0.05, 0.44], [9.15, 0.41, dgZ + 0.15, 0, 0.62, 0.05, 0.44], [-4.85, 0.16, dgZ + 0.32, 0, 0.40, 0.26, 0.28], [4.85, 0.16, dgZ + 0.32, 0, 0.40, 0.26, 0.28]], sdNorth, 0);
      inst(BOX, medCrossM, [[-4.85, 0.16, dgZ + 0.465, 0, 0.16, 0.05, 0.02], [-4.85, 0.16, dgZ + 0.465, 0, 0.05, 0.16, 0.02], [4.85, 0.16, dgZ + 0.465, 0, 0.16, 0.05, 0.02], [4.85, 0.16, dgZ + 0.465, 0, 0.05, 0.16, 0.02]], sdNorth, 0);
      inst(CYL, bottleM, [
        [-9.25, 0.54, dgZ + 0.12, 0, 0.048, 0.22, 0.048], [-9.05, 0.54, dgZ + 0.18, 0, 0.048, 0.22, 0.048],
        [9.05, 0.54, dgZ + 0.12, 0, 0.048, 0.22, 0.048], [9.25, 0.54, dgZ + 0.18, 0, 0.048, 0.22, 0.048]
      ], sdNorth, 0);
      inst(CON, orangeConeM, [
        [-10.1, 0.14, dgZ + 0.35, 0, 0.16, 0.28, 0.16], [-10.55, 0.14, dgZ + 0.35, 0, 0.16, 0.28, 0.16],
        [10.1, 0.14, dgZ + 0.35, 0, 0.16, 0.28, 0.16], [10.55, 0.14, dgZ + 0.35, 0, 0.16, 0.28, 0.16]
      ], sdNorth, 0);
      inst(CYL, steel, [[-3.7, 0.58, dgZ + 0.25, 0, 0.04, 1.15, 0.04], [3.7, 0.58, dgZ + 0.25, 0, 0.04, 1.15, 0.04]], sdNorth, 1);
      inst(BOX, boardM, [[-3.7, 1.08, dgZ + 0.26, 0, 0.72, 0.48, 0.05], [3.7, 1.08, dgZ + 0.26, 0, 0.72, 0.48, 0.05]], sdNorth, 1);
      // Warm-up mini hurdles & spare ball racks beside both dugouts
      inst(BOX, orangeConeM, [
        [-11.8, 0.20, dgZ + 0.45, 0, 0.58, 0.04, 0.04], [-12.6, 0.20, dgZ + 0.45, 0, 0.58, 0.04, 0.04],
        [ 11.8, 0.20, dgZ + 0.45, 0, 0.58, 0.04, 0.04], [ 12.6, 0.20, dgZ + 0.45, 0, 0.58, 0.04, 0.04]
      ], sdNorth, 1);
      inst(BOX, dark, [[-10.9, 0.14, dgZ - 0.15, 0, 1.15, 0.26, 0.42], [10.9, 0.14, dgZ - 0.15, 0, 1.15, 0.26, 0.42]], sdNorth, 1);
      inst(SPH, lam(0xf8fafc), [
        [-11.2, 0.34, dgZ - 0.15, 0, 0.18, 0.18, 0.18], [-10.9, 0.34, dgZ - 0.15, 0, 0.18, 0.18, 0.18], [-10.6, 0.34, dgZ - 0.15, 0, 0.18, 0.18, 0.18],
        [ 10.6, 0.34, dgZ - 0.15, 0, 0.18, 0.18, 0.18], [ 10.9, 0.34, dgZ - 0.15, 0, 0.18, 0.18, 0.18], [ 11.2, 0.34, dgZ - 0.15, 0, 0.18, 0.18, 0.18]
      ], sdNorth, 1);
      // Team kit bags tucked beside dugouts
      inst(BOX, kit0, [[-9.65, 0.20, dgZ - 0.10, 0.22, 0.62, 0.32, 0.36]], sdNorth, 0);
      inst(BOX, kit1, [[ 9.65, 0.20, dgZ - 0.10, -0.22, 0.62, 0.32, 0.36]], sdNorth, 0);

      // Corner pitch perimeter drainage grates (sdNorth & sdSouth, LOD 0 near detail)
      const grateListN = [], grateListS = [];
      for (let gx = -hx + 4; gx <= hx - 4; gx += 7.5) {
        grateListN.push([gx, 0.008, -(hz + 1.12), 0, 2.2, 0.02, 0.24]);
        grateListS.push([gx, 0.008, hz + 1.12, 0, 2.2, 0.02, 0.24]);
      }
      inst(BOX, grateM, grateListN, sdNorth, 0);
      inst(BOX, grateM, grateListS, sdSouth, 0);

      // Touchline broadcast camera rail track & parabolic field mics (sdSouth, LOD 0..1)
      inst(BOX, steel, [[0, 0.04, hz + 1.56, 0, hx * 1.45, 0.06, 0.09], [0, 0.04, hz + 1.84, 0, hx * 1.45, 0.06, 0.09]], sdSouth, 0);
      inst(BOX, dark, [[4.5, 0.22, hz + 1.70, 0, 0.85, 0.22, 0.50]], sdSouth, 1);
      const micPts = [[-hx * 0.45, hz + 1.32], [0, hz + 1.32], [hx * 0.45, hz + 1.32]];
      inst(CYL, steel, micPts.map(([mx, mz]) => [mx, 0.26, mz, 0, 0.03, 0.52, 0.03]), sdSouth, 1);
      inst(SPH, matGlass, micPts.map(([mx, mz]) => [mx, 0.56, mz, 0, 0.20, 0.20, 0.09]), sdSouth, 0);

      // Broadcast TV cameras on tripods + red tally LEDs + cameramen + telephoto press photographers
      const camBuckets = [
        [sdSouth, [-(hx + 2.6), hz + 1.8], [hx + 2.6, hz + 1.8]],
        [sdNorth, [-(hx + 2.6), -(hz + 1.8)], [hx + 2.6, -(hz + 1.8)]],
        [sdWest, [-(hx + gDepth + 1.5), -3.2]],
        [sdEast, [hx + gDepth + 1.5, 3.2]]
      ];
      const camOpMat = lam(0x1f2838);
      camBuckets.forEach(([grp, ...spots]) => {
        const camTripods = [], camBodies = [], camLenses = [], camTallies = [], camOps = [];
        spots.forEach(([cx, cz]) => {
          const yaw = Math.atan2(-cx, -cz), fx = Math.sin(yaw), fz = Math.cos(yaw);
          camTripods.push([cx, 0.55, cz, yaw, 0.08, 1.1, 0.08]);
          camBodies.push([cx, 1.24, cz, yaw, 0.34, 0.28, 0.52]);
          camLenses.push([cx + fx * 0.34, 1.24, cz + fz * 0.34, yaw, 0.12, 0.12, 0.32]);
          camTallies.push([cx + fx * 0.18, 1.42, cz + fz * 0.18, yaw, 0.07, 0.07, 0.07]);
          camOps.push([cx - fx * 0.58, 0.58, cz - fz * 0.58, yaw, 0.30, 0.92, 0.26]);
        });
        inst(CYL, dark, camTripods, grp, 1);
        inst(BOX, dark, camBodies, grp, 1);
        inst(BOX, blackLensM, camLenses, grp, 0);
        inst(SPH, tallyM, camTallies, grp, 0);
        inst(BOX, camOpMat, camOps, grp, 1);
      });

      // Press photographers behind both goal lines with stools & white telephoto lenses (sdWest / sdEast)
      [[-1, sdWest], [1, sdEast]].forEach(([sx, grp]) => {
        const px = sx * (hx + gDepth + 1.65), yaw = sx > 0 ? -Math.PI / 2 : Math.PI / 2;
        const stools = [], vests = [], tele = [];
        [-5.2, -3.9, 3.9, 5.2].forEach(pz => {
          stools.push([px, 0.22, pz, yaw, 0.34, 0.44, 0.34]);
          vests.push([px, 0.64, pz, yaw, 0.32, 0.46, 0.28]);
          tele.push([px - sx * 0.32, 0.84, pz, yaw, 0.11, 0.11, 0.42]);
        });
        inst(BOX, dark, stools, grp, 1);
        inst(BOX, orangeConeM, vests, grp, 1);
        inst(CYL, medKitM, tele, grp, 0);
      });

      // Batched cow-styled touchline stewards (sdSouth) & spare ball pedestals (sdWest/sdEast)
      const cowHeadMat = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });
      const cowSubHeadGeo = mergeParts([
        mp(RBX(0.24, 0.22, 0.24, 0.04), 0xf3ead8, [0, 0, 0]),
        mp(RBX(0.24, 0.07, 0.22, 0.02), 0x262933, [0, 0.09, -0.01]),
        mp(RBX(0.18, 0.11, 0.09, 0.03), 0xf2a7b5, [0, -0.04, 0.12]),
        mp(CN(0.025, 0.08, 5), 0xf3e6c4, [-0.09, 0.14, 0]),
        mp(CN(0.025, 0.08, 5), 0xf3e6c4, [0.09, 0.14, 0])
      ]);
      const coatM = lam(0x1f2838);
      own.push(cowHeadMat, cowSubHeadGeo);
      const stewardLegs = [], stewardVests = [], stewardHeads = [];
      [-hx * 0.78, -hx * 0.28, hx * 0.28, hx * 0.78].forEach(sx => {
        const sz = hz + 2.28;
        stewardLegs.push([sx, 0.22, sz, Math.PI, 0.26, 0.44, 0.22]);
        stewardVests.push([sx, 0.62, sz, Math.PI, 0.34, 0.44, 0.26]);
        stewardHeads.push([sx, 0.96, sz - 0.02, Math.PI, 1, 1, 1]);
      });
      inst(BOX, coatM, stewardLegs, sdSouth, 1);
      inst(BOX, hiVisM, stewardVests, sdSouth, 1);
      inst(cowSubHeadGeo, cowHeadMat, stewardHeads, sdSouth, 1);
      inst(CYL, steel, [[-(hx + gDepth + 1.2), 0.26, 2.5, 0, 0.08, 0.52, 0.08]], sdWest, 0);
      inst(SPH, lam(0xf8fafc), [[-(hx + gDepth + 1.2), 0.62, 2.5, 0, 0.24, 0.24, 0.24]], sdWest, 0);
      inst(CYL, steel, [[hx + gDepth + 1.2, 0.26, -2.5, 0, 0.08, 0.52, 0.08]], sdEast, 0);
      inst(SPH, lam(0xf8fafc), [[hx + gDepth + 1.2, 0.62, -2.5, 0, 0.24, 0.24, 0.24]], sdEast, 0);


      // Dugout coaches & batched substitute cow IMs reuse shared cowHeadMat/cowSubHeadGeo
      const mkCoach = (bx, by, bz) => {
        const dg = new THREE.Group(); dg.position.set(bx, by, bz); dg.userData.cbLodMax = 1;
        const body = new THREE.Mesh(BOX, coatM); body.scale.set(0.34, 0.52, 0.26); body.position.y = 0.44; dg.add(body);
        const head = new THREE.Mesh(cowSubHeadGeo, cowHeadMat); head.position.set(0, 0.84, 0.04); dg.add(head);
        const armL = new THREE.Mesh(BOX, coatM); armL.scale.set(0.1, 0.36, 0.1); armL.position.set(-0.24, 0.46, 0.02); dg.add(armL);
        const armR = new THREE.Mesh(BOX, coatM); armR.scale.set(0.1, 0.36, 0.1); armR.position.set(0.24, 0.46, 0.02); dg.add(armR);
        dg.traverse(o => { o.userData.dynamicV57 = true; });
        sdNorth.add(dg);
        dugoutCowsV57.push({ role: 'coach', g: dg, bx, by, bz, armL, armR, head });
      };
      mkCoach(-6.5 + 2.6, 0.16, dgZ + 0.55);
      mkCoach(6.5 - 2.6, 0.16, dgZ + 0.55);

      const subKit0IM = new THREE.InstancedMesh(BOX, kit0, 4);
      const subKit1IM = new THREE.InstancedMesh(BOX, kit1, 4);
      const subHeadIM = new THREE.InstancedMesh(cowSubHeadGeo, cowHeadMat, 8);
      [subKit0IM, subKit1IM, subHeadIM].forEach(im => {
        im.frustumCulled = false; im.userData.dynamicV57 = true; im.userData.cbLodMax = 1; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); sdNorth.add(im);
      });
      const subsList = [];
      [-6.5, 6.5].forEach((cx, bi) => {
        const kitIM = bi === 0 ? subKit0IM : subKit1IM;
        [-1.35, -0.45, 0.45, 1.35].forEach((ox, slot) => {
          const bx = cx + ox, by = 0.40, bz = dgZ - 0.12, hi = bi * 4 + slot;
          dummy.position.set(bx, by + 0.24, bz); dummy.rotation.set(0, 0, 0); dummy.scale.set(0.32, 0.42, 0.26); dummy.updateMatrix();
          kitIM.setMatrixAt(slot, dummy.matrix);
          dummy.position.set(bx, by + 0.56, bz + 0.04); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          subHeadIM.setMatrixAt(hi, dummy.matrix);
          subsList.push({ bx, by, bz, kitIM, slot });
        });
      });
      subKit0IM.instanceMatrix.needsUpdate = true;
      subKit1IM.instanceMatrix.needsUpdate = true;
      subHeadIM.instanceMatrix.needsUpdate = true;
      dugoutCowsV57.push({ role: 'subsIM', subs: subsList, kit0IM: subKit0IM, kit1IM: subKit1IM, headIM: subHeadIM, dummy: new THREE.Object3D() });
    }
    flushInstBuckets();
    freezeStatic(g);
    standRoot.add(g); _sdV28 = g;
    if (sdNorth.children.length) registerStadiumSectorV62('sd-north', sdNorth, -(hx + 12), 0, -(hz + 9), hx + 12, 5, -(hz - 0.5), 0, false, 0, -1);
    if (sdSouth.children.length) registerStadiumSectorV62('sd-south', sdSouth, -(hx + 12), 0, hz - 0.5, hx + 12, 5, hz + 6, 0, false, 0, 1);
    if (sdWest.children.length) registerStadiumSectorV62('sd-west', sdWest, -(Xo + 8), 0, -(hz + 6), -(hx - 0.5), 14, hz + 6, 0, false, -1, 0);
    if (sdEast.children.length) registerStadiumSectorV62('sd-east', sdEast, hx - 0.5, 0, -(hz + 6), Xo + 8, 14, hz + 6, 0, false, 1, 0);
    if (sdExt.children.length) registerStadiumSectorV62('sd-exterior', sdExt, -(outer + 96), 0, -(Zn + 96), outer + 96, 62, Zs + 96, 0, false, 0, 0);
    syncStadiumSectorIndexV62();
  } catch (e) { try { console.warn('stadiumDetailV28', e); } catch (_) { window.__cbLog && window.__cbLog(_); } }
}
const _applyStadiumStyleV28 = applyStadiumStyle;
applyStadiumStyle = function () { const r = _applyStadiumStyleV28.apply(this, arguments); stadiumDetailV28(); return r; };

// v28: Тренировочная арена — мини-игры на удары, пасы и дриблинг поверх настоящей игровой логики:
// обычный матч 5x5 без вступительной церемонии, ограниченное время, часть коров «замораживается» штатным механизмом c.freeze.
SCREENS.push('training', 'trainres');
var trainV28 = null;
var trainGroupV57 = null;
const TRAIN_KEY_V28 = 'cowball_train_v28';
const TRAIN_DRILLS_V28 = { shots: { time: 60 }, passes: { time: 90 }, dribble: { time: 90 }, freekick: { time: 75 }, targets: { time: 60 }, slalom: { time: 75 } };
const TRAIN_TXT_V28 = {
  title: { ru: 'Тренировочная арена', en: 'Training Arena', fr: "Salle d'entraînement", es: 'Arena de entrenamiento', tr: 'Antrenman Arenası', az: 'Məşq arenası' },
  tile: { ru: 'Тренировка', en: 'Training', fr: 'Entraînement', es: 'Entrenamiento', tr: 'Antrenman', az: 'Məşq' },
  tileSub: { ru: 'Удары, пасы, штрафные, мишени', en: 'Shots, passes, free kicks, targets', fr: 'Tirs, passes, coups francs, cibles', es: 'Tiros, pases, faltas y dianas', tr: 'Şut, pas, frikik ve hedefler', az: 'Zərbə, ötürmə, cərimə və hədəflər' },
  shots: { ru: 'Удары', en: 'Shooting', fr: 'Tirs', es: 'Tiros', tr: 'Şut', az: 'Zərbələr' },
  passes: { ru: 'Пасы', en: 'Passing', fr: 'Passes', es: 'Pases', tr: 'Paslar', az: 'Ötürmələr' },
  dribble: { ru: 'Дриблинг', en: 'Dribbling', fr: 'Dribbles', es: 'Regates', tr: 'Dripling', az: 'Driblinq' },
  freekick: { ru: 'Штрафные', en: 'Free Kicks', fr: 'Coups francs', es: 'Tiros libres', tr: 'Frikik', az: 'Cərimə zərbələri' },
  targets: { ru: 'Мишени в углах', en: 'Corner Targets', fr: 'Cibles des lucarnes', es: 'Dianas de escuadra', tr: 'Köşe Hedefleri', az: 'Künc hədəfləri' },
  slalom: { ru: 'Слалом на время', en: 'Timed Slalom', fr: 'Slalom chronométré', es: 'Eslalon contrarreloj', tr: 'Zamanlı Slalom', az: 'Vaxtlı slalom' },
  shotsD: { ru: '60 секунд. Соперники и партнёры стоят, играет только вратарь. Забей как можно больше голов.', en: '60 seconds. Opponents and teammates stand still, only the goalkeeper plays. Score as many goals as you can.', fr: '60 secondes. Adversaires et coéquipiers immobiles, seul le gardien joue. Marque un maximum de buts.', es: '60 segundos. Rivales y compañeros inmóviles, solo juega el portero. Marca todos los goles que puedas.', tr: '60 saniye. Rakipler ve takım arkadaşları durur, sadece kaleci oynar. Olabildiğince çok gol at.', az: '60 saniyə. Rəqiblər və komanda yoldaşları durur, yalnız qapıçı oynayır. Mümkün qədər çox qol vur.' },
  passesD: { ru: '90 секунд. Соперники стоят, партнёры играют. Разыгрывай мяч с партнёрами и забивай.', en: '90 seconds. Opponents stand still, teammates play. Combine passes with teammates and score.', fr: '90 secondes. Adversaires immobiles, coéquipiers actifs. Enchaîne les passes et marque.', es: '90 segundos. Rivales inmóviles, compañeros activos. Combina pases y marca.', tr: '90 saniye. Rakipler durur, takım arkadaşları oynar. Pas yap ve gol at.', az: '90 saniyə. Rəqiblər durur, komanda yoldaşları oynayır. Ötürmələr edib qol vur.' },
  dribbleD: { ru: '90 секунд. Партнёры стоят, соперники защищаются. Обводи защитников и забивай сам.', en: '90 seconds. Teammates stand still, opponents defend. Dribble past defenders and score yourself.', fr: '90 secondes. Coéquipiers immobiles, adversaires défendent. Dribble et marque.', es: '90 segundos. Compañeros inmóviles, rivales defienden. Regatea y marca tú mismo.', tr: '90 saniye. Takım arkadaşları durur, rakipler savunur. Savunmacıları geç ve gol at.', az: '90 saniyə. Komanda yoldaşları durur, rəqiblər müdafiə edir. Müdafiəçiləri keç və qol vur.' },
  freekickD: { ru: '75 секунд. Обведи стенку из трёх защитников и переиграй вратаря со штрафного.', en: '75 seconds. Bend your shot around the 3-cow wall past the keeper.', fr: '75 secondes. Enroule ta frappe au-dessus du mur de 3 joueurs.', es: '75 segundos. Supera la barrera de 3 vacas y bate al portero.', tr: '75 saniye. 3 kişilik barajı aş ve kaleciyi avla.', az: '75 saniyə. 3 oyunçudan ibarət səddi keç və qapıçını məğlub et.' },
  targetsD: { ru: '60 секунд. Попадай в кольца по углам ворот (+2 за мишень), чтобы набить максимум очков.', en: '60 seconds. Hit the 4 corner rings inside the goal (+2 per target) for maximum points.', fr: '60 secondes. Touche les 4 cibles dans les coins (+2 par cible).', es: '60 segundos. Golpea las 4 dianas en las esquinas (+2 por diana).', tr: '60 saniye. Kaledeki 4 köşe halkasını vur (+2 puan).', az: '60 saniyə. Qapı künclərindəki 4 halqanı vur (+2 xal).' },
  slalomD: { ru: '75 секунд. Проведи мяч через 5 светящихся ворот слалома по очереди (+2 за серию).', en: '75 seconds. Dribble through 5 glowing slalom gates in sequence (+2 per run).', fr: '75 secondes. Dribble entre les 5 portes de slalom dans l’ordre (+2 par série).', es: '75 segundos. Regatea por las 5 puertas de eslalon en orden (+2 por serie).', tr: '75 saniye. Topu sırayla 5 slalom kapısından geçir (+2 puan).', az: '75 saniyə. Topu ardıcıl 5 slalom qapısından keçir (+2 xal).' },
  medalBronze: { ru: 'Бронза', en: 'Bronze', fr: 'Bronze', es: 'Bronce', tr: 'Bronz', az: 'Bürünc' },
  medalSilver: { ru: 'Серебро', en: 'Silver', fr: 'Argent', es: 'Plata', tr: 'Gümüş', az: 'Gümüş' },
  medalGold: { ru: 'Золото', en: 'Gold', fr: 'Or', es: 'Oro', tr: 'Altın', az: 'Qızıl' },
  best: { ru: 'Рекорд', en: 'Best', fr: 'Record', es: 'Récord', tr: 'Rekor', az: 'Rekord' },
  goals: { ru: 'Очков', en: 'Points', fr: 'Points', es: 'Puntos', tr: 'Puan', az: 'Xal' },
  start: { ru: 'Начать', en: 'Start', fr: 'Commencer', es: 'Empezar', tr: 'Başla', az: 'Başla' },
  back: { ru: 'Назад', en: 'Back', fr: 'Retour', es: 'Atrás', tr: 'Geri', az: 'Geri' },
  done: { ru: 'Время вышло!', en: "Time's up!", fr: 'Temps écoulé !', es: '¡Se acabó el tiempo!', tr: 'Süre doldu!', az: 'Vaxt bitdi!' },
  record: { ru: 'Новый рекорд!', en: 'New record!', fr: 'Nouveau record !', es: '¡Nuevo récord!', tr: 'Yeni rekor!', az: 'Yeni rekord!' },
  again: { ru: 'Ещё раз', en: 'Again', fr: 'Rejouer', es: 'Otra vez', tr: 'Tekrar', az: 'Yenidən' },
  menu: { ru: 'В меню', en: 'Menu', fr: 'Menu', es: 'Menú', tr: 'Menü', az: 'Menyu' }
};
const trT = k => { const o = TRAIN_TXT_V28[k]; return o ? (o[settings.lang] || o.ru) : k; };
function trainMedalV57(goals) {
  const n = goals | 0;
  if (n >= 10) return { cls: 'gold', icon: '🥇', name: trT('medalGold') };
  if (n >= 6) return { cls: 'silver', icon: '🥈', name: trT('medalSilver') };
  if (n >= 3) return { cls: 'bronze', icon: '🥉', name: trT('medalBronze') };
  return null;
}
function trainBestV28() { try { return JSON.parse(localStorage.getItem(TRAIN_KEY_V28)) || {}; } catch (e) { return {}; } }
function trainSaveBestV28(kind, goals) {
  const b = trainBestV28(), rec = goals > (b[kind] | 0);
  if (rec) { b[kind] = goals; try { localStorage.setItem(TRAIN_KEY_V28, JSON.stringify(b)); } catch (e) { window.__cbLog && window.__cbLog(e); } }
  return rec;
}
function clearTrainPropsV57() {
  if (trainGroupV57) {
    if (trainGroupV57.parent) trainGroupV57.parent.remove(trainGroupV57);
    (trainGroupV57.userData.own || []).forEach(o => o && o.dispose && o.dispose());
    trainGroupV57 = null;
  }
}
function buildTrainPropsV57(kind) {
  clearTrainPropsV57();
  if (!trainV28) return;
  const g = new THREE.Group(), own = []; g.userData.own = own;
  if (kind === 'targets') {
    const tList = [
      { id: 0, x: FX + FW - 4, y: H / 2 - GH / 2 + 28, h: 1.52, hit: false },
      { id: 1, x: FX + FW - 4, y: H / 2 + GH / 2 - 28, h: 1.52, hit: false },
      { id: 2, x: FX + FW - 4, y: H / 2 - GH / 2 + 30, h: 0.45, hit: false },
      { id: 3, x: FX + FW - 4, y: H / 2 + GH / 2 - 30, h: 0.45, hit: false }
    ];
    const ringGeo = new THREE.TorusGeometry(0.42, 0.065, 8, 22);
    const coreGeo = new THREE.CircleGeometry(0.35, 16);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd23f });
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xff4d6d, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
    own.push(ringGeo, coreGeo, ringMat, coreMat);
    tList.forEach(t => {
      const holder = new THREE.Group();
      const ring = new THREE.Mesh(ringGeo, ringMat);
      const disc = new THREE.Mesh(coreGeo, coreMat);
      holder.add(ring, disc);
      holder.rotation.y = Math.PI / 2;
      holder.position.set(wx(t.x), t.h, wz(t.y));
      g.add(holder);
      t.mesh = holder;
    });
    trainV28.targets = tList;
  } else if (kind === 'slalom') {
    const gList = [
      { x: FX + FW * 0.34, y: H / 2 - 75 },
      { x: FX + FW * 0.46, y: H / 2 + 75 },
      { x: FX + FW * 0.58, y: H / 2 - 75 },
      { x: FX + FW * 0.70, y: H / 2 + 75 },
      { x: FX + FW * 0.82, y: H / 2 }
    ];
    const coneGeo = new THREE.ConeGeometry(0.26, 0.72, 10);
    const barGeo = new THREE.BoxGeometry(0.14, 0.04, 2.2);
    own.push(coneGeo, barGeo);
    gList.forEach((gt, idx) => {
      const mC = new THREE.MeshLambertMaterial({ color: idx === 0 ? 0xb8ff3d : 0xf5c84b });
      const mB = new THREE.MeshBasicMaterial({ color: idx === 0 ? 0xb8ff3d : 0xf5c84b, transparent: true, opacity: idx === 0 ? 0.85 : 0.25 });
      own.push(mC, mB);
      const holder = new THREE.Group();
      const c1 = new THREE.Mesh(coneGeo, mC); c1.position.set(0, 0.36, -1.1);
      const c2 = new THREE.Mesh(coneGeo, mC); c2.position.set(0, 0.36, 1.1);
      const bar = new THREE.Mesh(barGeo, mB); bar.position.set(0, 0.03, 0);
      holder.add(c1, c2, bar);
      holder.position.set(wx(gt.x), 0, wz(gt.y));
      g.add(holder);
      gt.mesh = holder; gt.matC = mC; gt.matB = mB;
    });
    trainV28.slalomGates = gList;
    trainV28.slalomIdx = 0;
  }
  scene.add(g);
  trainGroupV57 = g;
}
function setupFreekickSpotV57() {
  const me = players[0] && players[0].cow;
  if (!me) return;
  me.x = FX + FW * 0.67; me.y = H / 2; me.vx = 0; me.vy = 0;
  ball.x = me.x + 18; ball.y = me.y; ball.vx = 0; ball.vy = 0; ball.h = 0; ball.vh = 0; ball.carrier = null; ball.holder = null;
  const wallCows = cows.filter(c => c.team === 1 && c.role !== 'gk').slice(0, 3);
  wallCows.forEach((wc, wi) => {
    wc.x = FX + FW * 0.79; wc.y = H / 2 + (wi - 1) * 20;
    wc.vx = 0; wc.vy = 0; wc.freeze = 90; wc.faceAng = Math.PI;
  });
  if (trainV28) { trainV28.fkWaitT = 0; trainV28.wallJumped = false; }
}
function renderTrainV28() {
  const b = trainBestV28();
  $('sc-training').innerHTML = '<div class="wcol"><div class="hubbody"><h1 class="ttl">' + trT('title') + '</h1>' +
    ['shots', 'passes', 'dribble', 'freekick', 'targets', 'slalom'].map(k => {
      const m = trainMedalV57(b[k] | 0);
      const mHtml = m ? `<span class="trainMedalV57 ${m.cls}">${m.icon} ${m.name}</span>` : '';
      return '<button class="cc" data-a="trainstart" data-v="' + k + '"><b>' + trT(k) + ' ' + mHtml + '</b><small>' + trT(k + 'D') + '</small><small>' + trT('best') + ': ' + (b[k] | 0) + ' ' + trT('goals').toLowerCase() + '</small></button>';
    }).join('') +
    '</div><div class="tfoot"><button class="mi" data-a="home">' + trT('back') + '</button></div></div>';
}
function trainStartV28(kind) {
  const D = TRAIN_DRILLS_V28[kind]; if (!D) return;
  clearTrainPropsV57();
  const me = teamById(settings.myTeam) || TEAMS[0], opps = TEAMS.filter(t => t.id !== me.id), opp = opps[(_simNext() * opps.length) | 0];
  trainV28 = { kind, on: true, fkWaitT: 0, wallJumped: false, targets: [], slalomIdx: 0, slalomGates: [] };
  setScreen(null);
  Object.assign(matchCfg, { tA: me, tB: opp, size: 5, form: '', formB: '', versus: false, ko: false, comp: false, style: 'bal', noTactics: true, training: true });
  matchCfg.formB = pickAIForm(matchCfg); matchCfg.styleB = pickAIStyle(); buildMatch(matchCfg);
  score = [0, 0]; timeLeft = D.time; matchFrames = 0; stats = newStats(); lastMinute = false; clearRecV62();
  clearFx(); bannerEl().innerHTML = ''; chipTxt = ''; const chEl = _uiElV57('chips'); if (chEl) chEl.innerHTML = '';
  applyEnv(settings.tod, settings.weather); introEv = {};
  buildTrainPropsV57(kind);
  beginReady(false);
  if (kind === 'freekick') setupFreekickSpotV57();
}
function trainTickV28() {
  const T = trainV28;
  if (!T || !T.on || !matchCfg || !matchCfg.training) return;
  if (state !== 'play' && state !== 'ready' && state !== 'goal') return;
  const me = players[0] && players[0].cow;
  cows.forEach(c => {
    if (c === me || c.role === 'gk') return;
    const still = T.kind === 'shots' || T.kind === 'freekick' || T.kind === 'targets' || T.kind === 'slalom' || (T.kind === 'passes' && c.team === 1) || (T.kind === 'dribble' && c.team === 0);
    if (still && !(c.freeze > 30)) c.freeze = 60;
  });
  if (state !== 'play') return;
  if (T.kind === 'freekick' && me) {
    if (ball.x > FX + FW * 0.72 && Math.hypot(ball.vx, ball.vy) > 4 && !T.wallJumped) {
      T.wallJumped = true;
      cows.filter(c => c.team === 1 && c.role !== 'gk').slice(0, 3).forEach(wc => { wc.wallHopT = 1.0; });
    }
    if (Math.hypot(ball.x - me.x, ball.y - me.y) > 95 && Math.hypot(ball.vx, ball.vy) < 1.2) {
      T.fkWaitT = (T.fkWaitT || 0) + 1;
      if (T.fkWaitT > 45) setupFreekickSpotV57();
    } else T.fkWaitT = 0;
  } else if (T.kind === 'targets' && Array.isArray(T.targets)) {
    let alive = 0;
    T.targets.forEach(t => {
      if (t.hit) return;
      alive++;
      if (t.mesh) t.mesh.rotation.z = clock * 0.05;
      if (Math.hypot(ball.x - t.x, ball.y - t.y) < 18 && Math.abs((ball.h || 0) - t.h) < 0.68) {
        t.hit = true;
        if (t.mesh) t.mesh.visible = false;
        score[0] += 2;
        try { SFX.bell(); } catch (_) {}
      }
    });
    if (alive === 0) {
      T.targets.forEach(t => { t.hit = false; if (t.mesh) t.mesh.visible = true; });
    }
  } else if (T.kind === 'slalom' && me && Array.isArray(T.slalomGates) && T.slalomGates.length) {
    const gt = T.slalomGates[T.slalomIdx];
    if (gt && Math.hypot(ball.x - gt.x, ball.y - gt.y) < 34 && Math.hypot(me.x - gt.x, me.y - gt.y) < 58) {
      try { SFX.pick(); } catch (_) {}
      T.slalomIdx++;
      if (T.slalomIdx >= T.slalomGates.length) {
        T.slalomIdx = 0;
        score[0] += 2;
        try { SFX.bell(); } catch (_) {}
      }
      T.slalomGates.forEach((gItem, gi) => {
        const isNext = gi === T.slalomIdx;
        const done = gi < T.slalomIdx;
        if (gItem.matC) gItem.matC.color.setHex(isNext ? 0xb8ff3d : done ? 0x54687d : 0xf5c84b);
        if (gItem.matB) { gItem.matB.color.setHex(isNext ? 0xb8ff3d : 0xf5c84b); gItem.matB.opacity = isNext ? 0.85 : done ? 0.08 : 0.25; }
      });
    }
  }
}
function trainFinishV28() {
  const T = trainV28; if (!T) return;
  T.on = false; const kind = T.kind, goals = score[0] | 0, isRec = trainSaveBestV28(kind, goals), b = trainBestV28(), medal = trainMedalV57(goals);
  clearTrainPropsV57();
  try { SFX.whistle(0.9); } catch (e) { window.__cbLog && window.__cbLog(e); }
  matchCfg.training = false;
  goHome();
  const medalHtml = medal ? `<div class="utStat"><small>Медаль</small><b class="trainMedalV57 ${medal.cls}">${medal.icon} ${medal.name}</b></div>` : '';
  $('sc-trainres').innerHTML = '<div class="wcol"><div class="hubbody"><h1 class="ttl">' + trT('done') + '</h1>' +
    '<div class="utPanel"><h3>' + trT(kind) + '</h3><div class="utSummary"><div class="utStat"><small>' + trT('goals') + '</small><b>' + goals + '</b></div><div class="utStat"><small>' + trT('best') + '</small><b>' + (b[kind] | 0) + '</b></div>' + medalHtml + '</div>' +
    (isRec && goals > 0 ? '<div class="utNotice">' + trT('record') + '</div>' : '') + '</div></div>' +
    '<div class="tfoot"><button class="mi pri" data-a="trainstart" data-v="' + kind + '">' + trT('again') + '</button><button class="mi" data-a="training">' + trT('title') + '</button><button class="mi" data-a="home">' + trT('menu') + '</button></div></div>';
  show('trainres');
}
ACT.training = function () { renderTrainV28(); show('training'); };
ACT.trainstart = function (d) { trainStartV28(d.v); };
const _updateHUDV28 = updateHUD;
updateHUD = function () { trainTickV28(); return _updateHUDV28.apply(this, arguments); };
const _endMatchV28 = endMatch;
endMatch = function () { if (trainV28 && trainV28.on && matchCfg && matchCfg.training) { trainFinishV28(); return; } return _endMatchV28.apply(this, arguments); };
const _renderHomeV28 = renderHome;
renderHome = function () {
  _renderHomeV28.apply(this, arguments);
  const t = document.getElementById('tiles'), ut = t && t.querySelector('[data-a="ut"]');
  if (ut && !t.querySelector('[data-a="training"]') && (_homeTabV72 === 'all' || _homeTabV72 === 'matches')) ut.insertAdjacentHTML('beforebegin', '<button class="mi" data-a="training"><span>' + trT('tile') + '</span><small>' + trT('tileSub') + '</small></button>');
};


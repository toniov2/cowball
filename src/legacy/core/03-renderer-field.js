// ================== Three.js: сцена ==================
function createWebGLRendererV81(canvasEl) {
  const keepBuf = !!__cbIsSoftwareGl;
  const attempts = [
    { canvas: canvasEl, antialias: !__cbIsSoftwareGl, stencil: false, powerPreference: 'high-performance', alpha: false, preserveDrawingBuffer: keepBuf },
    { canvas: canvasEl, antialias: false, stencil: false, powerPreference: 'default', alpha: false, preserveDrawingBuffer: keepBuf },
    { canvas: canvasEl, antialias: false, stencil: false, alpha: false, preserveDrawingBuffer: keepBuf, failIfMajorPerformanceCaveat: false },
  ];
  let lastErr = null;
  for (let i = 0; i < attempts.length; i++) {
    try { return new THREE.WebGLRenderer(attempts[i]); } catch (e) { lastErr = e; }
  }
  const sp = document.getElementById('splash');
  if (sp) {
    sp.innerHTML = '<div class="cb-boot-warn"><strong>WebGL недоступен</strong>Браузер отключил аппаратное ускорение или WebGL. Включи WebGL / аппаратное ускорение в настройках браузера и обнови страницу.</div>';
  }
  throw lastErr || new Error('WebGL unavailable');
}
const renderer = createWebGLRendererV81($('gl'));
const cbGpuProfileV88 = (() => {
  const gl = renderer.getContext ? renderer.getContext() : null;
  const isWebGL2 = !!(renderer.capabilities && renderer.capabilities.isWebGL2);
  let rendererName = '', vendorName = '';
  if (gl) {
    try {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      rendererName = String((dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '') || gl.getParameter(gl.RENDERER) || '');
      vendorName = String((dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : '') || gl.getParameter(gl.VENDOR) || '');
    } catch (_) {}
  }
  const hasHalfFloatRT = !!(gl && ((isWebGL2 && gl.getExtension('EXT_color_buffer_float')) || (!isWebGL2 && gl.getExtension('OES_texture_half_float') && gl.getExtension('EXT_color_buffer_half_float'))));
  const hasFloatLinear = !!(gl && (isWebGL2 ? (gl.getExtension('OES_texture_half_float_linear') || gl.getExtension('OES_texture_float_linear')) : gl.getExtension('OES_texture_half_float_linear')));
  const probe = {
    renderer: rendererName,
    vendor: vendorName,
    isWebGL2,
    maxSamples: isWebGL2 ? Math.max(0, renderer.capabilities.maxSamples || 4) : 0,
    maxAnisotropy: renderer.capabilities && renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 1,
    maxTextureSize: renderer.capabilities ? (renderer.capabilities.maxTextureSize || 4096) : 4096,
    hasHalfFloatRT,
    hasFloatLinear,
    isTouch: IS_TOUCH
  };
  const clsFn = window.CowballModules && window.CowballModules.gpuProfile && window.CowballModules.gpuProfile.classifyGpuHardware;
  const prof = typeof clsFn === 'function' ? clsFn(probe) : {
    family: __cbIsSoftwareGl ? 'software' : 'other',
    tierClass: __cbIsSoftwareGl ? 'software' : (IS_TOUCH ? 'mobile' : 'integrated'),
    isSoftwareGl: __cbIsSoftwareGl,
    isWebGL2,
    rendererName,
    vendorName,
    recommendedAnisotropy: __cbIsSoftwareGl ? 1 : Math.min(4, probe.maxAnisotropy),
    recommendedMsaaSamples: (__cbIsSoftwareGl || !isWebGL2) ? 0 : 2,
    preferHalfFloatRT: false,
    shadowMapCap: __cbIsSoftwareGl ? 512 : 1024,
    dprMaxCap: __cbIsSoftwareGl ? 1.0 : 1.35,
    allowAoAndDof: !__cbIsSoftwareGl && !IS_TOUCH,
    label: __cbIsSoftwareGl ? 'Software GL' : (rendererName || 'WebGL')
  };
  window.__cbGpuProfileV88 = prof;
  return prof;
})();
const getOptimalAnisotropyV88 = (cap = 8) => __cbIsSoftwareGl ? 1 : Math.max(1, Math.min(cap, cbGpuProfileV88.recommendedAnisotropy || 4));
window.CowballV2Hook = window.CowballV2Hook || {}; window.CowballV2Hook.renderer = renderer;   // v51: Phase 1 bridge (profiler reads renderer.info)
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.00;
renderer.shadowMap.enabled = (typeof settings === 'undefined') ? true : (settings.gfxShadows !== false);
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
if (renderer.domElement) {
  renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); }, false);
  renderer.domElement.addEventListener('webglcontextrestored', () => { try { applyRes(); } catch (_) {} }, false);
}
let renderScale = 1, camF = 1;
const computePR = () => __cbIsSoftwareGl ? 1 : Math.min(Number(window.devicePixelRatio) || 1, cbGpuProfileV88 && cbGpuProfileV88.dprMaxCap ? Math.min(cbGpuProfileV88.dprMaxCap, 1.25) : 1.25);
let _appliedPixelRatioV33 = 0, _appliedWidthV33 = 0, _appliedHeightV33 = 0;
let _opaqueMenuRendered = false;
function applyRes() {
  _opaqueMenuRendered = false;
  renderScale = 1;
  const pr = computePR();
  const w = Math.max(1, Math.round(window.innerWidth));
  const h = Math.max(1, Math.round(window.innerHeight));
  if (Math.abs(pr - _appliedPixelRatioV33) > 0.01) {
    renderer.setPixelRatio(pr);
    _appliedPixelRatioV33 = pr;
    _appliedWidthV33 = _appliedHeightV33 = 0;
  }
  if (w !== _appliedWidthV33 || h !== _appliedHeightV33) {
    renderer.setSize(w, h, false);
    _appliedWidthV33 = w;
    _appliedHeightV33 = h;
  }
}
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x060d20);
const camera = new THREE.PerspectiveCamera(50, 2, 0.1, 240);
const hemi = new THREE.HemisphereLight(0xffffff, 0x36552b, 1.05); scene.add(hemi);
const dirL = new THREE.DirectionalLight(0xfff6e2, 0.98); dirL.position.set(-12, 24, 13);
dirL.castShadow = (typeof settings === 'undefined') ? true : (settings.gfxShadows !== false);
dirL.target.position.set(0, 0, 0); dirL.target.userData.isLightTarget = true; scene.add(dirL.target); scene.add(dirL);
const M = c => new THREE.MeshLambertMaterial({ color: c });
const MPBR = (c, opts) => {
  const o = { color: c };
  if (opts) {
    if (opts.map) o.map = opts.map;
    if (opts.vertexColors) o.vertexColors = true;
    if (opts.side !== undefined) o.side = opts.side;
    if (opts.transparent) o.transparent = true;
    if (opts.opacity !== undefined) o.opacity = opts.opacity;
    if (opts.depthWrite !== undefined) o.depthWrite = opts.depthWrite;
    if (opts.polygonOffset) { o.polygonOffset = true; o.polygonOffsetFactor = opts.polygonOffsetFactor || 0; o.polygonOffsetUnits = opts.polygonOffsetUnits || 0; }
    if (opts.useNormal) {
      o.specular = new THREE.Color(opts.specular !== undefined ? opts.specular : 0x101412);
      o.shininess = opts.shininess !== undefined ? opts.shininess : 4;
      return new THREE.MeshPhongMaterial(o);
    }
  }
  return new THREE.MeshLambertMaterial(o);
};
// Stage 1: Procedural Noise & ACES Filmic (always ON), Normal Mapping & Roughness Map (toggleable)
const _procSurfaceCacheV106 = Object.create(null);
const _normalMapTargetsV106 = [];
const _roughnessMapTargetsV107 = [];
function getProcSurfacePackV106(kind, size, rx, ry, normStrength, albedoContrast, warmTint) {
  const sz = size || 128, txX = rx || 1, txY = ry || 1, ns = normStrength || 2.2;
  const ac = albedoContrast !== undefined ? albedoContrast : 0.22, wt = warmTint || 0;
  const key = `${kind}|${sz}|${txX}|${txY}|${ns}|${ac}|${wt}`;
  if (_procSurfaceCacheV106[key]) return _procSurfaceCacheV106[key];
  const pm = window.CowballModules && window.CowballModules.proceduralMaterials;
  if (!pm || typeof pm.buildProceduralHeightfield !== 'function') return null;
  const hf = pm.buildProceduralHeightfield(kind, sz, 1337 + kind.charCodeAt(0) * 31);
  const nRgba = pm.heightfieldToNormalRgba(hf, sz, ns);
  const aRgba = pm.heightfieldToAlbedoNoiseRgba(hf, sz, ac, wt);
  const sRgba = typeof pm.heightfieldToSpecularRgba === 'function' ? pm.heightfieldToSpecularRgba(hf, sz, kind) : null;
  const roughProf = typeof pm.buildRoughnessProfile === 'function' ? pm.buildRoughnessProfile(kind) : null;
  const aniso = getOptimalAnisotropyV88(4);
  const normalTex = new THREE.DataTexture(nRgba, sz, sz, THREE.RGBAFormat);
  normalTex.wrapS = normalTex.wrapT = THREE.RepeatWrapping;
  normalTex.repeat.set(txX, txY);
  normalTex.generateMipmaps = true;
  normalTex.minFilter = THREE.LinearMipmapLinearFilter;
  normalTex.magFilter = THREE.LinearFilter;
  normalTex.anisotropy = aniso;
  normalTex.needsUpdate = true;

  const albedoTex = new THREE.DataTexture(aRgba, sz, sz, THREE.RGBAFormat);
  albedoTex.encoding = THREE.sRGBEncoding;
  albedoTex.wrapS = albedoTex.wrapT = THREE.RepeatWrapping;
  albedoTex.repeat.set(txX, txY);
  albedoTex.generateMipmaps = true;
  albedoTex.minFilter = THREE.LinearMipmapLinearFilter;
  albedoTex.magFilter = THREE.LinearFilter;
  albedoTex.anisotropy = aniso;
  albedoTex.needsUpdate = true;

  let specularTex = null;
  if (sRgba) {
    specularTex = new THREE.DataTexture(sRgba, sz, sz, THREE.RGBAFormat);
    specularTex.wrapS = specularTex.wrapT = THREE.RepeatWrapping;
    specularTex.repeat.set(txX, txY);
    specularTex.generateMipmaps = true;
    specularTex.minFilter = THREE.LinearMipmapLinearFilter;
    specularTex.magFilter = THREE.LinearFilter;
    specularTex.anisotropy = aniso;
    specularTex.needsUpdate = true;
  }

  const pack = { normalTex, albedoTex, specularTex, roughProf };
  _procSurfaceCacheV106[key] = pack;
  return pack;
}
function registerNormalMapTargetV106(mat, normalTex, sx, sy) {
  if (!mat || !normalTex) return;
  const rec = { mat, tex: normalTex, sx: sx === undefined ? 1 : sx, sy: sy === undefined ? sx : sy };
  _normalMapTargetsV106.push(rec);
  const enabled = (typeof settings === 'undefined') ? true : (settings.gfxNormalMap !== false);
  mat.normalMap = enabled ? normalTex : null;
  if (mat.normalScale && mat.normalScale.set) mat.normalScale.set(rec.sx, rec.sy);
  mat.needsUpdate = true;
  return rec;
}
function unregisterNormalMapTargetV106(mat) {
  for (let i = _normalMapTargetsV106.length - 1; i >= 0; i--) {
    if (_normalMapTargetsV106[i].mat === mat) _normalMapTargetsV106.splice(i, 1);
  }
}
function applyNormalMapSettingV106() {
  const enabled = (typeof settings === 'undefined') ? true : (settings.gfxNormalMap !== false);
  for (let i = 0; i < _normalMapTargetsV106.length; i++) {
    const rec = _normalMapTargetsV106[i];
    if (!rec || !rec.mat) continue;
    const want = enabled ? rec.tex : null;
    if (rec.mat.normalMap !== want) {
      rec.mat.normalMap = want;
      if (rec.mat.normalScale && rec.mat.normalScale.set) rec.mat.normalScale.set(rec.sx, rec.sy);
      rec.mat.needsUpdate = true;
    }
  }
}
function _applyRoughRecV107(rec, enabled) {
  const m = rec.mat;
  const wantTex = enabled ? rec.tex : null;
  const wantShin = enabled ? rec.shinOn : rec.shinOff;
  const wantSpec = enabled ? rec.specOn : rec.specOff;
  let dirty = false;
  if (m.specularMap !== wantTex) { m.specularMap = wantTex; dirty = true; }
  if (m.shininess !== wantShin) { m.shininess = wantShin; dirty = true; }
  if (m.specular && m.specular.getHex && m.specular.getHex() !== wantSpec) { m.specular.setHex(wantSpec); dirty = true; }
  if (dirty) m.needsUpdate = true;
}
function registerRoughnessMapTargetV107(mat, pack) {
  if (!mat || !pack || !pack.specularTex || !pack.roughProf) return;
  const p = pack.roughProf;
  const rec = {
    mat,
    tex: pack.specularTex,
    shinOn: p.shininess,
    specOn: p.specHex,
    shinOff: p.baseShininess,
    specOff: p.baseSpecHex,
  };
  _roughnessMapTargetsV107.push(rec);
  const enabled = (typeof settings === 'undefined') ? true : (settings.gfxRoughnessMap !== false);
  _applyRoughRecV107(rec, enabled);
  return rec;
}
function unregisterRoughnessMapTargetV107(mat) {
  for (let i = _roughnessMapTargetsV107.length - 1; i >= 0; i--) {
    if (_roughnessMapTargetsV107[i].mat === mat) _roughnessMapTargetsV107.splice(i, 1);
  }
}
function applyRoughnessMapSettingV107() {
  const enabled = (typeof settings === 'undefined') ? true : (settings.gfxRoughnessMap !== false);
  for (let i = 0; i < _roughnessMapTargetsV107.length; i++) {
    const rec = _roughnessMapTargetsV107[i];
    if (rec && rec.mat) _applyRoughRecV107(rec, enabled);
  }
}

// Stage 2: Soft Directional Shadows & Ambient Occlusion (toggleable via settings.gfxShadows / settings.gfxAo)
const _shadowCastersV108 = [];
const _shadowReceiversV108 = [];
const _aoMapTargetsV108 = [];
const _aoOverlayMeshesV108 = [];
const _verticalAoTexCacheV108 = Object.create(null);
let _lastShadowMapSizeV108 = 0;

function _isShadowEnabledV108() {
  return (typeof settings === 'undefined') ? true : (settings.gfxShadows !== false);
}
function _isAoEnabledV108() {
  return (typeof settings === 'undefined') ? true : (settings.gfxAo !== false);
}
function configureDirLightShadowV108(tod, scale) {
  const pm = window.CowballModules && window.CowballModules.proceduralMaterials;
  const cap = (typeof cbGpuProfileV88 !== 'undefined' && cbGpuProfileV88.shadowMapCap) ? cbGpuProfileV88.shadowMapCap : 1024;
  const sc = Number.isFinite(scale) && scale > 0 ? scale : ((typeof fieldVisualScale !== 'undefined' && fieldVisualScale) ? fieldVisualScale : 1);
  const cfg = (pm && typeof pm.computeDirectionalShadowConfig === 'function')
    ? pm.computeDirectionalShadowConfig(tod || 'day', sc, cap, !!__cbIsSoftwareGl)
      : {
        posX: -12 * sc, posY: 24 * sc, posZ: 13 * sc,
        left: -23.5 * sc, right: 23.5 * sc, top: 18 * sc, bottom: -18 * sc,
        near: 6, far: 68, mapSize: __cbIsSoftwareGl ? 512 : 1024,
        bias: -0.00035, normalBias: 0.015, radius: 2.6
      };
  dirL.position.set(cfg.posX, cfg.posY, cfg.posZ);
  const cam = dirL.shadow && dirL.shadow.camera;
  if (cam) {
    cam.left = cfg.left; cam.right = cfg.right;
    cam.top = cfg.top; cam.bottom = cfg.bottom;
    cam.near = cfg.near; cam.far = cfg.far;
    cam.updateProjectionMatrix();
  }
  if (dirL.shadow) {
    dirL.shadow.bias = cfg.bias;
    dirL.shadow.normalBias = cfg.normalBias;
    dirL.shadow.radius = cfg.radius;
    if (_lastShadowMapSizeV108 !== cfg.mapSize) {
      _lastShadowMapSizeV108 = cfg.mapSize;
      dirL.shadow.mapSize.set(cfg.mapSize, cfg.mapSize);
      if (dirL.shadow.map) { dirL.shadow.map.dispose(); dirL.shadow.map = null; }
    }
  }
  renderer.shadowMap.needsUpdate = true;
}
function registerShadowCasterV108(mesh) {
  if (!mesh) return;
  if (_shadowCastersV108.indexOf(mesh) < 0) _shadowCastersV108.push(mesh);
  mesh.castShadow = _isShadowEnabledV108();
}
function unregisterShadowCasterV108(obj) {
  if (!obj) return;
  for (let i = _shadowCastersV108.length - 1; i >= 0; i--) {
    const m = _shadowCastersV108[i];
    if (!m || m === obj || (obj.traverse && (function isDesc(n) { let cur = m; while (cur) { if (cur === n) return true; cur = cur.parent; } return false; })(obj))) {
      _shadowCastersV108.splice(i, 1);
    }
  }
}
function registerShadowReceiverV108(mesh) {
  if (!mesh) return;
  if (_shadowReceiversV108.indexOf(mesh) < 0) _shadowReceiversV108.push(mesh);
  mesh.receiveShadow = _isShadowEnabledV108();
}
function pruneShadowReceiversByTagV108(tagKey) {
  for (let i = _shadowReceiversV108.length - 1; i >= 0; i--) {
    const m = _shadowReceiversV108[i];
    if (!m || (m.userData && m.userData[tagKey])) _shadowReceiversV108.splice(i, 1);
  }
}
function applyShadowSettingV108() {
  const on = _isShadowEnabledV108();
  renderer.shadowMap.enabled = on;
  dirL.castShadow = on;
  for (let i = _shadowCastersV108.length - 1; i >= 0; i--) {
    const m = _shadowCastersV108[i];
    if (!m) { _shadowCastersV108.splice(i, 1); continue; }
    m.castShadow = on;
  }
  for (let i = _shadowReceiversV108.length - 1; i >= 0; i--) {
    const m = _shadowReceiversV108[i];
    if (!m) { _shadowReceiversV108.splice(i, 1); continue; }
    m.receiveShadow = on;
  }
  renderer.shadowMap.needsUpdate = true;
}
configureDirLightShadowV108('day', 1);

function getVerticalAoTexV108(minBright) {
  const mb = minBright !== undefined ? Math.round(minBright) : 138;
  if (_verticalAoTexCacheV108[mb]) return _verticalAoTexCacheV108[mb];
  const pm = window.CowballModules && window.CowballModules.proceduralMaterials;
  if (!pm || typeof pm.buildVerticalAoMapRgba !== 'function') return null;
  const rgba = pm.buildVerticalAoMapRgba(64, mb);
  const tx = new THREE.DataTexture(rgba, 64, 64, THREE.RGBAFormat);
  tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping;
  tx.minFilter = THREE.LinearFilter;
  tx.magFilter = THREE.LinearFilter;
  tx.generateMipmaps = false;
  tx.needsUpdate = true;
  _verticalAoTexCacheV108[mb] = tx;
  return tx;
}
function registerAoMapTargetV108(mat, aoTex, intensity) {
  if (!mat || !aoTex) return;
  for (let i = 0; i < _aoMapTargetsV108.length; i++) {
    if (_aoMapTargetsV108[i].mat === mat) return _aoMapTargetsV108[i];
  }
  const rec = { mat, tex: aoTex, intensity: intensity !== undefined ? intensity : 0.72 };
  _aoMapTargetsV108.push(rec);
  const on = _isAoEnabledV108();
  mat.aoMap = on ? aoTex : null;
  mat.aoMapIntensity = on ? rec.intensity : 0;
  mat.needsUpdate = true;
  return rec;
}
function unregisterAoMapTargetV108(mat) {
  for (let i = _aoMapTargetsV108.length - 1; i >= 0; i--) {
    if (_aoMapTargetsV108[i].mat === mat) _aoMapTargetsV108.splice(i, 1);
  }
}
function applyAoSettingV108() {
  const on = _isAoEnabledV108();
  for (let i = 0; i < _aoMapTargetsV108.length; i++) {
    const rec = _aoMapTargetsV108[i];
    if (!rec || !rec.mat) continue;
    const wantTex = on ? rec.tex : null;
    const wantInt = on ? rec.intensity : 0;
    if (rec.mat.aoMap !== wantTex || rec.mat.aoMapIntensity !== wantInt) {
      rec.mat.aoMap = wantTex;
      rec.mat.aoMapIntensity = wantInt;
      rec.mat.needsUpdate = true;
    }
  }
  for (let i = 0; i < _aoOverlayMeshesV108.length; i++) {
    const m = _aoOverlayMeshesV108[i];
    if (m) m.visible = on;
  }
  if (_actorAoGroupV108) _actorAoGroupV108.visible = on;
}
let _actorAoGroupV108 = null;
const _cowAoPoolV108 = [];
let _ballAoMeshV108 = null;
let _aoContactTexV108 = null;
let _aoCreaseTexV108 = null;
function _ensureContactAoTexV108() {
  if (_aoContactTexV108) return _aoContactTexV108;
  const pm = window.CowballModules && window.CowballModules.proceduralMaterials;
  if (pm && typeof pm.buildSoftContactAoRgba === 'function') {
    const rgba = pm.buildSoftContactAoRgba(64, 0.64);
    const tx = new THREE.DataTexture(rgba, 64, 64, THREE.RGBAFormat);
    tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping;
    tx.minFilter = THREE.LinearFilter;
    tx.magFilter = THREE.LinearFilter;
    tx.generateMipmaps = false;
    tx.needsUpdate = true;
    _aoContactTexV108 = tx;
  }
  return _aoContactTexV108;
}
function _ensureCreaseAoTexV108() {
  if (_aoCreaseTexV108) return _aoCreaseTexV108;
  const pm = window.CowballModules && window.CowballModules.proceduralMaterials;
  if (pm && typeof pm.buildEdgeCreaseAoRgba === 'function') {
    const rgba = pm.buildEdgeCreaseAoRgba(8, 32, 0.58);
    const tx = new THREE.DataTexture(rgba, 8, 32, THREE.RGBAFormat);
    tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping;
    tx.minFilter = THREE.LinearFilter;
    tx.magFilter = THREE.LinearFilter;
    tx.generateMipmaps = false;
    tx.needsUpdate = true;
    _aoCreaseTexV108 = tx;
  }
  return _aoCreaseTexV108;
}
function syncActorContactAoV108(cowsList, ballWX, ballH, ballWZ, ballScale) {
  const on = _isAoEnabledV108();
  if (!_actorAoGroupV108) {
    const tx = _ensureContactAoTexV108();
    if (!tx) return;
    _actorAoGroupV108 = new THREE.Group();
    _actorAoGroupV108.name = 'ActorContactAoPoolV108';
    const baseGeo = new THREE.PlaneGeometry(1, 1);
    baseGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 24; i++) {
      const mat = new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0.68, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
      const m = new THREE.Mesh(baseGeo, mat);
      m.position.y = 0.011;
      m.renderOrder = 1;
      m.visible = false;
      _actorAoGroupV108.add(m);
      _cowAoPoolV108.push(m);
    }
    const bMat = new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0.72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    _ballAoMeshV108 = new THREE.Mesh(baseGeo, bMat);
    _ballAoMeshV108.position.y = 0.010;
    _ballAoMeshV108.renderOrder = 1;
    _actorAoGroupV108.add(_ballAoMeshV108);
    scene.add(_actorAoGroupV108);
  }
  _actorAoGroupV108.visible = on;
  if (!on) return;
  const pm = window.CowballModules && window.CowballModules.proceduralMaterials;
  const calc = pm && typeof pm.computeContactAoTransform === 'function' ? pm.computeContactAoTransform : null;
  let used = 0;
  if (Array.isArray(cowsList)) {
    for (let i = 0; i < cowsList.length && used < _cowAoPoolV108.length; i++) {
      const c = cowsList[i];
      if (!c || !c.g || !c.g.visible) continue;
      const m = _cowAoPoolV108[used++];
      const h = Math.max(0, c.g.position.y - 0.008);
      const xf = calc ? calc(h, 1.82, 1.08, 2.2) : { scaleX: 1.82, scaleZ: 1.08, opacity: 1 };
      m.visible = xf.opacity > 0.02;
      if (m.visible) {
        m.position.set(c.g.position.x, 0.011, c.g.position.z);
        m.rotation.y = c.g.rotation.y;
        m.scale.set(xf.scaleX, 1, xf.scaleZ);
        m.material.opacity = 0.72 * xf.opacity;
      }
    }
  }
  for (let i = used; i < _cowAoPoolV108.length; i++) _cowAoPoolV108[i].visible = false;
  if (_ballAoMeshV108) {
    const showBall = typeof ballMesh !== 'undefined' && ballMesh && ballMesh.visible;
    const bScale = (ballScale || 1) * 0.78;
    const bxf = calc ? calc(ballH || 0, bScale, bScale, 3.0) : { scaleX: bScale, scaleZ: bScale, opacity: 1 };
    _ballAoMeshV108.visible = showBall && bxf.opacity > 0.02;
    if (_ballAoMeshV108.visible) {
      _ballAoMeshV108.position.set(ballWX || 0, 0.010, ballWZ || 0);
      _ballAoMeshV108.scale.set(bxf.scaleX, 1, bxf.scaleZ);
      _ballAoMeshV108.material.opacity = 0.76 * bxf.opacity;
    }
  }
}

// Stage 3: Fresnel Rim Light (locked ON) & Subsurface Scattering (toggleable via settings.gfxSss)
const _rimSssSharedV109 = {
  sunViewDir: { value: new THREE.Vector3(-0.35, 0.78, 0.45) },
  rimColor: { value: new THREE.Color(0xfff0c2) },
  rimParams: { value: new THREE.Vector4(0.58, 2.45, 0.56, 0.20) },
  sssEnabled: { value: (typeof settings === 'undefined' || settings.gfxSss !== false) ? 1.0 : 0.0 },
  sssProfiles: {
    ear:  { color: { value: new THREE.Color(0xff7566) }, params: { value: new THREE.Vector4(0.62, 1.85, 0.62, 0.28) } },
    flag: { color: { value: new THREE.Color(0xfff2ba) }, params: { value: new THREE.Vector4(0.78, 1.80, 0.66, 0.32) } },
    net:  { color: { value: new THREE.Color(0xfff8e6) }, params: { value: new THREE.Vector4(0.58, 1.75, 0.68, 0.36) } },
  },
  _sunWorldScratch: new THREE.Vector3(),
};
function _isSssEnabledV109() {
  return (typeof settings === 'undefined') ? true : (settings.gfxSss !== false);
}
function applySssSettingV109() {
  _rimSssSharedV109.sssEnabled.value = _isSssEnabledV109() ? 1.0 : 0.0;
}
function configureRimAndSssLightingV109(tod, weather) {
  const pm = window.CowballModules && window.CowballModules.proceduralMaterials;
  if (pm && typeof pm.computeFresnelRimLighting === 'function') {
    const rc = pm.computeFresnelRimLighting(tod || 'day', weather || 'clear');
    _rimSssSharedV109.rimColor.value.setHex(rc.colorHex);
    _rimSssSharedV109.rimParams.value.set(rc.strength, rc.power, rc.sunBias, rc.ambientLift);
  } else {
    const isDusk = tod === 'dusk', isNight = tod === 'night';
    _rimSssSharedV109.rimColor.value.setHex(isDusk ? 0xff9e4d : isNight ? 0x8bc6ff : 0xfff0c2);
    _rimSssSharedV109.rimParams.value.set(isDusk ? 0.74 : isNight ? 0.54 : 0.58, isDusk ? 2.25 : isNight ? 2.65 : 2.45, isDusk ? 0.66 : isNight ? 0.44 : 0.56, isNight ? 0.26 : 0.20);
  }
  if (pm && typeof pm.computeSubsurfaceProfile === 'function') {
    ['ear', 'flag', 'net'].forEach(k => {
      const sc = pm.computeSubsurfaceProfile(k, tod || 'day', weather || 'clear');
      const slot = _rimSssSharedV109.sssProfiles[k];
      slot.color.value.setHex(sc.scatterColorHex);
      slot.params.value.set(sc.strength, sc.power, sc.wrap, sc.thicknessBias);
    });
  }
  applySssSettingV109();
}
function updateRimSssViewUniformsV109(arg0, arg1, arg2) {
  const c = (arg0 && arg0.isCamera) ? arg0 : (arg2 && arg2.isCamera) ? arg2 : camera;
  if (!dirL || !c) return;
  c.updateMatrixWorld();
  const s = _rimSssSharedV109._sunWorldScratch;
  s.copy(dirL.position).sub(dirL.target.position);
  if (s.lengthSq() < 1e-6) s.set(-12, 24, 13);
  s.normalize().transformDirection(c.matrixWorldInverse);
  _rimSssSharedV109.sunViewDir.value.copy(s);
}
scene.onBeforeRender = updateRimSssViewUniformsV109;
function attachSurfaceLightShaderV109(mat, opts) {
  if (!mat || (mat.userData && mat.userData._cbStage3PatchedV109)) return mat;
  const o = opts || {};
  const rimScale = Number.isFinite(o.rimScale) ? o.rimScale : 0;
  const sssKind = (o.sssKind === 'ear' || o.sssKind === 'flag' || o.sssKind === 'net') ? o.sssKind : '';
  if (rimScale <= 0 && !sssKind) return mat;
  mat.userData = mat.userData || {};
  mat.userData._cbStage3PatchedV109 = true;
  const needNormal = rimScale > 0 || sssKind === 'ear' || sssKind === 'flag';
  const cacheTag = `cbS3_${rimScale.toFixed(2)}_${sssKind || 'none'}`;
  const prevCacheKey = typeof mat.customProgramCacheKey === 'function' ? mat.customProgramCacheKey.bind(mat) : null;
  mat.customProgramCacheKey = () => (prevCacheKey ? prevCacheKey() + '|' : '') + cacheTag;
  const prevBeforeCompile = typeof mat.onBeforeCompile === 'function' ? mat.onBeforeCompile.bind(mat) : null;
  mat.onBeforeCompile = (shader, rdr) => {
    if (prevBeforeCompile) prevBeforeCompile(shader, rdr);
    shader.uniforms.uCbSunViewDirV109 = _rimSssSharedV109.sunViewDir;
    shader.uniforms.uCbRimColorV109 = _rimSssSharedV109.rimColor;
    shader.uniforms.uCbRimParamsV109 = _rimSssSharedV109.rimParams;
    shader.uniforms.uCbSssEnabledV109 = _rimSssSharedV109.sssEnabled;
    if (sssKind) {
      const slot = _rimSssSharedV109.sssProfiles[sssKind];
      shader.uniforms.uCbSssColorV109 = slot.color;
      shader.uniforms.uCbSssParamsV109 = slot.params;
    }
    const vDecl = (needNormal ? 'varying vec3 vCbViewNormalV109;\n' : '') + 'varying vec3 vCbViewPosV109;\n';
    shader.vertexShader = vDecl + shader.vertexShader;
    if (needNormal) {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <defaultnormal_vertex>',
        '#include <defaultnormal_vertex>\n\tvCbViewNormalV109 = normalize( transformedNormal );'
      );
    }
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\n\tvCbViewPosV109 = - mvPosition.xyz;'
    );

    const fDecl =
      'uniform vec3 uCbSunViewDirV109;\n' +
      'uniform vec3 uCbRimColorV109;\n' +
      'uniform vec4 uCbRimParamsV109;\n' +
      'uniform float uCbSssEnabledV109;\n' +
      (sssKind ? 'uniform vec3 uCbSssColorV109;\nuniform vec4 uCbSssParamsV109;\n' : '') +
      (needNormal ? 'varying vec3 vCbViewNormalV109;\n' : '') +
      'varying vec3 vCbViewPosV109;\n';
    let fragSnippet = '';
    if (rimScale > 0) {
      fragSnippet +=
        '\n\t{\n' +
        '\t\tvec3 cbN109 = normalize( vCbViewNormalV109 );\n' +
        '\t\tif ( !gl_FrontFacing ) cbN109 = -cbN109;\n' +
        '\t\tvec3 cbV109 = normalize( vCbViewPosV109 );\n' +
        '\t\tfloat cbNdotV109 = clamp( dot( cbN109, cbV109 ), 0.0, 1.0 );\n' +
        '\t\tfloat cbFres109 = pow( 1.0 - cbNdotV109, uCbRimParamsV109.y );\n' +
        '\t\tfloat cbFresSharp109 = pow( 1.0 - cbNdotV109, uCbRimParamsV109.y * 1.45 );\n' +
        '\t\tfloat cbSunAlign109 = smoothstep( -0.35, 0.80, dot( cbN109, uCbSunViewDirV109 ) );\n' +
        '\t\tfloat cbSkyUp109 = smoothstep( -0.15, 0.85, cbN109.y );\n' +
        '\t\tfloat cbRimMask109 = cbFres109 * mix( uCbRimParamsV109.w, 1.0, cbSunAlign109 * uCbRimParamsV109.z + ( 1.0 - uCbRimParamsV109.z ) * 0.52 );\n' +
        `\t\toutgoingLight += uCbRimColorV109 * ( ( cbRimMask109 + cbFresSharp109 * 0.34 * cbSkyUp109 ) * uCbRimParamsV109.x * ${rimScale.toFixed(3)} );\n` +
        '\t}\n';
    }
    if (sssKind === 'ear') {
      fragSnippet +=
        '\tif ( uCbSssEnabledV109 > 0.5 ) {\n' +
        '\t\tvec3 cbSssN = normalize( vCbViewNormalV109 );\n' +
        '\t\tif ( !gl_FrontFacing ) cbSssN = -cbSssN;\n' +
        '\t\tvec3 cbSssV = normalize( vCbViewPosV109 );\n' +
        '\t\tvec3 cbH = normalize( uCbSunViewDirV109 + cbSssN * 0.42 );\n' +
        '\t\tfloat cbBackLit = pow( clamp( dot( cbSssV, -cbH ), 0.0, 1.0 ), uCbSssParamsV109.y );\n' +
        '\t\tfloat cbWrap = max( 0.0, ( dot( cbSssN, uCbSunViewDirV109 ) + uCbSssParamsV109.z ) / ( 1.0 + uCbSssParamsV109.z ) ) * 0.56;\n' +
        '\t\tfloat cbThin = clamp( 0.58 + smoothstep( 0.03, 0.22, diffuseColor.r - diffuseColor.b ) * 0.78, 0.42, 1.38 );\n' +
        '\t\tfloat cbTrans = ( cbBackLit * 1.32 + cbWrap + uCbSssParamsV109.w * ( 1.0 - abs( dot( cbSssN, cbSssV ) ) ) ) * cbThin;\n' +
        '\t\toutgoingLight += uCbSssColorV109 * ( cbTrans * uCbSssParamsV109.x );\n' +
        '\t}\n';
    } else if (sssKind === 'flag') {
      fragSnippet +=
        '\tif ( uCbSssEnabledV109 > 0.5 ) {\n' +
        '\t\tvec3 cbSssN = normalize( vCbViewNormalV109 );\n' +
        '\t\tif ( !gl_FrontFacing ) cbSssN = -cbSssN;\n' +
        '\t\tvec3 cbSssV = normalize( vCbViewPosV109 );\n' +
        '\t\tfloat cbBackLit = pow( clamp( dot( cbSssV, -uCbSunViewDirV109 ), 0.0, 1.0 ), uCbSssParamsV109.y );\n' +
        '\t\tfloat cbTwoSide = abs( dot( cbSssN, uCbSunViewDirV109 ) ) * 0.54 + 0.28;\n' +
        '\t\tvec3 cbClothTint = mix( diffuseColor.rgb, uCbSssColorV109, 0.38 );\n' +
        '\t\toutgoingLight += cbClothTint * ( ( cbBackLit * 1.08 + cbTwoSide * uCbSssParamsV109.w ) * uCbSssParamsV109.x );\n' +
        '\t}\n';
    } else if (sssKind === 'net') {
      fragSnippet +=
        '\tif ( uCbSssEnabledV109 > 0.5 ) {\n' +
        '\t\tvec3 cbNetV = normalize( vCbViewPosV109 );\n' +
        '\t\tfloat cbBackLit = pow( clamp( dot( cbNetV, -uCbSunViewDirV109 ), 0.0, 1.0 ), uCbSssParamsV109.y );\n' +
        '\t\tfloat cbGrazing = 0.34 + 0.78 * cbBackLit;\n' +
        '\t\toutgoingLight += uCbSssColorV109 * ( cbGrazing * uCbSssParamsV109.x );\n' +
        '\t\tdiffuseColor.a = min( 0.84, diffuseColor.a + cbGrazing * 0.20 * uCbSssParamsV109.x );\n' +
        '\t}\n';
    }
    shader.fragmentShader = fDecl + shader.fragmentShader.replace(
      '#include <envmap_fragment>',
      fragSnippet + '\t#include <envmap_fragment>'
    );
  };
  mat.needsUpdate = true;
  return mat;
}
configureRimAndSssLightingV109('day', 'clear');

// ================== Stage 4: Volumetric Fog & Emissive Bloom (v110) ==================
const _volFogExp2V110 = new THREE.FogExp2(0x9acff7, 0.0036);
const _volFogGroupV110 = new THREE.Group();
_volFogGroupV110.userData.dynamicV57 = true;
scene.add(_volFogGroupV110);

const _bloomGroupV110 = new THREE.Group();
_bloomGroupV110.userData.dynamicV57 = true;
scene.add(_bloomGroupV110);

const _stage4SharedV110 = {
  beamColor: { value: new THREE.Color(0xfff3d4) },
  beamOpacity: { value: 0.055 },
  horizonColor: { value: new THREE.Color(0xbfe2ff) },
  horizonOpacity: { value: 0.10 },
  lampHaloColor: { value: new THREE.Color(0xfff7dc) },
  lampHaloOpacity: { value: 0.24 },
  lampHaloScale: { value: 4.6 },
  boardHaloColor: { value: new THREE.Color(0x9cf048) },
  boardHaloOpacity: { value: 0.18 },
  goalHaloColor: { value: new THREE.Color(0xb8ff3d) },
  goalHaloOpacity: { value: 0.0 },
  goalBoost: { value: 0.0 },
  time: { value: 0.0 },
  baseLampColor: 0xfff7dc,
  baseLampOpacity: 0.24,
  baseLampScale: 4.6,
  baseBoardColor: 0x9cf048,
  baseBoardOpacity: 0.18,
  baseStripColor: 0xa9eb42,
  lampMat: null,
  boardFace: null,
  boardLedStrip: null,
  goalHalos: []
};

function applyVolumetricFogSettingV110() {
  const on = typeof settings === 'undefined' || settings.gfxVolumetricFog !== false;
  scene.fog = on ? _volFogExp2V110 : null;
  _volFogGroupV110.visible = on;
}

function applyEmissiveBloomSettingV110() {
  const on = typeof settings === 'undefined' || settings.gfxEmissiveBloom !== false;
  _bloomGroupV110.visible = on;
  const lm = _stage4SharedV110.lampMat;
  if (lm) lm.color.setHex(on ? 0xfffbe8 : 0xe5dcc4);
  const bf = _stage4SharedV110.boardFace;
  if (bf && bf.material) bf.material.color.setHex(on ? 0xf2f6ff : 0xcbd4e2);
  const bs = _stage4SharedV110.boardLedStrip;
  if (bs && bs.material) bs.material.color.setHex(on ? _stage4SharedV110.baseStripColor : 0x6e8c40);
}

function configureFogAndBloomV110(tod, weather) {
  const pm = window.CowballModules && window.CowballModules.proceduralMaterials;
  const t = tod || 'day';
  const w = weather || 'clear';
  if (pm && typeof pm.computeVolumetricFogConfig === 'function') {
    const fc = pm.computeVolumetricFogConfig(t, w);
    _volFogExp2V110.color.setHex(fc.fogColorHex);
    _volFogExp2V110.density = fc.fogDensity;
    _stage4SharedV110.beamColor.value.setHex(fc.beamColorHex);
    _stage4SharedV110.beamOpacity.value = fc.beamOpacity;
    _stage4SharedV110.horizonColor.value.setHex(fc.horizonColorHex);
    _stage4SharedV110.horizonOpacity.value = fc.horizonOpacity;
  } else {
    const isN = t === 'night', isD = t === 'dusk';
    _volFogExp2V110.color.setHex(isN ? 0x030816 : isD ? 0xc97b5d : 0x9ed2ff);
    _volFogExp2V110.density = (w === 'fog' ? 2.3 : 1.0) * (isN ? 0.0074 : isD ? 0.0052 : 0.0030);
    _stage4SharedV110.beamColor.value.setHex(isN ? 0xdcedff : isD ? 0xffcf94 : 0xfff3d4);
    _stage4SharedV110.beamOpacity.value = Math.min(0.58, (w === 'fog' ? 1.32 : 1.0) * (isN ? 0.44 : isD ? 0.18 : 0.05));
    _stage4SharedV110.horizonColor.value.setHex(isN ? 0x0d1f44 : isD ? 0xf4a072 : 0xbfe2ff);
    _stage4SharedV110.horizonOpacity.value = isN ? 0.22 : isD ? 0.18 : 0.09;
  }
  if (pm && typeof pm.computeEmissiveBloomConfig === 'function') {
    const bc = pm.computeEmissiveBloomConfig(t, w, 0);
    _stage4SharedV110.baseLampColor = bc.lampColorHex;
    _stage4SharedV110.baseLampOpacity = bc.lampHaloOpacity;
    _stage4SharedV110.baseLampScale = bc.lampHaloScale;
    _stage4SharedV110.baseBoardColor = bc.boardHaloColorHex;
    _stage4SharedV110.baseBoardOpacity = bc.boardHaloOpacity;
    _stage4SharedV110.baseStripColor = bc.stripColorHex;
  } else {
    const isN = t === 'night', isD = t === 'dusk';
    _stage4SharedV110.baseLampColor = isN ? 0xe8f3ff : isD ? 0xffd79c : 0xfff7dc;
    _stage4SharedV110.baseLampOpacity = isN ? 0.94 : isD ? 0.70 : 0.32;
    _stage4SharedV110.baseLampScale = isN ? 9.4 : isD ? 8.0 : 6.0;
    _stage4SharedV110.baseBoardColor = isN ? 0x72c8ff : isD ? 0xb8ff4d : 0x9cf048;
    _stage4SharedV110.baseBoardOpacity = isN ? 0.42 : isD ? 0.30 : 0.18;
    _stage4SharedV110.baseStripColor = isN ? 0x8be248 : isD ? 0xbef84d : 0xa9eb42;
  }
  _stage4SharedV110.lampHaloColor.value.setHex(_stage4SharedV110.baseLampColor);
  _stage4SharedV110.lampHaloOpacity.value = _stage4SharedV110.baseLampOpacity;
  _stage4SharedV110.lampHaloScale.value = _stage4SharedV110.baseLampScale;
  _stage4SharedV110.boardHaloColor.value.setHex(_stage4SharedV110.baseBoardColor);
  _stage4SharedV110.boardHaloOpacity.value = _stage4SharedV110.baseBoardOpacity;
  applyVolumetricFogSettingV110();
  applyEmissiveBloomSettingV110();
}

function syncStage4AtmoV110(dt, isGoal, goalTVal, teamHex) {
  const stepSec = Math.min(0.08, Math.max(0.001, (dt || 1) / 60));
  _stage4SharedV110.time.value += stepSec;
  const pm = window.CowballModules && window.CowballModules.proceduralMaterials;
  let pulse = 0;
  if (isGoal) {
    if (pm && typeof pm.computeGoalFlashEnvelope === 'function') {
      pulse = pm.computeGoalFlashEnvelope(goalTVal || 0, true);
    } else {
      const ts = Math.max(0, (goalTVal || 0) / 60);
      if (ts <= 3.6) pulse = Math.min(1, ts / 0.12) * Math.exp(-ts * 0.85) * (0.58 + 0.42 * Math.abs(Math.sin(ts * 7.8)));
    }
  }
  const boost = pulse * ((curEnv && curEnv.tod === 'day') ? 0.55 : 0.72);
  _stage4SharedV110.goalBoost.value = boost;
  if (teamHex !== undefined && teamHex !== null) {
    _stage4SharedV110.goalHaloColor.value.setHex(teamHex);
  }
  _stage4SharedV110.lampHaloOpacity.value = Math.min(0.95, _stage4SharedV110.baseLampOpacity + boost * 0.36);
  _stage4SharedV110.lampHaloScale.value = _stage4SharedV110.baseLampScale * (1 + boost * 0.28);
  _stage4SharedV110.boardHaloOpacity.value = Math.min(0.85, _stage4SharedV110.baseBoardOpacity + boost * 0.34);
  _stage4SharedV110.goalHaloOpacity.value = boost * 0.58;
  const showGoalHalos = boost > 0.015;
  for (let i = 0; i < _stage4SharedV110.goalHalos.length; i++) {
    const gh = _stage4SharedV110.goalHalos[i];
    if (gh.visible !== showGoalHalos) gh.visible = showGoalHalos;
  }
  const lsMat = _stage4SharedV110.boardLedStrip && _stage4SharedV110.boardLedStrip.material;
  if (lsMat && (typeof settings === 'undefined' || settings.gfxEmissiveBloom !== false)) {
    if (boost > 0.02 && teamHex !== undefined) {
      _stage4SharedV110._tmpCol = _stage4SharedV110._tmpCol || new THREE.Color();
      _stage4SharedV110._tmpCol.setHex(teamHex);
      lsMat.color.setHex(_stage4SharedV110.baseStripColor).lerp(_stage4SharedV110._tmpCol, Math.min(0.85, boost * 0.95));
    } else {
      lsMat.color.setHex(_stage4SharedV110.baseStripColor);
    }
  }
  if (typeof _sunFlareUniformsV114 !== 'undefined' && _sunFlareUniformsV114) {
    _sunFlareUniformsV114.uTime.value = _stage4SharedV110.time.value;
    if (typeof _sunFlareGroupV114 !== 'undefined' && _sunFlareGroupV114 && _sunFlareGroupV114.visible && typeof camera !== 'undefined' && camera) {
      const camElev = Math.min(1, Math.max(0, camera.position.y / 38));
      const pitchFade = 1.0 - Math.max(0, camElev - 0.55) * 1.15;
      _sunFlareUniformsV114.uOpacity.value = _sunFlareUniformsV114.baseOpacity * Math.max(0.28, pitchFade);
    }
  }
  if (typeof _dustMotesUniformsV115 !== 'undefined' && _dustMotesUniformsV115) {
    _dustMotesUniformsV115.uTime.value = _stage4SharedV110.time.value;
  }
}

configureFogAndBloomV110('day', 'clear');

// ================== Stage 5: Planar Reflection & Water Caustics (v111) ==================
const _dummyReflTexV111 = (() => {
  const tx = new THREE.DataTexture(new Uint8Array([14, 28, 42, 255, 14, 28, 42, 255, 14, 28, 42, 255, 14, 28, 42, 255]), 2, 2, THREE.RGBAFormat);
  tx.minFilter = THREE.LinearFilter; tx.magFilter = THREE.LinearFilter; tx.generateMipmaps = false; tx.needsUpdate = true;
  return tx;
})();
const _stage5SharedV111 = {
  rt: null,
  rtW: 0,
  rtH: 0,
  reflCam: new THREE.PerspectiveCamera(50, 2, 0.1, 240),
  reflMatrix: { value: new THREE.Matrix4() },
  tReflection: { value: _dummyReflTexV111 },
  uTime: { value: 0.0 },
  uReflOn: { value: 1.0 },
  uReflStrength: { value: 0.72 },
  uFresnelBias: { value: 0.08 },
  uFresnelPower: { value: 3.4 },
  uDistortion: { value: 0.015 },
  uCausticOn: { value: 1.0 },
  uCausticIntensity: { value: 0.54 },
  uCausticScale: { value: 0.62 },
  uCausticSpeed: { value: 0.95 },
  uCausticColor: { value: new THREE.Color(0x9ef6ff) },
  uShallowColor: { value: new THREE.Color(0x28b8c9) },
  uDeepColor: { value: new THREE.Color(0x0c5c88) },
  uSkyHintColor: { value: new THREE.Color(0x7fc4ff) },
  uSunDir: { value: new THREE.Vector3(-12, 24, 13).normalize() },
  uSunColor: { value: new THREE.Color(0xfff5db) },
  uFogColor: { value: new THREE.Color(0x9acff7) },
  uFogDensity: { value: 0.0036 },
  uShoreWestX: { value: 40.2 },
  uShoreEastX: { value: 32.7 },
  uShoreNorthZ: { value: -22.25 },
  uShoreSouthZ: { value: 29.75 },
  puddleGroup: null,
  coastalGroup: null,
  puddleMat: null,
  coastalMat: null,
  activeCoastal: false,
  activeRain: false,
  renderingRefl: false,
  _posTmp: new THREE.Vector3(),
  _dirTmp: new THREE.Vector3(),
  _lastFov: 0,
  _lastAspect: 0,
  _lastNear: 0,
  _lastFar: 0
};

function _ensurePlanarReflRtV111(w, h) {
  if (_stage5SharedV111.rt && _stage5SharedV111.rtW === w && _stage5SharedV111.rtH === h) {
    return _stage5SharedV111.rt;
  }
  if (_stage5SharedV111.rt) {
    try { _stage5SharedV111.rt.dispose(); } catch (_) {}
    _stage5SharedV111.rt = null;
  }
  const rt = new THREE.WebGLRenderTarget(w, h, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    depthBuffer: true,
    stencilBuffer: false
  });
  rt.texture.generateMipmaps = false;
  rt.texture.encoding = THREE.LinearEncoding;
  _stage5SharedV111.rt = rt;
  _stage5SharedV111.rtW = w;
  _stage5SharedV111.rtH = h;
  _stage5SharedV111.tReflection.value = rt.texture;
  return rt;
}

function applyStage5SettingsV111() {
  const reflOn = typeof settings === 'undefined' || settings.gfxPlanarReflection !== false;
  const causticOn = typeof settings === 'undefined' || settings.gfxWaterCaustics !== false;
  _stage5SharedV111.uReflOn.value = reflOn ? 1.0 : 0.0;
  _stage5SharedV111.uCausticOn.value = causticOn ? 1.0 : 0.0;
  if (_stage5SharedV111.puddleGroup) _stage5SharedV111.puddleGroup.visible = !!_stage5SharedV111.activeRain;
  if (_stage5SharedV111.coastalGroup) _stage5SharedV111.coastalGroup.visible = !!_stage5SharedV111.activeCoastal;
}

function configureStage5WaterV111(stadium, tod, weather) {
  const st = String(stadium || (typeof settings !== 'undefined' && settings.stadium) || 'classic').toLowerCase();
  const w = String(weather || (typeof curEnv !== 'undefined' && curEnv.weather) || 'clear').toLowerCase();
  const t = String(tod || (typeof curEnv !== 'undefined' && curEnv.tod) || 'day').toLowerCase();
  _stage5SharedV111.activeCoastal = st === 'coastal';
  _stage5SharedV111.activeRain = w === 'rain';

  const pm = window.CowballModules && window.CowballModules.proceduralMaterials;
  if (pm && typeof pm.computePlanarReflectionConfig === 'function') {
    const rc = pm.computePlanarReflectionConfig(st, w, t, !!__cbIsSoftwareGl, !!IS_TOUCH);
    _stage5SharedV111.uReflStrength.value = rc.reflectivity;
    _stage5SharedV111.uFresnelBias.value = rc.fresnelBias;
    _stage5SharedV111.uFresnelPower.value = rc.fresnelPower;
    _stage5SharedV111.uDistortion.value = rc.distortion;
    if (rc.active) _ensurePlanarReflRtV111(rc.rtWidth, rc.rtHeight);
  } else if (_stage5SharedV111.activeCoastal || _stage5SharedV111.activeRain) {
    const low = !!__cbIsSoftwareGl || !!IS_TOUCH;
    _ensurePlanarReflRtV111(low ? 256 : 512, low ? 128 : 256);
    _stage5SharedV111.uReflStrength.value = st === 'coastal' ? 0.82 : 0.90;
    _stage5SharedV111.uFresnelBias.value = st === 'coastal' ? 0.06 : 0.07;
    _stage5SharedV111.uFresnelPower.value = st === 'coastal' ? 3.1 : 2.9;
    _stage5SharedV111.uDistortion.value = w === 'rain' ? 0.009 : 0.013;
  }

  if (pm && typeof pm.computeWaterCausticsConfig === 'function') {
    const cc = pm.computeWaterCausticsConfig(st, w, t);
    _stage5SharedV111.uCausticIntensity.value = cc.intensity;
    _stage5SharedV111.uCausticScale.value = cc.scale;
    _stage5SharedV111.uCausticSpeed.value = cc.speed;
    _stage5SharedV111.uCausticColor.value.setHex(cc.tintHex);
  } else {
    _stage5SharedV111.uCausticIntensity.value = st === 'coastal' ? 0.76 : 0.42;
    _stage5SharedV111.uCausticScale.value = st === 'coastal' ? 0.40 : 0.92;
    _stage5SharedV111.uCausticSpeed.value = w === 'rain' ? 1.18 : 0.80;
    _stage5SharedV111.uCausticColor.value.setHex(t === 'dusk' ? 0xffdaa0 : t === 'night' ? 0x80d6ff : 0xb0faff);
  }

  if (t === 'night') {
    _stage5SharedV111.uShallowColor.value.setHex(0x0d4262);
    _stage5SharedV111.uDeepColor.value.setHex(0x031126);
    _stage5SharedV111.uSkyHintColor.value.setHex(0x163062);
  } else if (t === 'dusk') {
    _stage5SharedV111.uShallowColor.value.setHex(0x1c788e);
    _stage5SharedV111.uDeepColor.value.setHex(0x0a2948);
    _stage5SharedV111.uSkyHintColor.value.setHex(0xf28246);
  } else {
    _stage5SharedV111.uShallowColor.value.setHex(0x10b8cc);
    _stage5SharedV111.uDeepColor.value.setHex(0x053a6e);
    _stage5SharedV111.uSkyHintColor.value.setHex(w === 'rain' ? 0x5c7790 : 0x6cb8ff);
  }

  if (dirL) {
    _stage5SharedV111.uSunDir.value.copy(dirL.position).sub(dirL.target.position).normalize();
    _stage5SharedV111.uSunColor.value.copy(dirL.color);
  }
  _stage5SharedV111.uFogColor.value.copy(_volFogExp2V110.color);
  applyStage5SettingsV111();
}

function syncStage5WaterV111(dt) {
  const stepSec = Math.min(0.08, Math.max(0.001, (dt || 1) / 60));
  _stage5SharedV111.uTime.value += stepSec;
  const fogOn = typeof settings === 'undefined' || settings.gfxVolumetricFog !== false;
  _stage5SharedV111.uFogDensity.value = fogOn ? _volFogExp2V110.density : 0.0;
  _stage5SharedV111.uFogColor.value.copy(_volFogExp2V110.color);
}

function renderPlanarReflectionV111() {
  if (_stage5SharedV111.renderingRefl) return;
  const hasWater = _stage5SharedV111.activeCoastal || _stage5SharedV111.activeRain;
  const reflOn = typeof settings === 'undefined' || settings.gfxPlanarReflection !== false;
  if (!hasWater || !reflOn || !camera || !scene || !renderer) return;

  const low = !!__cbIsSoftwareGl || !!IS_TOUCH;
  const rt = _ensurePlanarReflRtV111(low ? 256 : 512, low ? 128 : 256);
  if (!rt) return;

  _stage5SharedV111.renderingRefl = true;
  const rCam = _stage5SharedV111.reflCam;
  if (_stage5SharedV111._lastFov !== camera.fov || _stage5SharedV111._lastAspect !== camera.aspect || _stage5SharedV111._lastNear !== camera.near || _stage5SharedV111._lastFar !== camera.far) {
    rCam.fov = camera.fov;
    rCam.aspect = camera.aspect;
    rCam.near = camera.near;
    rCam.far = camera.far;
    rCam.updateProjectionMatrix();
    _stage5SharedV111._lastFov = camera.fov;
    _stage5SharedV111._lastAspect = camera.aspect;
    _stage5SharedV111._lastNear = camera.near;
    _stage5SharedV111._lastFar = camera.far;
  }

  camera.updateMatrixWorld();
  const p = _stage5SharedV111._posTmp;
  const d = _stage5SharedV111._dirTmp;
  camera.getWorldPosition(p);
  camera.getWorldDirection(d);
  rCam.position.set(p.x, -p.y, p.z);
  rCam.up.set(0, 1, 0);
  rCam.lookAt(p.x + d.x, -p.y - d.y, p.z + d.z);
  rCam.updateMatrixWorld(true);
  _stage5SharedV111.reflMatrix.value.multiplyMatrices(rCam.projectionMatrix, rCam.matrixWorldInverse);
  _stage5SharedV111.tReflection.value = rt.texture;

  const pg = _stage5SharedV111.puddleGroup;
  const cg = _stage5SharedV111.coastalGroup;
  const prevPgVis = pg ? pg.visible : false;
  const prevCgVis = cg ? cg.visible : false;
  if (pg) pg.visible = false;
  if (cg) cg.visible = false;

  const prevRt = renderer.getRenderTarget();
  const prevShadowAuto = renderer.shadowMap.autoUpdate;
  renderer.shadowMap.autoUpdate = false;
  try {
    updateRimSssViewUniformsV109(rCam);
    renderer.setRenderTarget(rt);
    renderer.clear(true, true, false);
    renderer.render(scene, rCam);
  } finally {
    renderer.setRenderTarget(prevRt);
    renderer.shadowMap.autoUpdate = prevShadowAuto;
    if (pg) pg.visible = prevPgVis;
    if (cg) cg.visible = prevCgVis;
    updateRimSssViewUniformsV109(camera);
    _stage5SharedV111.renderingRefl = false;
  }
}

const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const _primGeoCacheV82 = Object.create(null);
const SP = (r, ws, hs) => {
  const w = ws || 10, h = hs || 8, k = `sp|${r}|${w}|${h}`;
  return _primGeoCacheV82[k] || (_primGeoCacheV82[k] = new THREE.SphereGeometry(r, w, h));
};
const CN = (r, h, s) => {
  const seg = s || 6, k = `cn|${r}|${h}|${seg}`;
  return _primGeoCacheV82[k] || (_primGeoCacheV82[k] = new THREE.ConeGeometry(r, h, seg));
};
const CY = (rt, rb, h, s) => {
  const seg = s || 8, k = `cy|${rt}|${rb}|${h}|${seg}`;
  return _primGeoCacheV82[k] || (_primGeoCacheV82[k] = new THREE.CylinderGeometry(rt, rb, h, seg));
};
const TR = (r, t, rs, ts) => {
  const a = rs || 6, b = ts || 12, k = `tr|${r}|${t}|${a}|${b}`;
  return _primGeoCacheV82[k] || (_primGeoCacheV82[k] = new THREE.TorusGeometry(r, t, a, b));
};
const mp = (geo, color, pos, rot, scale) => ({ geo, color, pos, rot, scale });
const softTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();

// v53: единый загрузчик и кэш бесшовных текстур с правильным encoding, mipmap и анизотропией
const cbTexLoader = new THREE.TextureLoader();
const cbTexCache = Object.create(null);
function cbLoadTex(url, opts, onLoad) {
  opts = opts || {};
  const rx = opts.rx || 1, ry = opts.ry || 1;
  const resolved = window.__cbTexURL(url);
  const key = resolved + '|' + rx + '|' + ry + '|' + (opts.linear ? 1 : 0) + '|' + (opts.clamp ? 1 : 0);
  if (cbTexCache[key]) {
    const e = cbTexCache[key];
    if (onLoad) { e.cbs.push(onLoad); if (e.done) onLoad(e.tex); }
    return e.tex;
  }
  const entry = cbTexCache[key] = { tex: null, done: false, cbs: onLoad ? [onLoad] : [] };
  try {
    const tx = cbTexLoader.load(resolved, t => {
      entry.done = true;
      for (let i = 0; i < entry.cbs.length; i++) { try { entry.cbs[i](t); } catch (_) { window.__cbLog && window.__cbLog(_); } }
    }, undefined, () => {});
    tx.wrapS = opts.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    tx.wrapT = opts.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    tx.repeat.set(rx, ry);
    if (!opts.linear) tx.encoding = THREE.sRGBEncoding;
    tx.generateMipmaps = true;
    tx.minFilter = THREE.LinearMipmapLinearFilter;
    tx.magFilter = THREE.LinearFilter;
    tx.anisotropy = getOptimalAnisotropyV88(opts.aniso || 8);
    entry.tex = tx;
    return tx;
  } catch (_) {
    return null;
  }
}

function mergeParts(parts) {
  const m = new THREE.Matrix4(), e = new THREE.Euler(), qq = new THREE.Quaternion(), c = new THREE.Color(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  const geos = new Array(parts.length);
  let totalFloats = 0;
  for (let pi = 0; pi < parts.length; pi++) {
    const p = parts[pi], g = p.geo.index ? p.geo.toNonIndexed() : p.geo.clone();
    const r = p.rot || [0, 0, 0], s = p.scale || [1, 1, 1];
    e.set(r[0], r[1], r[2]); qq.setFromEuler(e); v.set(p.pos[0], p.pos[1], p.pos[2]); sc.set(s[0], s[1], s[2]);
    m.compose(v, qq, sc); g.applyMatrix4(m);
    geos[pi] = g;
    totalFloats += g.attributes.position.array.length;
  }
  const pos = new Float32Array(totalFloats), nor = new Float32Array(totalFloats), col = new Float32Array(totalFloats), uv = new Float32Array((totalFloats / 3) * 2);
  let off = 0, uvOff = 0;
  for (let pi = 0; pi < parts.length; pi++) {
    const g = geos[pi], pa = g.attributes.position.array, na = g.attributes.normal.array, len = pa.length;
    pos.set(pa, off);
    nor.set(na, off);
    const useVC = parts[pi].color === -1 && !!g.attributes.color;
    const ca = useVC ? g.attributes.color.array : null;
    if (!useVC) c.setHex(parts[pi].color);
    const cr = c.r, cg = c.g, cb = c.b;
    for (let i = off, j = 0, end = off + len; i < end; i += 3, j += 3) {
      if (ca) { col[i] = ca[j]; col[i + 1] = ca[j + 1]; col[i + 2] = ca[j + 2]; }
      else { col[i] = cr; col[i + 1] = cg; col[i + 2] = cb; }
      uv[uvOff++] = pa[j] * 0.85 + pa[j + 2] * 0.65;
      uv[uvOff++] = pa[j + 1] * 0.85 + pa[j + 2] * 0.35;
    }
    off += len;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return out;
}

// ================== Procedural Atmospheric Sky Dome (v112) ==================
const _skyDomeUniformsV112 = {
  uZenith: { value: new THREE.Color(0x1452b8) },
  uHorizon: { value: new THREE.Color(0x6cb6ff) },
  uSunDir: { value: new THREE.Vector3(-14, 21.0, 14).normalize() },
  uSunCol: { value: new THREE.Color(0xfff2c4) },
  uCloudCol: { value: new THREE.Color(0xffffff) },
  uCloudAmt: { value: 0.64 },
  uNightAmt: { value: 0.0 },
  uTime: _stage5SharedV111.uTime
};
const _skyDomeMatV112 = new THREE.ShaderMaterial({
  uniforms: _skyDomeUniformsV112,
  vertexShader:
    'varying vec3 vDir;\n' +
    'void main() {\n' +
    '  vDir = position;\n' +
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );\n' +
    '}',
  fragmentShader:
    'uniform vec3 uZenith;\n' +
    'uniform vec3 uHorizon;\n' +
    'uniform vec3 uSunDir;\n' +
    'uniform vec3 uSunCol;\n' +
    'uniform vec3 uCloudCol;\n' +
    'uniform float uCloudAmt;\n' +
    'uniform float uNightAmt;\n' +
    'uniform float uTime;\n' +
    'varying vec3 vDir;\n' +
    'float cbHash12( vec2 p ) {\n' +
    '  vec3 p3 = fract( vec3( p.xyx ) * 0.1031 );\n' +
    '  p3 += dot( p3, p3.yzx + 33.33 );\n' +
    '  return fract( ( p3.x + p3.y ) * p3.z );\n' +
    '}\n' +
    'float cbNoise2( vec2 p ) {\n' +
    '  vec2 i = floor( p ); vec2 f = fract( p );\n' +
    '  f = f * f * ( 3.0 - 2.0 * f );\n' +
    '  return mix( mix( cbHash12( i ), cbHash12( i + vec2( 1.0, 0.0 ) ), f.x ),\n' +
    '              mix( cbHash12( i + vec2( 0.0, 1.0 ) ), cbHash12( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );\n' +
    '}\n' +
    'float cbFbmSky( vec2 p ) {\n' +
    '  return cbNoise2( p ) * 0.52 + cbNoise2( p * 2.13 + vec2( 3.7, -1.9 ) ) * 0.29 + cbNoise2( p * 4.37 - vec2( 2.1, 4.3 ) ) * 0.19;\n' +
    '}\n' +
    'void main() {\n' +
    '  vec3 d = normalize( vDir );\n' +
    '  vec3 cZen = pow( max( uZenith, vec3( 0.0 ) ), vec3( 2.2 ) );\n' +
    '  vec3 cHor = pow( max( uHorizon, vec3( 0.0 ) ), vec3( 2.2 ) );\n' +
    '  vec3 cSun = pow( max( uSunCol, vec3( 0.0 ) ), vec3( 2.2 ) );\n' +
    '  vec3 cCld = pow( max( uCloudCol, vec3( 0.0 ) ), vec3( 2.2 ) );\n' +
    '  float h = clamp( d.y, 0.0, 1.0 );\n' +
    '  vec3 col = mix( cHor, cZen, pow( h, 0.38 ) );\n' +
    '  vec3 sDir = normalize( uSunDir );\n' +
    '  float sunDot = max( dot( d, sDir ), 0.0 );\n' +
    '  float mieHalo = ( pow( sunDot, 4.0 ) * 0.48 + pow( sunDot, 28.0 ) * 0.72 + pow( sunDot, 120.0 ) * 0.85 ) * mix( 1.0, 0.25, uNightAmt );\n' +
    '  float sunDisc = smoothstep( 0.9935, 0.9978, sunDot ) * mix( 2.35, 0.95, uNightAmt );\n' +
    '  float rays = ( 0.5 + 0.5 * sin( atan( d.z - sDir.z, d.x - sDir.x ) * 16.0 + uTime * 0.06 ) );\n' +
    '  float crep = pow( sunDot, 3.6 ) * pow( rays, 2.6 ) * 0.24 * ( 1.0 - uNightAmt );\n' +
    '  col += cSun * ( mieHalo + sunDisc + crep ) * smoothstep( -0.05, 0.06, d.y );\n' +
    '  if ( uNightAmt > 0.02 && d.y > 0.04 ) {\n' +
    '    vec2 sg = floor( d.xz / ( d.y + 0.22 ) * 130.0 );\n' +
    '    float st = cbHash12( sg );\n' +
    '    float tw = 0.62 + 0.38 * sin( uTime * 2.4 + st * 44.0 );\n' +
    '    float starMask = smoothstep( 0.986, 0.999, st ) * smoothstep( 0.04, 0.22, d.y ) * uNightAmt * tw;\n' +
    '    col += mix( vec3( 0.74, 0.86, 1.0 ), vec3( 1.0, 0.92, 0.78 ), fract( st * 17.3 ) ) * starMask * 2.6;\n' +
    '  }\n' +
    '  if ( d.y > 0.01 && uCloudAmt > 0.01 ) {\n' +
    '    vec2 cuv = d.xz / ( d.y + 0.12 ) * 0.92 + vec2( uTime * 0.018, uTime * 0.008 );\n' +
    '    float cl = cbFbmSky( cuv ) * 0.68 + cbFbmSky( cuv * 2.15 + vec2( -uTime * 0.013, 1.4 ) ) * 0.32;\n' +
    '    float cirrus = cbNoise2( d.xz / ( d.y + 0.22 ) * vec2( 2.8, 0.9 ) + vec2( uTime * 0.010, -uTime * 0.005 ) );\n' +
    '    float cMask = smoothstep( 0.36, 0.72, cl ) * smoothstep( 0.01, 0.07, d.y ) * uCloudAmt;\n' +
    '    float cirMask = smoothstep( 0.56, 0.86, cirrus ) * smoothstep( 0.04, 0.20, d.y ) * uCloudAmt * 0.34;\n' +
    '    float silverRim = pow( sunDot, 4.0 ) * ( 1.0 - smoothstep( 0.48, 0.78, cl ) );\n' +
    '    vec3 cLit = mix( cCld * 0.62, cCld * 1.18 + cSun * 0.42, pow( sunDot, 2.2 ) * 0.55 + 0.45 ) + cSun * silverRim * 0.58;\n' +
    '    col = mix( col, cCld * 1.05 + cSun * 0.24, cirMask );\n' +
    '    col = mix( col, cLit, clamp( cMask, 0.0, 0.92 ) );\n' +
    '  }\n' +
    '  float lowHaze = smoothstep( 0.06, 0.0, d.y );\n' +
    '  col = mix( col, cHor, lowHaze * 0.26 );\n' +
    '  gl_FragColor = vec4( col, 1.0 );\n' +
    '  #include <tonemapping_fragment>\n' +
    '  #include <encodings_fragment>\n' +
    '}',
  side: THREE.BackSide,
  depthWrite: false,
  fog: false
});
const _skyDomeMeshV112 = new THREE.Mesh(new THREE.SphereGeometry(195, 20, 12), _skyDomeMatV112);
_skyDomeMeshV112.userData.dynamicV57 = true;
_skyDomeMeshV112.frustumCulled = false;
_skyDomeMeshV112.renderOrder = -10;
scene.add(_skyDomeMeshV112);

// ================== Время суток и освещение ==================
const ENVS = {
  day:   { bg: 0x56afff, hemiS: 0x9cd2ff, hemiG: 0x184e22, hemiI: 0.50, dirC: 0xfff2bd, dirI: 1.58, pitch: 1.04, ground: 0x16441e },
  dusk:  { bg: 0xcc6b42, hemiS: 0x6c72b8, hemiG: 0x14221a, hemiI: 0.44, dirC: 0xffa65a, dirI: 1.62, pitch: 0.90, ground: 0x0e2015 },
  night: { bg: 0x01040c, hemiS: 0x0c1e42, hemiG: 0x010405, hemiI: 0.13, dirC: 0xaad4ff, dirI: 0.56, pitch: 0.62, ground: 0x010405 }
};
let curEnv = { tod: 'night', weather: 'clear' };
const stripeMats = [], stripeBase = [];
const lampM = new THREE.MeshBasicMaterial({ color: 0xfffdf0, fog: false });
_stage4SharedV110.lampMat = lampM;
const groundProcPackV106 = getProcSurfacePackV106('ground', 128, 22, 22, 1.8, 0.22, 0.04);
const groundMat = new THREE.MeshPhongMaterial({ color: 0x12281a, specular: 0x081008, shininess: 2, map: groundProcPackV106 ? groundProcPackV106.albedoTex : null });
if (groundProcPackV106) {
  registerNormalMapTargetV106(groundMat, groundProcPackV106.normalTex, 0.78, 0.78);
  registerRoughnessMapTargetV107(groundMat, groundProcPackV106);
}
const groundTexPack = { turf: null, sand: null };
cbLoadTex('ground-turf.png', { rx: 28, ry: 28, aniso: 4 }, tx => {
  groundTexPack.turf = tx;
  if ((settings.stadium || 'classic') !== 'desert') { groundMat.map = tx; groundMat.needsUpdate = true; }
});
cbLoadTex('sand-desert.png', { rx: 24, ry: 24, aniso: 4 }, tx => {
  groundTexPack.sand = tx;
  if (settings.stadium === 'desert') { groundMat.map = tx; groundMat.needsUpdate = true; }
});
let _cornerFlagsV61 = null, _lastFlagTickV61 = -10;
let matchWindV56 = { x: 0, y: 0, speed: 0, arrow: '•' };
const WEATHER_LABELS_V70 = { auto: 'Авто', dynamic: 'Динамическая', clear: 'Ясно', rain: 'Дождь', snow: 'Снег', fog: 'Туман' };
const WEATHER_ICONS_V70 = { rain: '🌧', snow: '❄', fog: '🌫', dynamic: '🌦' };
const dynWeatherV70 = { active: false, tod: 'day', stage: 'clear' };
const TOD_LABELS_V77 = { auto: 'Авто', day: 'День', dusk: 'Вечер', night: 'Ночь' };
const TOD_ICONS_V77 = { night: '🌙', dusk: '🌇' };
const STADIUM_LABELS_V77 = {
  classic: 'Классика', arena: 'Арена', dome: 'Крытый', coastal: 'Морской',
  neon: 'Неон', royal: 'Королевский', desert: 'Пустыня', winter: 'Зимний'
};
function renderPauseWeatherBtnV70() {
  const getEl = id => (typeof _uiElV57 === 'function' ? _uiElV57(id) : $(id));
  const btn = getEl('pauseWeatherBtn');
  if (btn) {
    const wKey = WEATHER_ICONS_V70[settings.weather] ? settings.weather : curEnv.weather;
    btn.textContent = `${WEATHER_ICONS_V70[wKey] || '☀'} Погода: ${WEATHER_LABELS_V70[settings.weather] || 'Авто'}`;
  }
  const tBtn = getEl('pauseTodBtn');
  if (tBtn) {
    const tKey = TOD_ICONS_V77[settings.tod] ? settings.tod : curEnv.tod;
    tBtn.textContent = `${TOD_ICONS_V77[tKey] || '🌤'} Время суток: ${TOD_LABELS_V77[settings.tod] || 'Авто'}`;
  }
  const sBtn = getEl('pauseStadiumBtn');
  if (sBtn) sBtn.textContent = `🏟 Стадион: ${STADIUM_LABELS_V77[settings.stadium] || 'Классика'}`;
}
function applySkyDomeV112(tod, weather) {
  const isN = tod === 'night', isD = tod === 'dusk';
  const isWet = weather === 'rain' || weather === 'fog';
  const isSnow = weather === 'snow';
  if (isN) {
    _skyDomeUniformsV112.uZenith.value.setHex(0x010207);
    _skyDomeUniformsV112.uHorizon.value.setHex(isWet ? 0x091326 : 0x060f26);
    _skyDomeUniformsV112.uSunCol.value.setHex(0x9bc8ff);
    _skyDomeUniformsV112.uCloudCol.value.setHex(0x162440);
    _skyDomeUniformsV112.uCloudAmt.value = isWet ? 0.62 : 0.24;
    _skyDomeUniformsV112.uNightAmt.value = isWet ? 0.45 : 1.0;
  } else if (isD) {
    _skyDomeUniformsV112.uZenith.value.setHex(0x1f2862);
    _skyDomeUniformsV112.uHorizon.value.setHex(isWet ? 0x76586a : 0xf47634);
    _skyDomeUniformsV112.uSunCol.value.setHex(0xffb448);
    _skyDomeUniformsV112.uCloudCol.value.setHex(0xf88a5e);
    _skyDomeUniformsV112.uCloudAmt.value = isWet ? 0.80 : 0.68;
    _skyDomeUniformsV112.uNightAmt.value = 0.08;
  } else {
    _skyDomeUniformsV112.uZenith.value.setHex(isWet ? 0x3b536e : isSnow ? 0x5c8ab8 : 0x0f4ec0);
    _skyDomeUniformsV112.uHorizon.value.setHex(isWet ? 0x7690aa : isSnow ? 0xb8d6f0 : 0x62b4ff);
    _skyDomeUniformsV112.uSunCol.value.setHex(isWet ? 0xcfdde8 : 0xfff0b2);
    _skyDomeUniformsV112.uCloudCol.value.setHex(isWet ? 0xa4b4c4 : 0xffffff);
    _skyDomeUniformsV112.uCloudAmt.value = isWet ? 0.78 : 0.56;
    _skyDomeUniformsV112.uNightAmt.value = 0.0;
  }
  if (dirL) {
    _skyDomeUniformsV112.uSunDir.value.copy(dirL.position).sub(dirL.target.position).normalize();
  }
}
function applyEnv(tod, weather) {
  const TODS = ['day', 'dusk', 'night'], WEAS = ['dynamic', 'clear', 'rain', 'snow', 'fog'];
  if (WEAS.includes(tod) && (TODS.includes(weather) || weather === 'auto')) { const tmp = tod; tod = weather; weather = tmp; }
  if (!tod || tod === 'auto') tod = 'day';
  if (!weather || weather === 'auto' || weather === 'dynamic') weather = 'clear';
  curEnv = { tod, weather, dynamic: false };
  const E = ENVS[tod] || ENVS.day;
  if (!scene.background || !scene.background.isColor) scene.background = new THREE.Color(E.bg);
  else scene.background.setHex(E.bg);
  hemi.color.setHex(E.hemiS); hemi.groundColor.setHex(E.hemiG); hemi.intensity = E.hemiI;
  dirL.color.setHex(E.dirC); dirL.intensity = E.dirI;
  const _pmExp = window.CowballModules && window.CowballModules.proceduralMaterials;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = (_pmExp && typeof _pmExp.computeAcesExposure === 'function')
    ? _pmExp.computeAcesExposure(tod, weather)
    : (tod === 'night' ? 1.04 : tod === 'dusk' ? 1.01 : 0.98);
  configureDirLightShadowV108(tod, (typeof fieldVisualScale !== 'undefined' && fieldVisualScale) ? fieldVisualScale : 1);
  applySkyDomeV112(tod, weather);
  configureRimAndSssLightingV109(tod, weather);
  configureFogAndBloomV110(tod, weather);
  configureStage5WaterV111(settings.stadium || 'classic', tod, weather);
  if (typeof _sunRaysGroupV114 !== 'undefined' && _sunRaysGroupV114 && typeof _sunRayMatV114 !== 'undefined') {
    const showSun = tod !== 'night' && (typeof settings === 'undefined' || settings.gfxVolumetricFog !== false);
    const isWet = weather === 'rain' || weather === 'fog';
    _sunRaysGroupV114.visible = showSun;
    if (showSun) {
      _sunRayMatV114.uniforms.uColor.value.setHex(tod === 'dusk' ? 0xffaa52 : 0xffea9e);
      _sunRayMatV114.uniforms.uOpacity.value = isWet ? (tod === 'dusk' ? 0.06 : 0.048) : (tod === 'dusk' ? 0.21 : 0.16);
    }
  }
  if (typeof _sunFlareGroupV114 !== 'undefined' && _sunFlareGroupV114 && typeof _sunFlareUniformsV114 !== 'undefined') {
    const showFlare = tod !== 'night' && (typeof settings === 'undefined' || settings.gfxEmissiveBloom !== false);
    const isWet = weather === 'rain' || weather === 'fog';
    _sunFlareGroupV114.visible = showFlare;
    if (showFlare) {
      const sPos = dirL.position.clone().sub(dirL.target.position).normalize().multiplyScalar(118);
      _sunFlareGroupV114.position.copy(sPos);
      _sunFlareUniformsV114.uColor.value.setHex(tod === 'dusk' ? 0xffa64a : 0xffebb0);
      _sunFlareUniformsV114.baseOpacity = isWet ? 0.30 : (tod === 'dusk' ? 0.94 : 0.85);
      _sunFlareUniformsV114.uOpacity.value = _sunFlareUniformsV114.baseOpacity;
    }
  }
  const stMode = settings.stadium || 'classic';
  groundMat.color.setHex(stMode === 'desert' ? 0xd9b77a : stMode === 'winter' ? 0xeaf4ff : E.ground);
  const isRainWet = weather === 'rain';
  stripeMats.forEach((m, i) => {
    m.color.setHex(stripeBase[i]);
    m.color.multiplyScalar(E.pitch * (isRainWet ? 0.86 : 1.0));
    if (isRainWet && m.specular) {
      m.shininess = 42;
      m.specular.setHex(0x6e9a82);
    } else if (m.specular) {
      m.shininess = (typeof settings === 'undefined' || settings.gfxRoughnessMap !== false) ? 14 : 3;
      m.specular.setHex((typeof settings === 'undefined' || settings.gfxRoughnessMap !== false) ? 0x35543a : 0x0b140c);
    }
  });
  if (typeof trackMat !== 'undefined' && trackMat && trackMat.specular) {
    if (isRainWet) {
      trackMat.shininess = 46;
      trackMat.specular.setHex(0x9c6e68);
    } else {
      trackMat.shininess = (typeof settings === 'undefined' || settings.gfxRoughnessMap !== false) ? 14 : 5;
      trackMat.specular.setHex((typeof settings === 'undefined' || settings.gfxRoughnessMap !== false) ? 0x3e2d2d : 0x1a1515);
    }
  }
  if (typeof _pitchLightPoolsV113 !== 'undefined' && _pitchLightPoolsV113) {
    _pitchLightPoolsV113.visible = tod !== 'day';
    if (_pitchLightPoolsV113.material && _pitchLightPoolsV113.material.uniforms) {
      _pitchLightPoolsV113.material.uniforms.uColor.value.setHex(tod === 'dusk' ? 0xffbe76 : 0xcce8ff);
      _pitchLightPoolsV113.material.uniforms.uOpacity.value = tod === 'dusk' ? 0.15 : (weather === 'fog' || weather === 'rain' ? 0.34 : 0.28);
    }
  }
  if (typeof _dustMotesPointsV115 !== 'undefined' && _dustMotesPointsV115 && typeof _dustMotesUniformsV115 !== 'undefined') {
    const showMotes = weather !== 'rain' && weather !== 'snow' && (typeof settings === 'undefined' || settings.gfxVolumetricFog !== false);
    _dustMotesPointsV115.visible = showMotes;
    if (showMotes) {
      _dustMotesUniformsV115.uColor.value.setHex(tod === 'night' ? 0xb8d6ff : tod === 'dusk' ? 0xffcf8a : 0xfff3c4);
      _dustMotesUniformsV115.uOpacity.value = tod === 'night' ? 0.24 : tod === 'dusk' ? 0.52 : 0.42;
    }
  }
  if (typeof syncCityLightsV115 === 'function') syncCityLightsV115(tod, weather);
  renderer.shadowMap.needsUpdate = true;
  renderPauseWeatherBtnV70();
  if (typeof renderTeamsAtmoBarV77 === 'function') renderTeamsAtmoBarV77();
  if (typeof drawStadiumScoreboard === 'function') drawStadiumScoreboard();
  return curEnv;
}

// ================== Поле ==================
const ground = new THREE.Mesh(new THREE.PlaneGeometry(340, 340), groundMat);
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.025; registerShadowReceiverV108(ground); scene.add(ground); freezeStatic(ground);
const fieldW = FW * S, fieldD = FH * S, hx = fieldW / 2, hz = fieldD / 2;
// Текстура травы: тонкие «травинки» разной яркости + мягкие тёмные пятна; фоллбэк до загрузки PNG.
const grassProcPackV106 = getProcSurfacePackV106('grass', 256, 3.5, 2.2, 2.2, 0.24, 0.04);
const grassMap = grassProcPackV106 ? grassProcPackV106.albedoTex : (() => {
  const s = 128, c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d');
  g.fillStyle = '#dcdcdc'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 1100; i++) { const v = 175 + (_fxRandV72() * 80 | 0); g.fillStyle = `rgba(${v},${v + (_fxRandV72() * 14 | 0)},${v - 12},${0.22 + _fxRandV72() * 0.35})`; g.fillRect(_fxRandV72() * s, _fxRandV72() * s, 1, 2 + _fxRandV72() * 4); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.5, 10); t.encoding = THREE.sRGBEncoding;
  t.anisotropy = getOptimalAnisotropyV88(8); return t;
})();
{
  const stripeMat = MPBR(0xffffff, { map: grassMap, vertexColors: true, useNormal: true, specular: 0x0b140c, shininess: 3 });
  if (grassProcPackV106) {
    registerNormalMapTargetV106(stripeMat, grassProcPackV106.normalTex, 1.15, 1.15);
    registerRoughnessMapTargetV107(stripeMat, grassProcPackV106);
  }
  stripeMats.push(stripeMat); stripeBase.push(0xffffff);
  const w = fieldW / 12, stripeGeos = [], cTmp = new THREE.Color();
  for (let i = 0; i < 12; i++) {
    const base = new THREE.Color(i % 2 ? 0x115f22 : 0x2a9c3e).offsetHSL(((i % 3) - 1) * 0.005, 0.035, 0).getHex();
    cTmp.setHex(base);
    const g = new THREE.PlaneGeometry(w, fieldD).toNonIndexed();
    g.rotateX(-Math.PI / 2);
    g.translate(-hx + w * (i + 0.5), 0, 0);
    const nv = g.attributes.position.count;
    const cols = new Float32Array(nv * 3);
    for (let v = 0; v < nv; v++) { cols[v * 3] = cTmp.r; cols[v * 3 + 1] = cTmp.g; cols[v * 3 + 2] = cTmp.b; }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    stripeGeos.push(g);
  }
  let totalVerts = 0; stripeGeos.forEach(g => { totalVerts += g.attributes.position.count; });
  const pos = new Float32Array(totalVerts * 3), nor = new Float32Array(totalVerts * 3), uv = new Float32Array(totalVerts * 2), col = new Float32Array(totalVerts * 3);
  let vo = 0;
  stripeGeos.forEach(g => {
    const n = g.attributes.position.count;
    pos.set(g.attributes.position.array, vo * 3);
    nor.set(g.attributes.normal.array, vo * 3);
    uv.set(g.attributes.uv.array, vo * 2);
    col.set(g.attributes.color.array, vo * 3);
    vo += n; g.dispose();
  });
  const pitchGeo = new THREE.BufferGeometry();
  pitchGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pitchGeo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  pitchGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  pitchGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const pitchMesh = new THREE.Mesh(pitchGeo, stripeMat);
  registerShadowReceiverV108(pitchMesh); scene.add(pitchMesh); freezeStatic(pitchMesh);
}
// V53: 1024x1024 травяное покрытие + Procedural Noise органический слой вытоптанного газона (всегда включено)
cbLoadTex('grass-field.png', { rx: 1.5, ry: 10, aniso: 8 }, tex => {
  stripeMats.forEach(m => { m.map = tex; m.needsUpdate = true; });
});
{
  const pm = window.CowballModules && window.CowballModules.proceduralMaterials;
  if (pm && typeof pm.sampleTileableFbm === 'function') {
    const Ww = 512, Hw = 256, cv = document.createElement('canvas'); cv.width = Ww; cv.height = Hw;
    const wg = cv.getContext('2d'), img = wg.createImageData(Ww, Hw), d = img.data;
    for (let y = 0; y < Hw; y++) {
      const v = y / Hw;
      for (let x = 0; x < Ww; x++) {
        const u = x / Ww;
        const n = pm.sampleTileableFbm(u, v, 7, 4, 4, 515);
        // Subtle worn-turf patina around both goal boxes & center circle
        const dL = Math.hypot((u - 0.065) * 1.8, v - 0.5);
        const dR = Math.hypot((u - 0.935) * 1.8, v - 0.5);
        const dC = Math.hypot((u - 0.5) * 1.8, v - 0.5);
        const wear = Math.max(0, 1 - Math.min(dL, dR) / 0.16) * 0.42 + Math.max(0, 1 - dC / 0.14) * 0.16;
        const o = (y * Ww + x) * 4;
        if (wear > 0.03 && n > 0.35) {
          d[o] = 128; d[o + 1] = 104; d[o + 2] = 68;
          d[o + 3] = Math.min(62, Math.round(wear * 110 * (0.5 + n * 0.6)));
        } else {
          const dark = n < 0.5;
          d[o] = dark ? 14 : 185; d[o + 1] = dark ? 38 : 225; d[o + 2] = dark ? 16 : 120;
          d[o + 3] = Math.round(Math.abs(n - 0.5) * 58);
        }
      }
    }
    wg.putImageData(img, 0, 0);
    const wearTex = new THREE.CanvasTexture(cv);
    wearTex.encoding = THREE.sRGBEncoding;
    wearTex.anisotropy = getOptimalAnisotropyV88(4);
    const wearMat = new THREE.MeshBasicMaterial({ map: wearTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    const wearMesh = new THREE.Mesh(new THREE.PlaneGeometry(fieldW, fieldD), wearMat);
    wearMesh.rotation.x = -Math.PI / 2; wearMesh.position.y = 0.0018;
    scene.add(wearMesh); freezeStatic(wearMesh);
  }
}

// Тартановая беговая дорожка и техническая зона вокруг поля (1 draw call)
const trackProcPackV106 = getProcSurfacePackV106('track', 128, 12, 2, 2.0, 0.20, 0.02);
const trackMat = MPBR(0xffffff, { map: trackProcPackV106 ? trackProcPackV106.albedoTex : null, useNormal: true, specular: 0x1a1515, shininess: 5, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
if (trackProcPackV106) {
  registerNormalMapTargetV106(trackMat, trackProcPackV106.normalTex, 0.85, 0.85);
  registerRoughnessMapTargetV107(trackMat, trackProcPackV106);
}
cbLoadTex('pitch-track.png', { rx: 6, ry: 1, aniso: 4 }, tex => { trackMat.map = tex; trackMat.needsUpdate = true; });
{
  const tw = 2.6, gxPad = 2.8, outerW = fieldW + gxPad * 2, outerD = fieldD + tw * 2;
  const tp = [];
  const mkRect = (w, d, cx, cz, rotY) => {
    const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); if (rotY) g.rotateY(rotY); g.translate(cx, 0.004, cz); return g;
  };
  tp.push({ g: mkRect(outerW, tw, 0, -(hz + tw / 2)) }, { g: mkRect(outerW, tw, 0, hz + tw / 2) });
  tp.push({ g: mkRect(fieldD, gxPad, -(hx + gxPad / 2), 0, Math.PI / 2) }, { g: mkRect(fieldD, gxPad, hx + gxPad / 2, 0, Math.PI / 2) });
  let nv = 0, ni = 0; tp.forEach(p => { nv += p.g.attributes.position.count; ni += p.g.index.count; });
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = new Uint16Array(ni);
  let vo = 0, io = 0;
  tp.forEach(p => {
    const a = p.g.attributes, n = a.position.count;
    pos.set(a.position.array, vo * 3); nor.set(a.normal.array, vo * 3); uv.set(a.uv.array, vo * 2);
    for (let i = 0; i < p.g.index.count; i++) idx[io++] = p.g.index.getX(i) + vo;
    vo += n; p.g.dispose();
  });
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); tg.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  tg.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); tg.setIndex(new THREE.BufferAttribute(idx, 1));
  const trackMesh = new THREE.Mesh(tg, trackMat); registerShadowReceiverV108(trackMesh); scene.add(trackMesh); freezeStatic(trackMesh);
}


// V91: единая чёткая разметка поля на одном CanvasTexture (2048x1024) — идеальные стыки, углы, дуги штрафной и угловых без разрывов и мерцания
const _pitchMarkingsTexV91 = (() => {
  const Wc = 2048, Hc = 1024;
  const cv = document.createElement('canvas');
  cv.width = Wc; cv.height = Hc;
  const g = cv.getContext('2d');
  const px = x => ((x + hx) / fieldW) * Wc;
  const pz = z => ((z + hz) / fieldD) * Hc;
  const sxScale = Wc / fieldW, szScale = Hc / fieldD;
  const avgScale = (sxScale + szScale) * 0.5;
  const lw = Math.max(4, Math.round(0.145 * avgScale));

  g.clearRect(0, 0, Wc, Hc);
  g.strokeStyle = 'rgba(246, 249, 244, 0.96)';
  g.fillStyle = 'rgba(246, 249, 244, 0.96)';
  g.lineWidth = lw;
  g.lineJoin = 'miter';
  g.lineCap = 'butt';

  // Вспомогательная отрисовка эллипса/дуги в координатах поля (учитывает соотношение сторон 2048x1024)
  const strokeFieldArc = (cx, cz, r, a0, a1, ccw) => {
    const segs = 48;
    const sweep = ccw ? (a1 - a0 > 0 ? a1 - a0 - Math.PI * 2 : a1 - a0) : (a1 - a0 < 0 ? a1 - a0 + Math.PI * 2 : a1 - a0);
    g.beginPath();
    for (let i = 0; i <= segs; i++) {
      const a = a0 + (sweep * i) / segs;
      const x = px(cx + Math.cos(a) * r), y = pz(cz + Math.sin(a) * r);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  };
  const fillFieldDot = (cx, cz, r) => {
    g.beginPath();
    g.ellipse(px(cx), pz(cz), r * sxScale, r * szScale, 0, 0, Math.PI * 2);
    g.fill();
  };

  // 1. Внешний периметр (боковые и лицевые линии строго заподлицо с границами ±hx, ±hz)
  const hlx = (lw * 0.5) / sxScale, hlz = (lw * 0.5) / szScale;
  g.strokeRect(lw * 0.5, lw * 0.5, Wc - lw, Hc - lw);

  // 2. Центральная линия, центральный круг и точка
  g.beginPath();
  g.moveTo(px(0), pz(-hz + hlz));
  g.lineTo(px(0), pz(hz - hlz));
  g.stroke();
  strokeFieldArc(0, 0, 2.75, 0, Math.PI * 2, false);
  fillFieldDot(0, 0, 0.17);

  // 3. Штрафные площади, вратарские, точки пенальти и точные бесшовные дуги штрафной
  [-1, 1].forEach(sd => {
    const gx = sd * (hx - hlx);
    const pEdge = sd * (hx - 7.5);
    const bEdge = sd * (hx - 4.5);
    const spotX = sd * (hx - 5.5);
    const penR = 2.2;

    // Большая штрафная (7.5 × 14)
    g.beginPath();
    g.moveTo(px(gx), pz(-7));
    g.lineTo(px(pEdge), pz(-7));
    g.lineTo(px(pEdge), pz(7));
    g.lineTo(px(gx), pz(7));
    g.stroke();

    // Вратарская (4.5 × 9)
    g.beginPath();
    g.moveTo(px(gx), pz(-4.5));
    g.lineTo(px(bEdge), pz(-4.5));
    g.lineTo(px(bEdge), pz(4.5));
    g.lineTo(px(gx), pz(4.5));
    g.stroke();

    // Точка пенальти (единственная, на точном расстоянии 5.5 от линии ворот)
    fillFieldDot(spotX, 0, 0.145);

    // Дуга штрафной: точный угол пересечения окружности (spotX, 0, penR) с линией x = pEdge
    const halfAng = Math.acos(Math.min(0.99, Math.abs(pEdge - spotX) / penR));
    if (sd === -1) {
      strokeFieldArc(spotX, 0, penR, -halfAng, halfAng, false);
    } else {
      strokeFieldArc(spotX, 0, penR, Math.PI - halfAng, Math.PI + halfAng, false);
    }
  });

  // 4. Угловые дуги (строго четверть окружности от боковой до лицевой линии)
  const cr = 0.78;
  strokeFieldArc(-hx + hlx, -hz + hlz, cr, 0, Math.PI * 0.5, false);
  strokeFieldArc( hx - hlx, -hz + hlz, cr, Math.PI * 0.5, Math.PI, false);
  strokeFieldArc( hx - hlx,  hz - hlz, cr, Math.PI, Math.PI * 1.5, false);
  strokeFieldArc(-hx + hlx,  hz - hlz, cr, Math.PI * 1.5, Math.PI * 2, false);

  const tx = new THREE.CanvasTexture(cv);
  tx.encoding = THREE.sRGBEncoding;
  tx.anisotropy = getOptimalAnisotropyV88(8);
  tx.minFilter = THREE.LinearMipmapLinearFilter;
  tx.magFilter = THREE.LinearFilter;
  tx.needsUpdate = true;
  return tx;
})();
const lineM = new THREE.MeshBasicMaterial({
  map: _pitchMarkingsTexV91,
  transparent: true,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -3,
  polygonOffsetUnits: -3
});
{
  const pitchLinesGeo = new THREE.PlaneGeometry(fieldW, fieldD);
  pitchLinesGeo.rotateX(-Math.PI / 2);
  const pitchLinesMesh = new THREE.Mesh(pitchLinesGeo, lineM);
  pitchLinesMesh.position.y = 0.015;
  pitchLinesMesh.renderOrder = 2;
  pitchLinesMesh.receiveShadow = false;
  scene.add(pitchLinesMesh);
  freezeStatic(pitchLinesMesh);

  const poleGeo = new THREE.CylinderGeometry(.032, .042, 1.38, 8);
  const socketGeo = new THREE.CylinderGeometry(.075, .09, 0.09, 8);
  const flagShape = new THREE.Shape();
  flagShape.moveTo(0, 0); flagShape.lineTo(0.46, 0.14); flagShape.lineTo(0, 0.30); flagShape.closePath();
  const flagGeo = new THREE.ExtrudeGeometry(flagShape, { depth: 0.018, bevelEnabled: false });
  const flagMatV68 = attachSurfaceLightShaderV109(MPBR(0xffffff, { side: THREE.DoubleSide }), { rimScale: 0.55, sssKind: 'flag' });
  const polesIM = new THREE.InstancedMesh(poleGeo, MPBR(0xf4f7ff), 4);
  const socketsIM = new THREE.InstancedMesh(socketGeo, MPBR(0x283244), 4);
  const flagsIM = new THREE.InstancedMesh(flagGeo, flagMatV68, 4);
  const cObj = new THREE.Object3D(), cCol = new THREE.Color(), flagBases = [];
  let fi = 0;
  [-1, 1].forEach(sx => [-1, 1].forEach(sz => {
    const px = sx * (hx - .32), pz = sz * (hz - .32), baseYaw = sx > 0 ? Math.PI : 0;
    cObj.position.set(px, .69, pz); cObj.rotation.set(0, 0, 0); cObj.scale.set(1, 1, 1); cObj.updateMatrix();
    polesIM.setMatrixAt(fi, cObj.matrix);
    cObj.position.set(px, .045, pz); cObj.rotation.set(0, 0, 0); cObj.updateMatrix();
    socketsIM.setMatrixAt(fi, cObj.matrix);
    cObj.position.set(px, 1.06, pz); cObj.rotation.set(0, baseYaw, 0); cObj.updateMatrix();
    flagsIM.setMatrixAt(fi, cObj.matrix);
    flagBases.push({ px, pz, baseYaw, bx: 0, bz: 0, vx: 0, vz: 0 });
    cCol.setHex(sx === -1 ? 0xb8ff3d : 0xff7a1a); flagsIM.setColorAt(fi, cCol);
    fi++;
  }));
  polesIM.instanceMatrix.needsUpdate = true; socketsIM.instanceMatrix.needsUpdate = true; flagsIM.instanceMatrix.needsUpdate = true;
  if (flagsIM.instanceColor) flagsIM.instanceColor.needsUpdate = true;
  registerShadowCasterV108(polesIM);
  scene.add(polesIM); scene.add(socketsIM); scene.add(flagsIM);
  freezeStatic(socketsIM);
  polesIM.userData.dynamicV57 = true; flagsIM.userData.dynamicV57 = true;
  _cornerFlagsV61 = { mesh: flagsIM, polesMesh: polesIM, dummy: new THREE.Object3D(), bases: flagBases };
}

// --- ворота ---
const nets = [];
const _goalMetalPackV107 = getProcSurfacePackV106('metal', 128, 1, 2, 1.6, 0.10, 0.0);
const postM = MPBR(0xffffff, { useNormal: true, specular: 0x677282, shininess: 34 }), gw = GH * S, gHt = 2.4, gDepth = 1.6;
const postMatsV57 = [postM, postM.clone()];
postMatsV57.forEach(m => {
  attachSurfaceLightShaderV109(m, { rimScale: 1.18 });
  if (_goalMetalPackV107) {
    registerNormalMapTargetV106(m, _goalMetalPackV107.normalTex, 0.55, 0.55);
    registerRoughnessMapTargetV107(m, _goalMetalPackV107);
  }
});
const goalFramesV57 = [{ sd: -1, meshes: [], mat: postMatsV57[0], hitT: 0 }, { sd: 1, meshes: [], mat: postMatsV57[1], hitT: 0 }];
cbLoadTex('goal-post-metal.png', { rx: 1, ry: 2, aniso: 4 }, tx => { postMatsV57.forEach(m => { m.map = tx; m.needsUpdate = true; }); });
const goalMats = [];
function mergeTexturedPartsV63(geosWithXf) {
  const m = new THREE.Matrix4(), e = new THREE.Euler(), qq = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  const nMat = new THREE.Matrix3(), nv = new THREE.Vector3();
  const built = [];
  let totalVerts = 0;
  for (let i = 0; i < geosWithXf.length; i++) {
    const item = geosWithXf[i];
    const g = item.geo.index ? item.geo.toNonIndexed() : item.geo.clone();
    const r = item.rot || [0, 0, 0], s = item.scale || [1, 1, 1];
    e.set(r[0], r[1], r[2]); qq.setFromEuler(e); v.set(item.pos[0], item.pos[1], item.pos[2]); sc.set(s[0], s[1], s[2]);
    m.compose(v, qq, sc);
    nMat.getNormalMatrix(m);
    const pa = g.attributes.position.array, na = g.attributes.normal.array;
    for (let k = 0; k < pa.length; k += 3) {
      nv.set(pa[k], pa[k + 1], pa[k + 2]).applyMatrix4(m);
      pa[k] = nv.x; pa[k + 1] = nv.y; pa[k + 2] = nv.z;
      nv.set(na[k], na[k + 1], na[k + 2]).applyMatrix3(nMat).normalize();
      na[k] = nv.x; na[k + 1] = nv.y; na[k + 2] = nv.z;
    }
    item.geo.dispose();
    built.push(g);
    totalVerts += pa.length / 3;
  }
  const pos = new Float32Array(totalVerts * 3), nor = new Float32Array(totalVerts * 3), uv = new Float32Array(totalVerts * 2);
  let pOff = 0, uvOff = 0;
  for (let i = 0; i < built.length; i++) {
    const g = built[i], pa = g.attributes.position.array, na = g.attributes.normal.array;
    const ua = g.attributes.uv ? g.attributes.uv.array : null;
    pos.set(pa, pOff); nor.set(na, pOff);
    if (ua) uv.set(ua, uvOff);
    pOff += pa.length;
    uvOff += (pa.length / 3) * 2;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return out;
}
[-1, 1].forEach((sd, gi) => {
  const gx = sd * hx, fRef = goalFramesV57[gi], pMat = postMatsV57[gi];
  const originX = gx + sd * gDepth * 0.5;
  const parts = [];
  [-1, 1].forEach(zs => {
    const zPos = zs * gw / 2;
    parts.push(
      { geo: new THREE.CylinderGeometry(0.095, 0.095, gHt, 12), pos: [gx - originX, gHt / 2, zPos] },
      { geo: new THREE.CylinderGeometry(0.052, 0.052, gHt, 10), pos: [gx + sd * gDepth - originX, gHt / 2, zPos] },
      { geo: new THREE.CylinderGeometry(0.048, 0.048, gDepth, 8), pos: [0, gHt - 0.02, zPos], rot: [0, 0, Math.PI / 2] },
      { geo: new THREE.CylinderGeometry(0.048, 0.048, gDepth, 8), pos: [0, 0.05, zPos], rot: [0, 0, Math.PI / 2] },
      { geo: new THREE.CylinderGeometry(0.125, 0.125, 0.12, 12), pos: [gx - originX, 0.06, zPos] },
      // Pro goal diagonal backstay struts + rear ground anchor shoes
      { geo: new THREE.CylinderGeometry(0.028, 0.028, 2.55, 8), pos: [gx + sd * (gDepth + 0.42) - originX, gHt * 0.48, zPos], rot: [0, 0, sd * 0.44] },
      { geo: new THREE.CylinderGeometry(0.09, 0.11, 0.08, 10), pos: [gx + sd * (gDepth + 0.92) - originX, 0.04, zPos] }
    );
  });
  parts.push(
    { geo: new THREE.CylinderGeometry(0.095, 0.095, gw, 12), pos: [gx - originX, gHt, 0], rot: [Math.PI / 2, 0, 0] },
    { geo: new THREE.CylinderGeometry(0.05, 0.05, gw, 10), pos: [gx + sd * gDepth - originX, 0.05, 0], rot: [Math.PI / 2, 0, 0] },
    { geo: new THREE.CylinderGeometry(0.048, 0.048, gw, 10), pos: [gx + sd * gDepth - originX, gHt - 0.02, 0], rot: [Math.PI / 2, 0, 0] }
  );
  const frameMesh = new THREE.Mesh(mergeTexturedPartsV63(parts), pMat);
  frameMesh.position.set(originX, 0, 0);
  registerShadowCasterV108(frameMesh);
  frameMesh.userData.cowballPropCaster = true;
  frameMesh.userData.dynamicV57 = true;
  frameMesh.userData.bx = originX; frameMesh.userData.by = 0; frameMesh.userData.bz = 0;
  fRef.meshes.push(frameMesh);
  scene.add(frameMesh);
  // Goalpost & rear anchor contact AO discs (у основания ворот)
  {
    const cTex = _ensureContactAoTexV108();
    if (cTex) {
      const gAoMat = new THREE.MeshBasicMaterial({ map: cTex, transparent: true, opacity: 0.64, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
      const postAoGeo = new THREE.PlaneGeometry(0.74, 0.74); postAoGeo.rotateX(-Math.PI / 2);
      const anchAoGeo = new THREE.PlaneGeometry(0.56, 0.56); anchAoGeo.rotateX(-Math.PI / 2);
      [-1, 1].forEach(zs => {
        const zp = zs * gw / 2;
        const pAo = new THREE.Mesh(postAoGeo, gAoMat); pAo.position.set(gx, 0.013, zp); pAo.renderOrder = 1; pAo.visible = _isAoEnabledV108(); scene.add(pAo); freezeStatic(pAo); _aoOverlayMeshesV108.push(pAo);
        const rAo = new THREE.Mesh(postAoGeo, gAoMat); rAo.position.set(gx + sd * gDepth, 0.013, zp); rAo.scale.set(0.75, 1, 0.75); rAo.renderOrder = 1; rAo.visible = _isAoEnabledV108(); scene.add(rAo); freezeStatic(rAo); _aoOverlayMeshesV108.push(rAo);
        const aAo = new THREE.Mesh(anchAoGeo, gAoMat); aAo.position.set(gx + sd * (gDepth + 0.92), 0.013, zp); aAo.renderOrder = 1; aAo.visible = _isAoEnabledV108(); scene.add(aAo); freezeStatic(aAo); _aoOverlayMeshesV108.push(aAo);
      });
    }
  }
  // Сетка расположена ЗА плоскостью ворот: передняя часть проёма полностью открыта.
  // Рисуем заднюю сетку и боковые/верхнюю направляющие отдельными линиями, а не BoxGeometry,
  // иначе сетка пересекает створ и визуально выглядит как зашитые ворота.
  const netPts = [];
  const backX = gx + sd * (gDepth - 0.04);
  const frontX = gx + sd * 0.06;
  const z0 = -gw / 2 + 0.04, z1 = gw / 2 - 0.04;
  const y0 = 0.08, y1 = gHt - 0.06;
  const seg = (a,b) => { netPts.push(a[0],a[1],a[2], b[0],b[1],b[2]); };
  // задняя плоскость сетки
  for (let i=0;i<=10;i++) { const z=lerp(z0,z1,i/10); seg([backX,y0,z],[backX,y1,z]); }
  for (let i=0;i<=6;i++) { const y=lerp(y0,y1,i/6); seg([backX,y,z0],[backX,y,z1]); }
  // две боковые стенки и потолок сетки; передняя плоскость намеренно отсутствует
  [-1,1].forEach(side => { const z=side<0?z0:z1; for(let i=0;i<=4;i++){ const x=lerp(frontX,backX,i/4); seg([x,y0,z],[x,y1,z]); } for(let i=0;i<=4;i++){ const y=lerp(y0,y1,i/4); seg([frontX,y,z],[backX,y,z]); } });
  for(let i=0;i<=4;i++){ const x=lerp(frontX,backX,i/4); seg([x,y1,z0],[x,y1,z1]); }
  const netGeo = new THREE.BufferGeometry(); netGeo.setAttribute('position', new THREE.Float32BufferAttribute(netPts,3));
  const netMat = attachSurfaceLightShaderV109(new THREE.LineBasicMaterial({ color: 0xf6faff, transparent: true, opacity: 0.30 }), { rimScale: 0, sssKind: 'net' });
  const net = new THREE.LineSegments(netGeo, netMat);
  nets.push({ geo: netGeo, mat: netMat, base: Float32Array.from(netPts), sd, front: frontX, back: backX, amp: 0, vel: 0, cy: 1, cz: 0 });
  net.frustumCulled = false; scene.add(net);
  const gm = new THREE.MeshBasicMaterial({ color: 0x3a86ff, transparent: true, opacity: 0.10, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); goalMats.push(gm);
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(1.4, gw + 1), gm);
  mat.rotation.x = -Math.PI / 2; mat.position.set(gx - sd * 0.8, 0.018, 0); mat.renderOrder = 2; scene.add(mat); freezeStatic(mat);
});

// ================== Stage 5: Rain Puddles & Coastal Ocean Meshes (v111) ==================
{
  const causticGlsl =
    'float cbHash12W112( vec2 p ) {\n' +
    '  vec3 p3 = fract( vec3( p.xyx ) * 0.1031 );\n' +
    '  p3 += dot( p3, p3.yzx + 33.33 );\n' +
    '  return fract( ( p3.x + p3.y ) * p3.z );\n' +
    '}\n' +
    'float cbNoise2W112( vec2 p ) {\n' +
    '  vec2 i = floor( p ); vec2 f = fract( p );\n' +
    '  f = f * f * ( 3.0 - 2.0 * f );\n' +
    '  return mix( mix( cbHash12W112( i ), cbHash12W112( i + vec2( 1.0, 0.0 ) ), f.x ),\n' +
    '              mix( cbHash12W112( i + vec2( 0.0, 1.0 ) ), cbHash12W112( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );\n' +
    '}\n' +
    'float cbFbm2W112( vec2 p ) {\n' +
    '  return cbNoise2W112( p ) * 0.56 + cbNoise2W112( p * 2.13 + vec2( 4.1, -2.7 ) ) * 0.29 + cbNoise2W112( p * 4.29 - vec2( 1.9, 5.2 ) ) * 0.15;\n' +
    '}\n' +
    'float cbCausticLayerW112( vec2 uv, float t ) {\n' +
    '  vec2 p = uv;\n' +
    '  mat2 rot = mat2( 0.80, -0.60, 0.60, 0.80 );\n' +
    '  vec2 i = p;\n' +
    '  float c = 0.0;\n' +
    '  for ( int n = 0; n < 3; n++ ) {\n' +
    '    float fn = float( n ) * 1.37 + 1.0;\n' +
    '    float tt = t * ( 0.72 + float( n ) * 0.19 );\n' +
    '    i = rot * ( p + vec2( sin( tt * 0.85 - i.y * 1.25 ) + cos( tt * 0.63 + i.x * 1.15 ),\n' +
    '                          cos( tt * 0.77 + i.x * 1.32 ) - sin( tt * 0.59 - i.y * 1.18 ) ) * 0.52 );\n' +
    '    float d = length( vec2( p.x / ( sin( i.x * 1.08 + tt ) * 0.72 + 1.18 ),\n' +
    '                            p.y / ( cos( i.y * 1.04 - tt * 0.9 ) * 0.72 + 1.18 ) ) );\n' +
    '    c += 1.0 / max( 0.35, d * 0.55 + abs( sin( i.x + i.y + tt * 0.5 ) ) * 1.15 );\n' +
    '    p = rot * p * 1.18 + vec2( 1.7 * fn, -1.2 * fn );\n' +
    '  }\n' +
    '  float v = clamp( c * 0.24 - 0.34, 0.0, 1.0 );\n' +
    '  return pow( v, 2.8 );\n' +
    '}\n' +
    'float cbCausticV111( vec2 p, float t ) {\n' +
    '  vec2 warp = vec2( cbNoise2W112( p * 0.55 + vec2( t * 0.18, -t * 0.12 ) ),\n' +
    '                    cbNoise2W112( p * 0.55 + vec2( -t * 0.14, t * 0.20 ) + vec2( 5.2, 1.3 ) ) ) - 0.5;\n' +
    '  vec2 q = p + warp * 1.65;\n' +
    '  float a = cbCausticLayerW112( q * 0.78, t * 0.85 );\n' +
    '  float b = cbCausticLayerW112( mat2( 0.54, 0.84, -0.84, 0.54 ) * q * 1.06 + vec2( 3.1, -2.4 ), -t * 0.68 );\n' +
    '  return clamp( max( a, b * 0.88 ) + a * b * 0.65, 0.0, 1.0 );\n' +
    '}\n';

  const puddleSpecs = [
    [-10.2, -5.8, 5.2, 3.4,  0.35, 1.1],
    [  8.6,  5.6, 5.4, 3.6, -0.42, 2.4],
    [ -4.4,  7.6, 4.7, 3.1,  0.18, 3.7],
    [  5.2, -7.2, 4.9, 3.2, -0.25, 4.9],
    [-15.2,  3.8, 4.2, 2.9,  0.62, 6.2],
    [ 14.8, -3.6, 4.3, 3.0, -0.58, 7.5],
    [-13.4, -7.4, 3.8, 2.6,  0.22, 8.8],
    [ 12.8,  7.8, 4.0, 2.7, -0.30, 9.6],
    [  0.6,-11.9, 5.8, 2.3,  0.05, 11.1],
    [ -3.2, 11.9, 5.6, 2.2, -0.08, 12.4]
  ];
  const pCount = puddleSpecs.length;
  const pPos = new Float32Array(pCount * 4 * 3);
  const pUv = new Float32Array(pCount * 4 * 2);
  const pSeed = new Float32Array(pCount * 4);
  const pIdx = new Uint16Array(pCount * 6);
  for (let i = 0; i < pCount; i++) {
    const [cx, cz, sx, sz, rot, seed] = puddleSpecs[i];
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const corners = [[-0.5, -0.5, 0, 0], [0.5, -0.5, 1, 0], [0.5, 0.5, 1, 1], [-0.5, 0.5, 0, 1]];
    for (let k = 0; k < 4; k++) {
      const lx = corners[k][0] * sx, lz = corners[k][1] * sz;
      const vi = i * 4 + k;
      pPos[vi * 3] = cx + lx * ca - lz * sa;
      pPos[vi * 3 + 1] = 0.0085;
      pPos[vi * 3 + 2] = cz + lx * sa + lz * ca;
      pUv[vi * 2] = corners[k][2];
      pUv[vi * 2 + 1] = corners[k][3];
      pSeed[vi] = seed;
    }
    const base = i * 4, io = i * 6;
    pIdx[io] = base; pIdx[io + 1] = base + 2; pIdx[io + 2] = base + 1;
    pIdx[io + 3] = base; pIdx[io + 4] = base + 3; pIdx[io + 5] = base + 2;
  }
  const puddleGeo = new THREE.BufferGeometry();
  puddleGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  puddleGeo.setAttribute('uv', new THREE.BufferAttribute(pUv, 2));
  puddleGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 1));
  puddleGeo.setIndex(new THREE.BufferAttribute(pIdx, 1));
  puddleGeo.computeBoundingSphere();

  const puddleMat = new THREE.ShaderMaterial({
    uniforms: {
      tReflection: _stage5SharedV111.tReflection,
      uReflMatrix: _stage5SharedV111.reflMatrix,
      uTime: _stage5SharedV111.uTime,
      uReflOn: _stage5SharedV111.uReflOn,
      uReflStrength: _stage5SharedV111.uReflStrength,
      uFresnelBias: _stage5SharedV111.uFresnelBias,
      uFresnelPower: _stage5SharedV111.uFresnelPower,
      uDistortion: _stage5SharedV111.uDistortion,
      uCausticOn: _stage5SharedV111.uCausticOn,
      uCausticIntensity: _stage5SharedV111.uCausticIntensity,
      uCausticScale: _stage5SharedV111.uCausticScale,
      uCausticSpeed: _stage5SharedV111.uCausticSpeed,
      uCausticColor: _stage5SharedV111.uCausticColor,
      uSkyHintColor: _stage5SharedV111.uSkyHintColor,
      uSunDir: _stage5SharedV111.uSunDir,
      uSunColor: _stage5SharedV111.uSunColor
    },
    vertexShader:
      'attribute float aSeed;\n' +
      'uniform mat4 uReflMatrix;\n' +
      'varying vec2 vUv;\n' +
      'varying float vSeed;\n' +
      'varying vec3 vWorldPos;\n' +
      'varying vec4 vReflClip;\n' +
      'void main() {\n' +
      '  vUv = uv;\n' +
      '  vSeed = aSeed;\n' +
      '  vec4 wp = modelMatrix * vec4( position, 1.0 );\n' +
      '  vWorldPos = wp.xyz;\n' +
      '  vReflClip = uReflMatrix * wp;\n' +
      '  gl_Position = projectionMatrix * viewMatrix * wp;\n' +
      '}',
    fragmentShader:
      'uniform sampler2D tReflection;\n' +
      'uniform float uTime;\n' +
      'uniform float uReflOn;\n' +
      'uniform float uReflStrength;\n' +
      'uniform float uFresnelBias;\n' +
      'uniform float uFresnelPower;\n' +
      'uniform float uDistortion;\n' +
      'uniform float uCausticOn;\n' +
      'uniform float uCausticIntensity;\n' +
      'uniform float uCausticScale;\n' +
      'uniform float uCausticSpeed;\n' +
      'uniform vec3 uCausticColor;\n' +
      'uniform vec3 uSkyHintColor;\n' +
      'uniform vec3 uSunDir;\n' +
      'uniform vec3 uSunColor;\n' +
      'varying vec2 vUv;\n' +
      'varying float vSeed;\n' +
      'varying vec3 vWorldPos;\n' +
      'varying vec4 vReflClip;\n' +
      causticGlsl +
      'vec3 cbRippleV111( vec2 p, float t, float seed ) {\n' +
      '  vec2 acc = vec2( 0.0 );\n' +
      '  float crest = 0.0;\n' +
      '  for ( int i = 0; i < 4; i++ ) {\n' +
      '    float fi = float( i );\n' +
      '    float ph = fract( t * 0.66 + fract( sin( seed * 14.3 + fi * 5.9 ) * 4375.5 ) );\n' +
      '    vec2 c = vec2( sin( seed * 3.7 + fi * 2.4 + floor( t * 0.66 + fi * 0.3 ) * 1.7 ) * 0.34,\n' +
      '                   cos( seed * 4.9 + fi * 1.9 + floor( t * 0.66 + fi * 0.3 ) * 2.1 ) * 0.30 );\n' +
      '    vec2 d = p - c;\n' +
      '    float dist = length( d );\n' +
      '    float rad = ph * 0.50;\n' +
      '    float fade = ( 1.0 - ph ) * smoothstep( 0.0, 0.08, ph );\n' +
      '    float ring = exp( -pow( ( dist - rad ) * 19.0, 2.0 ) ) * fade;\n' +
      '    float innerRing = exp( -pow( ( dist - rad * 0.68 ) * 24.0, 2.0 ) ) * fade * 0.45;\n' +
      '    vec2 dir = d / max( 0.001, dist );\n' +
      '    acc += dir * ( ring * sin( ( dist - rad ) * 48.0 ) + innerRing * sin( ( dist - rad * 0.68 ) * 56.0 ) );\n' +
      '    crest += ( ring + innerRing * 0.6 ) * 0.72;\n' +
      '  }\n' +
      '  return vec3( acc, clamp( crest, 0.0, 1.0 ) );\n' +
      '}\n' +
      'void main() {\n' +
      '  vec2 p = vUv * 2.0 - 1.0;\n' +
      '  float ang = atan( p.y, p.x );\n' +
      '  float lobe = 0.70 + 0.14 * sin( ang * 2.0 + vSeed * 2.3 ) + 0.07 * cos( ang * 3.0 - vSeed * 3.7 );\n' +
      '  float edgeNoise = ( cbFbm2W112( p * 2.35 + vec2( vSeed * 3.1, -vSeed * 2.7 ) ) - 0.5 ) * 0.28;\n' +
      '  float r = length( p ) / max( 0.35, lobe + edgeNoise );\n' +
      '  float dampMask = 1.0 - smoothstep( 0.70, 1.08, r );\n' +
      '  if ( dampMask < 0.004 ) discard;\n' +
      '  float waterMask = 1.0 - smoothstep( 0.52, 0.84, r );\n' +
      '  vec3 ripData = cbRippleV111( p, uTime, vSeed );\n' +
      '  vec2 rip = ripData.xy;\n' +
      '  float crest = ripData.z;\n' +
      '  vec2 micro = vec2( cbNoise2W112( vWorldPos.xz * 2.6 + vec2( uTime * 0.35, -uTime * 0.25 ) ) - 0.5,\n' +
      '                     cbNoise2W112( vWorldPos.xz * 2.6 + vec2( -uTime * 0.28, uTime * 0.31 ) + 4.7 ) - 0.5 );\n' +
      '  vec3 N = normalize( vec3( ( rip.x * 0.11 + micro.x * 0.025 ) * waterMask, 1.0, ( rip.y * 0.11 + micro.y * 0.025 ) * waterMask ) );\n' +
      '  vec3 V = normalize( cameraPosition - vWorldPos );\n' +
      '  float ndv = clamp( dot( N, V ), 0.0, 1.0 );\n' +
      '  float fresnel = uFresnelBias + ( 1.0 - uFresnelBias ) * pow( 1.0 - ndv, uFresnelPower );\n' +
      '  vec2 reflUv = ( vReflClip.xy / max( 0.0001, vReflClip.w ) ) * 0.5 + 0.5;\n' +
      '  reflUv = clamp( reflUv + ( rip * 0.14 + micro * 0.04 ) * uDistortion, vec2( 0.002 ), vec2( 0.998 ) );\n' +
      '  vec3 cSky = pow( max( uSkyHintColor, vec3( 0.0 ) ), vec3( 2.2 ) );\n' +
      '  vec3 cCaust = pow( max( uCausticColor, vec3( 0.0 ) ), vec3( 2.2 ) );\n' +
      '  vec3 cSun = pow( max( uSunColor, vec3( 0.0 ) ), vec3( 2.2 ) );\n' +
      '  vec3 reflSample = uReflOn > 0.5 ? texture2D( tReflection, reflUv ).rgb : ( cSky * 0.48 );\n' +
      '  vec3 dampTurfTint = vec3( 0.005, 0.018, 0.010 );\n' +
      '  vec3 shallowFilm = mix( dampTurfTint, cSky * 0.14, 0.22 );\n' +
      '  float reflMix = clamp( fresnel * uReflStrength * 1.15, 0.06, 0.90 ) * waterMask;\n' +
      '  vec3 col = mix( dampTurfTint, mix( shallowFilm, reflSample, reflMix ), waterMask );\n' +
      '  float interior = smoothstep( 0.80, 0.28, r );\n' +
      '  if ( uCausticOn > 0.5 ) {\n' +
      '    float cVal = cbCausticV111( vWorldPos.xz * uCausticScale, uTime * uCausticSpeed );\n' +
      '    col += cCaust * ( cVal * 0.30 * uCausticIntensity * interior * waterMask );\n' +
      '  }\n' +
      '  col += mix( cSky, vec3( 0.92, 0.97, 1.0 ), 0.65 ) * ( crest * 0.24 * waterMask );\n' +
      '  vec3 R = reflect( -uSunDir, N );\n' +
      '  float specBroad = pow( max( dot( R, V ), 0.0 ), 36.0 ) * 0.20;\n' +
      '  float specTight = pow( max( dot( R, V ), 0.0 ), 120.0 ) * 0.72;\n' +
      '  col += cSun * ( ( specBroad + specTight ) * ( 0.35 + 0.65 * interior ) * waterMask );\n' +
      '  float haloAlpha = dampMask * 0.32;\n' +
      '  float waterAlpha = waterMask * ( 0.20 + 0.66 * reflMix + crest * 0.18 );\n' +
      '  float alpha = max( haloAlpha, waterAlpha );\n' +
      '  gl_FragColor = vec4( col, clamp( alpha, 0.0, 0.90 ) );\n' +
      '  #include <tonemapping_fragment>\n' +
      '  #include <encodings_fragment>\n' +
      '}',
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2
  });
  const puddleMesh = new THREE.Mesh(puddleGeo, puddleMat);
  puddleMesh.renderOrder = 1;
  puddleMesh.frustumCulled = false;
  const puddleGroup = new THREE.Group();
  puddleGroup.add(puddleMesh);
  puddleGroup.visible = false;
  scene.add(puddleGroup);
  freezeStatic(puddleMesh);
  _stage5SharedV111.puddleGroup = puddleGroup;
  _stage5SharedV111.puddleMat = puddleMat;

  const E0 = hx + gDepth + 3.6;
  const shoreWestX = E0 + 16.0;
  const shoreEastX = E0 + 8.5;
  const shoreNorthZ = -(hz + 11.5);
  const shoreSouthZ = hz + 19.0;
  _stage5SharedV111.uShoreWestX.value = shoreWestX;
  _stage5SharedV111.uShoreEastX.value = shoreEastX;
  _stage5SharedV111.uShoreNorthZ.value = shoreNorthZ;
  _stage5SharedV111.uShoreSouthZ.value = shoreSouthZ;

  const oceanRects = [
    [-170, -shoreWestX, -170, 170],
    [shoreEastX, 170, -170, 170],
    [-shoreWestX, shoreEastX, -170, shoreNorthZ],
    [-shoreWestX, shoreEastX, shoreSouthZ, 170]
  ];
  const oParts = [], oTmp = [];
  for (let i = 0; i < oceanRects.length; i++) {
    const [x0, x1, z0, z1] = oceanRects[i];
    const p = new THREE.PlaneGeometry(Math.abs(x1 - x0), Math.abs(z1 - z0));
    p.rotateX(-Math.PI / 2);
    oTmp.push(p);
    oParts.push({ g: p, x: (x0 + x1) * 0.5, y: -0.002, z: (z0 + z1) * 0.5 });
  }
  const oceanGeo = mergeGeos(oParts);
  oTmp.forEach(p => p.dispose());

  const coastalMat = new THREE.ShaderMaterial({
    uniforms: {
      tReflection: _stage5SharedV111.tReflection,
      uReflMatrix: _stage5SharedV111.reflMatrix,
      uTime: _stage5SharedV111.uTime,
      uReflOn: _stage5SharedV111.uReflOn,
      uReflStrength: _stage5SharedV111.uReflStrength,
      uFresnelBias: _stage5SharedV111.uFresnelBias,
      uFresnelPower: _stage5SharedV111.uFresnelPower,
      uDistortion: _stage5SharedV111.uDistortion,
      uCausticOn: _stage5SharedV111.uCausticOn,
      uCausticIntensity: _stage5SharedV111.uCausticIntensity,
      uCausticScale: _stage5SharedV111.uCausticScale,
      uCausticSpeed: _stage5SharedV111.uCausticSpeed,
      uCausticColor: _stage5SharedV111.uCausticColor,
      uShallowColor: _stage5SharedV111.uShallowColor,
      uDeepColor: _stage5SharedV111.uDeepColor,
      uSkyHintColor: _stage5SharedV111.uSkyHintColor,
      uSunDir: _stage5SharedV111.uSunDir,
      uSunColor: _stage5SharedV111.uSunColor,
      uFogColor: _stage5SharedV111.uFogColor,
      uFogDensity: _stage5SharedV111.uFogDensity,
      uShoreWestX: _stage5SharedV111.uShoreWestX,
      uShoreEastX: _stage5SharedV111.uShoreEastX,
      uShoreNorthZ: _stage5SharedV111.uShoreNorthZ,
      uShoreSouthZ: _stage5SharedV111.uShoreSouthZ
    },
    vertexShader:
      'uniform mat4 uReflMatrix;\n' +
      'varying vec3 vWorldPos;\n' +
      'varying vec3 vLocalPos;\n' +
      'varying vec4 vReflClip;\n' +
      'varying float vFogDepth;\n' +
      'void main() {\n' +
      '  vLocalPos = position;\n' +
      '  vec4 wp = modelMatrix * vec4( position, 1.0 );\n' +
      '  vWorldPos = wp.xyz;\n' +
      '  vReflClip = uReflMatrix * wp;\n' +
      '  vec4 mvPos = viewMatrix * wp;\n' +
      '  vFogDepth = -mvPos.z;\n' +
      '  gl_Position = projectionMatrix * mvPos;\n' +
      '}',
    fragmentShader:
      'uniform sampler2D tReflection;\n' +
      'uniform float uTime;\n' +
      'uniform float uReflOn;\n' +
      'uniform float uReflStrength;\n' +
      'uniform float uFresnelBias;\n' +
      'uniform float uFresnelPower;\n' +
      'uniform float uDistortion;\n' +
      'uniform float uCausticOn;\n' +
      'uniform float uCausticIntensity;\n' +
      'uniform float uCausticScale;\n' +
      'uniform float uCausticSpeed;\n' +
      'uniform vec3 uCausticColor;\n' +
      'uniform vec3 uShallowColor;\n' +
      'uniform vec3 uDeepColor;\n' +
      'uniform vec3 uSkyHintColor;\n' +
      'uniform vec3 uSunDir;\n' +
      'uniform vec3 uSunColor;\n' +
      'uniform vec3 uFogColor;\n' +
      'uniform float uFogDensity;\n' +
      'uniform float uShoreWestX;\n' +
      'uniform float uShoreEastX;\n' +
      'uniform float uShoreNorthZ;\n' +
      'uniform float uShoreSouthZ;\n' +
      'varying vec3 vWorldPos;\n' +
      'varying vec3 vLocalPos;\n' +
      'varying vec4 vReflClip;\n' +
      'varying float vFogDepth;\n' +
      causticGlsl +
      'void main() {\n' +
      '  float dx = vLocalPos.x < 0.0 ? max( 0.0, -vLocalPos.x - uShoreWestX ) : max( 0.0, vLocalPos.x - uShoreEastX );\n' +
      '  float dz = vLocalPos.z < uShoreNorthZ ? ( uShoreNorthZ - vLocalPos.z ) : max( 0.0, vLocalPos.z - uShoreSouthZ );\n' +
      '  float shoreDist = length( vec2( dx, dz ) );\n' +
      '  float depthT = smoothstep( 0.0, 18.0, shoreDist );\n' +
      '  float deepLagoon = smoothstep( 14.0, 58.0, shoreDist );\n' +
      '  vec3 cShallow = pow( max( uShallowColor, vec3( 0.0 ) ), vec3( 2.2 ) );\n' +
      '  vec3 cDeep = pow( max( uDeepColor, vec3( 0.0 ) ), vec3( 2.2 ) );\n' +
      '  vec3 cCaust = pow( max( uCausticColor, vec3( 0.0 ) ), vec3( 2.2 ) );\n' +
      '  vec3 cSky = pow( max( uSkyHintColor, vec3( 0.0 ) ), vec3( 2.2 ) );\n' +
      '  vec3 cSun = pow( max( uSunColor, vec3( 0.0 ) ), vec3( 2.2 ) );\n' +
      '  vec3 cFog = pow( max( uFogColor, vec3( 0.0 ) ), vec3( 2.2 ) );\n' +
      '  vec3 shallowCol = mix( cShallow * vec3( 1.15, 1.10, 0.96 ), cShallow, smoothstep( 0.0, 3.2, shoreDist ) );\n' +
      '  vec3 waterBody = mix( shallowCol, cDeep, depthT );\n' +
      '  waterBody = mix( waterBody, cDeep * vec3( 0.56, 0.68, 0.94 ), deepLagoon * 0.58 );\n' +
      '  vec2 wp = vWorldPos.xz;\n' +
      '  float s1 = wp.x * 0.21 + wp.y * 0.14 + uTime * 0.95;\n' +
      '  float s2 = wp.x * -0.17 + wp.y * 0.27 - uTime * 0.78;\n' +
      '  float s3 = wp.x * 0.52 - wp.y * 0.39 + uTime * 1.42;\n' +
      '  float s4 = wp.x * -0.78 - wp.y * 0.64 + uTime * 1.95;\n' +
      '  float wNoise = cbNoise2W112( wp * 0.28 + vec2( uTime * 0.14, -uTime * 0.11 ) ) - 0.5;\n' +
      '  vec2 waveGrad = vec2(\n' +
      '    cos( s1 ) * 0.38 - cos( s2 ) * 0.30 + cos( s3 ) * 0.24 - cos( s4 ) * 0.16 + wNoise * 0.26,\n' +
      '    sin( s1 ) * 0.28 + sin( s2 ) * 0.36 - sin( s3 ) * 0.20 - sin( s4 ) * 0.16 - wNoise * 0.22\n' +
      '  );\n' +
      '  float chopAtten = mix( 0.72, 1.0, smoothstep( 0.0, 5.0, shoreDist ) );\n' +
      '  vec3 N = normalize( vec3( waveGrad.x * 0.24 * chopAtten, 1.0, waveGrad.y * 0.24 * chopAtten ) );\n' +
      '  vec3 V = normalize( cameraPosition - vWorldPos );\n' +
      '  float ndv = clamp( dot( N, V ), 0.0, 1.0 );\n' +
      '  float fresnel = uFresnelBias + ( 1.0 - uFresnelBias ) * pow( 1.0 - ndv, uFresnelPower );\n' +
      '  if ( uCausticOn > 0.5 ) {\n' +
      '    vec2 cuv = wp * uCausticScale + waveGrad * 0.18;\n' +
      '    float ct = uTime * uCausticSpeed;\n' +
      '    float cR = cbCausticV111( cuv + vec2( 0.055, 0.0 ), ct );\n' +
      '    float cG = cbCausticV111( cuv, ct );\n' +
      '    float cB = cbCausticV111( cuv - vec2( 0.045, 0.035 ), ct );\n' +
      '    vec3 cRgb = vec3( cR, cG, cB ) * cCaust;\n' +
      '    float cMask = ( 1.0 - smoothstep( 2.0, 28.0, shoreDist ) ) * smoothstep( 0.10, 0.90, shoreDist );\n' +
      '    waterBody += cRgb * ( uCausticIntensity * 1.28 * cMask );\n' +
      '    float farGlint = cbNoise2W112( wp * 0.42 + waveGrad * 0.6 + vec2( uTime * 0.25 ) );\n' +
      '    waterBody += cCaust * ( pow( farGlint, 4.5 ) * 0.22 * smoothstep( 6.0, 26.0, shoreDist ) * uCausticIntensity );\n' +
      '  }\n' +
      '  float wetShore = 1.0 - smoothstep( 0.0, 1.2, shoreDist );\n' +
      '  waterBody = mix( waterBody, waterBody * 0.58 + vec3( 0.01, 0.04, 0.05 ), wetShore * 0.48 );\n' +
      '  vec2 reflUv = ( vReflClip.xy / max( 0.0001, vReflClip.w ) ) * 0.5 + 0.5;\n' +
      '  reflUv = clamp( reflUv + waveGrad * uDistortion * 0.95, vec2( 0.002 ), vec2( 0.998 ) );\n' +
      '  vec3 reflSample = uReflOn > 0.5 ? texture2D( tReflection, reflUv ).rgb : ( cSky * 0.52 );\n' +
      '  float fbmShore = cbFbm2W112( wp * 0.30 + vec2( uTime * 0.07, -uTime * 0.05 ) );\n' +
      '  float lacy = cbFbm2W112( wp * 1.18 - vec2( uTime * 0.18, uTime * 0.12 ) );\n' +
      '  float warpedDist = shoreDist + ( fbmShore - 0.5 ) * 2.1;\n' +
      '  float waveA = smoothstep( 0.42, 0.92, sin( warpedDist * 2.3 - uTime * 1.9 ) * 0.5 + 0.5 ) * smoothstep( 5.0, 0.35, warpedDist );\n' +
      '  float waveB = smoothstep( 0.50, 0.96, sin( warpedDist * 3.4 - uTime * 1.45 + 1.9 ) * 0.5 + 0.5 ) * smoothstep( 3.5, 0.15, warpedDist );\n' +
      '  float shoreEdge = smoothstep( 1.05, 0.0, warpedDist ) * ( 0.48 + 0.52 * lacy );\n' +
      '  float foam = clamp( max( shoreEdge, ( waveA * 0.78 + waveB * 0.60 ) * smoothstep( 0.22, 0.68, lacy ) ), 0.0, 1.0 );\n' +
      '  float reflMix = clamp( fresnel * uReflStrength * 0.62 + 0.04, 0.0, 0.62 ) * ( 1.0 - foam * 0.84 );\n' +
      '  vec3 col = mix( waterBody, reflSample, reflMix );\n' +
      '  vec3 R = reflect( -uSunDir, N );\n' +
      '  float rdv = max( dot( R, V ), 0.0 );\n' +
      '  float specBroad = pow( rdv, 20.0 ) * 0.32;\n' +
      '  float specSpark = pow( rdv, 110.0 ) * 1.45;\n' +
      '  col += cSun * ( ( specBroad + specSpark ) * ( 1.0 - foam * 0.65 ) );\n' +
      '  vec3 foamCol = mix( cSky * 0.52 + vec3( 0.42 ), vec3( 0.95, 0.98, 1.0 ), 0.82 );\n' +
      '  col = mix( col, foamCol, foam * 0.88 );\n' +
      '  if ( uFogDensity > 0.00001 ) {\n' +
      '    float fogFactor = 1.0 - exp( -uFogDensity * uFogDensity * vFogDepth * vFogDepth );\n' +
      '    col = mix( col, cFog, clamp( fogFactor * 0.52, 0.0, 0.72 ) );\n' +
      '  }\n' +
      '  gl_FragColor = vec4( col, 1.0 );\n' +
      '  #include <tonemapping_fragment>\n' +
      '  #include <encodings_fragment>\n' +
      '}'
  });
  const oceanMesh = new THREE.Mesh(oceanGeo, coastalMat);
  oceanMesh.renderOrder = 0;
  oceanMesh.frustumCulled = false;
  const coastalGroup = new THREE.Group();
  coastalGroup.add(oceanMesh);
  coastalGroup.visible = false;
  scene.add(coastalGroup);
  freezeStatic(oceanMesh);
  _stage5SharedV111.coastalGroup = coastalGroup;
  _stage5SharedV111.coastalMat = coastalMat;
  configureStage5WaterV111(settings.stadium || 'classic', curEnv.tod || 'day', curEnv.weather || 'clear');
}

// Сетка по центру поля для режима Футтеннис (Б4)
const footTennisNetGroup = (() => {
  const grp = new THREE.Group();
  grp.userData.dynamicV57 = true;
  const postMat = MPBR(0xe2e8f0, { roughness: 0.35, metalness: 0.65 });
  const tapeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, side: THREE.DoubleSide });
  const postGeo = new THREE.CylinderGeometry(0.065, 0.075, 1.12, 10);
  [-1, 1].forEach(sz => {
    const p = new THREE.Mesh(postGeo, postMat);
    p.position.set(0, 0.56, sz * (hz + 0.1));
    p.castShadow = false;
    grp.add(p);
  });
  const topTape = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, fieldD + 0.2), tapeMat);
  topTape.position.set(0, 1.03, 0);
  grp.add(topTape);
  const pts = [];
  const z0 = -hz, z1 = hz, y0 = 0.08, y1 = 1.00;
  for (let i = 0; i <= 28; i++) { const z = lerp(z0, z1, i / 28); pts.push(0, y0, z, 0, y1, z); }
  for (let i = 0; i <= 5; i++) { const y = lerp(y0, y1, i / 5); pts.push(0, y, z0, 0, y, z1); }
  const nGeo = new THREE.BufferGeometry();
  nGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const nMat = new THREE.LineBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.65 });
  grp.add(new THREE.LineSegments(nGeo, nMat));
  grp.visible = false;
  scene.add(grp);
  return grp;
})();

// --- борта (v35): много разной рекламы, логотип игры, бегущая LED-лента ---
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function drawLogoMark(g, cx, cy, s) {
  const u = s / 128; g.save(); g.translate(cx - 64 * u, cy - 64 * u); g.scale(u, u);
  const gr = g.createLinearGradient(0, 0, 128, 128); gr.addColorStop(0, '#ff6fb5'); gr.addColorStop(1, '#6d4bff'); g.fillStyle = gr; rr(g, 4, 4, 120, 120, 30); g.fill();
  g.fillStyle = '#f7ecd6'; g.beginPath(); g.moveTo(30, 40); g.quadraticCurveTo(14, 18, 30, 12); g.quadraticCurveTo(36, 26, 44, 34); g.fill();
  g.beginPath(); g.moveTo(98, 40); g.quadraticCurveTo(114, 18, 98, 12); g.quadraticCurveTo(92, 26, 84, 34); g.fill();
  g.fillStyle = '#2b2b3a'; g.beginPath(); g.ellipse(20, 56, 14, 8, -0.4, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(108, 56, 14, 8, 0.4, 0, 6.3); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(64, 66, 38, 42, 0, 0, 6.3); g.fill();
  g.fillStyle = '#2b2b3a'; g.beginPath(); g.ellipse(42, 42, 10, 13, 0.5, 0, 6.3); g.fill();
  g.beginPath(); g.arc(80, 56, 5, 0, 6.3); g.fill(); g.beginPath(); g.arc(50, 58, 5, 0, 6.3); g.fill();
  g.fillStyle = '#ffb3d1'; g.beginPath(); g.ellipse(64, 88, 24, 16, 0, 0, 6.3); g.fill();
  g.fillStyle = '#c2407a'; g.beginPath(); g.ellipse(55, 88, 3.5, 5, 0, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(73, 88, 3.5, 5, 0, 0, 6.3); g.fill();
  g.restore();
}
const LOGO_SVG = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%23ff6fb5'/><stop offset='1' stop-color='%236d4bff'/></linearGradient></defs><rect x='4' y='4' width='120' height='120' rx='30' fill='url(%23g)'/><path d='M30 40Q14 18 30 12Q36 26 44 34Z' fill='%23f7ecd6'/><path d='M98 40Q114 18 98 12Q92 26 84 34Z' fill='%23f7ecd6'/><ellipse cx='20' cy='56' rx='14' ry='8' transform='rotate(-23 20 56)' fill='%232b2b3a'/><ellipse cx='108' cy='56' rx='14' ry='8' transform='rotate(23 108 56)' fill='%232b2b3a'/><ellipse cx='64' cy='66' rx='38' ry='42' fill='%23fff'/><ellipse cx='42' cy='42' rx='10' ry='13' transform='rotate(28 42 42)' fill='%232b2b3a'/><circle cx='80' cy='56' r='5' fill='%232b2b3a'/><circle cx='50' cy='58' r='5' fill='%232b2b3a'/><ellipse cx='64' cy='88' rx='24' ry='16' fill='%23ffb3d1'/><ellipse cx='55' cy='88' rx='3.5' ry='5' fill='%23c2407a'/><ellipse cx='73' cy='88' rx='3.5' ry='5' fill='%23c2407a'/></svg>";
try {
  document.documentElement.style.setProperty('--logoimg', 'url("data:image/svg+xml;utf8,' + LOGO_SVG + '")');
  let ic = document.querySelector('link[rel~="icon"]'); if (!ic) { ic = document.createElement('link'); ic.rel = 'icon'; document.head.appendChild(ic); } ic.href = 'data:image/svg+xml;utf8,' + LOGO_SVG;
} catch (e) { window.__cbLog && window.__cbLog(e); }
const AD_BRANDS = [
  { id: 'coca', bg1: '#e60012', bg2: '#a4000d' },
  { id: 'adidas', bg1: '#0c1018', bg2: '#05070b' },
  { id: 'mastercard', bg1: '#0d1526', bg2: '#060a14' },
  { id: 'heineken', bg1: '#007a33', bg2: '#004d20' },
  { id: 'playstation', bg1: '#003791', bg2: '#001d52' },
  { id: 'pepsi', bg1: '#004b93', bg2: '#002752' },
  { id: 'qatar', bg1: '#6e0d3d', bg2: '#3f0421' },
  { id: 'nike', bg1: '#141720', bg2: '#090b10' },
  { id: 'lays', bg1: '#c47800', bg2: '#7f4600' },
  { id: 'visa', bg1: '#1a2f8b', bg2: '#0e1952' },
  { id: 'fedex', bg1: '#4d148c', bg2: '#2e0a59' },
  { id: 'spotify', bg1: '#15181c', bg2: '#090b0d' }
];
const _cbBannerImgsV78 = { ledA: null, ledB: null, jumbotron: null };
function _loadBannerImgV78(key, alias, onLoad) {
  try {
    const url = typeof window.__cbTexURL === 'function' ? window.__cbTexURL(alias) : alias;
    if (!url || url === alias) return;
    const img = new Image();
    img.onload = () => { _cbBannerImgsV78[key] = img; if (onLoad) onLoad(); };
    img.src = url;
  } catch (_) {}
}
function drawBrandPanel(g, b, x, pw, ph, texSlot, panelIdx) {
  // Crisp native 4:1 LED cabinet graphics without stretched portrait photo crops
  const gr = g.createLinearGradient(x, 0, x + pw, ph);
  gr.addColorStop(0, b.bg1);
  gr.addColorStop(0.55, b.bg2);
  gr.addColorStop(1, b.bg1);
  g.fillStyle = gr;
  g.fillRect(x, 0, pw, ph);

  const bevel = g.createLinearGradient(x, 0, x, ph);
  bevel.addColorStop(0, 'rgba(255,255,255,0.12)');
  bevel.addColorStop(0.18, 'rgba(0,0,0,0.0)');
  bevel.addColorStop(0.82, 'rgba(0,0,0,0.14)');
  bevel.addColorStop(1, 'rgba(0,0,0,0.42)');
  g.fillStyle = bevel;
  g.fillRect(x, 12, pw, ph - 24);

  const sweep = g.createLinearGradient(x, 0, x + pw, ph);
  sweep.addColorStop(0, 'rgba(255,255,255,0.0)');
  sweep.addColorStop(0.42, 'rgba(255,255,255,0.08)');
  sweep.addColorStop(0.58, 'rgba(255,255,255,0.0)');
  g.fillStyle = sweep;
  g.fillRect(x + 8, 14, pw - 16, ph - 28);

  g.save();
  g.beginPath(); g.rect(x + 10, 12, pw - 20, ph - 24); g.clip();
  g.shadowColor = 'rgba(0,0,0,0.68)'; g.shadowBlur = 8; g.shadowOffsetY = 2;
  const cx = x + pw * 0.5, cy = ph * 0.5;
  g.textBaseline = 'middle'; g.textAlign = 'center';
  if (b.id === 'coca') {
    g.strokeStyle = 'rgba(255,255,255,0.92)'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(x + 24, ph - 38);
    g.bezierCurveTo(x + pw * 0.32, ph - 94, x + pw * 0.68, ph - 12, x + pw - 24, ph - 52);
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.moveTo(x + 18, 42);
    g.bezierCurveTo(x + pw * 0.35, 16, x + pw * 0.65, 68, x + pw - 18, 36);
    g.lineTo(x + pw - 18, 48); g.bezierCurveTo(x + pw * 0.65, 80, x + pw * 0.35, 28, x + 18, 54); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.font = 'italic 700 84px Georgia, "Times New Roman", serif';
    g.fillText('Coca-Cola', cx, cy - 4, pw - 56);
  } else if (b.id === 'adidas') {
    const bx = x + 68, by = cy + 34;
    g.fillStyle = '#ffffff';
    for (let k = 0; k < 3; k++) {
      const h = 36 + k * 24, sx = bx + k * 34;
      g.beginPath();
      g.moveTo(sx, by); g.lineTo(sx + 22, by);
      g.lineTo(sx + 6, by - h); g.lineTo(sx - 16, by - h);
      g.closePath(); g.fill();
    }
    g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = '900 74px Arial, sans-serif';
    g.fillText('adidas', x + 206, cy + 4, pw - 236);
  } else if (b.id === 'mastercard') {
    const rx = x + 106, gx = x + 162;
    g.fillStyle = '#eb001b'; g.beginPath(); g.arc(rx, cy, 48, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f79e1b'; g.beginPath(); g.arc(gx, cy, 48, 0, Math.PI * 2); g.fill();
    g.save(); g.beginPath(); g.arc(rx, cy, 48, 0, Math.PI * 2); g.clip();
    g.fillStyle = '#ff5f00'; g.beginPath(); g.arc(gx, cy, 48, 0, Math.PI * 2); g.fill();
    g.restore();
    g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = '800 48px Arial, sans-serif';
    g.fillText('mastercard', x + 224, cy + 2, pw - 246);
  } else if (b.id === 'heineken') {
    g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(x, cy - 30, pw, 60);
    g.fillStyle = '#ffffff'; g.fillRect(x, cy - 33, pw, 3); g.fillRect(x, cy + 30, pw, 3);
    const sx = x + 94, sy = cy, R = 48, r = 18;
    g.beginPath();
    for (let p = 0; p < 10; p++) {
      const rad = p % 2 === 0 ? R : r, a = -Math.PI / 2 + p * Math.PI / 5;
      if (p === 0) g.moveTo(sx + Math.cos(a) * rad, sy + Math.sin(a) * rad);
      else g.lineTo(sx + Math.cos(a) * rad, sy + Math.sin(a) * rad);
    }
    g.closePath(); g.fillStyle = '#e10600'; g.fill();
    g.lineWidth = 4; g.strokeStyle = '#ffffff'; g.stroke();
    g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = '900 62px Georgia, serif';
    g.fillText('Heineken', x + 158, cy + 2, pw - 180);
  } else if (b.id === 'playstation') {
    const px = x + 64;
    g.fillStyle = '#ffffff'; g.font = '900 72px Arial, sans-serif'; g.textAlign = 'left';
    g.fillText('PS', px, cy - 6);
    const syms = [['△', '#3ce0b0'], ['○', '#ff5b5b'], ['✕', '#79a8ff'], ['□', '#f48fb1']];
    g.font = '900 28px Arial, sans-serif';
    syms.forEach(([ch, col], idx) => { g.fillStyle = col; g.fillText(ch, px + idx * 30, cy + 54); });
    g.fillStyle = '#ffffff'; g.font = '800 46px Arial, sans-serif';
    g.fillText('PlayStation', x + 190, cy - 4, pw - 210);
    g.fillStyle = '#9ec4ff'; g.font = '700 22px Arial, sans-serif';
    g.fillText('PLAY HAS NO LIMITS', x + 194, cy + 48, pw - 214);
  } else if (b.id === 'pepsi') {
    const gx = x + 104, R = 48;
    g.save(); g.beginPath(); g.arc(gx, cy, R, 0, Math.PI * 2); g.clip();
    g.fillStyle = '#e32934'; g.fillRect(gx - R, cy - R, R * 2, R * 2);
    g.fillStyle = '#004b93'; g.beginPath(); g.moveTo(gx - R, cy + 6);
    g.bezierCurveTo(gx - 10, cy + 32, gx + 12, cy - 22, gx + R, cy - 12);
    g.lineTo(gx + R, cy + R); g.lineTo(gx - R, cy + R); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(gx - R, cy - 4);
    g.bezierCurveTo(gx - 8, cy + 20, gx + 12, cy - 30, gx + R, cy - 18);
    g.lineTo(gx + R, cy - 4);
    g.bezierCurveTo(gx + 10, cy - 8, gx - 10, cy + 38, gx - R, cy + 12);
    g.closePath(); g.fill(); g.restore();
    g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.beginPath(); g.arc(gx, cy, R, 0, Math.PI * 2); g.stroke();
    g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = '900 72px Arial, sans-serif';
    g.fillText('PEPSI', x + 178, cy + 2, pw - 200);
  } else if (b.id === 'qatar') {
    g.fillStyle = '#f5d27a';
    g.beginPath(); g.moveTo(x + 64, cy + 44); g.lineTo(x + 126, cy + 44);
    g.bezierCurveTo(x + 120, cy - 20, x + 98, cy - 46, x + 76, cy - 52);
    g.bezierCurveTo(x + 88, cy - 18, x + 78, cy + 10, x + 64, cy + 44); g.fill();
    g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = '800 42px Georgia, serif';
    g.fillText('QATAR', x + 158, cy - 20, pw - 180);
    g.font = '700 32px Arial, sans-serif'; g.fillStyle = '#f5d27a';
    g.fillText('AIRWAYS', x + 158, cy + 28, pw - 180);
  } else if (b.id === 'nike') {
    g.fillStyle = '#ffffff';
    g.beginPath(); g.moveTo(x + 62, cy - 22);
    g.bezierCurveTo(x + 48, cy + 36, x + 92, cy + 46, x + 220, cy - 36);
    g.bezierCurveTo(x + 114, cy + 16, x + 78, cy + 12, x + 84, cy - 28);
    g.closePath(); g.fill();
    g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = '900 72px Arial, sans-serif';
    g.fillText('NIKE', x + 240, cy - 8, pw - 260);
    g.font = '700 22px Arial, sans-serif'; g.fillStyle = '#b8ff3d';
    g.fillText('JUST DO IT.', x + 242, cy + 42, pw - 262);
  } else if (b.id === 'lays') {
    g.fillStyle = '#e11b22'; g.beginPath(); g.arc(cx, cy, 74, 0, Math.PI * 2); g.fill();
    g.lineWidth = 6; g.strokeStyle = '#ffffff'; g.stroke();
    g.fillStyle = '#ffdf38'; g.fillRect(cx - 86, cy - 20, 172, 16);
    g.fillStyle = '#e11b22'; g.fillRect(x, cy - 18, pw, 36);
    g.fillStyle = '#ffffff'; g.font = 'italic 900 74px Arial, sans-serif';
    g.fillText("Lay's", cx, cy + 4, pw - 60);
  } else if (b.id === 'visa') {
    g.fillStyle = '#f7b600';
    g.beginPath(); g.moveTo(x + pw - 130, 12); g.lineTo(x + pw - 12, 12); g.lineTo(x + pw - 12, ph - 12); g.lineTo(x + pw - 190, ph - 12); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.font = 'italic 900 94px Arial, sans-serif';
    g.fillText('VISA', cx - 32, cy + 4, pw - 150);
  } else if (b.id === 'fedex') {
    g.font = '900 88px Arial, sans-serif'; g.textAlign = 'right';
    g.fillStyle = '#ffffff'; g.fillText('Fed', cx + 10, cy + 4);
    g.textAlign = 'left'; g.fillStyle = '#ff6600'; g.fillText('Ex', cx + 6, cy + 4);
  } else if (b.id === 'spotify') {
    const sx = x + 104, R = 48;
    g.fillStyle = '#1db954'; g.beginPath(); g.arc(sx, cy, R, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#121212'; g.lineCap = 'round';
    [[ -14, 30, 8 ], [ 2, 24, 7 ], [ 17, 18, 6 ]].forEach(([dy, w, lw]) => {
      g.lineWidth = lw; g.beginPath();
      g.moveTo(sx - w, cy + dy);
      g.quadraticCurveTo(sx + 2, cy + dy - 12, sx + w, cy + dy + 2);
      g.stroke();
    });
    g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = '800 66px Arial, sans-serif';
    g.fillText('Spotify', x + 174, cy + 4, pw - 194);
  }
  // Anodized perimeter LED cabinet trim, calm accent bars, diode matrix & crisp integer cabinet joints
  g.shadowBlur = 0; g.shadowOffsetY = 0;
  g.fillStyle = '#0c121d'; g.fillRect(x, 0, pw, 14); g.fillRect(x, ph - 14, pw, 14);
  g.fillStyle = texSlot === 'B' ? 'rgba(56,189,248,0.42)' : 'rgba(164,230,58,0.42)';
  g.fillRect(x, 12, pw, 3); g.fillRect(x, ph - 15, pw, 3);
  g.fillStyle = 'rgba(0,0,0,0.16)';
  for (let y = 16; y < ph - 16; y += 5) g.fillRect(x, y, pw, 1.5);
  g.restore();
  g.fillStyle = '#080c12'; g.fillRect(x, 0, 6, ph); g.fillRect(x + pw - 6, 0, 6, ph);
  g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(x + 6, 14, 2, ph - 28); g.fillRect(x + pw - 8, 14, 2, ph - 28);
}
function paintAdCanvasV78(c, shift, texSlot) {
  const g = c.getContext('2d'), n = 4, vw = 4096, vh = 256, pw = (vw / n) | 0, sc = c.width / vw;
  g.save();
  g.clearRect(0, 0, c.width, c.height);
  if (sc !== 1) g.scale(sc, sc);
  for (let i = 0; i < n; i++) {
    const b = AD_BRANDS[(shift + i) % AD_BRANDS.length];
    drawBrandPanel(g, b, i * pw, pw, vh, texSlot, i);
  }
  g.restore();
}
function adTexture(shift, repeatX, texSlot) {
  const hiResAd = !__cbIsSoftwareGl && (cbGpuProfileV88.tierClass === 'discrete' || cbGpuProfileV88.tierClass === 'apple_silicon');
  const c = document.createElement('canvas'); c.width = hiResAd ? 4096 : 2048; c.height = hiResAd ? 256 : 128;
  paintAdCanvasV78(c, shift, texSlot);
  const tx = new THREE.CanvasTexture(c); tx.wrapS = THREE.RepeatWrapping; tx.encoding = THREE.sRGBEncoding;
  tx.repeat.set(Math.max(1, Math.round(repeatX || 2)), 1);
  tx.anisotropy = getOptimalAnisotropyV88(8);
  return tx;
}
const adTexA = adTexture(0, 2, 'A'), adTexB = adTexture(4, 1, 'B');
const adMat = new THREE.MeshBasicMaterial({ color: 0xd8e0ec, map: adTexA }), adMat2 = new THREE.MeshBasicMaterial({ color: 0xd8e0ec, map: adTexB }), darkM = M(0x0a0e17);
const adCapMatV78 = M(0x283247);
const _railBatchV84 = [];
const _tunnelHalfGapV115 = 2.15;
// North ad board split cleanly around x in [-2.15, +2.15] to form a real physical Players Tunnel opening!
{
  const fullW = fieldW + 4.4, segW = (fullW - _tunnelHalfGapV115 * 2) * 0.5;
  const cxLeft = -(_tunnelHalfGapV115 + segW * 0.5), cxRight = _tunnelHalfGapV115 + segW * 0.5;
  const adMatN = adMat.clone();
  const adTexN = adTexA.clone(); adTexN.repeat.set(1, 1); adTexN.needsUpdate = true;
  adMatN.map = adTexN;
  [cxLeft, cxRight].forEach(cx => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(segW, 0.96, 0.24), [darkM, darkM, adCapMatV78, darkM, adMatN, adMatN]);
    b.position.set(cx, 0.48, -hz - 1.05); scene.add(b); freezeStatic(b);
    _railBatchV84.push({ geo: new THREE.BoxGeometry(segW + 0.04, 0.08, 0.28), pos: [cx, 0.99, -hz - 1.05] });
  });
  // Continuous South ad board
  const bS = new THREE.Mesh(new THREE.BoxGeometry(fullW, 0.96, 0.24), [darkM, darkM, adCapMatV78, darkM, adMat, adMat]);
  bS.position.set(0, 0.48, hz + 1.05); scene.add(bS); freezeStatic(bS);
  _railBatchV84.push({ geo: new THREE.BoxGeometry(fieldW + 4.48, 0.08, 0.28), pos: [0, 0.99, hz + 1.05] });
}
[-1, 1].forEach(sd => {
  const m2 = [darkM, darkM, adCapMatV78, darkM, darkM, darkM]; m2[sd > 0 ? 1 : 0] = adMat2;
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.96, fieldD + 2.4), m2);
  b.position.set(sd * (hx + gDepth + 0.65), 0.48, 0); scene.add(b); freezeStatic(b);
  _railBatchV84.push({ geo: new THREE.BoxGeometry(0.28, 0.08, fieldD + 2.48), pos: [sd * (hx + gDepth + 0.65), 0.99, 0] });
});
{
  const railsMesh = new THREE.Mesh(mergeTexturedPartsV63(_railBatchV84), adCapMatV78);
  scene.add(railsMesh); freezeStatic(railsMesh);
}
// Perimeter LED board crease AO strips (мягкое затенение в стыке бортов и дорожки)
{
  const crTex = _ensureCreaseAoTexV108();
  if (crTex) {
    const crMat = new THREE.MeshBasicMaterial({ map: crTex, transparent: true, opacity: 0.88, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    const addCreaseStrip = (w, d, px, pz, rotY) => {
      const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
      if (rotY) g.rotateY(rotY);
      const m = new THREE.Mesh(g, crMat);
      m.position.set(px, 0.012, pz);
      m.renderOrder = 1;
      m.visible = _isAoEnabledV108();
      scene.add(m); freezeStatic(m);
      _aoOverlayMeshesV108.push(m);
    };
    const bw = fieldW + 4.4, bd = fieldD + 2.1, bx = hx + gDepth + 0.65;
    const segW = (bw - _tunnelHalfGapV115 * 2) * 0.5;
    addCreaseStrip(segW, 1.05, -(_tunnelHalfGapV115 + segW * 0.5), -hz - 0.93 + 0.525, 0);
    addCreaseStrip(segW, 1.05,  (_tunnelHalfGapV115 + segW * 0.5), -hz - 0.93 + 0.525, 0);
    addCreaseStrip(bw, 1.05, 0, hz + 0.93 - 0.525, Math.PI);
    addCreaseStrip(bd, 1.05, -bx + 0.12 + 0.525, 0, -Math.PI / 2);
    addCreaseStrip(bd, 1.05, bx - 0.12 - 0.525, 0, Math.PI / 2);
  }
}
{
  // Rear steel A-frame stanchions behind perimeter boards
  const stanchionPts = [];
  for (let x = -hx - 1.5; x <= hx + 1.5; x += 3.6) {
    stanchionPts.push([x, -hz - 1.24, 0], [x, hz + 1.24, Math.PI]);
  }
  for (let z = -hz; z <= hz; z += 3.2) {
    stanchionPts.push([-(hx + gDepth + 0.84), z, Math.PI / 2], [hx + gDepth + 0.84, z, -Math.PI / 2]);
  }
  const stIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.86, 0.26), adCapMatV78, stanchionPts.length);
  const stObj = new THREE.Object3D();
  for (let i = 0; i < stanchionPts.length; i++) {
    const [px, pz, ry] = stanchionPts[i];
    stObj.position.set(px, 0.43, pz);
    stObj.rotation.set(ry === 0 ? 0.14 : (ry === Math.PI ? -0.14 : 0), ry, 0);
    stObj.updateMatrix();
    stIM.setMatrixAt(i, stObj.matrix);
  }
  stIM.instanceMatrix.needsUpdate = true; scene.add(stIM); freezeStatic(stIM);
}
{ const lc = document.createElement('canvas'); lc.width = lc.height = 512; drawLogoMark(lc.getContext('2d'), 256, 256, 464);
  const lt = new THREE.CanvasTexture(lc); lt.encoding = THREE.sRGBEncoding;
  const lm = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map: lt, transparent: true, opacity: 0.20, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  lm.rotation.x = -Math.PI / 2; lm.position.set(0, 0.007, 0); lm.renderOrder = 1; scene.add(lm); freezeStatic(lm); }

// Табло над главной трибуной: 768x160 с кэшем фона (без shadowBlur — без рывков при тике таймера)
const boardCanvas = document.createElement('canvas'); boardCanvas.width = 768; boardCanvas.height = 160;
const boardCtx = boardCanvas.getContext('2d'), boardTexture = new THREE.CanvasTexture(boardCanvas);
boardTexture.encoding = THREE.sRGBEncoding;
boardTexture.anisotropy = getOptimalAnisotropyV88(4);
const _boardBgCanvasV90 = document.createElement('canvas'); _boardBgCanvasV90.width = 768; _boardBgCanvasV90.height = 160;
const _boardBgCtxV90 = _boardBgCanvasV90.getContext('2d');
let _boardBgKeyV90 = '';
{
  const jParts = [
    { geo: new THREE.BoxGeometry(16.6, 3.85, 0.66), pos: [0, 9.25, -(hz + 8.7)] },
    { geo: new THREE.BoxGeometry(17.1, 0.26, 0.78), pos: [0, 11.24, -(hz + 8.7)] }
  ];
  [-1, 1].forEach(s => {
    jParts.push({ geo: new THREE.BoxGeometry(0.95, 3.55, 0.42), pos: [s * 8.65, 9.25, -(hz + 8.58)], rot: [0, -s * 0.24, 0] });
    jParts.push({ geo: new THREE.CylinderGeometry(0.16, 0.22, 6.9, 10), pos: [s * 7.1, 5.75, -(hz + 8.7)] });
  });
  const jMesh = new THREE.Mesh(mergeTexturedPartsV63(jParts), adCapMatV78);
  scene.add(jMesh); freezeStatic(jMesh);
}
const boardLedStripV78 = box(16.2, 0.10, 0.12, new THREE.MeshBasicMaterial({ color: 0x96d438, fog: false })); boardLedStripV78.position.set(0, 11.12, -(hz + 8.32)); scene.add(boardLedStripV78); freezeStatic(boardLedStripV78);
const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(15.6, 3.24), new THREE.MeshBasicMaterial({ map: boardTexture, color: 0xf2f6ff, fog: false }));
boardFace.position.set(0, 9.25, -(hz + 8.35)); scene.add(boardFace); freezeStatic(boardFace);
_stage4SharedV110.boardLedStrip = boardLedStripV78;
_stage4SharedV110.boardFace = boardFace;
applyEmissiveBloomSettingV110();
{
  const boardBloomMatV110 = new THREE.ShaderMaterial({
    uniforms: {
      uColor: _stage4SharedV110.boardHaloColor,
      uGoalColor: _stage4SharedV110.goalHaloColor,
      uOpacity: _stage4SharedV110.boardHaloOpacity,
      uGoalBoost: _stage4SharedV110.goalBoost
    },
    vertexShader:
      'varying vec2 vUv;\n' +
      'void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader:
      'uniform vec3 uColor;\n' +
      'uniform vec3 uGoalColor;\n' +
      'uniform float uOpacity;\n' +
      'uniform float uGoalBoost;\n' +
      'varying vec2 vUv;\n' +
      'void main() {\n' +
      '  vec2 p = vUv * 2.0 - 1.0;\n' +
      '  vec2 boxHalf = vec2( 0.68, 0.44 );\n' +
      '  vec2 dVec = max( abs( p ) - boxHalf, 0.0 );\n' +
      '  float dist = length( dVec );\n' +
      '  float outerGlow = exp( -dist * dist * 16.0 ) * ( 0.45 + 0.55 * smoothstep( 0.0, 0.14, dist ) );\n' +
      '  float ledBar = exp( -pow( ( p.y - 0.49 ) * 7.5, 2.0 ) ) * smoothstep( 0.88, 0.62, abs( p.x ) ) * 0.42;\n' +
      '  float rimFade = smoothstep( 1.0, 0.72, max( abs( p.x ), abs( p.y ) ) );\n' +
      '  float alpha = clamp( outerGlow + ledBar, 0.0, 1.0 ) * rimFade * uOpacity;\n' +
      '  if ( alpha < 0.002 ) discard;\n' +
      '  vec3 col = mix( uColor, uGoalColor, clamp( uGoalBoost * 0.85, 0.0, 0.85 ) );\n' +
      '  gl_FragColor = vec4( col, alpha );\n' +
      '}',
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false
  });
  const boardBloomMeshV110 = new THREE.Mesh(new THREE.PlaneGeometry(21.4, 7.0), boardBloomMatV110);
  boardBloomMeshV110.position.set(0, 9.45, -(hz + 8.26));
  boardBloomMeshV110.frustumCulled = false;
  boardBloomMeshV110.renderOrder = 6;
  _bloomGroupV110.add(boardBloomMeshV110);
  freezeStatic(boardBloomMeshV110);
}
let lastGoalInfoV71 = '';
function drawStadiumScoreboard() {
  const g = boardCtx;
  if (!g || typeof sideTeam === 'undefined' || typeof score === 'undefined' || typeof timeLeft === 'undefined') return;
  const W = 768, H = 160;
  const isUcl = document.documentElement.classList.contains('th-ucl');
  const jImg = _cbBannerImgsV78.jumbotron;
  const bgKey = `${isUcl ? 1 : 0}:${jImg && jImg.naturalWidth > 0 ? 1 : 0}`;
  if (_boardBgKeyV90 !== bgKey && _boardBgCtxV90) {
    _boardBgKeyV90 = bgKey;
    const bgc = _boardBgCtxV90;
    bgc.clearRect(0, 0, W, H);
    if (jImg && jImg.naturalWidth > 0) {
      const sw = jImg.naturalWidth * 0.68, sh = Math.min(jImg.naturalHeight * 0.72, sw * (H / W));
      bgc.drawImage(jImg, (jImg.naturalWidth - sw) * 0.5, (jImg.naturalHeight - sh) * 0.5, sw, sh, 0, 0, W, H);
      const veil = bgc.createLinearGradient(0, 0, 0, H);
      veil.addColorStop(0, 'rgba(6,10,20,0.76)'); veil.addColorStop(0.5, 'rgba(6,11,22,0.62)'); veil.addColorStop(1, 'rgba(4,8,16,0.86)');
      bgc.fillStyle = veil; bgc.fillRect(0, 0, W, H);
    } else {
      const bg = bgc.createLinearGradient(0, 0, 0, H);
      if (isUcl) { bg.addColorStop(0, '#0d1f52'); bg.addColorStop(0.55, '#071232'); bg.addColorStop(1, '#04091a'); }
      else { bg.addColorStop(0, '#0d1729'); bg.addColorStop(0.55, '#09111f'); bg.addColorStop(1, '#050a14'); }
      bgc.fillStyle = bg; bgc.fillRect(0, 0, W, H);
    }
    const hdrGrad = bgc.createLinearGradient(0, 5, W, 5);
    if (isUcl) { hdrGrad.addColorStop(0, 'rgba(56,189,248,0.12)'); hdrGrad.addColorStop(0.5, 'rgba(56,189,248,0.34)'); hdrGrad.addColorStop(1, 'rgba(56,189,248,0.12)'); }
    else { hdrGrad.addColorStop(0, 'rgba(184,255,61,0.10)'); hdrGrad.addColorStop(0.5, 'rgba(184,255,61,0.28)'); hdrGrad.addColorStop(1, 'rgba(184,255,61,0.10)'); }
    bgc.fillStyle = hdrGrad; bgc.fillRect(7, 6, W - 14, 28);
    bgc.strokeStyle = isUcl ? 'rgba(124,188,255,0.82)' : 'rgba(184,255,61,0.68)'; bgc.lineWidth = 3; bgc.strokeRect(4, 4, W - 8, H - 8);
  }
  g.drawImage(_boardBgCanvasV90, 0, 0);
  let champName = 'COWBALL CHAMPIONS CUP';
  if (typeof comp !== 'undefined' && comp) {
    if (comp.customName) champName = String(comp.customName).toUpperCase();
    else if (typeof COMPS !== 'undefined' && COMPS[comp.type]) champName = String(COMPS[comp.type].name).toUpperCase();
  } else if (typeof matchCfg !== 'undefined' && matchCfg) {
    if (matchCfg.utMode === 'cup') champName = 'ULTIMATE TEAM · КУБОК';
    else if (matchCfg.utMode === 'division') champName = 'ULTIMATE TEAM · ЛИГА';
    else if (matchCfg.careerCup) champName = 'КУБОК КАРЬЕРЫ COWBALL';
    else if (matchCfg.career) champName = 'ЧЕМПИОНАТ КАРЬЕРЫ COWBALL';
    else if (isUcl) champName = '★ ЛИГА ЧЕМПИОНОВ · UCL ★';
  }
  const stadiumTitle = (typeof STADIUM_LABELS_V77 !== 'undefined' && STADIUM_LABELS_V77[settings.stadium])
    ? `СТАДИОН «${STADIUM_LABELS_V77[settings.stadium].toUpperCase()}»`
    : 'COWBALL STADIUM';
  const wLabel = (typeof curEnv !== 'undefined' && curEnv.weather === 'rain') ? ' · ДОЖДЬ'
    : (typeof curEnv !== 'undefined' && curEnv.weather === 'snow') ? ' · СНЕГ'
    : (typeof curEnv !== 'undefined' && curEnv.weather === 'fog') ? ' · ТУМАН' : '';
  g.fillStyle = isUcl ? '#a8d5ff' : '#c9ff5c'; g.font = '900 13px Arial'; g.textAlign = 'center';
  g.fillText(`${champName}  ·  ${stadiumTitle}${wLabel}`, W / 2, 24, W - 38);
  const isMenuHub = state === 'menu' && !(typeof cbShowcase3DV87 !== 'undefined' && cbShowcase3DV87 && cbShowcase3DV87.mode === 'matchload');
  if (isMenuHub) {
    const myClub = (typeof teamById === 'function' ? teamById(settings.myTeam) : null) || sideTeam[0];
    const colA = '#' + myClub.c1.toString(16).padStart(6, '0');
    const colB = '#' + (myClub.c2 || 0xb8ff3d).toString(16).padStart(6, '0');
    g.fillStyle = colA; g.fillRect(18, 47, 11, 51);
    g.fillStyle = colB; g.fillRect(W - 29, 47, 11, 51);
    g.fillStyle = 'rgba(0,0,0,0.46)'; g.fillRect(W / 2 - 165, 42, 330, 62);
    g.strokeStyle = isUcl ? 'rgba(114,186,255,0.42)' : 'rgba(184,255,61,0.42)'; g.lineWidth = 2; g.strokeRect(W / 2 - 165, 42, 330, 62);
    g.textAlign = 'center';
    g.fillStyle = '#ffffff'; g.font = '900 36px Arial'; g.fillText('COWBALL 27', W / 2, 80);
    g.fillStyle = isUcl ? '#72baff' : '#b8ff3d'; g.font = '800 14px Arial';
    g.fillText(`MATCHDAY 3D HUB  ·  ${myClub.nation ? myClub.flag + ' ' : ''}${myClub.name.toUpperCase()}`, W / 2, 99, 310);
    g.fillStyle = 'rgba(226,238,255,0.92)'; g.font = '700 12px Arial';
    g.fillText(`ВЫБЕРИ РЕЖИМ МАТЧА, ТУРНИР ИЛИ НАСТРОЙ СОСТАВ  ·  ${stadiumTitle}${wLabel}`, W / 2, 138, W - 48);
  } else {
    const a = sideTeam[0], b = sideTeam[1], shown = t => t.nation ? `${t.flag} ${t.code} · ${t.name.toUpperCase()}` : `${t.code} · ${t.name.toUpperCase()}`;
    const colA = '#' + a.c1.toString(16).padStart(6, '0'), colB = '#' + b.c1.toString(16).padStart(6, '0');
    g.fillStyle = colA; g.fillRect(18, 47, 10, 48);
    g.fillStyle = colB; g.fillRect(W - 28, 47, 10, 48);
    g.font = '900 21px Arial'; g.textAlign = 'left'; g.fillStyle = '#f8fafc'; g.fillText(shown(a), 37, 77, 245);
    g.textAlign = 'right'; g.fillStyle = '#f8fafc'; g.fillText(shown(b), W - 37, 77, 245);
    g.fillStyle = 'rgba(0,0,0,0.44)'; g.fillRect(W / 2 - 85, 43, 170, 59);
    g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 1; g.strokeRect(W / 2 - 85, 43, 170, 59);
    g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = '900 49px Arial'; g.fillText(`${score[0]} : ${score[1]}`, W / 2, 89);
    const sec = Math.max(0, Math.ceil(timeLeft)), time = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
    const halfLabel = (typeof matchCfg !== 'undefined' && matchCfg._effTimeSec && timeLeft < matchCfg._effTimeSec * 0.5) ? '2-Й ТАЙМ' : '1-Й ТАЙМ';
    g.fillStyle = isUcl ? '#72baff' : '#b8ff3d'; g.font = '800 16px Arial'; g.fillText(`${time} · ${halfLabel}`, W / 2, 119);
    const st = typeof stats !== 'undefined' && stats ? stats : null;
    const pTot = st && st.poss ? Math.max(1, st.poss[0] + st.poss[1]) : 1;
    const pPct = st && st.poss ? Math.round((st.poss[0] / pTot) * 100) : 50;
    const xgA = st && st.xg ? st.xg[0].toFixed(2) : '0.00', xgB = st && st.xg ? st.xg[1].toFixed(2) : '0.00';
    const ticker = lastGoalInfoV71
      ? `⚽ ${lastGoalInfoV71}  ·  ВЛАДЕНИЕ ${pPct}%/${100 - pPct}%  ·  xG ${xgA}:${xgB}`
      : `ВЛАДЕНИЕ ${pPct}% : ${100 - pPct}%  ·  xG ${xgA} : ${xgB}  ·  CHAMPIONSHIP BROADCAST`;
    g.fillStyle = 'rgba(226,238,255,0.92)'; g.font = '700 11px Arial'; g.fillText(ticker, W / 2, 143, W - 40);
  }
  boardTexture.needsUpdate = true;
}
_loadBannerImgV78('jumbotron', 'banner-jumbotron', drawStadiumScoreboard);

// --- прожекторы и деревья (деревья объединены в 2 InstancedMesh с текстурами коры и хвои) ---
const poleM = MPBR(0x2a3042, { roughness: 0.38, metalness: 0.56, envMapIntensity: 0.85 });
cbLoadTex('roof-metal.png', { rx: 1, ry: 6, aniso: 4 }, tx => { poleM.map = tx; poleM.needsUpdate = true; });
const _poleShaftGeoV83 = new THREE.CylinderGeometry(0.24, 0.42, 16, 10);
const _polePlinthGeoV83 = new THREE.BoxGeometry(1.25, 0.55, 1.25);
const _headHousingGeoV83 = mergeGeos([
  { g: new THREE.BoxGeometry(4.5, 2.45, 0.42), x: 0, y: 0, z: -0.14 },
  { g: new THREE.BoxGeometry(4.56, 0.14, 0.72), x: 0, y: 1.24, z: 0.14 }
]);
const _headDetailGeoV83 = mergeGeos([
  { g: new THREE.BoxGeometry(4.8, 0.12, 0.92), x: 0, y: -1.32, z: -0.35 },
  { g: new THREE.BoxGeometry(0.08, 2.08, 0.18), x: -1.32, y: 0, z: 0.10 },
  { g: new THREE.BoxGeometry(0.08, 2.08, 0.18), x: 0, y: 0, z: 0.10 },
  { g: new THREE.BoxGeometry(0.08, 2.08, 0.18), x: 1.32, y: 0, z: 0.10 },
  { g: new THREE.BoxGeometry(4.16, 0.08, 0.18), x: 0, y: 0, z: 0.10 }
]);
const _lampFaceGeoV83 = new THREE.BoxGeometry(4.1, 2.05, 0.16);
const _volBeamGeoV110 = new THREE.CylinderGeometry(1.85, 7.8, 1.0, 14, 1, true);
_volBeamGeoV110.translate(0, -0.5, 0);
_volBeamGeoV110.rotateX(-Math.PI / 2);
const _volBeamMatV110 = new THREE.ShaderMaterial({
  uniforms: {
    uColor: _stage4SharedV110.beamColor,
    uGoalColor: _stage4SharedV110.goalHaloColor,
    uOpacity: _stage4SharedV110.beamOpacity,
    uTime: _stage4SharedV110.time,
    uGoalBoost: _stage4SharedV110.goalBoost
  },
  vertexShader:
    'varying vec3 vNormalView;\n' +
    'varying vec3 vViewPos;\n' +
    'varying float vAxial;\n' +
    'varying vec3 vLocalP;\n' +
    'void main() {\n' +
    '  vAxial = clamp( position.z, 0.0, 1.0 );\n' +
    '  vLocalP = position;\n' +
    '  vec4 mvPos = modelViewMatrix * vec4( position, 1.0 );\n' +
    '  vViewPos = -mvPos.xyz;\n' +
    '  vNormalView = normalize( normalMatrix * normal );\n' +
    '  gl_Position = projectionMatrix * mvPos;\n' +
    '}',
  fragmentShader:
    'uniform vec3 uColor;\n' +
    'uniform vec3 uGoalColor;\n' +
    'uniform float uOpacity;\n' +
    'uniform float uTime;\n' +
    'uniform float uGoalBoost;\n' +
    'varying vec3 vNormalView;\n' +
    'varying vec3 vViewPos;\n' +
    'varying float vAxial;\n' +
    'varying vec3 vLocalP;\n' +
    'void main() {\n' +
    '  vec3 N = normalize( vNormalView );\n' +
    '  vec3 V = normalize( vViewPos );\n' +
    '  float ndv = abs( dot( N, V ) );\n' +
    '  float radialOuter = pow( clamp( ndv, 0.0, 1.0 ), 1.42 );\n' +
    '  float radialCore = pow( clamp( ndv, 0.0, 1.0 ), 2.6 ) * exp( -vAxial * 1.15 );\n' +
    '  float topFade = smoothstep( 0.0, 0.06, vAxial );\n' +
    '  float tailFade = pow( clamp( 1.0 - vAxial, 0.0, 1.0 ), 1.05 );\n' +
    '  float wisp = 0.82 + 0.18 * sin( vLocalP.x * 2.1 + uTime * 0.72 ) * cos( vAxial * 8.5 - uTime * 0.58 );\n' +
    '  float mote = 0.88 + 0.12 * sin( vLocalP.y * 7.2 - uTime * 1.15 + vAxial * 16.0 ) * cos( vLocalP.x * 5.8 + uTime * 0.82 );\n' +
    '  float shaft = ( radialOuter * 0.90 + radialCore * 0.86 ) * topFade * tailFade * wisp * mote;\n' +
    '  float alpha = uOpacity * ( 1.0 + uGoalBoost * 0.65 ) * shaft;\n' +
    '  if ( alpha < 0.002 ) discard;\n' +
    '  vec3 col = mix( uColor, uGoalColor, clamp( uGoalBoost * 0.42, 0.0, 0.48 ) );\n' +
    '  gl_FragColor = vec4( col, alpha );\n' +
    '}',
  transparent: true,
  depthWrite: false,
  side: THREE.FrontSide,
  blending: THREE.AdditiveBlending,
  fog: false
});
const _horizonVeilGeoV110 = new THREE.CylinderGeometry(96, 96, 26, 40, 1, true);
const _horizonVeilMatV110 = new THREE.ShaderMaterial({
  uniforms: {
    uColor: _stage4SharedV110.horizonColor,
    uOpacity: _stage4SharedV110.horizonOpacity,
    uTime: _stage4SharedV110.time
  },
  vertexShader:
    'varying vec2 vUv;\n' +
    'void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
  fragmentShader:
    'uniform vec3 uColor;\n' +
    'uniform float uOpacity;\n' +
    'uniform float uTime;\n' +
    'varying vec2 vUv;\n' +
    'void main() {\n' +
    '  float band = smoothstep( 0.0, 0.22, vUv.y ) * pow( clamp( 1.0 - vUv.y, 0.0, 1.0 ), 1.65 );\n' +
    '  float drift = 0.86 + 0.14 * sin( vUv.x * 18.84955 + uTime * 0.18 ) * cos( vUv.x * 12.566 - uTime * 0.11 );\n' +
    '  float a = uOpacity * band * drift;\n' +
    '  if ( a < 0.002 ) discard;\n' +
    '  gl_FragColor = vec4( uColor, a );\n' +
    '}',
  transparent: true,
  depthWrite: false,
  side: THREE.BackSide,
  blending: THREE.NormalBlending,
  fog: false
});
{
  const horizonMeshV110 = new THREE.Mesh(_horizonVeilGeoV110, _horizonVeilMatV110);
  horizonMeshV110.position.set(0, 8.8, 0);
  horizonMeshV110.frustumCulled = false;
  horizonMeshV110.renderOrder = 3;
  _volFogGroupV110.add(horizonMeshV110);
  freezeStatic(horizonMeshV110);
}
const _lampBloomGeoV110 = new THREE.PlaneGeometry(1, 1);
const _lampBloomMatV110 = new THREE.ShaderMaterial({
  uniforms: {
    uColor: _stage4SharedV110.lampHaloColor,
    uGoalColor: _stage4SharedV110.goalHaloColor,
    uOpacity: _stage4SharedV110.lampHaloOpacity,
    uScale: _stage4SharedV110.lampHaloScale,
    uGoalBoost: _stage4SharedV110.goalBoost
  },
  vertexShader:
    'uniform float uScale;\n' +
    'varying vec2 vUv;\n' +
    'void main() {\n' +
    '  vUv = uv * 2.0 - 1.0;\n' +
    '  vec4 mvCenter = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );\n' +
    '  float distFade = clamp( length( mvCenter.xyz ) * 0.045, 0.74, 1.40 );\n' +
    '  mvCenter.xy += position.xy * ( uScale * distFade );\n' +
    '  gl_Position = projectionMatrix * mvCenter;\n' +
    '}',
  fragmentShader:
    'uniform vec3 uColor;\n' +
    'uniform vec3 uGoalColor;\n' +
    'uniform float uOpacity;\n' +
    'uniform float uGoalBoost;\n' +
    'varying vec2 vUv;\n' +
    'void main() {\n' +
    '  float r = length( vUv );\n' +
    '  if ( r >= 1.0 ) discard;\n' +
    '  float core = exp( -r * r * 14.0 ) * 0.90;\n' +
    '  float corona = exp( -r * r * 3.4 ) * 0.42 + pow( max( 0.0, 1.0 - r ), 2.6 ) * 0.24;\n' +
    '  float diag = exp( -abs( vUv.x - vUv.y ) * 22.0 ) * exp( -r * 3.5 ) * 0.12 + exp( -abs( vUv.x + vUv.y ) * 22.0 ) * exp( -r * 3.5 ) * 0.12;\n' +
    '  float flare = exp( -abs( vUv.y ) * 16.0 ) * exp( -abs( vUv.x ) * 2.2 ) * 0.38 + exp( -abs( vUv.x ) * 20.0 ) * exp( -abs( vUv.y ) * 4.0 ) * 0.16 + diag;\n' +
    '  float mask = clamp( core + corona + flare, 0.0, 1.0 ) * smoothstep( 1.0, 0.62, r );\n' +
    '  float a = mask * uOpacity;\n' +
    '  if ( a < 0.002 ) discard;\n' +
    '  vec3 col = mix( uColor, uGoalColor, clamp( uGoalBoost * 0.35, 0.0, 0.42 ) );\n' +
    '  gl_FragColor = vec4( col, a );\n' +
    '}',
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  fog: false
});
const _goalHaloMatV110 = new THREE.ShaderMaterial({
  uniforms: {
    uColor: _stage4SharedV110.goalHaloColor,
    uOpacity: _stage4SharedV110.goalHaloOpacity
  },
  vertexShader:
    'varying vec2 vUv;\n' +
    'void main() {\n' +
    '  vUv = uv * 2.0 - 1.0;\n' +
    '  vec4 mvCenter = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );\n' +
    '  mvCenter.xy += position.xy * 7.6;\n' +
    '  gl_Position = projectionMatrix * mvCenter;\n' +
    '}',
  fragmentShader:
    'uniform vec3 uColor;\n' +
    'uniform float uOpacity;\n' +
    'varying vec2 vUv;\n' +
    'void main() {\n' +
    '  float r = length( vUv );\n' +
    '  if ( r >= 1.0 ) discard;\n' +
    '  float glow = ( exp( -r * r * 6.5 ) * 0.65 + exp( -r * r * 2.2 ) * 0.35 ) * smoothstep( 1.0, 0.65, r );\n' +
    '  float a = glow * uOpacity;\n' +
    '  if ( a < 0.002 ) discard;\n' +
    '  gl_FragColor = vec4( uColor, a );\n' +
    '}',
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  fog: false
});
[[-1, 1], [1, 1]].forEach(([sx]) => {
  const gh = new THREE.Mesh(_lampBloomGeoV110, _goalHaloMatV110);
  gh.position.set(sx * (hx + 0.55), 3.1, 0);
  gh.frustumCulled = false;
  gh.renderOrder = 8;
  gh.visible = false;
  _bloomGroupV110.add(gh);
  freezeStatic(gh);
  _stage4SharedV110.goalHalos.push(gh);
});
// Real 3D diagonal sunlit god-rays & optical solar corona/flare (Day & Dusk)
const _sunRayMatV114 = new THREE.ShaderMaterial({
  uniforms: {
    uColor: { value: new THREE.Color(0xffedb0) },
    uOpacity: { value: 0.088 },
    uTime: _stage4SharedV110.time
  },
  vertexShader:
    'varying vec3 vNormalView;\n' +
    'varying vec3 vViewPos;\n' +
    'varying float vAxial;\n' +
    'void main() {\n' +
    '  vAxial = clamp( position.z, 0.0, 1.0 );\n' +
    '  vec4 mvPos = modelViewMatrix * vec4( position, 1.0 );\n' +
    '  vViewPos = -mvPos.xyz;\n' +
    '  vNormalView = normalize( normalMatrix * normal );\n' +
    '  gl_Position = projectionMatrix * mvPos;\n' +
    '}',
  fragmentShader:
    'uniform vec3 uColor;\n' +
    'uniform float uOpacity;\n' +
    'uniform float uTime;\n' +
    'varying vec3 vNormalView;\n' +
    'varying vec3 vViewPos;\n' +
    'varying float vAxial;\n' +
    'void main() {\n' +
    '  float ndv = abs( dot( normalize( vNormalView ), normalize( vViewPos ) ) );\n' +
    '  float radial = pow( clamp( ndv, 0.0, 1.0 ), 2.4 );\n' +
    '  float fade = smoothstep( 0.0, 0.14, vAxial ) * pow( clamp( 1.0 - vAxial, 0.0, 1.0 ), 1.15 );\n' +
    '  float shimmer = 0.86 + 0.14 * sin( vAxial * 6.5 - uTime * 0.42 );\n' +
    '  float a = uOpacity * radial * fade * shimmer;\n' +
    '  if ( a < 0.002 ) discard;\n' +
    '  gl_FragColor = vec4( uColor, a );\n' +
    '}',
  transparent: true,
  depthWrite: false,
  side: THREE.FrontSide,
  blending: THREE.AdditiveBlending,
  fog: false
});
const _sunRaysGroupV114 = new THREE.Group();
_sunRaysGroupV114.userData.dynamicV57 = true;
[
  { ox: -20, oy: 20, oz:  8, tx: -1, tz: -2, sx: 1.38, sy: 1.38, len: 46 },
  { ox: -10, oy: 22, oz: 10, tx:  9, tz: -4, sx: 1.24, sy: 1.24, len: 46 },
  { ox: -26, oy: 19, oz:  2, tx: -6, tz: -8, sx: 1.15, sy: 1.15, len: 44 },
  { ox:  -3, oy: 22, oz: 12, tx: 14, tz: -1, sx: 1.15, sy: 1.15, len: 46 }
].forEach(r => {
  const ray = new THREE.Mesh(_volBeamGeoV110, _sunRayMatV114);
  ray.position.set(r.ox, r.oy, r.oz);
  ray.lookAt(r.tx, 0, r.tz);
  ray.scale.set(r.sx, r.sy, r.len);
  ray.frustumCulled = false;
  ray.renderOrder = 4;
  _sunRaysGroupV114.add(ray);
});
scene.add(_sunRaysGroupV114);

// Subtle sunlit floating dust/pollen motes drifting gently over the pitch (1 draw call, huge realism boost)
const _dustMotesUniformsV115 = {
  uTime: { value: 0.0 },
  uColor: { value: new THREE.Color(0xfff3c4) },
  uOpacity: { value: 0.42 }
};
const _dustMotesPointsV115 = (() => {
  const n = __cbIsSoftwareGl ? 64 : 110;
  const pos = new Float32Array(n * 3), seed = new Float32Array(n);
  let rs = 88421; const rr = () => { rs = (rs * 1664525 + 1013904223) >>> 0; return rs / 4294967296; };
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (rr() - 0.5) * 44;
    pos[i * 3 + 1] = 0.6 + rr() * 9.5;
    pos[i * 3 + 2] = (rr() - 0.5) * 28;
    seed[i] = rr() * 6.283;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: _dustMotesUniformsV115,
    vertexShader:
      'attribute float aSeed;\n' +
      'uniform float uTime;\n' +
      'varying float vAlpha;\n' +
      'void main() {\n' +
      '  vec3 p = position;\n' +
      '  p.x += sin( uTime * 0.24 + aSeed * 1.7 ) * 1.6;\n' +
      '  p.y += sin( uTime * 0.31 + aSeed * 2.3 ) * 0.45;\n' +
      '  p.z += cos( uTime * 0.19 + aSeed * 1.3 ) * 1.2;\n' +
      '  vAlpha = 0.45 + 0.55 * sin( uTime * 0.9 + aSeed * 3.1 );\n' +
      '  vec4 mv = modelViewMatrix * vec4( p, 1.0 );\n' +
      '  gl_PointSize = clamp( 44.0 / max( 4.0, -mv.z ), 2.0, 5.5 );\n' +
      '  gl_Position = projectionMatrix * mv;\n' +
      '}',
    fragmentShader:
      'uniform vec3 uColor;\n' +
      'uniform float uOpacity;\n' +
      'varying float vAlpha;\n' +
      'void main() {\n' +
      '  vec2 c = gl_PointCoord - 0.5;\n' +
      '  float d = dot( c, c );\n' +
      '  if ( d > 0.25 ) discard;\n' +
      '  float soft = ( 1.0 - d * 4.0 );\n' +
      '  gl_FragColor = vec4( uColor, uOpacity * vAlpha * soft * soft );\n' +
      '}',
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 6;
  pts.userData.dynamicV57 = true;
  scene.add(pts);
  return pts;
})();

const _sunFlareUniformsV114 = {
  uColor: { value: new THREE.Color(0xffebb0) },
  uOpacity: { value: 0.85 },
  baseOpacity: 0.85,
  uTime: { value: 0.0 }
};
const _sunFlareGroupV114 = new THREE.Group();
_sunFlareGroupV114.userData.dynamicV57 = true;
{
  const flareMat = new THREE.ShaderMaterial({
    uniforms: _sunFlareUniformsV114,
    vertexShader:
      'varying vec2 vUv;\n' +
      'void main() {\n' +
      '  vUv = uv * 2.0 - 1.0;\n' +
      '  vec4 mvCenter = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );\n' +
      '  mvCenter.xy += position.xy * 56.0;\n' +
      '  gl_Position = projectionMatrix * mvCenter;\n' +
      '}',
    fragmentShader:
      'uniform vec3 uColor;\n' +
      'uniform float uOpacity;\n' +
      'uniform float uTime;\n' +
      'varying vec2 vUv;\n' +
      'void main() {\n' +
      '  float r = length( vUv );\n' +
      '  if ( r >= 1.0 ) discard;\n' +
      '  float ang = atan( vUv.y, vUv.x );\n' +
      '  float star = pow( abs( cos( ang * 4.0 + uTime * 0.08 ) ), 12.0 ) * exp( -r * 4.8 ) * 0.45;\n' +
      '  float core = exp( -r * r * 36.0 ) * 1.15;\n' +
      '  float halo = exp( -r * r * 4.0 ) * 0.46;\n' +
      '  float streak = exp( -abs( vUv.y ) * 30.0 ) * exp( -abs( vUv.x ) * 2.2 ) * 0.42;\n' +
      '  float ring = exp( -pow( ( r - 0.56 ) * 16.0, 2.0 ) ) * 0.16;\n' +
      '  float m = clamp( core + halo + star + streak + ring, 0.0, 1.0 ) * smoothstep( 1.0, 0.62, r );\n' +
      '  float a = m * uOpacity;\n' +
      '  if ( a < 0.002 ) discard;\n' +
      '  gl_FragColor = vec4( uColor, a );\n' +
      '}',
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false
  });
  const flareMesh = new THREE.Mesh(_lampBloomGeoV110, flareMat);
  flareMesh.frustumCulled = false;
  flareMesh.renderOrder = 6;
  _sunFlareGroupV114.add(flareMesh);
}
_sunFlareGroupV114.position.copy(dirL.position).sub(dirL.target.position).normalize().multiplyScalar(118);
scene.add(_sunFlareGroupV114);

// 10 stadium floodlight banks: 4 corner towers + 4 North roof banks flanking scoreboard + 2 wide South flank banks (framed in sky, zero camera obstruction, safe on land in Coastal)
const _lampBloomGeoSideV110 = new THREE.PlaneGeometry(0.84, 0.84);
const _poleCornerGeoV114 = new THREE.CylinderGeometry(0.24, 0.40, 12.6, 10);
const _poleSideGeoV114 = new THREE.CylinderGeometry(0.18, 0.28, 12.0, 8);
const _poleSidePlinthGeoV114 = new THREE.BoxGeometry(0.95, 0.48, 0.95);
const _floodBanksV114 = [
  // 4 tall corner towers (visible right above corner walls in Pro & TV!)
  { x: -27.5, z: -hz - 8.2,  y: 12.8, tx: 0,   ty: 2.2, tz: 0,  corner: true },
  { x:  27.5, z: -hz - 8.2,  y: 12.8, tx: 0,   ty: 2.2, tz: 0,  corner: true },
  { x: -27.5, z:  hz + 8.2,  y: 12.8, tx: 0,   ty: 2.2, tz: 0,  corner: true },
  { x:  27.5, z:  hz + 8.2,  y: 12.8, tx: 0,   ty: 2.2, tz: 0,  corner: true },
  // 4 North roof sideline banks cleanly flanking the scoreboard (x=0)
  { x: -20.5, z: -hz - 10.6, y: 12.2, tx: -12, ty: 1.5, tz: -1, corner: false },
  { x: -11.2, z: -hz - 10.6, y: 12.2, tx:  -6, ty: 1.5, tz: -1, corner: false },
  { x:  11.2, z: -hz - 10.6, y: 12.2, tx:   6, ty: 1.5, tz: -1, corner: false },
  { x:  20.5, z: -hz - 10.6, y: 12.2, tx:  12, ty: 1.5, tz: -1, corner: false },
  // 2 wide South flank towers (clear of center broadcast TV/Dynamic cameras)
  { x: -21.5, z:  hz + 11.8, y: 12.6, tx: -10, ty: 1.5, tz:  2, corner: false },
  { x:  21.5, z:  hz + 11.8, y: 12.6, tx:  10, ty: 1.5, tz:  2, corner: false }
];
_floodBanksV114.forEach((b, pi) => {
  const { x, y, z, tx, ty, tz, corner } = b;
  const poleMesh = new THREE.Mesh(mergeGeos([
    { g: corner ? _poleCornerGeoV114 : _poleSideGeoV114, x, y: corner ? 6.3 : 6.0, z },
    { g: corner ? _polePlinthGeoV83 : _poleSidePlinthGeoV114, x, y: corner ? 0.275 : 0.24, z }
  ]), poleM);
  scene.add(poleMesh); registerShadowCasterV108(poleMesh); freezeStatic(poleMesh);
  const headGrp = new THREE.Group(); headGrp.position.set(x, y, z); headGrp.lookAt(tx, ty, tz);
  if (!corner) headGrp.scale.set(0.88, 0.82, 0.88);
  headGrp.add(new THREE.Mesh(_headHousingGeoV83, poleM));
  const headDetail = new THREE.Mesh(_headDetailGeoV83, poleM); headDetail.userData.cbLodMax = 1; headGrp.add(headDetail);
  const lamp = new THREE.Mesh(_lampFaceGeoV83, lampM); lamp.position.z = 0.08; headGrp.add(lamp);
  scene.add(headGrp); freezeStatic(headGrp);
  // Volumetric light shaft detached from lamp sector culling so beams stay visible across the whole stadium
  const beamMesh = new THREE.Mesh(_volBeamGeoV110, _volBeamMatV110);
  beamMesh.position.set(x, y, z);
  beamMesh.lookAt(tx, ty, tz);
  beamMesh.translateZ(0.22);
  beamMesh.scale.set(corner ? 1.15 : 0.88, corner ? 1.15 : 0.88, corner ? 30.0 : 22.0);
  beamMesh.frustumCulled = false;
  beamMesh.renderOrder = 5;
  _volFogGroupV110.add(beamMesh);
  freezeStatic(beamMesh);
  // Twin multi-lobe Mie bloom halos aligned along each wide floodlight lamp bank
  headGrp.updateMatrixWorld();
  const hGeo = corner ? _lampBloomGeoV110 : _lampBloomGeoSideV110;
  [-1.12, 1.12].forEach(lx => {
    const wp = new THREE.Vector3(lx, 0, 0.24).applyMatrix4(headGrp.matrixWorld);
    const halo = new THREE.Mesh(hGeo, _lampBloomMatV110);
    halo.position.copy(wp);
    halo.frustumCulled = false;
    halo.renderOrder = 7;
    _bloomGroupV110.add(halo);
    freezeStatic(halo);
  });
  registerStadiumSectorV62(`lamp-${pi}`, headGrp, x - 3, y - 2.4, z - 3, x + 3, y + 2.2, z + 3, 1, true);
  registerStadiumSectorV62(`pole-${pi}`, poleMesh, x - 1, 0, z - 1, x + 1, y, z + 1, 1, true);
});
// Real 3D broadcast floodlight ground pools radiating from all 10 stadium banks across the turf at dusk & night
const _pitchLightPoolsV113 = (() => {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(0xcce8ff) },
      uOpacity: { value: 0.28 }
    },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader:
      'uniform vec3 uColor;\n' +
      'uniform float uOpacity;\n' +
      'varying vec2 vUv;\n' +
      'void main() {\n' +
      '  vec2 p = vUv * 2.0 - 1.0;\n' +
      '  float center = exp( -dot( p * vec2( 1.25, 1.55 ), p * vec2( 1.25, 1.55 ) ) * 2.8 ) * 0.85;\n' +
      '  float side = exp( -dot( p - vec2( -0.52, -0.25 ), p - vec2( -0.52, -0.25 ) ) * 6.2 )\n' +
      '             + exp( -dot( p - vec2(  0.00, -0.25 ), p - vec2(  0.00, -0.25 ) ) * 5.8 )\n' +
      '             + exp( -dot( p - vec2(  0.52, -0.25 ), p - vec2(  0.52, -0.25 ) ) * 6.2 )\n' +
      '             + exp( -dot( p - vec2( -0.52,  0.25 ), p - vec2( -0.52,  0.25 ) ) * 6.2 )\n' +
      '             + exp( -dot( p - vec2(  0.00,  0.25 ), p - vec2(  0.00,  0.25 ) ) * 5.8 )\n' +
      '             + exp( -dot( p - vec2(  0.52,  0.25 ), p - vec2(  0.52,  0.25 ) ) * 6.2 );\n' +
      '  float corners = exp( -dot( p - vec2( -0.78, -0.58 ), p - vec2( -0.78, -0.58 ) ) * 8.2 )\n' +
      '                + exp( -dot( p - vec2(  0.78, -0.58 ), p - vec2(  0.78, -0.58 ) ) * 8.2 )\n' +
      '                + exp( -dot( p - vec2( -0.78,  0.58 ), p - vec2( -0.78,  0.58 ) ) * 8.2 )\n' +
      '                + exp( -dot( p - vec2(  0.78,  0.58 ), p - vec2(  0.78,  0.58 ) ) * 8.2 );\n' +
      '  float vignette = smoothstep( 1.0, 0.52, length( p * vec2( 0.96, 1.04 ) ) );\n' +
      '  float mask = clamp( center + side * 0.24 + corners * 0.30, 0.0, 1.0 ) * vignette;\n' +
      '  gl_FragColor = vec4( uColor, mask * uOpacity );\n' +
      '}',
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(fieldW * 1.12, fieldD * 1.14), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.0055;
  mesh.renderOrder = 1;
  mesh.visible = false;
  mesh.userData.dynamicV57 = true;
  scene.add(mesh);
  return mesh;
})();
const _treeMeshesV62 = [];
{
  const trunkMat = MPBR(0x8d6f55, { roughness: 0.92 }), crownMat = MPBR(0x215835, { roughness: 0.86 });
  cbLoadTex('wood-bark.png', { rx: 2, ry: 2 }, tx => { trunkMat.map = tx; trunkMat.needsUpdate = true; });
  cbLoadTex('tree-foliage.png', { rx: 2, ry: 2 }, tx => { crownMat.map = tx; crownMat.needsUpdate = true; });
  const trIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28, 0.42, 2.2, 8), trunkMat, 16);
  const crIM = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 9), crownMat, 16);
  const crIM2 = new THREE.InstancedMesh(new THREE.ConeGeometry(0.76, 0.85, 9), crownMat, 16);
  const tObj = new THREE.Object3D(), tCol = new THREE.Color();
  for (let i = 0; i < 16; i++) {
    const x = -46 + i * 6 + _fxRandV72() * 3, z = -hz - 24 - _fxRandV72() * 12;
    const rad = 2 + _fxRandV72(), ht = 5 + _fxRandV72() * 2, rAng = _fxRandV72() * 6.28;
    tObj.position.set(x, 1.1, z); tObj.rotation.set(0, 0, 0); tObj.scale.set(1, 1, 1); tObj.updateMatrix();
    trIM.setMatrixAt(i, tObj.matrix);
    tObj.position.set(x, 4.0, z); tObj.rotation.set(0, rAng, 0); tObj.scale.set(rad, ht, rad); tObj.updateMatrix();
    crIM.setMatrixAt(i, tObj.matrix);
    tObj.position.set(x, 4.0 + ht * 0.42, z); tObj.rotation.set(0, rAng + 0.5, 0); tObj.scale.set(rad * 0.86, ht * 0.78, rad * 0.86); tObj.updateMatrix();
    crIM2.setMatrixAt(i, tObj.matrix);
    tCol.setHex(0xffffff).offsetHSL((_fxRandV72() - 0.5) * 0.04, 0, (_fxRandV72() - 0.5) * 0.14);
    crIM.setColorAt(i, tCol); crIM2.setColorAt(i, tCol);
  }
  trIM.instanceMatrix.needsUpdate = true; crIM.instanceMatrix.needsUpdate = true; crIM2.instanceMatrix.needsUpdate = true;
  if (crIM.instanceColor) crIM.instanceColor.needsUpdate = true;
  if (crIM2.instanceColor) crIM2.instanceColor.needsUpdate = true;
  trIM.frustumCulled = crIM.frustumCulled = crIM2.frustumCulled = false;
  scene.add(trIM); scene.add(crIM); scene.add(crIM2); freezeStatic(trIM); freezeStatic(crIM); freezeStatic(crIM2);
  _treeMeshesV62.push(trIM, crIM, crIM2);
  registerStadiumSectorV62('trees-tr', trIM, -50, 0, -hz - 40, 52, 12, -hz - 20, 2, true);
  registerStadiumSectorV62('trees-c1', crIM, -50, 0, -hz - 40, 52, 12, -hz - 20, 2, true);
  registerStadiumSectorV62('trees-c2', crIM2, -50, 0, -hz - 40, 52, 12, -hz - 20, 2, true);
}


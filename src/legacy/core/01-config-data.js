function boot() {
'use strict';
const APP_VERSION = '1.9.2';
// ===== Об авторе (ссылки добавить сюда: { label:'TikTok', url:'https://...' }) =====
const AUTHOR = { name: 'собачка Тонио В2', handle: 'Тонио_В2', links: [] };

// ================== Утилиты ==================
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
let _fbSimStateV72 = 0x434f5742 >>> 0, _fbFxStateV72 = 0x9e3779b9 >>> 0;
const _stepM32V72 = st => { st = (st + 0x6D2B79F5) >>> 0; let t = st; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return [st, ((t ^ (t >>> 14)) >>> 0) / 4294967296]; };
const _simNext = () => {
  const r = window.CowballModules && window.CowballModules.rng;
  if (r && typeof r.next === 'function') return r.next();
  const res = _stepM32V72(_fbSimStateV72); _fbSimStateV72 = res[0]; return res[1];
};
const _fxRandV72 = () => {
  const r = window.CowballModules && window.CowballModules.rng;
  if (r && typeof r.fxNext === 'function') return r.fxNext();
  const res = _stepM32V72(_fbFxStateV72); _fbFxStateV72 = res[0]; return res[1];
};
const rnd = (a, b) => a + _simNext() * (b - a);
const pick = a => a[Math.floor(_simNext() * a.length)];
const norm = (x, y) => { const m = Math.sqrt(x * x + y * y) || 1; return [x / m, y / m]; };
const _normTmp0V74 = [0, 0], _normTmp1V74 = [0, 0], _wallDirTmpV74 = [0, 0], _dribDirTmpV74 = [0, 0], _freeSpotTmpV74 = [0, 0];
const normOut = (x, y, out) => { const m = Math.sqrt(x * x + y * y) || 1; out[0] = x / m; out[1] = y / m; return out; };
let rngStateV50 = 0x434f5742 >>> 0;
const rngV50 = () => {
  const r = window.CowballModules && window.CowballModules.rng && window.CowballModules.rng.sim;
  if (r && typeof r.next === 'function') return r.next();
  const res = _stepM32V72(rngStateV50); rngStateV50 = res[0]; return res[1];
};
const seedRngV50 = n => {
  const seed = (Number(n) >>> 0) || 1;
  rngStateV50 = seed; _fbSimStateV72 = seed;
  const r = window.CowballModules && window.CowballModules.rng;
  if (r && typeof r.reseed === 'function') r.reseed(seed);
};
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rngV50() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hex = n => '#' + n.toString(16).padStart(6, '0');
const IS_TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
const __cbIsSoftwareGl = (() => {
  if (typeof window.__cbIsSoftwareGl === 'boolean') return window.__cbIsSoftwareGl;
  let soft = false;
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl');
    if (gl) {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const r = String((dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '') || gl.getParameter(gl.RENDERER) || '');
      soft = /SwiftShader|llvmpipe|softpipe|Software|Basic Render|Mesa OffScreen/i.test(r);
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
    }
  } catch (_) {}
  window.__cbIsSoftwareGl = soft;
  try { document.documentElement.classList.toggle('cb-swgl', !!soft); } catch (_) {}
  return soft;
})();
const CowballDialog = (() => {
  let activeResolve = null;
  const tr = t => (typeof utxT === 'function' ? utxT(t) : t);
  function closeWith(val) {
    const ov = document.getElementById('cbDialogOverlay');
    if (ov) ov.classList.add('hide');
    const resolve = activeResolve; activeResolve = null;
    if (resolve) resolve(val);
  }
  function ensureOverlay() {
    let ov = document.getElementById('cbDialogOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'cbDialogOverlay';
      ov.className = 'hide';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      document.body.appendChild(ov);
    }
    return ov;
  }
  function show(mode, msg, defVal) {
    if (activeResolve) closeWith(mode === 'confirm' ? false : mode === 'prompt' ? null : undefined);
    return new Promise(resolve => {
      activeResolve = resolve;
      const ov = ensureOverlay();
      ov.innerHTML = '';
      const box = document.createElement('div'); box.className = 'cbDialogBox';
      const p = document.createElement('p'); p.className = 'cbDialogMsg'; p.textContent = String(msg || '');
      box.appendChild(p);
      let inputEl = null;
      if (mode === 'prompt') {
        inputEl = document.createElement('input');
        inputEl.className = 'cbDialogInput';
        inputEl.type = 'text';
        inputEl.value = defVal == null ? '' : String(defVal);
        box.appendChild(inputEl);
      }
      const btns = document.createElement('div'); btns.className = 'cbDialogBtns';
      if (mode !== 'alert') {
        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button'; cancelBtn.className = 'mi';
        cancelBtn.textContent = tr('Отмена');
        cancelBtn.onclick = () => closeWith(mode === 'confirm' ? false : null);
        btns.appendChild(cancelBtn);
      }
      const okBtn = document.createElement('button');
      okBtn.type = 'button'; okBtn.className = 'mi pri';
      okBtn.textContent = mode === 'alert' ? tr('Понятно') : tr('Продолжить');
      okBtn.onclick = () => closeWith(mode === 'confirm' ? true : mode === 'prompt' ? (inputEl ? inputEl.value : '') : undefined);
      btns.appendChild(okBtn);
      box.appendChild(btns);
      ov.appendChild(box);
      ov.classList.remove('hide');
      ov.onclick = e => { if (e.target === ov) closeWith(mode === 'confirm' ? false : mode === 'prompt' ? null : undefined); };
      if (inputEl) {
        inputEl.focus(); inputEl.select();
        inputEl.onkeydown = e => {
          if (e.key === 'Enter') { e.preventDefault(); okBtn.click(); }
          else if (e.key === 'Escape') { e.preventDefault(); closeWith(null); }
        };
      } else {
        okBtn.focus();
      }
    });
  }
  const api = {
    alert: msg => show('alert', msg),
    confirm: msg => show('confirm', msg),
    prompt: (msg, defVal) => show('prompt', msg, defVal),
    isOpen: () => { const ov = document.getElementById('cbDialogOverlay'); return !!(ov && !ov.classList.contains('hide')); },
    cancel: () => closeWith(false)
  };
  window.CowballDialog = api;
  return api;
})();
const cbAlert = msg => CowballDialog.alert(msg);
const cbConfirm = msg => CowballDialog.confirm(msg);
window.cbAlert = cbAlert;
window.cbConfirm = cbConfirm;

// ================== Константы поля ==================
let fieldVisualScale = 1;
let state = 'menu';
let W = 800, H = 450, FX = 20, FY = 10, FW = 760, FH = 430, GH = 150;
const CR = 17, BR = 6, S = 0.05;
const wx = x => (x - W / 2) * S, wz = y => (y - H / 2) * S;

// ================== Настройки ==================
const DEF = {
  time: 90, diff: 1, size: 5, power: true, autoSwitch: true, assist: true, comment: true, replay: true,
  crossEnabled: true, crossAutoTarget: true, crossLead: true, crossHigh: true, crossLow: true,
  crossCurve: true, crossAvoidBlocks: true, crossRun: true, crossPower: true, crossHint: true,
  musicEnabled: true, musicMenu: 'pasture', musicTour: 'cup', musicMatch: 'anthem',
  cam: 0, stadium: 'classic', tod: 'auto', weather: 'auto',
  gfx: 'high', gfxNormalMap: true, gfxRoughnessMap: true, gfxShadows: true, gfxAo: true, gfxSss: true, gfxVolumetricFog: true, gfxEmissiveBloom: true, gfxPlanarReflection: true, gfxWaterCaustics: true, crowd: 2, parts: 0, fpsCap: 0, showFps: false,
  inputModeV33: 'auto', keyboardLayoutV33: 'wasd', padBindsV33: { kick:0, pass:2, cross:1, sprint:7, sw:3, pause:9 },
  vMaster: 80, vMusic: 55, vSfx: 85, vCrowd: 60, vBall: 80, vWhistle: 70, vSteps: 34, vGoal: 85, stadiumSound: true, anthemEnabled: true, cartoonSounds: false, realisticCamera: true,
  hand: 'right', btn: 100, opac: 80, vib: true, touchUI: 'auto',
  hat: 0, ballStyle: 0,
  sensitivity: 100, deadZone: 8,
  cameraFov: 50, cameraHeight: 100, cameraDistance: 100, cameraSmooth: 100,
  uiAnim: 'full', rulesEnabled: true,
  joyMode: 'float', mutNoOut: false, mutGoldenGoal: false, mutLowGrav: false, mutBigBall: false, mutTurbo: false, mutSuperCurve: false, mutMagnet: false,
  stadiumSeatPal: 'classic', stadiumNetColor: 'white',
  myTeam: 'bur', wins: 0, played: 0, goals: 0, tutDone: false, trophies: [], trophyCabinet: [], career: null, comp: null, utData: null,
  customClubs: [], challengeStars: {}, savedReplays: [],
  dailyStats: { played: 0, bestPoints: 0, lastDate: '' },
  arcadeBest: { gkSurvival: 0, footTennisWins: 0 },
  netNick: '',
  accessProfile: 'standard', coatVariety: true, activeFormTemplate: 0, useCustomForm: false, localRecords: [], controlsLayoutV46: null, btnSizesV80: { bKick: 100, bPass: 100, bSprint: 100, bSwitch: 100, bCross: 100, bGkRush: 100 }, lang: 'ru',
  minimapV21: true, oneButtonV21: false, localTouchV21: false, commentaryVoiceV21: false, achievementsV21: [],
  playerProfileV21: { coat:'#d8dce2', customCoat:false, scarf:'#b8ff3d', scarfOn:true, horns:false, number:10, surname:'TONIO', celebration:0 },
  kitTemplates: [
    { name: 'Синяя классика', c1: '#3a86ff', c2: '#ffffff', pat: 0 },
    { name: 'Оранжевый шторм', c1: '#ff7a1a', c2: '#ffffff', pat: 2 },
    { name: 'Неоновое пастбище', c1: '#b8ff3d', c2: '#15211b', pat: 4 }
  ]
};
function triggerHaptic(pat) { if (settings.vib && navigator.vibrate) try { navigator.vibrate(pat); } catch (_) {} }
function freezeStatic(root) { if (!root || !root.traverse) return; root.traverse(o => { if (!o.userData?.dynamicV57) { o.updateMatrix(); o.matrixAutoUpdate = false; } }); }
// v62: Flatbush + Frustum culling, occlusion, LOD, spatial-hash & predictive ballistics state
const _frustumV62 = new THREE.Frustum(), _projScreenMatV62 = new THREE.Matrix4(), _camDirV62 = new THREE.Vector3();
const _stadiumSectorsV62 = [], _sectorBoxesV62 = [];
let _sectorVisV62 = new Uint8Array(0), _sectorLodV62 = new Uint8Array(0);
let _culledSectorsCountV62 = 0, _autoLodTierV62 = 0, _ballPredV62 = null;
const _cowGridEntsV62 = [], _nearbyQueryBufV62 = [];
const _perfTelCapV62 = 72, _perfTelemetryRingV62 = Array.from({ length: _perfTelCapV62 }, () => ({ fps: 0, ms: 0 }));
let _perfTelHeadV62 = 0, _perfTelCountV62 = 0, _perfTelemetrySinkV62 = null;
function registerStadiumSectorV62(id, mesh, minX, minY, minZ, maxX, maxY, maxZ, lodTier, canOcclude, nx, nz) {
  if (!mesh) return;
  let lodDetails = null;
  if (mesh.traverse) {
    mesh.traverse(ch => {
      if (ch.isMesh && !ch.isInstancedMesh && ch.geometry) {
        if (!ch.geometry.boundingBox) ch.geometry.computeBoundingBox();
        if (!ch.geometry.boundingSphere) ch.geometry.computeBoundingSphere();
        ch.frustumCulled = true;
      }
      if (ch.userData && ch.userData.cbLodMax !== undefined) {
        if (!lodDetails) lodDetails = [];
        lodDetails.push(ch);
      }
    });
  }
  _stadiumSectorsV62.push({ id, mesh, minX, minY, minZ, maxX, maxY, maxZ, lodTier: lodTier || 0, canOcclude: canOcclude !== false, nx: nx || 0, nz: nz || 0, lodDetails, _lastLodV74: -1 });
}
function syncStadiumSectorIndexV62() {
  const eng = window.CowballEngine;
  if (!eng || typeof eng.setStadiumSectors !== 'function') return;
  const n = _stadiumSectorsV62.length;
  _sectorBoxesV62.length = 0;
  const items = new Array(n);
  for (let i = 0; i < n; i++) {
    const s = _stadiumSectorsV62[i];
    _sectorBoxesV62.push(new THREE.Box3(new THREE.Vector3(s.minX, s.minY, s.minZ), new THREE.Vector3(s.maxX, s.maxY, s.maxZ)));
    items[i] = { id: i, minX: s.minX, minY: s.minY, minZ: s.minZ, maxX: s.maxX, maxY: s.maxY, maxZ: s.maxZ, nx: s.nx || 0, nz: s.nz || 0 };
  }
  if (_sectorVisV62.length < n) { _sectorVisV62 = new Uint8Array(n); _sectorLodV62 = new Uint8Array(n); }
  eng.setStadiumSectors(items);
}
const effBR = () => BR * (settings.mutBigBall ? 1.45 : 1);
let cowballRecoveredV31 = false;
const settings = Object.assign({}, DEF);
try {
  const raw = localStorage.getItem('cowball');
  if (raw) {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('invalid save shape');
    Object.assign(settings, parsed);
  }
} catch (e) {
  // If the main save was damaged, try the last known-good copy before falling back to defaults.
  for (const key of ['cowball_backup_v31', 'cowball_preimport_v31']) {
    try {
      const rawBackup = localStorage.getItem(key);
      if (!rawBackup) continue;
      const parsedBackup = JSON.parse(rawBackup);
      if (!parsedBackup || typeof parsedBackup !== 'object' || Array.isArray(parsedBackup)) continue;
      Object.assign(settings, parsedBackup);
      try { localStorage.setItem('cowball', JSON.stringify(parsedBackup)); } catch (_) { window.__cbLog && window.__cbLog(_); }
      cowballRecoveredV31 = true;
      break;
    } catch (_) { window.__cbLog && window.__cbLog(_); }
  }
}
window.__cowballRecoveredV31 = cowballRecoveredV31;
// Санитизация: повреждённое или устаревшее сохранение не должно ломать игру.
const _clampSetting = (k, lo, hi) => { const v = Number(settings[k]); settings[k] = Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : DEF[k]; };
if (![3, 5, 11].includes(Number(settings.size))) settings.size = DEF.size;
if (!['ru','en','fr','es','tr','az'].includes(settings.lang)) settings.lang = 'ru';
if (![30,45,60,90,120,0].includes(Number(settings.fpsCap))) settings.fpsCap = DEF.fpsCap;
const _SETTING_BOUNDS = [
  ['btn', 65, 145], ['opac', 30, 100], ['vMaster', 0, 100], ['vMusic', 0, 100],
  ['vSfx', 0, 100], ['vCrowd', 0, 100], ['cameraFov', 40, 75], ['cameraHeight', 70, 150],
  ['cameraDistance', 70, 150], ['cameraSmooth', 50, 150], ['sensitivity', 50, 150], ['deadZone', 0, 40]
];
for (let i = 0; i < _SETTING_BOUNDS.length; i++) _clampSetting(_SETTING_BOUNDS[i][0], _SETTING_BOUNDS[i][1], _SETTING_BOUNDS[i][2]);
['rulesEnabled','minimapV21','oneButtonV21','localTouchV21','commentaryVoiceV21','mutNoOut','mutGoldenGoal','mutLowGrav','mutBigBall','mutTurbo','mutSuperCurve','mutMagnet'].forEach(k => { if (typeof settings[k] !== 'boolean') settings[k] = DEF[k]; });
if (!['float','fixed'].includes(settings.joyMode)) settings.joyMode = DEF.joyMode;
if (!['classic','blue','gold','crimson','emerald','neon'].includes(settings.stadiumSeatPal)) settings.stadiumSeatPal = DEF.stadiumSeatPal;
if (!['white','gold','neon','cyan','red'].includes(settings.stadiumNetColor)) settings.stadiumNetColor = DEF.stadiumNetColor;
if(!Array.isArray(settings.achievementsV21)) settings.achievementsV21=[];
if (!Array.isArray(settings.customClubs)) settings.customClubs = [];
if (!settings.challengeStars || typeof settings.challengeStars !== 'object') settings.challengeStars = {};
if (!Array.isArray(settings.savedReplays)) settings.savedReplays = [];
if (!settings.dailyStats || typeof settings.dailyStats !== 'object') settings.dailyStats = { played: 0, bestPoints: 0, lastDate: '' };
if (!settings.arcadeBest || typeof settings.arcadeBest !== 'object') settings.arcadeBest = { gkSurvival: 0, footTennisWins: 0 };
if (typeof settings.netNick !== 'string') settings.netNick = '';
if (window.CowballModules && window.CowballModules.settings && typeof window.CowballModules.settings.sanitizeSettings === 'function') {
  window.CowballModules.settings.sanitizeSettings(settings, DEF);
}
settings.playerProfileV21=Object.assign({},DEF.playerProfileV21,settings.playerProfileV21&&typeof settings.playerProfileV21==='object'?settings.playerProfileV21:{});
if(String(settings.playerProfileV21.coat||'').toLowerCase()===String(DEF.playerProfileV21.coat||'').toLowerCase())settings.playerProfileV21.customCoat=false;
settings.playerProfileV21.customCoat=!!settings.playerProfileV21.customCoat;
if(!/^#[0-9a-f]{6}$/i.test(settings.playerProfileV21.coat))settings.playerProfileV21.coat=DEF.playerProfileV21.coat;
if(!/^#[0-9a-f]{6}$/i.test(settings.playerProfileV21.scarf))settings.playerProfileV21.scarf=DEF.playerProfileV21.scarf;
settings.playerProfileV21.number=clamp(+settings.playerProfileV21.number||10,1,99);settings.playerProfileV21.surname=String(settings.playerProfileV21.surname||'TONIO').slice(0,12);settings.playerProfileV21.celebration=clamp(+settings.playerProfileV21.celebration||0,0,7);
if (!['full','reduced','off'].includes(settings.uiAnim)) settings.uiAnim = DEF.uiAnim;
if (![0,1,2].includes(Number(settings.diff))) settings.diff = DEF.diff;
if (![0,1,2,3,4].includes(Number(settings.cam))) settings.cam = DEF.cam;
if (!['classic','arena','dome','coastal','neon','royal','desert','winter'].includes(settings.stadium)) settings.stadium = DEF.stadium;
if (!['auto','day','dusk','night'].includes(settings.tod)) settings.tod = DEF.tod;
if (!['auto','dynamic','clear','rain','snow','fog'].includes(settings.weather)) settings.weather = DEF.weather;
if (!['right','left'].includes(settings.hand)) settings.hand = DEF.hand;
if (!['auto','pc','touch','gamepad'].includes(settings.inputModeV33)) settings.inputModeV33 = DEF.inputModeV33;
if (!['wasd','arrows'].includes(settings.keyboardLayoutV33)) settings.keyboardLayoutV33 = DEF.keyboardLayoutV33;
settings.padBindsV33 = Object.assign({}, DEF.padBindsV33, settings.padBindsV33 && typeof settings.padBindsV33 === 'object' && !Array.isArray(settings.padBindsV33) ? settings.padBindsV33 : {});
['kick','pass','cross','sprint','sw','pause'].forEach(k => { const n = Number(settings.padBindsV33[k]); settings.padBindsV33[k] = Number.isFinite(n) ? clamp(Math.round(n),0,15) : DEF.padBindsV33[k]; });
if (!['auto','on','off'].includes(settings.touchUI)) settings.touchUI = DEF.touchUI;
if (!['standard','large','contrast','colorblind','reduced'].includes(settings.accessProfile)) settings.accessProfile = DEF.accessProfile;
if (typeof settings.coatVariety !== 'boolean') settings.coatVariety = true;
if (typeof settings.useCustomForm !== 'boolean') settings.useCustomForm = false;
if (!Array.isArray(settings.localRecords)) settings.localRecords = [];
if (!Array.isArray(settings.trophyCabinet)) settings.trophyCabinet = [];
settings.trophyCabinet = settings.trophyCabinet.filter(t => t && typeof t === 'object').slice(0, 100);
if (settings.career && typeof settings.career !== 'object') settings.career = null;
const _defaultKits = DEF.kitTemplates;
if (!Array.isArray(settings.kitTemplates) || !settings.kitTemplates.length) settings.kitTemplates = _defaultKits.map(x => Object.assign({}, x));
settings.kitTemplates = settings.kitTemplates.slice(0, 8).map((x, i) => ({
  name: String((x && x.name) || ('Комплект ' + (i + 1))).slice(0, 24),
  c1: /^#[0-9a-f]{6}$/i.test((x && x.c1) || '') ? x.c1 : _defaultKits[i % _defaultKits.length].c1,
  c2: /^#[0-9a-f]{6}$/i.test((x && x.c2) || '') ? x.c2 : '#ffffff',
  pat: clamp(Number(x && x.pat) || 0, 0, 4)
}));
settings.activeFormTemplate = clamp(Number(settings.activeFormTemplate) || 0, 0, settings.kitTemplates.length - 1);
settings.localRecords = settings.localRecords.filter(r => r && typeof r === 'object').slice(0, 100);
let saveT = 0;
const SAVE_SAFETY_KEYS_V50 = ['cowball_backup_v31', 'cowball_preimport_v31', 'cowball_pre_restore_v31'];
const __cbStorageWritable = (() => {
  try {
    const k = '__cb_probe_v81';
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    return true;
  } catch (_) {
    return false;
  }
})();
let saveWarnAtV50 = 0;
function warnSaveFailedV50(err) {
  window.__cowballSaveFailed = true; if (window.__cbLog) window.__cbLog(err);
  if (Date.now() - saveWarnAtV50 < 60000) return; saveWarnAtV50 = Date.now();
  let el = document.getElementById('cbSaveWarn');
  if (!el) {
    el = document.createElement('div'); el.id = 'cbSaveWarn'; el.setAttribute('role', 'alert');
    el.style.cssText = 'position:fixed;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);z-index:99999;max-width:min(92vw,520px);padding:12px 16px;border-radius:12px;background:#7a1020;color:#fff;font:600 14px/1.4 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.5);text-align:center';
    document.body.appendChild(el);
  }
  el.textContent = 'Не удалось сохранить прогресс: память браузера заполнена или недоступна. Сделай экспорт сохранения в настройках и освободи место.';
  el.style.display = 'block'; clearTimeout(el._t); el._t = setTimeout(() => { el.style.display = 'none'; }, 9000);
}
function _notifySaveHook(payload) {
  try { const h = window.CowballV2Hook; if (h && h.onSave) h.onSave(payload); } catch (_) {}
}
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    const payload = JSON.stringify(settings);
    if (!__cbStorageWritable) { _notifySaveHook(payload); return; }
    let firstErr = null;
    try {
      localStorage.setItem('cowball', payload);
      window.__cowballSaveFailed = false;
      _notifySaveHook(payload);
      return;
    } catch (e) { firstErr = e; }
    // Most likely the quota is full because of the safety copies: drop them and retry once.
    try {
      SAVE_SAFETY_KEYS_V50.forEach(k => localStorage.removeItem(k));
      localStorage.setItem('cowball', payload);
      window.__cowballSaveFailed = false;
      _notifySaveHook(payload);
      return;
    } catch (e2) { window.__cbLog && window.__cbLog(e2); }
    _notifySaveHook(payload);   // v51: IndexedDB mirror still keeps the save when localStorage is full
    warnSaveFailedV50(firstErr);
  }, 150);
}
// Keep the previous valid save before replacing it. If storage is full, normal saving still proceeds.
const saveV31Base = save;
save = function () {
  try {
    const raw = localStorage.getItem('cowball');
    if (raw && raw.length <= 3 * 1024 * 1024) {
      const prior = JSON.parse(raw);
      if (prior && typeof prior === 'object' && !Array.isArray(prior)) localStorage.setItem('cowball_backup_v31', raw);
    }
  } catch (e) { /* Backup is best-effort; it must never block gameplay saves. */ }
  return saveV31Base.apply(this, arguments);
};

const DIFF = [
  { n: 'Лёгкая',  spd: 2.05, aim: 40, pow: 8.4, shoot: 0.26, gk: 0.40 },
  { n: 'Обычная', spd: 2.40, aim: 18, pow: 9.3, shoot: 0.38, gk: 0.56 },
  { n: 'Сложная', spd: 2.78, aim: 6,  pow: 10.2, shoot: 0.52, gk: 0.70 }
];
if (!settings._perfUnlockV85) {
  if (Number(settings.fpsCap) === 60) settings.fpsCap = 0;
  settings._perfUnlockV85 = true;
  save();
}
const MUSIC_LIBRARY = {
  fc27_kickoff: { name:'FC 27: Выход на газон', bpm:122, chords:[[57,60,64,67],[53,57,60,64],[60,64,67,71],[55,59,62,67]], kick:0.46, bassWave:'sawtooth', leadWave:'triangle', padWave:'sawtooth', bass:0.20, lead:0.082, pad:0.036, snare:[4,12], hats:true, arpPat:[0,1,2,3,2,1,3,2], bassPat:[0,3,6,8,10,12,14] },
  fc27_stadium: { name:'FC 27: Неон арены', bpm:128, chords:[[60,64,67,71],[57,60,64,69],[55,59,62,67],[53,57,60,64]], kick:0.50, bassWave:'triangle', leadWave:'sawtooth', padWave:'triangle', bass:0.21, lead:0.076, pad:0.032, snare:[4,12], hats:true, arpPat:[0,2,1,3,0,2,3,1], bassPat:[0,2,4,6,8,10,12,14] },
  fc27_samba:   { name:'FC 27: Карнавал гола', bpm:118, chords:[[62,65,69,72],[59,62,65,69],[57,60,64,67],[55,59,62,67]], kick:0.44, bassWave:'triangle', leadWave:'triangle', padWave:'sine', bass:0.19, lead:0.084, pad:0.034, snare:[3,6,12,14], hats:true, arpPat:[0,1,3,2,1,2,3,0], bassPat:[0,3,8,11,14] },
  fc27_golden:  { name:'FC 27: Золотой кубок', bpm:108, chords:[[60,64,67,72],[55,59,62,67],[57,60,64,69],[53,57,60,65]], kick:0.42, bassWave:'sawtooth', leadWave:'sine', padWave:'triangle', bass:0.18, lead:0.085, pad:0.044, snare:[4,12], hats:true, arpPat:[0,2,3,1,2,3,0,2], bassPat:[0,4,8,12,14] },
  pasture: { name:'Пастбище на рассвете', bpm:88, chords:[[60,64,67],[57,60,64],[53,57,60],[55,59,62]], kick:0.18, bassWave:'sine', leadWave:'triangle', padWave:'sine', bass:0.16, lead:0.06, pad:0.034, snare:[8], hats:false, arpPat:[0,1,2,1,0,2,1,2] },
  moo: { name:'Му-зыкальный грув', bpm:102, chords:[[62,65,69],[57,62,65],[59,62,67],[55,59,62]], kick:0.26, bassWave:'triangle', leadWave:'sine', padWave:'triangle', bass:0.20, lead:0.072, pad:0.028, snare:[4,12], hats:true, arpPat:[0,2,1,2,0,1,2,1] },
  sunset: { name:'Закат над ареной', bpm:94, chords:[[57,60,64],[53,57,60],[60,64,67],[55,59,62]], kick:0.20, bassWave:'sine', leadWave:'triangle', padWave:'triangle', bass:0.17, lead:0.065, pad:0.042, snare:[12], hats:false },
  cup: { name:'Кубковый марш', bpm:104, chords:[[60,64,67],[55,59,62],[57,60,64],[53,57,60]], kick:0.32, bassWave:'sawtooth', leadWave:'triangle', padWave:'sawtooth', bass:0.19, lead:0.074, pad:0.028, snare:[4,12], hats:true },
  road: { name:'Дорога к финалу', bpm:112, chords:[[62,66,69],[57,61,64],[59,62,66],[55,59,62]], kick:0.35, bassWave:'triangle', leadWave:'sawtooth', padWave:'triangle', bass:0.20, lead:0.065, pad:0.024, snare:[4,10,12], hats:true, arpPat:[0,1,2,0,2,1,2,0] },
  grand: { name:'Большой финал', bpm:98, chords:[[60,64,67],[53,57,60],[55,59,62],[57,60,64]], kick:0.30, bassWave:'sawtooth', leadWave:'triangle', padWave:'triangle', bass:0.18, lead:0.075, pad:0.042, snare:[8,12], hats:false },
  anthem: { name:'Гимн матча', bpm:118, chords:[[57,60,64],[53,57,60],[60,64,67],[55,59,62]], kick:0.50, bassWave:'sawtooth', leadWave:'triangle', padWave:'sawtooth', bass:0.20, lead:0.074, pad:0.026, snare:[4,12], hats:true },
  rush: { name:'Рывок к воротам', bpm:132, chords:[[60,64,67],[57,60,64],[55,59,62],[53,57,60]], kick:0.55, bassWave:'square', leadWave:'sawtooth', padWave:'triangle', bass:0.16, lead:0.062, pad:0.015, snare:[4,8,12], hats:true },
  night: { name:'Ночная арена', bpm:108, chords:[[53,57,60],[55,59,62],[57,60,64],[60,64,67]], kick:0.42, bassWave:'triangle', leadWave:'sine', padWave:'triangle', bass:0.17, lead:0.058, pad:0.038, snare:[8], hats:true },
  pulse: { name:'Стадионный пульс', bpm:124, chords:[[57,60,64],[53,57,60],[55,59,62],[52,55,59]], kick:0.46, bassWave:'sawtooth', leadWave:'square', padWave:'triangle', bass:0.18, lead:0.052, pad:0.022, snare:[4,12], hats:true },
  velocity: { name:'На полной скорости', bpm:132, chords:[[60,64,67],[57,60,64],[53,57,60],[55,59,62]], kick:0.48, bassWave:'triangle', leadWave:'sawtooth', padWave:'sawtooth', bass:0.17, lead:0.056, pad:0.016, snare:[4,8,12], hats:true },
  rise: { name:'Путь к финалу', bpm:96, chords:[[53,57,60],[55,59,62],[60,64,67],[57,60,64]], kick:0.24, bassWave:'sine', leadWave:'triangle', padWave:'sine', bass:0.14, lead:0.068, pad:0.065, snare:[12], hats:false },
  spotlight: { name:'Под светом арены', bpm:102, chords:[[60,64,67],[57,60,64],[53,57,60],[55,59,62]], kick:0.26, bassWave:'triangle', leadWave:'sine', padWave:'triangle', bass:0.14, lead:0.052, pad:0.068, snare:[8], hats:true },
  victory: { name:'Большая победа', bpm:116, chords:[[60,64,67],[55,59,62],[57,60,64],[53,57,60]], kick:0.40, bassWave:'sawtooth', leadWave:'triangle', padWave:'triangle', bass:0.18, lead:0.07, pad:0.034, snare:[4,12], hats:true },
  afterglow: { name:'Огни после заката', bpm:88, chords:[[57,60,64],[60,64,67],[53,57,60],[55,59,62]], kick:0.18, bassWave:'sine', leadWave:'triangle', padWave:'sine', bass:0.14, lead:0.054, pad:0.055, snare:[12], hats:false }
};
const MUSIC_OPTIONS = {
  menu:[['fc27_kickoff','FC 27: Выход на газон'],['fc27_stadium','FC 27: Неон арены'],['fc27_samba','FC 27: Карнавал гола'],['fc27_golden','FC 27: Золотой кубок'],['pasture','Пастбище на рассвете'],['moo','Му-зыкальный грув'],['sunset','Закат над ареной'],['pulse','Стадионный пульс'],['spotlight','Под светом арены'],['afterglow','Огни после заката']],
  tour:[['fc27_golden','FC 27: Золотой кубок'],['fc27_stadium','FC 27: Неон арены'],['cup','Кубковый марш'],['road','Дорога к финалу'],['grand','Большой финал'],['velocity','На полной скорости'],['rise','Путь к финалу'],['victory','Большая победа']],
  match:[['fc27_kickoff','FC 27: Выход на газон'],['anthem','Гимн выхода команд'],['rush','Рывок к воротам'],['night','Ночная арена'],['pulse','Стадионный пульс'],['rise','Путь к финалу'],['victory','Большая победа']]
};
// Migrate saved selections and apply FC 27 flagship theme for valid default setup.
{
  let changed = false;
  for (const [key, fallback] of [['musicMenu','fc27_kickoff'],['musicTour','fc27_golden'],['musicMatch','fc27_kickoff']]) {
    if (!MUSIC_LIBRARY[settings[key]]) { settings[key] = fallback; changed = true; }
  }
  if (changed) save();
}
const effCrowd = () => 2;
const effParts = () => 0;

// ================== Команды (выдуманные) ==================
const TEAMS = [
  { id: 'bur', name: 'Бурёнки',          code: 'БУР', kind: 'cow',    feat: 'bell',    c1: 0x3a86ff, c2: 0xffffff, gk: 0xffd23f, spd: 3, pow: 3, def: 3, tag: 'Классика молочного футбола' },
  { id: 'rog', name: 'Рогатые',          code: 'РОГ', kind: 'cow',    feat: 'horns',   c1: 0xff7a1a, c2: 0xffffff, gk: 0x7be37b, spd: 3, pow: 4, def: 2, tag: 'Бодаются и не извиняются' },
  { id: 'zhk', name: 'Жук-iPhone',         code: 'IPH', kind: 'cow', feat: 'phone',   c1: 0xb266ff, c2: 0x19e3ff, gk: 0xffd23f, spd: 4, pow: 2, def: 3, tag: 'Всегда на связи, редко в игре' },
  { id: 'hol', name: 'Хладнокровные',    code: 'ХЛД', kind: 'cow',    feat: 'shades',  c1: 0x29d3b0, c2: 0xffffff, gk: 0xff7ac8, spd: 2, pow: 3, def: 5, tag: 'Не нервничают даже в овертайме' },
  { id: 'nos', name: 'Жуки-Носороги',    code: 'ЖНО', kind: 'cow', feat: 'rhino',   c1: 0xc9792b, c2: 0x3b2410, fur: 0xc9a074, dark: 0x2a1a0c, gk: 0x3a86ff, spd: 2, pow: 5, def: 3, tag: 'Таранят всё подряд' },
  { id: 'tap', name: 'Молочные Тапки',   code: 'МТП', kind: 'cow',    feat: 'bow',     c1: 0xff7ac8, c2: 0xffffff, gk: 0x29d3b0, spd: 3, pow: 2, def: 3, tag: 'Играют по-домашнему' },
  { id: 'sen', name: 'Сенокосы',         code: 'СЕН', kind: 'cow',    feat: 'straw',   c1: 0xffd23f, c2: 0x7a5a00, gk: 0x3a86ff, spd: 3, pow: 3, def: 4, tag: 'Всё лето на поле' },
  { id: 'byk', name: 'Чёрные Быки',      code: 'ЧБК', kind: 'cow',    feat: 'ring',    c1: 0xd4af37, c2: 0x111111, fur: 0x2b2d36, dark: 0x14151a, gk: 0xb8ff3d, spd: 3, pow: 5, def: 2, tag: 'Красное не любят' },
  { id: 'bgk', name: 'Божьи Коровки',    code: 'БКР', kind: 'cow', feat: 'ladybug', c1: 0xe0102e, c2: 0xffffff, gk: 0xffd23f, spd: 5, pow: 1, def: 2, tag: 'Маленькие, но очень быстрые' },
  { id: 'kos', name: 'Космо-Бурёнки',    code: 'КОС', kind: 'cow',    feat: 'helmet',  c1: 0xdfe6f2, c2: 0xff9f1c, gk: 0xff4d3d, spd: 4, pow: 3, def: 2, tag: 'Играют при низкой гравитации' },
  { id: 'skr', name: 'Золотые Скарабеи', code: 'ЗСК', kind: 'cow', feat: 'scarab',  c1: 0xf2c200, c2: 0x5a3b00, fur: 0xf0cf6a, dark: 0x5a3b00, gk: 0x3a86ff, spd: 3, pow: 3, def: 4, tag: 'Вечные, как пирамиды' },
  { id: 'trv', name: 'Травоядные',       code: 'ТРВ', kind: 'cow',    feat: 'grass',   c1: 0x7ee03c, c2: 0xffffff, gk: 0xff7ac8, spd: 4, pow: 3, def: 3, tag: 'Питаются только газоном' },
  { id: 'cyb', name: 'Cyber-Бурёнки',     code: 'CYB', kind: 'cow',    feat: 'helmet',  c1: 0x00e5ff, c2: 0x14243a, gk: 0xffd23f, spd: 5, pow: 3, def: 2, tag: 'Футбол будущего' },
  { id: 'nin', name: 'Ниндзя-Муу',        code: 'NIN', kind: 'cow',    feat: 'shades',  c1: 0x5d5fef, c2: 0x17172b, fur: 0x292b42, dark: 0x101018, gk: 0xff7ac8, spd: 5, pow: 3, def: 2, tag: 'Тихие, быстрые, опасные' },
  { id: 'pir', name: 'Пираты Пастбища',   code: 'PIR', kind: 'cow',    feat: 'horns',   c1: 0x9b5b32, c2: 0xf5e6c8, gk: 0x7be37b, spd: 3, pow: 4, def: 4, tag: 'Охотятся за золотым мячом' },
  { id: 'neo', name: 'Неоновые Коровы',   code: 'NEO', kind: 'cow',    feat: 'bow',     c1: 0xff3cac, c2: 0x3bf4ff, gk: 0xb8ff3d, spd: 4, pow: 3, def: 3, tag: 'Сияют даже ночью' },
  { id: 'vul', name: 'Вулканические Быки',code: 'VUL', kind: 'cow',    feat: 'ring',    c1: 0xff4b23, c2: 0x332020, fur: 0x382426, dark: 0x171012, gk: 0x3a86ff, spd: 2, pow: 5, def: 4, tag: 'Горячий характер' },
  { id: 'arc', name: 'Аркадные Мустанги', code: 'ARC', kind: 'cow',    feat: 'scarab',  c1: 0x22d07a, c2: 0x182a20, gk: 0xffd23f, spd: 4, pow: 4, def: 3, tag: 'Рождены для большого матча' },
  { id: 'spt', name: 'Космо-Телефоны',    code: 'SPT', kind: 'cow',    feat: 'phone',   c1: 0x4e7cff, c2: 0xf1f5ff, gk: 0xff7ac8, spd: 5, pow: 2, def: 3, tag: 'Связь с победой установлена' },
  { id: 'mud', name: 'Грязевые Громилы',  code: 'MUD', kind: 'cow',    feat: 'rhino',   c1: 0x8c6548, c2: 0x34251a, fur: 0x75533d, dark: 0x332116, gk: 0xb8ff3d, spd: 2, pow: 5, def: 5, tag: 'Не боятся грязной работы' },
  { id: 'aur', name: 'Аврора FC',         code: 'AUR', kind: 'cow',    feat: 'straw',   c1: 0x8e6bff, c2: 0xefffff, gk: 0xffd23f, spd: 4, pow: 3, def: 4, tag: 'Играют как северное сияние' },

  // Национальные сборные — используются в отдельном Чемпионате мира.
  { id: 'nat_deu', name: 'Германия', code: 'GER', kind: 'nation', nation: true, c1: 0xffffff, c2: 0x111111, fur: 0xf7f2e8, dark: 0x232323, gk: 0x39a8ff, spd: 4, pow: 4, def: 4, feat: 'horns', tag: 'Сборная Германии' },
  { id: 'nat_esp', name: 'Испания', code: 'ESP', kind: 'nation', nation: true, c1: 0xc8102e, c2: 0xffd43b, gk: 0x29d3b0, spd: 4, pow: 4, def: 3, feat: 'bell', tag: 'Сборная Испании' },
  { id: 'nat_fra', name: 'Франция', code: 'FRA', kind: 'nation', nation: true, c1: 0x173f8a, c2: 0xffffff, gk: 0xffd23f, spd: 4, pow: 4, def: 4, feat: 'shades', tag: 'Сборная Франции' },
  { id: 'nat_ita', name: 'Италия', code: 'ITA', kind: 'nation', nation: true, c1: 0x0877b9, c2: 0xffffff, gk: 0x2f2f2f, spd: 3, pow: 4, def: 5, feat: 'bow', tag: 'Сборная Италии' },
  { id: 'nat_eng', name: 'Англия', code: 'ENG', kind: 'nation', nation: true, c1: 0xffffff, c2: 0xd71920, gk: 0x36b56d, spd: 4, pow: 4, def: 4, feat: 'ring', tag: 'Сборная Англии' },
  { id: 'nat_bra', name: 'Бразилия', code: 'BRA', kind: 'nation', nation: true, c1: 0xffdf00, c2: 0x159447, gk: 0x2458bd, spd: 5, pow: 5, def: 3, feat: 'straw', tag: 'Сборная Бразилии' },
  { id: 'nat_arg', name: 'Аргентина', code: 'ARG', kind: 'nation', nation: true, c1: 0x75c9ed, c2: 0xffffff, gk: 0x242424, spd: 4, pow: 4, def: 3, feat: 'bell', tag: 'Сборная Аргентины' },
  { id: 'nat_por', name: 'Португалия', code: 'POR', kind: 'nation', nation: true, c1: 0xc51e32, c2: 0x17633b, gk: 0xffd23f, spd: 4, pow: 4, def: 3, feat: 'horns', tag: 'Сборная Португалии' },
  { id: 'nat_ned', name: 'Нидерланды', code: 'NED', kind: 'nation', nation: true, c1: 0xf36c21, c2: 0xffffff, gk: 0x2a55a4, spd: 5, pow: 4, def: 3, feat: 'shades', tag: 'Сборная Нидерландов' },
  { id: 'nat_jpn', name: 'Япония', code: 'JPN', kind: 'nation', nation: true, c1: 0x173d8a, c2: 0xffffff, gk: 0xffd23f, spd: 5, pow: 3, def: 4, feat: 'helmet', tag: 'Сборная Японии' },
  { id: 'nat_aze', name: 'Азербайджан', code: 'AZE', kind: 'nation', nation: true, c1: 0x00a3dd, c2: 0xe31e36, gk: 0x2d8b57, spd: 4, pow: 3, def: 4, feat: 'ring', tag: 'Сборная Азербайджана' },
  { id: 'nat_cro', name: 'Хорватия', code: 'CRO', kind: 'nation', nation: true, c1: 0xd71920, c2: 0xffffff, gk: 0x2458bd, spd: 3, pow: 4, def: 4, feat: 'scarab', tag: 'Сборная Хорватии' },
  { id: 'nat_uru', name: 'Уругвай', code: 'URU', kind: 'nation', nation: true, c1: 0x70c7ed, c2: 0xffffff, gk: 0x222222, spd: 4, pow: 4, def: 4, feat: 'bell', tag: 'Сборная Уругвая' },
  { id: 'nat_mar', name: 'Марокко', code: 'MAR', kind: 'nation', nation: true, c1: 0xc1272d, c2: 0x087a4a, gk: 0xffd23f, spd: 4, pow: 3, def: 5, feat: 'horns', tag: 'Сборная Марокко' },
  { id: 'nat_kor', name: 'Южная Корея', code: 'KOR', kind: 'nation', nation: true, c1: 0xffffff, c2: 0xcd2e3a, gk: 0x17468a, spd: 5, pow: 3, def: 4, feat: 'phone', tag: 'Сборная Южной Кореи' },
  { id: 'nat_usa', name: 'США', code: 'USA', kind: 'nation', nation: true, c1: 0x17468a, c2: 0xffffff, gk: 0xcd2e3a, spd: 4, pow: 4, def: 3, feat: 'shades', tag: 'Сборная США' },
  // Только выдуманные клубы. Реальных клубов в Cowball нет.
  { id: 'pl_ars', name: 'Неоновые Волки', code: 'NVK', league: 'premier', c1: 0x22d07a, c2: 0x111111, gk: 0x36b56d, spd: 4, pow: 4, def: 4, feat: 'horns', tag: 'Неон-лига · выдуманный клуб' },
  { id: 'pl_liv', name: 'Красные Кометы', code: 'KKT', league: 'premier', c1: 0xc8102e, c2: 0xffffff, gk: 0x29d3b0, spd: 5, pow: 4, def: 3, feat: 'bell', tag: 'Неон-лига · выдуманный клуб' },
  { id: 'pl_mci', name: 'Голубые Молнии', code: 'GML', league: 'premier', c1: 0x6cabdd, c2: 0xffffff, gk: 0xffd23f, spd: 5, pow: 4, def: 4, feat: 'helmet', tag: 'Неон-лига · выдуманный клуб' },
  { id: 'pl_mun', name: 'Ржавые Ракеты', code: 'RRK', league: 'premier', c1: 0xda291c, c2: 0xfbe122, gk: 0x333333, spd: 4, pow: 4, def: 3, feat: 'ring', tag: 'Неон-лига · выдуманный клуб' },
  { id: 'll_rma', name: 'Королевские Бизоны', code: 'KRB', league: 'laliga', c1: 0xffffff, c2: 0xfebd11, gk: 0x8e6bff, spd: 5, pow: 5, def: 4, feat: 'crown', tag: 'Солнечная лига · выдуманный клуб' },
  { id: 'll_bar', name: 'Сине-Гранатовые Жуки', code: 'SGZ', league: 'laliga', c1: 0x004d98, c2: 0xa50044, gk: 0x00a3dd, spd: 4, pow: 5, def: 3, feat: 'shades', tag: 'Солнечная лига · выдуманный клуб' },
  { id: 'll_atm', name: 'Полуночные Быки', code: 'PLB', league: 'laliga', c1: 0xcb3524, c2: 0xffffff, gk: 0x222222, spd: 4, pow: 4, def: 5, feat: 'horns', tag: 'Солнечная лига · выдуманный клуб' },
  { id: 'll_sev', name: 'Белые Скорпионы', code: 'BSC', league: 'laliga', c1: 0xffffff, c2: 0xc8102e, gk: 0x2458bd, spd: 3, pow: 4, def: 4, feat: 'bell', tag: 'Солнечная лига · выдуманный клуб' },
  { id: 'bl_bay', name: 'Железные Копыта', code: 'ZHK', league: 'bundesliga', c1: 0xdc052d, c2: 0xffffff, gk: 0x008b5a, spd: 5, pow: 5, def: 4, feat: 'ring', tag: 'Стальная лига · выдуманный клуб' },
  { id: 'bl_bvb', name: 'Жёлтые Штормы', code: 'ZSH', league: 'bundesliga', c1: 0xffe500, c2: 0x111111, gk: 0x2458bd, spd: 4, pow: 4, def: 3, feat: 'horns', tag: 'Стальная лига · выдуманный клуб' },
  { id: 'bl_lev', name: 'Алые Пумы', code: 'ALP', league: 'bundesliga', c1: 0xe32219, c2: 0x111111, gk: 0x29d3b0, spd: 4, pow: 4, def: 4, feat: 'scarab', tag: 'Стальная лига · выдуманный клуб' },
  { id: 'bl_rbl', name: 'Ледяные Драконы', code: 'LDD', league: 'bundesliga', c1: 0xffffff, c2: 0xda291c, gk: 0x222222, spd: 5, pow: 4, def: 3, feat: 'helmet', tag: 'Стальная лига · выдуманный клуб' },
  { id: 'sa_int', name: 'Теневые Пантеры', code: 'TPN', league: 'seriea', c1: 0x00529f, c2: 0x111111, gk: 0xffffff, spd: 4, pow: 4, def: 5, feat: 'shades', tag: 'Теневая лига · выдуманный клуб' },
  { id: 'sa_mil', name: 'Красные Фантомы', code: 'KFN', league: 'seriea', c1: 0xfb090b, c2: 0x111111, gk: 0x2f9b52, spd: 4, pow: 4, def: 4, feat: 'ring', tag: 'Теневая лига · выдуманный клуб' },
  { id: 'sa_juv', name: 'Чёрно-Белые Громы', code: 'CHG', league: 'seriea', c1: 0xffffff, c2: 0x111111, gk: 0x8e6bff, spd: 3, pow: 4, def: 5, feat: 'horns', tag: 'Теневая лига · выдуманный клуб' },
  { id: 'sa_nap', name: 'Бирюзовые Киты', code: 'BKT', league: 'seriea', c1: 0x00a6d6, c2: 0xffffff, gk: 0x222222, spd: 4, pow: 4, def: 3, feat: 'bell', tag: 'Теневая лига · выдуманный клуб' },
  { id: 'l1_psg', name: 'Космические Лисы', code: 'KLF', league: 'ligue1', c1: 0x004170, c2: 0xda291c, gk: 0xffffff, spd: 5, pow: 5, def: 3, feat: 'helmet', tag: 'Космо-лига · выдуманный клуб' },
  { id: 'l1_om', name: 'Снежные Бизоны', code: 'SNB', league: 'ligue1', c1: 0xffffff, c2: 0x00a6d6, gk: 0x222222, spd: 4, pow: 4, def: 4, feat: 'bell', tag: 'Космо-лига · выдуманный клуб' },
  { id: 'l1_mon', name: 'Алмазные Мустанги', code: 'ALM', league: 'ligue1', c1: 0xce1126, c2: 0xffffff, gk: 0x00a6d6, spd: 4, pow: 4, def: 3, feat: 'crown', tag: 'Космо-лига · выдуманный клуб' },
  { id: 'l1_lil', name: 'Медные Грифоны', code: 'MDG', league: 'ligue1', c1: 0xce1126, c2: 0x173f8a, gk: 0xffd23f, spd: 3, pow: 4, def: 4, feat: 'horns', tag: 'Космо-лига · выдуманный клуб' }
];
// Дополнительные выдуманные клубы и сборные, с уникальными цветами и рейтингами.
const cbUsedCodes = new Set(TEAMS.map(t => t.code));
function cbMakeClubCode(name, used) {
  const stop = new Set(['И', 'В', 'НА', 'ПО', 'С', 'FC']);
  const words = String(name || 'КЛБ').toUpperCase().replace(/[^A-ZА-ЯЁ0-9\s-]/g, '').split(/[\s-]+/).filter(w => w && !stop.has(w));
  const letters = words.map(w => w.replace(/[^A-ZА-ЯЁ]/g, '')).filter(Boolean);
  let base = '';
  if (letters.length >= 3) base = letters[0][0] + letters[1][0] + letters[2][0];
  else if (letters.length === 2) base = letters[0].slice(0, 2) + letters[1][0];
  else if (letters.length === 1) base = letters[0].replace(/[АЕЁИОУЫЭЮЯ]/g, '').slice(0, 3) || letters[0].slice(0, 3);
  base = (base + 'КЛБ').slice(0, 3);
  if (!used.has(base)) { used.add(base); return base; }
  const pool = (letters.join('') + 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЩЭЮЯ').replace(/[^A-ZА-ЯЁ]/g, '');
  for (let i = 0; i < pool.length; i++) {
    const cand = base.slice(0, 2) + pool[i];
    if (!used.has(cand)) { used.add(cand); return cand; }
  }
  used.add(base);
  return base;
}
const EXTRA_CLUBS = [
  ['Лунные Бизоны',0x6b7cff,0xf4f5ff],['Грозовые Копыта',0x263238,0xffd54f],['Изумрудные Лисы',0x087f5b,0xb2f2bb],['Коралловые Акулы',0xff6b6b,0x1864ab],['Полярные Волки',0xe7f5ff,0x364fc7],['Медные Фениксы',0xb45309,0xffedd5],['Сапфировые Пантеры',0x364fc7,0x91a7ff],['Янтарные Грифоны',0xf08c00,0x212529],['Туманные Драконы',0x868e96,0x74c0fc],['Вишнёвые Кометы',0xa61e4d,0xffdeeb],['Стальные Киты',0x495057,0x99e9f2],['Солнечные Барсы',0xffc078,0x7c2d12],['Лазурные Орлы',0x1098ad,0xe3fafc],['Фиолетовые Бизоны',0x7048e8,0xe5dbff],['Северные Мустанги',0x0b7285,0xc5f6fa],['Песчаные Титаны',0xc2a878,0x3d2b1f],['Космические Пантеры',0x343a40,0xe599f7],['Алые Соколы',0xc92a2a,0xffec99],['Горные Грифоны',0x5c940d,0xd8f5a2],['Турбо-Бурёнки',0x12b886,0x212529],
  ['Лиловые Кометы',0x862e9c,0xffc9f2],['Бирюзовые Рыси',0x0b7285,0x63e6be],['Красные Гейзеры',0xe03131,0xffd43b],['Зелёные Метеоры',0x2b8a3e,0xd3f9d8],['Серебряные Быки',0xadb5bd,0x343a40],['Оранжевые Кобры',0xf76707,0x212529],['Синие Громы',0x1864ab,0x91c9ff],['Розовые Титаны',0xd63384,0xffdeeb],['Белые Вихри',0xf1f3f5,0x495057],['Золотые Волки',0xe6b800,0x382b00] ];
EXTRA_CLUBS.forEach((v,i)=>TEAMS.push({id:'fx_'+i,name:v[0],code:cbMakeClubCode(v[0],cbUsedCodes),kind:'cow',league:['premier','laliga','bundesliga','seriea','ligue1'][i%5],c1:v[1],c2:v[2],gk:[0xffd43b,0x4dabf7,0xff8787][i%3],spd:2+(i%3),pow:2+((i+1)%4),def:2+((i+2)%4),feat:['horns','bell','shades','helmet','ring'][i%5],tag:'Выдуманный клуб · сезон Cowball'}));
const EXTRA_CLUBS_MORE = [
  ['Тундровые Бизоны',0x5c677d,0xe0fbfc],['Громовые Бараны',0x343a40,0xffd43b],['Песчаные Совы',0xc2a878,0x2b2118],['Ледяные Киты',0x4dabf7,0xe7f5ff],['Рубиновые Единороги',0xa61e4d,0xffc9c9],
  ['Штормовые Еноты',0x495057,0x74c0fc],['Медовые Барсуки',0xf08c00,0x3b2500],['Кедровые Лоси',0x2b8a3e,0xc0eb75],['Комета-7',0x7048e8,0x63e6be],['Коралловые Манты',0xff6b6b,0x0b7285],
  ['Малахитовые Волки',0x087f5b,0xd3f9d8],['Бронзовые Филины',0x9c6644,0xffe8cc],['Сахарные Драконы',0xf8f0fc,0x7950f2],['Северные Киты',0x1864ab,0xc5f6fa],['Облачные Тигры',0xadb5bd,0xff922b],
  ['Факелы Пастбища',0xff922b,0xffec99],['Эхо Арены',0x5f3dc4,0xf3d9fa],['Молочный Экспресс',0xf8f9fa,0x12b886]
];
EXTRA_CLUBS_MORE.forEach((v,i)=>TEAMS.push({id:'fx_more_'+i,name:v[0],code:cbMakeClubCode(v[0],cbUsedCodes),kind:'cow',league:['premier','laliga','bundesliga','seriea','ligue1'][i%5],c1:v[1],c2:v[2],gk:[0xffd43b,0x4dabf7,0xff8787][i%3],spd:2+(i%3),pow:2+((i+1)%4),def:2+((i+2)%4),feat:['horns','bell','shades','helmet','ring'][i%5],tag:'Выдуманный клуб · сезон Cowball'}));
const TIER_CLUBS = [
  ['Сонные Телёнки',0x718096,0xe2e8f0,1,1,2,'Слабая'],['Пыльные Копыта',0x8c7b6b,0xe8d6b3,1,2,1,'Слабая'],
  ['Последний Свисток',0x495057,0xff8787,2,1,1,'Слабая'],['Забытые Бутсы',0x6c757d,0xf1f3f5,2,2,1,'Слабая'],
  ['Черепашьи Гонщики',0x2b8a3e,0xc0eb75,1,2,2,'Слабая'],['Пустые Трибуны FC',0x495057,0xadb5bd,2,1,2,'Слабая'],
  ['Мокрые Вафли',0xf08c00,0xffe8cc,1,1,1,'Слабая'],['Клуб Сломанных Рогов',0x862e9c,0xd0bfff,2,2,2,'Слабая'],
  ['Клеверные Коровы',0x2f9e44,0xd3f9d8,3,3,3,'Средняя'],['Городские Пастухи',0x1864ab,0x91a7ff,3,2,3,'Средняя'],
  ['Медные Молнии',0xb45309,0xffd8a8,2,3,3,'Средняя'],['Долинные Скакуны',0x0b7285,0x99e9f2,3,3,2,'Средняя'],
  ['Футбольные Пончики',0xd63384,0xffdeeb,3,3,3,'Средняя'],['Клеверный Шторм',0x087f5b,0x8ce99a,4,3,3,'Средняя'],
  ['Аренные Ламы',0x7048e8,0xffc9c9,3,2,4,'Средняя'],['Команда Большого Сыра',0xe6b800,0xfff3bf,3,3,3,'Средняя'],
  ['Имперские Бизоны',0x364fc7,0xe7f5ff,5,4,4,'Сильная'],['Сверхзвуковые Быки',0x1098ad,0xc5f6fa,4,5,4,'Сильная'],
  ['Премьерские Фениксы',0xc92a2a,0xffec99,4,4,5,'Сильная'],['Звёздный Рой',0x5f3dc4,0xe5dbff,5,5,3,'Сильная'],
  ['Чёрные Метеоры',0x212529,0x74c0fc,5,3,5,'Сильная'],['Атласские Титаны',0x9c6644,0xffe8cc,5,5,5,'Сильная'],
  ['Корона Пастбища',0xf08c00,0xfff3bf,4,5,5,'Сильная'],['Золотой Шторм',0x9a6700,0x63e6be,5,4,5,'Сильная']
];
TIER_CLUBS.forEach((v,i)=>TEAMS.push({id:'fiction_tier_'+i,name:v[0],code:cbMakeClubCode(v[0],cbUsedCodes),kind:'cow',league:null,c1:v[1],c2:v[2],spd:v[3],pow:v[4],def:v[5],tier:v[6],gk:[0x4dabf7,0xffd43b,0xff8787][i%3],feat:['horns','bell','shades','helmet','ring'][i%5],tag:`${v[6]} выдуманная команда · сезон Cowball`}));
const EXTRA_NATIONS = [
 ['Швеция','SWE',0x1769aa,0xffd43b],['Норвегия','NOR',0xba0c2f,0xffffff],['Дания','DEN',0xc8102e,0xffffff],['Польша','POL',0xffffff,0xdc143c],['Турция','TUR',0xe30a17,0xffffff],['Швейцария','SUI',0xd52b1e,0xffffff],['Австрия','AUT',0xed2939,0xffffff],['Бельгия','BEL',0x111111,0xfdda24],['Шотландия','SCO',0x0065bd,0xffffff],['Украина','UKR',0x0057b7,0xffd700],['Греция','GRE',0x0d5eaf,0xffffff],['Чехия','CZE',0xd7141a,0xffffff],['Сербия','SRB',0xc6363c,0x0c4076],['Сенегал','SEN',0x00853f,0xffd100],['Нигерия','NGA',0x008751,0xffffff],['Камерун','CMR',0x007a5e,0xce1126],['Египет','EGY',0xce1126,0xffffff],['Алжир','ALG',0x006633,0xffffff],['Канада','CAN',0xd80621,0xffffff],['Мексика','MEX',0x006847,0xffffff],['Колумбия','COL',0xfcd116,0x003893],['Чили','CHI',0xd52b1e,0xffffff],['Перу','PER',0xd91023,0xffffff],['Коста-Рика','CRC',0x002b7f,0xffffff],['Австралия','AUS',0x012169,0xffd700],['Иран','IRN',0x239f40,0xffffff],['Саудовская Аравия','KSA',0x006c35,0xffffff],['Катар','QAT',0x8a1538,0xffffff],['Ирак','IRQ',0xce1126,0xffffff],['Узбекистан','UZB',0x1eb53a,0xffffff] ];
EXTRA_NATIONS.push(
  ['Исландия','ISL',0x02529c,0xdc1e35],['Финляндия','FIN',0xffffff,0x003580],['Ирландия','IRL',0x169b62,0xff883e],['Уэльс','WAL',0xd30731,0xffffff],
  ['Грузия','GEO',0xffffff,0xff0000],['Армения','ARM',0xd90012,0x0033a0],['Гана','GHA',0xce1126,0xfcd116],['ЮАР','RSA',0x007749,0xffb81c],
  ['Тунис','TUN',0xe70013,0xffffff],['Кот-д’Ивуар','CIV',0xf77f00,0x009e60],['Эквадор','ECU',0xffd100,0x0033a0],['Новая Зеландия','NZL',0x00247d,0xffffff]
);
const SUBFLAG = code => String.fromCodePoint(0x1f3f4, ...Array.from(code).map(ch => 0xe0061 + ch.charCodeAt(0) - 97), 0xe007f);
const NATION_FLAGS = {
  GER:'🇩🇪', ESP:'🇪🇸', FRA:'🇫🇷', ITA:'🇮🇹', ENG:SUBFLAG('gbeng'), BRA:'🇧🇷', ARG:'🇦🇷', POR:'🇵🇹', NED:'🇳🇱', JPN:'🇯🇵', AZE:'🇦🇿', CRO:'🇭🇷', URU:'🇺🇾', MAR:'🇲🇦', KOR:'🇰🇷', USA:'🇺🇸',
  SWE:'🇸🇪', NOR:'🇳🇴', DEN:'🇩🇰', POL:'🇵🇱', TUR:'🇹🇷', SUI:'🇨🇭', AUT:'🇦🇹', BEL:'🇧🇪', SCO:SUBFLAG('gbsct'), UKR:'🇺🇦', GRE:'🇬🇷', CZE:'🇨🇿', SRB:'🇷🇸', SEN:'🇸🇳', NGA:'🇳🇬', CMR:'🇨🇲', EGY:'🇪🇬', ALG:'🇩🇿', CAN:'🇨🇦', MEX:'🇲🇽', COL:'🇨🇴', CHI:'🇨🇱', PER:'🇵🇪', CRC:'🇨🇷', AUS:'🇦🇺', IRN:'🇮🇷', KSA:'🇸🇦', QAT:'🇶🇦', IRQ:'🇮🇶', UZB:'🇺🇿',
  PAR:'🇵🇾', ROU:'🇷🇴', HUN:'🇭🇺', SVK:'🇸🇰', SVN:'🇸🇮', BUL:'🇧🇬', KAZ:'🇰🇿', JOR:'🇯🇴', CHN:'🇨🇳', THA:'🇹🇭', VIE:'🇻🇳', MLI:'🇲🇱', COD:'🇨🇩', PAN:'🇵🇦', JAM:'🇯🇲', VEN:'🇻🇪', BOL:'🇧🇴', ALB:'🇦🇱', MKD:'🇲🇰', BIH:'🇧🇦', MNE:'🇲🇪', KEN:'🇰🇪',
  ISL:'🇮🇸', FIN:'🇫🇮', IRL:'🇮🇪', WAL:SUBFLAG('gbwls'), GEO:'🇬🇪', ARM:'🇦🇲', GHA:'🇬🇭', RSA:'🇿🇦', TUN:'🇹🇳', CIV:'🇨🇮', ECU:'🇪🇨', NZL:'🇳🇿'
};
EXTRA_NATIONS.forEach((v,i)=>TEAMS.push({id:'nationx_'+i,name:v[0],code:v[1],kind:'nation',nation:true,flag:NATION_FLAGS[v[1]],c1:v[2],c2:v[3],gk:0xffd43b,spd:3+(i%3),pow:3+((i+1)%3),def:3+((i+2)%3),feat:['horns','bell','shades','helmet','ring'][i%5],tag:'Вымышленная игровая модель сборной · '+v[0]}));
[['Парагвай','PAR',0xd52b1e,0xffffff],['Румыния','ROU',0xfcd116,0x002b7f],['Венгрия','HUN',0xce2939,0xffffff],['Словакия','SVK',0x0b4ea2,0xee1c25],['Словения','SVN',0xffffff,0x005da4],['Болгария','BUL',0xffffff,0x00966e],
 ['Казахстан','KAZ',0x00afca,0xfec50c],['Иордания','JOR',0xce1126,0xffffff],['Китай','CHN',0xde2910,0xffde00],['Таиланд','THA',0xa51931,0x2d2a4a],['Вьетнам','VIE',0xda251d,0xffcd00],['Мали','MLI',0xfcd116,0x14b53a],
 ['ДР Конго','COD',0x00a1de,0xce1021],['Панама','PAN',0xda121a,0x072357],['Ямайка','JAM',0xfed100,0x009b3a],['Венесуэла','VEN',0x7a1531,0xffcc00],['Боливия','BOL',0x007a33,0xffffff],['Албания','ALB',0xe41e20,0x111111],
 ['Северная Македония','MKD',0xd20000,0xf9d616],['Босния и Герцеговина','BIH',0x002f6c,0xfecb00],['Черногория','MNE',0xc40308,0xd4af37],['Кения','KEN',0xbb0000,0x006600]]
 .forEach((v, i) => TEAMS.push({ id: 'nationy_' + i, name: v[0], code: v[1], kind: 'nation', nation: true, flag: NATION_FLAGS[v[1]], c1: v[2], c2: v[3], gk: [0xffd43b, 0x4dabf7, 0xff8787][i % 3], spd: 2 + (i % 4), pow: 2 + ((i + 1) % 4), def: 2 + ((i + 2) % 4), feat: ['horns', 'bell', 'shades', 'helmet', 'ring'][i % 5], tag: 'Вымышленная игровая модель сборной · ' + v[0] }));
TEAMS.forEach(t => { if (t.nation) t.flag = NATION_FLAGS[t.code] || '🏳️'; });
// ---------- v34: настоящие клубы и локализованные названия сборных ----------
(function realClubs() {
  const R = {
   pl_ars:['Арсенал','Arsenal',0xef0107,0xffffff],pl_liv:['Ливерпуль','Liverpool',0xc8102e,0xffffff],pl_mci:['Манчестер Сити','Manchester City',0x6cabdd,0xffffff],pl_mun:['Манчестер Юнайтед','Manchester United',0xda291c,0xfbe122],
   fx_0:['Челси','Chelsea',0x034694,0xffffff],fx_5:['Тоттенхэм','Tottenham',0xffffff,0x132257],fx_10:['Ньюкасл','Newcastle',0x222222,0xffffff],fx_15:['Астон Вилла','Aston Villa',0x670e36,0x95bfe5],fx_20:['Вест Хэм','West Ham',0x7a263a,0x1bb1e7],fx_25:['Брайтон','Brighton',0x0057b8,0xffffff],
   fx_more_0:['Эвертон','Everton',0x003399,0xffffff],fx_more_5:['Лестер','Leicester',0x003090,0xfdbe11],fx_more_10:['Вулверхэмптон','Wolverhampton',0xfdb913,0x231f20],fx_more_15:['Кристал Пэлас','Crystal Palace',0x1b458f,0xc4122e],
   ll_rma:['Реал Мадрид','Real Madrid',0xffffff,0xfebe10],ll_bar:['Барселона','Barcelona',0xa50044,0x004d98],ll_atm:['Атлетико Мадрид','Atlético Madrid',0xcb3524,0xffffff],ll_sev:['Севилья','Sevilla',0xffffff,0xd4021d],
   fx_1:['Валенсия','Valencia',0xf5f5f5,0xff7f00],fx_6:['Реал Сосьедад','Real Sociedad',0x0067b1,0xffffff],fx_11:['Вильярреал','Villarreal',0xfbe122,0x005187],fx_16:['Бетис','Real Betis',0x0bb363,0xffffff],fx_21:['Атлетик Бильбао','Athletic Club',0xee2523,0xffffff],fx_26:['Хетафе','Getafe',0x005999,0xffffff],
   fx_more_1:['Сельта','Celta Vigo',0x8ac3ee,0xffffff],fx_more_6:['Осасуна','Osasuna',0xd91a21,0x0a346f],fx_more_11:['Мальорка','Mallorca',0xe20613,0x111111],fx_more_16:['Райо Вальекано','Rayo Vallecano',0xffffff,0xe53027],
   bl_bay:['Бавария','Bayern Munich',0xdc052d,0xffffff],bl_bvb:['Боруссия Дортмунд','Borussia Dortmund',0xfde100,0x111111],bl_lev:['Байер Леверкузен','Bayer Leverkusen',0xe32221,0x111111],bl_rbl:['РБ Лейпциг','RB Leipzig',0xdd0741,0xffffff],
   fx_2:['Айнтрахт Франкфурт','Eintracht Frankfurt',0x111111,0xe1000f],fx_7:['Вольфсбург','Wolfsburg',0x65b32e,0xffffff],fx_12:['Боруссия Мёнхенгладбах','Mönchengladbach',0xffffff,0x00a550],fx_17:['Штутгарт','Stuttgart',0xffffff,0xe32219],fx_22:['Фрайбург','Freiburg',0xe2001a,0x111111],fx_27:['Хоффенхайм','Hoffenheim',0x1961b5,0xffffff],
   fx_more_2:['Вердер','Werder Bremen',0x1d9053,0xffffff],fx_more_7:['Унион Берлин','Union Berlin',0xeb1923,0xffffff],fx_more_12:['Майнц','Mainz',0xc3141e,0xffffff],fx_more_17:['Аугсбург','Augsburg',0xba3733,0x00875a],
   sa_int:['Интер','Inter',0x0068a8,0x111111],sa_mil:['Милан','AC Milan',0xfb090b,0x111111],sa_juv:['Ювентус','Juventus',0xffffff,0x111111],sa_nap:['Наполи','Napoli',0x12a0d7,0xffffff],
   fx_3:['Рома','Roma',0x8e1f2f,0xf0bc42],fx_8:['Лацио','Lazio',0x87d8f7,0xffffff],fx_13:['Аталанта','Atalanta',0x1e71b8,0x111111],fx_18:['Фиорентина','Fiorentina',0x482e92,0xffffff],fx_23:['Болонья','Bologna',0x1a2f48,0xa21c26],fx_28:['Торино','Torino',0x8b1a1a,0xffffff],
   fx_more_3:['Удинезе','Udinese',0xffffff,0x111111],fx_more_8:['Сассуоло','Sassuolo',0x00a550,0x111111],fx_more_13:['Дженоа','Genoa',0xa00028,0x0f1f4b],
   l1_psg:['ПСЖ','Paris Saint-Germain',0x004170,0xda291c],l1_om:['Марсель','Marseille',0x2faee0,0xffffff],l1_mon:['Монако','Monaco',0xe3000f,0xffffff],l1_lil:['Лилль','Lille',0xe01e13,0x1e2c60],
   fx_4:['Лион','Lyon',0xffffff,0x1a3a8f],fx_9:['Ницца','Nice',0xe3000f,0x111111],fx_14:['Ренн','Rennes',0xe13327,0x111111],fx_19:['Ланс','Lens',0xff0000,0xffd400],fx_24:['Страсбур','Strasbourg',0x009fe3,0xffffff],fx_29:['Нант','Nantes',0xfcd116,0x007a3d],
   fx_more_4:['Тулуза','Toulouse',0x5e2a84,0xffffff],fx_more_9:['Реймс','Reims',0xe4002b,0xffffff],fx_more_14:['Монпелье','Montpellier',0x1d3f8c,0xf47920],
   fiction_tier_0:['Эльче','Elche',0x00963f,0xffffff,'es'],fiction_tier_1:['Кадис','Cádiz',0xfcd116,0x003a8f,'es'],fiction_tier_2:['Алавес','Alavés',0x0761af,0xffffff,'es'],fiction_tier_3:['Леванте','Levante',0x004b93,0xa5001c,'es'],
   fiction_tier_4:['Эспаньол','Espanyol',0x0b6cb7,0xffffff,'es'],fiction_tier_5:['Бёрнли','Burnley',0x6c1d45,0x99d6ea,'en'],fiction_tier_6:['Шеффилд Юнайтед','Sheffield United',0xee2737,0x111111,'en'],fiction_tier_7:['Ипсвич Таун','Ipswich Town',0x3a64a3,0xffffff,'en'],
   fiction_tier_8:['Аякс','Ajax',0xffffff,0xd2122e,'nl'],fiction_tier_9:['Бенфика','Benfica',0xe83030,0xffffff,'pt'],fiction_tier_10:['Порту','Porto',0x003893,0xffffff,'pt'],fiction_tier_11:['Спортинг','Sporting CP',0x008057,0xffffff,'pt'],
   fiction_tier_12:['ПСВ','PSV',0xed1c24,0xffffff,'nl'],fiction_tier_13:['Селтик','Celtic',0x16a34a,0xffffff,'en'],fiction_tier_14:['Зенит','Zenit',0x0099d8,0xffffff,'ru'],fiction_tier_15:['Фенербахче','Fenerbahçe',0x002d72,0xffe100,'tr'],
   fiction_tier_16:['Галатасарай','Galatasaray',0xfdb913,0xa90432,'tr'],fiction_tier_17:['Бока Хуниорс','Boca Juniors',0x003f8a,0xf4c400,'es'],fiction_tier_18:['Ривер Плейт','River Plate',0xffffff,0xe30613,'es'],fiction_tier_19:['Фламенго','Flamengo',0xc8102e,0x111111,'pt'],
   fiction_tier_20:['Бешикташ','Beşiktaş',0x111111,0xffffff,'tr'],fiction_tier_21:['Андерлехт','Anderlecht',0x5b2a86,0xffffff,'fr'],fiction_tier_22:['Шахтёр Донецк','Shakhtar Donetsk',0xf47b20,0x111111,'sl'],fiction_tier_23:['Црвена Звезда','Red Star Belgrade',0xe30613,0xffffff,'sl']
  };
  const LG = { premier:'Английская Премьер-лига', laliga:'Ла Лига', bundesliga:'Бундеслига', seriea:'Серия A', ligue1:'Лига 1' };
  TEAMS.forEach(tm => {
    const r = R[tm.id];
    if (r) { tm.name = r[0]; tm._en = r[1]; tm.c1 = r[2]; tm.c2 = r[3]; if (r[4]) tm.pool = r[4]; tm.tag = tm.league ? 'Клуб · ' + LG[tm.league] : 'Клуб · ' + (tm.tier || ''); }
    else if (tm.nation) tm.tag = 'Сборная · ' + tm.name;
    tm.name0 = tm.name;
  });
  const ENGL = { ENG:{en:'England',fr:'Angleterre',es:'Inglaterra',tr:'İngiltere',az:'İngiltərə'}, SCO:{en:'Scotland',fr:'Écosse',es:'Escocia',tr:'İskoçya',az:'Şotlandiya'}, WAL:{en:'Wales',fr:'Pays de Galles',es:'Gales',tr:'Galler',az:'Uels'} };
  window.applyTeamNames = function () {
    const lg = (settings && settings.lang) || 'ru'; let dn = null;
    if (lg !== 'ru') { try { dn = new Intl.DisplayNames([lg], { type: 'region' }); } catch (e) { window.__cbLog && window.__cbLog(e); } }
    TEAMS.forEach(tm => {
      if (tm.custom) { tm.name = tm._ru || tm.name; return; }
      if (tm._ru === undefined) tm._ru = tm.name;
      let n = tm._ru;
      if (lg !== 'ru') {
        if (tm._en) n = tm._en;
        else if (tm.nation) {
          if (ENGL[tm.code]) n = ENGL[tm.code][lg] || n;
          else if (dn && tm.flag) { const cp = Array.from(tm.flag).map(c => c.codePointAt(0)); if (cp.length === 2 && cp[0] >= 0x1F1E6 && cp[0] <= 0x1F1FF) { try { n = dn.of(String.fromCharCode(cp[0] - 0x1F1E6 + 65, cp[1] - 0x1F1E6 + 65)) || n; } catch (e) { window.__cbLog && window.__cbLog(e); } } }
        }
      }
      tm.name = n;
    });
  };
  const LGN = { league_premier:['Премьер-лига','⚡'], league_laliga:['Ла Лига','☀️'], league_bundesliga:['Бундеслига','🛡️'], league_seriea:['Серия A','🌑'], league_ligue1:['Лига 1','🚀'] };
  window.applyTeamNames();
})();
function _customClubCrestSvgV72(club) {
  const gen = window.CowballModules && window.CowballModules.modes && window.CowballModules.modes.generateClubCrestSvg;
  if (typeof gen === 'function') return gen(club);
  const c1 = /^#[0-9a-f]{6}$/i.test(club.c1 || '') ? club.c1 : '#22c55e';
  const c2 = /^#[0-9a-f]{6}$/i.test(club.c2 || '') ? club.c2 : '#1e293b';
  const code = String(club.code || 'CLB').slice(0, 3).toUpperCase();
  return `<svg viewBox="0 0 100 100" class="cbClubSvg" aria-hidden="true"><path d="M14,10 Q50,4 86,10 V52 Q86,80 50,94 Q14,80 14,52 Z" fill="${c1}" stroke="${c2}" stroke-width="6"/><text x="50" y="64" text-anchor="middle" fill="#fff" font-size="22" font-weight="900">${code}</text></svg>`;
}
function registerCustomClubInTeams(club) {
  if (!club || !club.id) return;
  const parseHex = (h, fb) => /^#[0-9a-f]{6}$/i.test(String(h || '')) ? parseInt(String(h).slice(1), 16) : fb;
  const entry = {
    id: String(club.id),
    name: String(club.name || 'Мой Клуб').slice(0, 24),
    _ru: String(club.name || 'Мой Клуб').slice(0, 24),
    code: String(club.code || 'CLB').slice(0, 3).toUpperCase(),
    kind: 'cow',
    league: null,
    c1: parseHex(club.c1, 0x22c55e),
    c2: parseHex(club.c2, 0x1e293b),
    gk: 0xffd23f,
    spd: clamp(Number(club.spd) || 4, 1, 5),
    pow: clamp(Number(club.pow) || 4, 1, 5),
    def: clamp(Number(club.def) || 4, 1, 5),
    pat: clamp(Number(club.pat) || 0, 0, 4),
    feat: 'horns',
    trait: club.trait || 'playmaker',
    custom: true,
    stadium: String(club.stadium || 'classic'),
    pyro: String(club.pyro || 'classic'),
    crestSvg: _customClubCrestSvgV72(club),
    tag: 'Свой клуб · Create-a-Club'
  };
  const idx = TEAMS.findIndex(t => t.id === entry.id);
  if (idx >= 0) TEAMS[idx] = Object.assign({}, TEAMS[idx], entry);
  else TEAMS.push(entry);
}
function unregisterCustomClubFromTeams(id) {
  const sid = String(id || '');
  if (!sid) return;
  const idx = TEAMS.findIndex(t => t.id === sid && t.custom);
  if (idx >= 0) TEAMS.splice(idx, 1);
  if (settings.myTeam === sid) {
    settings.myTeam = 'bur';
    save();
  }
}
if (Array.isArray(settings.customClubs)) {
  settings.customClubs.forEach(c => registerCustomClubInTeams(c));
}
// ---------- Уникальная форма у каждой команды: рисунок майки (0 однотонная, 1 кольца, 2 полосы, 3 половинки, 4 перевязь) ----------
(function assignKits() {
  const rgb = h => [(h >> 16) & 255, (h >> 8) & 255, h & 255], dist = (a, b) => { const A = rgb(a), B = rgb(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };
  const fixed = { ARG: 2, PAR: 2, CRO: 1, SVK: 0, URU: 0, NED: 0, BRA: 0 }, seen = [];
  TEAMS.forEach(t => {
    if (t.custom && typeof t.pat === 'number') { seen.push(t); return; }
    const similar = seen.filter(s => dist(s.c1, t.c1) < 75).length;   // чем больше похожих по цвету, тем «дальше» рисунок
    t.pat = fixed[t.code] !== undefined ? fixed[t.code] : similar % 5; seen.push(t);
  });
})();
const teamById = id => TEAMS.find(t => t.id === id) || TEAMS[0];
const teamPower = t => (t.spd + t.pow + t.def) / 3;
const teamTierLabel = t => t.tier || (teamPower(t) < 2.25 ? 'Слабая' : teamPower(t) >= 4.15 ? 'Сильная' : 'Средняя');

const HATS = ['Без шапки', 'Кепка', 'Корона', 'Цилиндр', 'Колпак'];
const BALLS = [
  { n: 'Классика', base: 0xffffff, patch: 0x1b1b1b },
  { n: 'Золотой',  base: 0xf2c200, patch: 0x6a4d00 },
  { n: 'Неон',     base: 0xb8ff3d, patch: 0x14210a },
  { n: 'Розовый',  base: 0xff7ac8, patch: 0x4a1030 },
  { n: 'Синий',    base: 0x3a86ff, patch: 0xffffff }
];

// ================== Комментатор ==================
const LINES = {
  kickoff: ['Стартовый свисток! Коровы выходят на поле.', 'Поехали! Мяч в игре, сено в руках.', 'Матч начался, трибуны мычат от восторга.'],
  goal: ['ГОЛ! Какое мощное копыто!', 'Мяч в сетке! Трибуны в молочном экстазе!', 'Это было неудержимо!', 'Гол! Вратарь даже не успел замычать.'],
  save: ['Вратарь спасает! Рога сработали!', 'Сэйв! Вот это реакция!', 'Взято! Мяч словно в сене утонул.'],
  cross: ['Навес в штрафную!', 'Подача на ход — защитники не успевают!', 'Мяч летит к дальней штанге!'],
  post: ['Штанга! Совсем чуть-чуть!', 'Звенит перекладина!', 'Мимо на волосок!'],
  miss: ['Мимо ворот. Мяч улетел в сено.', 'Не повезло! Чуть-чуть не хватило.'],
  pass: ['Красивый пас!', 'Передача как по маслу — молочному.'],
  power: ['Бонус на поле!', 'Кто-то нашёл подарок!'],
  hay: ['Сено! Скорость на максимум!', 'Корова пообедала и побежала быстрее.'],
  bell: ['Колокольчик! Соперники замерли!', 'Дзынь! Все стоят и слушают.'],
  milk: ['Молочный сверхудар заряжен!', 'Литр силы в одной бутылке!'],
  corner: ['Мяч застрял — судья выбил его в центр.'],
  last: ['Финальные секунды! Всё решается сейчас!', 'Время уходит, трибуны не дышат.'],
  win: ['Победа! Сегодня молоко только для победителей!', 'Финальный свисток — и праздник на поле!'],
  lose: ['Не повезло. В следующий раз повезёт.', 'Поражение, но голову выше, рога вперёд!'],
  draw: ['Ничья. Все в молоке, никто не в обиде.'],
  perfectShot: ['🎯 Точный удар! Идеальный тайминг!', 'Пушечный удар точно в цель!', 'Золотое касание копытом!'],
  tikitaka: ['⚡ Тики-така! Красивая серия пасов!', 'Мяч ходит в одно касание!', 'Комбинация высшего класса!']
};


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
  const tr = k => (typeof utxT === 'function' ? utxT(k) : k);
  let activeResolve = null;
  function closeWith(val) {
    const ov = document.getElementById('cbDialogOverlay');
    if (ov) { ov.classList.add('hide'); ov.innerHTML = ''; }
    const fn = activeResolve; activeResolve = null;
    if (fn) fn(val);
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
  gfx: 'ultra', res: 100, crowd: -1, parts: -1, fpsCap: 60, showFps: false,
  inputModeV33: 'auto', keyboardLayoutV33: 'wasd', padBindsV33: { kick:0, pass:2, cross:1, sprint:7, sw:3, pause:9 },
  vMaster: 80, vMusic: 55, vSfx: 85, vCrowd: 60, vBall: 80, vWhistle: 70, vSteps: 34, vGoal: 85, stadiumSound: true, anthemEnabled: true, cartoonSounds: false, realisticCamera: true,
  hand: 'right', btn: 100, opac: 80, vib: true, touchUI: 'auto',
  hat: 0, ballStyle: 0,
  shadowQ: 'auto', dynamicRes: false, powerSave: false, viewDist: 100, crowdAnimate: true, sensitivity: 100, deadZone: 8,
  grassDetail: true, reflections: true, brightness: 100, contrast: 100, saturation: 100,
  vignette: true, glow: true, shaderFXV36: true, shaderFXAA: true, shaderPreset: 'cinematic', shaderQuality: 'auto',
  shaderBloom: 70, shaderChromatic: 30, shaderGrain: 10, shaderSharpen: 30, shaderVignette: 25, shaderExposure: 100, shaderSaturation: 105, cameraShake: true, ballTrail: true,
  cameraFov: 50, cameraHeight: 100, cameraDistance: 100, cameraSmooth: 100,
  uiAnim: 'full', weatherIntensity: 100, stadiumDetail: 'auto', rulesEnabled: true,
  joyMode: 'float', mutNoOut: false, mutGoldenGoal: false, mutLowGrav: false, mutBigBall: false, mutTurbo: false, mutSuperCurve: false, mutMagnet: false,
  stadiumSeatPal: 'classic', stadiumNetColor: 'white', stadiumPyro: 'classic',
  myTeam: 'bur', wins: 0, played: 0, goals: 0, tutDone: false, trophies: [], trophyCabinet: [], career: null, comp: null, utData: null,
  customClubs: [], challengeStars: {}, savedReplays: [],
  dailyStats: { played: 0, bestPoints: 0, lastDate: '' },
  arcadeBest: { gkSurvival: 0, footTennisWins: 0 },
  netNick: '',
  accessProfile: 'standard', coatVariety: true, activeFormTemplate: 0, useCustomForm: false, localRecords: [], controlsLayoutV46: null, btnSizesV80: { bKick: 100, bPass: 100, bSprint: 100, bSwitch: 100, bCross: 100, bGkRush: 100 }, lang: 'ru', fourShadows: null, shadowRate: 0,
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
const crowdShaderUniformsV62 = {
  enabled: !__cbIsSoftwareGl,
  uTime: { value: 0 },
  uCheer: { value: 0 },
  uScorer: { value: 0 },
  uAnim: { value: 1 }
};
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
if (![null,true,false].includes(settings.fourShadows)) settings.fourShadows = null; settings.fourShadows = false;
if (![0,1,2,4].includes(Number(settings.shadowRate))) settings.shadowRate = 0;
if (!['auto','min','low','med','high','ultra','custom'].includes(settings.gfx)) settings.gfx = DEF.gfx;
if (!['off','low','medium','high','auto'].includes(settings.shadowQ)) settings.shadowQ = DEF.shadowQ;
if (![30,45,60,90,120,0].includes(Number(settings.fpsCap))) settings.fpsCap = DEF.fpsCap;
['res','btn','opac','vMaster','vMusic','vSfx','vCrowd','brightness','contrast','saturation','viewDist','cameraFov','cameraHeight','cameraDistance','cameraSmooth','weatherIntensity','sensitivity','deadZone'].forEach(k => _clampSetting(k, ({res:100,btn:65,opac:30,vMaster:0,vMusic:0,vSfx:0,vCrowd:0,brightness:50,contrast:50,saturation:0,viewDist:70,cameraFov:40,cameraHeight:70,cameraDistance:70,cameraSmooth:50,weatherIntensity:0,sensitivity:50,deadZone:0}[k] ?? 0), ({res:150,btn:145,opac:100,vMaster:100,vMusic:100,vSfx:100,vCrowd:100,brightness:150,contrast:150,saturation:150,viewDist:160,cameraFov:75,cameraHeight:150,cameraDistance:150,cameraSmooth:150,weatherIntensity:150,sensitivity:150,deadZone:40}[k] ?? 100)));
['dynamicRes','powerSave','crowdAnimate','grassDetail','reflections','vignette','glow','shaderFXV36','shaderFXAA','cameraShake','ballTrail','rulesEnabled','minimapV21','oneButtonV21','localTouchV21','commentaryVoiceV21','mutNoOut','mutGoldenGoal','mutLowGrav','mutBigBall','mutTurbo','mutSuperCurve','mutMagnet'].forEach(k => { if (typeof settings[k] !== 'boolean') settings[k] = DEF[k]; });
if (!['float','fixed'].includes(settings.joyMode)) settings.joyMode = DEF.joyMode;
if (!['classic','blue','gold','crimson','emerald','neon'].includes(settings.stadiumSeatPal)) settings.stadiumSeatPal = DEF.stadiumSeatPal;
if (!['white','gold','neon','cyan','red'].includes(settings.stadiumNetColor)) settings.stadiumNetColor = DEF.stadiumNetColor;
if (!['classic','fireworks','smoke','neon'].includes(settings.stadiumPyro)) settings.stadiumPyro = DEF.stadiumPyro;
if (!['cinematic','sport','neon','natural','custom'].includes(settings.shaderPreset)) settings.shaderPreset = DEF.shaderPreset;
if (!['balanced','high','ultra','auto'].includes(settings.shaderQuality)) settings.shaderQuality = DEF.shaderQuality;
['shaderBloom','shaderChromatic','shaderGrain','shaderSharpen','shaderVignette','shaderExposure','shaderSaturation'].forEach(k => _clampSetting(k, 0, k === 'shaderGrain' ? 50 : k === 'shaderVignette' ? 70 : k === 'shaderExposure' || k === 'shaderSaturation' ? 150 : k === 'shaderBloom' ? 150 : 100));
if (settings.shaderExposure < 50) settings.shaderExposure = DEF.shaderExposure;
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
if (!['auto','low','medium','high'].includes(settings.stadiumDetail)) settings.stadiumDetail = DEF.stadiumDetail;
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
const _defaultKits = [
  { name: 'Синяя классика', c1: '#3a86ff', c2: '#ffffff', pat: 0 },
  { name: 'Оранжевый шторм', c1: '#ff7a1a', c2: '#ffffff', pat: 2 },
  { name: 'Неоновое пастбище', c1: '#b8ff3d', c2: '#15211b', pat: 4 }
];
if (!Array.isArray(settings.kitTemplates) || !settings.kitTemplates.length) settings.kitTemplates = _defaultKits.map(x => Object.assign({}, x));
settings.kitTemplates = settings.kitTemplates.slice(0, 8).map((x, i) => ({ name: String(x && x.name || ('Комплект ' + (i + 1))).slice(0, 24), c1: /^#[0-9a-f]{6}$/i.test(x && x.c1 || '') ? x.c1 : _defaultKits[i % _defaultKits.length].c1, c2: /^#[0-9a-f]{6}$/i.test(x && x.c2 || '') ? x.c2 : '#ffffff', pat: clamp(Number(x && x.pat) || 0, 0, 4) }));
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
  if (!__cbStorageWritable) return;
  if (Date.now() - saveWarnAtV50 < 60000) return; saveWarnAtV50 = Date.now();
  let el = document.getElementById('cbSaveWarn');
  if (!el) { el = document.createElement('div'); el.id = 'cbSaveWarn'; el.setAttribute('role', 'alert');
    el.style.cssText = 'position:fixed;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);z-index:99999;max-width:min(92vw,520px);padding:12px 16px;border-radius:12px;background:#7a1020;color:#fff;font:600 14px/1.4 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.5);text-align:center';
    document.body.appendChild(el); }
  el.textContent = 'Не удалось сохранить прогресс: память браузера заполнена или недоступна. Сделай экспорт сохранения в настройках и освободи место.';
  el.style.display = 'block'; clearTimeout(el._t); el._t = setTimeout(() => { el.style.display = 'none'; }, 9000);
}
function save() { clearTimeout(saveT); saveT = setTimeout(() => {
  const payload = JSON.stringify(settings);
  if (!__cbStorageWritable) {
    try { const h = window.CowballV2Hook; if (h && h.onSave) h.onSave(payload); } catch (_) {}
    return;
  }
  try { localStorage.setItem('cowball', payload); window.__cowballSaveFailed = false; try { const h = window.CowballV2Hook; if (h && h.onSave) h.onSave(payload); } catch (_) {} return; } catch (e) { var firstErr = e; }
  // Most likely the quota is full because of the safety copies: drop them (the main save is what matters) and retry once.
  try { SAVE_SAFETY_KEYS_V50.forEach(k => localStorage.removeItem(k)); localStorage.setItem('cowball', payload); window.__cowballSaveFailed = false; try { const h = window.CowballV2Hook; if (h && h.onSave) h.onSave(payload); } catch (_) {} return; } catch (e2) { window.__cbLog && window.__cbLog(e2); }
  try { const h = window.CowballV2Hook; if (h && h.onSave) h.onSave(payload); } catch (_) {}   // v51: IndexedDB mirror still keeps the save when localStorage is full
  warnSaveFailedV50(firstErr);
}, 150); }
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
const TIMES = [60, 90, 180];
const PRESETS = { low: { pr: 1.0, crowd: 0, parts: 1 }, med: { pr: 1.0, crowd: 1, parts: 1 }, high: { pr: 1.15, crowd: 2, parts: 2 }, ultra: { pr: 1.35, crowd: 2, parts: 2 } };
if (!settings._gfxDefaultsAppliedV40) {
  settings.gfx = IS_TOUCH ? 'med' : 'high'; settings.res = 100; settings.dynamicRes = true; settings.powerSave = false; settings.shaderFXAA = true;
  settings._gfxDefaultsAppliedV40 = true; save();
} else {
  if (!['min','low','med','high','ultra','auto','custom'].includes(settings.gfx)) settings.gfx = IS_TOUCH ? 'med' : 'high';
  settings.res = clamp(Number(settings.res) || 100, 100, 150);
  if (typeof settings.dynamicRes !== 'boolean') settings.dynamicRes = true;
}
if (!settings._sharpResV62) {
  settings.res = 100;
  settings.shaderFXAA = true;
  settings.dynamicRes = true;
  settings._adaptivePerformanceV45 = true;
  settings._sharpResV62 = true;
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
const gfxLevel = () => settings.gfx === 'auto' ? (IS_TOUCH ? 'med' : 'high') : settings.gfx === 'min' ? 'low' : settings.gfx === 'custom' ? 'med' : settings.gfx;
const isPostFXEnabledV80 = () => !__cbIsSoftwareGl && !!settings.shaderFXV36 && gfxLevel() !== 'low' && !settings.powerSave;
const effCrowd = () => settings.powerSave && settings.crowd < 0 ? 1 : (settings.crowd >= 0 ? settings.crowd : PRESETS[gfxLevel()].crowd);
const effParts = () => settings.powerSave ? Math.min(1, settings.parts >= 0 ? settings.parts : PRESETS[gfxLevel()].parts) : (settings.parts >= 0 ? settings.parts : PRESETS[gfxLevel()].parts);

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

// ================== Звук (процедурный движок) ==================
const Audio_ = (() => {
  let ctx = null, master, comp, busM, busS, busC, verbIn, brown, white, crowdGain;
  let crowdBase = 0, crowdTarget = 0, swellT = 0, mus = null, musTimer = null;
  const vol = k => clamp((settings[k] || 0) / 100, 0, 1);

  function makeBrown(sec) {
    const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let last = 0;
    for (let i = 0; i < n; i++) { last = (last + 0.02 * (_fxRandV72() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
    return b;
  }
  function makeWhite(sec) {
    const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = _fxRandV72() * 2 - 1;
    return b;
  }
  function makeIR(sec, decay) {
    const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (_fxRandV72() * 2 - 1) * Math.pow(1 - i / n, decay); }
    return b;
  }
  
// v15: расширенный набор плавных празднований, поверх исходной анимации.
const _cowAnimCelebrationsV15 = cowAnimExtra;
cowAnimExtra = function(c, spd, dt) {
  _cowAnimCelebrationsV15(c, spd, dt);
  if (state !== 'goal' || !c || c.team !== lastScorer) return;
  const t = Math.max(0, goalT), isStar = c === celeb;
  if (c.celebrationV15 == null && isStar) c.celebrationV15 = Math.floor(_simNext() * 8);
  const type = isStar ? (c.celebrationV15 || 0) : ((Math.abs(c.lk || 0) + (score[0] + score[1])) % 8 | 0);
  const wave = Math.sin(t * 0.19 + (c.lk || 0) * 0.8);
  const hop = Math.max(0, Math.sin(t * (type === 1 ? 0.24 : 0.15) + (isStar ? 0 : (c.lk || 0)))) ;
  c.celebrationLiftV15 = 0;
  if (type === 0) { // руки в стороны / раскрытая грудь
    c.body.rotation.z -= 0.12 + hop * 0.08; c.head.rotation.z -= 0.12;
    c.legs.forEach((l,i)=>{ l.rotation.z += (i<2 ? -1 : 1) * 0.12 * hop; });
  } else if (type === 1) { // повторные прыжки
    c.hopY = Math.max(c.hopY || 0, hop * 0.72); c.body.rotation.z -= 0.12 * hop;
    c.legs.forEach((l,i)=>{ l.rotation.z += (i%2 ? -1 : 1) * hop * 0.22; });
  } else if (type === 2) { // разворот и круг
    c.body.rotation.y += Math.sin(t * 0.055) * 0.65; c.body.rotation.z -= 0.08;
    c.tail.rotation.x += wave * 0.35;
  } else if (type === 3) { // имитация коленного скольжения
    const slide = Math.min(1, t / 18) * (t < 58 ? 1 : Math.max(0, 1 - (t - 58) / 24));
    c.body.rotation.z -= 0.42 * slide; c.body.rotation.x += 0.18 * slide;
    c.legs.forEach((l,i)=>{ l.rotation.z += (i < 2 ? 0.48 : -0.18) * slide; });
  } else if (type === 4) { // указывает на трибуны
    c.body.rotation.z -= 0.16 + hop * 0.05; c.body.rotation.y += Math.sin(t * 0.035) * 0.18;
    c.head.rotation.z -= 0.22;
  } else if (type === 5) { // победный танец
    c.body.rotation.z += wave * 0.22; c.body.rotation.y += Math.sin(t * 0.08) * 0.35;
    c.legs.forEach((l,i)=>{ l.rotation.z += Math.sin(t * 0.16 + i * Math.PI / 2) * 0.32; });
  } else if (type === 6) { // поклон / благодарность
    c.body.rotation.z += 0.22 * Math.min(1, t / 16) * (t < 45 ? 1 : Math.max(0, 1 - (t - 45) / 28));
    c.head.rotation.z += 0.2; c.tail.rotation.x += wave * 0.12;
  } else { // бег к партнёрам и лёгкие подпрыгивания
    c.body.rotation.z -= 0.1 + hop * 0.06; c.hopY = Math.max(c.hopY || 0, hop * 0.35);
    c.legs.forEach((l,i)=>{ l.rotation.z += Math.sin(t * 0.18 + i * Math.PI) * 0.26; });
  }
  if (c.arms && c.arms.length) c.arms.forEach((a,i)=>{ a.rotation.x += Math.sin(t * 0.17 + i * Math.PI) * 0.55; a.rotation.z += (i ? 1 : -1) * (0.25 + hop * 0.3); });
};
const _goalCelebrationV15 = goal;
goal = function(team) {
  _goalCelebrationV15(team);
  if (celeb) celeb.celebrationV15 = Math.floor(_simNext() * 8);
  cows.forEach(c => { if (c.team === team) { c.celebrationStartV15 = clock; } });
};

let busMDelayIn = null;
function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { ctx = new AC(); } catch (e) { ctx = null; return; }
    comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.2;
    master = ctx.createGain(); master.connect(comp); comp.connect(ctx.destination);
    busM = ctx.createGain(); busS = ctx.createGain(); busC = ctx.createGain();
    busM.connect(master); busS.connect(master); busC.connect(master);
    busMDelayIn = ctx.createGain(); busMDelayIn.gain.value = 0.22;
    if (ctx.createDelay && ctx.createStereoPanner) {
      const dL = ctx.createDelay(1.0), dR = ctx.createDelay(1.0), fbL = ctx.createGain(), fbR = ctx.createGain(), lpD = ctx.createBiquadFilter(), panL = ctx.createStereoPanner(), panR = ctx.createStereoPanner();
      dL.delayTime.value = 0.24; dR.delayTime.value = 0.36; fbL.gain.value = 0.34; fbR.gain.value = 0.28; lpD.type = 'lowpass'; lpD.frequency.value = 2600;
      panL.pan.value = -0.55; panR.pan.value = 0.55;
      busMDelayIn.connect(lpD); lpD.connect(dL); lpD.connect(dR);
      dL.connect(fbL); fbL.connect(dR); dR.connect(fbR); fbR.connect(dL);
      dL.connect(panL); dR.connect(panR); panL.connect(busM); panR.connect(busM);
    }
    const conv = ctx.createConvolver(); conv.buffer = makeIR(1.6, 2.6);
    verbIn = ctx.createGain(); verbIn.gain.value = 0.25; verbIn.connect(conv); conv.connect(master);
    brown = makeBrown(3); white = makeWhite(1);
    startCrowd(); applyVolumes();
  }
  function applyVolumes() {
    if (!ctx) return; const t = ctx.currentTime;
    master.gain.setTargetAtTime(Math.pow(vol('vMaster'), 1.4), t, 0.05);
    busM.gain.setTargetAtTime(vol('vMusic') * 0.9 * (settings.musicEnabled ? 1 : 0), t, 0.05);
    busS.gain.setTargetAtTime(vol('vSfx'), t, 0.05);
    busC.gain.setTargetAtTime(vol('vCrowd'), t, 0.05);
  }
  function startCrowd() {
    const src = ctx.createBufferSource(); src.buffer = brown; src.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 650; bp.Q.value = 0.35;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
    crowdGain = ctx.createGain(); crowdGain.gain.value = 0;
    src.connect(bp); bp.connect(lp); lp.connect(crowdGain); crowdGain.connect(busC); crowdGain.connect(verbIn);
    src.start();
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.23; const lg = ctx.createGain(); lg.gain.value = 0.02;
    lfo.connect(lg); lg.connect(crowdGain.gain); lfo.start();
    if (!window.__cbCrowdTimer) window.__cbCrowdTimer = setInterval(() => { if (crowdGain && ctx) crowdGain.gain.setTargetAtTime(crowdTarget, ctx.currentTime, 0.4); }, 250);   // v50: never more than one
  }
  // level 0..1 — «накал» на трибунах; 0 — тишина (меню)
  function crowd(level) { crowdBase = level <= 0 ? 0 : 0.03 + 0.17 * level; if (Date.now() > swellT) crowdTarget = crowdBase; }
  function swell(a, dur) { crowdTarget = Math.max(crowdBase, a); swellT = Date.now() + dur * 1000; setTimeout(() => { if (Date.now() >= swellT - 20) crowdTarget = crowdBase; }, dur * 1000 + 40); }

  function route(node, pan, wet) {
    let n = node;
    if (pan !== undefined && pan !== 0 && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); n.connect(p); n = p; }
    n.connect(busS);
    if (wet) { const w = ctx.createGain(); w.gain.value = wet; n.connect(w); w.connect(verbIn); }
  }
  function tone(type, f0, f1, dur, v, pan, wet, delay, attack) {
    if (!ctx) return; const t = ctx.currentTime + (delay || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (attack || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); route(g, pan, wet); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, v, f, q, type, pan, wet, delay) {
    if (!ctx) return; const t = ctx.currentTime + (delay || 0), s = ctx.createBufferSource(); s.buffer = white;
    const bp = ctx.createBiquadFilter(); bp.type = type || 'bandpass'; bp.frequency.value = f; bp.Q.value = q || 1;
    const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(bp); bp.connect(g); route(g, pan, wet); s.start(t, _fxRandV72() * 0.4); s.stop(t + dur + 0.05);
  }
  const sfx = {
    kick(power, pan) { if (!ctx) return; power = power || 0.5; tone('sine', 170 + power * 70, 46, 0.14, 0.45 + 0.35 * power, pan, 0.12); noise(0.05, 0.22 + 0.2 * power, 1800, 0.8, 'bandpass', pan); },
    pass(power, pan) { if (!ctx) return; power = clamp(power || 0.45, 0.2, 1); tone('triangle', 235 + power * 65, 82, 0.095, 0.24 + power * 0.16, pan, 0.12); noise(0.035, 0.12 + power * 0.06, 1550, 1.25, 'bandpass', pan, 0.08, 0.012); },
    shot(power, pan) { if (!ctx) return; power = clamp(power || 0.7, 0.2, 1); tone('sine', 215 + power * 80, 42, 0.2, 0.44 + power * 0.28, pan, 0.2); noise(0.065, 0.2 + power * 0.16, 2250, 0.9, 'bandpass', pan, 0.18); tone('triangle', 760, 210, 0.13, 0.11 + power * 0.07, pan, 0.12, 0.018); },
    receive(pan) { if (!ctx) return; noise(0.035, 0.16, 980, 1.4, 'bandpass', pan, 0.12); tone('triangle', 165, 105, 0.07, 0.16, pan, 0.12); },
    footstep(pan, run) { if (!ctx) return; const k = clamp(run || 0.5, 0.2, 1); noise(0.045, 0.05 + k * 0.045, 240 + k * 180, 0.85, 'lowpass', pan, 0.04); tone('sine', 94 + k * 24, 52, 0.055, 0.055 + k * 0.035, pan, 0.025); },
    glove(pan) { if (!ctx) return; noise(0.075, 0.2, 490, 0.85, 'lowpass', pan, 0.16); tone('sine', 145, 68, 0.1, 0.15, pan, 0.1); },
    net(pan, speed) { if (!ctx) return; const k = clamp((speed || 4) / 18, 0.2, 1); noise(0.19, 0.07 + k * 0.09, 1650, 2.1, 'bandpass', pan, 0.3); tone('sine', 470 + k * 180, 225, 0.17, 0.06 + k * 0.08, pan, 0.3); },
    bodyHit(pan) { if (!ctx) return; noise(0.085, 0.12, 420, 0.75, 'lowpass', pan, 0.12); tone('sine', 120, 54, 0.11, 0.15, pan, 0.08); },
    coinToss() { if (!ctx) return; tone('sine', 1100, 1750, 0.07, 0.1, 0, 0.15); tone('triangle', 1550, 720, 0.17, 0.12, 0, 0.22, 0.075); tone('sine', 820, 1180, 0.08, 0.075, 0, 0.16, 0.19); },
    handshake() { if (!ctx) return; noise(0.06, 0.055, 750, 1.2, 'bandpass', 0, 0.08); tone('triangle', 280, 205, 0.08, 0.055, 0, 0.05, 0.035); },
    moo(len, pitch, v, pan) {
      if (!ctx) return; len = len || 0.6; pitch = pitch || 140; v = v || 0.2;
      const t = ctx.currentTime, o = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'sawtooth'; o2.type = 'square';
      o.frequency.setValueAtTime(pitch * 1.25, t); o.frequency.exponentialRampToValueAtTime(pitch * 0.7, t + len);
      o2.frequency.setValueAtTime(pitch * 0.63, t); o2.frequency.exponentialRampToValueAtTime(pitch * 0.35, t + len);
      f.type = 'lowpass'; f.frequency.value = 650; f.Q.value = 4;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(f); o2.connect(f); f.connect(g); route(g, pan, 0.2); o.start(t); o2.start(t); o.stop(t + len + 0.05); o2.stop(t + len + 0.05);
    },
    bzz(len, v, pan) {
      if (!ctx) return; len = len || 0.45; v = v || 0.16;
      const t = ctx.currentTime, o = ctx.createOscillator(), am = ctx.createOscillator(), amg = ctx.createGain(), g1 = ctx.createGain(), env = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(95, t + len);
      am.frequency.value = 42; amg.gain.value = 0.5; g1.gain.value = 0.5; am.connect(amg); amg.connect(g1.gain);
      env.gain.setValueAtTime(0.0001, t); env.gain.exponentialRampToValueAtTime(v, t + 0.04); env.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g1); g1.connect(env); route(env, pan, 0.15); o.start(t); am.start(t); o.stop(t + len + 0.05); am.stop(t + len + 0.05);
    },
    creature(kind, big, pan) { if (kind === 'beetle') this.bzz(big ? 0.9 : 0.4, big ? 0.22 : 0.14, pan); else this.moo(big ? 1.0 : 0.35, big ? 120 : 160, big ? 0.28 : 0.12, pan); },
    whistle(len) {
      if (!ctx) return; len = len || 0.45; const t = ctx.currentTime, g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.11, t + 0.03); g.gain.setValueAtTime(0.11, t + Math.max(0.04, len - 0.06)); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 32; lg.gain.value = 55; lfo.connect(lg);
      [2480, 2560].forEach(fr => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = fr; lg.connect(o.frequency); o.connect(g); o.start(t); o.stop(t + len + 0.02); });
      lfo.start(t); lfo.stop(t + len + 0.02); route(g, 0, 0.35);
    },
    horn() {
      if (!ctx) return; const t = ctx.currentTime, g = ctx.createGain(), f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 900; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.08); g.gain.setValueAtTime(0.16, t + 1.0); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
      [110, 164.8, 220].forEach(fr => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.connect(f); o.start(t); o.stop(t + 1.55); });
      f.connect(g); route(g, 0, 0.4);
    },
    post(pan) { tone('sine', 920, 880, 0.55, 0.35, pan, 0.4); noise(0.2, 0.2, 3200, 4, 'bandpass', pan, 0.3); },
    save(pan) { noise(0.12, 0.35, 700, 1.2, 'bandpass', pan, 0.15); tone('sine', 120, 70, 0.12, 0.3, pan); },
    cross(pan) { noise(0.2, 0.12, 1250, 0.75, 'bandpass', pan, 0.25); tone('triangle', 380, 760, 0.22, 0.12, pan, 0.18); },
    bounce(pan, impact) { const v = clamp(impact || 0.35, 0.12, 0.55); tone('triangle', 190 + v * 110, 72, 0.12, 0.12 + v * 0.24, pan, 0.08); },
    tackle(pan) { noise(0.075, 0.22, 950, 1.1, 'bandpass', pan, 0.08); tone('sine', 125, 62, 0.11, 0.18, pan); },
    goal(pan) { [523, 659, 784].forEach((f, i) => tone('triangle', f, f * 1.01, 0.48, 0.13, pan, 0.24, i * 0.11)); },
    pick() { [660, 880, 1320].forEach((f, i) => tone('triangle', f, f, 0.18, 0.18, 0, 0.3, i * 0.07)); },
    bell() { [800, 1500, 2230].forEach((f, i) => tone('sine', f, f * 0.998, 1.3, 0.16 / (i + 1), 0, 0.5)); },
    ui() { tone('triangle', 560, 700, 0.07, 0.12); },
    back() { tone('triangle', 420, 330, 0.08, 0.1); },
    beep(final) { tone('sine', final ? 880 : 440, final ? 880 : 440, final ? 0.35 : 0.14, 0.18); },
    anthem() { [392, 494, 587, 659].forEach((f, i) => tone('triangle', f, f, 1.2, 0.055, 0, 0.28, i * 0.25, 0.22)); },
    kickoff() { this.whistle(0.62); },
    cheer(a, dur) { swell(a || 0.4, dur || 2.5); },
    ooh() { swell(0.28, 1.2); }
  };

  // ---- Музыка: многоголосный процедурный движок + стерео-дилей ----
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function mnote(type, m, t, dur, v, lp, atk, detuneCents, sendDelay) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = mtof(m);
    if (detuneCents) o.detune.value = detuneCents;
    let n = o;
    if (lp) {
      const f = ctx.createBiquadFilter(); f.type = 'lowpass';
      f.frequency.setValueAtTime(Math.min(7200, lp * 1.45), t);
      f.frequency.exponentialRampToValueAtTime(Math.max(140, lp * 0.72), t + dur);
      f.Q.value = 1.2; o.connect(f); n = f;
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + (atk || 0.012));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(g); g.connect(busM);
    if (sendDelay && busMDelayIn) g.connect(busMDelayIn);
    o.start(t); o.stop(t + dur + 0.06);
  }
  function mkick(t, v) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(148, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.16);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g); g.connect(busM); o.start(t); o.stop(t + 0.24);
  }
  function mnoise(t, dur, v, f, type) {
    const s = ctx.createBufferSource(); s.buffer = white;
    const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f;
    const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(b); b.connect(g); g.connect(busM);
    s.start(t, _fxRandV72() * 0.4); s.stop(t + dur + 0.05);
  }
  function playStep(mode, step, t, trackId) {
    const song = MUSIC_LIBRARY[trackId] || MUSIC_LIBRARY.fc27_kickoff || MUSIC_LIBRARY.sunset;
    const phrase = Math.floor(step / 64) % 2, bar = Math.floor(step / 16) % 4, s = step % 16;
    const ch = song.chords[bar], sp = 60 / song.bpm / 4;
    const isUcl = document.documentElement.classList.contains('th-ucl');
    const isWorld = document.documentElement.classList.contains('th-world');
    const padW = isWorld ? 'triangle' : (song.padWave || 'triangle');
    const bassPat = song.bassPat || [0, 3, 6, 8, 11, 14];
    const arpPat = song.arpPat || [0, 1, 2, 1];
    const isFc27 = String(trackId || '').startsWith('fc27_');
    if (mode === 'match' || isFc27) {
      if (s % 4 === 0 || (isFc27 && bar === 3 && s === 14)) mkick(t, song.kick * (s % 4 === 0 ? 1 : 0.72));
      if (song.snare.indexOf(s) >= 0) {
        mnoise(t, 0.13, 0.15, 2100, 'bandpass');
        if (isFc27) mnoise(t, 0.05, 0.08, 4200, 'bandpass');
      }
      if (song.hats && (s % 2 === 1 || (isFc27 && s % 4 === 2))) mnoise(t, s % 4 === 2 ? 0.048 : 0.028, s % 4 === 2 ? 0.075 : 0.045, 7600, 'highpass');
      if (bassPat.indexOf(s) >= 0) {
        const octJump = (isFc27 && (s === 6 || s === 14)) ? -12 : -24;
        mnote(song.bassWave, ch[0] + octJump, t, sp * 2.1, song.bass, 480, 0.008);
        if (s === 0 || s === 8) mnote('sine', ch[0] - 24, t, sp * 2.8, song.bass * 0.55, 280, 0.006);
      }
      if (s % 2 === 0) {
        const arpIdx = arpPat[((s / 2) + phrase) % arpPat.length] % ch.length;
        const arp = ch[arpIdx] + (s >= 8 ? 24 : 12);
        mnote(isUcl ? 'triangle' : song.leadWave, arp, t, sp * 1.65, song.lead * 0.85, 3400, 0.01, -5, true);
        if (isFc27) mnote(song.leadWave, arp, t, sp * 1.4, song.lead * 0.52, 3200, 0.014, 6, true);
      }
      if (song.pad && (s === 0 || s === 8)) ch.forEach(m => mnote(padW, m + 12, t, sp * 7.6, song.pad * 0.54, 1550, 0.09, 0, true));
    } else {
      if (s === 0 || (mode === 'tour' && s === 8)) mkick(t, song.kick);
      if (mode === 'tour' && (s === 10 || (bar === 3 && s === 14))) mkick(t, song.kick * 0.62);
      if (song.hats && s % 2 === 1) mnoise(t, 0.032, s % 4 === 2 ? 0.055 : 0.025, 7200, 'highpass');
      if (song.snare.indexOf(s) >= 0) mnoise(t, 0.075, 0.08, 2200, 'bandpass');
      if (s === 0) {
        ch.forEach(m => mnote(padW, m, t, sp * 14.5, song.pad * 0.82, 1080, 0.42, 0, true));
        mnote('sine', ch[0] - 24, t, sp * 8, song.bass, 280, 0.02);
        mnote('triangle', ch[2 % ch.length] + 12, t, sp * 6, song.pad * 0.48, 1600, 0.18, 5, true);
      }
      if (s % 4 === 0) mnote(song.leadWave, ch[arpPat[(s / 4 + phrase) % arpPat.length] % ch.length] + 12, t, sp * 3.1, song.lead, 2800, 0.012, 0, true);
      if (phrase === 1 && (s === 6 || s === 14)) mnote('sine', ch[1 % ch.length] + 24, t, sp * 1.8, song.lead * 0.65, 3400, 0.02, 0, true);
    }
  }
  function sched() {
    if (!mus || !ctx) return;
    const song = MUSIC_LIBRARY[mus.track] || MUSIC_LIBRARY.fc27_kickoff || MUSIC_LIBRARY.sunset;
    while (mus.next < ctx.currentTime + 0.2) { playStep(mus.mode, mus.step, mus.next, mus.track); mus.next += 60 / song.bpm / 4; mus.step = (mus.step + 1) % 128; }
  }
  const music = {
    play(mode) {
      const slot = ({ menu:'musicMenu', tour:'musicTour', match:'musicMatch' })[mode] || 'musicMenu';
      const fallback = ({ musicMenu:'fc27_kickoff', musicTour:'fc27_golden', musicMatch:'fc27_kickoff' })[slot], track = MUSIC_LIBRARY[settings[slot]] ? settings[slot] : fallback;
      if (!settings.musicEnabled) { mus = null; return false; }
      if (!ctx || ctx.state !== 'running') return false;
      const changed = !mus || mus.mode !== mode || mus.track !== track;
      if (!changed) return true;
      mus = { mode, track, step: 0, next: ctx.currentTime + 0.12 }; if (!musTimer) musTimer = setInterval(sched, 60);
      return true;
    },
    stop() { mus = null; },
    duck(sec) { if (!ctx) return; const t = ctx.currentTime, v = vol('vMusic') * 0.9 * (settings.musicEnabled ? 1 : 0); busM.gain.cancelScheduledValues(t); busM.gain.setTargetAtTime(v * 0.2, t, 0.05); busM.gain.setTargetAtTime(v, t + sec, 0.4); }
  };
  return { init, applyVolumes, crowd, swell, sfx, music, ok: () => !!ctx, get ctx() { return ctx; } };
})();
const SFX = Audio_.sfx;

// ================== Three.js: сцена ==================
function createWebGLRendererV81(canvasEl) {
  const keepBuf = !!__cbIsSoftwareGl;
  const attempts = [
    { canvas: canvasEl, antialias: !__cbIsSoftwareGl, powerPreference: 'high-performance', alpha: false, preserveDrawingBuffer: keepBuf },
    { canvas: canvasEl, antialias: false, powerPreference: 'default', alpha: false, preserveDrawingBuffer: keepBuf },
    { canvas: canvasEl, antialias: false, alpha: false, preserveDrawingBuffer: keepBuf, failIfMajorPerformanceCaveat: false },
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
window.CowballV2Hook = window.CowballV2Hook || {}; window.CowballV2Hook.renderer = renderer;   // v51: Phase 1 bridge (profiler reads renderer.info)
renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = __cbIsSoftwareGl ? THREE.ACESFilmicToneMapping : THREE.LinearToneMapping; renderer.toneMappingExposure = __cbIsSoftwareGl ? 1.08 : 1.02;
if (renderer.domElement) {
  renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); }, false);
  renderer.domElement.addEventListener('webglcontextrestored', () => { try { applyRes(); applyGfxQuality(); } catch (_) {} }, false);
}
// Качественные real-time тени от направленного света (на программном WebGL отключаем тяжёлые теневые карты).
renderer.shadowMap.enabled = !__cbIsSoftwareGl; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = !__cbIsSoftwareGl; let shadowTick = 0;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
let _dynResV76 = 1, renderScale = 1, camF = 1, _autoPerfTierV59 = 0, _autoShadowRateV59 = 0, _autoCrowdMulV59 = 1, _autoPartScaleV59 = 1;
const computePR = () => __cbIsSoftwareGl ? 1 : Math.max(1.0, Math.min(window.devicePixelRatio || 1, PRESETS[gfxLevel()].pr, IS_TOUCH ? 1.15 : 1.35) * (Math.max(100, Number(settings.res) || 100) / 100));
let _appliedPixelRatioV33 = 0, _appliedWidthV33 = 0, _appliedHeightV33 = 0;
let _opaqueMenuRendered = false;
function applyRes() { _opaqueMenuRendered = false; renderScale = 1; const pr = computePR(); const w = Math.max(1, Math.round(window.innerWidth)), h = Math.max(1, Math.round(window.innerHeight)); if (Math.abs(pr - _appliedPixelRatioV33) > 0.01) { renderer.setPixelRatio(pr); _appliedPixelRatioV33 = pr; _appliedWidthV33 = _appliedHeightV33 = 0; } if (w !== _appliedWidthV33 || h !== _appliedHeightV33) { renderer.setSize(w, h, false); _appliedWidthV33 = w; _appliedHeightV33 = h; } }
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a1020);
scene.fog = new THREE.Fog(0x0a1020, 60, 150);
const camera = new THREE.PerspectiveCamera(50, 2, 0.1, 240);
const hemi = new THREE.HemisphereLight(0xffffff, 0x36552b, 1.05); scene.add(hemi);
const dirL = new THREE.DirectionalLight(0xfff6e2, 0.98); dirL.position.set(-12, 24, 13);
dirL.target.position.set(0, 0, 0); dirL.target.userData.isLightTarget = true; scene.add(dirL.target);
const _sunDirV60 = new THREE.Vector3(-0.56, 0.64, -0.52).normalize();
const _shadowRigTmpV67 = { lightPos: [0, 0, 0], left: -24, right: 24, top: 18, bottom: -18, near: 6, far: 100 };
let _shadowFocusXV73 = 0, _shadowFocusZV73 = 0;
const computePitchShadowBoundsV61 = (sc, hwIn, hdIn) => {
  const s = Number.isFinite(sc) ? Math.max(0.65, Math.min(2.5, sc)) : 1;
  const hw = Number.isFinite(hwIn) ? hwIn : 19, hd = Number.isFinite(hdIn) ? hdIn : 10.75;
  if (window.CowballPhysicsV47 && typeof window.CowballPhysicsV47.computeDirectionalShadowRig === 'function') {
    return window.CowballPhysicsV47.computeDirectionalShadowRig([_sunDirV60.x, _sunDirV60.y, _sunDirV60.z], hw, hd, s, _shadowRigTmpV67);
  }
  const rx = (hw + 5.0) * s, rz = (hd + 5.0) * s;
  return { lightPos: [-28 * s, 32 * s, -26 * s], left: -rx, right: rx, top: rz, bottom: -rz, near: 8, far: Math.round(92 * s) };
};
function applyPitchShadowBoundsV61(focusX, focusZ, force) {
  if (!dirL || !dirL.shadow || !dirL.shadow.camera) return false;
  const s = (typeof fieldVisualScale !== 'undefined' && Number.isFinite(fieldVisualScale)) ? Math.max(0.65, Math.min(2.5, fieldVisualScale)) : 1;
  const isForce = !!force || focusX === undefined;
  const fx = Number.isFinite(focusX) ? clamp(focusX, -15 * s, 15 * s) : _shadowFocusXV73;
  const fz = Number.isFinite(focusZ) ? clamp(focusZ, -8.5 * s, 8.5 * s) : _shadowFocusZV73;
  const sdx = fx - _shadowFocusXV73, sdz = fz - _shadowFocusZV73;
  if (!isForce && sdx * sdx + sdz * sdz < 0.1225) return false;
  _shadowFocusXV73 = fx; _shadowFocusZV73 = fz;
  const isWide = state === 'menu' || state === 'outro' || state === 'ready';
  const b = computePitchShadowBoundsV61(s, isWide ? 18.2 : 14.0, isWide ? 11.0 : 9.2);
  const mapSz = Math.max(512, dirL.shadow.mapSize ? dirL.shadow.mapSize.x : 1024);
  const spanW = Math.max(8, (b.right || 20) - (b.left || -20));
  const texel = spanW / mapSz;
  const snapX = Math.round(fx / texel) * texel;
  const snapZ = Math.round(fz / texel) * texel;
  if (b.lightPos) dirL.position.set(snapX + b.lightPos[0], b.lightPos[1], snapZ + b.lightPos[2]);
  if (dirL.target) { dirL.target.position.set(snapX, 0, snapZ); dirL.target.updateMatrixWorld(); }
  dirL.updateMatrixWorld();
  const cam = dirL.shadow.camera;
  cam.left = b.left; cam.right = b.right; cam.top = b.top; cam.bottom = b.bottom; cam.near = b.near; cam.far = b.far;
  cam.updateProjectionMatrix();
  return true;
}
dirL.castShadow = !__cbIsSoftwareGl; dirL.shadow.mapSize.set(IS_TOUCH ? 1024 : 2048, IS_TOUCH ? 1024 : 2048);
applyPitchShadowBoundsV61(0, 0, true);
dirL.shadow.bias = -0.00018; dirL.shadow.normalBias = 0.024; dirL.shadow.radius = IS_TOUCH ? 1.4 : 1.55;
scene.add(dirL);
const rimL = new THREE.DirectionalLight(0xdbeaff, 0.28); rimL.position.set(14, 14, -18); rimL.castShadow = false; scene.add(rimL);
const stadiumSpots = [];
[[-30, -(FH * S / 2 + 9)], [30, -(FH * S / 2 + 9)], [-30, FH * S / 2 + 9], [30, FH * S / 2 + 9]].forEach(([x,z], i) => {
  const light = new THREE.SpotLight(i % 2 ? 0xffefd0 : 0xfff7e6, 0, 86, Math.PI / 3.8, 0.56, 1.35);
  light.position.set(x, 16.4, z); light.target.position.set(x * 0.16, 0, z * 0.12); light.target.userData.isLightTarget = true; light.castShadow = false;
  scene.add(light); scene.add(light.target); stadiumSpots.push(light);
});

const M = c => new THREE.MeshLambertMaterial({ color: c });
const MPBR = (c, opts) => __cbIsSoftwareGl
  ? new THREE.MeshLambertMaterial(Object.assign({ color: c }, opts && opts.map ? { map: opts.map } : {}, opts && opts.vertexColors ? { vertexColors: true } : {}))
  : new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.78, metalness: 0.06 }, opts || {}));
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const BX = (w, h, d) => new THREE.BoxGeometry(w, h, d);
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
    tx.anisotropy = __cbIsSoftwareGl ? 1 : Math.min(opts.aniso || 16, renderer.capabilities.getMaxAnisotropy());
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
    c.setHex(parts[pi].color);
    const cr = c.r, cg = c.g, cb = c.b;
    for (let i = off, j = 0, end = off + len; i < end; i += 3, j += 3) {
      col[i] = cr; col[i + 1] = cg; col[i + 2] = cb;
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

// ================== Время суток, солнце, PMREM-отражения и погода ==================
const ENVS = {
  day:   { bg: 0x86caff, hemiS: 0xd8eeff, hemiG: 0x163d1c, hemiI: 0.50, dirC: 0xfff4da, dirI: 1.34, rimC: 0xd0ecff, rimI: 0.38, lamp: 0.0, pitch: 0.92, ground: 0x18421f },
  dusk:  { bg: 0xd47652, hemiS: 0xf48b68, hemiG: 0x142019, hemiI: 0.42, dirC: 0xff8d4a, dirI: 1.62, rimC: 0xffbe88, rimI: 0.64, lamp: 0.88, pitch: 0.88, ground: 0x102317 },
  night: { bg: 0x050b1c, hemiS: 0x5c84d6, hemiG: 0x0b1610, hemiI: 0.36, dirC: 0xdcecff, dirI: 0.82, rimC: 0xa6d4ff, rimI: 0.68, lamp: 1.28, pitch: 0.88, ground: 0x08130e }
};
const SUN_PRESETS_V60 = {
  day:   { dir: [-0.64, 0.38, -0.66], sunC: 0xfff8e2, coronaC: 0xffd98a, glare: 0.96, scale: 12.6 },
  dusk:  { dir: [-0.78, 0.16, -0.60], sunC: 0xffb86a, coronaC: 0xff6b35, glare: 1.18, scale: 16.5 },
  night: { dir: [ 0.54, 0.56, -0.62], sunC: 0xdcecff, coronaC: 0x89b8ff, glare: 0.24, scale:  9.2 }
};
const _envTmpC = new THREE.Color(), _envMixC = new THREE.Color();
const _sunWorldPosV60 = new THREE.Vector3(), _sunCamFwdV60 = new THREE.Vector3(), _sunNdcV60 = new THREE.Vector3();
const furWeaveBumpTexV60 = (() => {
  const s = 128, c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, s, s);
  for (let y = 0; y < s; y += 2) {
    for (let x = 0; x < s; x += 4) {
      const v = 114 + (((x * 13 + y * 29) & 31) % 28);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(x + ((y >> 1) & 1) * 2, y, 2, 1);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2);
  t.encoding = THREE.LinearEncoding; t.generateMipmaps = true;
  return t;
})();
const SKY = { day: { top: 0x1d68d8, mid: 0x62b6ff, h: 0xd4ecff }, dusk: { top: 0x262968, mid: 0xd15d7c, h: 0xffa463 }, night: { top: 0x030714, mid: 0x0b1636, h: 0x1f3366 } };
const skyCv = document.createElement('canvas'); skyCv.width = 512; skyCv.height = 256;
const skyTex = new THREE.CanvasTexture(skyCv); skyTex.encoding = THREE.sRGBEncoding;
const skyCloudsImg = (() => {
  try {
    const im = new Image();
    im.onload = () => { if (typeof paintSky === 'function' && typeof curEnv !== 'undefined') paintSky(curEnv.tod, curEnv.weather); };
    im.src = window.__cbTexURL('sky-clouds');
    return im;
  } catch (_) { return null; }
})();
const cbSkyUniformsV64 = {
  uTopColor: { value: new THREE.Color(SKY.night.top) },
  uMidColor: { value: new THREE.Color(SKY.night.mid) },
  uHorizonColor: { value: new THREE.Color(SKY.night.h) },
  uScatterColor: { value: new THREE.Color(0x89b8ff) },
  uSunDir: { value: _sunDirV60 },
  uWind: { value: new THREE.Vector2(0.8, 0.3) },
  uTime: { value: 0 },
  uDuskMix: { value: 0 },
  uNightMix: { value: 1 },
  uCloudCover: { value: 0.48 },
  uHaze: { value: 0.14 },
  uLampGlow: { value: 1.0 },
  uFastMode: { value: __cbIsSoftwareGl ? 1.0 : 0.0 }
};
const cbSkyMatV64 = new THREE.ShaderMaterial({
  uniforms: cbSkyUniformsV64,
  vertexShader: `
    varying vec3 vWorldDir;
    void main() {
      vWorldDir = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 uTopColor;
    uniform vec3 uMidColor;
    uniform vec3 uHorizonColor;
    uniform vec3 uScatterColor;
    uniform vec3 uSunDir;
    uniform vec2 uWind;
    uniform float uTime;
    uniform float uDuskMix;
    uniform float uNightMix;
    uniform float uCloudCover;
    uniform float uHaze;
    uniform float uLampGlow;
    uniform float uFastMode;
    varying vec3 vWorldDir;

    float hash21(vec2 p) {
      p = fract(p * vec2(127.1, 311.7));
      p += dot(p, p + 34.43);
      return fract(p.x * p.y);
    }
    float vnoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash21(i + vec2(0.0, 0.0)), hash21(i + vec2(1.0, 0.0)), u.x),
        mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }
    float cloudFbm(vec2 p, float fastMode) {
      float f = 0.55 * vnoise(p);
      f += 0.28 * vnoise(p * 2.07 + vec2(13.1, 7.4));
      if (fastMode < 0.5) {
        f += 0.12 * vnoise(p * 4.19 + vec2(3.7, 19.2));
        f += 0.05 * vnoise(p * 8.31 + vec2(27.5, 5.1));
      }
      return f;
    }

    void main() {
      vec3 dir = normalize(vWorldDir);
      vec3 sunN = normalize(uSunDir);
      float elev = clamp(dir.y, -0.15, 1.0);
      float hBand = smoothstep(-0.04, 0.24, elev);
      float zBand = smoothstep(0.14, 0.88, elev);
      vec3 skyCol = mix(uHorizonColor, uMidColor, hBand);
      skyCol = mix(skyCol, uTopColor, zBand);

      float sunDot = max(dot(dir, sunN), 0.0);
      float horizonBelt = exp(-abs(elev) * 7.2);
      float mieBroad = pow(sunDot, 4.5) * mix(0.30, 0.78, uDuskMix) * (1.0 - 0.65 * uNightMix);
      float mieCore = pow(sunDot, 40.0) * mix(0.46, 0.96, uDuskMix) * (1.0 - 0.68 * uNightMix);
      skyCol += uScatterColor * (mieBroad * (0.45 + 0.55 * horizonBelt) + mieCore);

      // Stadium floodlight uplight haze near the arena horizon at dusk & night
      if (uLampGlow > 0.01) {
        float domeGlow = exp(-max(elev + 0.03, 0.0) * 5.2) * uLampGlow * 0.22;
        skyCol += mix(vec3(0.42, 0.56, 0.92), vec3(1.0, 0.72, 0.42), uDuskMix * 0.55) * domeGlow;
      }

      if (elev > 0.015) {
        vec2 windDir = normalize(uWind + vec2(0.15, 0.05));
        vec2 uvCloud = dir.xz / (elev + 0.22) * 1.18 + windDir * (uTime * 0.012);
        float cDensity = cloudFbm(uvCloud, uFastMode);
        float cDetail = vnoise(uvCloud * 2.4 - windDir * (uTime * 0.006));
        float cCombined = cDensity * 0.82 + cDetail * 0.18;
        float cloudShape = smoothstep(0.65 - uCloudCover * 0.36, 0.87 - uCloudCover * 0.16, cCombined);
        float horizonFade = smoothstep(0.015, 0.21, elev);
        cloudShape *= horizonFade * mix(0.86, 0.36, uNightMix);

        // Directional self-shadowing step toward sun azimuth (fast 2-octave tap)
        vec2 sunStep = normalize(sunN.xz + vec2(0.012, 0.008)) * 0.06;
        float cShadowTap = cloudFbm(uvCloud + sunStep, 1.0);
        float cSelfLight = clamp(0.56 + (cDensity - cShadowTap) * 2.45, 0.08, 1.0);

        vec3 cloudLit = mix(vec3(0.99, 0.995, 1.0), uScatterColor * 1.18, uDuskMix * 0.80);
        cloudLit = mix(cloudLit, vec3(0.22, 0.30, 0.48), uNightMix);
        vec3 cloudShade = mix(uMidColor * 0.68, vec3(0.22, 0.18, 0.35), uDuskMix * 0.78);
        cloudShade = mix(cloudShade, vec3(0.06, 0.10, 0.20), uNightMix);
        float silverLining = pow(sunDot, 7.0) * (1.0 - smoothstep(0.32, 0.84, cDensity));
        vec3 cloudCol = mix(cloudShade, cloudLit, clamp(cSelfLight * 0.78 + cDetail * 0.22 + silverLining * 0.45, 0.0, 1.0));
        cloudCol += uScatterColor * (silverLining * 0.46 * (1.0 - 0.72 * uNightMix));
        skyCol = mix(skyCol, cloudCol, cloudShape * (1.0 - uHaze * 0.45));
      }

      if (uHaze > 0.001) {
        vec3 hazeCol = mix(uHorizonColor, uMidColor, 0.32);
        float hazeAmt = smoothstep(0.55, -0.05, elev) * uHaze;
        skyCol = mix(skyCol, hazeCol, hazeAmt);
      }
      gl_FragColor = vec4(skyCol, 1.0);
    }
  `,
  side: THREE.BackSide,
  fog: false,
  depthWrite: false,
  toneMapped: false
});
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(165, 32, 16), cbSkyMatV64); skyDome.renderOrder = -10; scene.add(skyDome);
const sunCoronaTexV60 = (() => {
  const s = 128, c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d');
  const gr = g.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2);
  gr.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  gr.addColorStop(0.18, 'rgba(255,244,210,0.72)');
  gr.addColorStop(0.45, 'rgba(255,220,150,0.24)');
  gr.addColorStop(1.0, 'rgba(255,200,120,0.0)');
  g.fillStyle = gr; g.fillRect(0, 0, s, s);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
})();
const sunGroupV60 = new THREE.Group();
sunGroupV60.userData.fieldDynamic = true;
const sunDiscMatV60 = new THREE.ShaderMaterial({
  uniforms: {
    uColor: { value: new THREE.Color(0xfff9e6) },
    uCoronaColor: { value: new THREE.Color(0xffde98) },
    uOpacity: { value: 0.96 },
    uNightMix: { value: 0.0 }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv * 2.0 - 1.0;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    uniform vec3 uCoronaColor;
    uniform float uOpacity;
    uniform float uNightMix;
    varying vec2 vUv;
    void main() {
      float r = length(vUv);
      if (r > 1.0) discard;
      float discMask = 1.0 - smoothstep(0.68, 0.98, r);
      float limbDark = mix(1.0, 0.62, pow(clamp(r / 0.86, 0.0, 1.0), 1.8));
      float coreBoost = exp(-r * r * 5.2) * (1.0 - 0.55 * uNightMix);
      float crater = 1.0 - uNightMix * 0.14 * (sin(vUv.x * 8.5 + 1.2) * cos(vUv.y * 7.5 - 0.6) * 0.5 + 0.5);
      vec3 col = mix(uCoronaColor, uColor, clamp(limbDark, 0.0, 1.0)) * crater + vec3(0.26, 0.22, 0.16) * coreBoost;
      float outerGlow = exp(-r * r * 3.8) * 0.45;
      float alpha = clamp((discMask + outerGlow * (1.0 - discMask)) * uOpacity, 0.0, 1.0);
      gl_FragColor = vec4(col, alpha);
    }
  `,
  fog: false,
  depthWrite: false,
  transparent: true,
  toneMapped: false
});
const sunDiscV60 = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 8.6), sunDiscMatV60);
const sunCoronaMatV60 = new THREE.SpriteMaterial({ map: sunCoronaTexV60, color: 0xffde98, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false });
const sunCoronaV60 = new THREE.Sprite(sunCoronaMatV60);
sunCoronaV60.scale.set(22, 22, 1);
sunGroupV60.add(sunDiscV60); sunGroupV60.add(sunCoronaV60);
sunGroupV60.renderOrder = -8;
scene.add(sunGroupV60);
const _pmremCacheV60 = Object.create(null);
const _fallbackEquirectTexV73 = (() => {
  const d = new Uint8Array([16, 26, 40, 255]);
  const t = new THREE.DataTexture(d, 1, 1, THREE.RGBAFormat);
  t.encoding = THREE.sRGBEncoding;
  t.needsUpdate = true;
  return t;
})();
let _pmremGenV73 = null;
function getStadiumEnvPackV73(tod, weather) {
  if (__cbIsSoftwareGl || !renderer || !THREE.PMREMGenerator) return null;
  const tKey = tod || 'day';
  const wKey = (weather === 'rain' || weather === 'snow' || weather === 'fog') ? weather : 'clear';
  const cacheKey = tKey + '_' + wKey;
  if (_pmremCacheV60[cacheKey]) return _pmremCacheV60[cacheKey];
  try {
    if (!_pmremGenV73) {
      _pmremGenV73 = new THREE.PMREMGenerator(renderer);
      _pmremGenV73.compileEquirectangularShader();
    }
    const gen = _pmremGenV73;
    const w = 512, h = 256;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), Sk = SKY[tKey] || SKY.day, gr = g.createLinearGradient(0, 0, 0, h);
    const applyW = hexVal => {
      _envTmpC.setHex(hexVal);
      if (wKey === 'rain') _envTmpC.lerp(_envMixC.setHex(0x4b5c74), 0.56);
      else if (wKey === 'snow') _envTmpC.lerp(_envMixC.setHex(0xc9d6e4), 0.50);
      else if (wKey === 'fog') _envTmpC.lerp(_envMixC.setHex(0x7c899b), 0.58);
      return '#' + _envTmpC.getHexString();
    };
    gr.addColorStop(0.0, applyW(Sk.top));
    gr.addColorStop(0.32, applyW(Sk.mid));
    gr.addColorStop(0.47, applyW(Sk.h));
    gr.addColorStop(0.51, tKey === 'night' ? '#141e30' : tKey === 'dusk' ? '#2d334c' : '#3d4d68');
    gr.addColorStop(0.56, tKey === 'night' ? '#16281e' : tKey === 'dusk' ? '#254229' : '#2c6c34');
    gr.addColorStop(1.0, tKey === 'night' ? '#07100c' : '#143318');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);

    // Subtle procedural cloud bands for realistic puddle/ball sky reflections
    const cloudAlpha = wKey === 'rain' ? 0.24 : wKey === 'fog' ? 0.28 : tKey === 'night' ? 0.08 : 0.16;
    for (let ci = 0; ci < 14; ci++) {
      const cx = ((ci * 79 + 31) % w);
      const cy = h * (0.10 + ((ci * 37) % 28) * 0.01);
      const rx = 44 + (ci % 4) * 24, ry = 8 + (ci % 3) * 5;
      g.save();
      g.translate(cx, cy);
      g.scale(1, ry / rx);
      const cg = g.createRadialGradient(0, 0, 2, 0, 0, rx);
      const cTint = tKey === 'dusk' ? '255,194,148' : tKey === 'night' ? '92,124,172' : '242,248,255';
      cg.addColorStop(0, `rgba(${cTint},${cloudAlpha})`);
      cg.addColorStop(1, `rgba(${cTint},0)`);
      g.fillStyle = cg;
      g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    // Stadium roof overhang & tiered stands ring along horizon
    g.fillStyle = tKey === 'night' ? 'rgba(9,13,22,0.88)' : tKey === 'dusk' ? 'rgba(22,26,44,0.72)' : 'rgba(28,38,54,0.52)';
    g.fillRect(0, h * 0.425, w, h * 0.025);
    g.fillStyle = tKey === 'night' ? 'rgba(14,20,34,0.82)' : 'rgba(34,44,64,0.48)';
    g.fillRect(0, h * 0.45, w, h * 0.055);

    // Sun / moon glow disc aligned to SUN_PRESETS_V60 direction
    const sp = SUN_PRESETS_V60[tKey] || SUN_PRESETS_V60.day;
    const sx = (Math.atan2(sp.dir[0], -sp.dir[2]) / (Math.PI * 2) + 0.5) * w;
    const sy = (0.5 - Math.asin(clamp(sp.dir[1], -0.95, 0.95)) / Math.PI) * h;
    const sunVis = wKey === 'rain' ? 0.35 : wKey === 'fog' ? 0.22 : 1.0;
    const sg = g.createRadialGradient(sx, sy, 2, sx, sy, 52);
    sg.addColorStop(0, tKey === 'night' ? `rgba(218,236,255,${(0.92 * sunVis).toFixed(2)})` : `rgba(255,246,214,${sunVis.toFixed(2)})`);
    sg.addColorStop(0.42, tKey === 'dusk' ? `rgba(255,142,74,${(0.48 * sunVis).toFixed(2)})` : `rgba(255,222,162,${(0.24 * sunVis).toFixed(2)})`);
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sg; g.fillRect(0, 0, w, h);

    // Horizon LED perimeter strips + main stand scoreboard
    const ledAlpha = tKey === 'night' ? 0.88 : tKey === 'dusk' ? 0.62 : 0.28;
    const ledCols = ['#38bdf8', '#b8ff3d', '#2563eb', '#f59e0b', '#ec4899', '#22c55e'];
    for (let seg = 0; seg < 24; seg++) {
      g.fillStyle = ledCols[seg % ledCols.length];
      g.globalAlpha = ledAlpha;
      g.fillRect((seg / 24) * w, h * 0.494, w / 24 - 1, 3);
    }
    g.globalAlpha = tKey === 'night' ? 0.85 : 0.45;
    g.fillStyle = '#60a5fa';
    g.fillRect(w * 0.475, h * 0.448, w * 0.05, 6);
    g.globalAlpha = 1;

    // 4 Stadium floodlight towers aligned to actual tower coordinates (±30, 16.4, ±(hz+9))
    if (tKey === 'night' || tKey === 'dusk') {
      const aL = tKey === 'night' ? 0.96 : 0.58;
      const towFx = [0.157, 0.343, 0.657, 0.843];
      towFx.forEach(fx => {
        const lx = fx * w, ly = h * 0.364;
        const lg = g.createRadialGradient(lx, ly, 2, lx, ly, 36);
        lg.addColorStop(0, `rgba(255,250,230,${aL})`);
        lg.addColorStop(0.35, `rgba(232,242,255,${(aL * 0.44).toFixed(2)})`);
        lg.addColorStop(1, 'rgba(220,235,255,0)');
        g.fillStyle = lg; g.fillRect(lx - 38, ly - 38, 76, 76);
        // Dark housing + 3x2 crisp floodlight bulb array
        g.fillStyle = 'rgba(18,24,38,0.85)';
        g.fillRect(lx - 9, ly - 5, 18, 10);
        g.fillStyle = `rgba(255,252,238,${aL})`;
        for (let bx = -1; bx <= 1; bx++) {
          for (let by = 0; by < 2; by++) {
            g.fillRect(lx + bx * 5 - 1.5, ly - 3 + by * 4, 3, 2.5);
          }
        }
      });
    }

    const eq = new THREE.CanvasTexture(cv);
    eq.encoding = THREE.sRGBEncoding;
    eq.mapping = THREE.EquirectangularReflectionMapping;
    eq.wrapS = THREE.RepeatWrapping;
    eq.wrapT = THREE.ClampToEdgeWrapping;
    eq.generateMipmaps = true;
    eq.minFilter = THREE.LinearMipmapLinearFilter;
    eq.magFilter = THREE.LinearFilter;
    eq.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    eq.needsUpdate = true;

    const rt = gen.fromEquirectangular(eq);
    const pack = { rt, pmrem: rt.texture, equirect: eq };
    _pmremCacheV60[cacheKey] = pack;
    return pack;
  } catch (_) { return null; }
}
function getStadiumPMREMV60(tod, weather) {
  const pack = getStadiumEnvPackV73(tod, weather);
  return pack ? pack.pmrem : null;
}
const stars = (() => {
  const sp = [], sc = [];
  for (let i = 0; i < 160; i++) {
    const a = _fxRandV72() * 6.283, e = 0.28 + _fxRandV72() * 1.15;
    sp.push(Math.cos(a) * Math.cos(e) * 155, Math.sin(e) * 155, Math.sin(a) * Math.cos(e) * 155);
    const tint = _fxRandV72();
    if (tint < 0.25) sc.push(0.76, 0.88, 1.0);
    else if (tint < 0.45) sc.push(1.0, 0.92, 0.80);
    else sc.push(0.95, 0.97, 1.0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ map: softTex, alphaTest: 0.03, size: 1.85, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, opacity: 0.62, depthWrite: false }));
  p.visible = false; p.renderOrder = -9; scene.add(p); return p;
})();
function paintSky(tod, weather) {
  const Sk = SKY[tod] || SKY.day;
  if (__cbIsSoftwareGl || typeof skyDome === 'undefined' || skyDome.material !== cbSkyMatV64) {
    const g = skyCv.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    const col = hex => { _envTmpC.setHex(hex); if (weather === 'rain') _envTmpC.lerp(_envMixC.setHex(0x4b5c74), 0.56); else if (weather === 'snow') _envTmpC.lerp(_envMixC.setHex(0xc9d6e4), 0.5); else if (weather === 'fog') _envTmpC.lerp(_envMixC.setHex(0x7c899b), 0.55); return '#' + _envTmpC.getHexString(); };
    gr.addColorStop(0, col(Sk.top)); gr.addColorStop(0.3, col(Sk.mid)); gr.addColorStop(0.5, col(Sk.h)); gr.addColorStop(1, col(Sk.h));
    g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    if (skyCloudsImg && skyCloudsImg.complete && skyCloudsImg.naturalWidth > 0) {
      g.save();
      const alpha = weather === 'rain' ? 0.62 : weather === 'fog' ? 0.35 : tod === 'night' ? 0.18 : tod === 'dusk' ? 0.44 : 0.58;
      g.globalAlpha = alpha;
      g.drawImage(skyCloudsImg, 0, 0, 512, 256);
      g.restore();
    }
    skyTex.needsUpdate = true;
  }
  const applySkyTint = (dst, hexVal) => {
    dst.setHex(hexVal);
    if (weather === 'rain') dst.lerp(_envMixC.setHex(0x4a596f), 0.58);
    else if (weather === 'snow') dst.lerp(_envMixC.setHex(0xc3d2e2), 0.48);
    else if (weather === 'fog') dst.lerp(_envMixC.setHex(0x7d8a9c), 0.62);
  };
  applySkyTint(cbSkyUniformsV64.uTopColor.value, Sk.top);
  applySkyTint(cbSkyUniformsV64.uMidColor.value, Sk.mid);
  applySkyTint(cbSkyUniformsV64.uHorizonColor.value, Sk.h);
  cbSkyUniformsV64.uScatterColor.value.setHex((SUN_PRESETS_V60[tod] || SUN_PRESETS_V60.day).coronaC);
  cbSkyUniformsV64.uDuskMix.value = tod === 'dusk' ? 1.0 : 0.0;
  cbSkyUniformsV64.uNightMix.value = tod === 'night' ? 1.0 : 0.0;
  cbSkyUniformsV64.uCloudCover.value = weather === 'rain' ? 0.86 : weather === 'fog' ? 0.92 : weather === 'snow' ? 0.72 : 0.42;
  cbSkyUniformsV64.uHaze.value = weather === 'fog' ? 0.72 : weather === 'rain' ? 0.34 : weather === 'snow' ? 0.28 : 0.08;
  cbSkyUniformsV64.uLampGlow.value = (ENVS[tod] || ENVS.day).lamp;
  stars.visible = tod === 'night' && weather === 'clear';
}
let curEnv = { tod: 'night', weather: 'clear' };
let curFogMetaV64 = { near: 70, farMul: 1.0, baseFar: 170 };
const cbLampBeamUniformsV64 = {
  uTime: { value: 0 },
  uOpacity: { value: 0 },
  uColor: { value: new THREE.Color(0xfff2cf) },
  uHaze: { value: 1.0 }
};
const stripeMats = [], stripeBase = [];
const lampM = new THREE.MeshBasicMaterial({ color: 0xfff7d6, toneMapped: false });
const groundMat = MPBR(0x12281a, { roughness: 0.94, metalness: 0.0 });
const groundTexPack = { turf: null, sand: null, snow: null };
cbLoadTex('ground-turf.png', { rx: 28, ry: 28, aniso: 4 }, tx => {
  groundTexPack.turf = tx;
  if ((settings.stadium || 'classic') !== 'desert' && (settings.stadium || 'classic') !== 'winter') { groundMat.map = tx; groundMat.needsUpdate = true; }
});
cbLoadTex('sand-desert.png', { rx: 24, ry: 24, aniso: 4 }, tx => {
  groundTexPack.sand = tx;
  if (settings.stadium === 'desert') { groundMat.map = tx; groundMat.needsUpdate = true; }
});
cbLoadTex('snow-sparkle.png', { rx: 26, ry: 26, aniso: 4 }, tx => {
  groundTexPack.snow = tx;
  if (settings.stadium === 'winter') { groundMat.map = tx; groundMat.needsUpdate = true; }
});
const cbGfxV68 = typeof window !== 'undefined' ? window.CowballGfxV68 : null;
const cbActorMapsV68 = (!__cbIsSoftwareGl && cbGfxV68) ? cbGfxV68.getActorMaps(renderer, __cbIsSoftwareGl) : null;
const cbPitchWearV68 = cbGfxV68 ? cbGfxV68.createPitchWearSystem(FW * S, FH * S, __cbIsSoftwareGl) : null;
let snowDriftsV68 = null, grass3DV68 = null, atmoFxV68 = null, roofPennantsV68 = null, cbMatchVfxV78 = null;
let ballDirtV68 = 0, pyroSmokeAmtV68 = 0;

const _nearActorDistV73 = new Float32Array(16);
const grassShaderUniformsV61 = {
  uTime: { value: 0 },
  uWetness: { value: 0 },
  uSunDir: { value: _sunDirV60 },
  uSunCol: { value: new THREE.Color(0xfff3d8) },
  uAmbientCol: { value: new THREE.Color(0xd4ebff) },
  uWind: { value: new THREE.Vector2(0, 0) },
  uBallPos: { value: new THREE.Vector3(0, 0.3, 0) },
  uBallFire: { value: 0 },
  uBallDirt: { value: 0 },
  uSweat: { value: 0 },
  uLampGlow: { value: 0 },
  uSnow: { value: 0 },
  uWearTex: { value: cbPitchWearV68 ? cbPitchWearV68.texture : null },
  uFieldSizeV68: { value: new THREE.Vector2(FW * S, FH * S) },
  uFieldScale: { value: 1.0 },
  uActorPos: { value: Array.from({ length: 16 }, () => new THREE.Vector4(999, 0, 999, 0)) },
  uEnvEquirect: { value: _fallbackEquirectTexV73 },
  uReflections: { value: 1.0 },
  uShaderTier: { value: 1.0 },
  uLedColA: { value: new THREE.Color(0x3a86ff) },
  uLedColB: { value: new THREE.Color(0xb8ff3d) }
};
const snowCoverMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.44, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
if (!__cbIsSoftwareGl && snowCoverMat.isMaterial) {
  snowCoverMat.customProgramCacheKey = () => 'cb_snow_tracks_v73';
  snowCoverMat.onBeforeCompile = shader => {
    shader.uniforms.uWearTex = grassShaderUniformsV61.uWearTex;
    shader.uniforms.uFieldSizeV68 = grassShaderUniformsV61.uFieldSizeV68;
    shader.uniforms.uSunDir = grassShaderUniformsV61.uSunDir;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWorldPosS68;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWorldPosS68 = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uWearTex;\nuniform vec2 uFieldSizeV68;\nuniform vec3 uSunDir;\nvarying vec3 vWorldPosS68;\nfloat cbSnowH(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.12);return fract(p.x*p.y);}')
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n' +
        'vec2 sUv68 = clamp(vec2(vWorldPosS68.x / uFieldSizeV68.x + 0.5, 1.0 - (vWorldPosS68.z / uFieldSizeV68.y + 0.5)), 0.0, 1.0);\n' +
        'vec2 sTexel69 = vec2(1.0 / 1024.0, 1.0 / 512.0);\n' +
        'float snowTrack68 = texture2D(uWearTex, sUv68).b;\n' +
        'float stL69 = texture2D(uWearTex, clamp(sUv68 - vec2(sTexel69.x, 0.0), 0.0, 1.0)).b;\n' +
        'float stR69 = texture2D(uWearTex, clamp(sUv68 + vec2(sTexel69.x, 0.0), 0.0, 1.0)).b;\n' +
        'float stD69 = texture2D(uWearTex, clamp(sUv68 - vec2(0.0, sTexel69.y), 0.0, 1.0)).b;\n' +
        'float stU69 = texture2D(uWearTex, clamp(sUv68 + vec2(0.0, sTexel69.y), 0.0, 1.0)).b;\n' +
        'vec3 sNorm69 = normalize(vec3((stR69 - stL69) * 4.4, 1.0, (stU69 - stD69) * 4.4));\n' +
        'float sRimLit69 = clamp(dot(sNorm69, normalize(uSunDir)), -0.35, 1.0);\n' +
        'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.50, 0.64, 0.82), smoothstep(0.04, 0.36, snowTrack68) * (1.0 - smoothstep(0.45, 0.95, snowTrack68)) * 0.62);\n' +
        'diffuseColor.rgb *= (0.94 + 0.16 * sRimLit69);\n' +
        'float iceGlint69 = step(0.985, cbSnowH(floor(vWorldPosS68.xz * 26.0))) * (1.0 - snowTrack68);\n' +
        'diffuseColor.rgb += vec3(0.28, 0.34, 0.42) * iceGlint69;\n' +
        'diffuseColor.a *= (1.0 - clamp(snowTrack68 * 0.88, 0.0, 0.88));'
      );
  };
}
cbLoadTex('snow-sparkle.png', { rx: 6, ry: 4 }, tx => {
  snowCoverMat.map = tx; snowCoverMat.needsUpdate = true;
  if (snowDriftsV68 && snowDriftsV68.mat) { snowDriftsV68.mat.map = tx; snowDriftsV68.mat.needsUpdate = true; }
});
const snowCover = new THREE.Mesh(new THREE.PlaneGeometry(FW * S + 0.6, FH * S + 0.6), snowCoverMat);
snowCover.rotation.x = -Math.PI / 2; snowCover.position.y = 0.013; snowCover.renderOrder = 1; snowCover.visible = false; scene.add(snowCover);
const snowTrimV57 = [];

let _cornerFlagsV61 = null, _lastFlagTickV61 = -10;
let matchWindV56 = { x: 0, y: 0, speed: 0, arrow: '•' };
const WEATHER_LABELS_V70 = { auto: 'Авто', dynamic: 'Динамическая', clear: 'Ясно', rain: 'Дождь', snow: 'Снег', fog: 'Туман' };
const dynWeatherV70 = { active: false, elapsed: 0, tick: 0, tod: 'day', isSnow: false, rainAmt: 0, snowAmt: 0, fogAmt: 0, puddleAmt: 0, stage: 'clear', windPhase: 0 };
const TOD_LABELS_V77 = { auto: 'Авто', day: 'День', dusk: 'Вечер', night: 'Ночь' };
const STADIUM_LABELS_V77 = {
  classic: 'Классика', arena: 'Арена', dome: 'Крытый', coastal: 'Морской',
  neon: 'Неон', royal: 'Королевский', desert: 'Пустыня', winter: 'Зимний'
};
function renderPauseWeatherBtnV70() {
  const btn = typeof _uiElV57 === 'function' ? _uiElV57('pauseWeatherBtn') : $('pauseWeatherBtn');
  if (btn) {
    const lbl = WEATHER_LABELS_V70[settings.weather] || 'Авто';
    const dynHint = dynWeatherV70.active ? (' · ' + (WEATHER_LABELS_V70[curEnv.weather] || '')) : '';
    const icon = (settings.weather === 'rain' || curEnv.weather === 'rain') ? '🌧' : (settings.weather === 'snow' || curEnv.weather === 'snow') ? '❄' : (settings.weather === 'fog' || curEnv.weather === 'fog') ? '🌫' : settings.weather === 'dynamic' ? '🌦' : '☀';
    btn.textContent = `${icon} Погода: ${lbl}${dynHint}`;
  }
  const tBtn = typeof _uiElV57 === 'function' ? _uiElV57('pauseTodBtn') : $('pauseTodBtn');
  if (tBtn) {
    const tIcon = (settings.tod === 'night' || curEnv.tod === 'night') ? '🌙' : (settings.tod === 'dusk' || curEnv.tod === 'dusk') ? '🌇' : '🌤';
    tBtn.textContent = `${tIcon} Время суток: ${TOD_LABELS_V77[settings.tod] || 'Авто'}`;
  }
  const sBtn = typeof _uiElV57 === 'function' ? _uiElV57('pauseStadiumBtn') : $('pauseStadiumBtn');
  if (sBtn) {
    sBtn.textContent = `🏟 Стадион: ${STADIUM_LABELS_V77[settings.stadium] || 'Классика'}`;
  }
}
const _envBlendV77 = { initialized: false, settled: true, cur: null, target: null, lastStMode: 'classic' };
const _envLerpN = (a, b, t) => a + (b - a) * t;
const _envTmpHexC = new THREE.Color(), _envTmpMixC = new THREE.Color();
function _computeEnvSnapV77(tod, weather) {
  const E = ENVS[tod] || ENVS.day;
  const Sk = SKY[tod] || SKY.day;
  const sp = SUN_PRESETS_V60[tod] || SUN_PRESETS_V60.day;
  const stMode = settings.stadium || 'classic';
  const wVis = weather === 'fog' ? 0.14 : weather === 'rain' ? 0.28 : weather === 'snow' ? 0.5 : 1.0;
  const wetTarget = weather === 'rain' ? (settings.grassDetail ? 0.96 : 0.72) : (weather === 'snow' && settings.grassDetail ? 0.16 : 0);
  const tintColor = (hexVal, rainTint, snowTint, fogTint) => {
    _envTmpHexC.setHex(hexVal);
    if (weather === 'rain') _envTmpHexC.lerp(_envTmpMixC.setHex(rainTint), 0.56);
    else if (weather === 'snow') _envTmpHexC.lerp(_envTmpMixC.setHex(snowTint), 0.49);
    else if (weather === 'fog') _envTmpHexC.lerp(_envTmpMixC.setHex(fogTint), 0.58);
    return [_envTmpHexC.r, _envTmpHexC.g, _envTmpHexC.b];
  };
  const bg = tintColor(Sk.h, 0x4b5c74, 0xc9d6e4, 0x7c899b);
  const top = tintColor(Sk.top, 0x4a596f, 0xc3d2e2, 0x7d8a9c);
  const mid = tintColor(Sk.mid, 0x4a596f, 0xc3d2e2, 0x7d8a9c);
  const hor = tintColor(Sk.h, 0x4a596f, 0xc3d2e2, 0x7d8a9c);
  let near = 70, farMul = 1.0, hI = E.hemiI, dMul = 1.0;
  if (weather === 'rain') { near = 28; farMul = 0.62; hI *= 0.85; dMul = 0.78; }
  if (weather === 'snow') { near = 38; farMul = 0.74; hI *= 0.94; dMul = 0.90; }
  if (weather === 'fog') { near = 12; farMul = 0.40; hI *= 0.72; dMul = 0.62; }
  if (gfxLevel() === 'low') { near *= 1.35; farMul = Math.max(farMul, 0.78); }
  const baseFar = curFogMetaV64.baseFar || 170;
  const far = baseFar * farMul * ((settings.viewDist || 100) / 100);
  curFogMetaV64 = { near, farMul, baseFar };
  _envTmpHexC.setHex(E.hemiS); const hS = [_envTmpHexC.r, _envTmpHexC.g, _envTmpHexC.b];
  _envTmpHexC.setHex(E.hemiG); const hG = [_envTmpHexC.r, _envTmpHexC.g, _envTmpHexC.b];
  _envTmpHexC.setHex(E.dirC); const dC = [_envTmpHexC.r, _envTmpHexC.g, _envTmpHexC.b];
  _envTmpHexC.setHex(E.rimC || 0xdbeaff); const rC = [_envTmpHexC.r, _envTmpHexC.g, _envTmpHexC.b];
  _envTmpHexC.setHex(sp.sunC); const sC = [_envTmpHexC.r, _envTmpHexC.g, _envTmpHexC.b];
  _envTmpHexC.setHex(sp.coronaC); const cC = [_envTmpHexC.r, _envTmpHexC.g, _envTmpHexC.b];
  _envTmpHexC.setHex(stMode === 'desert' ? 0xd9b77a : stMode === 'winter' ? 0xeaf4ff : E.ground);
  const gC = [_envTmpHexC.r, _envTmpHexC.g, _envTmpHexC.b];
  const weatherBeamBoost = weather === 'fog' ? 1.65 : weather === 'rain' ? 1.42 : 1.0;
  const beamOp = (gfxLevel() === 'low' || __cbIsSoftwareGl) ? 0 : clamp((E.lamp - 0.08) * 0.24 * weatherBeamBoost, 0, 0.42);
  return {
    bgR: bg[0], bgG: bg[1], bgB: bg[2],
    topR: top[0], topG: top[1], topB: top[2],
    midR: mid[0], midG: mid[1], midB: mid[2],
    horR: hor[0], horG: hor[1], horB: hor[2],
    scatR: cC[0], scatG: cC[1], scatB: cC[2],
    sunR: sC[0], sunG: sC[1], sunB: sC[2],
    hSR: hS[0], hSG: hS[1], hSB: hS[2],
    hGR: hG[0], hGG: hG[1], hGB: hG[2],
    dCR: dC[0], dCG: dC[1], dCB: dC[2],
    rCR: rC[0], rCG: rC[1], rCB: rC[2],
    gCR: gC[0], gCG: gC[1], gCB: gC[2],
    fogNear: near, fogFar: far,
    hemiI: hI, dirI: E.dirI * dMul,
    rimI: (E.rimI || 0.25) * (weather === 'rain' ? 0.86 : 1),
    sunX: sp.dir[0], sunY: sp.dir[1], sunZ: sp.dir[2],
    sunScale: sp.scale, sunOp: clamp(0.96 * wVis, 0.08, 0.98),
    coronaOp: clamp((tod === 'night' ? 0.36 : tod === 'dusk' ? 0.84 : 0.72) * wVis, 0.04, 0.9),
    duskMix: tod === 'dusk' ? 1.0 : 0.0,
    nightMix: tod === 'night' ? 1.0 : 0.0,
    cloudCover: weather === 'rain' ? 0.86 : weather === 'fog' ? 0.92 : weather === 'snow' ? 0.72 : 0.42,
    haze: weather === 'fog' ? 0.72 : weather === 'rain' ? 0.36 : weather === 'snow' ? 0.28 : 0.08,
    wetness: wetTarget,
    snowMix: (weather === 'snow' || stMode === 'winter') ? 1.0 : 0.0,
    lampGlow: E.lamp,
    beamOp, beamHaze: weatherBeamBoost,
    adEm: tod === 'night' ? 0.34 : tod === 'dusk' ? 0.18 : 0.025,
    pitchMul: E.pitch * (weather === 'rain' ? 0.92 : 1.0),
    rainMix: (weather === 'rain' && effParts() > 0 && settings.weatherIntensity > 0) ? 1.0 : 0.0,
    snowPartMix: (weather === 'snow' && effParts() > 0 && settings.weatherIntensity > 0) ? 1.0 : 0.0
  };
}
function _applyEnvStateV77(s, todHint, weatherHint) {
  _sunDirV60.set(s.sunX, s.sunY, s.sunZ).normalize();
  cbSkyUniformsV64.uTopColor.value.setRGB(s.topR, s.topG, s.topB);
  cbSkyUniformsV64.uMidColor.value.setRGB(s.midR, s.midG, s.midB);
  cbSkyUniformsV64.uHorizonColor.value.setRGB(s.horR, s.horG, s.horB);
  cbSkyUniformsV64.uScatterColor.value.setRGB(s.scatR, s.scatG, s.scatB);
  cbSkyUniformsV64.uDuskMix.value = s.duskMix;
  cbSkyUniformsV64.uNightMix.value = s.nightMix;
  cbSkyUniformsV64.uCloudCover.value = s.cloudCover;
  cbSkyUniformsV64.uHaze.value = s.haze;
  cbSkyUniformsV64.uLampGlow.value = s.lampGlow;
  sunDiscMatV60.uniforms.uColor.value.setRGB(s.sunR, s.sunG, s.sunB);
  sunDiscMatV60.uniforms.uCoronaColor.value.setRGB(s.scatR, s.scatG, s.scatB);
  sunDiscMatV60.uniforms.uOpacity.value = s.sunOp;
  sunDiscMatV60.uniforms.uNightMix.value = s.nightMix;
  sunCoronaMatV60.color.setRGB(s.scatR, s.scatG, s.scatB);
  sunCoronaMatV60.opacity = s.coronaOp;
  sunCoronaV60.scale.set(s.sunScale * 2.2, s.sunScale * 2.2, 1);
  sunDiscV60.scale.setScalar(s.sunScale / 11.5);
  sunGroupV60.visible = gfxLevel() !== 'min' && s.sunOp > 0.12;
  stars.visible = s.nightMix > 0.55 && s.cloudCover < 0.55;
  grassShaderUniformsV61.uWetness.value = s.wetness;
  grassShaderUniformsV61.uLampGlow.value = s.lampGlow;
  grassShaderUniformsV61.uSunCol.value.setRGB(s.dCR, s.dCG, s.dCB);
  grassShaderUniformsV61.uAmbientCol.value.setRGB(s.hSR, s.hSG, s.hSB);
  grassShaderUniformsV61.uSnow.value = s.snowMix;
  if (!scene.background || !scene.background.isColor) scene.background = new THREE.Color(s.bgR, s.bgG, s.bgB);
  else scene.background.setRGB(s.bgR, s.bgG, s.bgB);
  scene.fog.color.setRGB(s.bgR, s.bgG, s.bgB);
  scene.fog.near = s.fogNear;
  scene.fog.far = s.fogFar;
  hemi.color.setRGB(s.hSR, s.hSG, s.hSB);
  hemi.groundColor.setRGB(s.hGR, s.hGG, s.hGB);
  hemi.intensity = s.hemiI;
  dirL.color.setRGB(s.dCR, s.dCG, s.dCB);
  dirL.intensity = s.dirI;
  if (typeof rimL !== 'undefined' && rimL) { rimL.color.setRGB(s.rCR, s.rCG, s.rCB); rimL.intensity = s.rimI; }
  const qLvl = gfxLevel();
  if (cbSkyUniformsV64.uFastMode) cbSkyUniformsV64.uFastMode.value = (IS_TOUCH || qLvl === 'low' || qLvl === 'med' || _autoPerfTierV59 >= 1) ? 1.0 : 0.0;
  if (grassShaderUniformsV61.uShaderTier) grassShaderUniformsV61.uShaderTier.value = (!__cbIsSoftwareGl && !IS_TOUCH && (qLvl === 'high' || qLvl === 'ultra') && !settings.powerSave && _autoPerfTierV59 === 0) ? 1.0 : 0.0;
  const fullSpotRig = s.lampGlow > 0.01 && qLvl === 'ultra' && !IS_TOUCH && !__cbIsSoftwareGl && !settings.powerSave;
  const spotOn = s.lampGlow > 0.01 && qLvl !== 'min';
  const spotInt = spotOn ? s.lampGlow * 0.74 * (1 + s.wetness * 0.15) * (fullSpotRig ? 1.0 : 1.46) : 0;
  stadiumSpots.forEach((light, i) => {
    const active = spotOn && (fullSpotRig || i === 0 || i === 3);
    light.visible = active;
    light.intensity = active ? spotInt : 0;
  });
  lampHalos.forEach(h => { h.material.opacity = (qLvl === 'low' ? 0.46 : 0.76) * s.lampGlow; h.visible = h.material.opacity > 0.005; });
  cbLampBeamUniformsV64.uOpacity.value = s.beamOp;
  cbLampBeamUniformsV64.uHaze.value = s.beamHaze;
  cbLampBeamUniformsV64.uColor.value.setHex((todHint || curEnv.tod) === 'dusk' ? 0xffdfa8 : 0xfff3d8);
  lampBeams.forEach(b => { b.userData.baseOp = s.beamOp; b.visible = s.beamOp > 0.002; });
  lampM.color.copy(_envTmpMixC.setHex(0x4a5060).lerp(_envTmpHexC.setHex(0xfff8dc), clamp(s.lampGlow * 1.15, 0, 1)));
  if (typeof adMat !== 'undefined' && adMat && adMat.emissiveIntensity !== undefined) {
    adMat.emissiveIntensity = s.adEm;
    if (typeof adMat2 !== 'undefined' && adMat2 && adMat2.emissiveIntensity !== undefined) adMat2.emissiveIntensity = s.adEm;
  }
  if (typeof ledM !== 'undefined' && ledM) {
    ledM.color.copy(_envTmpMixC.setHex(0x647492).lerp(_envTmpHexC.setHex(0xfff5d4), clamp(0.2 + s.lampGlow * 0.8, 0, 1)));
  }
  groundMat.color.setRGB(s.gCR, s.gCG, s.gCB);
  stripeMats.forEach((m, i) => { m.color.setHex(stripeBase[i]); m.color.multiplyScalar(s.pitchMul); });
  snowCover.visible = s.snowMix > 0.05;
  snowCoverMat.opacity = clamp((qLvl === 'low' ? 0.22 : 0.34) * s.snowMix, 0, 0.36);
  snowTrimV57.forEach(m => { if (m) m.visible = s.snowMix > 0.25; });
  if (typeof wetSheen !== 'undefined') {
    wetSheen.visible = s.wetness > 0.16 && !!settings.reflections && (__cbIsSoftwareGl || qLvl === 'low');
    if (wetSheen.visible && wetSheen.material) wetSheen.material.opacity = clamp((s.nightMix > 0.5 ? 0.085 : 0.065) * s.wetness, 0, 0.09);
  }
  rainLines.visible = s.rainMix > 0.02 && effParts() > 0 && settings.weatherIntensity > 0;
  snowPts.visible = s.snowPartMix > 0.02 && effParts() > 0 && settings.weatherIntensity > 0;
}
function stepEnvBlendV77(dt) {
  if (dynWeatherV70.active || !_envBlendV77.initialized || _envBlendV77.settled || !_envBlendV77.cur || !_envBlendV77.target) return;
  if (dt <= 0) return;
  const alpha = clamp(1 - Math.exp(-Math.max(0.004, dt * 0.0167) * 2.8), 0.02, 0.38);
  const cur = _envBlendV77.cur, tgt = _envBlendV77.target;
  let maxDiff = 0;
  for (const k in tgt) {
    const nxt = _envLerpN(cur[k], tgt[k], alpha);
    const diff = Math.abs(tgt[k] - nxt);
    if (diff > maxDiff) maxDiff = diff;
    cur[k] = nxt;
  }
  _applyEnvStateV77(cur, curEnv.tod, curEnv.weather);
  _opaqueMenuRendered = false;
  if (maxDiff < 0.0025) {
    Object.assign(cur, tgt);
    _applyEnvStateV77(cur, curEnv.tod, curEnv.weather);
    _envBlendV77.settled = true;
  }
}
function applyEnv(tod, weather) {
  if (!tod || tod === 'auto') { const r = rngV50(); tod = r < 0.4 ? 'day' : r < 0.7 ? 'dusk' : 'night'; }
  const stMode = settings.stadium || 'classic';
  const isDyn = weather === 'dynamic';
  if (isDyn) {
    dynWeatherV70.active = true;
    dynWeatherV70.elapsed = 0;
    dynWeatherV70.tick = 0;
    dynWeatherV70.tod = tod;
    dynWeatherV70.isSnow = stMode === 'winter';
    dynWeatherV70.rainAmt = 0;
    dynWeatherV70.snowAmt = dynWeatherV70.isSnow ? 0.28 : 0;
    dynWeatherV70.fogAmt = dynWeatherV70.isSnow ? 0.16 : 0.08;
    dynWeatherV70.puddleAmt = 0;
    dynWeatherV70.stage = dynWeatherV70.isSnow ? 'snow' : 'clear';
    dynWeatherV70.windPhase = rngV50() * Math.PI * 2;
    weather = dynWeatherV70.stage;
  } else {
    dynWeatherV70.active = false;
    if (!weather || weather === 'auto') { const r = rngV50(); weather = r < 0.6 ? 'clear' : r < 0.82 ? 'rain' : 'snow'; }
  }
  const prevEnvKey = `${curEnv.tod}|${curEnv.weather}`;
  curEnv = { tod, weather, dynamic: isDyn };
  paintSky(tod, weather);
  const useReflV80 = !__cbIsSoftwareGl && !!settings.reflections && gfxLevel() !== 'low' && !settings.powerSave;
  const envPackV73 = useReflV80 ? getStadiumEnvPackV73(tod, weather) : null;
  scene.environment = envPackV73 ? envPackV73.pmrem : null;
  grassShaderUniformsV61.uEnvEquirect.value = (envPackV73 && envPackV73.equirect) ? envPackV73.equirect : _fallbackEquirectTexV73;
  grassShaderUniformsV61.uReflections.value = useReflV80 ? 1.0 : 0.0;
  if (typeof ballBaseMat !== 'undefined' && ballBaseMat) ballBaseMat.envMapIntensity = settings.reflections ? (weather === 'rain' ? 1.24 : 0.96) : 0.25;
  if (typeof ballPatchMat !== 'undefined' && ballPatchMat) ballPatchMat.envMapIntensity = settings.reflections ? (weather === 'rain' ? 1.04 : 0.82) : 0.20;
  const wPow = weather === 'snow' ? rnd(3.2, 6.4) : weather === 'rain' ? rnd(2.2, 5.2) : weather === 'fog' ? rnd(0.8, 2.2) : rnd(0.4, 2.0);
  const wAng = rngV50() * Math.PI * 2;
  const arrows = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'];
  matchWindV56 = { x: Math.cos(wAng) * wPow, y: Math.sin(wAng) * wPow, speed: wPow, arrow: arrows[((Math.round(wAng / (Math.PI / 4)) % 8) + 8) % 8] };
  grassShaderUniformsV61.uWind.value.set(matchWindV56.x, matchWindV56.y);
  cbSkyUniformsV64.uWind.value.set(matchWindV56.x, matchWindV56.y);
  applyPitchShadowBoundsV61();
  const snap = _computeEnvSnapV77(tod, weather);
  if (!_envBlendV77.initialized || isDyn || prevEnvKey === `${tod}|${weather}` || _envBlendV77.lastStMode !== stMode) {
    _envBlendV77.cur = Object.assign({}, snap);
    _envBlendV77.target = Object.assign({}, snap);
    _envBlendV77.initialized = true;
    _envBlendV77.settled = true;
    _envBlendV77.lastStMode = stMode;
    _applyEnvStateV77(_envBlendV77.cur, tod, weather);
  } else {
    _envBlendV77.target = snap;
    _envBlendV77.settled = false;
  }
  if (renderer && renderer.shadowMap && renderer.shadowMap.enabled) renderer.shadowMap.needsUpdate = true;
  const n = (effParts() === 2 ? 1 : 0.65) * clamp(settings.weatherIntensity / 100, 0, 1.5) * _autoPartScaleV59;
  rainGeo.setDrawRange(0, Math.floor(RAIN_N * 2 * n)); snowGeo.setDrawRange(0, Math.floor(SNOW_N * n));
  renderPauseWeatherBtnV70();
  if (typeof renderTeamsAtmoBarV77 === 'function') renderTeamsAtmoBarV77();
  if (typeof drawStadiumScoreboard === 'function') drawStadiumScoreboard();
  return curEnv;
}
function _smDynV70(a, b, x) { const t = clamp((x - a) / Math.max(0.0001, b - a), 0, 1); return t * t * (3 - 2 * t); }
function stepDynamicWeatherV70(dt) {
  if (!dynWeatherV70.active) return;
  dynWeatherV70.elapsed += Math.max(0, dt) / 60;
  if ((dynWeatherV70.tick++ % 6) !== 0) return;
  const cycleSec = Math.max(48, Math.min(180, Number(settings.time) || 120));
  const u = (dynWeatherV70.elapsed % cycleSec) / cycleSec;
  const tod = dynWeatherV70.tod || curEnv.tod || 'day';
  const E = ENVS[tod] || ENVS.day, Sk = SKY[tod] || SKY.day;
  let rainAmt = 0, snowAmt = 0, fogAmt = 0.08, puddleAmt = 0, cloudCover = 0.42, stage = 'clear';
  if (dynWeatherV70.isSnow) {
    snowAmt = clamp(0.16 + 0.84 * _smDynV70(0.20, 0.48, u) * (1 - 0.78 * _smDynV70(0.74, 0.96, u)), 0.10, 1.0);
    fogAmt = clamp(0.14 + snowAmt * 0.34, 0.14, 0.54);
    cloudCover = clamp(0.54 + snowAmt * 0.38, 0.50, 0.92);
    puddleAmt = 0.14;
    stage = snowAmt > 0.22 ? 'snow' : 'fog';
  } else {
    rainAmt = clamp(_smDynV70(0.24, 0.44, u) * (1 - _smDynV70(0.68, 0.84, u)), 0, 1);
    puddleAmt = clamp(_smDynV70(0.32, 0.60, u) * (1 - 0.56 * _smDynV70(0.82, 1.0, u)), 0, settings.grassDetail ? 0.96 : 0.72);
    fogAmt = clamp(0.08 + _smDynV70(0.22, 0.44, u) * 0.26 + _smDynV70(0.68, 0.84, u) * (1 - _smDynV70(0.86, 1.0, u)) * 0.44, 0.08, 0.66);
    cloudCover = clamp(0.38 + _smDynV70(0.16, 0.40, u) * 0.52 * (1 - 0.75 * _smDynV70(0.78, 0.96, u)), 0.38, 0.92);
    stage = rainAmt > 0.20 ? 'rain' : (fogAmt > 0.34 ? 'fog' : 'clear');
  }
  dynWeatherV70.rainAmt = rainAmt;
  dynWeatherV70.snowAmt = snowAmt;
  dynWeatherV70.fogAmt = fogAmt;
  dynWeatherV70.puddleAmt = puddleAmt;
  dynWeatherV70.stage = stage;
  curEnv.weather = stage;
  grassShaderUniformsV61.uWetness.value = puddleAmt;
  const qLvl = gfxLevel();
  if (!__cbIsSoftwareGl && settings.reflections && qLvl !== 'low' && !settings.powerSave) {
    const dynEnvPack = getStadiumEnvPackV73(tod, stage);
    if (dynEnvPack) {
      if (scene.environment !== dynEnvPack.pmrem) scene.environment = dynEnvPack.pmrem;
      if (grassShaderUniformsV61.uEnvEquirect.value !== dynEnvPack.equirect) grassShaderUniformsV61.uEnvEquirect.value = dynEnvPack.equirect;
    }
    if (typeof ballBaseMat !== 'undefined' && ballBaseMat) ballBaseMat.envMapIntensity = lerp(0.92, 1.18, rainAmt);
    if (typeof ballPatchMat !== 'undefined' && ballPatchMat) ballPatchMat.envMapIntensity = lerp(0.78, 0.98, rainAmt);
  }
  const hazeTint = clamp(rainAmt * 0.58 + snowAmt * 0.48 + fogAmt * 0.55, 0, 0.68);
  const tintHex = dynWeatherV70.isSnow ? 0xc9d6e4 : (rainAmt > 0.2 ? 0x4b5c74 : 0x7c899b);
  const bg = _envTmpC.setHex(Sk.h).lerp(_envMixC.setHex(tintHex), hazeTint);
  if (!scene.background || !scene.background.isColor) scene.background = bg.clone(); else scene.background.copy(bg);
  scene.fog.color.copy(bg);
  let near = lerp(70, dynWeatherV70.isSnow ? 34 : (fogAmt > 0.36 ? 15 : 28), clamp(rainAmt * 0.9 + fogAmt * 0.85 + snowAmt * 0.8, 0, 1));
  let farMul = lerp(1.0, dynWeatherV70.isSnow ? 0.72 : (fogAmt > 0.36 ? 0.45 : 0.62), clamp(rainAmt * 0.9 + fogAmt * 0.85 + snowAmt * 0.8, 0, 1));
  if (qLvl === 'low') { near *= 1.35; farMul = Math.max(farMul, 0.78); }
  const baseFar = curFogMetaV64.baseFar || 170;
  curFogMetaV64.near = near; curFogMetaV64.farMul = farMul;
  scene.fog.near = near;
  scene.fog.far = baseFar * farMul * ((settings.viewDist || 100) / 100);
  cbSkyUniformsV64.uTopColor.value.setHex(Sk.top).lerp(_envMixC.setHex(tintHex), hazeTint);
  cbSkyUniformsV64.uMidColor.value.setHex(Sk.mid).lerp(_envMixC.setHex(tintHex), hazeTint);
  cbSkyUniformsV64.uHorizonColor.value.copy(bg);
  cbSkyUniformsV64.uCloudCover.value = cloudCover;
  cbSkyUniformsV64.uHaze.value = fogAmt;
  const wVis = clamp(1.0 - rainAmt * 0.72 - fogAmt * 0.75 - snowAmt * 0.48, 0.14, 1.0);
  const sp = SUN_PRESETS_V60[tod] || SUN_PRESETS_V60.day;
  sunDiscMatV60.uniforms.uOpacity.value = clamp(0.96 * wVis, 0.08, 0.98);
  sunCoronaMatV60.opacity = clamp((tod === 'night' ? 0.36 : tod === 'dusk' ? 0.84 : 0.72) * wVis, 0.04, 0.9);
  stars.visible = tod === 'night' && rainAmt < 0.18 && fogAmt < 0.25 && snowAmt < 0.18;
  hemi.intensity = E.hemiI * lerp(1.0, 0.80, clamp(rainAmt * 0.7 + fogAmt * 0.7, 0, 1));
  dirL.intensity = E.dirI * lerp(1.0, 0.70, clamp(rainAmt * 0.8 + fogAmt * 0.85, 0, 1));
  const pitchFade = E.pitch * (1 - puddleAmt * 0.08);
  for (let i = 0; i < stripeMats.length; i++) { stripeMats[i].color.setHex(stripeBase[i]); stripeMats[i].color.multiplyScalar(pitchFade); }
  if (typeof wetSheen !== 'undefined') {
    wetSheen.visible = puddleAmt > 0.24 && !!settings.reflections && (__cbIsSoftwareGl || qLvl === 'low');
    if (wetSheen.visible && wetSheen.material) wetSheen.material.opacity = (tod === 'night' ? 0.085 : tod === 'dusk' ? 0.072 : 0.060) * puddleAmt;
  }
  const partsMul = (effParts() === 2 ? 1 : 0.65) * clamp(settings.weatherIntensity / 100, 0, 1.5) * _autoPartScaleV59;
  const pOk = effParts() > 0 && settings.weatherIntensity > 0;
  rainLines.visible = pOk && rainAmt > 0.06;
  if (rainLines.visible) {
    rainGeo.setDrawRange(0, Math.floor(RAIN_N * 2 * partsMul * clamp(rainAmt * 1.15, 0.15, 1.0)));
    rainLines.material.opacity = clamp((0.26 + 0.36 * rainAmt) * clamp(settings.weatherIntensity / 100, 0.2, 1.4), 0.12, 0.74);
  }
  snowPts.visible = pOk && snowAmt > 0.06;
  if (snowPts.visible) {
    snowGeo.setDrawRange(0, Math.floor(SNOW_N * partsMul * clamp(snowAmt * 1.1, 0.18, 1.0)));
    snowPts.material.opacity = clamp((0.32 + 0.45 * snowAmt) * clamp(settings.weatherIntensity / 100, 0.2, 1.4), 0.15, 0.92);
  }
  applyPitchShadowBoundsV61(_shadowFocusXV73, _shadowFocusZV73, true);
}

// ================== Поле ==================
const ground = new THREE.Mesh(new THREE.PlaneGeometry(340, 340), groundMat);
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.025; ground.receiveShadow = false; ground.material = groundMat; scene.add(ground); freezeStatic(ground);
const fieldW = FW * S, fieldD = FH * S, hx = fieldW / 2, hz = fieldD / 2;
// Текстура травы: тонкие «травинки» разной яркости + мягкие тёмные пятна; фоллбэк до загрузки PNG.
const grassMap = (() => {
  const s = 128, c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d');
  g.fillStyle = '#dcdcdc'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 1100; i++) { const v = 175 + (_fxRandV72() * 80 | 0); g.fillStyle = `rgba(${v},${v + (_fxRandV72() * 14 | 0)},${v - 12},${0.22 + _fxRandV72() * 0.35})`; g.fillRect(_fxRandV72() * s, _fxRandV72() * s, 1, 2 + _fxRandV72() * 4); }
  for (let i = 0; i < 10; i++) { const x = _fxRandV72() * s, y = _fxRandV72() * s, gr = g.createRadialGradient(x, y, 0, x, y, 22); gr.addColorStop(0, 'rgba(60,90,40,.10)'); gr.addColorStop(1, 'rgba(60,90,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.5, 10); t.encoding = THREE.sRGBEncoding;
  t.anisotropy = __cbIsSoftwareGl ? 1 : Math.min(4, renderer.capabilities.getMaxAnisotropy()); return t;
})();
{
  const stripeMat = MPBR(0xffffff, { map: grassMap, roughness: 0.94, metalness: 0.0, vertexColors: true, envMapIntensity: 0.22 });
  if (!__cbIsSoftwareGl && stripeMat.isMeshStandardMaterial) {
    stripeMat.customProgramCacheKey = () => 'cb_grass_gta_v73';
    stripeMat.onBeforeCompile = shader => {
      shader.uniforms.uTime = grassShaderUniformsV61.uTime;
      shader.uniforms.uWetness = grassShaderUniformsV61.uWetness;
      shader.uniforms.uSunDir = grassShaderUniformsV61.uSunDir;
      shader.uniforms.uWind = grassShaderUniformsV61.uWind;
      shader.uniforms.uBallPos = grassShaderUniformsV61.uBallPos;
      shader.uniforms.uBallFire = grassShaderUniformsV61.uBallFire;
      shader.uniforms.uLampGlow = grassShaderUniformsV61.uLampGlow;
      shader.uniforms.uWearTex = grassShaderUniformsV61.uWearTex;
      shader.uniforms.uFieldSizeV68 = grassShaderUniformsV61.uFieldSizeV68;
      shader.uniforms.uFieldScale = grassShaderUniformsV61.uFieldScale;
      shader.uniforms.uActorPos = grassShaderUniformsV61.uActorPos;
      shader.uniforms.uEnvEquirect = grassShaderUniformsV61.uEnvEquirect;
      shader.uniforms.uReflections = grassShaderUniformsV61.uReflections;
      shader.uniforms.uShaderTier = grassShaderUniformsV61.uShaderTier;
      shader.uniforms.uLedColA = grassShaderUniformsV61.uLedColA;
      shader.uniforms.uLedColB = grassShaderUniformsV61.uLedColB;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWorldPosV61;')
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWorldPosV61 = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\n' +
          'uniform float uTime;\nuniform float uWetness;\nuniform vec3 uSunDir;\nuniform vec2 uWind;\n' +
          'uniform vec3 uBallPos;\nuniform float uBallFire;\nuniform float uLampGlow;\n' +
          'uniform sampler2D uWearTex;\nuniform vec2 uFieldSizeV68;\nuniform float uFieldScale;\nuniform vec4 uActorPos[16];\n' +
          'uniform sampler2D uEnvEquirect;\nuniform float uReflections;\nuniform float uShaderTier;\nuniform vec3 uLedColA;\nuniform vec3 uLedColB;\n' +
          'varying vec3 vWorldPosV61;\n' +
          'float cbHash21V64(vec2 p) { p = fract(p * vec2(127.1, 311.7)); p += dot(p, p + 34.12); return fract(p.x * p.y); }\n' +
          'float cbNoise2V64(vec2 p) {\n' +
          '  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);\n' +
          '  return mix(mix(cbHash21V64(i), cbHash21V64(i + vec2(1.0, 0.0)), u.x),\n' +
          '             mix(cbHash21V64(i + vec2(0.0, 1.0)), cbHash21V64(i + vec2(1.0, 1.0)), u.x), u.y);\n' +
          '}\n'
        )
        .replace(
          '#include <color_fragment>',
          '#include <color_fragment>\n' +
          'float macroV61 = sin(vWorldPosV61.x * 0.42) * cos(vWorldPosV61.z * 0.56) * 0.036;\n' +
          'float breezeV61 = sin(dot(vWorldPosV61.xz, normalize(uWind + vec2(0.01, 0.01))) * 0.72 - uTime * 2.2) * 0.015;\n' +
          'float bladeCoarse66 = cbNoise2V64(vWorldPosV61.xz * 4.4) - 0.5;\n' +
          'float bladeFine66 = sin(vWorldPosV61.x * 31.0 + vWorldPosV61.z * 19.0) * cos(vWorldPosV61.z * 27.0) * 0.5;\n' +
          'diffuseColor.rgb *= (1.0 + macroV61 + breezeV61 + bladeCoarse66 * 0.088 + bladeFine66 * 0.040);\n' +
          'float mowDir66 = mix(-1.0, 1.0, step(0.5, fract((vWorldPosV61.x + uFieldSizeV68.x * 0.5) / max(uFieldSizeV68.x / 6.0, 1.0))));\n' +
          'vec3 viewDirV64 = normalize(vViewPosition);\n' +
          'float mowReflect66 = mowDir66 * clamp(dot(normalize(vWorldPosV61.xz + vec2(0.001)), normalize(uSunDir.xz + vec2(0.001))), -1.0, 1.0);\n' +
          'diffuseColor.rgb *= (1.0 + mowReflect66 * 0.046);\n' +
          'float fSc70 = max(uFieldScale, 0.65);\n' +
          'float gCx70 = uFieldSizeV68.x * 0.5 - 2.2 * fSc70;\n' +
          'vec2 dGoalL70 = (vWorldPosV61.xz - vec2(-gCx70, 0.0)) / fSc70;\n' +
          'vec2 dGoalR70 = (vWorldPosV61.xz - vec2( gCx70, 0.0)) / fSc70;\n' +
          'float gWL = max(0.0, 1.0 - dot(dGoalL70, vec2(0.085, 0.045) * dGoalL70));\n' +
          'float gWR = max(0.0, 1.0 - dot(dGoalR70, vec2(0.085, 0.045) * dGoalR70));\n' +
          'float gWM = max(0.0, 1.0 - dot(vWorldPosV61.xz / fSc70, vWorldPosV61.xz / fSc70) * 0.095);\n' +
          'float spotWear66 = clamp((gWL * gWL + gWR * gWR) * 0.72 + gWM * gWM * 0.35, 0.0, 1.0);\n' +
          'diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.05, 0.96, 0.82), spotWear66 * 0.20);\n' +
          'vec2 wearUv68 = clamp(vec2(vWorldPosV61.x / uFieldSizeV68.x + 0.5, 1.0 - (vWorldPosV61.z / uFieldSizeV68.y + 0.5)), 0.0, 1.0);\n' +
          'vec3 wearTex68 = texture2D(uWearTex, wearUv68).rgb;\n' +
          'float mudMask68 = clamp(wearTex68.r * (0.76 + 0.44 * bladeCoarse66), 0.0, 1.0);\n' +
          'float scuffMask68 = clamp(wearTex68.g, 0.0, 1.0);\n' +
          'vec3 soilCol68 = vec3(0.22, 0.15, 0.08) * (1.0 - uWetness * 0.34);\n' +
          'diffuseColor.rgb = mix(diffuseColor.rgb, soilCol68, mudMask68 * 0.74);\n' +
          'diffuseColor.rgb *= (1.0 - scuffMask68 * 0.34);\n' +
          'float cbPuddle65 = 0.0;\n' +
          'if (uWetness > 0.14) {\n' +
          '  float cbWetNoise65 = cbNoise2V64(vWorldPosV61.xz * 0.24) * 0.65 + cbNoise2V64(vWorldPosV61.xz * 0.64 + 7.2) * 0.35;\n' +
          '  cbPuddle65 = smoothstep(0.55, 0.72, cbWetNoise65) * smoothstep(0.16, 0.90, uWetness) * 0.78;\n' +
          '  cbPuddle65 = clamp(cbPuddle65 + mudMask68 * uWetness * 0.36, 0.0, 0.86);\n' +
          '  diffuseColor.rgb *= mix(1.0, 0.34, cbPuddle65);\n' +
          '}\n' +
          'float sunElevV61 = clamp(uSunDir.y * 1.4, 0.14, 1.0);\n' +
          '#ifndef FLAT_SHADED\n' +
          'float grazV61 = pow(1.0 - clamp(abs(dot(normalize(vNormal), viewDirV64)), 0.0, 1.0), 3.1);\n' +
          '#else\n' +
          'float grazV61 = pow(1.0 - clamp(abs(viewDirV64.y), 0.0, 1.0), 3.1);\n' +
          '#endif\n' +
          'diffuseColor.rgb += vec3(0.030, 0.064, 0.016) * sunElevV61 * grazV61 * (1.0 - cbPuddle65) * (1.0 - mudMask68 * 0.7);\n' +
          'float backLight77 = clamp(dot(normalize(-vViewPosition), normalize(uSunDir)), 0.0, 1.0);\n' +
          'vec3 grassSSS77 = vec3(0.09, 0.19, 0.038) * (0.26 + pow(backLight77, 2.5) * 0.74) * sunElevV61 * (1.0 - cbPuddle65) * (1.0 - mudMask68);\n' +
          'float turfDew79 = smoothstep(0.90, 0.99, bladeCoarse66) * pow(backLight77, 3.0) * sunElevV61 * (1.0 - cbPuddle65) * (1.0 - mudMask68);\n' +
          'diffuseColor.rgb += grassSSS77 * 0.14 + vec3(0.16, 0.18, 0.11) * turfDew79 * (0.18 + uWetness * 0.38);\n' +
          'float pitchFocus66 = 1.0 - smoothstep(14.0, 34.0, length((vWorldPosV61.xz / fSc70) * vec2(0.76, 1.0))) * (0.05 + uLampGlow * 0.06);\n' +
          'diffuseColor.rgb *= pitchFocus66;\n' +
          'float edgeDist68 = min(uFieldSizeV68.x * 0.5 - abs(vWorldPosV61.x), uFieldSizeV68.y * 0.5 - abs(vWorldPosV61.z));\n' +
          'float edgeAo68 = mix(0.84, 1.0, smoothstep(0.0, 0.70, edgeDist68));\n' +
          'float bD2V64 = dot(vWorldPosV61.xz - uBallPos.xz, vWorldPosV61.xz - uBallPos.xz);\n' +
          'float bQ64 = max(0.0, 1.0 - bD2V64 * 1.25);\n' +
          'float ballContactV64 = bQ64 * bQ64 * (1.0 - smoothstep(0.12, 1.9, uBallPos.y));\n' +
          'float actorContact68 = 0.0;\n' +
          'for (int ai = 0; ai < 8; ai++) {\n' +
          '  vec4 ap = uActorPos[ai];\n' +
          '  if (ap.w <= 0.05) break;\n' +
          '  vec2 ad = vWorldPosV61.xz - ap.xz;\n' +
          '  float ad2 = dot(ad, ad);\n' +
          '  if (ad2 < 0.72) {\n' +
          '    float aq = 1.0 - ad2 * 1.3888;\n' +
          '    actorContact68 = max(actorContact68, aq * aq * (1.0 - smoothstep(0.18, 1.35, ap.y)) * 0.36);\n' +
          '  }\n' +
          '}\n' +
          'float contactAo73 = max(ballContactV64 * 0.38, actorContact68);\n' +
          'diffuseColor.rgb *= edgeAo68 * (1.0 - contactAo73);\n'
        )
        .replace(
          '#include <normal_fragment_maps>',
          '#include <normal_fragment_maps>\n' +
          'float dryTurfMask70 = 1.0 - smoothstep(0.03, 0.24, cbPuddle65);\n' +
          'float turfGx69 = 0.0, turfGz69 = 0.0, mudGx69 = 0.0, mudGz69 = 0.0;\n' +
          'if (uShaderTier > 0.5) {\n' +
          '  turfGx69 = (sin(vWorldPosV61.x * 23.0 + vWorldPosV61.z * 11.0) * 0.07 + cos(vWorldPosV61.x * 13.0 - vWorldPosV61.z * 29.0) * 0.05) * dryTurfMask70;\n' +
          '  turfGz69 = (cos(vWorldPosV61.z * 23.0 - vWorldPosV61.x * 11.0) * 0.07 + sin(vWorldPosV61.z * 17.0 + vWorldPosV61.x * 27.0) * 0.05) * dryTurfMask70;\n' +
          '  if (mudMask68 > 0.02) {\n' +
          '    vec2 pTx69 = vec2(1.0 / 1024.0, 1.0 / 512.0);\n' +
          '    mudGx69 = (texture2D(uWearTex, clamp(wearUv68 + vec2(pTx69.x, 0.0), 0.0, 1.0)).r - wearTex68.r) * 0.34 * dryTurfMask70;\n' +
          '    mudGz69 = (texture2D(uWearTex, clamp(wearUv68 + vec2(0.0, pTx69.y), 0.0, 1.0)).r - wearTex68.r) * 0.34 * dryTurfMask70;\n' +
          '  }\n' +
          '}\n' +
          'float rainRipX70 = 0.0, rainRipZ70 = 0.0;\n' +
          'if (uShaderTier > 0.5 && cbPuddle65 > 0.16 && uWetness > 0.25) {\n' +
          '  vec2 rUv1 = vWorldPosV61.xz * 1.25;\n' +
          '  vec2 rCell1 = floor(rUv1);\n' +
          '  float rSeed1 = cbHash21V64(rCell1 + 1.3);\n' +
          '  if (rSeed1 > 0.35) {\n' +
          '    vec2 rLoc1 = fract(rUv1) - 0.5 - (vec2(rSeed1, fract(rSeed1 * 7.3)) - 0.5) * 0.44;\n' +
          '    float rPh1 = fract(rSeed1 * 5.7 + uTime * (0.95 + rSeed1 * 0.45));\n' +
          '    float rD1 = length(rLoc1);\n' +
          '    float rEdge1 = max(0.0, 1.0 - abs(rD1 - rPh1 * 0.35) * 9.0);\n' +
          '    float rRing1 = rEdge1 * rEdge1 * (1.0 - rPh1) * sin((rD1 - rPh1 * 0.35) * 36.0);\n' +
          '    vec2 rDir1 = rD1 > 0.001 ? rLoc1 / rD1 : vec2(0.0);\n' +
          '    rainRipX70 = rDir1.x * rRing1 * 0.048;\n' +
          '    rainRipZ70 = rDir1.y * rRing1 * 0.048;\n' +
          '  }\n' +
          '  float wRipple = sin(vWorldPosV61.x * 5.6 + uTime * 2.9) * cos(vWorldPosV61.z * 5.2 - uTime * 2.3) * 0.011;\n' +
          '  rainRipX70 += wRipple; rainRipZ70 -= wRipple * 0.8;\n' +
          '}\n' +
          'vec3 worldUpV69 = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);\n' +
          'vec3 microPerturbW69 = vec3(turfGx69 - mudGx69, 0.0, turfGz69 - mudGz69);\n' +
          'normal = normalize(normal + (viewMatrix * vec4(microPerturbW69, 0.0)).xyz);\n' +
          'float flatPuddle70 = smoothstep(0.04, 0.32, cbPuddle65) * 0.99;\n' +
          'normal = normalize(mix(normal, worldUpV69, flatPuddle70) + (viewMatrix * vec4(rainRipX70, 0.0, rainRipZ70, 0.0)).xyz);\n' +
          'vec3 puddleWorldNorm73 = normalize(mix(vec3((turfGx69 - mudGx69) * 1.8, 1.0, (turfGz69 - mudGz69) * 1.8), vec3(rainRipX70 * 2.4, 1.0, rainRipZ70 * 2.4), flatPuddle70));\n'
        )
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\n' +
          'roughnessFactor = mix(roughnessFactor, 0.90, mudMask68 * 0.65);\n' +
          'roughnessFactor = mix(roughnessFactor, 0.36, clamp(uWetness * 0.65, 0.0, 0.65));\n' +
          'roughnessFactor = mix(roughnessFactor, 0.045, smoothstep(0.10, 0.58, cbPuddle65));'
        )
        .replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\n' +
          'if (cbPuddle65 > 0.02 || uWetness > 0.24 || uBallFire > 0.01) {\n' +
          '  if ((cbPuddle65 > 0.02 || uWetness > 0.24) && uReflections > 0.5 && uShaderTier > 0.5) {\n' +
          '    vec3 worldView73 = normalize(vWorldPosV61 - cameraPosition);\n' +
          '    vec3 reflW73 = reflect(worldView73, puddleWorldNorm73);\n' +
          '    reflW73.y = abs(reflW73.y);\n' +
          '    vec2 envUv73 = clamp(vec2(reflW73.x * 0.15915 + 0.5, 0.5 + reflW73.y * 0.31831), vec2(0.02), vec2(0.98));\n' +
          '    vec3 envSrgb73 = texture2D(uEnvEquirect, envUv73, mix(3.2, 0.25, smoothstep(0.06, 0.56, cbPuddle65))).rgb;\n' +
          '    vec3 envLin73 = envSrgb73 * envSrgb73;\n' +
          '    float cosV73 = clamp(-dot(worldView73, puddleWorldNorm73), 0.0, 1.0);\n' +
          '    float fresV73 = 0.03 + 0.97 * pow(1.0 - cosV73, 3.6);\n' +
          '    float wetSheenMask73 = clamp(cbPuddle65 * 0.92 + smoothstep(0.24, 0.96, uWetness) * (1.0 - cbPuddle65) * 0.22, 0.0, 1.0);\n' +
          '    float reflOcclude73 = 1.0 - clamp(contactAo73 * 1.45, 0.0, 0.78);\n' +
          '    float ledEdgeZ73 = smoothstep(4.2, 0.0, uFieldSizeV68.y * 0.5 - abs(vWorldPosV61.z));\n' +
          '    float ledEdgeX73 = smoothstep(3.8, 0.0, uFieldSizeV68.x * 0.5 - abs(vWorldPosV61.x));\n' +
          '    float ledProx73 = max(ledEdgeZ73, ledEdgeX73);\n' +
          '    float ledWave73 = 0.5 + 0.5 * sin(vWorldPosV61.x * 0.65 + vWorldPosV61.z * 0.65 - uTime * 1.2 + rainRipX70 * 14.0);\n' +
          '    vec3 ledBounce73 = mix(uLedColA, uLedColB, ledWave73) * ledProx73 * (0.14 + uLampGlow * 0.36) * wetSheenMask73;\n' +
          '    vec3 sunViewP69 = normalize((viewMatrix * vec4(uSunDir, 0.0)).xyz);\n' +
          '    vec3 halfP69 = normalize(sunViewP69 + viewDirV64);\n' +
          '    float waterSpec69 = pow(max(0.0, dot(normal, halfP69)), 112.0) * smoothstep(0.18, 0.72, cbPuddle65);\n' +
          '    totalEmissiveRadiance += (envLin73 * fresV73 * wetSheenMask73 * (0.48 + 0.32 * uLampGlow) + ledBounce73) * reflOcclude73 + vec3(0.32, 0.42, 0.55) * min(waterSpec69, 0.75) * (0.04 + uLampGlow * 0.10) * reflOcclude73;\n' +
          '  } else if (cbPuddle65 > 0.02) {\n' +
          '    float fresV65 = pow(1.0 - clamp(abs(dot(normal, viewDirV64)), 0.0, 1.0), 2.5);\n' +
          '    vec3 reflTintV65 = mix(vec3(0.08, 0.14, 0.22), vec3(0.16, 0.24, 0.36), uLampGlow * 0.75);\n' +
          '    totalEmissiveRadiance += reflTintV65 * cbPuddle65 * (0.06 + 0.14 * fresV65);\n' +
          '  }\n' +
          '  if (uBallFire > 0.01) {\n' +
          '    float firePool = max(0.0, 1.0 - bD2V64 * 0.08) * uBallFire;\n' +
          '    totalEmissiveRadiance += vec3(0.82, 0.34, 0.06) * firePool * firePool * (1.0 + cbPuddle65 * 0.85);\n' +
          '  }\n' +
          '}\n'
        );
    };
  }
  stripeMats.push(stripeMat); stripeBase.push(0xffffff);
  const w = fieldW / 12, stripeGeos = [], cTmp = new THREE.Color();
  for (let i = 0; i < 12; i++) {
    const base = new THREE.Color(i % 2 ? 0x156825 : 0x28923c).offsetHSL(((i % 3) - 1) * 0.005, 0.03, 0).getHex();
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
  pitchMesh.receiveShadow = true; scene.add(pitchMesh); freezeStatic(pitchMesh);
}
// V53: 1024x1024 травяное покрытие + рельефная bump-карта на GPU
cbLoadTex('grass-field.png', { rx: 1.5, ry: 10, aniso: 8 }, tex => {
  stripeMats.forEach(m => { m.map = tex; m.needsUpdate = true; });
});
if (!__cbIsSoftwareGl) {
  cbLoadTex('grass-bump.png', { rx: 1.5, ry: 10, linear: true, aniso: 4 }, tex => {
    const lv = gfxLevel();
    const sc = settings.grassDetail ? (lv === 'low' ? 0.025 : lv === 'med' ? 0.044 : 0.068) : 0;
    stripeMats.forEach(m => { m.bumpMap = tex; m.bumpScale = sc; m.needsUpdate = true; });
  });
}

// Тартановая беговая дорожка и техническая зона вокруг поля (1 draw call)
const trackMat = MPBR(0xffffff, { roughness: 0.90, metalness: 0.0, envMapIntensity: 0.16, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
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
  const trackMesh = new THREE.Mesh(tg, trackMat); trackMesh.receiveShadow = false; scene.add(trackMesh); freezeStatic(trackMesh);
}

// Слой износа штрафных площадей и ромбовидной стрижки газона (заменяет грубые круги на pitch-wear.png)
const patchPlane = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  for (let i = 0; i < 46; i++) { const x = _fxRandV72() * 256, y = _fxRandV72() * 128, r = 14 + _fxRandV72() * 30, dark = _fxRandV72() < 0.55, gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, dark ? 'rgba(8,48,14,.13)' : 'rgba(170,255,110,.07)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); }
  const t = new THREE.CanvasTexture(c), m = new THREE.Mesh(new THREE.PlaneGeometry(fieldW, fieldD), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  cbLoadTex('pitch-wear.png', { clamp: true, aniso: 4 }, tex => { m.material.map = tex; m.material.needsUpdate = true; });
  m.rotation.x = -Math.PI / 2; m.position.y = 0.008; m.renderOrder = 1; m.material.polygonOffset = true; m.material.polygonOffsetFactor = -1; m.material.polygonOffsetUnits = -1; scene.add(m); return m;
})();
const wetSheen = new THREE.Mesh(new THREE.PlaneGeometry(fieldW, fieldD), new THREE.MeshBasicMaterial({color:0x9cc9ff,transparent:true,opacity:.055,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
wetSheen.rotation.x=-Math.PI/2; wetSheen.position.y=.016; wetSheen.visible=false; wetSheen.renderOrder=2; scene.add(wetSheen);

if (cbGfxV68) {
  snowDriftsV68 = cbGfxV68.createSnowDrifts(scene, hx, hz, groundTexPack.snow);
  if (snowDriftsV68 && snowDriftsV68.meshes) {
    for (let i = 0; i < snowDriftsV68.meshes.length; i++) snowTrimV57.push(snowDriftsV68.meshes[i]);
  }
  if (!__cbIsSoftwareGl && cbPitchWearV68) {
    grass3DV68 = cbGfxV68.createGrass3DField(scene, grassShaderUniformsV61, cbPitchWearV68.texture, fieldW, fieldD, 4200);
  }
  atmoFxV68 = cbGfxV68.createAtmosphereEffects(scene, grassShaderUniformsV61, hx, hz, softTex);
  if (atmoFxV68 && atmoFxV68.ripIM) atmoFxV68.ripIM.userData.fieldDynamic = true;
  if (cbGfxV68.createMatchVfxSystem) cbMatchVfxV78 = cbGfxV68.createMatchVfxSystem(scene, BR * S);
}

// V53/V83: белая разметка (линии, точки, круг, дуги штрафной и угловых) объединена в 1 weathered BufferGeometry, угловые флажки — в 3 InstancedMesh
const lineM = MPBR(0xf6f8f2, { roughness: 0.84, metalness: 0.0, envMapIntensity: 0.14 });
lineM.polygonOffset = true; lineM.polygonOffsetFactor = -3; lineM.polygonOffsetUnits = -3;
if (!__cbIsSoftwareGl && cbPitchWearV68 && lineM.isMeshStandardMaterial) {
  lineM.customProgramCacheKey = () => 'cb_pitch_chalk_v83';
  lineM.onBeforeCompile = shader => {
    shader.uniforms.uWearTex = { value: cbPitchWearV68.texture };
    shader.uniforms.uFieldSizeV68 = grassShaderUniformsV61.uFieldSizeV68;
    shader.uniforms.uWetness = grassShaderUniformsV61.uWetness;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLineWorldV83;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvLineWorldV83 = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform sampler2D uWearTex;\nuniform vec2 uFieldSizeV68;\nuniform float uWetness;\nvarying vec3 vLineWorldV83;\n' +
        'float cbLineHash83(vec2 p) { p = fract(p * vec2(127.1, 311.7)); p += dot(p, p + 34.12); return fract(p.x * p.y); }\n' +
        'float cbLineNoise83(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f); return mix(mix(cbLineHash83(i), cbLineHash83(i + vec2(1.0, 0.0)), u.x), mix(cbLineHash83(i + vec2(0.0, 1.0)), cbLineHash83(i + vec2(1.0, 1.0)), u.x), u.y); }\n'
      )
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n' +
        'vec2 lineWearUv83 = clamp(vec2(vLineWorldV83.x / uFieldSizeV68.x + 0.5, 1.0 - (vLineWorldV83.z / uFieldSizeV68.y + 0.5)), 0.0, 1.0);\n' +
        'vec3 lineWear83 = texture2D(uWearTex, lineWearUv83).rgb;\n' +
        'float chalkGrain83 = cbLineNoise83(vLineWorldV83.xz * 7.5) * 0.65 + cbLineNoise83(vLineWorldV83.xz * 22.0) * 0.35;\n' +
        'diffuseColor.rgb *= mix(0.84, 1.02, chalkGrain83);\n' +
        'float mudOnLine83 = clamp(lineWear83.r * 0.85, 0.0, 0.82);\n' +
        'float scuffOnLine83 = clamp(lineWear83.g * 0.52, 0.0, 0.55);\n' +
        'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.24, 0.17, 0.09), mudOnLine83 * 0.58);\n' +
        'diffuseColor.rgb *= (1.0 - scuffOnLine83 * 0.34 - smoothstep(0.10, 0.90, uWetness) * 0.10);\n'
      )
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.24, smoothstep(0.10, 0.90, uWetness) * 0.62);\n'
      );
  };
}
{
  const lineGeos = [];
  const addQuadLine = (x1, z1, x2, z2, t) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    if (len < 0.001) return;
    const g = new THREE.PlaneGeometry(len, t || 0.14);
    g.rotateX(-Math.PI / 2); g.rotateY(-Math.atan2(z2 - z1, x2 - x1)); g.translate((x1 + x2) / 2, 0.027, (z1 + z2) / 2);
    lineGeos.push(g);
  };
  const addFlatMeshGeo = (g, x, y, z) => { g.rotateX(-Math.PI / 2); g.translate(x, y, z); lineGeos.push(g); };
  const addArcQuadChain = (pts, width) => {
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1], p1 = pts[i];
      const dx = p1[0] - p0[0], dz = p1[2] - p0[2], l = Math.hypot(dx, dz);
      if (l < 0.002) continue;
      const g = new THREE.PlaneGeometry(l + 0.03, width || 0.12);
      g.rotateX(-Math.PI / 2); g.rotateY(-Math.atan2(dz, dx));
      g.translate((p0[0] + p1[0]) * 0.5, p0[1], (p0[2] + p1[2]) * 0.5);
      lineGeos.push(g);
    }
  };
  addQuadLine(-hx, -hz, hx, -hz); addQuadLine(-hx, hz, hx, hz); addQuadLine(-hx, -hz, -hx, hz); addQuadLine(hx, -hz, hx, hz); addQuadLine(0, -hz, 0, hz);
  [-1, 1].forEach(sd => {
    const gx = sd * hx, edge = sd * (hx - 7.5), spotX = sd * (hx - 5.5);
    addQuadLine(gx, -7, edge, -7); addQuadLine(gx, 7, edge, 7); addQuadLine(edge, -7, edge, 7);
    addFlatMeshGeo(new THREE.CircleGeometry(0.13, 14), spotX, 0.029, 0);
    const arcPts = [];
    for (let i = 0; i <= 40; i++) {
      const a = i / 40 * Math.PI * 2, x = spotX + sd * 2.2 * Math.cos(a), z = 2.2 * Math.sin(a);
      if (sd * x < hx - 7.5 - 0.01) arcPts.push([x, 0.028, z]);
    }
    addArcQuadChain(arcPts, 0.13);
    const bx = sd * hx, bi = sd * (hx - 4.5);
    addQuadLine(bx, -4.5, bi, -4.5); addQuadLine(bx, 4.5, bi, 4.5); addQuadLine(bi, -4.5, bi, 4.5);
    addFlatMeshGeo(new THREE.CircleGeometry(0.12, 12), sd * (hx - 3.2), 0.029, 0);
  });
  addFlatMeshGeo(new THREE.RingGeometry(2.68, 2.82, 48), 0, 0.029, 0);
  addFlatMeshGeo(new THREE.CircleGeometry(0.16, 16), 0, 0.029, 0);

  const poleGeo = new THREE.CylinderGeometry(.032, .042, 1.38, 10);
  const socketGeo = new THREE.CylinderGeometry(.075, .09, 0.09, 10);
  const flagShape = new THREE.Shape();
  flagShape.moveTo(0, 0); flagShape.lineTo(0.46, 0.14); flagShape.lineTo(0, 0.30); flagShape.closePath();
  const flagGeo = new THREE.ExtrudeGeometry(flagShape, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1 });
  const flagMatV68 = MPBR(0xffffff, { roughness: 0.58, metalness: 0.04, side: THREE.DoubleSide });
  if (!__cbIsSoftwareGl && flagMatV68.isMaterial) {
    flagMatV68.customProgramCacheKey = () => 'cb_flag_cloth_v68';
    flagMatV68.onBeforeCompile = shader => {
      shader.uniforms.uTime = grassShaderUniformsV61.uTime;
      shader.uniforms.uWind = grassShaderUniformsV61.uWind;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform vec2 uWind;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n' +
          'float flPin = clamp(position.x / 0.46, 0.0, 1.0);\n' +
          'float flSpd = length(uWind) + 0.8;\n' +
          'float flSeed = instanceMatrix[3][0] * 0.37 + instanceMatrix[3][2] * 0.53;\n' +
          'transformed.z += sin(uTime * (5.2 + flSpd * 1.4) - position.x * 11.0 + flSeed) * (0.045 + min(flSpd, 4.0) * 0.015) * flPin;\n' +
          'transformed.y += cos(uTime * 4.1 - position.x * 8.0 + flSeed) * 0.018 * flPin;'
        );
    };
  }
  const polesIM = new THREE.InstancedMesh(poleGeo, MPBR(0xf4f7ff, { roughness: 0.35, metalness: 0.25 }), 4);
  const socketsIM = new THREE.InstancedMesh(socketGeo, MPBR(0x283244, { roughness: 0.32, metalness: 0.6 }), 4);
  const flagsIM = new THREE.InstancedMesh(flagGeo, flagMatV68, 4);
  const cObj = new THREE.Object3D(), cCol = new THREE.Color(), flagBases = [];
  let fi = 0;
  [-1, 1].forEach(sx => [-1, 1].forEach(sz => {
    const cornerPts = [];
    for (let i = 0; i <= 10; i++) {
      const a = i / 10 * Math.PI / 2;
      cornerPts.push([sx * (hx - 0.55 * Math.cos(a)), 0.028, sz * (hz - 0.55 * Math.sin(a))]);
    }
    addArcQuadChain(cornerPts, 0.12);
    const px = sx * (hx - .4), pz = sz * (hz - .4), baseYaw = sx > 0 ? Math.PI : 0;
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
  scene.add(polesIM); scene.add(socketsIM); scene.add(flagsIM);
  freezeStatic(socketsIM);
  polesIM.userData.dynamicV57 = true; flagsIM.userData.dynamicV57 = true;
  _cornerFlagsV61 = { mesh: flagsIM, polesMesh: polesIM, dummy: new THREE.Object3D(), bases: flagBases };

  let nv = 0, ni = 0; lineGeos.forEach(g => { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let vo = 0, io = 0;
  lineGeos.forEach(g => {
    const a = g.attributes, n = a.position.count;
    pos.set(a.position.array, vo * 3);
    if (a.normal) nor.set(a.normal.array, vo * 3);
    if (a.uv) uv.set(a.uv.array, vo * 2);
    if (g.index) { for (let i = 0; i < g.index.count; i++) idx[io++] = g.index.getX(i) + vo; }
    else { for (let i = 0; i < n; i++) idx[io++] = vo + i; }
    vo += n; g.dispose();
  });
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  lg.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  lg.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  lg.setIndex(new THREE.BufferAttribute(idx, 1));
  const pitchLinesMesh = new THREE.Mesh(lg, lineM); pitchLinesMesh.renderOrder = 3; pitchLinesMesh.receiveShadow = true; scene.add(pitchLinesMesh); freezeStatic(pitchLinesMesh);
}

// --- ворота ---
const nets = [];
const postM = MPBR(0xffffff, { roughness: 0.20, metalness: 0.68, envMapIntensity: 0.95 }), gw = GH * S, gHt = 2.4, gDepth = 1.6;
const postMatsV57 = [postM, postM.clone()];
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
  frameMesh.castShadow = true;
  frameMesh.userData.cowballPropCaster = true;
  frameMesh.userData.dynamicV57 = true;
  frameMesh.userData.bx = originX; frameMesh.userData.by = 0; frameMesh.userData.bz = 0;
  fRef.meshes.push(frameMesh);
  scene.add(frameMesh);
  // Crisp opaque matte snow cap on crossbar (fixes snowCoverMat shader z-fighting artifact)
  const frostBarMat = MPBR(0xeef6ff, { roughness: 0.88, metalness: 0.0, envMapIntensity: 0.25 });
  const frostBar = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.042, gw + 0.06), frostBarMat);
  frostBar.position.set(gx, gHt + 0.092, 0); frostBar.visible = false; frostBar.userData.bx = gx; frostBar.userData.by = gHt + 0.092; frostBar.userData.bz = 0; scene.add(frostBar); snowTrimV57.push(frostBar);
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
  const netMat = new THREE.LineBasicMaterial({ color: 0xf6faff, transparent: true, opacity: 0.30 });
  if (!__cbIsSoftwareGl && netMat.isMaterial) {
    netMat.customProgramCacheKey = () => 'cb_net_wind_v69';
    netMat.onBeforeCompile = shader => {
      shader.uniforms.uTime = grassShaderUniformsV61.uTime;
      shader.uniforms.uWind = grassShaderUniformsV61.uWind;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform vec2 uWind;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n' +
          'float nwAnchor = smoothstep(0.10, 1.4, position.y);\n' +
          'float nwWave = sin(uTime * 2.8 + position.z * 1.4 + position.y * 1.1) * cos(uTime * 1.9 + position.x * 0.8);\n' +
          'float nwAmp = (0.014 + min(length(uWind), 5.0) * 0.009) * nwAnchor;\n' +
          'transformed.x += nwWave * nwAmp;\n' +
          'transformed.z += sin(uTime * 2.2 + position.x * 1.5) * nwAmp * 0.65;'
        );
    };
  }
  const net = new THREE.LineSegments(netGeo, netMat);
  nets.push({ geo: netGeo, mat: netMat, base: Float32Array.from(netPts), sd, front: frontX, back: backX, amp: 0, vel: 0, cy: 1, cz: 0 });
  net.frustumCulled = false; scene.add(net);
  const gm = new THREE.MeshBasicMaterial({ color: 0x3a86ff, transparent: true, opacity: 0.10, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); goalMats.push(gm);
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(1.4, gw + 1), gm);
  mat.rotation.x = -Math.PI / 2; mat.position.set(gx - sd * 0.8, 0.018, 0); mat.renderOrder = 2; scene.add(mat); freezeStatic(mat);
});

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
    p.castShadow = true;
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
  const g = c.getContext('2d'), n = 4, pw = (c.width / n) | 0;
  g.clearRect(0, 0, c.width, c.height);
  for (let i = 0; i < n; i++) {
    const b = AD_BRANDS[(shift + i) % AD_BRANDS.length];
    drawBrandPanel(g, b, i * pw, pw, c.height, texSlot, i);
  }
}
function adTexture(shift, repeatX, texSlot) {
  const c = document.createElement('canvas'); c.width = 4096; c.height = 256;
  paintAdCanvasV78(c, shift, texSlot);
  const tx = new THREE.CanvasTexture(c); tx.wrapS = THREE.RepeatWrapping; tx.encoding = THREE.sRGBEncoding;
  tx.repeat.set(Math.max(1, Math.round(repeatX || 2)), 1);
  tx.anisotropy = __cbIsSoftwareGl ? 1 : Math.min(4, renderer.capabilities.getMaxAnisotropy());
  return tx;
}
const adTexA = adTexture(0, 2, 'A'), adTexB = adTexture(4, 1, 'B');
function rebuildAdTexturesV78() {
  if (adTexA && adTexA.image) { paintAdCanvasV78(adTexA.image, 0, 'A'); adTexA.needsUpdate = true; }
  if (adTexB && adTexB.image) { paintAdCanvasV78(adTexB.image, 4, 'B'); adTexB.needsUpdate = true; }
}
const adMat = MPBR(0xb2bed2, { map: adTexA, emissive: 0xffffff, emissiveMap: adTexA, emissiveIntensity: 0.14, roughness: 0.42, metalness: 0.14 }), adMat2 = MPBR(0xb2bed2, { map: adTexB, emissive: 0xffffff, emissiveMap: adTexB, emissiveIntensity: 0.14, roughness: 0.42, metalness: 0.14 }), darkM = M(0x0a0e17);
const adCapMatV78 = MPBR(0x283247, { roughness: 0.34, metalness: 0.65 });
[-hz - 1.05, hz + 1.05].forEach(z => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(fieldW + 4.4, 0.96, 0.24), [darkM, darkM, adCapMatV78, darkM, adMat, adMat]);
  b.position.set(0, 0.48, z); scene.add(b); freezeStatic(b);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(fieldW + 4.48, 0.08, 0.28), adCapMatV78);
  rail.position.set(0, 0.99, z); scene.add(rail); freezeStatic(rail);
});
[-1, 1].forEach(sd => {
  const m2 = [darkM, darkM, adCapMatV78, darkM, darkM, darkM]; m2[sd > 0 ? 1 : 0] = adMat2;
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.96, fieldD + 2.4), m2);
  b.position.set(sd * (hx + gDepth + 0.65), 0.48, 0); scene.add(b); freezeStatic(b);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, fieldD + 2.48), adCapMatV78);
  rail.position.set(sd * (hx + gDepth + 0.65), 0.99, 0); scene.add(rail); freezeStatic(rail);
});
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
  const lm = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map: lt, transparent: true, opacity: 0.24, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  lm.rotation.x = -Math.PI / 2; lm.position.set(0, 0.023, 0); lm.renderOrder = 3; scene.add(lm); freezeStatic(lm); }

// Табло над главной трибуной: 1536x320 широкий центральный баннер чемпионата/стадиона + живой счёт
const boardCanvas = document.createElement('canvas'); boardCanvas.width = 1536; boardCanvas.height = 320;
const boardCtx = boardCanvas.getContext('2d'), boardTexture = new THREE.CanvasTexture(boardCanvas);
boardTexture.encoding = THREE.sRGBEncoding;
boardTexture.anisotropy = __cbIsSoftwareGl ? 1 : Math.min(4, renderer.capabilities.getMaxAnisotropy());
const boardFrame = box(16.6, 3.85, 0.66, adCapMatV78); boardFrame.position.set(0, 9.25, -(hz + 8.7)); scene.add(boardFrame); freezeStatic(boardFrame);
const boardCrownV77 = box(17.1, 0.26, 0.78, MPBR(0x28354d, { roughness: 0.28, metalness: 0.72 })); boardCrownV77.position.set(0, 11.24, -(hz + 8.7)); scene.add(boardCrownV77); freezeStatic(boardCrownV77);
const boardLedStripV78 = box(16.2, 0.10, 0.12, new THREE.MeshBasicMaterial({ color: 0x96d438 })); boardLedStripV78.position.set(0, 11.12, -(hz + 8.32)); scene.add(boardLedStripV78); freezeStatic(boardLedStripV78);
[-1, 1].forEach(s => {
  const wing = box(0.95, 3.55, 0.42, adCapMatV78); wing.position.set(s * 8.65, 9.25, -(hz + 8.58)); wing.rotation.y = -s * 0.24; scene.add(wing); freezeStatic(wing);
});
const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(15.6, 3.24), new THREE.MeshBasicMaterial({ map: boardTexture, color: 0xd8e2f0, toneMapped: true }));
boardFace.position.set(0, 9.25, -(hz + 8.35)); scene.add(boardFace); freezeStatic(boardFace);
[-1, 1].forEach(s => { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 6.9, 10), adCapMatV78); leg.position.set(s * 7.1, 5.75, -(hz + 8.7)); scene.add(leg); freezeStatic(leg); });
let lastGoalInfoV71 = '';
function drawStadiumScoreboard() {
  const g = boardCtx;
  if (!g || typeof sideTeam === 'undefined' || typeof score === 'undefined' || typeof timeLeft === 'undefined') return;
  const W = 1536, H = 320;
  const isUcl = document.documentElement.classList.contains('th-ucl');
  g.clearRect(0, 0, W, H);
  const jImg = _cbBannerImgsV78.jumbotron;
  if (jImg && jImg.naturalWidth > 0) {
    const sw = jImg.naturalWidth * 0.68;
    const sh = Math.min(jImg.naturalHeight * 0.72, sw * (H / W));
    const sx = (jImg.naturalWidth - sw) * 0.5;
    const sy = (jImg.naturalHeight - sh) * 0.5;
    g.drawImage(jImg, sx, sy, sw, sh, 0, 0, W, H);
    const veil = g.createLinearGradient(0, 0, 0, H);
    veil.addColorStop(0, 'rgba(6,10,20,0.74)');
    veil.addColorStop(0.5, 'rgba(6,11,22,0.58)');
    veil.addColorStop(1, 'rgba(4,8,16,0.84)');
    g.fillStyle = veil; g.fillRect(0, 0, W, H);
  } else {
    const bg = g.createLinearGradient(0, 0, 0, H);
    if (isUcl) { bg.addColorStop(0, '#0d1f52'); bg.addColorStop(0.55, '#071232'); bg.addColorStop(1, '#04091a'); }
    else { bg.addColorStop(0, '#0d1729'); bg.addColorStop(0.55, '#09111f'); bg.addColorStop(1, '#050a14'); }
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
  }
  const hdrGrad = g.createLinearGradient(0, 10, W, 10);
  if (isUcl) { hdrGrad.addColorStop(0, 'rgba(56,189,248,0.12)'); hdrGrad.addColorStop(0.5, 'rgba(56,189,248,0.34)'); hdrGrad.addColorStop(1, 'rgba(56,189,248,0.12)'); }
  else { hdrGrad.addColorStop(0, 'rgba(184,255,61,0.10)'); hdrGrad.addColorStop(0.5, 'rgba(184,255,61,0.28)'); hdrGrad.addColorStop(1, 'rgba(184,255,61,0.10)'); }
  g.fillStyle = hdrGrad; g.fillRect(14, 12, W - 28, 56);
  g.strokeStyle = isUcl ? 'rgba(124,188,255,0.82)' : 'rgba(184,255,61,0.68)'; g.lineWidth = 6; g.strokeRect(8, 8, W - 16, H - 16);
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
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = 10;
  g.fillStyle = isUcl ? '#a8d5ff' : '#c9ff5c'; g.font = '900 26px Arial'; g.textAlign = 'center';
  g.fillText(`${champName}  ·  ${stadiumTitle}${wLabel}`, W / 2, 48, W - 76);

  const a = sideTeam[0], b = sideTeam[1], shown = t => t.nation ? `${t.flag} ${t.code} · ${t.name.toUpperCase()}` : `${t.code} · ${t.name.toUpperCase()}`;
  const colA = '#' + a.c1.toString(16).padStart(6, '0'), colB = '#' + b.c1.toString(16).padStart(6, '0');
  g.fillStyle = colA; g.fillRect(36, 94, 20, 96);
  g.fillStyle = colB; g.fillRect(W - 56, 94, 20, 96);
  g.font = '900 42px Arial'; g.textAlign = 'left'; g.fillStyle = '#f8fafc'; g.fillText(shown(a), 74, 154, 490);
  g.textAlign = 'right'; g.fillStyle = '#f8fafc'; g.fillText(shown(b), W - 74, 154, 490);
  g.fillStyle = 'rgba(0,0,0,0.44)'; g.fillRect(W / 2 - 170, 86, 340, 118);
  g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 2; g.strokeRect(W / 2 - 170, 86, 340, 118);
  g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = '900 98px Arial'; g.fillText(`${score[0]} : ${score[1]}`, W / 2, 178);
  const sec = Math.max(0, Math.ceil(timeLeft)), time = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  const halfLabel = (typeof matchCfg !== 'undefined' && matchCfg._effTimeSec && timeLeft < matchCfg._effTimeSec * 0.5) ? '2-Й ТАЙМ' : '1-Й ТАЙМ';
  g.fillStyle = isUcl ? '#72baff' : '#b8ff3d'; g.font = '800 32px Arial'; g.fillText(`${time} · ${halfLabel}`, W / 2, 238);
  const st = typeof stats !== 'undefined' && stats ? stats : null;
  const pTot = st && st.poss ? Math.max(1, st.poss[0] + st.poss[1]) : 1;
  const pPct = st && st.poss ? Math.round((st.poss[0] / pTot) * 100) : 50;
  const xgA = st && st.xg ? st.xg[0].toFixed(2) : '0.00', xgB = st && st.xg ? st.xg[1].toFixed(2) : '0.00';
  const ticker = lastGoalInfoV71
    ? `⚽ ${lastGoalInfoV71}  ·  ВЛАДЕНИЕ ${pPct}%/${100 - pPct}%  ·  xG ${xgA}:${xgB}`
    : `ВЛАДЕНИЕ ${pPct}% : ${100 - pPct}%  ·  xG ${xgA} : ${xgB}  ·  CHAMPIONSHIP BROADCAST`;
  g.fillStyle = 'rgba(226,238,255,0.92)'; g.font = '700 22px Arial'; g.fillText(ticker, W / 2, 286, W - 80);
  g.restore();
  boardTexture.needsUpdate = true;
}
_loadBannerImgV78('jumbotron', 'banner-jumbotron', drawStadiumScoreboard);

// --- прожекторы и деревья (деревья объединены в 2 InstancedMesh с текстурами коры и хвои) ---
const poleM = MPBR(0x2a3042, { roughness: 0.38, metalness: 0.56, envMapIntensity: 0.85 });
cbLoadTex('roof-metal.png', { rx: 1, ry: 6, aniso: 4 }, tx => { poleM.map = tx; poleM.needsUpdate = true; });
const lampHalos = [], lampBeams = [], lampBeaconsV79 = [];
const _beaconMatV79 = new THREE.MeshBasicMaterial({ color: 0xff3b4a, toneMapped: false });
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
const _beaconGeoV83 = new THREE.SphereGeometry(0.16, 8, 6);
[[-30, -hz - 9], [30, -hz - 9], [-30, hz + 9], [30, hz + 9]].forEach(([x, z], pi) => {
  const poleMesh = new THREE.Mesh(mergeGeos([
    { g: _poleShaftGeoV83, x, y: 8, z },
    { g: _polePlinthGeoV83, x, y: 0.275, z }
  ]), poleM);
  scene.add(poleMesh); freezeStatic(poleMesh);
  const headGrp = new THREE.Group(); headGrp.position.set(x, 16.4, z); headGrp.lookAt(0, 8, 0);
  headGrp.add(new THREE.Mesh(_headHousingGeoV83, poleM));
  const headDetail = new THREE.Mesh(_headDetailGeoV83, poleM); headDetail.userData.cbLodMax = 1; headGrp.add(headDetail);
  const lamp = new THREE.Mesh(_lampFaceGeoV83, lampM); lamp.position.z = 0.08; headGrp.add(lamp);
  const beacon = new THREE.Mesh(_beaconGeoV83, _beaconMatV79);
  beacon.position.set(0, 1.48, -0.14); beacon.userData.phase = pi * 1.1; headGrp.add(beacon); lampBeaconsV79.push(beacon);
  scene.add(headGrp); freezeStatic(headGrp);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0xfff2d0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  halo.scale.set(11, 11, 1); halo.position.set(x, 16.4, z); halo.visible = false; scene.add(halo); lampHalos.push(halo);
  const beamGeo = new THREE.ConeGeometry(8.8, 28, 24, 1, true);
  beamGeo.translate(0, -14, 0);
  beamGeo.rotateX(-Math.PI / 2);
  const beamMat = new THREE.ShaderMaterial({
    uniforms: cbLampBeamUniformsV64,
    vertexShader: `
      varying vec3 vNormalV;
      varying vec3 vViewPosV;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPosV = -mvPos.xyz;
        vNormalV = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uColor;
      uniform float uHaze;
      varying vec3 vNormalV;
      varying vec3 vViewPosV;
      varying vec2 vUv;
      void main() {
        vec3 n = normalize(vNormalV);
        vec3 v = normalize(vViewPosV);
        float edgeFade = pow(abs(dot(n, v)), 3.2);
        float axialFade = smoothstep(0.0, 0.34, vUv.y) * smoothstep(1.0, 0.70, vUv.y);
        float dustWave = 0.90 + 0.10 * sin(vUv.y * 12.0 - uTime * 1.35 + vUv.x * 6.283);
        float a = uOpacity * 0.72 * edgeFade * axialFade * dustWave;
        if (a <= 0.001) discard;
        gl_FragColor = vec4(uColor * (0.94 + 0.18 * uHaze), a);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
    toneMapped: false
  });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.set(x, 16.4, z); beam.lookAt(0, 0, 0); beam.visible = false; scene.add(beam); lampBeams.push(beam);
  registerStadiumSectorV62(`lamp-${pi}`, headGrp, x - 3, 14, z - 3, x + 3, 18.5, z + 3, 1, true);
  registerStadiumSectorV62(`pole-${pi}`, poleMesh, x - 1, 0, z - 1, x + 1, 16, z + 1, 1, true);
});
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

// ================== Коровы-зрители (цвета + InstancedMesh толпа) ==================
const CW = 0xf7f2e8, CB = 0x232323, CP = 0xf2a7b5, CC = 0xf3e6c4;
const specCols = [0xe23b3b, 0x2f6bff];
let standRoot = null;
const standM = MPBR(0x2c3a66, { roughness: 0.9, metalness: 0.04 }), roofM = MPBR(0x2b3345, { roughness: 0.46, metalness: 0.42 }), ledM = new THREE.MeshBasicMaterial({ color: 0xd6d0bc, toneMapped: true }), seatMats = [];
cbLoadTex('stadium-concrete.png', { rx: 2, ry: 2, aniso: 4 }, tx => { standM.map = tx; standM.needsUpdate = true; });
if (!__cbIsSoftwareGl) {
  cbLoadTex('stadium-concrete-bump.png', { rx: 2, ry: 2, linear: true, aniso: 4 }, tx => { standM.bumpMap = tx; standM.bumpScale = gfxLevel() === 'low' ? 0 : 0.04; standM.needsUpdate = true; });
}
cbLoadTex('roof-metal.png', { rx: 8, ry: 2, aniso: 4 }, tx => { roofM.map = tx; roofM.needsUpdate = true; });
const seatTexBase = (() => {   // сиденья: цветные секции вместо голого серого бетона
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'), pal = ['#d8333a', '#2a67d8', '#f2c200', '#f4f4f4', '#2aa84a', '#ff7a1a'];
  g.fillStyle = '#222a3a'; g.fillRect(0, 0, 512, 128);
  for (let sec = 0; sec < 4; sec++) { g.fillStyle = pal[(_fxRandV72() * pal.length) | 0]; for (let x = 0; x < 128; x += 16) for (let y = 6; y < 128; y += 30) g.fillRect(sec * 128 + x + 2, y, 12, 22); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding;
  t.anisotropy = __cbIsSoftwareGl ? 1 : Math.min(4, renderer.capabilities.getMaxAnisotropy());
  try { const im = new Image(); im.onload = () => { t.image = im; t.needsUpdate = true; seatMats.forEach(sm => { if (sm.map) { sm.map.image = im; sm.map.needsUpdate = true; } }); }; im.src = window.__cbTexURL('stadium-seats'); } catch (_) { window.__cbLog && window.__cbLog(_); }
  return t;
})();
function mergeGeos(parts) {   // слияние статичных геометрий со сдвигом (position/normal/uv/index)
  let nv = 0, ni = 0; parts.forEach(p => { nv += p.g.attributes.position.count; ni += p.g.index ? p.g.index.count : p.g.attributes.position.count; });
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let vo = 0, io = 0;
  parts.forEach(p => {
    const a = p.g.attributes, n = a.position.count;
    for (let i = 0; i < n; i++) {
      pos[(vo + i) * 3] = a.position.getX(i) + p.x; pos[(vo + i) * 3 + 1] = a.position.getY(i) + p.y; pos[(vo + i) * 3 + 2] = a.position.getZ(i) + p.z;
      nor[(vo + i) * 3] = a.normal.getX(i); nor[(vo + i) * 3 + 1] = a.normal.getY(i); nor[(vo + i) * 3 + 2] = a.normal.getZ(i);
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
  const seatMat = new THREE.MeshLambertMaterial({ map: tex }), pg = new THREE.PlaneGeometry(len, 1.25); seatMats.push(seatMat); own.push(seatMat, tex, pg);
  const stepParts = [], seatParts = [], pgFlat = pg.clone().rotateX(-Math.PI / 2); own.push(pgFlat);
  for (let i = 0; i < steps; i++) {
    const h = 0.7 * (i + 1), z = -i * 1.25;
    stepParts.push({ g: RBX(len, h, 1.25, 0.16), x: 0, y: h / 2, z }); seatParts.push({ g: pgFlat, x: 0, y: h + 0.015, z });
  }
  // v52: ступени и сиденья одной трибуны сливаются в 2 меша (было 2 на каждый ряд); при любой ошибке слияния работает прежний путь
  let merged = false;
  try {
    const stM = new THREE.Mesh(mergeGeos(stepParts), standM), seM = new THREE.Mesh(mergeGeos(seatParts), seatMat);
    stM.geometry.computeBoundingBox(); stM.geometry.computeBoundingSphere();
    seM.geometry.computeBoundingBox(); seM.geometry.computeBoundingSphere();
    stM.frustumCulled = seM.frustumCulled = true; gp.add(stM, seM); own.push(stM.geometry, seM.geometry); merged = true;
  } catch (err) { console.warn('stand merge fallback', err); }
  if (!merged) {
    stepParts.forEach(p => { const m = new THREE.Mesh(p.g, standM); m.position.set(p.x, p.y, p.z); gp.add(m); });
    seatParts.forEach(p => { const m = new THREE.Mesh(p.g, seatMat); m.position.set(p.x, p.y, p.z); gp.add(m); });
  }
  const back = box(len, 0.7 * steps + 2.5, 0.3, standM); back.position.set(0, (0.7 * steps + 2.5) / 2, -steps * 1.25 - 0.2); gp.add(back); own.push(back.geometry);
  const roofDetailParts = [], roofDetailTmp = [];
  const tierTrimG = new THREE.BoxGeometry(len + 0.4, 0.22, 0.38); roofDetailTmp.push(tierTrimG);
  roofDetailParts.push({ g: tierTrimG, x: 0, y: 0.7 * steps + 1.05, z: -steps * 1.25 + 0.06 });
  // Concrete aisle handrails & warm illuminated vomitory portals across stand tiers
  const railMat = MPBR(0x94a3b8, { roughness: 0.35, metalness: 0.65 }); own.push(railMat);
  const railCount = Math.max(2, Math.floor(len / 12));
  const railGeo = new THREE.BoxGeometry(0.08, 0.55, steps * 1.32); own.push(railGeo);
  const railIM = new THREE.InstancedMesh(railGeo, railMat, railCount);
  const rObj = new THREE.Object3D();
  for (let ri = 0; ri < railCount; ri++) {
    const rx = -len * 0.40 + (railCount > 1 ? ri * ((len * 0.80) / (railCount - 1)) : 0);
    rObj.position.set(rx, 0.7 * (steps * 0.52) + 0.52, -steps * 0.58);
    rObj.rotation.set(Math.atan2(0.7, 1.25), 0, 0);
    rObj.updateMatrix(); railIM.setMatrixAt(ri, rObj.matrix);
  }
  railIM.instanceMatrix.needsUpdate = true; railIM.userData.cbLodMax = 1; gp.add(railIM);
  const vomMat = MPBR(0x0b111e, { roughness: 0.9, emissive: 0x1e3a5f, emissiveIntensity: 0.55 }); own.push(vomMat);
  const vomGeo = new THREE.BoxGeometry(2.4, 1.8, 0.55), vomY = 0.7 * Math.floor(steps * 0.45) + 0.9, vomZ = -Math.floor(steps * 0.45) * 1.25 - 0.18;
  const vomMesh = new THREE.Mesh(mergeGeos([{ g: vomGeo, x: -len * 0.28, y: vomY, z: vomZ }, { g: vomGeo, x: len * 0.28, y: vomY, z: vomZ }]), vomMat);
  vomMesh.userData.cbLodMax = 1; gp.add(vomMesh); own.push(vomMesh.geometry); vomGeo.dispose();
  if (roof) {   // навес над главной трибуной: плита, светящийся край, пресс-ложа, акустические порталы и колонны
    const top = 0.7 * steps + 4.4, rf = new THREE.Mesh(RBX(len, 0.22, 7, 0.07), roofM); rf.position.set(0, top, -2.9); rf.rotation.x = 0.1; gp.add(rf); own.push(rf.geometry);
    const fascia = box(len + 0.2, 0.32, 0.24, MPBR(0x161d2b, { roughness: 0.36, metalness: 0.58 })); fascia.position.set(0, top - 0.14, 0.62); fascia.userData.cbLodMax = 1; gp.add(fascia); own.push(fascia.geometry);
    const pressMat = MPBR(0x1b3454, { roughness: 0.18, metalness: 0.45, emissive: 0x102845, emissiveIntensity: 0.45 });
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
    classic: { stand: 0x2c3a66, fog: 170, ad: 0xffffff, seat: 0xffffff, track: 0xffffff },
    arena:   { stand: 0x34476e, fog: 205, ad: 0xc6d6ff, seat: 0xd6e4ff, track: 0xd8e4ff },
    dome:    { stand: 0x4a5170, fog: 145, ad: 0xe6eaff, seat: 0xe8ecff, track: 0xc8d2ea },
    coastal: { stand: 0x1d6a82, fog: 190, ad: 0x8cf0e4, seat: 0xb8f6ee, track: 0xf4dca8 },
    neon:    { stand: 0x3b2a78, fog: 180, ad: 0xc7ff3d, seat: 0xe0c8ff, track: 0x7a65c8 },
    royal:   { stand: 0x4a2d62, fog: 175, ad: 0xffd66b, seat: 0xffe0a0, track: 0xe6b89c },
    desert:  { stand: 0x8a5a3c, fog: 165, ad: 0xffd19b, seat: 0xffd6a8, track: 0xf0c08a },
    winter:  { stand: 0x5a7690, fog: 185, ad: 0xe8f6ff, seat: 0xe8f6ff, track: 0xd2e6f8 }
  };
  const pal = palettes[mode] || palettes.classic;
  standM.color.setHex(pal.stand); roofM.color.setHex(pal.stand).multiplyScalar(1.3); seatMats.forEach(m => m.color.setHex(pal.seat));
  applyStadiumCustomizationV57(pal.seat);
  if (typeof trackMat !== 'undefined') trackMat.color.setHex(pal.track);
  const nextGroundTex = mode === 'desert' ? groundTexPack.sand : mode === 'winter' ? groundTexPack.snow : groundTexPack.turf;
  if (nextGroundTex && groundMat.map !== nextGroundTex) { groundMat.map = nextGroundTex; groundMat.needsUpdate = true; }
  groundMat.color.setHex(mode === 'desert' ? 0xd9b77a : mode === 'winter' ? 0xeaf4ff : ENVS[curEnv.tod].ground);
  curFogMetaV64.baseFar = pal.fog;
  if (scene.fog) scene.fog.far = pal.fog * (curFogMetaV64.farMul || 1.0) * ((settings.viewDist || 100) / 100);
  if (typeof adMat !== 'undefined' && adMat) {
    adMat.color.setHex(pal.ad).multiplyScalar(0.56); if (adMat.emissive) adMat.emissive.setHex(pal.ad).multiplyScalar(0.75);
    if (typeof adMat2 !== 'undefined' && adMat2) { adMat2.color.setHex(pal.ad).multiplyScalar(0.56); if (adMat2.emissive) adMat2.emissive.setHex(pal.ad).multiplyScalar(0.75); }
  }
}
let crowdBodies = null, crowdHeads = null, crowdMuzzlesV24 = null, crowdEarsV24=null, crowdHornsV24=null, crowdScarvesV24=null, crowdInstData = [], crowdWaveTick = 0, crowdWaveTime = 0;
const crowdInstObj = new THREE.Object3D();
function buildCrowdInstances(root, E, outer, fill) {
  crowdInstData = []; crowdBodies = crowdHeads = crowdMuzzlesV24 = crowdEarsV24 = crowdHornsV24 = crowdScarvesV24 = null;
  if (fill <= 0) return;
  const level = gfxLevel(), detail = settings.stadiumDetail || 'auto';
  const baseBudget = settings.powerSave || level === 'low' || detail === 'low' ? 140 : detail === 'medium' || level === 'med' ? 360 : detail === 'high' ? 680 : (level === 'ultra' ? 960 : 540);
  const budget = __cbIsSoftwareGl ? Math.min(140, baseBudget) : baseBudget;
  const sides = [
    {cx:0,cz:-hz-3,rot:0,len:outer*2,steps:10},
    {cx:0,cz:hz+3,rot:Math.PI,len:outer*2,steps:8},
    {cx:E,cz:0,rot:-Math.PI/2,len:fieldD+6,steps:8},
    {cx:-E,cz:0,rot:Math.PI/2,len:fieldD+6,steps:8}
  ];
  const candidates=[];
  sides.forEach((sd,si)=>{
    const cols=Math.max(12,Math.floor(sd.len/(level==='low'||__cbIsSoftwareGl?.92:.58)));
    for(let row=0;row<sd.steps;row++) for(let col=0;col<cols;col++) {
      if (_fxRandV72()>Math.min(.99,fill+0.18)) continue;
      const lx=-sd.len/2+(col+.5)*sd.len/cols+(_fxRandV72()-.5)*.14, lz=-row*1.25-.07;
      const wx0=sd.cx+Math.cos(sd.rot)*lx+Math.sin(sd.rot)*lz, wz0=sd.cz-Math.sin(sd.rot)*lx+Math.cos(sd.rot)*lz;
      candidates.push({x:wx0,z:wz0,y:.7*(row+1),scale:.78+_fxRandV72()*.34,ph:_fxRandV72()*6.28,side:si,rot:sd.rot,fan:si<2?si:(_fxRandV72()<.5?0:1),look:0,sector:Math.floor(col/Math.max(1,cols/4))});
    }
  });
  // Shuffle once at build time; no new objects are created in the render loop.
  for(let i=candidates.length-1;i>0;i--){const j=(_fxRandV72()*(i+1))|0;[candidates[i],candidates[j]]=[candidates[j],candidates[i]];}
  crowdInstData=candidates.slice(0,Math.min(budget,candidates.length));
  if(!crowdInstData.length) return;
  // Instanced blocky cow spectators: distinct boxy cow heads, pink snouts, ears, curved horns, and team jerseys.
  const bodyGeo=RBX(.54,.44,.38,.06), headGeo=RBX(.34,.31,.34,.045), muzzleGeoV24=RBX(.25,.16,.16,.03), hornGeo=new THREE.ConeGeometry(.052,.19,5), scarfGeo=RBX(.36,.09,.065,.02), earGeoV24=RBX(.19,.075,.085,.02);
  const mat=new THREE.MeshLambertMaterial({color:0xffffff}), headMat=new THREE.MeshLambertMaterial({color:0xffffff}), muzzleMat=new THREE.MeshLambertMaterial({color:0xf4b6c2}), hornMat=new THREE.MeshLambertMaterial({color:0xf3e5c4}), scarfMat=new THREE.MeshLambertMaterial({color:0xffffff});
  crowdBodies=new THREE.InstancedMesh(bodyGeo,mat,crowdInstData.length); crowdHeads=new THREE.InstancedMesh(headGeo,headMat,crowdInstData.length);
  const crowdMuzzles=new THREE.InstancedMesh(muzzleGeoV24,muzzleMat,crowdInstData.length); crowdMuzzlesV24=crowdMuzzles;
  const crowdHorns=new THREE.InstancedMesh(hornGeo,hornMat,crowdInstData.length*2), crowdScarves=new THREE.InstancedMesh(scarfGeo,scarfMat,crowdInstData.length), crowdEars=new THREE.InstancedMesh(earGeoV24,headMat,crowdInstData.length*2); crowdHornsV24=crowdHorns; crowdScarvesV24=crowdScarves; crowdEarsV24=crowdEars;
  crowdBodies.instanceMatrix.setUsage(THREE.DynamicDrawUsage); crowdHeads.instanceMatrix.setUsage(THREE.DynamicDrawUsage); crowdMuzzles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const nC = crowdInstData.length;
  const meta1 = new Float32Array(nC * 4), meta2 = new Float32Array(nC * 8);
  const obj=new THREE.Object3D(), color=new THREE.Color(), jersey=[0xe23b3b,0x2f6bff,0xf2c200,0x2aa84a,0xff7a1a,0x8a4bd8,0xffffff,0x14b8a6,0x18212d];
  crowdInstData.forEach((d,i)=>{
    let ci; if(d.side===0) ci=specCols[0]; else if(d.side===1) ci=specCols[1]; else ci=jersey[(_fxRandV72()*jersey.length)|0];
    color.setHex(ci); if(_fxRandV72()<.18) color.offsetHSL((_fxRandV72()-.5)*.08,(_fxRandV72()-.5)*.12,(_fxRandV72()-.5)*.12); d.color=color.getHex();
    meta1[i * 4] = d.ph; meta1[i * 4 + 1] = d.fan; meta1[i * 4 + 2] = 1.0; meta1[i * 4 + 3] = 1.0;
    meta2[i * 8] = d.ph; meta2[i * 8 + 1] = d.fan; meta2[i * 8 + 2] = 1.0; meta2[i * 8 + 3] = 1.0;
    meta2[i * 8 + 4] = d.ph; meta2[i * 8 + 5] = d.fan; meta2[i * 8 + 6] = 1.0; meta2[i * 8 + 7] = 1.0;
    obj.position.set(d.x,d.y+.34*d.scale,d.z); obj.rotation.set(0,(_fxRandV72()-.5)*.18,0); obj.scale.set(d.scale,d.scale,d.scale); obj.updateMatrix(); crowdBodies.setMatrixAt(i,obj.matrix); crowdBodies.setColorAt(i,color);
    color.setHex(_fxRandV72()<.58?0xf3ead8:_fxRandV72()<.5?0x7d4e34:0x2b2d36); d.headColor=color.getHex(); obj.position.set(d.x,d.y+.69*d.scale,d.z+.02); obj.rotation.set(0,(_fxRandV72()-.5)*.12,0); obj.updateMatrix(); crowdHeads.setMatrixAt(i,obj.matrix); crowdHeads.setColorAt(i,color);
    obj.position.set(d.x,d.y+.63*d.scale,d.z+.19*d.scale); obj.rotation.set(0,0,0); obj.updateMatrix(); crowdMuzzles.setMatrixAt(i,obj.matrix);
    for(let h=0;h<2;h++){
      const side=h?1:-1;
      obj.position.set(d.x+side*.135*d.scale,d.y+.88*d.scale,d.z+.01); obj.rotation.set(0,0,-side*.34); obj.scale.set(d.scale,d.scale,d.scale); obj.updateMatrix(); crowdHorns.setMatrixAt(i*2+h,obj.matrix);
      color.setHex(d.headColor); obj.position.set(d.x+side*.215*d.scale,d.y+.70*d.scale,d.z+.01); obj.rotation.set(0,0,-side*.32); obj.updateMatrix(); crowdEars.setMatrixAt(i*2+h,obj.matrix); crowdEars.setColorAt(i*2+h,color);
    }
    color.setHex(ci); obj.position.set(d.x,d.y+.45*d.scale,d.z+.22*d.scale);obj.rotation.set(0,0,0);obj.scale.set(d.scale,d.scale,d.scale);obj.updateMatrix();crowdScarves.setMatrixAt(i,obj.matrix);crowdScarves.setColorAt(i,color);
  });
  const attr1 = new THREE.InstancedBufferAttribute(meta1, 4);
  const attr2 = new THREE.InstancedBufferAttribute(meta2, 4);
  bodyGeo.setAttribute('aCrowdMeta', attr1); headGeo.setAttribute('aCrowdMeta', attr1);
  muzzleGeoV24.setAttribute('aCrowdMeta', attr1); scarfGeo.setAttribute('aCrowdMeta', attr1);
  hornGeo.setAttribute('aCrowdMeta', attr2); earGeoV24.setAttribute('aCrowdMeta', attr2);
  if (crowdShaderUniformsV62.enabled) {
    [mat, headMat, muzzleMat, hornMat, scarfMat].forEach((cm, mi) => {
      cm.customProgramCacheKey = () => `cb_crowd_gpu_v62_${mi}`;
      cm.onBeforeCompile = shader => {
        shader.uniforms.uTime = crowdShaderUniformsV62.uTime;
        shader.uniforms.uCheer = crowdShaderUniformsV62.uCheer;
        shader.uniforms.uScorer = crowdShaderUniformsV62.uScorer;
        shader.uniforms.uCrowdAnim = crowdShaderUniformsV62.uAnim;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nattribute vec4 aCrowdMeta;\nuniform float uTime;\nuniform float uCheer;\nuniform float uScorer;\nuniform float uCrowdAnim;')
          .replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\n' +
            'if (uCrowdAnim > 0.5) {\n' +
            '  vec4 cbInstPos = instanceMatrix[3];\n' +
            '  float cbSeed = aCrowdMeta.x;\n' +
            '  float cbFan = aCrowdMeta.y;\n' +
            '  float cbCheerBoost = (uCheer > 0.5 && abs(cbFan - uScorer) < 0.25) ? abs(sin(uTime * 11.0 + cbSeed)) * 0.42 : 0.0;\n' +
            '  float cbWave = (0.042 + uCheer * 0.015) * max(0.0, sin(uTime * 6.5 - cbInstPos.x * 0.34 + cbInstPos.z * 0.2 + cbSeed)) + cbCheerBoost;\n' +
            '  float cbSway = sin(uTime * 3.6 + cbSeed) * 0.032;\n' +
            '  transformed.y += cbWave * aCrowdMeta.w;\n' +
            '  transformed.x += cbSway * aCrowdMeta.z;\n' +
            '}\n'
          );
      };
    });
  }
  [crowdBodies,crowdHeads,crowdMuzzles,crowdHorns,crowdScarves,crowdEars].forEach(m=>{m.instanceMatrix.needsUpdate=true;m.castShadow=false;m.receiveShadow=false;m.frustumCulled=false;root.add(m);});
  poseCrowd(true);
  if (typeof atmoFxV68 !== 'undefined' && atmoFxV68) atmoFxV68.setCrowdPositions(crowdInstData);
  root.userData.own.push(bodyGeo,headGeo,muzzleGeoV24,hornGeo,scarfGeo,earGeoV24,mat,headMat,muzzleMat,hornMat,scarfMat);
}
function poseCrowd(initial) {
  if (!crowdBodies || !crowdHeads || !crowdMuzzlesV24 || !crowdEarsV24 || !crowdHornsV24 || !crowdScarvesV24) return;
  const obj = crowdInstObj, animate = !initial && settings.crowdAnimate && !settings.powerSave;
  const goalCheer = animate && (state === 'goal' || (state === 'outro' && outroCheer));
  const bX = animate ? wx(ball.x) : 0, bZ = animate ? wz(ball.y) : 0, T = crowdWaveTime;
  for (let i = 0, n = crowdInstData.length; i < n; i++) {
    const d = crowdInstData[i], sc = d.scale; let wave = 0, sway = 0, nod = 0.04, up = 0;
    if (animate) {
      wave = (goalCheer ? 0.05 : 0.04) * Math.max(0, Math.sin(T * 0.11 - d.x * 0.34 + d.z * 0.2 + d.ph));
      sway = Math.sin(T * 0.06 + d.ph) * 0.05;
      if (goalCheer) { if (d.fan === lastScorer) { wave += Math.abs(Math.sin(T * 0.3 + d.ph)) * 0.45 * sc; up = 1; } else nod = 0.35; }
      let a = Math.atan2(bX - d.x, bZ - d.z) - d.rot; a = Math.atan2(Math.sin(a), Math.cos(a)); a = a > 0.9 ? 0.9 : a < -0.9 ? -0.9 : a;
      d.look += (a - d.look) * 0.4;
    }
    const yB = d.rot + sway, yH = d.rot + sway + d.look;
    const ch = Math.cos(yH), sh = Math.sin(yH), cb = Math.cos(yB), sb = Math.sin(yB);
    obj.scale.set(sc, sc, sc);
    obj.position.set(d.x, d.y + 0.34 * sc + wave, d.z); obj.rotation.set(0, yB, 0); obj.updateMatrix(); crowdBodies.setMatrixAt(i, obj.matrix);
    const hx = d.x + 0.02 * sh * sc, hy = d.y + 0.69 * sc + wave, hz_ = d.z + 0.02 * ch * sc;
    obj.position.set(hx, hy, hz_); obj.rotation.set(nod, yH, 0); obj.updateMatrix(); crowdHeads.setMatrixAt(i, obj.matrix);
    obj.position.set(d.x + 0.19 * sh * sc, d.y + 0.625 * sc + wave, d.z + 0.19 * ch * sc); obj.rotation.set(nod, yH, 0); obj.updateMatrix(); crowdMuzzlesV24.setMatrixAt(i, obj.matrix);
    const animHornsEars = initial || goalCheer;
    if (animHornsEars) {
      for (let h = 0; h < 2; h++) {
        const side = h ? 1 : -1;
        const hxOff = side * 0.135 * sc;
        obj.position.set(hx + hxOff * ch, d.y + (0.88 + up * 0.04) * sc + wave, hz_ - hxOff * sh); obj.rotation.set(nod, yH, -side * 0.34); obj.updateMatrix(); crowdHornsV24.setMatrixAt(i * 2 + h, obj.matrix);
        const exOff = side * 0.215 * sc;
        obj.position.set(hx + exOff * ch, d.y + 0.70 * sc + wave, hz_ - exOff * sh); obj.rotation.set(nod, yH, -side * 0.32); obj.updateMatrix(); crowdEarsV24.setMatrixAt(i * 2 + h, obj.matrix);
      }
    }
    const szOff = 0.22 * sc;
    obj.position.set(d.x + szOff * sb, d.y + 0.45 * sc + wave * 0.5, d.z + szOff * cb); obj.rotation.set(0, yB, 0); obj.updateMatrix(); crowdScarvesV24.setMatrixAt(i, obj.matrix);
  }
  crowdBodies.instanceMatrix.needsUpdate = crowdHeads.instanceMatrix.needsUpdate = crowdMuzzlesV24.instanceMatrix.needsUpdate = crowdScarvesV24.instanceMatrix.needsUpdate = true;
  if (initial || goalCheer) { crowdEarsV24.instanceMatrix.needsUpdate = crowdHornsV24.instanceMatrix.needsUpdate = true; }
}
function updateInstancedCrowd(dt) {
  if (dt <= 0 || isWorldFrozenV73() || (screen && !['home', 'ward'].includes(screen))) return;
  if (state === 'menu' && !['home', 'ward'].includes(screen) && !_uiElV57('tacOv')) return;
  if (!crowdBodies) return;
  const cheerOn = state === 'goal' || (state === 'outro' && outroCheer) || (state === 'play' && ball.onTarget > 6);
  if (crowdShaderUniformsV62.enabled) {
    crowdWaveTime += dt;
    crowdShaderUniformsV62.uTime.value = crowdWaveTime * 0.0167;
    crowdShaderUniformsV62.uCheer.value = cheerOn ? 1 : 0;
    crowdShaderUniformsV62.uScorer.value = Number(lastScorer) || 0;
    crowdShaderUniformsV62.uAnim.value = (settings.crowdAnimate && !settings.powerSave) ? 1 : 0;
    return;
  }
  if (!settings.crowdAnimate || settings.powerSave) return;
  crowdWaveTime += dt;
  const baseEvery = __cbIsSoftwareGl ? (cheerOn ? 6 : 16) : (cheerOn ? 4 : (crowdInstData.length > 1200 ? 10 : 7));
  const every = Math.max(1, Math.round(baseEvery * _autoCrowdMulV59));
  if (++crowdWaveTick % every !== 0) return;
  poseCrowd(false);
}
function buildStands() {
  _opaqueMenuRendered = false;
  if (standRoot) {
    for (let i = _stadiumSectorsV62.length - 1; i >= 0; i--) {
      if (_stadiumSectorsV62[i].id.startsWith('stand-')) _stadiumSectorsV62.splice(i, 1);
    }
    (standRoot.userData.own || []).forEach(o => o.dispose && o.dispose()); scene.remove(standRoot);
  }
  seatMats.length = 0; standRoot = new THREE.Group(); scene.add(standRoot); standRoot.userData.own = [];
  const f = [0, 0.3, 0.62, 0.85][effCrowd()], E = hx + gDepth + 3.6, outer = E + 4.4;
  buildStand(standRoot, 0, -hz - 3, 0, outer * 2, 10, true);
  buildStand(standRoot, 0, hz + 3, Math.PI, outer * 2, 8, false);
  buildStand(standRoot, E, 0, -Math.PI / 2, fieldD + 6, 8, false);
  buildStand(standRoot, -E, 0, Math.PI / 2, fieldD + 6, 8, false);
  buildCrowdInstances(standRoot, E, outer, f);
  if (cbGfxV68 && !__cbIsSoftwareGl) {
    if (!roofPennantsV68) roofPennantsV68 = cbGfxV68.createRoofPennants(scene, grassShaderUniformsV61, outer, 0.7 * 10 + 4.05, -(hz + 3) + 0.55);
    if (roofPennantsV68 && roofPennantsV68.mesh) roofPennantsV68.mesh.visible = gfxLevel() !== 'low' && !settings.powerSave;
  }
  buildSpiderCamV79(standRoot, outer);
  applyStadiumStyle();
  freezeStatic(standRoot);
  syncStadiumSectorIndexV62();
}
let _spiderCamV79 = null;
function buildSpiderCamV79(root, outerLen) {
  _spiderCamV79 = null;
}
function refreshSpectatorTeams(tA, tB) {
  specCols[0] = tA.c1; specCols[1] = tB.c1;
  if (crowdBodies && crowdHeads) {
    const col = new THREE.Color();
    for (let i = 0; i < crowdInstData.length; i++) {
      const d = crowdInstData[i], c = d.side === 0 ? tA.c1 : d.side === 1 ? tB.c1 : d.color;
      col.setHex(c);
      crowdBodies.setColorAt(i, col);
    }
    if (crowdBodies.instanceColor) crowdBodies.instanceColor.needsUpdate = true;
  }
  if (roofPennantsV68) roofPennantsV68.setTeamColors(tA.c1, tB.c1);
  goalMats[0].color.setHex(tA.c1); goalMats[1].color.setHex(tB.c1);
  if (typeof grassShaderUniformsV61 !== 'undefined') {
    grassShaderUniformsV61.uLedColA.value.setHex(tA.c1);
    grassShaderUniformsV61.uLedColB.value.setHex(tB.c1);
  }
}

// ================== Коровы-игроки (у каждой команды своя «фишка») ==================
function cbApplyActorPbrRimShaderV64(mat, kind) {
  if (__cbIsSoftwareGl || !mat || !mat.isMeshStandardMaterial || mat._cbRimPatchedV64) return mat;
  mat._cbRimPatchedV64 = true;
  const isBall = kind === 'ball';
  const isSss = kind === 'cow_sss';
  const isKit = kind === 'cow_kit';
  mat.customProgramCacheKey = () => isBall ? 'cb_actor_ball_v69' : isSss ? 'cb_actor_cow_sss_v69' : isKit ? 'cb_actor_cow_kit_v69' : 'cb_actor_cow_v69';
  mat.onBeforeCompile = shader => {
    shader.uniforms.uTime = grassShaderUniformsV61.uTime;
    shader.uniforms.uWetness = grassShaderUniformsV61.uWetness;
    shader.uniforms.uSunDir = grassShaderUniformsV61.uSunDir;
    shader.uniforms.uLampGlow = grassShaderUniformsV61.uLampGlow;
    shader.uniforms.uBallDirt = grassShaderUniformsV61.uBallDirt;
    shader.uniforms.uSweat = grassShaderUniformsV61.uSweat;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vActorObjPosV68;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvActorObjPosV68 = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float uTime;\nuniform float uWetness;\nuniform vec3 uSunDir;\nuniform float uLampGlow;\nuniform float uBallDirt;\nuniform float uSweat;\nvarying vec3 vActorObjPosV68;\n' +
        'float cbActHash68(vec2 p) { p = fract(p * vec2(127.1, 311.7)); p += dot(p, p + 34.12); return fract(p.x * p.y); }\n' +
        'float cbActNoise68(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f); return mix(mix(cbActHash68(i), cbActHash68(i + vec2(1.0, 0.0)), u.x), mix(cbActHash68(i + vec2(0.0, 1.0)), cbActHash68(i + vec2(1.0, 1.0)), u.x), u.y); }\n'
      )
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n' +
        'float wetAlbedo64 = smoothstep(0.05, 0.9, uWetness);\n' +
        'diffuseColor.rgb *= mix(1.0, ' + (isBall ? '0.90' : '0.85') + ', wetAlbedo64 * 0.48);\n' +
        (isBall
          ? 'float bDirtN1 = cbActNoise68(vActorObjPosV68.xy * 11.5 + vActorObjPosV68.z * 8.3);\n' +
            'float bDirtN2 = cbActNoise68(vActorObjPosV68.zx * 23.0 - 4.1);\n' +
            'float bDirtMask68 = smoothstep(0.56 - uBallDirt * 0.34, 0.88 - uBallDirt * 0.25, bDirtN1 * 0.65 + bDirtN2 * 0.35) * uBallDirt;\n' +
            'vec3 bStainCol68 = mix(vec3(0.24, 0.17, 0.09), vec3(0.18, 0.36, 0.12), step(0.54, bDirtN2));\n' +
            'diffuseColor.rgb = mix(diffuseColor.rgb, bStainCol68, bDirtMask68 * 0.72);\n'
          : isKit
            ? 'float kMudN1 = cbActNoise68(vActorObjPosV68.xz * 7.5 + vActorObjPosV68.y * 5.2);\n' +
              'float kMudN2 = cbActNoise68(vActorObjPosV68.xy * 16.0 - 2.7);\n' +
              'float kLowBias = smoothstep(0.28, -0.36, vActorObjPosV68.y);\n' +
              'float kDirtMask69 = smoothstep(0.54 - uBallDirt * 0.30, 0.86 - uBallDirt * 0.22, kMudN1 * 0.6 + kMudN2 * 0.4) * kLowBias * uBallDirt;\n' +
              'vec3 kStainCol69 = mix(vec3(0.23, 0.16, 0.09), vec3(0.16, 0.34, 0.11), step(0.58, kMudN2));\n' +
              'diffuseColor.rgb = mix(diffuseColor.rgb, kStainCol69, kDirtMask69 * 0.62);\n'
            : '')
      )
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\n' +
        'float wetRough64 = smoothstep(0.05, 0.9, uWetness);\n' +
        (isKit ? 'float sweatMix68 = clamp(wetRough64 * 0.88 + uSweat * 0.48, 0.0, 1.0);\nroughnessFactor = mix(roughnessFactor, 0.17, sweatMix68 * 0.80);\nroughnessFactor = mix(roughnessFactor, 0.88, kDirtMask69 * 0.65);\n'
               : isBall ? 'roughnessFactor = mix(roughnessFactor, 0.09, wetRough64 * 0.82);\nroughnessFactor = mix(roughnessFactor, 0.88, bDirtMask68 * 0.78);\n'
                        : 'roughnessFactor = mix(roughnessFactor, 0.24, wetRough64 * 0.78);\n')
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n' +
        'vec3 vDirRim64 = normalize(vViewPosition);\n' +
        'float nDotV64 = clamp(abs(dot(normal, vDirRim64)), 0.0, 1.0);\n' +
        'float rim64 = pow(1.0 - nDotV64, ' + (isBall ? '2.3' : isSss ? '2.15' : '2.55') + ');\n' +
        'vec3 sunView65 = normalize((viewMatrix * vec4(uSunDir, 0.0)).xyz);\n' +
        'float sunWrap65 = smoothstep(-0.32, 0.88, dot(normal, sunView65));\n' +
        'float wetRim64 = smoothstep(0.05, 0.9, uWetness);\n' +
        'vec3 rimTint64 = mix(vec3(0.28, 0.32, 0.40) * (0.58 + 0.68 * sunWrap65), vec3(0.48, 0.66, 0.90), clamp(uLampGlow * 0.55 + wetRim64 * 0.65, 0.0, 1.0));\n' +
        'totalEmissiveRadiance += rimTint64 * rim64 * (' + (isBall ? '0.28' : '0.26') + ' + wetRim64 * 0.30);\n' +
        (!isBall
          ? 'float backLit68 = pow(clamp(dot(vDirRim64, -sunView65), 0.0, 1.0), 2.2) * (0.45 + 0.55 * rim64);\n' +
            'float wrapSss68 = clamp((dot(normal, sunView65) + 0.48) / 1.48, 0.0, 1.0) * (1.0 - nDotV64 * 0.48);\n' +
            'vec3 sssTint68 = ' + (isSss ? 'vec3(0.96, 0.40, 0.35)' : 'diffuseColor.rgb * vec3(1.16, 0.90, 0.80)') + ';\n' +
            'totalEmissiveRadiance += sssTint68 * (backLit68 * ' + (isSss ? '0.32' : '0.12') + ' + wrapSss68 * ' + (isSss ? '0.18' : '0.06') + ');\n'
          : '') +
        (isKit || isBall
          ? 'float coatBoost68 = clamp(wetRim64 * 0.88' + (isKit ? ' + uSweat * 0.58' : '') + ', 0.0, 1.0);\n' +
            'if (coatBoost68 > 0.05) {\n' +
            '  vec3 halfV68 = normalize(sunView65 + vDirRim64);\n' +
            '  float spec68 = pow(max(0.0, dot(normal, halfV68)), 56.0);\n' +
            (isKit ? '  float dropBead69 = smoothstep(0.45, 0.92, sin(vActorObjPosV68.x * 46.0 + uTime * 3.0) * sin(vActorObjPosV68.z * 46.0));\n  spec68 *= (0.75 + dropBead69 * 0.85) * (1.0 - kDirtMask69 * 0.8);\n' : '  spec68 *= (1.0 - bDirtMask68 * 0.8);\n') +
            '  totalEmissiveRadiance += vec3(0.68, 0.80, 0.98) * spec68 * coatBoost68 * 0.42;\n' +
            '}\n'
          : '')
      );
  };
  return mat;
}
const matCow = cbApplyActorPbrRimShaderV64(MPBR(0xffffff, {
  vertexColors: true, roughness: 0.76, metalness: 0.03, envMapIntensity: 0.48,
  normalMap: cbActorMapsV68 ? cbActorMapsV68.furNormal : null,
  normalScale: new THREE.Vector2(0.56, 0.56),
  roughnessMap: cbActorMapsV68 ? cbActorMapsV68.furRough : null
}), 'cow');
const matGlass = __cbIsSoftwareGl ? new THREE.MeshLambertMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.28 }) : new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.32, roughness: 0.08, metalness: 0.18, envMapIntensity: 1.05 });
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
const cowTorsoMatCacheV54 = new Map();
function getCowTorsoMaterialsV54(opts) {
  const fur = opts.fur, dark = opts.dark, c1 = opts.c1, c2 = opts.c2, pat = opts.pat | 0, feat = opts.feat || '', gk = opts.gk ? 1 : 0;
  const num = String(opts.num || 10), pname = String(opts.pname || '').replace(/[^A-Za-z\u00C0-\u024FА-Яа-яЁё0-9 .'-]/g, '').slice(0, 11).toUpperCase();
  const cap = opts.isCaptain ? 1 : 0, scarfOn = opts.scarfOn ? 1 : 0, scarf = opts.scarf || '';
  const key = [fur, dark, c1, c2, pat, feat, gk, num, pname, cap, scarfOn, scarf].join('|');
  const hit = cowTorsoMatCacheV54.get(key);
  if (hit) return hit;

  const furCol = hex(fur), darkCol = hex(dark), kitCol = hex(c1), secCol = hex(c2);
  const aniso = __cbIsSoftwareGl ? 1 : Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const useWeaveBump = !__cbIsSoftwareGl && gfxLevel() !== 'low';
  const mkTex = (w, h, draw) => {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d');
    draw(ctx, w, h);
    const tx = new THREE.CanvasTexture(cv);
    tx.encoding = THREE.sRGBEncoding;
    tx.anisotropy = aniso;
    tx.needsUpdate = true;
    return cbApplyActorPbrRimShaderV64(MPBR(0xffffff, {
      map: tx,
      normalMap: useWeaveBump && cbActorMapsV68 ? cbActorMapsV68.kitNormal : null,
      normalScale: new THREE.Vector2(0.68, 0.68),
      roughnessMap: useWeaveBump && cbActorMapsV68 ? cbActorMapsV68.kitRough : null,
      bumpMap: (!cbActorMapsV68 && useWeaveBump) ? furWeaveBumpTexV60 : null,
      bumpScale: useWeaveBump ? 0.014 : 0,
      roughness: 0.78,
      metalness: 0.04,
      envMapIntensity: 0.56
    }), 'cow_kit');
  };
  const drawSpots = (ctx, w, h, seedShift, xMin, xMax) => {
    const spots = [
      [0.14, 0.28, 0.13, 0.18], [0.22, 0.72, 0.11, 0.15],
      [0.88, 0.34, 0.10, 0.14], [0.09, 0.62, 0.09, 0.12],
      [0.17, 0.48, 0.07, 0.10], [0.84, 0.71, 0.08, 0.11]
    ];
    spots.forEach((sp, si) => {
      const sx = ((sp[0] + seedShift * 0.07 + si * 0.03) % 1) * w;
      if (sx < xMin * w || sx > xMax * w) return;
      ctx.save();
      ctx.translate(sx, sp[1] * h);
      ctx.rotate(si % 2 ? 0.35 : -0.35);
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = darkCol;
      ctx.beginPath(); ctx.ellipse(0, 0, sp[2] * w * 1.12, sp[3] * h * 1.12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.ellipse(0, 0, sp[2] * w, sp[3] * h, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
  };
  const drawCrestBadge = (ctx, cx, cy, sz) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.moveTo(0, -sz * 0.55);
    ctx.lineTo(sz * 0.48, -sz * 0.38);
    ctx.lineTo(sz * 0.42, sz * 0.20);
    ctx.lineTo(0, sz * 0.58);
    ctx.lineTo(-sz * 0.42, sz * 0.20);
    ctx.lineTo(-sz * 0.48, -sz * 0.38);
    ctx.closePath();
    ctx.fillStyle = secCol; ctx.fill();
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = Math.max(1.5, sz * 0.10); ctx.stroke();
    ctx.fillStyle = kitCol;
    ctx.beginPath(); ctx.arc(0, -sz * 0.02, sz * 0.20, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };
  const paintKitBand = (ctx, x0, x1, w, h, horizontalAxis) => {
    const bw = x1 - x0;
    ctx.fillStyle = kitCol;
    if (horizontalAxis) ctx.fillRect(x0, 0, bw, h);
    else ctx.fillRect(0, x0, w, bw);
    ctx.save();
    if (horizontalAxis) ctx.beginPath(), ctx.rect(x0, 0, bw, h), ctx.clip();
    else ctx.beginPath(), ctx.rect(0, x0, w, bw), ctx.clip();
    // Subtle anatomical fabric shading gradient across ribs/shoulders
    const grad = ctx.createLinearGradient(x0, 0, x0, h);
    grad.addColorStop(0, 'rgba(0,0,0,0.14)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.06)');
    grad.addColorStop(1, 'rgba(0,0,0,0.16)');
    ctx.fillStyle = grad;
    ctx.fillRect(x0, 0, bw, h);
    if (!gk) {
      ctx.fillStyle = secCol;
      if (pat === 1) { // horizontal rings across torso length
        ctx.fillRect(x0 + bw * 0.24, 0, bw * 0.16, h);
        ctx.fillRect(x0 + bw * 0.60, 0, bw * 0.16, h);
      } else if (pat === 2) { // longitudinal stripes along body
        for (let k = 0; k < 3; k++) ctx.fillRect(x0, h * (0.14 + k * 0.30), bw, h * 0.12);
      } else if (pat === 3) { // left/right halves
        ctx.fillRect(x0, h * 0.5, bw, h * 0.5);
      } else if (pat === 4) { // diagonal sash
        ctx.beginPath(); ctx.moveTo(x0, h * 0.15); ctx.lineTo(x1, h * 0.65); ctx.lineTo(x1, h * 0.88); ctx.lineTo(x0, h * 0.38); ctx.closePath(); ctx.fill();
      } else if (pat === 5) { // split opposite flank
        ctx.fillRect(x0, 0, bw, h * 0.5);
      }
      if (feat === 'ladybug') {
        ctx.fillStyle = '#14161d';
        [[0.26, 0.24], [0.46, 0.72], [0.68, 0.28], [0.76, 0.74]].forEach(pt => {
          ctx.beginPath(); ctx.arc(x0 + bw * pt[0], h * pt[1], Math.min(bw, h) * 0.085, 0, Math.PI * 2); ctx.fill();
        });
      } else if (feat === 'scarab') {
        ctx.fillStyle = secCol;
        ctx.save(); ctx.translate(x0 + bw * 0.5, h * 0.5);
        ctx.beginPath(); ctx.ellipse(0, 0, bw * 0.18, h * 0.16, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(-bw * 0.28, -h * 0.03, bw * 0.56, h * 0.06);
        ctx.restore();
      } else if (feat === 'phone') {
        ctx.fillStyle = '#0d1322';
        const pw = bw * 0.44, ph = h * 0.42;
        ctx.fillRect(x0 + (bw - pw) / 2, (h - ph) / 2, pw, ph);
        ctx.strokeStyle = secCol; ctx.lineWidth = 3;
        ctx.strokeRect(x0 + (bw - pw) / 2, (h - ph) / 2, pw, ph);
        const ic = ['#ff4d6d', '#b8ff3d', '#ffd23f', '#5cc8ff'];
        for (let q = 0; q < 4; q++) {
          ctx.fillStyle = ic[q];
          ctx.fillRect(x0 + bw * (q % 2 ? 0.52 : 0.36), h * (q < 2 ? 0.36 : 0.54), bw * 0.11, h * 0.11);
        }
      }
    }
    // Breathable micro-perforated mesh side strip & stitched raglan seam piping
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let px = x0 + 6; px < x1 - 4; px += 9) {
      ctx.fillRect(px, h * 0.06, 3, 3);
      ctx.fillRect(px, h * 0.91, 3, 3);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(x1 - bw * 0.11, 0); ctx.lineTo(x1 - bw * 0.11, h); ctx.stroke();
    ctx.setLineDash([]);
    // Double-layered athletic collar & rear hem piping
    ctx.fillStyle = secCol;
    ctx.fillRect(x1 - bw * 0.075, 0, bw * 0.075, h);
    ctx.fillRect(x0, 0, bw * 0.04, h);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(x1 - bw * 0.085, 0, Math.max(1.5, bw * 0.012), h);
    if (scarfOn && scarf) {
      ctx.fillStyle = scarf;
      ctx.fillRect(x1 - bw * 0.06, 0, bw * 0.16, h);
    }
    ctx.restore();
  };

  const seed = (teamIdHash(opts.teamId || '') % 7) * 0.1;
  // +X chest
  const mFront = mkTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = furCol; ctx.fillRect(0, 0, w, h);
    drawSpots(ctx, w, h, seed + 0.2, 0, 1);
    ctx.fillStyle = kitCol; ctx.fillRect(0, h * 0.42, w, h * 0.58);
    // Athletic V-neck rib collar & contrast piping
    ctx.fillStyle = secCol;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.36); ctx.lineTo(w * 0.5, h * 0.54); ctx.lineTo(w, h * 0.36);
    ctx.lineTo(w, h * 0.46); ctx.lineTo(w * 0.5, h * 0.64); ctx.lineTo(0, h * 0.46);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.34)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, h * 0.46); ctx.lineTo(w * 0.5, h * 0.64); ctx.lineTo(w, h * 0.46); ctx.stroke();
    drawCrestBadge(ctx, w * 0.72, h * 0.68, w * 0.16);
    if (scarfOn && scarf) { ctx.fillStyle = scarf; ctx.fillRect(0, h * 0.22, w, h * 0.18); }
  });
  // -X rump
  const mBack = mkTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = furCol; ctx.fillRect(0, 0, w, h);
    drawSpots(ctx, w, h, seed + 0.5, 0, 1);
    ctx.fillStyle = kitCol; ctx.fillRect(0, h * 0.35, w, h * 0.26);
    ctx.fillStyle = secCol; ctx.fillRect(0, h * 0.58, w, h * 0.05);
  });
  // +Y spine/top: main back jersey, breathable spine strip, crisp surname + number
  const mTop = mkTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = furCol; ctx.fillRect(0, 0, w, h);
    drawSpots(ctx, w, h, seed, 0, 0.31);
    drawSpots(ctx, w, h, seed + 0.4, 0.78, 1);
    paintKitBand(ctx, w * 0.26, w * 0.80, w, h, true);
    if (scarfOn && scarf) { ctx.fillStyle = scarf; ctx.fillRect(w * 0.77, 0, w * 0.09, h); }
    ctx.save();
    ctx.translate(w * 0.52, h * 0.5);
    ctx.rotate(Math.PI / 2);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (pname) {
      ctx.font = '800 22px Arial, sans-serif';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.82)'; ctx.fillStyle = '#ffffff';
      ctx.strokeText(pname, 0, -56, 200); ctx.fillText(pname, 0, -56, 200);
    }
    ctx.font = '900 74px Arial, sans-serif';
    ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(0,0,0,.86)'; ctx.fillStyle = '#ffffff';
    ctx.strokeText(num, 0, 8); ctx.fillText(num, 0, 8);
    ctx.restore();
  });
  // -Y belly
  const mBot = mkTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = furCol; ctx.fillRect(0, 0, w, h);
    drawSpots(ctx, w, h, seed + 0.1, 0, 1);
    ctx.fillStyle = kitCol; ctx.fillRect(w * 0.28, 0, w * 0.50, h);
    ctx.fillStyle = secCol; ctx.fillRect(w * 0.28, 0, w * 0.04, h);
  });
  // +Z right flank (u goes -X -> +X)
  const mRight = mkTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = furCol; ctx.fillRect(0, 0, w, h);
    drawSpots(ctx, w, h, seed + 0.3, 0, 0.32);
    paintKitBand(ctx, w * 0.26, w * 0.80, w, h, true);
    drawCrestBadge(ctx, w * 0.70, h * 0.28, h * 0.22);
    if (scarfOn && scarf) { ctx.fillStyle = scarf; ctx.fillRect(w * 0.77, 0, w * 0.09, h); }
    if (cap) {
      ctx.fillStyle = '#141824'; ctx.fillRect(w * 0.57, h * 0.29, w * 0.15, h * 0.26);
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(w * 0.58, h * 0.31, w * 0.13, h * 0.22);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(w * 0.58, h * 0.33, w * 0.13, h * 0.035);
      ctx.fillStyle = '#161b26'; ctx.font = '900 15px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('C', w * 0.645, h * 0.43);
    }
  });
  // -Z left flank (u goes +X -> -X)
  const mLeft = mkTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = furCol; ctx.fillRect(0, 0, w, h);
    drawSpots(ctx, w, h, seed + 0.6, 0.68, 1);
    paintKitBand(ctx, w * 0.20, w * 0.74, w, h, true);
    drawCrestBadge(ctx, w * 0.30, h * 0.28, h * 0.22);
    if (scarfOn && scarf) { ctx.fillStyle = scarf; ctx.fillRect(w * 0.14, 0, w * 0.09, h); }
    if (cap) {
      ctx.fillStyle = '#141824'; ctx.fillRect(w * 0.27, h * 0.29, w * 0.15, h * 0.26);
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(w * 0.28, h * 0.31, w * 0.13, h * 0.22);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(w * 0.28, h * 0.33, w * 0.13, h * 0.035);
      ctx.fillStyle = '#161b26'; ctx.font = '900 15px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('C', w * 0.345, h * 0.43);
    }
  });

  const mats = [mFront, mBack, mTop, mBot, mRight, mLeft];
  if (cowTorsoMatCacheV54.size >= 96) {
    const firstKey = cowTorsoMatCacheV54.keys().next().value;
    const oldMats = cowTorsoMatCacheV54.get(firstKey);
    if (Array.isArray(oldMats)) oldMats.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); });
    cowTorsoMatCacheV54.delete(firstKey);
  }
  cowTorsoMatCacheV54.set(key, mats);
  return mats;
}
function teamIdHash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
const cowHeadHoofMatCacheV55 = new Map();
function getCowHeadMaterialsV55(teamId, fur, dark) {
  const key = 'head|' + teamIdHash(String(teamId || '')) + '|' + fur + '|' + dark;
  const hit = cowHeadHoofMatCacheV55.get(key);
  if (hit) return hit;
  const furCol = hex(fur), darkCol = hex(dark), aniso = __cbIsSoftwareGl ? 1 : Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const useWeaveBump = !__cbIsSoftwareGl && gfxLevel() !== 'low';
  const sz = __cbIsSoftwareGl ? 128 : 256;
  const mkFace = (draw) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = sz;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = furCol; ctx.fillRect(0, 0, sz, sz);
    draw(ctx, sz / 128);
    const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = aniso; tx.needsUpdate = true;
    return cbApplyActorPbrRimShaderV64(MPBR(0xffffff, {
      map: tx,
      normalMap: useWeaveBump && cbActorMapsV68 ? cbActorMapsV68.furNormal : null,
      normalScale: new THREE.Vector2(0.52, 0.52),
      roughnessMap: useWeaveBump && cbActorMapsV68 ? cbActorMapsV68.furRough : null,
      bumpMap: (!cbActorMapsV68 && useWeaveBump) ? furWeaveBumpTexV60 : null,
      bumpScale: useWeaveBump ? 0.01 : 0,
      roughness: 0.80,
      metalness: 0.02,
      envMapIntensity: 0.44
    }), 'cow_sss');
  };
  const drawSpotSoft = (c, sc, x, y, rx, ry, rot) => {
    c.save(); c.translate(x * sc, y * sc); c.rotate(rot);
    c.globalAlpha = 0.24; c.fillStyle = darkCol;
    c.beginPath(); c.ellipse(0, 0, rx * 1.15 * sc, ry * 1.15 * sc, 0, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1;
    c.beginPath(); c.ellipse(0, 0, rx * sc, ry * sc, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  };
  const seed = teamIdHash(String(teamId || '')) % 5;
  const drawFreckles = (c, sc, cx, cy) => {
    c.fillStyle = 'rgba(130,68,80,0.22)';
    [[-12, -5], [-4, 4], [6, -3], [14, 3]].forEach(([ox, oy]) => {
      c.beginPath(); c.arc((cx + ox) * sc, (cy + oy) * sc, 2.2 * sc, 0, Math.PI * 2); c.fill();
    });
  };
  const mats = [
    mkFace((c, sc) => { // +X front brow/cheekbone + blaze + brow contour
      drawSpotSoft(c, sc, 26 + seed * 4, 34, 22, 18, 0.25);
      drawSpotSoft(c, sc, 102 - seed * 3, 40, 18, 16, -0.3);
      c.fillStyle = 'rgba(255,255,255,0.38)'; c.beginPath(); c.ellipse(64 * sc, 54 * sc, 14 * sc, 28 * sc, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(0,0,0,0.10)'; c.fillRect(0, 18 * sc, 128 * sc, 9 * sc);
      c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(20 * sc, 28 * sc, 88 * sc, 4 * sc);
    }),
    mkFace((c, sc) => { // -X back of head
      drawSpotSoft(c, sc, 46, 56, 30, 26, 0.2);
      drawSpotSoft(c, sc, 90, 74, 16, 14, -0.2);
    }),
    mkFace((c, sc) => { // +Y crown
      drawSpotSoft(c, sc, 76, 42 + seed * 4, 24, 20, -0.2);
      c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.ellipse(42 * sc, 80 * sc, 16 * sc, 12 * sc, 0.4, 0, Math.PI * 2); c.fill();
    }),
    mkFace((c, sc) => { // -Y jaw shadow
      c.fillStyle = 'rgba(0,0,0,0.13)'; c.fillRect(0, 0, 128 * sc, 128 * sc);
    }),
    mkFace((c, sc) => { // +Z right cheek + subtle eye shadow, blush & snout freckles
      drawSpotSoft(c, sc, 48, 38, 24, 20, 0.35);
      c.fillStyle = 'rgba(24,24,32,0.15)'; c.beginPath(); c.ellipse(30 * sc, 46 * sc, 12 * sc, 8.5 * sc, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,175,195,0.28)'; c.beginPath(); c.ellipse(90 * sc, 96 * sc, 18 * sc, 13 * sc, 0, 0, Math.PI * 2); c.fill();
      drawFreckles(c, sc, 92, 92);
    }),
    mkFace((c, sc) => { // -Z left cheek + freckles
      drawSpotSoft(c, sc, 80, 46, 22, 18, -0.35);
      c.fillStyle = 'rgba(24,24,32,0.15)'; c.beginPath(); c.ellipse(98 * sc, 46 * sc, 12 * sc, 8.5 * sc, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,175,195,0.28)'; c.beginPath(); c.ellipse(38 * sc, 96 * sc, 18 * sc, 13 * sc, 0, 0, Math.PI * 2); c.fill();
      drawFreckles(c, sc, 36, 92);
    })
  ];
  if (cowHeadHoofMatCacheV55.size >= 64) {
    const firstKey = cowHeadHoofMatCacheV55.keys().next().value;
    const oldVal = cowHeadHoofMatCacheV55.get(firstKey);
    [].concat(oldVal).forEach(m => { if (m && m.map) m.map.dispose(); if (m && m.dispose) m.dispose(); });
    cowHeadHoofMatCacheV55.delete(firstKey);
  }
  cowHeadHoofMatCacheV55.set(key, mats);
  return mats;
}
function getCowHoofMaterialV55(hoof) {
  const key = 'hoof|' + hoof;
  const hit = cowHeadHoofMatCacheV55.get(key);
  if (hit) return hit;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = hex(hoof); ctx.fillRect(0, 0, 128, 128);
  // Boot ankle collar highlight + lace/strap detail + dark glossy soleplate
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(0, 8, 128, 16);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  for (let y = 32; y <= 68; y += 12) ctx.fillRect(36, y, 56, 4);
  ctx.fillStyle = 'rgba(0,0,0,0.20)'; ctx.fillRect(0, 78, 128, 8);
  ctx.fillStyle = 'rgba(0,0,0,0.34)'; ctx.fillRect(0, 86, 128, 42);
  const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; tx.needsUpdate = true;
  const useMaps = !__cbIsSoftwareGl && cbActorMapsV68;
  const mat = MPBR(0xffffff, {
    map: tx,
    normalMap: useMaps ? cbActorMapsV68.hoofNormal : null,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: useMaps ? cbActorMapsV68.hoofRough : null,
    roughness: useMaps ? 0.85 : 0.34,
    metalness: 0.18,
    envMapIntensity: 0.78
  });
  if (cowHeadHoofMatCacheV55.size >= 64) {
    const firstKey = cowHeadHoofMatCacheV55.keys().next().value;
    const oldVal = cowHeadHoofMatCacheV55.get(firstKey);
    [].concat(oldVal).forEach(m => { if (m && m.map) m.map.dispose(); if (m && m.dispose) m.dispose(); });
    cowHeadHoofMatCacheV55.delete(firstKey);
  }
  cowHeadHoofMatCacheV55.set(key, mat);
  return mat;
}

const _sharedTorsoGeoV63 = RBX(1.9, .95, 1.0, .10);
const _sharedHeadBoxGeoV63 = RBX(.62, .58, .58, .08);
const _sharedHoofGeoV63 = mergeParts([
  mp(RBX(.24, .095, .26, .03), 0xffffff, [-.01, .005, 0]),
  // Cloven twin-toe front cleft + heel counter guard
  mp(RBX(.12, .082, .115, .024), 0xf4f7fc, [.105, -.005, -.068]),
  mp(RBX(.12, .082, .115, .024), 0xf4f7fc, [.105, -.005,  .068]),
  mp(RBX(.09, .105, .22, .025), 0xe2e8f0, [-.105, .025, 0]),
  // Midsole plate + 6 metallic football cleat studs
  mp(RBX(.30, .022, .25, .008), 0xc8d2e0, [.015, -.044, 0]),
  mp(CY(.021, .015, .036, 6), 0xdbe2ee, [-.085, -.062, -.08]),
  mp(CY(.021, .015, .036, 6), 0xdbe2ee, [ .025, -.062, -.08]),
  mp(CY(.021, .015, .036, 6), 0xdbe2ee, [ .115, -.062, -.07]),
  mp(CY(.021, .015, .036, 6), 0xdbe2ee, [-.085, -.062,  .08]),
  mp(CY(.021, .015, .036, 6), 0xdbe2ee, [ .025, -.062,  .08]),
  mp(CY(.021, .015, .036, 6), 0xdbe2ee, [ .115, -.062,  .07])
]);
function cowGeos(team, kit, hat, gk) {
  const key = team.id + '|' + kit + '|' + hat + '|' + (gk ? 1 : 0); if (cowCache[key]) return cowCache[key];
  const fur = team.fur !== undefined ? team.fur : CW, dark = team.dark !== undefined ? team.dark : CB, f = team.feat;
  const torsoGeo = _sharedTorsoGeoV63;
  const headBoxGeo = _sharedHeadBoxGeoV63;
  const hoofGeo = _sharedHoofGeoV63;
  // Sculpted neck crest, shoulder blades, haunch yoke, dewlap, double collar piping & udder silhouette
  const body = [
    mp(RBX(.50, .52, .58, .10), fur, [.94, 1.28, 0]),
    mp(RBX(.40, .60, .50, .09), fur, [.85, 1.18, 0]),
    mp(RBX(.30, .28, .28, .06), fur, [.98, .92, 0], [0, 0, -.2]),
    mp(RBX(.34, .18, 1.04, .06), kit, [.52, 1.38, 0]), // shoulder muscle contour
    mp(RBX(.36, .16, 1.02, .06), kit, [-.58, 1.38, 0]), // hind haunch contour
    mp(RBX(.52, .26, .46, .07), CP, [-.52, .56, 0]),
    mp(CY(.024, .016, .07, 6), 0xf09eb2, [-.60, .41, -.10]),
    mp(CY(.024, .016, .07, 6), 0xf09eb2, [-.60, .41,  .10]),
    mp(CY(.024, .016, .07, 6), 0xf09eb2, [-.44, .41, -.10]),
    mp(CY(.024, .016, .07, 6), 0xf09eb2, [-.44, .41,  .10]),
    mp(RBX(.26, .17, .45, .05), CP, [1.14, 1.15, 0]),
    mp(RBX(.52, .095, .60, .03), team.c2, [.94, 1.14, 0]),
    mp(RBX(.55, .055, .63, .02), kit, [.89, 1.10, 0]),
    mp(RBX(.12, .045, .86, .015), team.c2, [-.92, 1.46, 0]) // rear jersey hem piping
  ];
  if (f === 'bell') body.push(mp(CY(.065, .145, .19, 8), 0xf2c200, [1.02, .73, 0]), mp(TR(.06, .02, 5, 10), 0x8a5a18, [1.02, .85, 0], [0, Math.PI / 2, 0]), mp(SP(.05, 6, 5), 0xd9a700, [1.02, .62, 0]));
  const head = [
    mp(RBX(.32, .32, .62, .06), dark, [-.05, .1, 0]),
    mp(RBX(.25, .13, .52, .045), fur, [.22, .225, 0]), // brow ridge
    mp(RBX(.20, .06, .48, .025), dark, [.14, .295, 0]), // crown tuft
    mp(RBX(.29, .19, .39, .05), fur, [.28, .01, 0]), // nasal bridge
    mp(RBX(.54, .33, .48, .09), CP, [.40, -.10, 0]), // soft snout
    mp(RBX(.11, .18, .41, .04), 0xf3a3b6, [.62, -.07, 0]) // damp muzzle pad
  ];
  const big = f === 'horns';
  [-1, 1].forEach(s => {
    head.push(
      mp(RBX(.055, .08, .08, .018), 0xf7b8c6, [.55, -.045, s * .128]),
      mp(RBX(.034, .046, .046, .012), 0x3b1822, [.578, -.045, s * .128]),
      mp(RBX(.08, .09, .09, .02), fur, [.24, .06, s * .25]) // sculpted cheek tuft
    );
    if (f !== 'straw' && f !== 'helmet') {
      const hz = s * (big ? .27 : .21);
      head.push(
        mp(CY(.092, .106, .07, 8), dark, [-.02, .27, hz]),
        mp(CY(big ? .072 : .048, big ? .094 : .066, big ? .34 : .20, 8), big ? 0xf5e9c8 : CC, [-.02, big ? .42 : .36, hz * 1.16], [-s * (big ? .58 : .42), 0, .08]),
        mp(CN(big ? .072 : .048, big ? .32 : .20, 8), dark, [.03, big ? .64 : .49, hz * 1.38], [-s * (big ? .88 : .62), 0, .24])
      );
    }
  });
  if (f === 'shades') head.push(mp(RBX(.06, .16, .60), 0x111111, [.29, .12, 0]), mp(RBX(.05, .14, .23), 0x4aa8ff, [.30, .12, .16]), mp(RBX(.05, .14, .23), 0x4aa8ff, [.30, .12, -.16]));
  if (f === 'ring') head.push(mp(TR(.09, .02, 6, 12), 0xf2c200, [.55, -.2, 0], [0, 1.57, 0]));
  if (f === 'rhino') head.push(mp(CN(.12, .5, 7), 0xefe3c8, [.5, .3, 0], [0, 0, -.9]));
  if (f === 'crown') { head.push(mp(RBX(.5, .09, .5), 0xf2c200, [0, .35, 0])); [-.18, 0, .18].forEach(x => head.push(mp(CN(.07, .24, 4), 0xf2c200, [x, .5, 0]))); }
  if (f === 'straw') head.push(mp(CY(.4, .4, .04, 12), 0xe6c870, [0, .34, 0]), mp(CY(.2, .24, .22, 10), 0xe6c870, [0, .46, 0]), mp(CY(.25, .25, .05, 10), team.c1, [0, .38, 0]));
  if (f === 'grass') [[0, .4, 0], [.12, .38, .08], [-.1, .38, -.08], [.05, .37, -.14]].forEach(g => head.push(mp(CN(.05, .32, 4), 0x4cc23a, g, [g[2], 0, -g[0]])));
  if (f === 'bow') head.push(mp(CN(.12, .22, 4), 0xff4d8d, [-.05, .36, .3], [0, 0, 1.57]), mp(CN(.12, .22, 4), 0xff4d8d, [-.05, .36, .1], [0, 0, -1.57]), mp(SP(.07, 6, 5), 0xff2d6d, [-.05, .36, .2]));
  if (f === 'phone') head.push(mp(RBX(.11, .09, .055), 0x111111, [-.08, .14, .43]), mp(RBX(.035, .035, .20), 0x111111, [0, .05, .46], [0, .5, 0]));
  if (f === 'ladybug') [-1, 1].forEach(s => head.push(mp(RBX(.04, .38, .04), 0x111111, [.05, .44, s * .12], [-s * .35, 0, .2]), mp(SP(.055, 6, 5), 0x111111, [.11, .62, s * .19])));
  if (hat === 1) head.push(mp(RBX(.66, .14, .62), team.c1, [0, .36, 0]), mp(RBX(.3, .04, .5), team.c1, [.42, .3, 0]));
  if (hat === 2) { head.push(mp(CN(.3, .3, 5), 0xf2c200, [0, .5, 0])); [0, 1, 2, 3, 4].forEach(i => head.push(mp(SP(.05, 5, 4), 0xff4d6d, [Math.cos(i * 1.256) * .27, .38, Math.sin(i * 1.256) * .27]))); }
  if (hat === 3) head.push(mp(CY(.2, .2, .38, 10), 0x111111, [0, .55, 0]), mp(CY(.34, .34, .04, 12), 0x111111, [0, .37, 0]), mp(CY(.205, .205, .06, 10), 0xff4d6d, [0, .42, 0]));
  if (hat === 4) head.push(mp(CN(.2, .55, 8), 0xff7ac8, [0, .62, 0]), mp(SP(.06, 6, 5), 0xffd23f, [0, .92, 0]));
  const hoof = gk ? kit : (f === 'bow' ? 0xff7ac8 : dark === 0x14151a ? 0x111111 : CB);
  const kc = new THREE.Color(kit), shorts = (kc.r * 0.3 + kc.g * 0.59 + kc.b * 0.11) > 0.55 ? 0x20252f : 0xf4f6fa;
  const leg = mergeParts([
    mp(RBX(.28, .31, .28, .045), fur, [0, -.15, 0]),
    mp(RBX(.31, .18, .31, .038), shorts, [0, -.09, 0]), // sculpted thigh shorts
    mp(RBX(.32, .035, .32, .012), team.c2, [0, -.165, 0]), // shorts hem band
    mp(RBX(.21, .10, .21, .03), fur, [0, -.28, 0]), // knee joint
    mp(RBX(.24, .058, .24, .02), 0xf1f5f9, [0, -.315, 0]), // sock turnover cuff
    mp(RBX(.232, .21, .232, .032), kit, [0, -.46, 0]), // main football sock
    mp(RBX(.055, .15, .15, .015), 0xe2e8f0, [.105, -.46, 0]), // front shin-guard ridge
    mp(RBX(.245, .048, .245, .016), team.c2, [0, -.37, 0]), // sock stripe band
    mp(RBX(.21, .052, .21, .016), 0xffffff, [0, -.56, 0]) // ankle tape wrap
  ]);
  const tailUpper = mergeParts([mp(CY(.042, .030, .44, 7), fur, [0, -.22, 0])]);
  const tailLower = mergeParts([
    mp(CY(.030, .022, .30, 7), fur, [0, -.15, 0]),
    mp(CN(.125, .28, 7), dark, [-.01, -.36, 0], [0, 0, Math.PI]),
    mp(RBX(.13, .17, .13, .045), dark, [-.01, -.31, 0]),
    mp(SP(.075, 6, 5), dark, [-.015, -.41, 0])
  ]);
  return (cowCache[key] = { torsoGeo, headBoxGeo, hoofGeo, hoofCol: hoof, body: mergeParts(body), head: mergeParts(head), leg, tailUpper, tailLower, tail: tailUpper });
}
function colorDist(a, b) { const A = new THREE.Color(a), B = new THREE.Color(b); return Math.hypot(A.r - B.r, A.g - B.g, A.b - B.b) * 255; }
// Если цвета формы похожи, второй команде выдаётся запасной комплект (гостевая форма) — команды всегда различимы.
function kitFor(team, other) {
  if (colorDist(team.c1, other.c1) >= 110) return team;
  let best = null, bd = 110;
  [team.c2, 0xffffff, 0x1a1a1f, 0xffd23f, 0x2f6bff].forEach(c => { const d = colorDist(c, other.c1); if (d > bd) { bd = d; best = c; } });
  return best === null ? team : Object.assign({}, team, { id: team.id + '~k', c1: best, c2: team.c1 });
}
function makeShadow(sx, sz) {
  const s = new THREE.Mesh(shadowGeo, shadowMat); s.userData.fieldDynamic = true; s.rotation.x = -Math.PI / 2; s.position.y = 0.032; s.renderOrder = 4; s.scale.set(sx, sz, 1); scene.add(s); return s;
}
const shadowGeo = new THREE.CircleGeometry(1, 24), shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, map: softTex, transparent: true, opacity: __cbIsSoftwareGl ? 0.44 : 0.25, alphaTest: 0.008, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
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
function _getSleeveMatV57(kit) {
  const k = Number(kit) || 0;
  return _cowSharedGeoV57.sleeveMats[k] || (_cowSharedGeoV57.sleeveMats[k] = cbApplyActorPbrRimShaderV64(MPBR(k, {
    roughness: 0.72, metalness: 0.05,
    normalMap: cbActorMapsV68 ? cbActorMapsV68.kitNormal : null,
    normalScale: new THREE.Vector2(0.58, 0.58),
    roughnessMap: cbActorMapsV68 ? cbActorMapsV68.kitRough : null
  }), 'cow_kit'));
}
function _getFaceCoatMatV67(colHex) {
  const k = Number(colHex) || 0;
  return _cowSharedGeoV57.faceCoatMats[k] || (_cowSharedGeoV57.faceCoatMats[k] = cbApplyActorPbrRimShaderV64(MPBR(k, {
    roughness: 0.80, metalness: 0.02, envMapIntensity: 0.38,
    normalMap: cbActorMapsV68 ? cbActorMapsV68.furNormal : null,
    normalScale: new THREE.Vector2(0.46, 0.46),
    roughnessMap: cbActorMapsV68 ? cbActorMapsV68.furRough : null
  }), 'cow_sss'));
}
function _getCowEarGeoV83(coatHex, side) {
  const k = `${Number(coatHex) || 0}|${side}`;
  if (_cowSharedGeoV57.earMergedGeos[k]) return _cowSharedGeoV57.earMergedGeos[k];
  return (_cowSharedGeoV57.earMergedGeos[k] = mergeParts([
    mp(_cowSharedGeoV57.earGeo, coatHex, [0, 0, side * 0.13], [side * 0.3, 0, 0]),
    mp(_cowSharedGeoV57.earInnerGeo, 0xe68da0, [0.032, -0.008, side * 0.13], [side * 0.3, 0, 0]),
    mp(_cowSharedGeoV57.earTagGeo, 0xffd23f, [0, -0.12, side * 0.28])
  ]));
}
function _getCowArmGeoV83(kit, c2, side) {
  const k = `${Number(kit) || 0}|${Number(c2) || 0}|${side}`;
  if (_cowSharedGeoV57.armMergedGeos[k]) return _cowSharedGeoV57.armMergedGeos[k];
  return (_cowSharedGeoV57.armMergedGeos[k] = mergeParts([
    mp(_cowSharedGeoV57.armSleeve, kit, [0.04, -0.08, side * 0.06], [side * -0.22, 0, 0]),
    mp(_cowSharedGeoV57.armCuff, 0x1f2937, [0.08, -0.09, side * 0.09], [0, 0, 0], [0.96, 1.4, 0.92]),
    mp(_cowSharedGeoV57.armCuff, c2, [0.13, -0.20, side * 0.11]),
    mp(_cowSharedGeoV57.armGlove, 0xf4f6fa, [0.15, -0.29, side * 0.12]),
    mp(_cowSharedGeoV57.armCuff, c2, [0.02, -0.29, side * 0.12], [0, 0, 0], [0.18, 0.95, 0.72]),
    mp(_cowSharedGeoV57.armPalm, 0x1f2937, [0.285, -0.29, side * 0.12]),
    mp(_cowSharedGeoV57.armThumb, 0xf4f6fa, [0.22, -0.28, side * 0.02])
  ]));
}
function makeCow(team, role, hatIdx) {
  const gk = role === 'gk', kit = gk ? team.gk : team.c1, G = cowGeos(team, kit, hatIdx || 0, gk);
  const g = new THREE.Group(), fl = new THREE.Group(), body = new THREE.Group();
  fl.position.y = 1; body.position.y = -1; g.add(fl); fl.add(body);
  const fur = team.fur !== undefined ? team.fur : CW, dark = team.dark !== undefined ? team.dark : CB;
  const torsoMats = getCowTorsoMaterialsV54({ teamId: team.id, fur, dark, c1: kit, c2: team.c2, pat: team.pat | 0, feat: team.feat || '', gk, num: 10, pname: '', isCaptain: false });
  const torsoMesh = new THREE.Mesh(G.torsoGeo, torsoMats);
  torsoMesh.position.set(0, 1.05, 0);
  body.add(torsoMesh);
  body.add(new THREE.Mesh(G.body, matCow));
  const head = new THREE.Group(); head.position.set(1.12, 1.42, 0);
  const headBoxMesh = new THREE.Mesh(G.headBoxGeo, getCowHeadMaterialsV55(team.id, fur, dark));
  head.add(headBoxMesh);
  head.add(new THREE.Mesh(G.head, matCow));
  // Animated facial rig: batched eyes/iris/jaw/ears preserve full gaze, blink, jaw & ear animation with ~10x fewer draw calls.
  if (!_cowSharedGeoV57.eyeScleraGeo) {
    _cowSharedGeoV57.eyeScleraGeo = RBX(0.125, 0.115, 0.04, 0.015);
    _cowSharedGeoV57.eyeIrisGeo = RBX(0.084, 0.088, 0.032, 0.012);
    _cowSharedGeoV57.eyePupilGeo = RBX(0.056, 0.066, 0.036, 0.012);
    _cowSharedGeoV57.eyeGlintGeo = RBX(0.022, 0.022, 0.026, 0.006);
    _cowSharedGeoV57.eyelidGeo = RBX(0.132, 0.120, 0.048, 0.014);
    _cowSharedGeoV57.jawLipGeo = RBX(0.40, 0.075, 0.37, 0.03);
    _cowSharedGeoV57.jawMouthGeo = RBX(0.28, 0.055, 0.31, 0.015);
    _cowSharedGeoV57.earGeo = RBX(0.11, 0.095, 0.31, 0.03);
    _cowSharedGeoV57.earInnerGeo = RBX(0.068, 0.055, 0.22, 0.02);
    _cowSharedGeoV57.earTagGeo = RBX(0.055, 0.09, 0.045);
    _cowSharedGeoV57.eyeWhiteMat = MPBR(0xffffff, { roughness: 0.22, metalness: 0.02 });
    _cowSharedGeoV57.eyeGlossMat = MPBR(0xffffff, { vertexColors: true, roughness: 0.16, metalness: 0.06 });
    _cowSharedGeoV57.eyeIrisMat = MPBR(0x7c4a1d, { roughness: 0.20, metalness: 0.04 });
    _cowSharedGeoV57.eyePupilMat = MPBR(0x14151a, { roughness: 0.15, metalness: 0.05 });
    _cowSharedGeoV57.lipMat = cbApplyActorPbrRimShaderV64(MPBR(0xe68da0, { roughness: 0.62, metalness: 0.02 }), 'cow_sss');
    _cowSharedGeoV57.mouthMat = MPBR(0x6b2838, { roughness: 0.72, metalness: 0.0 });
    _cowSharedGeoV57.earTagMat = MPBR(0xffd23f, { roughness: 0.38, metalness: 0.32 });
    [-1, 1].forEach(s => {
      _cowSharedGeoV57.eyeIrisMerged[s] = mergeParts([
        mp(_cowSharedGeoV57.eyeIrisGeo, 0x7c4a1d, [-0.004, 0, -s * 0.002]),
        mp(_cowSharedGeoV57.eyePupilGeo, 0x14151a, [0, 0, 0]),
        mp(_cowSharedGeoV57.eyeGlintGeo, 0xffffff, [0.015, 0.018, s * 0.010])
      ]);
    });
    _cowSharedGeoV57.jawMergedGeo = mergeParts([
      mp(_cowSharedGeoV57.jawMouthGeo, 0x6b2838, [0.20, 0.01, 0]),
      mp(_cowSharedGeoV57.jawLipGeo, 0xe68da0, [0.20, -0.025, 0])
    ]);
  }
  const furFaceMat = _getFaceCoatMatV67(fur);
  const faceEyes = [], faceEars = [];
  [-1, 1].forEach(s => {
    const sclera = new THREE.Mesh(_cowSharedGeoV57.eyeScleraGeo, _cowSharedGeoV57.eyeWhiteMat);
    sclera.position.set(0.24, 0.12, s * 0.282);
    head.add(sclera);
    const iris = new THREE.Mesh(_cowSharedGeoV57.eyeIrisMerged[s], _cowSharedGeoV57.eyeGlossMat);
    iris.position.set(0.265, 0.12, s * 0.296);
    head.add(iris);
    const lid = new THREE.Mesh(_cowSharedGeoV57.eyelidGeo, furFaceMat);
    lid.position.set(0.245, 0.165, s * 0.286);
    lid.scale.set(1, 0.12, 1);
    head.add(lid);
    faceEyes.push({ iris, lid, side: s, baseZ: s * 0.296 });

    const earMesh = new THREE.Mesh(_getCowEarGeoV83(s > 0 ? dark : fur, s), matCow);
    earMesh.position.set(-0.08, 0.14, s * 0.28);
    head.add(earMesh);
    faceEars.push({ pivot: earMesh, side: s });
  });
  const jaw = new THREE.Mesh(_cowSharedGeoV57.jawMergedGeo, matCow);
  jaw.position.set(0.22, -0.22, 0);
  head.add(jaw);
  const face = { eyes: faceEyes, ears: faceEars, jaw, blinkT: 1.0 + _fxRandV72() * 4.0, blinkDur: 0, mouthAmt: 0 };
  body.add(head);
  if (team.feat === 'helmet') {
    if (!_cowSharedGeoV57.helmetGlass) _cowSharedGeoV57.helmetGlass = new THREE.SphereGeometry(0.58, 12, 10);
    if (!_cowSharedGeoV57.helmetCollar) _cowSharedGeoV57.helmetCollar = new THREE.TorusGeometry(0.4, 0.06, 6, 12);
    if (!_cowSharedGeoV57.helmetCollarMat) _cowSharedGeoV57.helmetCollarMat = MPBR(0xcfd6e2, { roughness: 0.35, metalness: 0.5 });
    const gl = new THREE.Mesh(_cowSharedGeoV57.helmetGlass, matGlass); head.add(gl);
    const col = new THREE.Mesh(_cowSharedGeoV57.helmetCollar, _cowSharedGeoV57.helmetCollarMat); col.rotation.y = Math.PI / 2; col.position.set(-0.2, -0.3, 0); head.add(col);
  }
  const legs = [], hoofs = [];
  const hoofMat = getCowHoofMaterialV55(G.hoofCol);
  [[0.65, 0.33], [0.65, -0.33], [-0.65, 0.33], [-0.65, -0.33]].forEach(([lx, lz]) => {
    const pv = new THREE.Group(); pv.position.set(lx, 0.62, lz); pv.add(new THREE.Mesh(G.leg, matCow));
    const hoofPivot = new THREE.Group(); hoofPivot.position.set(0.01, -0.60, 0);
    const hm = new THREE.Mesh(G.hoofGeo, hoofMat); hoofPivot.add(hm);
    pv.add(hoofPivot); body.add(pv); legs.push(pv); hoofs.push(hoofPivot);
  });
  // Goalkeepers & goal-celebrating cows get batched 1-mesh-per-side blocky arms + gloves.
  if (!_cowSharedGeoV57.armSleeve) _cowSharedGeoV57.armSleeve = RBX(0.32, 0.48, 0.24);
  if (!_cowSharedGeoV57.armGlove) _cowSharedGeoV57.armGlove = RBX(0.28, 0.22, 0.30, 0.03);
  if (!_cowSharedGeoV57.armPalm) _cowSharedGeoV57.armPalm = RBX(0.06, 0.19, 0.26, 0.015);
  if (!_cowSharedGeoV57.armThumb) _cowSharedGeoV57.armThumb = RBX(0.11, 0.12, 0.10, 0.02);
  if (!_cowSharedGeoV57.armCuff) _cowSharedGeoV57.armCuff = RBX(0.30, 0.07, 0.32, 0.02);
  if (!_cowSharedGeoV57.armGloveMat) _cowSharedGeoV57.armGloveMat = cbApplyActorPbrRimShaderV64(MPBR(0xf4f6fa, { roughness: 0.44, metalness: 0.05 }), 'cow');
  if (!_cowSharedGeoV57.armPalmMat) _cowSharedGeoV57.armPalmMat = MPBR(0x1f2937, { roughness: 0.80, metalness: 0.02 });
  const arms = [];
  [-1, 1].forEach(side => {
    const arm = new THREE.Mesh(_getCowArmGeoV83(kit, team.c2, side), matCow);
    arm.visible = gk;
    arm.position.set(0.15, 1.28, side * 0.48);
    body.add(arm); arms.push(arm);
  });
  const tail = new THREE.Group(); tail.position.set(-0.96, 1.32, 0); tail.rotation.z = -0.32;
  tail.add(new THREE.Mesh(G.tailUpper, matCow));
  const tailTip = new THREE.Group(); tailTip.position.set(0, -0.42, 0);
  tailTip.add(new THREE.Mesh(G.tailLower, matCow));
  tail.add(tailTip); body.add(tail);
  g.scale.setScalar((CR / 22) * 0.68);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(g);
  return { g, fl, body, torsoMesh, headBoxMesh, head, legs, hoofs, face, arms, tail, tailTip, tailPhase: _fxRandV72() * 6.28, shadow: makeShadow(0.68, 0.48), phase: _fxRandV72() * 6, kickAnim: 0, ragT: 0, ragMax: 26, ragDirX: 0, ragDirZ: 0, baseTeam: team, baseKit: kit, isGk: gk, baseFur: fur, baseDark: dark };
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
  const skinKey = [t.id, fur, c.baseDark, c.baseKit, t.c2, t.pat | 0, t.feat || '', c.isGk ? 1 : 0, num, pname, c.isCaptain ? 1 : 0, scarfOn ? 1 : 0, scarf].join('|');
  if (c._skinKeyV54 === skinKey) return;
  c._skinKeyV54 = skinKey;
  const safeFur = Number.isFinite(fur) ? fur : CW;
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
function disposeCow(c) { if (!c) return; if (typeof v21AvatarCow !== 'undefined' && v21AvatarCow === c) v21AvatarCow = null; if (c.v21Decor) { c.v21Decor.forEach(o => { o.parent && o.parent.remove(o); if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); c.v21Decor = null; } if (c.cupV16) { const mats = new Set(); c.cupV16.traverse(o => { if (o.geometry && o.geometry.dispose) o.geometry.dispose(); if (o.material) { if (Array.isArray(o.material)) o.material.forEach(m => mats.add(m)); else mats.add(o.material); } }); mats.forEach(m => m && m.dispose && m.dispose()); c.cupV16 = null; } if (c.g) c.g.traverse(o => { if (o.isMesh && o.userData && o.userData.v21CoatMaterial && o.material && o.material.dispose) o.material.dispose(); }); scene.remove(c.g); scene.remove(c.shadow); if (c.numberTexture) c.numberTexture.dispose(); if (c.numberMesh) { c.numberMesh.geometry.dispose(); c.numberMesh.material.dispose(); } if (c.captainBand) { c.captainBand.geometry.dispose(); c.captainBand.material.dispose(); } }

// маркеры управляемой коровы (по одному на игрока)
function makeMarker(color) {
  const r = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.35, 32), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, depthWrite: false }));
  r.rotation.x = -Math.PI / 2; r.position.y = 0.04; r.renderOrder = 5; r.visible = false; scene.add(r);
  const a = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.55, 4), new THREE.MeshLambertMaterial({ color })); a.userData.fieldDynamic = true;
  a.rotation.x = Math.PI; a.visible = false; scene.add(a);
  return { r, a };
}
const markers = [makeMarker(0xb8ff3d), makeMarker(0xffffff)];
const passTargetRingV81 = (() => {
  const geo = new THREE.RingGeometry(0.94, 1.13, 28);
  const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.044;
  mesh.renderOrder = 5;
  mesh.visible = false;
  scene.add(mesh);
  return mesh;
})();
// Судья удалён: церемония проходит без отдельного персонажа.
const referee = { visible: false, position: { set() {} }, rotation: { y: 0 } };
const refLegs = [], refArms = [];

// ================== Мяч ==================
const BRW = BR * S, BVIS = 0.92, ballMesh = new THREE.Group();
const ballBaseMat = cbApplyActorPbrRimShaderV64(MPBR(0xffffff, {
  map: cbActorMapsV68 && cbActorMapsV68.ballAlbedo ? cbActorMapsV68.ballAlbedo : null,
  roughness: cbActorMapsV68 && cbActorMapsV68.ballRough ? 0.92 : 0.26, metalness: 0.08, envMapIntensity: 0.96,
  normalMap: cbActorMapsV68 ? cbActorMapsV68.ballNormal : null,
  normalScale: new THREE.Vector2(0.95, 0.95),
  roughnessMap: cbActorMapsV68 ? cbActorMapsV68.ballRough : null
}), 'ball'), ballPatchMat = cbApplyActorPbrRimShaderV64(MPBR(0x1b1b1b, {
  map: cbActorMapsV68 && cbActorMapsV68.ballAlbedo ? cbActorMapsV68.ballAlbedo : null,
  roughness: cbActorMapsV68 && cbActorMapsV68.ballRough ? 0.95 : 0.32, metalness: 0.1, envMapIntensity: 0.84,
  normalMap: cbActorMapsV68 ? cbActorMapsV68.ballNormal : null,
  normalScale: new THREE.Vector2(0.82, 0.82),
  roughnessMap: cbActorMapsV68 ? cbActorMapsV68.ballRough : null
}), 'ball'), ballSeamCoreMatV75 = MPBR(0x11151d, { roughness: 0.84, metalness: 0.05 });
cbLoadTex('ball-pebble.png', { rx: 1, ry: 1, aniso: 4 }, tx => {
  if (!cbActorMapsV68 || !cbActorMapsV68.ballAlbedo) { ballBaseMat.map = tx; ballBaseMat.needsUpdate = true; }
});
if (!__cbIsSoftwareGl) {
  cbLoadTex('ball-bump.png', { rx: 1, ry: 1, linear: true, aniso: 4 }, tx => { if (!cbActorMapsV68) { ballBaseMat.bumpMap = tx; ballBaseMat.bumpScale = gfxLevel() === 'low' ? 0.022 : 0.036; ballBaseMat.needsUpdate = true; } });
}
ballMesh.userData.fieldDynamic = true;
if (window.CowballGfxV68 && window.CowballGfxV68.buildMatchBall32Panel) {
  const b32 = window.CowballGfxV68.buildMatchBall32Panel(BRW, __cbIsSoftwareGl);
  const seamMesh = new THREE.Mesh(b32.seamGeo, ballSeamCoreMatV75);
  const hexMesh = new THREE.Mesh(b32.hexGeo, ballBaseMat);
  const pentMesh = new THREE.Mesh(b32.pentGeo, ballPatchMat);
  const valveMesh = new THREE.Mesh(b32.valveGeo, MPBR(0x9ca3af, { roughness: 0.32, metalness: 0.65 }));
  ballMesh.add(seamMesh, hexMesh, pentMesh, valveMesh);
} else {
  ballMesh.add(new THREE.Mesh(new THREE.SphereGeometry(BRW, 24, 18), ballBaseMat));
}
const ballGlowMatV64 = __cbIsSoftwareGl
  ? new THREE.MeshBasicMaterial({ color: 0xff8a1a, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false })
  : new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uIntensity: { value: 0.9 } },
      vertexShader: `
        varying vec3 vNorm;
        varying vec3 vView;
        varying vec3 vObj;
        void main() {
          vObj = normalize(position);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vView = -mv.xyz;
          vNorm = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uIntensity;
        varying vec3 vNorm;
        varying vec3 vView;
        varying vec3 vObj;
        void main() {
          float ndv = clamp(abs(dot(normalize(vNorm), normalize(vView))), 0.0, 1.0);
          float rim = pow(1.0 - ndv, 1.65) * smoothstep(0.02, 0.45, ndv);
          float core = pow(ndv, 2.2) * 0.42;
          float wave = 0.78 + 0.22 * sin(vObj.y * 9.0 - uTime * 11.0 + vObj.x * 6.0) * cos(vObj.z * 7.0 + uTime * 8.0);
          vec3 col = mix(vec3(1.0, 0.38, 0.04), vec3(1.0, 0.92, 0.56), core + rim * 0.45);
          float alpha = clamp((rim * 0.88 + core) * wave * uIntensity, 0.0, 0.95);
          if (alpha <= 0.005) discard;
          gl_FragColor = vec4(col * 1.35, alpha);
        }
      `,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.FrontSide, toneMapped: false
    });
const ballGlow = new THREE.Mesh(new THREE.SphereGeometry(BRW * 1.75, 18, 14), ballGlowMatV64);
ballGlow.visible = false; ballMesh.add(ballGlow);
ballMesh.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.userData.cowballPropCaster = true; } });
ballGlow.castShadow = false; ballGlow.receiveShadow = false; ballGlow.renderOrder = 6; ballGlow.userData.cowballPropCaster = false;
scene.add(ballMesh);
ballMesh.scale.setScalar(BVIS);
function setBallStyle(i) { const b = BALLS[i] || BALLS[0]; ballBaseMat.color.setHex(b.base); ballPatchMat.color.setHex(b.patch); }
const ballShadow = makeShadow(0.55, 0.55);
const coinPropV53 = new THREE.Mesh(
  new THREE.CylinderGeometry(0.18, 0.18, 0.035, 16),
  new THREE.MeshStandardMaterial({ color: 0xffd24a, emissive: 0x3b2a00, metalness: 0.85, roughness: 0.22 })
);
coinPropV53.userData.fieldDynamic = true; coinPropV53.visible = false; coinPropV53.castShadow = true; scene.add(coinPropV53);
const champPodiumV53 = new THREE.Group();
champPodiumV53.name = 'CowballChampionPodium'; champPodiumV53.userData.fieldDynamic = true;
const podiumBaseV53 = new THREE.Mesh(
  new THREE.CylinderGeometry(1.75, 2.05, 0.42, 24),
  new THREE.MeshStandardMaterial({ color: 0x101c2d, metalness: 0.45, roughness: 0.42 })
);
podiumBaseV53.position.y = 0.21; podiumBaseV53.receiveShadow = true; champPodiumV53.add(podiumBaseV53);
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
  if (typeof cbMatchVfxV78 !== 'undefined' && cbMatchVfxV78 && effParts() && sp > 1.7) {
    const gxNet = n.sd * (hx + 0.62) * (fieldVisualScale || 1);
    const colHex = (typeof sideKit !== 'undefined' && sideKit[team]) ? sideKit[team] : 0xb8ff3d;
    cbMatchVfxV78.spawnNetPuff(gxNet, clamp(BRW + bh, 0.25, 2.15), (by - H / 2) * S, colHex);
  }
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
function makePool(n, blend, size) {
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), base = new Float32Array(n * 3), vel = new Float32Array(n * 3), life = new Float32Array(n), life0 = new Float32Array(n), geo = new THREE.BufferGeometry();
  for (let i = 0; i < n; i++) pos[i * 3 + 1] = -100;
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, map: softTex, vertexColors: true, transparent: true, alphaTest: 0.014, depthWrite: false, blending: blend }));
  pts.frustumCulled = false; scene.add(pts); let head = 0, active = 0;
  return {
    spawn(x, y, z, vx, vy, vz, hexC, l) {
      const i = head, k = i * 3; head = (head + 1) % n; tmpc.setHex(hexC);
      pos[k] = x; pos[k + 1] = y; pos[k + 2] = z;
      vel[k] = vx; vel[k + 1] = vy; vel[k + 2] = vz;
      base[k] = col[k] = tmpc.r; base[k + 1] = col[k + 1] = tmpc.g; base[k + 2] = col[k + 2] = tmpc.b;
      life[i] = life0[i] = l; active = 1;
    },
    update(dt, grav, fade) {
      if (!active) return; active = 0;
      for (let i = 0; i < n; i++) {
        if (life[i] <= 0) continue; life[i] -= dt;
        if (life[i] <= 0) { pos[i * 3 + 1] = -100; continue; }
        vel[i * 3 + 1] -= grav * dt; pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
        if (pos[i * 3 + 1] < 0.04) { pos[i * 3 + 1] = 0.04; vel[i * 3 + 1] *= -0.25; vel[i * 3] *= 0.6; vel[i * 3 + 2] *= 0.6; }
        const f = fade ? life[i] / life0[i] : 1; col[i * 3] = base[i * 3] * f; col[i * 3 + 1] = base[i * 3 + 1] * f; col[i * 3 + 2] = base[i * 3 + 2] * f; active = 1;
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
    },
    clear() { life.fill(0); for (let i = 0; i < n; i++) pos[i * 3 + 1] = -100; geo.attributes.position.needsUpdate = true; active = 0; }
  };
}
const sparkPool = makePool(70, THREE.AdditiveBlending, 0.22), grassPool = makePool(110, THREE.NormalBlending, 0.17), breathPoolV72 = makePool(84, THREE.NormalBlending, 0.36);
const MAX_SKIDS_V57 = 48, skidPoolV57 = []; let skidIdxV57 = 0;
let _skidMeshV63 = null, _skidDirtyV63 = false;
const _skidDummyV63 = new THREE.Object3D(), _skidColV63 = new THREE.Color();
{
  const skidGeoV57 = new THREE.PlaneGeometry(0.18, 0.52); skidGeoV57.rotateX(-Math.PI / 2);
  const skidMatV63 = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.36, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  _skidMeshV63 = new THREE.InstancedMesh(skidGeoV57, skidMatV63, MAX_SKIDS_V57);
  _skidMeshV63.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  _skidMeshV63.frustumCulled = false;
  _skidMeshV63.visible = false;
  _skidMeshV63.count = 0;
  _skidMeshV63.renderOrder = 2;
  _skidMeshV63.userData.fieldDynamic = true;
  scene.add(_skidMeshV63);
  for (let i = 0; i < MAX_SKIDS_V57; i++) {
    _skidColV63.setHex(0x3b2a19);
    _skidMeshV63.setColorAt(i, _skidColV63);
    skidPoolV57.push({ x: 0, z: 0, ang: 0, col: 0x3b2a19, t: 0, maxT: 180 });
  }
  if (_skidMeshV63.instanceColor) _skidMeshV63.instanceColor.needsUpdate = true;
}
function spawnPuddleSplashV68(x, z, scale) {
  if (!effParts()) return;
  if (atmoFxV68) atmoFxV68.spawnRipple(x, z, (scale || 1.0) * 1.15);
}
function _isNearChalkLineV79(x, z) {
  const fs = fieldVisualScale || 1;
  const hxs = hx * fs, hzs = hz * fs;
  if (Math.abs(x) < 0.28 || Math.abs(Math.abs(x) - hxs) < 0.32 || Math.abs(Math.abs(z) - hzs) < 0.32) return true;
  if (Math.abs(Math.abs(x) - (hxs - 3.4 * fs)) < 0.30 && Math.abs(z) < 4.8 * fs) return true;
  const cr = Math.hypot(x, z);
  return Math.abs(cr - 3.1 * fs) < 0.28;
}
function checkWaterOrWearStepV68(x, z, ang, len, wid, mudAmt, scuffAmt, snowAmt, splashScale, allowMud) {
  const wNow = (curEnv && curEnv.weather) || settings.weather;
  const isSnowNow = wNow === 'snow' || settings.stadium === 'winter';
  const mudBoost = wNow === 'rain' ? 1.55 : 1.12;
  const scuffBoost = wNow === 'rain' ? 1.45 : 1.1;
  if (cbPitchWearV68) {
    if (isSnowNow) cbPitchWearV68.stampSnowTrack(x, z, ang, len, wid, snowAmt || 0.38);
    else if (allowMud || wNow === 'rain') cbPitchWearV68.stampMudWear(x, z, ang, len, wid, (mudAmt || 0.065) * mudBoost, (scuffAmt || 0.14) * scuffBoost);
  }
  const wetV = grassShaderUniformsV61 ? grassShaderUniformsV61.uWetness.value : 0;
  const inPuddle = wNow === 'rain' && cbGfxV68 && cbGfxV68.samplePuddle(x, z, wetV) > 0.14;
  if (inPuddle && effParts()) {
    spawnPuddleSplashV68(x, z, (splashScale || 0.95) * 1.15);
  }
  if (cbMatchVfxV78 && effParts()) {
    if (inPuddle || isSnowNow || (wNow === 'rain' && wetV > 0.28 && allowMud)) {
      cbMatchVfxV78.spawnSpray(x, 0.08, z, -Math.cos(ang) * 0.14, Math.sin(ang) * 0.14, isSnowNow ? 5 : 4, isSnowNow);
    } else if (!isSnowNow && wNow !== 'rain' && allowMud && _isNearChalkLineV79(x, z)) {
      cbMatchVfxV78.spawnChalkDust(x, z, 4);
    }
  }
}
function spawnSkidV57(x, z, ang, col) {
  checkWaterOrWearStepV68(x, z, ang, 0.95, 0.38, 0.16, 0.30, 0.48, 1.2, true);
  if (!effParts()) return;
  const s = skidPoolV57[skidIdxV57++ % MAX_SKIDS_V57];
  s.x = x; s.z = z; s.ang = ang; s.col = col || 0x3b2a19;
  s.t = s.maxT = 180;
  _skidDirtyV63 = true;
}
const GRASS_COLS = [0x2f8f3c, 0x3fae4a, 0x7acb5a, 0x1f6b2b, 0x5a3d22];
function scatterGrass(c, n, sp) {
  const x = wx(c.x), z = wz(c.y), moving = Math.hypot(c.vx, c.vy) > 0.2, a0 = Math.atan2(-c.vy, -c.vx);
  for (let i = 0; i < n; i++) {
    const a = moving ? a0 + (_fxRandV72() - 0.5) * 2.4 : _fxRandV72() * 6.283, s = sp * (0.4 + _fxRandV72());
    grassPool.spawn(x, 0.12, z, Math.cos(a) * s, 0.04 + _fxRandV72() * 0.05, Math.sin(a) * s, GRASS_COLS[(_fxRandV72() * 5) | 0], 22 + _fxRandV72() * 14);
  }
}
function grassFx(c, spd, dt) {
  const lv = effParts(); if (!lv) return; const m = lv >= 2 ? 1 : 0.5;
  if (c.diveT > 0) { if (!c.diveFx) { c.diveFx = true; scatterGrass(c, Math.round(8 * m), 0.07); } } else c.diveFx = false;
  c.hT = (c.hT || 0) + dt; if (c.hT < 6) return; c.hT = 0;
  if (spd > 1.1) { const a = Math.atan2(c.vy, c.vx); if (c.hOK) { const da = Math.atan2(Math.sin(a - c.hAng), Math.cos(a - c.hAng)); if (Math.abs(da) > 0.9) scatterGrass(c, Math.round(6 * m), 0.06); } c.hAng = a; c.hOK = true; } else c.hOK = false;
}
function kickFx(c, power) {
  if (power > 14) addShake(0.14);
  const lv = effParts(); if (!lv) return; const k = Math.min(1, power / 16); if (k < 0.25) return; const m = lv >= 2 ? 1 : 0.5;
  const x = wx(ball.x), z = wz(ball.y);
  const a = Math.atan2(ball.vy, ball.vx);
  for (let i = 0, n = Math.round((5 + 12 * k) * m); i < n; i++) { const b = a + (_fxRandV72() - 0.5) * 2.6, s = (0.04 + _fxRandV72() * 0.11) * (0.6 + k); sparkPool.spawn(x, BRW, z, Math.cos(b) * s, 0.03 + _fxRandV72() * 0.055, Math.sin(b) * s, 0xffe6a8, 14 + _fxRandV72() * 10); }
  scatterGrass(c, Math.round((2 + 5 * k) * m), 0.05 + 0.04 * k);
  if (cbMatchVfxV78) {
    const wNowK = (curEnv && curEnv.weather) || settings.weather;
    const isSnowK = wNowK === 'snow' || settings.stadium === 'winter';
    const wetK = grassShaderUniformsV61 ? grassShaderUniformsV61.uWetness.value : 0;
    cbMatchVfxV78.spawnClods(x, z, -Math.cos(a), -Math.sin(a), Math.round((4 + 8 * k) * m), isSnowK);
    if (isSnowK || wNowK === 'rain' || wetK > 0.28) {
      cbMatchVfxV78.spawnSpray(x, 0.10, z, -Math.cos(a) * 0.22, -Math.sin(a) * 0.22, Math.round((4 + 6 * k) * m), isSnowK);
    } else if (_isNearChalkLineV79(x, z)) {
      cbMatchVfxV78.spawnChalkDust(x, z, 6);
    }
    if (k >= 0.42 || ball.fire > 0) {
      const colSw = ball.fire > 0 ? 0xff7b29 : (c && c.tdef ? c.tdef.c1 : 0xb8ff3d);
      cbMatchVfxV78.spawnShockwave(x, 0.045, z, colSw, 1.7 + k * 2.4, 18);
    }
  }
  if (k >= 0.35) checkWaterOrWearStepV68(x, z, -a, 0.55, 0.34, 0.09 * k, 0.18 * k, 0.38, 1.15 * k, true);
}
const trailN = 18, trailPos = new Float32Array(trailN * 3), trailCol = new Float32Array(trailN * 3), trailRingV63 = new Float32Array(trailN * 3), trailGeo = new THREE.BufferGeometry();
let trailHeadV63 = 0, trailCountV63 = 0;
trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3)); trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 3));
const trailPts = new THREE.Points(trailGeo, new THREE.PointsMaterial({ size: 0.3, map: softTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
trailPts.frustumCulled = false; trailPts.visible = false; scene.add(trailPts);
let pBX = 0, pBZ = 0, trailK = 0;
function updateTrail(dt) {
  if (!settings.ballTrail || settings.powerSave || state !== 'play' && state !== 'goal' && state !== 'replay') { trailCountV63 = 0; trailHeadV63 = 0; trailPts.visible = false; return; }
  const lv = effParts(), maxN = lv >= 2 ? trailN : 9, p = ballMesh.position, d = Math.hypot(p.x - pBX, p.z - pBZ); pBX = p.x; pBZ = p.z;
  const sp = d / S / Math.max(dt, 0.25); if (d > 3) { trailCountV63 = 0; trailHeadV63 = 0; }
  if (lv > 0 && d <= 3 && (sp > 9 || ball.fire > 0)) {
    trailK = Math.min(1, Math.max(0.3, (sp - 8) / 8));
    const off = trailHeadV63 * 3;
    trailRingV63[off] = p.x; trailRingV63[off + 1] = p.y; trailRingV63[off + 2] = p.z;
    trailHeadV63 = (trailHeadV63 + 1) % trailN;
    if (trailCountV63 < maxN) trailCountV63++;
  } else {
    trailK *= 0.9;
    if (trailCountV63 > 0) trailCountV63--;
  }
  const cnt = trailCountV63; trailPts.visible = cnt > 1; if (!trailPts.visible) return;
  const fire = ball.fire > 0, start = (trailHeadV63 - cnt + trailN) % trailN;
  const crBase = fire ? 1 : 0.85, cgBase = fire ? 0.55 : 0.92, cbBase = fire ? 0.15 : 1, fScale = 0.55 * trailK * (fire ? 1.3 : 1);
  for (let i = 0; i < cnt; i++) {
    const f = (i + 1) / cnt, v = f * f * fScale;
    const ri = ((start + i) % trailN) * 3, pi = i * 3;
    trailPos[pi] = trailRingV63[ri]; trailPos[pi + 1] = trailRingV63[ri + 1]; trailPos[pi + 2] = trailRingV63[ri + 2];
    trailCol[pi] = crBase * v; trailCol[pi + 1] = cgBase * v; trailCol[pi + 2] = cbBase * v;
  }
  trailGeo.setDrawRange(0, cnt); trailGeo.attributes.position.needsUpdate = true; trailGeo.attributes.color.needsUpdate = true;
}
let lightPulse = 0, _stormLightNextV79 = 480, shake = 0, vigOn = true;
function addShake(v) { const f = effParts(); if (f && settings.cameraShake) shake = Math.min(1, shake + v * (f >= 2 ? 1 : 0.5)); }
function goalFlash() { const fl = $('flashFx'); if (!fl || !effParts() || !settings.glow) return; fl.style.transition = 'none'; fl.style.opacity = 0.5; requestAnimationFrame(() => { fl.style.transition = 'opacity .9s'; fl.style.opacity = 0; }); }
function updateFx(dt) {
  if (dt <= 0 || isWorldFrozenV73()) return;
  lightPulse *= Math.pow(0.94, dt);
  const baseExp = isPostFXEnabledV80() ? 1.02 : 1.06;
  renderer.toneMappingExposure = baseExp * (1 + lightPulse * 0.25);
  cbLampBeamUniformsV64.uTime.value = clock * 0.0167;
  const beamBaseOp = lampBeams.length ? (lampBeams[0].userData.baseOp || 0) : 0;
  cbLampBeamUniformsV64.uOpacity.value = clamp(beamBaseOp * (1 + lightPulse * 0.65), 0, 0.44);
  for (let i = 0; i < lampBeams.length; i++) { const b = lampBeams[i]; b.visible = cbLampBeamUniformsV64.uOpacity.value > 0.002; }
  if (!settings.powerSave) {
    if (adTexA && adTexA.offset.x !== 0) adTexA.offset.x = 0;
    if (adTexB && adTexB.offset.x !== 0) adTexB.offset.x = 0;
    if (grassShaderUniformsV61 && grassShaderUniformsV61.uLedColA) {
      const phLed = clock * 0.018;
      grassShaderUniformsV61.uLedColA.value.setHSL((phLed * 0.06) % 1, 0.85, 0.56);
      grassShaderUniformsV61.uLedColB.value.setHSL(((phLed * 0.06) + 0.42) % 1, 0.85, 0.56);
    }
  }
  if (lightPulse > 0.01) {
    const todNow = curEnv ? curEnv.tod : 'day';
    const adBase = todNow === 'night' ? 0.40 : todNow === 'dusk' ? 0.22 : 0.06;
    const adBoost = adBase + lightPulse * 0.45;
    if (typeof adMat !== 'undefined' && adMat) adMat.emissiveIntensity = adBoost;
    if (typeof adMat2 !== 'undefined' && adMat2) adMat2.emissiveIntensity = adBoost;
    if (typeof ledM !== 'undefined' && ledM && sideKit) {
      _envTmpC.setHex(sideKit[lastScorer === 1 ? 1 : 0] || 0xb8ff3d);
      ledM.color.setHex(0xd6d0bc).lerp(_envTmpC, clamp(lightPulse * 0.65, 0, 1));
    }
  }
  sparkPool.update(dt, 0.002, true); grassPool.update(dt, 0.004, false); breathPoolV72.update(dt, -0.0011, true);
  if (_skidMeshV63 && (_skidMeshV63.visible || _skidDirtyV63)) {
    let cnt = 0;
    for (let i = 0; i < skidPoolV57.length; i++) {
      const s = skidPoolV57[i];
      if (s.t <= 0) continue;
      s.t -= dt;
      if (s.t <= 0) continue;
      const fade = 0.32 + 0.68 * (s.t / s.maxT);
      _skidDummyV63.position.set(s.x, 0.021, s.z);
      _skidDummyV63.rotation.set(0, s.ang, 0);
      _skidDummyV63.scale.set(fade, 1, fade);
      _skidDummyV63.updateMatrix();
      _skidMeshV63.setMatrixAt(cnt, _skidDummyV63.matrix);
      _skidColV63.setHex(s.col);
      _skidMeshV63.setColorAt(cnt, _skidColV63);
      cnt++;
    }
    _skidMeshV63.count = cnt;
    _skidMeshV63.visible = cnt > 0;
    _skidDirtyV63 = false;
    if (cnt > 0) {
      _skidMeshV63.instanceMatrix.needsUpdate = true;
      if (_skidMeshV63.instanceColor) _skidMeshV63.instanceColor.needsUpdate = true;
    }
  }
}
function clearFx() {
  trailCountV63 = 0; trailHeadV63 = 0; trailPts.visible = false; sparkPool.clear(); grassPool.clear(); breathPoolV72.clear();
  if (cbMatchVfxV78) cbMatchVfxV78.clear();
  for (let i = 0; i < skidPoolV57.length; i++) skidPoolV57[i].t = 0;
  if (_skidMeshV63) { _skidMeshV63.count = 0; _skidMeshV63.visible = false; _skidDirtyV63 = false; }
  for (let i = 0; i < nets.length; i++) { const n = nets[i]; n.amp = n.vel = 0; n.geo.attributes.position.array.set(n.base); n.geo.attributes.position.needsUpdate = true; n.mat.opacity = 0.22; }
}
// Качество: карта теней, тип фильтра, тени прожекторов, ореолы и пятна травы зависят от выбранного уровня графики.
function applyGfxQuality() {
  _opaqueMenuRendered = false;
  const lv = gfxLevel(), low = lv === 'low', q = settings.shadowQ || 'auto';
  const effectiveShadow = __cbIsSoftwareGl ? 'off' : (q === 'auto' ? (low ? 'off' : lv === 'med' ? 'low' : lv === 'ultra' ? 'ultra' : 'high') : q);
  if (grassShaderUniformsV61 && grassShaderUniformsV61.uShaderTier) {
    grassShaderUniformsV61.uShaderTier.value = (!__cbIsSoftwareGl && !IS_TOUCH && (lv === 'high' || lv === 'ultra') && !settings.powerSave && _autoPerfTierV59 === 0) ? 1.0 : 0.0;
  }
  if (cbSkyUniformsV64 && cbSkyUniformsV64.uFastMode) {
    cbSkyUniformsV64.uFastMode.value = (IS_TOUCH || lv === 'low' || lv === 'med' || _autoPerfTierV59 >= 1) ? 1.0 : 0.0;
  }
  const sz = effectiveShadow === 'low' ? 768 : effectiveShadow === 'medium' ? 1024 : (effectiveShadow === 'ultra' && !IS_TOUCH) ? 1536 : 1024; let changed = false;
  const wasEnabled = renderer.shadowMap.enabled;
  renderer.shadowMap.enabled = !__cbIsSoftwareGl && effectiveShadow !== 'off'; dirL.castShadow = renderer.shadowMap.enabled;
  shadowMat.opacity = renderer.shadowMap.enabled ? 0.25 : 0.48;
  if (dirL.shadow.mapSize.x !== sz) { dirL.shadow.mapSize.set(sz, sz); if (dirL.shadow.map) { dirL.shadow.map.dispose(); dirL.shadow.map = null; } }
  const type = effectiveShadow === 'low' ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; if (renderer.shadowMap.type !== type) { renderer.shadowMap.type = type; changed = true; }
  stadiumSpots.forEach(l => { if (l.castShadow) { l.castShadow = false; if (l.shadow.map) { l.shadow.map.dispose(); l.shadow.map = null; } changed = true; } });
  if (wasEnabled !== renderer.shadowMap.enabled || (changed && renderer.shadowMap.enabled)) scene.traverse(o => { if (o.material) { const ms = o.material; if (Array.isArray(ms)) { for (let i = 0; i < ms.length; i++) if (ms[i]) ms[i].needsUpdate = true; } else ms.needsUpdate = true; } });
  if (!__cbIsSoftwareGl) {
    const useBump = !!settings.grassDetail;
    stripeMats.forEach(m => { if (m.bumpMap) m.bumpScale = useBump ? (low ? 0.025 : lv === 'med' ? 0.044 : 0.068) : 0; });
    if (standM && standM.bumpMap) standM.bumpScale = low ? 0.018 : 0.04;
    if (ballBaseMat && ballBaseMat.bumpMap) ballBaseMat.bumpScale = low ? 0.022 : 0.036;
  }
  patchPlane.visible = !!settings.grassDetail; renderer.shadowMap.needsUpdate = renderer.shadowMap.enabled; applyEnv(curEnv.tod, curEnv.weather); applyVisualFilters();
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
  const glow = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.95, 24), new THREE.MeshBasicMaterial({ color: 0xb8ff3d, transparent: true, opacity: 0.7, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = -0.55; g.add(glow);
  g.visible = false; scene.add(g); return g;
}
const pickupMeshes = { hay: makePickupMesh('hay'), bell: makePickupMesh('bell'), milk: makePickupMesh('milk') };

// ================== Частицы: конфетти, салют, дождь, снег ==================
const tmpc = new THREE.Color();
const CONF = 160, confGeo = new THREE.BufferGeometry();
const confPos = new Float32Array(CONF * 3), confCol = new Float32Array(CONF * 3), confVel = new Float32Array(CONF * 3);
confGeo.setAttribute('position', new THREE.BufferAttribute(confPos, 3)); confGeo.setAttribute('color', new THREE.BufferAttribute(confCol, 3));
const confetti = new THREE.Points(confGeo, new THREE.PointsMaterial({ size: 0.30, map: softTex, vertexColors: true, transparent: true, alphaTest: 0.02, depthWrite: false }));
confetti.frustumCulled = false; confetti.visible = false; scene.add(confetti);
function burstConfetti(hexA) {
  const n = [0, 80, 160][effParts()]; if (!n) return;
  const pal = [hexA, 0xffffff, 0xb8ff3d, hexA, 0xffd23f];
  for (let i = 0; i < CONF; i++) {
    tmpc.setHex(pal[i % 5]); confCol[i * 3] = tmpc.r; confCol[i * 3 + 1] = tmpc.g; confCol[i * 3 + 2] = tmpc.b;
    confPos[i * 3] = (_fxRandV72() - 0.5) * 38; confPos[i * 3 + 1] = 8 + _fxRandV72() * 7; confPos[i * 3 + 2] = (_fxRandV72() - 0.5) * 20;
    confVel[i * 3] = (_fxRandV72() - 0.5) * 0.04; confVel[i * 3 + 1] = -0.04 - _fxRandV72() * 0.07; confVel[i * 3 + 2] = (_fxRandV72() - 0.5) * 0.04;
  }
  confGeo.setDrawRange(0, n); confGeo.attributes.color.needsUpdate = true; confetti.visible = true;
}
const FWN = 420, fwGeo = new THREE.BufferGeometry();
const fwPos = new Float32Array(FWN * 3), fwCol = new Float32Array(FWN * 3), fwVel = new Float32Array(FWN * 3), fwLife = new Float32Array(FWN);
let fwActiveCountV45 = 0;
for (let i = 0; i < FWN; i++) fwPos[i * 3 + 1] = -100;
fwGeo.setAttribute('position', new THREE.BufferAttribute(fwPos, 3)); fwGeo.setAttribute('color', new THREE.BufferAttribute(fwCol, 3));
const fireworks = new THREE.Points(fwGeo, new THREE.PointsMaterial({ size: 0.42, map: softTex, alphaTest: 0.01, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
fireworks.frustumCulled = false; scene.add(fireworks);
function spawnFirework(x, y, z, hexC) {
  const per = [0, 36, 70][effParts()]; let n = 0; if (!per) return;
  for (let i = 0; i < FWN && n < per; i++) {
    if (fwLife[i] > 0) continue;
    const a = _fxRandV72() * 6.283, b = Math.acos(2 * _fxRandV72() - 1), sp = 0.08 + _fxRandV72() * 0.1;
    fwPos[i * 3] = x; fwPos[i * 3 + 1] = y; fwPos[i * 3 + 2] = z;
    fwVel[i * 3] = Math.sin(b) * Math.cos(a) * sp; fwVel[i * 3 + 1] = Math.cos(b) * sp; fwVel[i * 3 + 2] = Math.sin(b) * Math.sin(a) * sp;
    tmpc.setHex(hexC); fwCol[i * 3] = tmpc.r; fwCol[i * 3 + 1] = tmpc.g; fwCol[i * 3 + 2] = tmpc.b; fwLife[i] = 55 + _fxRandV72() * 25; fwActiveCountV45++; n++;
  }
  fwGeo.attributes.color.needsUpdate = true;
}
function clearParticles() { clearFx(); confetti.visible = false; fwActiveCountV45 = 0; for (let i = 0; i < FWN; i++) { fwLife[i] = 0; fwPos[i * 3 + 1] = -100; } }

const RAIN_N = 1080, SNOW_N = 600;
const rainGeo = new THREE.BufferGeometry(), rainPos = new Float32Array(RAIN_N * 6), rainCol = new Float32Array(RAIN_N * 6);
for (let i = 0; i < RAIN_N; i++) {
  const nearBox = i < RAIN_N * 0.62;
  const x = (_fxRandV72() - 0.5) * (nearBox ? 36 : 74), y = _fxRandV72() * (nearBox ? 16 : 22), z = (_fxRandV72() - 0.5) * (nearBox ? 26 : 48);
  const len = (nearBox ? 1.55 : 1.95) + _fxRandV72() * 0.45;
  rainPos.set([x, y, z, x - 0.28, y - len, z + 0.08], i * 6);
  rainCol.set([0.48, 0.68, 0.90, 0.85, 0.94, 1.0], i * 6);
}
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
rainGeo.setAttribute('color', new THREE.BufferAttribute(rainCol, 3));
const rainLines = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.60, depthWrite: false }));
rainLines.frustumCulled = false; rainLines.visible = false; scene.add(rainLines);
const snowGeo = new THREE.BufferGeometry(), snowPos = new Float32Array(SNOW_N * 3);
for (let i = 0; i < SNOW_N; i++) snowPos.set([(_fxRandV72() - 0.5) * 90, _fxRandV72() * 24, (_fxRandV72() - 0.5) * 56], i * 3);
snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const snowPts = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, map: softTex, transparent: true, opacity: 0.88, alphaTest: 0.025, depthWrite: false, size: 0.24, sizeAttenuation: true }));
snowPts.frustumCulled = false; snowPts.visible = false; scene.add(snowPts);

let _confSettledV65 = 0;
let _weatherCamX = null, _weatherCamZ = null, _fogPhaseV65 = 0;
function updateParticles(dt) {
  if (dt <= 0 || isWorldFrozenV73()) return;
  if (confetti.visible) {
    let anyAirborne = false;
    for (let i = 0; i < CONF; i++) {
      const k = i * 3;
      if (confPos[k + 1] > 0.105) {
        confPos[k] += confVel[k] * dt * 6;
        confPos[k + 1] += confVel[k + 1] * dt * 6;
        confPos[k + 2] += confVel[k + 2] * dt * 6;
        if (confPos[k + 1] <= 0.1) confPos[k + 1] = 0.1;
        else anyAirborne = true;
      }
    }
    if (anyAirborne) {
      _confSettledV65 = 0;
      confGeo.attributes.position.needsUpdate = true;
    } else {
      _confSettledV65 += dt;
      if (_confSettledV65 > 140) { confetti.visible = false; _confSettledV65 = 0; }
    }
  } else {
    _confSettledV65 = 0;
  }
  if (fwActiveCountV45 > 0) {
    for (let i = 0; i < FWN; i++) {
      if (fwLife[i] <= 0) continue;
      fwLife[i] -= dt; fwVel[i * 3 + 1] -= 0.0026 * dt;
      fwPos[i * 3] += fwVel[i * 3] * dt * 4; fwPos[i * 3 + 1] += fwVel[i * 3 + 1] * dt * 4; fwPos[i * 3 + 2] += fwVel[i * 3 + 2] * dt * 4;
      if (fwLife[i] <= 0) { fwPos[i * 3 + 1] = -100; fwActiveCountV45 = Math.max(0, fwActiveCountV45 - 1); }
    }
    fwGeo.attributes.position.needsUpdate = true;
  }
  const cx = camera.position.x, cz = camera.position.z;
  if (_weatherCamX === null) { _weatherCamX = cx; _weatherCamZ = cz; }
  const dx = clamp(cx - _weatherCamX, -8, 8), dz = clamp(cz - _weatherCamZ, -8, 8);
  _weatherCamX = cx; _weatherCamZ = cz;
  const intensity = clamp((Number(settings.weatherIntensity) || 0) / 100, 0, 1.5);
  const weatherActive = effParts() > 0 && intensity > 0;
  if (settings.powerSave) {
    rainGeo.setDrawRange(0, Math.floor(RAIN_N * 2 * 0.35 * intensity));
    snowGeo.setDrawRange(0, Math.floor(SNOW_N * 0.30 * intensity));
  }
  if (rainLines.visible && weatherActive) {
    const blendRain = _envBlendV77.cur ? clamp(_envBlendV77.cur.rainMix, 0, 1) : 1;
    rainLines.material.opacity = clamp((0.38 + 0.30 * intensity) * blendRain, 0.06, 0.78);
    const rainCountV45 = Math.min(RAIN_N, Math.ceil((rainGeo.drawRange.count || RAIN_N * 2) / 2));
    const focusRx = cx * 0.45 + (typeof wx === 'function' ? wx(ball.x) : 0) * 0.55;
    const focusRz = cz * 0.45 + (typeof wz === 'function' ? wz(ball.y) : 0) * 0.55;
    const wTiltX = clamp(-(matchWindV56.x || 0) * 0.095 - 0.20, -0.58, 0.58);
    const wTiltZ = clamp((matchWindV56.y || 0) * 0.078 + 0.05, -0.45, 0.45);
    const dY = 1.42 * dt;
    for (let i = 0; i < rainCountV45; i++) {
      const q = i * 6;
      const windX = (0.24 + 0.16 * Math.sin(clock * 0.025 + i * 0.13) + (matchWindV56.x || 0) * 0.052) * dt;
      const windZ = ((matchWindV56.y || 0) * 0.045 + 0.03) * dt;
      rainPos[q] += dx - windX; rainPos[q + 3] += dx - windX;
      rainPos[q + 2] += dz + windZ; rainPos[q + 5] += dz + windZ;
      rainPos[q + 1] -= dY; rainPos[q + 4] -= dY;
      if (rainPos[q + 1] < 0.05 || Math.abs(rainPos[q] - focusRx) > 40 || Math.abs(rainPos[q + 2] - focusRz) > 28) {
        if (rainPos[q + 1] < 0.05 && (i & 7) === 0 && !settings.powerSave && atmoFxV68) {
          const rBx = hx * (fieldVisualScale || 1), rBz = hz * (fieldVisualScale || 1);
          if (Math.abs(rainPos[q]) <= rBx && Math.abs(rainPos[q + 2]) <= rBz) {
            atmoFxV68.spawnRipple(rainPos[q], rainPos[q + 2], 0.62);
          }
        }
        const nearBox = i < RAIN_N * 0.62;
        const x = focusRx + (_fxRandV72() - 0.5) * (nearBox ? 32 : 68);
        const y = (nearBox ? 13 : 19) + _fxRandV72() * 6;
        const z = focusRz + (_fxRandV72() - 0.5) * (nearBox ? 22 : 44);
        const len = (nearBox ? 1.55 : 1.95) + ((i & 3) * 0.12);
        rainPos[q] = x; rainPos[q + 1] = y; rainPos[q + 2] = z;
        rainPos[q + 3] = x + wTiltX; rainPos[q + 4] = y - len; rainPos[q + 5] = z + wTiltZ;
      }
    }
    rainGeo.attributes.position.needsUpdate = true;
    if (curEnv.weather === 'rain' && intensity > 0.72 && !settings.powerSave && effParts() >= 2 && (state === 'play' || state === 'menu')) {
      _stormLightNextV79 -= dt;
      if (_stormLightNextV79 <= 0) {
        lightPulse = Math.max(lightPulse, 0.42 + _fxRandV72() * 0.24);
        _stormLightNextV79 = 720 + _fxRandV72() * 680;
      }
    }
  }
  if (snowPts.visible && weatherActive) {
    snowPts.material.opacity = clamp(0.38 + 0.35 * intensity, 0.25, 0.92);
    snowPts.material.size = settings.powerSave ? 0.13 : 0.22;
    const snowCountV45 = Math.min(SNOW_N, snowGeo.drawRange.count || SNOW_N);
    for (let i = 0; i < snowCountV45; i++) {
      const q = i * 3;
      snowPos[q] += dx + (0.11 * Math.sin(clock * 0.025 + i * 0.73) + 0.12) * dt;
      snowPos[q + 2] += dz + 0.04 * Math.cos(clock * 0.016 + i * 0.31) * dt;
      snowPos[q + 1] -= (0.12 + 0.09 * Math.sin(i * 0.17) ** 2) * dt;
      if (snowPos[q + 1] < 0.02 || Math.abs(snowPos[q] - cx) > 52 || Math.abs(snowPos[q + 2] - cz) > 34) {
        snowPos[q] = cx + (_fxRandV72() - 0.5) * 78;
        snowPos[q + 1] = 21 + _fxRandV72() * 7;
        snowPos[q + 2] = cz + (_fxRandV72() - 0.5) * 48;
      }
    }
    snowGeo.attributes.position.needsUpdate = true;
  }
  if (scene.fog && curEnv.weather === 'fog' && !settings.powerSave) {
    _fogPhaseV65 += dt;
    const baseNear = curFogMetaV64.near || 12;
    const baseFar = (curFogMetaV64.baseFar || 170) * (curFogMetaV64.farMul || 0.4) * ((settings.viewDist || 100) / 100);
    const mod = 0.045 * Math.sin(_fogPhaseV65 * 0.006);
    scene.fog.near = Math.max(4, baseNear * (1 + mod));
    scene.fog.far = Math.max(24, baseFar * (1 + mod) + Math.sin(_fogPhaseV65 * 0.003) * 2);
  }
}

function resizeGL() {
  _opaqueMenuRendered = false;
  if (!resizeGL.q) { resizeGL.q = 1; applyGfxQuality(); }
  applyRes(); camera.aspect = window.innerWidth / window.innerHeight; camera.fov = settings.cameraFov || 50; camera.updateProjectionMatrix();
  camF = Math.max(1, 1.85 / camera.aspect);
  if (resizeGL._sceneReady && typeof renderer !== 'undefined' && typeof scene !== 'undefined') {
    try { renderer.render(scene, camera); } catch (_) {}
  }
}

// ================== Состояние матча ==================
let introFull = false, introT = 0, introEv = {}, outroT = 0, outroWinner = -1, outroGreet = false, outroCheer = false;
const sideKit = [0xffffff, 0xffffff];
let score = [0, 0], timeLeft = 90, readyT = 0, flashT = 0, goalT = 0, goalFx = 0, lastScorer = 0, celeb = null;
let clock = 0, ballStuck = 0, lastTouch = null, matchFrames = 0, pickupT = 300, lastCount = 0, lastMinute = false;
let matchCfg = { tA: TEAMS[0], tB: TEAMS[1], size: 5, versus: false, ko: false };
const sideTeam = [TEAMS[0], TEAMS[1]];
const ball = { x: W / 2, y: H / 2, vx: 0, vy: 0, h: 0, holder: null, carrier: null, fire: 0, onTarget: 0, shotSide: -1, curve: 0, crossT: 0, crossTeam: -1, _shotDistV72: 0 };
const cows = [], players = [], pickups = [];
const tinfo = [{ chaser: null, support: null, human: null }, { chaser: null, support: null, human: null }];
let stats = newStats();
function newStats() { return { shots: [0, 0], on: [0, 0], saves: [0, 0], pass: [0, 0], cross: [0, 0], poss: [0, 0], pick: [0, 0], passStreak: [0, 0], bestStreak: [0, 0], xg: [0, 0], steals: [0, 0], longGoals: [0, 0] }; }
let penCamFn = null;
const _traitOfV72 = c => (window.CowballModules && window.CowballModules.traits && typeof window.CowballModules.traits.traitForCow === 'function') ? window.CowballModules.traits.traitForCow(c) : null;
const _effDiffV72 = () => (matchCfg && matchCfg.diffOverride !== undefined && matchCfg.diffOverride !== null) ? Number(matchCfg.diffOverride) : settings.diff;
const _mutTurboOnV72 = () => !!(settings.mutTurbo || (matchCfg && matchCfg.mutTurbo));

const FORM = {
  2: [['gk', 0.03, 0], ['fw', 0.64, 0]],
  3: [['gk', 0.03, 0], ['df', 0.34, -0.45], ['fw', 0.64, 0.45]],
  5: [['gk', 0.03, 0], ['df', 0.28, -0.55], ['df', 0.28, 0.55], ['fw', 0.62, -0.5], ['fw', 0.62, 0.5]],
  11: [['gk', 0.025, 0], ['df', 0.16, -0.58], ['df', 0.16, -0.2], ['df', 0.16, 0.2], ['df', 0.16, 0.58], ['mf', 0.37, -0.56], ['mf', 0.39, -0.18], ['mf', 0.39, 0.22], ['mf', 0.37, 0.56], ['fw', 0.64, -0.32], ['fw', 0.66, 0.32]]
};
const sPan = x => clamp((x - W / 2) / (W / 2) * 0.8, -0.8, 0.8);
const dBall = c => Math.hypot(ball.x - c.x, ball.y - c.y);
const canPassFrom = c => !!c && (ball.carrier === c || ball.holder === c || (!ball.holder && dBall(c) <= CR + BR + 40));
function resetFrameClockV73() {
  if (typeof _fixedLoopV72 !== 'undefined' && _fixedLoopV72) _fixedLoopV72.reset();
  if (typeof performance !== 'undefined') {
    const t = performance.now();
    if (typeof last !== 'undefined') last = t;
    if (typeof prevNow !== 'undefined') prevNow = t;
    if (typeof lastRender !== 'undefined') lastRender = t;
  }
}
function isWorldFrozenV73() {
  return state === 'paused' ||
    (typeof photoModeState !== 'undefined' && photoModeState && photoModeState.active) ||
    (state === 'replay' && (typeof replayPausedV29 !== 'undefined' && replayPausedV29)) ||
    (typeof featureModalState !== 'undefined' && featureModalState && featureModalState.kind === 'replayCamera' && state === 'replay');
}
function setState(s) {
  const wasMenu = state === 'menu'; const prevV51 = state; state = s;
  resetFrameClockV73();
  if (s !== 'play' && typeof updateShotMeterV63 === 'function') updateShotMeterV63(0, false);
  document.body.dataset.rawState = s;
  document.body.dataset.state = s === 'menu' ? 'title' : s === 'paused' ? 'paused' : s === 'end' ? 'gameover' : 'playing';
  try { const h = window.CowballV2Hook; if (h && h.onState) h.onState(prevV51, s); } catch (_) {}
  try { window.CowballModules?.net?.onSetState?.(s); } catch (_) {}
  applyUIState();
  if ((s === 'menu') !== wasMenu) { applyRes(); if (wasMenu) fpsAvg = settings.fpsCap || 60; }
}

// ================== Подготовка матча ==================
function buildMatch(cfg) {
  matchCfg = cfg; sideTeam[0] = cfg.tA; sideTeam[1] = cfg.tB;
  cows.forEach(disposeCow); cows.length = 0; players.length = 0;
  const teamA = kitVariant(sideTeam[0], cfg.kitA | 0), kitB = kitFor(sideTeam[1], teamA); sideKit[0] = teamA.c1; sideKit[1] = kitB.c1;
  if (typeof syncDugoutKitColorsV28 === 'function') syncDugoutKitColorsV28();
  for (let t = 0; t < 2; t++) {
    formFor(cfg, t).forEach(f => {
      const team = sideTeam[t], rig = makeCow(t === 1 ? kitB : teamA, f[0], (t === 0 || cfg.versus) ? settings.hat : 0);
      cows.push(Object.assign(rig, { team: t, tdef: team, role: f[0], home: [f[1], f[2]], ctrl: null, x: 0, y: 0, vx: 0, vy: 0, ang: 0,
        cd: 0, wait: 0, freeze: 0, speedBoost: 0, milk: 0, milkT: 0, hold: 0, diveT: 0, diveDir: 0 }));
    });
  }
assignNames();
if (cfg.utManaged && window.CowballModules && window.CowballModules.ut && typeof window.CowballModules.ut.applyLineupToMatch === 'function') {
  window.CowballModules.ut.applyLineupToMatch(cows, cfg);
}
if (cfg && cfg.startRedTeam0 > 0) {
  let leftRed = Number(cfg.startRedTeam0) || 0;
  for (let i = cows.length - 1; i >= 0 && leftRed > 0; i--) {
    const cc = cows[i];
    if (cc.team === 0 && cc.role !== 'gk') {
      cc.dismissed = true; cc.cbCard = 'red'; if (cc.g) cc.g.visible = false;
      leftRed--;
    }
  }
}
const captainSet = new Set();
cows.forEach((c, ci) => { c._idxV72 = ci; if (c.role !== 'gk' && !c.dismissed && !captainSet.has(c.team)) { c.isCaptain = true; captainSet.add(c.team); } });
cows.forEach(attachCowNumber);
const mk = (id, team) => ({ id, team, cow: null, stamina: 1, charge: 0, kPrev: false, pPrev: false, passBuffer: 0, crossPrev: false, crossBuffer: 0, swPrev: false, swCd: 0, pending: null, input: null });
  players.push(mk(1, 0)); if (cfg.versus) players.push(mk(2, 1));
  refreshSpectatorTeams(cfg.tA, cfg.tB); setBallStyle(settings.ballStyle);
  const compMeta = cfg && cfg.comp && comp && COMPS[comp.type] ? COMPS[comp.type] : null;
  setTheme(compMeta ? compMeta.theme : '');
  const compEl = $('sbComp');
  if (compEl) {
    const badgeMap = { ucl: 'ЛЧ', cup: 'КУБОК', world: 'ЧМ', custom: 'ТУРНИР' };
    const badgeText = compMeta ? (badgeMap[comp.type] || 'ЛИГА') : '';
    compEl.classList.toggle('hide', !badgeText);
    const sp = compEl.querySelector('span');
    if (sp) sp.textContent = badgeText;
  }
  $('sb').style.setProperty('--c0', hex(teamA.c1)); $('sb').style.setProperty('--c1', hex(kitB.c1));
  $('nA').textContent = cfg.tA.nation ? `${cfg.tA.flag} ${cfg.tA.code}` : cfg.tA.code;
  $('nB').textContent = cfg.tB.nation ? `${cfg.tB.flag} ${cfg.tB.code}` : cfg.tB.code;
  resetPositions();
}
const FORMS11 = { '4-3-3': [['df', 4, .16], ['mf', 3, .38], ['fw', 3, .64]], '4-4-2': [['df', 4, .16], ['mf', 4, .38], ['fw', 2, .65]], '3-5-2': [['df', 3, .16], ['mf', 5, .38], ['fw', 2, .65]],
  '4-2-3-1': [['df', 4, .16], ['mf', 2, .30], ['mf', 3, .46], ['fw', 1, .66]], '5-3-2': [['df', 5, .15], ['mf', 3, .38], ['fw', 2, .65]], '4-5-1': [['df', 4, .16], ['mf', 5, .40], ['fw', 1, .66]] };
const FORMS5 = { '2-2': [['df', 2, .28], ['fw', 2, .62]], '3-1': [['df', 3, .26], ['fw', 1, .62]], '1-3': [['df', 1, .26], ['fw', 3, .62]], '1-2-1': [['df', 1, .22], ['mf', 2, .42], ['fw', 1, .64]] };
const ySp = n => n === 1 ? [0] : n === 2 ? [-.34, .34] : n === 3 ? [-.5, 0, .5] : n === 4 ? [-.6, -.2, .2, .6] : [-.66, -.33, 0, .33, .66];
const makeForm = (lines, gkx) => [['gk', gkx, 0]].concat(...lines.map(l => ySp(l[1]).map(y => [l[0], l[2], y])));
function formFor(cfg, t) {
  if (cfg && cfg.customMode === 'foottennis') return [['mf', 0.24, -0.32], ['fw', 0.40, 0.32]];
  if (cfg && cfg.customMode === 'gkSurvival') return t === 0 ? [['gk', 0.03, 0]] : [['fw', 0.42, -0.45], ['fw', 0.46, 0], ['fw', 0.42, 0.45]];
  const key = t === 0 ? cfg.form : cfg.formB;
  if (cfg.size === 11 && FORMS11[key]) return makeForm(FORMS11[key], .025);
  if (cfg.size === 5 && FORMS5[key]) return makeForm(FORMS5[key], .03);
  return FORM[cfg.size];
}
const pickAIForm = cfg => { const k = Object.keys(cfg.size === 11 ? FORMS11 : cfg.size === 5 ? FORMS5 : {}); return k.length ? k[(_simNext() * k.length) | 0] : ''; };
const pickAIStyle = () => ['att', 'bal', 'bal', 'def'][(_simNext() * 4) | 0];
// Вымышленные игроки: имена изменены, это не реальные люди. Для остальных команд имена генерируются.
const FICT = {
  ESP: { gk: ['Tavo Soleran'], df: ['Ruben Valmora', 'Nilo Serrano', 'Mateo Claros', 'Pablo Riveira', 'Ivo Calderen'], mf: ['Dario Velasco', 'Gael Montoya', 'Bruno Laderas', 'Sergio Mareno', 'Alvaro Cesped'], fw: ['Yasamal', 'Nico Willow', 'Moratto'] },
  ARG: { gk: ['Emilio Martinas'], df: ['Tadeo Bellaro', 'Ramiro Olvera', 'Teo Montal', 'Facundo Zarela', 'Lisandro Pareda'], mf: ['Diel Miral', 'Matien Solvan', 'Enzo Fernal', 'Paredo', 'Almadas'], fw: ['Lautaro Velin', 'Jualen Alvarus', 'Tomas Rojal'] },
  FRA: { gk: ['Marcel Duvane'], df: ['Lucien Morel', 'Bastien Salven', 'Remy Duclat', 'Hugo Varenne', 'Theo Marceau'], mf: ['Adrien Talmont', 'Romain Bellier', 'Noel Carpent', 'Gabin Lenoir', 'Camille Rousset'], fw: ['Milo Dambre', 'Sacha Perrin', 'Jules Navarre'] },
  ENG: { gk: ['Ollie Bramble'], df: ['Alf Wexford', 'Marek Brook', 'Joren Harlow', 'Finley Shawcross', 'Reece Whitby'], mf: ['Declan Weller', 'Benny Ashford', 'Felix Grafton', 'Morgan Tew', 'Sonny Vale'], fw: ['Harlan Westby', 'Rory Fenn', 'Toby Sterling'] },
  BRA: { gk: ['Alo Narejo'], df: ['Marcos Nobre', 'Milton Reis', 'Dano Serrat', 'Aleks Sondara', 'Breno Limas'], mf: ['Caio Meireles', 'Paulo Nunesa', 'Bruno Gama', 'Andre Luz', 'Luca Viana'], fw: ['Vino Pradal', 'Roder Matos', 'Navo Roha'] }
};
const NM_FIRST = ['Alvo', 'Brix', 'Cato', 'Dario', 'Evan', 'Fabri', 'Gael', 'Hugo', 'Ivo', 'Joro', 'Kian', 'Luka', 'Milo', 'Nero', 'Orso', 'Pavo', 'Remo', 'Sasha', 'Tavi', 'Ugo', 'Vito', 'Zeno'];
const NM_SUR = ['Marenko', 'Valdez', 'Korovin', 'Bellini', 'Okafor', 'Lindqvist', 'Duarte', 'Kowal', 'Mirza', 'Tanaka', 'Brandt', 'Rossel', 'Novak', 'Haddad', 'Silvano', 'Petrak', 'Quintero', 'Varga', 'Ferrante', 'Osei'];
const hash32 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const NPOOL = {
 es:[['Alejandro','Carlos','Diego','Javier','Miguel','Sergio','Pablo','Álvaro','Raúl','Iván','Adrián','Marcos','Rubén','Hugo','Mario','Óscar','Andrés','Fernando','Luis','Jorge','Daniel','Nicolás','Gonzalo','Ángel'],['García','Martínez','López','Sánchez','Pérez','Gómez','Fernández','Díaz','Moreno','Muñoz','Álvarez','Romero','Navarro','Torres','Domínguez','Ramos','Gil','Serrano','Blanco','Molina','Castro','Ortega','Rubio','Marín','Vega']],
 en:[['Jack','Harry','Oliver','George','Charlie','Tom','Jamie','Callum','Reece','Declan','Mason','Luke','Ben','Sam','Connor','Ryan','Jordan','Kyle','Liam','Aaron','Dean','Josh','Danny','Marcus'],['Smith','Jones','Taylor','Walker','Wright','Clarke','Hughes','Bennett','Fletcher','Hayes','Palmer','Cooper','Ward','Morgan','Bell','Murray','Grant','Foster','Reid','Barnes','Webb','Holland','Pearce','Dixon','Shaw']],
 de:[['Lukas','Jonas','Felix','Leon','Maximilian','Tim','Niklas','Jan','Florian','Moritz','Kai','Julian','Philipp','Tobias','David','Simon','Fabian','Marvin','Lars','Sebastian','Nico','Timo','Robin','Paul'],['Müller','Schmidt','Schneider','Fischer','Weber','Meyer','Wagner','Becker','Hoffmann','Schulz','Koch','Richter','Klein','Wolf','Neumann','Schwarz','Zimmermann','Braun','Krüger','Hartmann','Lange','Werner','Krause','Lehmann','Köhler']],
 fr:[['Lucas','Hugo','Théo','Louis','Nathan','Maxime','Antoine','Julien','Romain','Kylian','Adrien','Baptiste','Clément','Axel','Enzo','Mathis','Quentin','Rémi','Samuel','Thomas','Yanis','Alexis','Corentin','Damien'],['Martin','Bernard','Dubois','Thomas','Robert','Richard','Petit','Durand','Leroy','Moreau','Simon','Laurent','Lefebvre','Michel','Garcia','David','Bertrand','Roux','Vincent','Fournier','Morel','Girard','Andre','Mercier','Dupont']],
 it:[['Marco','Luca','Andrea','Matteo','Alessandro','Federico','Francesco','Davide','Simone','Lorenzo','Giovanni','Riccardo','Nicolò','Stefano','Gianluca','Fabio','Antonio','Roberto','Daniele','Emanuele','Giorgio','Paolo','Claudio','Mattia'],['Rossi','Russo','Ferrari','Esposito','Bianchi','Romano','Colombo','Ricci','Marino','Greco','Bruno','Gallo','Conti','De Luca','Costa','Giordano','Mancini','Rizzo','Lombardi','Moretti','Barbieri','Fontana','Santoro','Mariani','Rinaldi']],
 pt:[['João','Pedro','Lucas','Gabriel','Rafael','Bruno','Thiago','Diogo','Rodrigo','Matheus','Felipe','Gustavo','André','Caio','Vitor','Leonardo','Renato','Tiago','Henrique','Fábio','Marcelo','Danilo','Igor','Rúben'],['Silva','Santos','Oliveira','Souza','Costa','Pereira','Rodrigues','Almeida','Nascimento','Lima','Araújo','Ribeiro','Carvalho','Gomes','Martins','Barbosa','Moreira','Cardoso','Teixeira','Correia','Moura','Ferreira','Mendes','Nunes','Rocha']],
 nl:[['Daan','Sven','Jesse','Thijs','Bram','Luuk','Joost','Stijn','Ruben','Tim','Lars','Niels','Rick','Wouter','Jeroen','Koen','Mees','Teun','Gijs','Max','Floris','Pim','Dirk','Cas'],['de Jong','van Dijk','Bakker','Janssen','Visser','Smit','Meijer','de Boer','Mulder','de Groot','Bos','Vos','Peters','Hendriks','van Leeuwen','Dekker','Brouwer','de Wit','Dijkstra','Smits','de Graaf','van der Meer','Kok','Jacobs','Verhoeven']],
 sl:[['Marko','Luka','Ivan','Nikola','Stefan','Milan','Filip','Petar','Dario','Jakub','Tomasz','Piotr','Andrij','Oleksandr','Vladimir','Dusan','Matej','Jan','Martin','Marek','Bogdan','Damir','Aleksandar','Zoran'],['Kovač','Horvat','Novak','Jovanović','Petrović','Nowak','Kowalski','Wiśniewski','Shevchenko','Melnyk','Kovalenko','Svoboda','Dvořák','Černý','Marković','Popović','Babić','Pavlović','Tkachenko','Lewandowski','Zieliński','Bondar','Horák','Kolar','Ilić']],
 nd:[['Erik','Lars','Anders','Magnus','Henrik','Jonas','Mikael','Oskar','Sven','Nils','Mads','Emil','Rasmus','Kasper','Viktor','Gunnar','Olav','Jesper','Axel','Mattias','Joakim','Simon','Elias','Tobias'],['Johansson','Andersson','Lindberg','Nilsson','Larsen','Hansen','Pedersen','Olsen','Berg','Eriksen','Sørensen','Jensen','Karlsson','Svensson','Halvorsen','Nielsen','Dahl','Lund','Strand','Holm','Gustafsson','Bakke','Mikkelsen','Aalto','Virtanen']],
 tr:[['Mehmet','Ahmet','Mustafa','Emre','Burak','Cem','Hakan','Kerem','Arda','Yusuf','Ali','Can','Deniz','Eren','Murat','Okan','Selim','Tolga','Volkan','Kaan','Orhan','Baran','Ozan','Serkan'],['Yılmaz','Kaya','Demir','Şahin','Çelik','Yıldız','Yıldırım','Öztürk','Aydın','Özdemir','Arslan','Doğan','Kılıç','Aslan','Çetin','Kara','Koç','Kurt','Özkan','Şimşek','Polat','Erdoğan','Güneş','Aksoy','Taş']],
 ar:[['Mohamed','Ahmed','Youssef','Omar','Karim','Hakim','Said','Walid','Ayman','Nabil','Rachid','Hamza','Amine','Bilal','Tarek','Samir','Yassine','Zakaria','Sofiane','Adel','Khalid','Faisal','Ali','Hassan'],['Benali','Haddad','Mansour','Said','Nasser','Hakimi','Ziyech','Amrabat','Salah','El Sayed','Mahrez','Bennacer','Al-Harbi','Al-Dosari','Karimi','Rezaei','Hosseini','Saidi','Boulahrouz','Abdallah','Tahiri','Khalil','Ibrahim','Farouk','Zaki']],
 af:[['Kwame','Kofi','Chidi','Emeka','Samuel','Thabo','Sipho','Kwesi','Ibrahim','Moussa','Samuel','Victor','Joseph','Daniel','Peter','Musa','Tendai','Lungelo','Kevin','Emmanuel','Isaac','Paul','Abdul','Femi'],['Mensah','Owusu','Boateng','Okafor','Adeyemi','Eze','Nwankwo','Okoye','Dlamini','Nkosi','Khumalo','Mokoena','Otieng','Kamau','Mwangi','Abdi','Ndlovu','Osei','Appiah','Mbeki','Diallo','Traoré','Keita','Sow','Camara']],
 jp:[['Takumi','Haruto','Ren','Sota','Yuki','Daiki','Kenta','Ryo','Shota','Hiroshi','Taro','Kaito','Naoki','Yuto','Riku','Koji','Masato','Shun','Tatsuya','Kazuki','Hayato','Satoshi','Tomoya','Junya'],['Tanaka','Suzuki','Sato','Takahashi','Watanabe','Ito','Yamamoto','Nakamura','Kobayashi','Kato','Yoshida','Yamada','Sasaki','Matsumoto','Inoue','Kimura','Hayashi','Shimizu','Mori','Ikeda','Hashimoto','Abe','Ishikawa','Ogawa','Maeda']],
 kr:[['Min-jae','Hyun-woo','Joon-ho','Seung-ho','Ji-hoon','Dong-hyun','Sung-min','Tae-yang','Woo-jin','Jin-su','Kang-in','Hee-chan','Young-jun','Ki-hyun','Do-yoon','Han-sol','Sang-ho','Yong-min','Jae-sung','Chan-woo','Gi-taek','Ha-neul','In-beom','Seung-woo'],['Kim','Lee','Park','Choi','Jung','Kang','Cho','Yoon','Jang','Lim','Han','Oh','Seo','Shin','Kwon','Hwang','Ahn','Song','Hong','Yoo','Moon','Bae','Baek','Nam','Son']],
 cn:[['Wei','Lei','Jun','Hao','Ming','Chen','Yang','Peng','Bo','Tao','Long','Feng','Jian','Qiang','Kai','Hui','Xin','Yu','Gang','Zhi','Liang','Ping','Dong','Rui'],['Wang','Li','Zhang','Liu','Chen','Yang','Huang','Zhao','Wu','Zhou','Xu','Sun','Ma','Zhu','Hu','Guo','He','Lin','Gao','Luo','Zheng','Liang','Xie','Tang','Han']],
 gr:[['Giorgos','Nikos','Dimitris','Kostas','Panagiotis','Yannis','Christos','Thanasis','Vasilis','Stelios','Alexandros','Manolis','Petros','Sokratis','Lazaros','Anastasios','Fotis','Miltos','Orestis','Pavlos','Stratos','Tasos','Zisis','Leonidas'],['Papadopoulos','Karagounis','Nikolaidis','Georgiou','Dimitriou','Vasiliou','Antoniou','Ioannou','Pappas','Alexiou','Makris','Samaras','Fortounis','Tzavellas','Mitroglou','Katsouranis','Siopis','Karelis','Zografos','Kolovos','Galanopoulos','Bakasetas','Hatzidis','Papastathopoulos','Torosidis']],
 hu:[['Gábor','Balázs','Péter','Zoltán','Attila','László','Tamás','Dániel','Ádám','Márk','Bence','Dominik','Roland','Norbert','Krisztián','Máté','Gergő','Richárd','Szabolcs','Levente','Milán','Dávid','András','Csaba'],['Nagy','Kovács','Tóth','Szabó','Horváth','Varga','Kiss','Molnár','Németh','Farkas','Balogh','Papp','Takács','Juhász','Lakatos','Mészáros','Oláh','Simon','Rácz','Fekete','Szalai','Szilágyi','Sallai','Orbán','Szoboszlai']],
 ro:[['Andrei','Alexandru','Mihai','Florin','Cristian','Marius','Gabriel','Răzvan','Ionuț','Adrian','Vlad','Daniel','Bogdan','Nicolae','Dorin','Ciprian','Valentin','Costin','Radu','Lucian','Sorin','Tudor','Darius','Claudiu'],['Popescu','Ionescu','Popa','Stan','Dumitru','Gheorghe','Constantin','Marin','Stoica','Radu','Matei','Dinu','Georgescu','Munteanu','Moldovan','Stanciu','Man','Dragomir','Ilie','Rusu','Nistor','Tănase','Cojocaru','Hagi','Drăgușin']],
 ru:[['Ivan','Alexei','Dmitri','Sergei','Andrei','Nikita','Maxim','Artem','Pavel','Denis','Igor','Roman','Kirill','Vladimir','Yuri','Anton','Egor','Oleg','Viktor','Mikhail','Timur','Stanislav','Ruslan','Konstantin'],['Ivanov','Petrov','Smirnov','Kuznetsov','Popov','Volkov','Sokolov','Lebedev','Morozov','Orlov','Fedorov','Nikitin','Zaitsev','Pavlov','Semenov','Golubev','Vinogradov','Belov','Medvedev','Kovalev','Titov','Gusev','Sorokin','Kuzmin','Frolov']],
 mix:[['Alex','Daniel','Marco','Luis','Adam','David','Leo','Max','Nico','Sam','Victor','Tom','Ben','Eric','Dylan','Noah','Elias','Ethan','Oscar','Mateo','Felix','Hugo','Jonas','Rafael'],['Moreno','Fischer','Rossi','Novak','Costa','Silva','Berg','Laurent','Santos','Kovac','Meyer','Duarte','Ortiz','Bauer','Marino','Lopez','Weber','Pires','Torres','Hansen','Ricci','Vega','Nunez','Keller','Lang']]
};
const NATPOOL = {ESP:'es',ARG:'es',URU:'es',MEX:'es',COL:'es',CHI:'es',PER:'es',CRC:'es',ECU:'es',PAR:'es',VEN:'es',BOL:'es',PAN:'es',
 POR:'pt',BRA:'pt',ENG:'en',USA:'en',SCO:'en',WAL:'en',IRL:'en',AUS:'en',NZL:'en',CAN:'en',JAM:'en',GER:'de',AUT:'de',SUI:'de',
 FRA:'fr',BEL:'fr',SEN:'fr',CIV:'fr',CMR:'fr',MLI:'fr',COD:'fr',ITA:'it',ALB:'it',NED:'nl',
 UKR:'sl',POL:'sl',CZE:'sl',SRB:'sl',CRO:'sl',SVK:'sl',SVN:'sl',BUL:'sl',BIH:'sl',MNE:'sl',MKD:'sl',KAZ:'ru',GEO:'ru',ARM:'ru',
 SWE:'nd',NOR:'nd',DEN:'nd',ISL:'nd',FIN:'nd',TUR:'tr',AZE:'tr',MAR:'ar',EGY:'ar',ALG:'ar',TUN:'ar',KSA:'ar',QAT:'ar',IRQ:'ar',JOR:'ar',IRN:'ar',
 NGA:'af',GHA:'af',RSA:'af',KEN:'af',JPN:'jp',KOR:'kr',CHN:'cn',THA:'cn',VIE:'cn',GRE:'gr',HUN:'hu',ROU:'ro'};
function poolOf(tm) { if (tm.nation) return NATPOOL[tm.code] || 'mix'; if (tm.league) return ({ premier:'en', laliga:'es', bundesliga:'de', seriea:'it', ligue1:'fr' })[tm.league] || 'mix'; return tm.pool || 'ru'; }
const REAL_XI = {"ESP": "Unai Simón|Dani Carvajal|Robin Le Normand|Aymeric Laporte|Marc Cucurella|Rodri|Pedri|Fabián Ruiz|Lamine Yamal|Álvaro Morata|Nico Williams", "ARG": "Emiliano Martínez|Nahuel Molina|Cristian Romero|Nicolás Otamendi|Nicolás Tagliafico|Rodrigo De Paul|Enzo Fernández|Alexis Mac Allister|Lionel Messi|Lautaro Martínez|Julián Álvarez", "BRA": "Alisson Becker|Danilo|Marquinhos|Gabriel Magalhães|Wendell|Bruno Guimarães|Lucas Paquetá|Casemiro|Vinícius Júnior|Rodrygo|Raphinha", "FRA": "Mike Maignan|Jules Koundé|Dayot Upamecano|William Saliba|Theo Hernández|Aurélien Tchouaméni|N'Golo Kanté|Antoine Griezmann|Kylian Mbappé|Ousmane Dembélé|Marcus Thuram", "ENG": "Jordan Pickford|Kyle Walker|John Stones|Marc Guéhi|Trent Alexander-Arnold|Declan Rice|Jude Bellingham|Phil Foden|Bukayo Saka|Harry Kane|Cole Palmer", "GER": "Manuel Neuer|Joshua Kimmich|Antonio Rüdiger|Jonathan Tah|Maximilian Mittelstädt|İlkay Gündoğan|Robert Andrich|Florian Wirtz|Jamal Musiala|Kai Havertz|Leroy Sané", "POR": "Diogo Costa|João Cancelo|Rúben Dias|Gonçalo Inácio|Nuno Mendes|Bruno Fernandes|Vitinha|Bernardo Silva|Cristiano Ronaldo|Rafael Leão|Gonçalo Ramos", "ITA": "Gianluigi Donnarumma|Giovanni Di Lorenzo|Alessandro Bastoni|Riccardo Calafiori|Federico Dimarco|Nicolò Barella|Jorginho|Sandro Tonali|Federico Chiesa|Mateo Retegui|Gianluca Scamacca", "NED": "Bart Verbruggen|Denzel Dumfries|Virgil van Dijk|Nathan Aké|Micky van de Ven|Frenkie de Jong|Tijjani Reijnders|Xavi Simons|Cody Gakpo|Memphis Depay|Donyell Malen", "BEL": "Thibaut Courtois|Timothy Castagne|Wout Faes|Zeno Debast|Arthur Theate|Kevin De Bruyne|Amadou Onana|Youri Tielemans|Jérémy Doku|Romelu Lukaku|Leandro Trossard", "CRO": "Dominik Livaković|Josip Stanišić|Joško Gvardiol|Josip Šutalo|Borna Sosa|Luka Modrić|Mateo Kovačić|Marcelo Brozović|Andrej Kramarić|Ivan Perišić|Ante Budimir", "URU": "Sergio Rochet|Nahitan Nández|José María Giménez|Ronald Araújo|Mathías Olivera|Federico Valverde|Manuel Ugarte|Rodrigo Bentancur|Darwin Núñez|Facundo Pellistri|Maximiliano Araújo", "COL": "Camilo Vargas|Daniel Muñoz|Davinson Sánchez|Jhon Lucumí|Johan Mojica|Jefferson Lerma|Richard Ríos|James Rodríguez|Luis Díaz|Jhon Córdoba|Luis Sinisterra", "MEX": "Guillermo Ochoa|Jorge Sánchez|César Montes|Johan Vásquez|Jesús Gallardo|Edson Álvarez|Luis Chávez|Orbelín Pineda|Hirving Lozano|Santiago Giménez|Raúl Jiménez", "USA": "Matt Turner|Sergiño Dest|Chris Richards|Tim Ream|Antonee Robinson|Tyler Adams|Weston McKennie|Giovanni Reyna|Christian Pulisic|Ricardo Pepi|Timothy Weah", "JPN": "Zion Suzuki|Takehiro Tomiyasu|Ko Itakura|Hiroki Itō|Yukinari Sugawara|Wataru Endō|Hidemasa Morita|Takefusa Kubo|Kaoru Mitoma|Ayase Ueda|Daichi Kamada", "KOR": "Jo Hyeon-woo|Seol Young-woo|Kim Min-jae|Kim Young-gwon|Lee Ki-je|Hwang In-beom|Lee Jae-sung|Lee Kang-in|Son Heung-min|Hwang Hee-chan|Cho Gue-sung", "MAR": "Yassine Bounou|Achraf Hakimi|Nayef Aguerd|Romain Saïss|Noussair Mazraoui|Sofyan Amrabat|Azzedine Ounahi|Selim Amallah|Hakim Ziyech|Youssef En-Nesyri|Brahim Díaz", "SEN": "Édouard Mendy|Krépin Diatta|Kalidou Koulibaly|Abdou Diallo|Ismail Jakobs|Idrissa Gueye|Nampalys Mendy|Pape Matar Sarr|Sadio Mané|Nicolas Jackson|Ismaïla Sarr", "NGA": "Stanley Nwabali|Ola Aina|William Troost-Ekong|Calvin Bassey|Zaidu Sanusi|Wilfred Ndidi|Alex Iwobi|Frank Onyeka|Victor Osimhen|Ademola Lookman|Samuel Chukwueze", "EGY": "Mohamed El Shenawy|Mohamed Hany|Ahmed Hegazi|Mohamed Abdelmonem|Ramy Rabia|Mohamed Elneny|Hamdi Fathi|Trézéguet|Mohamed Salah|Omar Marmoush|Mostafa Mohamed", "TUR": "Uğurcan Çakır|Zeki Çelik|Merih Demiral|Abdülkerim Bardakcı|Ferdi Kadıoğlu|Hakan Çalhanoğlu|Orkun Kökçü|Arda Güler|Kenan Yıldız|Barış Alper Yılmaz|Kerem Aktürkoğlu", "POL": "Wojciech Szczęsny|Jakub Kiwior|Jan Bednarek|Przemysław Wiśniewski|Matty Cash|Piotr Zieliński|Sebastian Szymański|Jakub Moder|Robert Lewandowski|Arkadiusz Milik|Krzysztof Piątek", "UKR": "Anatolii Trubin|Oleksandr Zinchenko|Illia Zabarnyi|Mykola Matviienko|Vitaliy Mykolenko|Taras Stepanenko|Mykola Shaparenko|Georgiy Sudakov|Mykhailo Mudryk|Artem Dovbyk|Viktor Tsyhankov", "SUI": "Yann Sommer|Silvan Widmer|Manuel Akanji|Fabian Schär|Ricardo Rodríguez|Granit Xhaka|Remo Freuler|Denis Zakaria|Breel Embolo|Xherdan Shaqiri|Ruben Vargas", "DEN": "Kasper Schmeichel|Joachim Andersen|Andreas Christensen|Victor Nelsson|Joakim Mæhle|Pierre-Emile Højbjerg|Christian Eriksen|Thomas Delaney|Rasmus Højlund|Jonas Wind|Mikkel Damsgaard", "SWE": "Robin Olsen|Emil Holm|Victor Lindelöf|Isak Hien|Ludwig Augustinsson|Dejan Kulusevski|Jesper Karlström|Albin Ekdal|Alexander Isak|Viktor Gyökeres|Anthony Elanga", "NOR": "Ørjan Nyland|Julian Ryerson|Kristoffer Ajer|Leo Østigård|Fredrik Bjørkan|Martin Ødegaard|Sander Berge|Patrick Berg|Erling Haaland|Alexander Sørloth|Oscar Bobb", "AUT": "Patrick Pentz|Stefan Posch|David Alaba|Kevin Danso|Phillipp Mwene|Marcel Sabitzer|Konrad Laimer|Nicolas Seiwald|Christoph Baumgartner|Marko Arnautović|Michael Gregoritsch", "SRB": "Predrag Rajković|Strahinja Pavlović|Nikola Milenković|Miloš Veljković|Filip Mladenović|Sergej Milinković-Savić|Nemanja Gudelj|Dušan Tadić|Aleksandar Mitrović|Dušan Vlahović|Filip Kostić", "SCO": "Angus Gunn|Anthony Ralston|Grant Hanley|Scott McKenna|Andy Robertson|John McGinn|Callum McGregor|Billy Gilmour|Scott McTominay|Che Adams|Lyndon Dykes", "CAN": "Maxime Crépeau|Alistair Johnston|Kamal Miller|Moïse Bombito|Alphonso Davies|Stephen Eustáquio|Jonathan Osorio|Ismaël Koné|Jonathan David|Cyle Larin|Tajon Buchanan", "AUS": "Mathew Ryan|Nathaniel Atkinson|Harry Souttar|Kye Rowles|Aziz Behich|Jackson Irvine|Ajdin Hrustic|Riley McGree|Mitchell Duke|Craig Goodwin|Martin Boyle", "ECU": "Hernán Galíndez|Ángelo Preciado|Piero Hincapié|Willian Pacho|Pervis Estupiñán|Moisés Caicedo|Alan Franco|Gonzalo Plata|Enner Valencia|Kendry Páez|Kevin Rodríguez", "CHI": "Brayan Cortés|Mauricio Isla|Guillermo Maripán|Gary Medel|Gabriel Suazo|Erick Pulgar|Charles Aránguiz|Marcelino Núñez|Alexis Sánchez|Ben Brereton|Darío Osorio", "GHA": "Lawrence Ati-Zigi|Tariq Lamptey|Alexander Djiku|Mohammed Salisu|Gideon Mensah|Thomas Partey|Mohammed Kudus|Salis Abdul Samed|Jordan Ayew|Iñaki Williams|Antoine Semenyo", "CMR": "André Onana|Nouhou Tolo|Jean-Charles Castelletto|Christopher Wooh|Collins Fai|André-Frank Zambo Anguissa|Martin Hongla|Samuel Gouet|Vincent Aboubakar|Eric Maxim Choupo-Moting|Bryan Mbeumo", "ALG": "Anthony Mandrea|Youcef Atal|Aïssa Mandi|Ramy Bensebaini|Rayan Aït-Nouri|Ismaël Bennacer|Nabil Bentaleb|Houssem Aouar|Riyad Mahrez|Baghdad Bounedjah|Mohamed Amoura", "CIV": "Yahia Fofana|Serge Aurier|Odilon Kossounou|Evan Ndicka|Ghislain Konan|Franck Kessié|Seko Fofana|Ibrahim Sangaré|Sébastien Haller|Simon Adingra|Nicolas Pépé", "KSA": "Mohammed Al-Owais|Saud Abdulhamid|Ali Al-Bulaihi|Hassan Tambakti|Yasser Al-Shahrani|Salman Al-Faraj|Mohamed Kanno|Salem Al-Dawsari|Firas Al-Buraikan|Saleh Al-Shehri|Abdulrahman Ghareeb", "IRN": "Alireza Beiranvand|Sadegh Moharrami|Hossein Kanaanizadegan|Shojae Khalilzadeh|Ehsan Hajsafi|Saeid Ezatolahi|Ali Gholizadeh|Saman Ghoddos|Mehdi Taremi|Sardar Azmoun|Alireza Jahanbakhsh", "GRE": "Odysseas Vlachodimos|Giorgos Tzavellas|Konstantinos Mavropanos|Panagiotis Retsos|Dimitris Giannoulis|Andreas Bouchalakis|Petros Mantalos|Anastasios Bakasetas|Fotis Ioannidis|Vangelis Pavlidis|Dimitris Pelkas", "CZE": "Matěj Kovář|Vladimír Coufal|Ladislav Krejčí|Robin Hranáč|David Jurásek|Tomáš Souček|Lukáš Provod|Antonín Barák|Patrik Schick|Adam Hložek|Tomáš Chorý", "HUN": "Péter Gulácsi|Ádám Lang|Willi Orbán|Attila Szalai|Loïc Nego|Dominik Szoboszlai|Ádám Nagy|András Schäfer|Roland Sallai|Barnabás Varga|Kevin Csoboth", "ROU": "Florin Niță|Andrei Rațiu|Radu Drăgușin|Ionuț Nedelcearu|Nicușor Bancu|Răzvan Marin|Nicolae Stanciu|Ianis Hagi|Denis Drăguș|George Pușcaș|Dennis Man", "WAL": "Danny Ward|Neco Williams|Joe Rodon|Ben Davies|Connor Roberts|Ethan Ampadu|Aaron Ramsey|Harry Wilson|Brennan Johnson|Daniel James|Kieffer Moore", "IRL": "Gavin Bazunu|Seamus Coleman|Nathan Collins|Dara O'Shea|Matt Doherty|Josh Cullen|Jayson Molumby|Will Smallbone|Evan Ferguson|Troy Parrott|Adam Idah", "pl_ars": "David Raya|Ben White|William Saliba|Gabriel Magalhães|Riccardo Calafiori|Martin Ødegaard|Declan Rice|Mikel Merino|Bukayo Saka|Viktor Gyökeres|Gabriel Martinelli", "pl_liv": "Alisson Becker|Conor Bradley|Virgil van Dijk|Ibrahima Konaté|Andrew Robertson|Alexis Mac Allister|Ryan Gravenberch|Dominik Szoboszlai|Mohamed Salah|Cody Gakpo|Florian Wirtz", "pl_mci": "Gianluigi Donnarumma|Rúben Dias|Joško Gvardiol|John Stones|Nathan Aké|Rodri|Bernardo Silva|Phil Foden|Erling Haaland|Jérémy Doku|Savinho", "pl_mun": "Altay Bayındır|Diogo Dalot|Lisandro Martínez|Matthijs de Ligt|Luke Shaw|Casemiro|Bruno Fernandes|Kobbie Mainoo|Bryan Mbeumo|Matheus Cunha|Benjamin Šeško", "fx_0": "Robert Sánchez|Reece James|Levi Colwill|Wesley Fofana|Marc Cucurella|Moisés Caicedo|Enzo Fernández|Cole Palmer|Pedro Neto|João Pedro|Nicolas Jackson", "fx_5": "Guglielmo Vicario|Pedro Porro|Cristian Romero|Micky van de Ven|Destiny Udogie|Rodrigo Bentancur|James Maddison|Pape Matar Sarr|Mohammed Kudus|Dominic Solanke|Brennan Johnson", "fx_10": "Nick Pope|Kieran Trippier|Sven Botman|Fabian Schär|Dan Burn|Bruno Guimarães|Sandro Tonali|Joelinton|Anthony Gordon|Nick Woltemade|Harvey Barnes", "fx_15": "Emiliano Martínez|Matty Cash|Ezri Konsa|Pau Torres|Lucas Digne|Youri Tielemans|Boubacar Kamara|John McGinn|Morgan Rogers|Ollie Watkins|Leon Bailey", "ll_rma": "Thibaut Courtois|Trent Alexander-Arnold|Antonio Rüdiger|Éder Militão|Ferland Mendy|Aurélien Tchouaméni|Federico Valverde|Jude Bellingham|Vinícius Júnior|Kylian Mbappé|Rodrygo", "ll_bar": "Wojciech Szczęsny|Jules Koundé|Pau Cubarsí|Ronald Araújo|Alejandro Balde|Pedri|Frenkie de Jong|Gavi|Lamine Yamal|Robert Lewandowski|Raphinha", "ll_atm": "Jan Oblak|Nahuel Molina|José María Giménez|Robin Le Normand|Marcos Llorente|Koke|Rodrigo De Paul|Pablo Barrios|Antoine Griezmann|Julián Álvarez|Alexander Sørloth", "ll_sev": "Ørjan Nyland|Juanlu Sánchez|Loïc Badé|Kike Salas|Adrià Pedrosa|Nemanja Gudelj|Lucien Agoumé|Djibril Sow|Isaac Romero|Alexis Sánchez|Dodi Lukébakio", "fx_6": "Álex Remiro|Aritz Elustondo|Igor Zubeldia|Jon Aramburu|Aihen Muñoz|Brais Méndez|Luka Sučić|Takefusa Kubo|Mikel Oyarzabal|Sheraldo Becker|Ander Barrenetxea", "fx_11": "Luiz Júnior|Logan Costa|Rafa Marín|Alfonso Pedraza|Juan Foyth|Dani Parejo|Santi Comesaña|Alberto Moleiro|Ayoze Pérez|Georges Mikautadze|Nicolas Pépé", "fx_16": "Álvaro Valles|Héctor Bellerín|Marc Bartra|Natan|Junior Firpo|Isco|Giovani Lo Celso|Pablo Fornals|Antony|Abde Ezzalzouli|Cucho Hernández", "fx_21": "Unai Simón|Óscar de Marcos|Dani Vivian|Aymeric Laporte|Yuri Berchiche|Mikel Vesga|Beñat Prados|Iñaki Williams|Nico Williams|Gorka Guruzeta|Oihan Sancet", "bl_bay": "Manuel Neuer|Josip Stanišić|Dayot Upamecano|Jonathan Tah|Alphonso Davies|Joshua Kimmich|Leon Goretzka|Michael Olise|Harry Kane|Luis Díaz|Serge Gnabry", "bl_bvb": "Gregor Kobel|Julian Ryerson|Waldemar Anton|Nico Schlotterbeck|Daniel Svensson|Emre Can|Felix Nmecha|Julian Brandt|Karim Adeyemi|Serhou Guirassy|Maximilian Beier", "bl_lev": "Mark Flekken|Jeanuël Belocian|Jarell Quansah|Piero Hincapié|Alejandro Grimaldo|Granit Xhaka|Exequiel Palacios|Aleix García|Patrik Schick|Nathan Tella|Malik Tillman", "fx_2": "Kevin Trapp|Rasmus Kristensen|Robin Koch|Arthur Theate|Nathaniel Brown|Ellyes Skhiri|Hugo Larsson|Mario Götze|Jonathan Burkardt|Ansgar Knauff|Can Uzun", "fx_17": "Alexander Nübel|Josha Vagnoman|Jeff Chabot|Finn Jeltsch|Maximilian Mittelstädt|Angelo Stiller|Atakan Karazor|Chris Führich|Ermedin Demirović|Deniz Undav|Jamie Leweling", "sa_int": "Yann Sommer|Denzel Dumfries|Alessandro Bastoni|Francesco Acerbi|Federico Dimarco|Nicolò Barella|Hakan Çalhanoğlu|Henrikh Mkhitaryan|Lautaro Martínez|Marcus Thuram|Piotr Zieliński", "sa_mil": "Mike Maignan|Davide Calabria|Fikayo Tomori|Matteo Gabbia|Pervis Estupiñán|Luka Modrić|Adrien Rabiot|Youssouf Fofana|Christian Pulisic|Rafael Leão|Santiago Giménez", "sa_juv": "Michele Di Gregorio|Pierre Kalulu|Gleison Bremer|Federico Gatti|Andrea Cambiaso|Manuel Locatelli|Khéphren Thuram|Teun Koopmeiners|Kenan Yıldız|Dušan Vlahović|Jonathan David", "sa_nap": "Alex Meret|Giovanni Di Lorenzo|Alessandro Buongiorno|Amir Rrahmani|Mathías Olivera|Stanislav Lobotka|Scott McTominay|Kevin De Bruyne|Romelu Lukaku|Rasmus Højlund|David Neres", "fx_3": "Mile Svilar|Zeki Çelik|Gianluca Mancini|Evan Ndicka|Angeliño|Bryan Cristante|Lorenzo Pellegrini|Paulo Dybala|Artem Dovbyk|Matías Soulé|Stephan El Shaarawy", "fx_8": "Ivan Provedel|Nuno Tavares|Alessio Romagnoli|Mario Gila|Adam Marušić|Matías Vecino|Nicolò Rovella|Mattia Zaccagni|Boulaye Dia|Pedro|Gustav Isaksen", "fx_13": "Marco Carnesecchi|Berat Djimsiti|Isak Hien|Sead Kolašinac|Raoul Bellanova|Marten de Roon|Éderson|Charles De Ketelaere|Ademola Lookman|Gianluca Scamacca|Mario Pašalić", "l1_psg": "Lucas Chevalier|Achraf Hakimi|Marquinhos|Willian Pacho|Nuno Mendes|Vitinha|João Neves|Fabián Ruiz|Ousmane Dembélé|Bradley Barcola|Désiré Doué", "l1_om": "Gerónimo Rulli|Jonathan Clauss|Leonardo Balerdi|CJ Egan-Riley|Quentin Merlin|Pierre-Emile Højbjerg|Geoffrey Kondogbia|Matteo Guendouzi|Mason Greenwood|Amine Gouiri|Pierre-Emerick Aubameyang", "l1_mon": "Philipp Köhn|Vanderson|Thilo Kehrer|Mohammed Salisu|Caio Henrique|Denis Zakaria|Lamine Camara|Maghnes Akliouche|Folarin Balogun|Takumi Minamino|Eliesse Ben Seghir", "l1_lil": "Berke Özer|Thomas Meunier|Aïssa Mandi|Nathan Ngoy|Ismaily|Benjamin André|Ayyoub Bouaddi|Hákon Haraldsson|Olivier Giroud|Matías Fernández-Pardo|Félix Correia", "fx_4": "Lucas Perri|Ainsley Maitland-Niles|Moussa Niakhaté|Clinton Mata|Nicolás Tagliafico|Corentin Tolisso|Tanner Tessmann|Rayan Cherki|Alexandre Lacazette|Ernest Nuamah|Malick Fofana", "fiction_tier_8": "Remko Pasveer|Devyne Rensch|Josip Šutalo|Jorrel Hato|Owen Wijndal|Jordan Henderson|Kenneth Taylor|Davy Klaassen|Brian Brobbey|Mika Godts|Steven Berghuis", "fiction_tier_9": "Anatolii Trubin|Alexander Bah|Nicolás Otamendi|António Silva|Samuel Dahl|Florentino Luís|Orkun Kökçü|Fredrik Aursnes|Ángel Di María|Vangelis Pavlidis|Kerem Aktürkoğlu", "fiction_tier_10": "Diogo Costa|Alberto Costa|Jakub Kiwior|Nehuén Pérez|Martim Fernandes|Alan Varela|Victor Froholdt|Gabri Veiga|Samu Aghehowa|William Gomes|Pepê", "fiction_tier_11": "Rui Silva|Geovany Quenda|Gonçalo Inácio|Ousmane Diomande|Maxi Araújo|Morten Hjulmand|Pedro Gonçalves|Daniel Bragança|Conrad Harder|Francisco Trincão|Geny Catamo", "fiction_tier_12": "Matej Kovář|Jordan Teze|Ryan Flamingo|Armel Bella-Kotchap|Mauro Júnior|Jerdy Schouten|Ismael Saibari|Malik Tillman|Luuk de Jong|Johan Bakayoko|Couhaib Driouech", "fiction_tier_13": "Kasper Schmeichel|Alistair Johnston|Cameron Carter-Vickers|Liam Scales|Greg Taylor|Callum McGregor|Reo Hatate|Arne Engels|Kyogo Furuhashi|Daizen Maeda|Nicolas Kühn", "fiction_tier_15": "Ederson|Nélson Semedo|Milan Škriniar|Çağlar Söyüncü|Jayden Oosterwolde|İsmail Yüksek|Fred|Sofyan Amrabat|İrfan Can Kahveci|Dušan Tadić|Youssef En-Nesyri", "fiction_tier_16": "Uğurcan Çakır|Wilfried Singo|Davinson Sánchez|Abdülkerim Bardakcı|Ismail Jakobs|Lucas Torreira|Gabriel Sara|Mario Lemina|Victor Osimhen|Leroy Sané|Barış Alper Yılmaz", "fiction_tier_17": "Leandro Brey|Luis Advíncula|Nicolás Figal|Lautaro Blanco|Marcos Rojo|Ander Herrera|Rodrigo Battaglia|Milton Giménez|Miguel Merentiel|Edinson Cavani|Exequiel Zeballos", "fiction_tier_18": "Franco Armani|Gonzalo Montiel|Lucas Martínez Quarta|Germán Pezzella|Marcos Acuña|Enzo Pérez|Nicolás Fonseca|Franco Mastantuono|Facundo Colidio|Maximiliano Salas|Sebastián Driussi", "fiction_tier_19": "Agustín Rossi|Guillermo Varela|Léo Pereira|Léo Ortiz|Alex Sandro|Erick Pulgar|Jorginho|Giorgian de Arrascaeta|Bruno Henrique|Pedro|Luiz Araújo"};
function nameFor(team, role, k) {
  const RX = REAL_XI[team.id] || REAL_XI[team.code];
  if (RX) { const a = RX.split('|'), g = role === 'gk' ? [0] : role === 'df' ? [1, 2, 3, 4] : role === 'mf' ? [5, 6, 7] : [8, 9, 10]; return a[g[(k | 0) % g.length]] || a[0]; }
  const P = NPOOL[poolOf(team)] || NPOOL.mix, h = hash32(team.code + '|' + team.name0), idx = ['gk', 'df', 'mf', 'fw'].indexOf(role) * 6 + (k | 0);
  return P[0][(h + idx * 7) % P[0].length] + ' ' + P[1][((h >>> 9) + idx * 11 + (idx >> 2)) % P[1].length];
}
function assignNames() {
  const cnt = [{}, {}], nums = { gk: [1], df: [2, 3, 4, 5, 15], mf: [6, 8, 10, 14, 16], fw: [9, 11, 7] };
  cows.forEach(c => {
    const k = cnt[c.team][c.role] = cnt[c.team][c.role] === undefined ? 0 : cnt[c.team][c.role] + 1;
    c.pname = nameFor(c.tdef, c.role, k);
    const fallback = (nums[c.role] || [])[k] || 20 + k;
    c.num = window.CowballRostersV47 && typeof window.CowballRostersV47.numberFor === 'function'
      ? window.CowballRostersV47.numberFor(c.pname, fallback, c.tdef && c.tdef.id, c.tdef && c.tdef.code) : fallback;
  });
}
let pNameLast = '', pNameStamLast = -1, pNameStamTierLast = '';
function updatePName() {
  const vOn = effParts() > 0; if (vOn !== vigOn) { vigOn = vOn; const vig = _uiElV57('vig'); if (vig) vig.style.display = vOn ? '' : 'none'; }
  const el = _uiElV57('pName'), p = players[0], c = p && p.cow;
  const active = !!(c && c.pname && (state === 'play' || state === 'goal'));
  document.body.classList.toggle('has-pname', active);
  const tr = active ? _traitOfV72(c) : null;
  const key = active ? (`${c.num}|${c.pname}|${tr ? tr.id : ''}`) : '';
  if (el && key !== pNameLast) {
    pNameLast = key;
    pNameStamLast = -1;
    pNameStamTierLast = '';
    if (!active) { el.textContent = ''; el.classList.add('hide'); el.classList.remove('stam-mid', 'stam-low'); }
    else {
      const trApi = window.CowballModules && window.CowballModules.traits;
      const badge = (tr && trApi && typeof trApi.traitBadgeHtml === 'function') ? ' ' + trApi.traitBadgeHtml(tr) : '';
      el.innerHTML = '<div class="cbPNameRow"><span>' + cbEsc('#' + c.num + ' ' + c.pname) + '</span>' + badge + '</div><div class="cbStamTrack" aria-hidden="true"><i id="pNameStamFill"></i></div>';
      el.classList.remove('hide');
    }
  }
  if (el && active) {
    const telApi = window.CowballModules && window.CowballModules.matchTelemetry;
    const rawStam = typeof p.stamina === 'number' ? p.stamina : 1;
    const pct = (telApi && typeof telApi.computeStaminaPct === 'function')
      ? telApi.computeStaminaPct(rawStam)
      : Math.max(0, Math.min(100, Math.round(rawStam * 100)));
    const tier = (telApi && typeof telApi.staminaTier === 'function')
      ? telApi.staminaTier(pct)
      : (pct >= 50 ? 'high' : pct >= 22 ? 'mid' : 'low');
    if (pct !== pNameStamLast) {
      pNameStamLast = pct;
      const fill = document.getElementById('pNameStamFill');
      if (fill) fill.style.width = pct + '%';
    }
    if (tier !== pNameStamTierLast) {
      pNameStamTierLast = tier;
      el.classList.toggle('stam-mid', tier === 'mid');
      el.classList.toggle('stam-low', tier === 'low');
    }
  }
}
// ===== Экран тактики перед матчем =====
function startMatch(cfg) {
  const netMod = window.CowballModules?.net;
  const nextCfg = (netMod && typeof netMod.onStartMatch === 'function') ? netMod.onStartMatch(cfg || {}) : (cfg || {});
  if (nextCfg && nextCfg.noTactics) startMatchNow(nextCfg); else showTactics(nextCfg || {});
}
const STY = {
  att: ['⚔️', 'Атака', 'Линии выше, больше игроков впереди'],
  bal: ['⚖️', 'Баланс', 'Равновесие обороны и атаки'],
  def: ['🛡️', 'Оборона', 'Плотная защита у своих ворот'],
  ctr: ['⚡', 'Контратака', 'Отбор и стремительный выпад']
};
const MUTATORS_V57 = [
  ['mutNoOut', '🚫 Без аутов'],
  ['mutGoldenGoal', '🥇 Золотой гол'],
  ['mutLowGrav', '🌙 Лунная гравитация'],
  ['mutBigBall', '⚽ Гигантский мяч'],
  ['mutTurbo', '⚡ Турбо'],
  ['mutSuperCurve', '🌀 Супер-подкрутка'],
  ['mutMagnet', '🧲 Магнит мяча']
];
const KO_TABS = ['Превью матча', 'Команда', 'Настройки игры', 'Управление', 'Статистика'], KIT_NAMES = ['Домашняя', 'Гостевая', 'Запасная'];
const STAD_COL = { classic: 0x2c3a66, arena: 0x34476e, dome: 0x4a5170, coastal: 0x1d6a82, neon: 0x3b2a78, royal: 0x4a2d62, desert: 0x8a5a3c, winter: 0x5a7690 };
function kitVariant(team, k) {   // 0 домашняя, 1 гостевая (цвета наоборот и другой рисунок), 2 запасная (светлая/тёмная)
  if (!k) return team;
  const lum = ((team.c1 >> 16) & 255) * 0.3 + ((team.c1 >> 8) & 255) * 0.59 + (team.c1 & 255) * 0.11;
  return Object.assign({}, team, { id: team.id + '~v' + k, c1: k === 1 ? team.c2 : (lum > 140 ? 0x1a1f2b : 0xffffff), c2: k === 1 ? team.c1 : team.c1, pat: k === 1 ? ((team.pat | 0) + 2) % 5 : 0 });
}
const koTime = v => Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0');
const koItem = k => { if (k === 'time') return { label: 'Длительность матча', opts: [90, 120, 180, 300, 480, 600].map(v => [v, koTime(v)]) }; for (const t of SET_TABS) { const it = t.items.find(x => x.k === k && x.opts); if (it) return it; } return null; };
const koLabel = k => { const it = koItem(k), o = it && it.opts.find(x => x[0] === settings[k]); return o ? o[1] : (k === 'time' ? koTime(settings.time) : String(settings[k])); };
const koRat = t => ({ att: Math.min(99, 52 + t.pow * 8 + t.spd * 2), mid: Math.min(99, 52 + t.spd * 6 + t.pow * 3 + t.def * 3), def: Math.min(99, 52 + t.def * 8 + t.spd * 2) });
const koStars = t => { const o = Math.max(1, Math.min(5, Math.round((t.spd + t.pow + t.def) / 3))); return '★'.repeat(o) + '☆'.repeat(5 - o); };
function showTactics(cfg) {
  const old = document.getElementById('tacOv'); if (old) old.remove();
  const c = Object.assign({}, matchCfg, cfg); let tab = 0, an = true;
  const forms = () => c.size === 11 ? FORMS11 : c.size === 5 ? FORMS5 : null;
  const initForm = () => { const f = forms(); const requested = c.utManaged && f && f[c.form] ? c.form : settings.formation; c.form = f && f[requested] ? requested : (f ? Object.keys(f)[0] : ''); };
  initForm(); c.style = settings.style || 'bal'; c.kitA = c.kitA | 0;
  const ov = document.createElement('div'); ov.id = 'tacOv'; document.body.appendChild(ov);
  const kitHtml = (t, cls) => `<div class="kit ${cls || ''} k${t.pat | 0}" style="--tc:${hex(t.c1)};--tc2:${hex(t.c2)}"><i></i></div>`;
  const panel = (t, role, kv) => { const r = koRat(t), kt = kitVariant(t, kv); return `<div class="kot"><small class="kor">${role}</small>${kitHtml(kt, 'big')}<h3>${t.nation ? t.flag + ' ' : ''}${t.name}</h3><div class="stars">${koStars(t)}</div><div class="rat"><div><small>ATT</small><b>${r.att}</b></div><div><small>MID</small><b>${r.mid}</b></div><div><small>DEF</small><b>${r.def}</b></div></div></div>`; };
  const pitch = k => { const pts = makeForm(forms()[k], c.size === 11 ? .025 : .03); return `<svg viewBox="0 0 100 64"><rect width="100" height="64" fill="#2e8f3f"/><rect x="2" y="2" width="96" height="60" fill="none" stroke="#fff" stroke-opacity=".5"/><line x1="50" y1="2" x2="50" y2="62" stroke="#fff" stroke-opacity=".4"/>${pts.map((p, i) => `<circle cx="${(5 + p[1] * 126).toFixed(1)}" cy="${(32 + p[2] * 29).toFixed(1)}" r="3.4" fill="${i ? hex(c.tA.c1) : '#ffd43b'}" stroke="#000" stroke-opacity=".5" stroke-width=".8"/>`).join('')}</svg>`; };
  const rows = keys => keys.map(k => { const it = koItem(k); if (!it) return ''; return `<div class="korow"><span>${it.label}</span><div class="sgg">${it.opts.map((o, i) => `<button class="${o[0] === settings[k] ? 'on' : ''}" data-opt="${k}" data-i="${i}">${o[1]}</button>`).join('')}</div></div>`; }).join('');
  const h2h = () => { const k = [c.tA.id, c.tB.id].sort().join('|'), r = (settings.h2h && settings.h2h[k]) || {}; return [r[c.tA.id] | 0, r.d | 0, r[c.tB.id] | 0]; };
  const bar = (lab, a, b) => `<div class="cmp"><span>${a}</span><div><small>${lab}</small><i><u style="width:${a * 20}%;background:${hex(c.tA.c1)}"></u></i><i><u style="width:${b * 20}%;background:${hex(c.tB.c1)}"></u></i></div><span>${b}</span></div>`;
  const body = () => {
    if (tab === 0) { const w = h2h(); return `<div class="kopv">${panel(c.tA, 'ИГРОК 1', c.kitA)}<div class="kom"><button class="mi pri" data-go="1">▶ Начать матч</button>${c.comp ? '' : '<button class="mi" data-teams="1">Выбрать команды</button>'}<button class="mi" data-kit="1">Форма: ${KIT_NAMES[c.kitA]}</button>${c.comp ? '' : '<button class="mi" data-swap="1">Поменять команды</button>'}</div>${panel(c.tB, c.versus ? 'ИГРОК 2' : 'ИИ · ' + DIFF[settings.diff].n, 0)}</div><div class="koh2h"><div class="h"><small>Победы</small><b>${w[0]}</b></div><div class="h"><small>Ничьи</small><b>${w[1]}</b></div><div class="h"><small>Победы</small><b>${w[2]}</b></div></div>`; }
    if (tab === 1) { const f = forms(); return `<div class="tl">Форма</div><div class="sty">${KIT_NAMES.map((n, i) => `<button class="${i === c.kitA ? 'on' : ''}" data-kv="${i}">${kitHtml(kitVariant(c.tA, i), 'mini')}<b>${n}</b></button>`).join('')}</div>${f ? `<div class="tl">Схема игры</div><div class="fgrid">${Object.keys(f).map(k => `<button class="fb ${k === c.form ? 'on' : ''}" data-f="${k}">${pitch(k)}<span>${k}</span></button>`).join('')}</div>` : ''}<div class="tl">Стиль игры</div><div class="sty">${Object.keys(STY).map(k => `<button class="${k === c.style ? 'on' : ''}" data-s="${k}"><i>${STY[k][0]}</i><b>${STY[k][1]}</b><small>${STY[k][2]}</small></button>`).join('')}</div>`; }
    if (tab === 2) {
      const st = koItem('stadium');
      const mutHtml = MUTATORS_V57.map(([k, lbl]) => `<button type="button" class="mutBtnV57 ${settings[k] ? 'on' : ''}" data-mut="${k}">${lbl}</button>`).join('');
      return `${st ? `<div class="tl">Стадион</div><div class="stg">${st.opts.map((o, i) => `<button class="${o[0] === settings.stadium ? 'on' : ''}" style="--sc:${hex(STAD_COL[o[0]] || 0x2c3a66)}" data-opt="stadium" data-i="${i}">${o[1]}</button>`).join('')}</div>` : ''}<div class="tl">Матч</div>${rows(['time', 'diff', 'size', 'tod', 'weather', 'stadiumSeatPal', 'stadiumNetColor', 'stadiumPyro'])}<div class="tl">Модификаторы матча</div><div class="mutBarV57">${mutHtml}</div>`;
    }
    if (tab === 3) return `<div class="tl">Управление</div>${rows(['hand', 'joyMode', 'btn', 'opac', 'vib', 'touchUI', 'cam']) || '<div class="korow">Настройки управления доступны в главном меню.</div>'}`;
    const A = c.tA, B = c.tB, fe = t => (t.feat || '—');
    return `<div class="tl">Сравнение команд</div><div class="cmpt"><b style="color:${hex(A.c1)}">${A.name}</b><b style="color:${hex(B.c1)}">${B.name}</b></div>${bar('Скорость', A.spd, B.spd)}${bar('Сила удара', A.pow, B.pow)}${bar('Защита', A.def, B.def)}<div class="tl">Особенность</div><div class="korow"><span>${fe(A)}</span><span>${fe(B)}</span></div>`;
  };
  const typeLab = c.comp ? 'Турнир' : c.versus ? 'Против друга' : 'Быстрый матч';
  const render = () => {
    ov.innerHTML = `<div class="ko"><div class="kotop"><b class="kologo">COWBALL</b><span class="kotitle">Кик-офф</span><nav class="kotabs">${KO_TABS.map((n, i) => `<button class="${i === tab ? 'on' : ''}" data-tab="${i}">${n}</button>`).join('')}</nav><button class="koclose" data-back="1">✕</button></div>
      <div class="kobody ${an ? 'an' : ''}">${body()}</div>
      <div class="kobar"><button data-cyc="stadium">Стадион: <b>${koLabel('stadium')}</b></button><button data-cyc="time">Длительность: <b>${koLabel('time')}</b></button><button data-cyc="diff">Сложность: <b>${koLabel('diff')}</b></button><span>Тип игры: <b>${typeLab}</b></span><button data-cyc="tod">Время: <b>${koLabel('tod')}</b></button><button data-cyc="weather">Погода: <b>${koLabel('weather')}</b></button></div></div>`;
    if (an) ov.querySelectorAll('.rat b').forEach(el => { const v = +el.textContent, t0 = performance.now(); const st = now => { const k = Math.min(1, (now - t0) / 700); el.textContent = Math.round(v * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); });   // рейтинги «набегают»
    an = false;
  };
  const setOpt = (k, i) => { const it = koItem(k); if (!it) return; settings[k] = it.opts[i][0]; save(); onSettingChanged(k); if (k === 'size') { c.size = Number(settings.size); initForm(); } };
  ov.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.tab !== undefined) { tab = +d.tab; an = true; }
    else if (d.f) c.form = d.f; else if (d.s) c.style = d.s; else if (d.kv !== undefined) c.kitA = +d.kv; else if (d.kit) c.kitA = (c.kitA + 1) % 3;
    else if (d.mut) { settings[d.mut] = !settings[d.mut]; save(); }
    else if (d.opt) setOpt(d.opt, +d.i);
    else if (d.cyc) { const it = koItem(d.cyc); if (it) setOpt(d.cyc, (it.opts.findIndex(o => o[0] === settings[d.cyc]) + 1) % it.opts.length); }
    else if (d.swap) { const t = c.tA; c.tA = c.tB; c.tB = t; settings.myTeam = c.tA.id; save(); }
    else if (d.teams) { ov.remove(); openTeams(c.versus ? 'versus' : 'quick'); return; }
    else if (d.back) { ov.remove(); if (c.comp) enterHub(); else goHome(); return; }
    else if (d.go) { settings.formation = c.form; settings.style = c.style; save(); ov.remove(); startMatchNow(c); return; }
    render();
  };
  render();
}
function kickoffPos(c) {
  if (matchCfg && matchCfg.customMode === 'foottennis') {
    const inside = c.team === 0 ? 1 : -1;
    c.x = W / 2 - inside * (95 + (c.home[0] || 0.3) * 160);
    c.y = H / 2 + (c.home[1] || 0) * 115;
    return;
  }
  const inside = c.team === 0 ? 1 : -1, ownX = c.team === 0 ? FX : FX + FW;
  c.x = ownX + inside * (26 + c.home[0] * 300) * fieldVisualScale; c.y = H / 2 + c.home[1] * (matchCfg.size === 11 ? 174 : 140) * fieldVisualScale;
}
function resetCowPoseState(c) {
  if (!c) return;
  c.vx = c.vy = 0; c.cd = 0; c.wait = 0; c.freeze = 0; c.speedBoost = 0; c.milk = 0; c.milkT = 0; c.hold = 0;
  c.diveT = 0; c.getUp = 0; c.diveCd = 0; c.trkX = undefined; c.gkStill = 0; c.kickAnim = 0; c.kE = 0;
  c.headAnim = 0; c.chestAnim = 0; c.tackleAnim = 0; c.slideT = 0; c.skid = 0; c.wallHopT = 0; c.hopY = 0;
  c.lift = 0; c.hd = 0; c.lean = 0; c.turn = 0; c.stum = 0;
  c.ragT = 0; c.ragMax = 26; c.ragDirX = 0; c.ragDirZ = 0; c._cutFxT = 0;
  if (c.face) c.face.mouthAmt = 0;
  if (c.fl) c.fl.rotation.set(0, 0, 0);
  if (c.body) { c.body.rotation.set(0, 0, 0); c.body.position.y = -1; }
  if (c.g) c.g.position.y = 0.036;
  if (c.shadow) c.shadow.scale.set(1.3, 0.9, 1);
}
function resetPositions() {
  cows.forEach(c => {
    kickoffPos(c); resetCowPoseState(c); c.ang = c.team === 0 ? 0 : Math.PI;
    if (c.dismissed && c.g) c.g.visible = false;
  });
  if (matchCfg && matchCfg.customMode === 'foottennis') {
    const serveTeam = (matchCfg._ftServe === 1) ? 1 : 0;
    ball.x = W / 2 + (serveTeam === 0 ? -120 : 120); ball.y = H / 2; ball.h = 1.05; ball.vh = 0.08;
    ball.vx = 0; ball.vy = 0; ball.holder = null; ball.carrier = null; ball.fire = 0; ball.onTarget = 0; ball.curve = 0; ball.crossT = 0; ball.crossTeam = -1; ball._ftBounces = 0; ball._ftSide = serveTeam;
  } else if (matchCfg && matchCfg.customMode === 'gkSurvival') {
    ball.x = FX + FW * 0.62; ball.y = H / 2; ball.h = 0; ball.vh = 0; ball.vx = 0; ball.vy = 0; ball.holder = null; ball.carrier = null; ball.fire = 0; ball.onTarget = 0; ball.curve = 0; ball.crossT = 0; ball.crossTeam = -1;
  } else {
    ball.x = W / 2; ball.y = H / 2; ball.h = ball.vh = 0; ball.vx = ball.vy = 0; ball.holder = null; ball.carrier = null; ball.fire = 0; ball.onTarget = 0; ball.curve = 0; ball.crossT = 0; ball.crossTeam = -1;
  }
  ballStuck = 0; lastTouch = null;
  pickups.length = 0; PICK_TYPES.forEach(k => { pickupMeshes[k].visible = false; }); pickupT = 300;
  if (stats && stats.passStreak) stats.passStreak[0] = stats.passStreak[1] = 0;
  players.forEach(p => { p.stamina = 1; p.charge = 0; p.perfectShotT = 0; p.pending = null; if (p.cow) p.cow.ctrl = null; p.cow = null; });
  assignHumans();
}
function assignHumans() {
  players.forEach(p => {
    if (matchCfg && matchCfg.customMode === 'gkSurvival' && p.team === 0) {
      const gk = cows.find(c => c.team === 0 && c.role === 'gk' && !c.dismissed);
      if (gk) { setActive(p, gk); return; }
    }
    const list = cows.filter(c => c.team === p.team && c.role !== 'gk' && !c.dismissed).sort((a, b) => dBall(a) - dBall(b));
    setActive(p, list[0]);
  });
}
function setActive(p, cow) { if (!cow || cow === p.cow) return; if (p.cow) p.cow.ctrl = null; p.cow = cow; cow.ctrl = p; p.charge = 0; }
function menuPositions() {
  const idx = [0, 0];
  cows.forEach(c => {
    const i = idx[c.team]++, sgn = c.team === 0 ? -1 : 1;
    c.x = W / 2 + sgn * (55 + i * 48); c.y = H / 2 + (i % 3 - 1) * 58; resetCowPoseState(c); c.ang = c.team === 0 ? -0.3 : Math.PI + 0.3;
  });
  ball.x = W / 2; ball.y = H / 2 + 6; ball.h = ball.vh = 0; ball.vx = ball.vy = 0; ball.holder = null; ball.carrier = null; ball.curve = 0; ball.crossT = 0; ball.crossTeam = -1;
}

// ================== Ввод: касания, клавиатура, геймпад ==================
const touch = { kick: false, pass: false, cross: false, sprint: false, sw: false, gkRush: false, kickL: false, passL: false, crossL: false, swL: false, gkRushL: false };
const joy = { id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
const keys = {}, latch = {};
const touchUIOn = () => settings.inputModeV33 === 'touch' || (settings.inputModeV33 !== 'pc' && settings.inputModeV33 !== 'gamepad' && (settings.touchUI === 'on' || (settings.touchUI === 'auto' && IS_TOUCH)));
const inGameState = () => state === 'play' || state === 'ready' || state === 'goal' || state === 'replay' || state === 'pens';
const kd = c => { const v = keys[c] || latch[c]; latch[c] = false; return !!v; };
const tl = n => { const v = touch[n] || touch[n + 'L']; touch[n + 'L'] = false; return !!v; };
const jbase = $('jbase'), jknob = $('jknob');
const TOUCH_CONTROL_IDS_V46 = ['bKick','bPass','bSprint','bSwitch','bCross','bGkRush'];
const TOUCH_CONTROL_LABELS_V80 = { bKick:'Удар', bPass:'Пас', bSprint:'Рывок', bSwitch:'Смена', bCross:'Навес', bGkRush:'Выход вратаря' };
let controlsEditorV46 = null, controlsDragV46 = null, controlsSelectedV80 = 'bKick';
function sanitizeBtnSizesV80() {
  const src = settings.btnSizesV80 && typeof settings.btnSizesV80 === 'object' && !Array.isArray(settings.btnSizesV80) ? settings.btnSizesV80 : {};
  const clean = {};
  TOUCH_CONTROL_IDS_V46.forEach(id => {
    const v = Number(src[id]);
    clean[id] = Number.isFinite(v) ? Math.round(clamp(v, 65, 145)) : 100;
  });
  settings.btnSizesV80 = clean;
}
function sanitizeTouchControlLayoutV46() {
  sanitizeBtnSizesV80();
  const raw = settings.controlsLayoutV46;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) { settings.controlsLayoutV46 = null; return; }
  const clean = {};
  TOUCH_CONTROL_IDS_V46.forEach(id => {
    const p = raw[id];
    if (!p || !Number.isFinite(Number(p.x)) || !Number.isFinite(Number(p.y))) return;
    clean[id] = { x:clamp(Number(p.x),6,94), y:clamp(Number(p.y),14,90) };
  });
  settings.controlsLayoutV46 = Object.keys(clean).length ? clean : null;
}
sanitizeTouchControlLayoutV46();
function effBtnScaleV57() {
  return clamp(Math.min(settings.btn / 100, Math.max(0.60, window.innerWidth / 470), Math.max(0.60, window.innerHeight / 500)), 0.58, 1.45);
}
function touchControlPointV46(id) {
  const p = settings.controlsLayoutV46 && settings.controlsLayoutV46[id];
  if (p) return p;
  const scale = effBtnScaleV57(), margin = Math.max(10, Math.round(16 * scale));
  const w = Math.max(320, innerWidth), h = Math.max(320, innerHeight);
  const centers = {
    bKick:   [w - margin - 54 * scale, h - 14 - 56 * scale],
    bPass:   [w - margin - 166 * scale, h - 14 - 48 * scale],
    bSprint: [w - margin - 50 * scale, h - 14 - 166 * scale],
    bSwitch: [w - margin - 142 * scale, h - 14 - 148 * scale],
    bCross:  [Math.max(w * 0.55 + 32 * scale, w - margin - 236 * scale), h - 14 - 112 * scale],
    bGkRush: [w - margin - 142 * scale, Math.max(82, h - 14 - 234 * scale)]
  };
  const [cx, cy] = centers[id] || [w - margin - 54 * scale, h - 14 - 56 * scale];
  return { x: clamp((settings.hand === 'left' ? w - cx : cx) / w * 100, 6, 94), y: clamp(cy / h * 100, 14, 90) };
}
function buildDefaultTouchLayoutV80() {
  const out = {};
  TOUCH_CONTROL_IDS_V46.forEach(id => {
    const pt = touchControlPointV46(id);
    out[id] = { x: Number(pt.x.toFixed(2)), y: Number(pt.y.toFixed(2)) };
  });
  return out;
}
function applyTouchControlPositionsV46() {
  sanitizeBtnSizesV80();
  const group=$('tbtns');
  if(group)group.classList.toggle('custom-layout',!!(settings.controlsLayoutV46&&Object.keys(settings.controlsLayoutV46).length)||document.documentElement.classList.contains('controls-editor-open'));
  TOUCH_CONTROL_IDS_V46.forEach(id => {
    const el = $(id); if (!el) return;
    const p = touchControlPointV46(id);
    const selfScale = clamp(Number(settings.btnSizesV80[id]) || 100, 65, 145) / 100;
    el.style.setProperty('--cx', Number(p.x).toFixed(2));
    el.style.setProperty('--cy', Number(p.y).toFixed(2));
    el.style.setProperty('--btn-self', selfScale.toFixed(3));
  });
}
function syncControlsEditorV80() {
  if (!controlsEditorV46 || !controlsEditorV46.root) return;
  const selId = TOUCH_CONTROL_IDS_V46.includes(controlsSelectedV80) ? controlsSelectedV80 : 'bKick';
  controlsSelectedV80 = selId;
  TOUCH_CONTROL_IDS_V46.forEach(id => {
    const btn = $(id);
    if (btn) btn.classList.toggle('is-selected', id === selId);
  });
  const selfPct = clamp(Number(settings.btnSizesV80 && settings.btnSizesV80[selId]) || 100, 65, 145);
  const allPct = clamp(Number(settings.btn) || 100, 65, 145);
  const lbl = TOUCH_CONTROL_LABELS_V80[selId] || 'Кнопка';
  const nameEl = controlsEditorV46.root.querySelector('#ceBtnNameV80');
  const selfInp = controlsEditorV46.root.querySelector('#ceSelfSizeV80');
  const selfVal = controlsEditorV46.root.querySelector('#ceSelfSizeValV80');
  const allInp = controlsEditorV46.root.querySelector('#ceAllSizeV80');
  const allVal = controlsEditorV46.root.querySelector('#ceAllSizeValV80');
  if (nameEl) nameEl.textContent = lbl;
  if (selfInp) selfInp.value = String(selfPct);
  if (selfVal) selfVal.textContent = selfPct + '%';
  if (allInp) allInp.value = String(allPct);
  if (allVal) allVal.textContent = allPct + '%';
}
function openTouchControlEditorV46() {
  if (controlsEditorV46) return;
  sanitizeBtnSizesV80();
  if (!settings.controlsLayoutV46 || !Object.keys(settings.controlsLayoutV46).length) {
    settings.controlsLayoutV46 = buildDefaultTouchLayoutV80();
  }
  controlsSelectedV80 = 'bKick';
  const root = document.createElement('div');
  root.id = 'controlsEditorV46';
  root.innerHTML = `<div class="controlsEditorBarV46">
    <div class="ceHeadV80">
      <div>
        <b>Редактор кнопок</b>
        <small>Перетащи любую кнопку. Нажми на кнопку, чтобы изменить её размер.</small>
      </div>
      <div class="ceBtnsV80">
        <button class="mi" data-a="controlsLayoutSwapV80">Удар ⇄ Пас</button>
        <button class="mi" data-a="controlsLayoutMirrorV80">⇄ Зеркало</button>
        <button class="mi" data-a="controlsLayoutResetV46">Сбросить</button>
        <button class="mi pri" data-a="controlsLayoutCloseV46">Готово</button>
      </div>
    </div>
    <div class="ceSlidersV80">
      <div class="ceFieldV80">
        <div class="ceFieldTopV80"><span>Кнопка: <strong id="ceBtnNameV80">Удар</strong></span><em id="ceSelfSizeValV80">100%</em></div>
        <input class="ceRangeV80" id="ceSelfSizeV80" type="range" min="65" max="145" step="1" value="100" aria-label="Размер выбранной кнопки">
      </div>
      <div class="ceFieldV80">
        <div class="ceFieldTopV80"><span>Все кнопки</span><em id="ceAllSizeValV80">100%</em></div>
        <input class="ceRangeV80" id="ceAllSizeV80" type="range" min="65" max="145" step="1" value="100" aria-label="Общий размер кнопок">
      </div>
    </div>
  </div>`;
  document.body.appendChild(root);
  controlsEditorV46 = { root, handlers:[] };
  document.documentElement.classList.add('controls-editor-open');
  const group = $('tbtns');
  group.classList.remove('hide');
  group.classList.add('layout-edit');
  TOUCH_CONTROL_IDS_V46.forEach(id => { const el=$(id); if(el) el.style.display=''; });
  applyControlsLayout();
  syncControlsEditorV80();
  const selfInp = root.querySelector('#ceSelfSizeV80');
  const allInp = root.querySelector('#ceAllSizeV80');
  if (selfInp) {
    const onSelf = () => {
      sanitizeBtnSizesV80();
      settings.btnSizesV80[controlsSelectedV80] = Math.round(clamp(Number(selfInp.value) || 100, 65, 145));
      applyControlsLayout();
      syncControlsEditorV80();
      save();
    };
    selfInp.addEventListener('input', onSelf);
    controlsEditorV46.handlers.push(() => selfInp.removeEventListener('input', onSelf));
  }
  if (allInp) {
    const onAll = () => {
      settings.btn = Math.round(clamp(Number(allInp.value) || 100, 65, 145));
      applyControlsLayout();
      syncControlsEditorV80();
      save();
    };
    allInp.addEventListener('input', onAll);
    controlsEditorV46.handlers.push(() => allInp.removeEventListener('input', onAll));
  }
  const onDown = (el, e) => {
    if (!controlsEditorV46 || e.button > 0) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    controlsSelectedV80 = el.id;
    syncControlsEditorV80();
    const r=el.getBoundingClientRect();
    controlsDragV46={id:el.id,pointerId:e.pointerId,dx:e.clientX-(r.left+r.width/2),dy:e.clientY-(r.top+r.height/2)};
    try{el.setPointerCapture(e.pointerId);}catch (_) { window.__cbLog && window.__cbLog(_); }
  };
  const onMove = e => {
    if(!controlsDragV46||e.pointerId!==controlsDragV46.pointerId)return;
    e.preventDefault();
    const id=controlsDragV46.id;
    if (!settings.controlsLayoutV46) settings.controlsLayoutV46 = buildDefaultTouchLayoutV80();
    settings.controlsLayoutV46[id]={
      x:clamp((e.clientX-controlsDragV46.dx)/Math.max(1,innerWidth)*100,6,94),
      y:clamp((e.clientY-controlsDragV46.dy)/Math.max(1,innerHeight)*100,14,90)
    };
    applyTouchControlPositionsV46();
  };
  const onUp = e => {
    if(!controlsDragV46||e.pointerId!==controlsDragV46.pointerId)return;
    controlsDragV46=null; save();
  };
  TOUCH_CONTROL_IDS_V46.forEach(id=>{
    const el=$(id); if(!el)return;
    const fn=e=>onDown(el,e);
    el.addEventListener('pointerdown',fn,true);
    controlsEditorV46.handlers.push(()=>el.removeEventListener('pointerdown',fn,true));
  });
  window.addEventListener('pointermove',onMove,true); window.addEventListener('pointerup',onUp,true); window.addEventListener('pointercancel',onUp,true);
  controlsEditorV46.handlers.push(()=>window.removeEventListener('pointermove',onMove,true),()=>window.removeEventListener('pointerup',onUp,true),()=>window.removeEventListener('pointercancel',onUp,true));
}
function closeTouchControlEditorV46() {
  if (!controlsEditorV46) return;
  controlsEditorV46.handlers.forEach(fn=>fn()); controlsEditorV46.root.remove();
  controlsEditorV46=null; controlsDragV46=null;
  TOUCH_CONTROL_IDS_V46.forEach(id => { const el=$(id); if(el) el.classList.remove('is-selected'); });
  document.documentElement.classList.remove('controls-editor-open');
  $('tbtns').classList.remove('layout-edit'); $('tbtns').classList.add('hide'); applyControlsLayout();
  if(typeof v21SetControlVisibility==='function')v21SetControlVisibility();
  if(screen==='settings')renderSettings();
}
function resetInputs() {
  joy.id = null; joy.dx = joy.dy = 0; jbase.style.display = 'none';
  touch.kick = touch.pass = touch.cross = touch.sprint = touch.sw = touch.gkRush = touch.kickL = touch.passL = touch.crossL = touch.swL = touch.gkRushL = false;
  for (const k in keys) keys[k] = false;
  for (const k in latch) latch[k] = false;
  players.forEach(p => { p.passBuffer = 0; p.pPrev = false; p.crossBuffer = 0; p.crossPrev = false; p.kPrev = false; p.charge = 0; p.swPrev = false; });
  if (typeof updateShotMeterV63 === 'function') updateShotMeterV63(0, false);
  ['bKick', 'bPass', 'bSprint', 'bSwitch', 'bCross', 'bGkRush'].forEach(id => { const el = $(id); if (el) el.classList.remove('on', 'ready'); });
}
function applyControlsLayout() {
  $('tbtns').classList.toggle('left', settings.hand === 'left');
  document.documentElement.style.setProperty('--bs', settings.btn / 100);
  document.documentElement.style.setProperty('--bs-eff', effBtnScaleV57().toFixed(3));
  document.documentElement.style.setProperty('--op', settings.opac / 100);
  applyTouchControlPositionsV46();
}
function bindBtn(id, name) {
  const el = $(id);
  if (!el) return;
  el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (_) { window.__cbLog && window.__cbLog(_); } Audio_.init(); touch[name] = true; if (name !== 'sprint') touch[name + 'L'] = true; el.classList.add('on'); });
  const up = e => { touch[name] = false; el.classList.remove('on'); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
}
function bindInput() {
  bindBtn('bKick', 'kick'); bindBtn('bPass', 'pass'); bindBtn('bSprint', 'sprint'); bindBtn('bSwitch', 'sw'); bindBtn('bCross', 'cross'); bindBtn('bGkRush', 'gkRush');
  const joyMove = (cx, cy) => {
    let dx = cx - joy.ox, dy = cy - joy.oy; const m = Math.hypot(dx, dy), R = 56;
    if (m > R) {
      if (settings.joyMode !== 'fixed') {
        joy.ox += dx / m * (m - R); joy.oy += dy / m * (m - R);
        jbase.style.left = joy.ox + 'px'; jbase.style.top = joy.oy + 'px';
      }
      dx = dx / m * R; dy = dy / m * R;
    }
    joy.dx = clamp(dx / R * (settings.sensitivity / 100), -1, 1);
    joy.dy = clamp(dy / R * (settings.sensitivity / 100), -1, 1);
    jknob.style.transform = `translate(${dx}px,${dy}px)`;
  };
  window.addEventListener('pointerdown', e => {
    if (!inGameState() || !touchUIOn()) return;
    if (e.target.closest && e.target.closest('[data-a],.tbtn')) return;
    e.preventDefault(); Audio_.init();
    const mine = settings.hand === 'right' ? e.clientX < window.innerWidth * 0.55 : e.clientX > window.innerWidth * 0.45;
    if (joy.id === null && mine) {
      joy.id = e.pointerId;
      if (settings.joyMode === 'fixed') {
        joy.ox = settings.hand === 'right' ? Math.max(76, Math.min(window.innerWidth * 0.16, 130)) : Math.min(window.innerWidth - 76, Math.max(window.innerWidth * 0.84, window.innerWidth - 130));
        joy.oy = window.innerHeight - 92;
      } else {
        joy.ox = e.clientX; joy.oy = e.clientY;
      }
      joy.dx = joy.dy = 0;
      jbase.style.display = 'block'; jbase.style.left = joy.ox + 'px'; jbase.style.top = joy.oy + 'px';
      if (settings.joyMode === 'fixed') joyMove(e.clientX, e.clientY); else jknob.style.transform = 'translate(0,0)';
    }
  }, { passive: false });
  window.addEventListener('pointermove', e => {
    if (e.pointerId !== joy.id) return;
    joyMove(e.clientX, e.clientY);
  });
  const rel = e => { if (e.pointerId === joy.id) { joy.id = null; joy.dx = joy.dy = 0; jbase.style.display = 'none'; } };
  window.addEventListener('pointerup', rel); window.addEventListener('pointercancel', rel);
  window.addEventListener('blur', resetInputs);
  document.addEventListener('visibilitychange', () => { if (document.hidden) resetInputs(); });
  window.addEventListener('keydown', e => {
    if (CowballDialog.isOpen()) {
      if (e.code === 'Escape') { e.preventDefault(); CowballDialog.cancel(); }
      return;
    }
    const tgt = e.target;
    const isEditable = tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA' || tgt.tagName === 'SELECT' || tgt.isContentEditable);
    if (isEditable) {
      if (e.code === 'Escape' && tgt.blur) tgt.blur();
      return;
    }
    if (e.code === 'Escape' && !e.repeat) {
      const fm = document.getElementById('cbFeatureModal');
      if (fm && !fm.classList.contains('hide') && typeof ACT === 'object' && ACT.featureClose) { ACT.featureClose(); return; }
      const rev = $('utReveal');
      if (rev && !rev.classList.contains('hide')) { rev.classList.add('hide'); return; }
      const uxm = $('uxModal');
      if (uxm && uxm.classList.contains('on')) { uxm.classList.remove('on'); return; }
      const tac = $('tacOv');
      if (tac) { const back = tac.querySelector('[data-back]'); if (back) back.click(); else tac.remove(); return; }
    }
    keys[e.code] = true; latch[e.code] = true; Audio_.init();
    if (state === 'replay' && !e.repeat) {
      if (e.code === 'Space') { e.preventDefault(); if (ACT.replayPauseV29) ACT.replayPauseV29(); return; }
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
        e.preventDefault();
        if (replayFrames && replayFrames.length > 2) {
          replayPausedV29 = true; if (typeof updateReplayControlsV29 === 'function') updateReplayControlsV29();
          replayIdx = clamp(replayIdx + (e.code === 'ArrowRight' ? 5 : -5), 0, Math.max(0, replayFrames.length - 1.001));
          applyReplay(0);
        }
        return;
      }
      if (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3') {
        replaySpeedV29 = e.code === 'Digit1' ? 0.25 : e.code === 'Digit2' ? 0.5 : 1;
        if (typeof updateReplayControlsV29 === 'function') updateReplayControlsV29();
        return;
      }
    }
    if (photoModeState && photoModeState.active && !e.repeat && (e.code === 'KeyS' || e.code === 'Space')) {
      e.preventDefault(); cbSaveScreenshot(); return;
    }
    if ((e.code === 'Enter' || e.code === 'Space') && !e.repeat) {
      if ((state === 'ready' && introFull) || state === 'outro') ACT.skipintro();
      else if (state === 'menu' && screen === 'home' && (!tgt || !tgt.closest('button,a,[data-a]'))) { e.preventDefault(); ACT.quick(); return; }
    }
    if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat && (state === 'paused' || state === 'play' || state === 'ready' || state === 'rule' || state === 'goal' || state === 'replay')) {
      if (state === 'paused') {
        if (e.code === 'Escape' && screen === 'settings') ACT.setback();
        else resumeGame();
      } else pauseGame();
    }
    if (!e.repeat && state === 'play' && (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3' || e.code === 'Digit4' || e.code === 'KeyT')) {
      setLiveTactic(e.code === 'Digit1' ? 'att' : e.code === 'Digit2' ? 'bal' : e.code === 'Digit3' ? 'def' : e.code === 'Digit4' ? 'ctr' : 'cycle');
    }
    if (!e.repeat && state === 'play' && (e.code === 'Digit5' || e.code === 'KeyG')) { triggerLiveTacticV71('trap'); }
    if (!e.repeat && state === 'play' && (e.code === 'Digit6' || e.code === 'KeyH')) { triggerLiveTacticV71('press'); }
    if (!e.repeat && e.code === 'KeyC' && ['play', 'ready', 'goal', 'replay'].includes(state)) {
      setLiveCam();
    }
    if (!e.repeat && e.code === 'KeyM' && !matchCfg.versus && (state === 'play' || state === 'paused')) {
      if (featureModalState && featureModalState.kind === 'matchStats') ACT.featureClose();
      else cbOpenLiveStatsV63();
    }
    if (e.code === 'Space' || e.code.indexOf('Arrow') === 0 || (e.code === 'Tab' && ['play', 'ready', 'rule', 'pens', 'goal', 'replay'].includes(state))) e.preventDefault();
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });
  document.addEventListener('contextmenu', e => e.preventDefault());
  const _clickRayV71 = new THREE.Raycaster(), _clickPlaneV71 = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), _clickHitV71 = new THREE.Vector3(), _clickNdcV71 = new THREE.Vector2();
  const glCanvasEl = $('gl');
  if (glCanvasEl) {
    glCanvasEl.addEventListener('pointerdown', e => {
      if (e.button !== 0 || touchUIOn() || state !== 'play' || matchCfg.versus) return;
      const p0 = players[0]; if (!p0 || !renderer || !camera) return;
      const rect = glCanvasEl.getBoundingClientRect();
      _clickNdcV71.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      _clickNdcV71.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      _clickRayV71.setFromCamera(_clickNdcV71, camera);
      if (!_clickRayV71.ray.intersectPlane(_clickPlaneV71, _clickHitV71)) return;
      const px = clamp((_clickHitV71.x / (S || 1)) + W * 0.5, FX, FX + FW);
      const py = clamp((_clickHitV71.z / (S || 1)) + H * 0.5, FY, FY + FH);
      let best = null, bd = 95 * fieldVisualScale;
      for (let i = 0; i < cows.length; i++) {
        const c = cows[i];
        if (!c || c.team !== p0.team || c.role === 'gk' || c.dismissed || c === p0.cow) continue;
        const d = Math.hypot(c.x - px, c.y - py);
        if (d < bd) { bd = d; best = c; }
      }
      if (best) { setActive(p0, best); p0.swCd = 8; SFX.ui(); }
    });
  }
  window.addEventListener('wheel', e => {
    if (photoModeState && photoModeState.active) {
      photoModeState.distance = clamp(photoModeState.distance + Math.sign(e.deltaY) * 1.4, 8, 30);
      const dv = $('cbDistVal'); if (dv) dv.textContent = String(Math.round(photoModeState.distance));
    } else if (state === 'replay' && typeof replayCamState !== 'undefined') {
      replayCamState.distance = clamp(replayCamState.distance + Math.sign(e.deltaY) * 1.4, 8, 30);
      const dv = $('cbDistVal'); if (dv) dv.textContent = String(Math.round(replayCamState.distance));
    }
  }, { passive: true });
}
const padGet = i => { try { const g = navigator.getGamepads ? navigator.getGamepads() : null; return g && g[i] ? g[i] : null; } catch (e) { return null; } };
function gather(p) {
  const netMod = window.CowballModules?.net;
  if (netMod && typeof netMod.getInputOverride === 'function') {
    const ov = netMod.getInputOverride(p.id);
    if (ov) return ov;
  }
  const o = { x: 0, y: 0, kick: false, pass: false, cross: false, sprint: false, sw: false, gkRush: false, finesse: false, through: false, shield: false, lobThrough: false, giveGo: false }, single = !matchCfg.versus;
  if (p.id === 1) {
    o.x += joy.dx; o.y += joy.dy; o.kick = tl('kick'); o.pass = tl('pass'); o.cross = tl('cross'); o.sprint = touch.sprint; o.sw = tl('sw'); o.gkRush = !!touch.gkRush;
    const useArrowsV33 = single && settings.keyboardLayoutV33 === 'arrows';
    if (kd('KeyA') || (single && kd('ArrowLeft'))) o.x -= 1;
    if (kd('KeyD') || (single && kd('ArrowRight'))) o.x += 1;
    if (kd('KeyW') || (single && kd('ArrowUp'))) o.y -= 1;
    if (kd('KeyS') || (single && kd('ArrowDown'))) o.y += 1;
    if (kd('Space') || kd('Numpad0') || (useArrowsV33 && kd('Enter'))) o.kick = true;
    if (kd('KeyE') || (useArrowsV33 && (kd('Period') || kd('Numpad1')))) o.pass = true;
    if (kd('KeyF') || (useArrowsV33 && kd('Slash'))) { o.through = true; o.pass = true; }
    if (kd('KeyR') || (useArrowsV33 && (kd('Comma') || kd('Numpad2')))) o.cross = true;
    if (keys.ShiftLeft || (single && (keys.ShiftRight || kd('NumpadAdd')))) o.sprint = true;
    if (kd('KeyQ') || kd('Tab') || (useArrowsV33 && (keys.ControlRight || kd('Backslash') || kd('Numpad3')))) o.sw = true;
    if (kd('KeyV')) o.gkRush = true;
    if (kd('KeyZ') || keys.ControlLeft || (useArrowsV33 && kd('NumpadDecimal'))) o.finesse = true;
    if (kd('KeyX') || keys.AltLeft) o.shield = true;
    if (o.sprint && o.pass && !o.through) o.through = true;
    if (o.through && (o.sprint || o.finesse)) o.lobThrough = true;
    if (o.pass && !o.through && !o.cross && (kd('KeyQ') || o.finesse)) o.giveGo = true;
  } else {
    if (kd('ArrowLeft')) o.x -= 1; if (kd('ArrowRight')) o.x += 1; if (kd('ArrowUp')) o.y -= 1; if (kd('ArrowDown')) o.y += 1;
    if (kd('Enter')) o.kick = true; if (kd('Period')) o.pass = true; if (kd('KeyM')) o.cross = true; if (keys.ShiftRight) o.sprint = true; if (kd('Comma')) o.sw = true;
  }
  const gp = padGet(p.id === 1 ? 0 : (padGet(1) ? 1 : -1));
  if (gp) {
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0; if (Math.abs(ax) > 0.18) o.x += ax; if (Math.abs(ay) > 0.18) o.y += ay;
    const b = i => !!(gp.buttons[i] && gp.buttons[i].pressed);
    const bindsV33 = settings.padBindsV33 || DEF.padBindsV33;
    if (b(Number(bindsV33.kick))) o.kick = true; if (b(Number(bindsV33.pass))) o.pass = true; if (b(Number(bindsV33.cross))) o.cross = true; if (b(Number(bindsV33.sprint))) o.sprint = true; if (b(Number(bindsV33.sw))) o.sw = true;
    if (b(4) || b(6)) o.finesse = true; if (b(5)) o.shield = true; if (b(3)) { o.through = true; o.pass = true; if (o.sprint || b(4)) o.lobThrough = true; }
    if (b(10) || b(11)) o.gkRush = true;
  }
  const m = Math.hypot(o.x, o.y); if (m <= (settings.deadZone || 0) / 100) { o.x = o.y = 0; } else if (m > 1) { o.x /= m; o.y /= m; }
  // Pro camera (Cam 3) aligns PC/gamepad steering cleanly with the camera's forward/right XZ axes.
  if (single && p.id === 1 && Number(settings.cam) === 3 && state === 'play' && !touchUIOn() && (Math.abs(o.x) > 0.01 || Math.abs(o.y) > 0.01) && camera) {
    camera.getWorldDirection(_camDirV62);
    const fl = Math.hypot(_camDirV62.x, _camDirV62.z);
    if (fl > 0.01) {
      const fx = _camDirV62.x / fl, fz = _camDirV62.z / fl;
      const fwd = -o.y, strafe = o.x;
      o.x = strafe * (-fz) + fwd * fx;
      o.y = strafe * fx + fwd * fz;
    }
  }
  return o;
}
let padStartPrev = false;
function pollPadPause() {
  const gp = padGet(0) || padGet(1), bind = settings.padBindsV33 ? Number(settings.padBindsV33.pause) : 9, v = !!(gp && gp.buttons[bind] && gp.buttons[bind].pressed);
  if (v && !padStartPrev && (['play','ready','rule','goal','replay','pens','outro'].includes(state) || state === 'paused')) { if (state === 'paused') resumeGame(); else pauseGame(); }
  padStartPrev = v;
}

// ================== Управление человеком ==================
function handleSwitch(p, inp, dt) {
  p.swCd -= dt;
  if (matchCfg && matchCfg.customMode === 'gkSurvival' && p.team === 0) {
    const gk = cows.find(c => c.team === 0 && c.role === 'gk' && !c.dismissed);
    if (gk && p.cow !== gk) setActive(p, gk);
    p.swPrev = inp.sw;
    return;
  }
  const list = cows.filter(c => c.team === p.team && c.role !== 'gk' && !c.dismissed).sort((a, b) => dBall(a) - dBall(b));
  // Manual switch supports directional cone selection when movement stick/keys are held.
  if (inp.sw && !p.swPrev && p.swCd <= 0) {
    const im = Math.hypot(inp.x || 0, inp.y || 0);
    let picked = null;
    if (im > 0.25 && p.cow) {
      const ux = inp.x / im, uy = inp.y / im;
      let bestS = -Infinity;
      for (let i = 0; i < list.length; i++) {
        const m = list[i];
        if (m === p.cow) continue;
        const dx = m.x - p.cow.x, dy = m.y - p.cow.y, d = Math.hypot(dx, dy) || 1;
        const dot = (dx * ux + dy * uy) / d;
        const sc = dot * 160 - dBall(m) * 0.42;
        if (sc > bestS) { bestS = sc; picked = m; }
      }
    }
    if (!picked) picked = list.find(c => c !== p.cow);
    if (picked) setActive(p, picked);
    p.swCd = 12;
  } else if (settings.autoSwitch && p.swCd <= 0 && p.charge < 0.05 && !ball.holder && list[0] && list[0] !== p.cow) {
    const candidate = list[0], d = dBall(candidate), currentD = p.cow ? dBall(p.cow) : Infinity;
    const ballNearCandidate = d < CR + BR + 15;
    const ballTravellingToCandidate = Math.hypot(ball.vx, ball.vy) > 2 && d < 48 && currentD > d + 18;
    if ((ballNearCandidate || ballTravellingToCandidate) && currentD > d + 22) { setActive(p, candidate); p.swCd = 10; }
  }
  p.swPrev = inp.sw;
}
function kickDir(c, ix, iy) {
  const goalX = c.team === 0 ? FX + FW : FX;
  const [gx, gy] = norm(goalX - ball.x, H / 2 - ball.y);
  const m = Math.hypot(ix, iy);
  // Without a directional input, shoot toward the opponent's goal, not toward the ball's current offset.
  if (m <= 0.35) return [gx, gy];
  let [bx, by] = norm(ball.x - c.x, ball.y - c.y);
  let [dx, dy] = norm(ix / m * 0.82 + bx * 0.18, iy / m * 0.82 + by * 0.18);
  if (settings.assist && dx * gx + dy * gy > -0.15) {
    [dx, dy] = norm(dx * 0.62 + gx * 0.38, dy * 0.62 + gy * 0.38);
  }
  return [dx, dy];
}
let _shotMeterShownV63 = false, _shotMeterPctV63 = -1, _shotMeterZoneV63 = '';
function updateShotMeterV63(charge, active) {
  const root = _uiElV57('cbShotMeter');
  if (!root) return;
  const show = !!(active && charge > 0.03);
  if (_shotMeterShownV63 !== show) {
    _shotMeterShownV63 = show;
    root.classList.toggle('hide', !show);
  }
  if (!show) return;
  const fill = _uiElV57('cbShotFill');
  const lbl = _uiElV57('cbShotLabel');
  const pct = Math.round(clamp(charge, 0, 1) * 100);
  if (pct !== _shotMeterPctV63) {
    _shotMeterPctV63 = pct;
    if (fill) fill.style.width = pct + '%';
  }
  const zone = charge >= 0.72 && charge <= 0.88 ? 'sweet' : charge > 0.96 ? 'over' : 'norm';
  if (zone !== _shotMeterZoneV63) {
    _shotMeterZoneV63 = zone;
    root.classList.toggle('is-sweet', zone === 'sweet');
    root.classList.toggle('is-over', zone === 'over');
    if (lbl) lbl.textContent = zone === 'sweet' ? 'ТОЧНЫЙ УДАР!' : zone === 'over' ? 'ПЕРЕЛЁТ!' : 'СИЛА УДАРА';
  }
}
function humanControl(p, c, dt) {
  const inp = gather(p); p.input = inp; handleSwitch(p, inp, dt);
  if (p.cow !== c) { if (p.id === 1) updateShotMeterV63(0, false); return { ix: 0, iy: 0, speed: 0 }; }
  // Fake Shot: pressing Pass (E) while charging a shot cancels the kick, executes a sharp feint cut, and freezes nearby defenders.
  if (inp.kick && p.charge > 0.08 && inp.pass && !p.pPrev && !p.lobHold && dBall(c) < CR + effBR() + 28 && !ball.holder) {
    p.lobHold = true; p.charge = 0; p.passBuffer = 0; p.throughIntent = false; p.lobThroughIntent = false; p.giveGoIntent = false;
    if (p.id === 1) updateShotMeterV63(0, false);
    const fm = Math.hypot(inp.x, inp.y);
    const fx = fm > 0.2 ? inp.x / fm : Math.cos(c.ang), fy = fm > 0.2 ? inp.y / fm : -Math.sin(c.ang);
    const cutX = fm > 0.2 ? fx : -fy, cutY = fm > 0.2 ? fy : fx;
    c.skillBurstT = 16; c.pivotT = 14; c.vx += cutX * 2.15; c.vy += cutY * 2.15;
    ball.carrier = c; ball.x = c.x + cutX * (CR + BR + 2); ball.y = c.y + cutY * (CR + BR + 2); ball.vx = c.vx; ball.vy = c.vy;
    for (let oi = 0; oi < cows.length; oi++) {
      const o = cows[oi];
      if (o && o.team !== c.team && o.role !== 'gk' && Math.hypot(o.x - c.x, o.y - c.y) < 82) {
        o.freeze = Math.max(o.freeze || 0, 20);
      }
    }
    if (effParts()) scatterGrass(c, 5, 0.06);
    SFX.cross(sPan(c.x));
  }
  // Короткое буферное окно не теряет быстрый тап, если мяч ещё катится к игроку.
  if (inp.pass && !p.pPrev && !(inp.kick && p.charge > 0.08)) {
    p.passBuffer = 20; p.throughIntent = !!inp.through; p.lobThroughIntent = !!inp.lobThrough; p.giveGoIntent = !!inp.giveGo;
  } else p.passBuffer = Math.max(0, (p.passBuffer || 0) - dt);
  if (inp.through && !p.pPrev && !(inp.kick && p.charge > 0.08)) { p.throughIntent = true; if (inp.lobThrough) p.lobThroughIntent = true; }
  if (inp.cross && !p.crossPrev && settings.crossEnabled) p.crossBuffer = 20;
  else p.crossBuffer = Math.max(0, (p.crossBuffer || 0) - dt);
  // Двойное нажатие рывка активирует быстрый дриблинг-финт (рывок в сторону движения).
  if (inp.sprint && !p.sPrev) {
    const now = performance.now();
    if (now - (p.lastSprintTap || 0) < 300 && (c.skillCd || 0) <= 0 && p.stamina > 0.16) {
      c.skillBurstT = 18; c.skillCd = 110; p.stamina = Math.max(0, p.stamina - 0.12);
      if (effParts()) scatterGrass(c, 5, 0.06);
      SFX.cross(sPan(c.x));
    }
    p.lastSprintTap = now;
  }
  p.sPrev = !!inp.sprint;
  if (c.skillBurstT > 0) c.skillBurstT = Math.max(0, c.skillBurstT - dt);
  if (c.skillCd > 0) c.skillCd = Math.max(0, c.skillCd - dt);
  const ragDown = c.ragT > (c.ragMax || 26) * 0.45;
  const shielding = !ragDown && !!inp.shield && (ball.carrier === c || dBall(c) < CR + effBR() + 26);
  const jockeying = !ragDown && !shielding && (!!inp.shield || !!inp.finesse) && ball.carrier !== c && (!ball.holder || ball.holder.team !== c.team) && dBall(c) > CR + effBR() + 14;
  const agileDrib = !ragDown && !shielding && !!inp.finesse && (ball.carrier === c || dBall(c) <= CR + effBR() + 26);
  if (shielding) c.shieldT = 10;
  if (jockeying) c.jockeyT = 6;
  if (agileDrib) c.agileT = 6;
  const mag = Math.hypot(inp.x, inp.y), spr = !ragDown && !shielding && !agileDrib && (inp.sprint || c.skillBurstT > 0) && p.stamina > 0.04 && mag > 0.2;
  const cTr = _traitOfV72(c);
  const magMul = settings.mutMagnet ? 1.55 : 1;
  const closeToBall = dBall(c) < (CR + BR + 23) * magMul;
  const stayStationaryCradle = ball.carrier === c && mag <= 0.16 && dBall(c) <= (CR + BR + 24) * magMul && Math.hypot(c.vx, c.vy) < 2.2;
  if (!ragDown && !inp.kick && c.cd <= 0 && (mag > 0.16 || shielding) && !ball.holder && !((ball.h || 0) > 0.9) && closeToBall) {
    if (ball.carrier !== c) {
      if (lastTouch && lastTouch.team === c.team && lastTouch !== c) SFX.receive(sPan(ball.x));
      if (cTr && cTr.cleanFirstTouch) {
        ball.vx = c.vx * 0.92 + inp.x * 0.6; ball.vy = c.vy * 0.92 + inp.y * 0.6;
      } else {
        const physFT = window.CowballPhysicsV47;
        if (physFT && typeof physFT.computeFirstTouch === 'function') {
          const ft = physFT.computeFirstTouch(ball.vx, ball.vy, c.vx, c.vy, inp.x, inp.y, spr, c.utCard ? c.utCard.pas : 70, _firstTouchV70);
          ball.vx = ft.vx; ball.vy = ft.vy;
        } else { ball.vx = c.vx; ball.vy = c.vy; }
      }
    }
    ball.carrier = c; lastTouch = c;
  } else if (ball.carrier === c && (ragDown || inp.kick || (!stayStationaryCradle && !shielding && mag <= 0.16) || dBall(c) > (CR + BR + 48) * magMul)) {
    ball.carrier = null;
  }
  const drainMul = cTr ? cTr.staminaDrainMul : 1;
  if (spr) p.stamina = Math.max(0, p.stamina - (dt / 60 / 2.2) * drainMul); else p.stamina = Math.min(1, p.stamina + dt / 60 / (mag < 0.2 ? 2.8 : 4.5));
  let speed = 2.3 * (0.92 + 0.045 * c.tdef.spd) * (spr ? 1.35 : 1) * (shielding ? 0.78 : jockeying ? 0.88 : agileDrib ? 0.93 : 1) * (c.speedBoost > 0 ? 1.35 : 1) * (c.skillBurstT > 0 ? 1.22 : 1) * (ragDown ? 0.18 : 1);
  if (cTr && cTr.staminaDrainMul < 1 && spr) speed *= 1.04;
  if (inp.kick) p.charge = Math.min(1, p.charge + dt / 46);
  if (p.id === 1) updateShotMeterV63(p.charge, inp.kick && state === 'play');
  if (p.kPrev && !inp.kick && p.lobHold) { p.lobHold = false; p.charge = 0; if (p.id === 1) updateShotMeterV63(0, false); }
  else if (p.kPrev && !inp.kick) {
    if (p.id === 1) updateShotMeterV63(0, false);
    const near = dBall(c) < CR + effBR() + 18 && !ball.holder;
    if (near) {
      let [dx, dy] = kickDir(c, inp.x, inp.y);
      const stam = c.matchStamina == null ? 1 : c.matchStamina;
      if (stam < 0.45) { const jitter = (_simNext() - 0.5) * (0.45 - stam) * 0.28; const cs = Math.cos(jitter), sn = Math.sin(jitter); [dx, dy] = [dx * cs - dy * sn, dx * sn + dy * cs]; }
      const oppGk = cows.find(o => o.team !== c.team && o.role === 'gk');
      const goalX = c.team === 0 ? FX + FW : FX;
      const dKeeper = oppGk ? Math.hypot(oppGk.x - ball.x, oppGk.y - ball.y) : 999;
      const gkRushed = oppGk && Math.abs(oppGk.x - goalX) > 48 && dKeeper < 140;
      const isChip = (inp.pass || (gkRushed && p.charge > 0.14 && p.charge < 0.68)) && Math.abs(goalX - ball.x) < 260;
      const isFinesse = !isChip && !!inp.finesse;
      const isLowDriven = !isChip && !isFinesse && p.charge < 0.24;
      const isKnuckle = !isChip && !isFinesse && p.charge >= 0.86 && Math.abs(inp.y || 0) < 0.25;
      const physK = window.CowballPhysicsV47;
      const timing = physK && typeof physK.timedShotBonus === 'function' ? physK.timedShotBonus(p.charge) : null;
      const timingPow = timing ? timing.powerMul : 1;
      const timingCurl = timing ? timing.curlMul : 1;
      const longShot = Math.abs(goalX - ball.x) > 210;
      const spreadMul = (cTr && longShot) ? cTr.longShotSpreadMul : 1;
      if (timing && timing.spread > 0) {
        const jit = (_simNext() - 0.5) * timing.spread * spreadMul;
        const csJ = Math.cos(jit), snJ = Math.sin(jit);
        [dx, dy] = [dx * csJ - dy * snJ, dx * snJ + dy * csJ];
      }
      let power = lerp(isChip ? 7.6 : 8.4, isChip ? 14.8 : 20.8, Math.max(0.08, p.charge)) * (0.93 + 0.045 * c.tdef.pow) * timingPow * (isLowDriven ? 1.08 : isKnuckle ? 1.07 : isFinesse ? 0.96 : 1);
      if (cTr && longShot) power *= cTr.longShotMul;
      if (cTr && (ball.h || 0) > 0.25) power *= cTr.volleyPowerMul;
      const lift = isChip && physK && typeof physK.chipLift === 'function'
        ? physK.chipLift(dKeeper)
        : (isLowDriven ? 0.018 : (physK && typeof physK.shotLift === 'function' ? physK.shotLift(p.charge) : 0));
      const baseCurl = clamp(-(inp.y || 0) * 0.036 + ((ball.y - H / 2) / Math.max(1, FH / 2)) * 0.018, -0.052, 0.052) * (c.team === 0 ? 1 : -1) * timingCurl;
      const sideCurl = isKnuckle ? 0 : (isFinesse ? clamp(baseCurl * 1.45 + (Math.sign(H / 2 - ball.y) || 1) * (c.team === 0 ? 0.022 : -0.022), -0.055, 0.055) : baseCurl);
      const shotTopspin = isChip ? -0.020 : isKnuckle ? 0.006 : isFinesse ? 0.028 : isLowDriven ? 0.014 : 0.020;
      _pendingShotFlagsV81 = {
        chip: isChip,
        finesse: isFinesse,
        lowDriven: isLowDriven,
        knuckle: isKnuckle,
        volley: (ball.h || 0) > 0.25,
        perfect: !!(timing && timing.tier === 'perfect'),
      };
      kickBall(c, dx, dy, power, 'shot', lift, sideCurl, shotTopspin);
      if (timing && timing.tier === 'perfect') {
        p.perfectShotT = 95;
        if (effParts()) {
          const sx = wx(ball.x), sz = wz(ball.y);
          for (let si = 0; si < 12; si++) {
            const sa = si * 0.5236, ss = 0.05 + _fxRandV72() * 0.07;
            sparkPool.spawn(sx, BRW + 0.08, sz, Math.cos(sa) * ss, 0.04 + _fxRandV72() * 0.05, Math.sin(sa) * ss, 0xfacc15, 18 + _fxRandV72() * 8);
          }
        }
        say('perfectShot', true);
        renderChips();
      }
    } else if (!ball.holder && c.cd <= 0 && !ragDown) {
      // Off-ball slide tackle when releasing kick key while defending.
      const hasDir = mag > 0.2;
      const [ldx, ldy] = hasDir ? [inp.x / mag, inp.y / mag] : norm(ball.x - c.x, ball.y - c.y);
      c.cd = 28; c.tackleAnim = 1.0; c.slideT = 22; c.skid = 0.95; c.kickAnim = 0.7; c.kickKind = 'touch'; c.kickLeg = legSide(c);
      c.vx += ldx * 2.95; c.vy += ldy * 2.95;
      SFX.tackle(sPan(c.x), 0.72);
      if (effParts()) { scatterGrass(c, 5, 0.06); spawnSkidV57(wx(c.x), wz(c.y), c.ang, 0x3b2a19); }
      if (cbPitchWearV68) cbPitchWearV68.stampMudWear(wx(c.x), wz(c.y), c.ang, 0.34, 0.22, 0.26);
      const hold = ball.carrier;
      const stealMul = cTr ? cTr.stealRadiusMul : 1;
      if (hold && hold.team !== c.team && Math.hypot(hold.x - c.x, hold.y - c.y) < (CR * 2 + effBR() + 28) * stealMul) {
        if (dBall(c) < (CR * 2 + effBR() + 26) * stealMul) tackleSteal(c, hold);
        else if (settings.rulesEnabled) { hold.ragT = 24; hold.ragMax = 24; cbFoul(c, hold, 7.0); }
      } else if (!hold && dBall(c) < (CR + effBR() + 28) * stealMul && (ball.h || 0) < 1.1) {
        ball.vx = ldx * 5.2 + c.vx * 0.65; ball.vy = ldy * 5.2 + c.vy * 0.65; lastTouch = c;
      } else if (settings.rulesEnabled) {
        const opp = cows.find(o => o.team !== c.team && o.role !== 'gk' && !o.dismissed && Math.hypot(o.x - c.x, o.y - c.y) < CR * 2 + 12);
        if (opp) { opp.ragT = 22; opp.ragMax = 22; cbFoul(c, opp, 6.8); }
      }
    } else { c.cd = 8; c.kickAnim = 0.6; c.kickKind = 'touch'; c.kickLeg = legSide(c); }
    p.charge = 0;
  }
  if (p.crossBuffer > 0 && settings.crossEnabled && canPassFrom(c)) {
    doPass(c, inp.x, inp.y, false, true, false, false);
    p.crossBuffer = 0; p.passBuffer = 0; p.throughIntent = false; p.lobThroughIntent = false; p.giveGoIntent = false;
  } else if (p.passBuffer > 0 && canPassFrom(c)) {
    // Пас доступен и стоя на месте; если мяч чуть не дошёл, тап ждёт до 20 кадров.
    const lob = inp.kick && p.charge > 0.04;
    const recv = doPass(c, inp.x, inp.y, lob, false, !!p.throughIntent, !!p.lobThroughIntent);
    if (p.giveGoIntent) { c.giveGoT = 140; c.giveGoPartner = recv || null; }
    if (lob) { p.lobHold = true; p.charge = 0; if (p.id === 1) updateShotMeterV63(0, false); }
    p.passBuffer = 0; p.throughIntent = false; p.lobThroughIntent = false; p.giveGoIntent = false;
  } else if ((p.passBuffer > 0 || p.crossBuffer > 0) && !canPassFrom(c) && !ball.holder && c.cd <= 0 && !ragDown) {
    // Off-ball standing tackle / quick lunge poke on Pass (E) or Cross (R).
    const isSlide = p.crossBuffer > 0;
    p.passBuffer = 0; p.crossBuffer = 0; p.throughIntent = false; p.lobThroughIntent = false; p.giveGoIntent = false;
    const hasDir = mag > 0.2;
    const [ldx, ldy] = hasDir ? [inp.x / mag, inp.y / mag] : norm(ball.x - c.x, ball.y - c.y);
    c.cd = isSlide ? 26 : 18; c.tackleAnim = isSlide ? 1.0 : 0.85; c.kickAnim = 0.55; c.kickKind = 'touch'; c.kickLeg = legSide(c);
    if (isSlide) { c.slideT = 20; c.skid = 0.9; }
    const burst = isSlide ? 2.75 : 1.85;
    c.vx += ldx * burst; c.vy += ldy * burst;
    SFX.tackle(sPan(c.x), isSlide ? 0.68 : 0.48);
    if (effParts()) scatterGrass(c, isSlide ? 4 : 2, 0.05);
    const hold = ball.carrier;
    const stealMul = cTr ? cTr.stealRadiusMul : 1;
    if (hold && hold.team !== c.team && dBall(c) < (CR * 2 + effBR() + (isSlide ? 26 : 20)) * stealMul) {
      const fromBehind = (ldx * Math.cos(hold.ang) + ldy * (-Math.sin(hold.ang))) > 0.45 && dBall(c) > CR + effBR() + 10;
      if (fromBehind && settings.rulesEnabled && _simNext() < (isSlide ? 0.55 : 0.28)) cbFoul(c, hold, isSlide ? 6.6 : 5.0);
      else tackleSteal(c, hold);
    } else if (!hold && dBall(c) < (CR + effBR() + 26) * stealMul && (ball.h || 0) < 1.1) {
      ball.vx = ldx * 4.4 + c.vx * 0.6; ball.vy = ldy * 4.4 + c.vy * 0.6; lastTouch = c;
    }
  }
  p.kPrev = inp.kick; p.pPrev = inp.pass; p.crossPrev = inp.cross;
  return { ix: inp.x, iy: inp.y, speed };
}

// ================== Удары, передачи, статистика ==================
function classifyShot(team) {
  const sp = Math.hypot(ball.vx, ball.vy); if (sp < 7.5) return 0;
  const goalX = team === 0 ? FX + FW : FX, dirx = goalX > ball.x ? 1 : -1, vg = ball.vx * dirx;
  if (vg < sp * 0.35) return 0;
  const dist = Math.abs(goalX - ball.x); if (dist > 360) return 0;
  const t = dist / vg; if (t > 60) return 0;
  const off = Math.abs(ball.y + ball.vy * t * 0.8 - H / 2);
  return off < GH / 2 + 4 ? 2 : off < GH / 2 + 90 ? 1 : 0;
}
let sayT = 0, sayTO = 0;
function say(key, force) {
  if (!settings.comment || (!force && clock < sayT)) return; const arr = LINES[key]; if (!arr) return;
  const el = $('commentary'); el.textContent = pick(arr); el.classList.add('on'); sayT = clock + 150;
  clearTimeout(sayTO); sayTO = setTimeout(() => el.classList.remove('on'), 2700);
}
function legSide(c) { return (wx(ball.x) - wx(c.x)) * Math.sin(c.ang) + (wz(ball.y) - wz(c.y)) * Math.cos(c.ang) > 0 ? 0 : 1; }
function recordPassStreakV63(team) {
  if (!stats || !stats.passStreak) return;
  stats.passStreak[team]++;
  stats.passStreak[1 - team] = 0;
  if (stats.passStreak[team] > stats.bestStreak[team]) stats.bestStreak[team] = stats.passStreak[team];
  if (team === 0 && (stats.passStreak[0] === 3 || stats.passStreak[0] === 6)) say('tikitaka', false);
}
let _pendingShotFlagsV81 = null, _shotChipUntilV81 = 0;
function computeShotMetaFallbackV81(speedSim, distUnits, flags) {
  const telApi = window.CowballModules && window.CowballModules.matchTelemetry;
  if (telApi && typeof telApi.computeShotTelemetry === 'function') {
    return telApi.computeShotTelemetry({ speedSim, distUnits, ...flags });
  }
  const kmh = Math.max(32, Math.min(148, Math.round(speedSim * 5.2 + 8)));
  const meters = Math.max(2, Math.min(60, Math.round(distUnits * (105 / 760))));
  const tag = flags && flags.fire ? 'Сверхудар' : flags && flags.perfect ? 'Идеальный тайминг' : flags && flags.chip ? 'Переброс' : flags && flags.finesse ? 'Закрученный' : kmh >= 104 ? 'Пушечный удар' : 'Удар';
  return { kmh, meters, tag, notable: !!(flags && (flags.fire || flags.perfect)) || kmh >= 98 || meters >= 22 };
}
function kickBall(c, dx, dy, power, kind, lift, customSpin, customTopspin) {
  const shotFlags = _pendingShotFlagsV81;
  _pendingShotFlagsV81 = null;
  if (c && c.utCard) {
    const stat = kind === 'pass' ? c.utCard.pas : c.utCard.sho;
    power *= 0.82 + clamp((stat || 65) / 100, 0, 1) * 0.36;
  }
  ball.curve = 0; ball.topspin = 0; ball.crossT = 0; ball.crossTeam = -1;
  ball.carrier = null;
  if (ball.holder) { ball.holder.hold = 0; ball.holder = null; }
  const wasFireShot = c.milk > 0 || (ball.fire || 0) > 0;
  if (c.milk > 0) { power *= 1.48; c.milk = 0; c.milkT = 0; ball.fire = 180; }
  { const bx = ball.x - c.x, by = ball.y - c.y, q = (dx * bx + dy * by) / (Math.hypot(bx, by) || 1); if (q < 0 && kind !== 'pass') power *= 0.85 + 0.15 * (1 + q); }   // бить «назад» слабее
  if (matchCfg && matchCfg.customMode === 'foottennis') {
    ball._ftBounces = 0;
    const toOppHalf = c.team === 0 ? dx > 0.05 : dx < -0.05;
    if (toOppHalf && (lift || 0) < 0.145) lift = 0.155;
  }
  ball.vx = dx * power + c.vx * 0.4; ball.vy = dy * power + c.vy * 0.4;
  ball.vh = lift || 0; if (lift) ball.h = Math.max(ball.h || 0, 0.03);
  const curveMul = settings.mutSuperCurve ? 1.85 : 1, curveCap = settings.mutSuperCurve ? 0.095 : 0.055;
  if (typeof customSpin === 'number' && Number.isFinite(customSpin)) ball.curve = clamp(customSpin * curveMul, -curveCap, curveCap);
  else if (kind === 'shot' && Math.abs(dy) + Math.abs(c.vy) > 0.15) ball.curve = clamp((dy * 0.038 - (c.vy || 0) * 0.01) * (c.team === 0 ? -1 : 1) * curveMul, -curveCap, curveCap);
  ball.topspin = typeof customTopspin === 'number' && Number.isFinite(customTopspin)
    ? customTopspin
    : (kind === 'pass' ? ((lift || 0) > 0.08 ? -0.016 : 0) : ((lift || 0) > 0.14 ? -0.018 : 0.018));
  const maxSpd = ball.fire > 0 ? 26 : 23.5;
  const sp = Math.hypot(ball.vx, ball.vy); if (sp > maxSpd) { ball.vx *= maxSpd / sp; ball.vy *= maxSpd / sp; }
  c.cd = 16; c.kickAnim = 1; c.kickKind = kind === 'pass' ? 'pass' : (power >= 13.5 ? 'shot' : 'kick'); c.kickLeg = legSide(c); lastTouch = c; ball.onTarget = 0;
  if (stats && stats.passStreak) { stats.passStreak[1 - c.team] = 0; if (kind === 'shot') stats.passStreak[c.team] = 0; }
  if (kind === 'pass') SFX.pass(Math.min(1, power / 16), sPan(ball.x));
  else if (kind === 'shot' || power >= 13.5) SFX.shot(Math.min(1, power / 20), sPan(ball.x));
  else SFX.kick(Math.min(1, power / 17), sPan(ball.x));
  if (power >= 15.0 && c && c.ctrl) { hitstopT = Math.max(hitstopT, 2.2); fovKick = Math.max(fovKick, clamp((power - 11.5) * 0.48, 0, 3.2)); addShake(clamp((power - 14) * 0.085, 0.1, 0.34)); triggerHaptic(36); }
  ball.hitSquash = Math.max(ball.hitSquash || 0, clamp(power * 0.016, 0.08, 0.28));
  kickFx(c, power);
  if (kind === 'pass') {   // кому адресован пас (по направлению)
    if (c) c.mPasses = (c.mPasses || 0) + 1;
    let bm = null, bs = 0.88;
    cows.forEach(m => { if (m === c || m.team !== c.team || m.role === 'gk' || m.dismissed) return; const mx = m.x - c.x, my = m.y - c.y, d = Math.hypot(mx, my); if (d < 40 || d > 650) return; const q = (mx * dx + my * dy) / d; if (q > bs) { bs = q; bm = m; } });
    ball.recv = bm; ball.recvT = bm ? 90 : 0;
  }
  if (c.ctrl || _fxRandV72() < 0.18) SFX.creature(c.tdef.kind, false, sPan(c.x));
  if (kind !== 'shot') ball._shotMetaV81 = null;
  if (kind === 'shot') {
    const gxD = c.team === 0 ? FX + FW : FX;
    const distGoalShot = Math.hypot(gxD - ball.x, H / 2 - ball.y);
    ball._shotDistV72 = distGoalShot;
    ball._shotMetaV81 = computeShotMetaFallbackV81(Math.hypot(ball.vx, ball.vy), distGoalShot, Object.assign({ fire: wasFireShot }, shotFlags || {}));
    if (c && c.ctrl && ball._shotMetaV81.notable) { _shotChipUntilV81 = clock + 140; renderChips(); }
    if (c) c.mShots = (c.mShots || 0) + 1;
    const r = classifyShot(c.team);
    if (r > 0) {
      stats.shots[c.team]++;
      if (r === 2) { stats.on[c.team]++; ball.onTarget = 130; ball.shotSide = c.team; }
      else if (r === 1 && SFX.ooh) SFX.ooh();
      const physXg = window.CowballPhysicsV47;
      if (physXg && typeof physXg.shotExpectedGoals === 'function' && stats.xg) {
        const gx = c.team === 0 ? FX + FW : FX;
        const dGoal = Math.hypot(gx - ball.x, H / 2 - ball.y);
        const angOff = Math.atan2(Math.abs(ball.y - H / 2), Math.max(24, Math.abs(gx - ball.x)));
        const oppGk = cows.find(o => o.team !== c.team && o.role === 'gk');
        const openG = !oppGk || Math.abs(oppGk.y - H / 2) > GH * 0.34 || Math.abs(oppGk.x - gx) > 95;
        stats.xg[c.team] += physXg.shotExpectedGoals(dGoal, angOff, openG);
      }
    }
  }
}
const passPowerCache = new Map();
function passPower(dist) {   // начальная скорость, чтобы мяч с нашим трением докатился до цели со скоростью ~3
  const key = Math.round(dist / 8) * 8;
  if (passPowerCache.has(key)) return passPowerCache.get(key);
  for (let v = 6.5; v <= 14; v += 0.25) { let s = v, t = 0; while (s > 3.2) { t += s; s = s * (1 - 0.004 - 0.0006 * s) - 0.01; } if (t >= key) { passPowerCache.set(key, v); return v; } }
  passPowerCache.set(key, 14); return 14;
}
function launchCross(c, dx, dy, dist, ax, ay) {
  const high = settings.crossHigh && (!settings.crossLow || dist >= 190);
  const lift = high ? clamp(0.14 + dist * 0.00018, 0.14, 0.22)
    : settings.crossLow ? clamp(0.06 + dist * 0.00012, 0.075, 0.12)
    : clamp(0.10 + dist * 0.00016, 0.10, 0.16);
  const airtime = 2 * lift / 0.0105;
  const power = settings.crossPower ? clamp(dist * 0.92 / airtime, 5, 18) : clamp(10 + dist * 0.012, 8, 15);
  kickBall(c, dx, dy, power, 'pass', lift);
  ball.crossT = clamp(airtime, 8, 44); ball.crossTeam = c.team;
  if (settings.crossCurve || settings.mutSuperCurve) {
    const cm = settings.mutSuperCurve ? 1.8 : 1, cc = settings.mutSuperCurve ? 0.095 : 0.055;
    ball.curve = clamp((-(ay || 0) * 0.045 + (ax || 0) * (c.team === 0 ? 0.014 : -0.014)) * cm, -cc, cc);
  }
  SFX.cross(sPan(ball.x));
}
function selectPassTargetV81(c, ix, iy, isCross, isThrough, isLobThrough) {
  if (!c) return null;
  const inside = c.team === 0 ? 1 : -1;
  const goalX = c.team === 0 ? FX + FW : FX;
  const maxD = isLobThrough ? 540 : 450;
  let best = null, bestScore = -Infinity;
  for (let mi = 0; mi < cows.length; mi++) {
    const m = cows[mi];
    if (m === c || m.team !== c.team || m.role === 'gk' || m.dismissed) continue;
    const dx = m.x - c.x, dy = m.y - c.y, d = Math.hypot(dx, dy);
    if (d < 36 || d > maxD) continue;
    if (isCross && settings.crossAutoTarget && dx * inside < 18) continue;
    const dot = (dx * ix + dy * iy) / Math.max(1, d);
    const forward = dx * inside / Math.max(1, d);
    let pressure = 999;
    for (let oi = 0; oi < cows.length; oi++) {
      const o = cows[oi];
      if (o.team !== c.team && o.role !== 'gk' && !o.dismissed) {
        const od = Math.hypot(o.x - m.x, o.y - m.y);
        if (od < pressure) pressure = od;
      }
    }
    const openness = clamp(pressure / 90, 0, 1);
    const laneClosed = isCross && settings.crossAvoidBlocks && laneBlocked(c, ball.x, ball.y, m.x, m.y, CR + 10);
    const inBox = Math.abs(goalX - m.x) < 230 && Math.abs(m.y - H / 2) < GH / 2 + 115;
    const sc = isCross
      ? (settings.crossAutoTarget ? (inBox ? 1.25 : 0) + Math.max(0, forward) * 0.55 + dot * 0.25 + openness * 0.65 - d / 1000
        : dot * 2.4 + forward * 0.55 + openness * 0.45 - d / 800) - (laneClosed ? 0.75 : 0)
      : (isThrough || isLobThrough)
        ? dot * 2.5 + Math.max(0, forward) * 1.25 + openness * 0.8 - d / (isLobThrough ? 1050 : 800)
        : dot * 2.8 + forward * 0.5 + openness * 0.55 - d / 700;
    if (sc > bestScore) { bestScore = sc; best = m; }
  }
  return best;
}
function doPass(c, ax, ay, lobReq, isCross, isThrough, isLobThrough) {
  if (!c) return null;
  const distance = dBall(c);
  const ownsBall = canPassFrom(c);
  if (!ownsBall || (ball.holder && ball.holder !== c)) return null;

  // If the ball is being dribbled, release it from just in front of the player.
  let ix = ax, iy = ay, mag = Math.hypot(ix, iy);
  if (mag < 0.2) { ix = Math.cos(c.ang); iy = -Math.sin(c.ang); mag = Math.hypot(ix, iy) || 1; }
  ix /= mag; iy /= mag;
  if (ball.carrier === c || distance <= CR + BR + 18) {
    ball.x = c.x + ix * (CR + BR + 3);
    ball.y = c.y + iy * (CR + BR + 3);
  }
  const inside = c.team === 0 ? 1 : -1;
  const goalX = c.team === 0 ? FX + FW : FX;
  const best = selectPassTargetV81(c, ix, iy, isCross, isThrough, isLobThrough);
  if (!best) {
    if (isCross) {
      const targetX = goalX - inside * 95;
      const targetY = clamp(H / 2 + (Math.abs(ay || 0) > 0.2 ? ay * 110 : (ball.y - H / 2) * 0.35), FY + CR, FY + FH - CR);
      const rx = targetX - ball.x, ry = targetY - ball.y, dist = Math.hypot(rx, ry), inv = 1 / (dist || 1);
      launchCross(c, rx * inv, ry * inv, dist, ax, ay); stats.pass[c.team]++; stats.cross[c.team]++; recordPassStreakV63(c.team); return null;
    }
    kickBall(c, ix, iy, isLobThrough ? 11.4 : lobReq ? 10 : isThrough ? 9.2 : 7.2, 'pass', isLobThrough ? 0.19 : lobReq ? 0.17 : 0, undefined, isLobThrough ? -0.019 : undefined);
    stats.pass[c.team]++; recordPassStreakV63(c.team); return null;
  }
  // Lead the receiver slightly so a moving pass meets them in stride (extra lead on through-balls & lobbed through balls).
  const d0 = Math.hypot(best.x - ball.x, best.y - ball.y), tf = d0 / Math.max(3, passPower(d0) * 0.75);
  const lead = isCross ? (settings.crossLead ? 1.05 : 0) : (isLobThrough ? 1.72 : isThrough ? 1.55 : 0.7);
  const throughBias = isLobThrough ? inside * 52 : isThrough ? inside * 34 : 0;
  const tx = clamp(best.x + best.vx * tf * lead + throughBias, FX + CR, FX + FW - CR), ty = clamp(best.y + best.vy * tf * lead, FY + CR, FY + FH - CR);
  const sx = tx - ball.x, sy = ty - ball.y, dist = Math.hypot(sx, sy), invD = 1 / (dist || 1), dx = sx * invD, dy = sy * invD, distSq = dist * dist || 1;
  let blocked = false;
  for (let oi = 0; oi < cows.length; oi++) {
    const o = cows[oi];
    if (o.team === c.team || o.role === 'gk' || o.dismissed) continue;
    const pt = clamp(((o.x - ball.x) * sx + (o.y - ball.y) * sy) / distSq, 0, 1);
    if (pt > 0.15 && pt < 0.85 && Math.hypot(ball.x + sx * pt - o.x, ball.y + sy * pt - o.y) < CR + 10) { blocked = true; break; }
  }
  const cTrP = _traitOfV72(c);
  const thrMul = (cTrP && (isThrough || isLobThrough)) ? cTrP.throughSpeedMul : 1;
  if (isCross) { launchCross(c, dx, dy, dist, ax, ay); stats.cross[c.team]++; }
  else if (isLobThrough) {
    const vh = clamp(0.13 + dist * 0.00022, 0.14, 0.23);
    kickBall(c, dx, dy, clamp(dist * 0.90 / (2 * vh / 0.0105), 6.5, 16.5) * thrMul, 'pass', vh, undefined, -0.019);
  } else if (lobReq || (!c.ctrl && dist > 240 && blocked)) {
    const vh = clamp(0.09 + dist * 0.00022, 0.12, 0.2);
    kickBall(c, dx, dy, clamp(dist * 0.92 / (2 * vh / 0.0105), 5, 15), 'pass', vh);
  } else kickBall(c, dx, dy, passPower(dist) * (isThrough ? 1.12 * thrMul : 1), 'pass');
  stats.pass[c.team]++; recordPassStreakV63(c.team);
  if (isCross && _fxRandV72() < 0.45) say('cross');
  if (_fxRandV72() < 0.16) say('pass');
  return best;
}

// ================== ИИ полевых игроков ==================
const _tiAiV62 = [], _tiScoreV62 = [];
function computeTeamInfo() {
  const loose = !ball.carrier && !ball.holder;
  const bSpd = Math.hypot(ball.vx, ball.vy);
  const wpts = _ballPredV62 && _ballPredV62.waypoints;
  const predPt = wpts && wpts.length > 4 ? wpts[4] : null;
  const intPx = predPt ? predPt.x : clamp(ball.x + ball.vx * 16, FX, FX + FW);
  const intPy = predPt ? predPt.y : clamp(ball.y + ball.vy * 16, FY, FY + FH);
  for (let t = 0; t < 2; t++) {
    _tiAiV62.length = 0;
    _tiScoreV62.length = 0;
    let human = null;
    for (let i = 0; i < cows.length; i++) {
      const c = cows[i];
      if (c.team === t && c.role !== 'gk' && !c.dismissed) {
        if (c.ctrl) human = c;
        else _tiAiV62.push(c);
      }
    }
    const old = tinfo[t], prev = old.chaser;
    let chaser = null, bestIntercept = Infinity, prevScore = Infinity;
    for (let i = 0; i < _tiAiV62.length; i++) {
      const a = _tiAiV62[i], rawDist = dBall(a);
      const runSpeed = Math.max(1.1, 2.05 * (0.92 + 0.035 * (a.tdef && a.tdef.spd || 3)) * (0.94 + 0.12 * aiTeamQuality(a)));
      const eta = clamp(rawDist / runSpeed, 0, 12);
      const predictFrames = loose && bSpd > 1.8 ? eta * 0.62 : 0;
      const px = clamp(ball.x + ball.vx * predictFrames, FX + CR, FX + FW - CR);
      const py = clamp(ball.y + ball.vy * predictFrames, FY + CR, FY + FH - CR);
      const reach = Math.hypot(px - a.x, py - a.y) / runSpeed;
      const rolePenalty = (old.poss === t && a.role === 'df') ? 0.35 : 0;
      const scoreIntercept = reach + rawDist * 0.0008 + rolePenalty;
      _tiScoreV62.push(scoreIntercept);
      if (a === prev) prevScore = scoreIntercept;
      if (scoreIntercept < bestIntercept) { bestIntercept = scoreIntercept; chaser = a; }
    }
    if (prev && prevScore <= bestIntercept + 0.8 && chaser && prev !== chaser) chaser = prev;
    if (t === 0 && ball.recvT > 0) ball.recvT--;
    if (ball.recvT > 0 && ball.recv && ball.recv.team === t && !ball.recv.ctrl && ball.recv.role !== 'gk' && lastTouch !== ball.recv) {
      for (let i = 0; i < _tiAiV62.length; i++) if (_tiAiV62[i] === ball.recv) { chaser = ball.recv; break; }
    }
    if (loose && lastTouch && lastTouch.team !== t && _tiAiV62.length) {
      if (bSpd > 4 && (ball.h || 0) < 1) {
        let bi = null, bd = 230;
        for (let i = 0; i < _tiAiV62.length; i++) {
          const a = _tiAiV62[i], d = Math.hypot(a.x - intPx, a.y - intPy);
          if (d < bd) { bd = d; bi = a; }
        }
        if (bi && aiSkill(bi) >= 1) chaser = bi;
      }
    }
    let support = null, bestSupDist = Infinity;
    for (let i = 0; i < _tiAiV62.length; i++) {
      const a = _tiAiV62[i];
      if (a === chaser) continue;
      const d = dBall(a);
      if (d < bestSupDist) { bestSupDist = d; support = a; }
    }
    if (human && chaser && dBall(human) + 30 < dBall(chaser)) { support = chaser; chaser = null; }
    if (ball.holder) chaser = null;
    const poss = lastTouch ? lastTouch.team : -1;
    let lostT = Math.max(0, (old.lostT || 0) - 1), gainT = Math.max(0, (old.gainT || 0) - 1);
    if (poss !== old.poss) {
      if (old.poss === t && poss !== -1) lostT = 100;
      if (poss === t && old.poss !== t) {
        gainT = 70;
        for (let i = 0; i < _tiAiV62.length; i++) _tiAiV62[i].decT = 0;
      }
    }
    old.chaser = chaser; old.support = support; old.human = human;
    old.poss = poss; old.lostT = lostT; old.gainT = gainT;
  }
}
const aiSkill = c => (c.team === 1 && !matchCfg.versus) ? settings.diff : 1;   // 0 лёгкая, 1 обычная, 2 сложная
// Сложность задаёт тренерский уровень ИИ, а рейтинг состава — качество его решений.
const aiTeamQuality = c => clamp((teamPower(c.tdef) - 1) / 4, 0, 1);
const aiBrain = c => clamp(aiSkill(c) + (aiTeamQuality(c) - 0.5) * 0.6, 0, 2);
const minOppDist = (c, x, y) => {
  const eng = window.CowballEngine;
  if (eng && _cowGridEntsV62.length === cows.length && cows.length) {
    const ids = eng.queryNearbyEntities(x, y, 150, _nearbyQueryBufV62);
    let m2 = 999 * 999;
    for (let k = 0; k < ids.length; k++) {
      const o = cows[ids[k]];
      if (o && o.team !== c.team && o.role !== 'gk' && !o.dismissed) {
        const dx = o.x - x, dy = o.y - y, d2 = dx * dx + dy * dy;
        if (d2 < m2) m2 = d2;
      }
    }
    if (m2 < 999 * 999) return Math.sqrt(m2);
  }
  let m2 = 999 * 999;
  for (let i = 0; i < cows.length; i++) {
    const o = cows[i];
    if (o.team !== c.team && o.role !== 'gk' && !o.dismissed) {
      const dx = o.x - x, dy = o.y - y, d2 = dx * dx + dy * dy;
      if (d2 < m2) m2 = d2;
    }
  }
  return Math.sqrt(m2);
};
function laneBlocked(c, x0, y0, x1, y1, r) {
  const sx = x1 - x0, sy = y1 - y0, L2 = sx * sx + sy * sy || 1, r2 = r * r;
  for (let i = 0; i < cows.length; i++) {
    const o = cows[i];
    if (o.team === c.team || o.role === 'gk' || o.dismissed) continue;
    const t = clamp(((o.x - x0) * sx + (o.y - y0) * sy) / L2, 0, 1);
    if (t > 0.1 && t < 0.95) {
      const dx = x0 + sx * t - o.x, dy = y0 + sy * t - o.y;
      if (dx * dx + dy * dy < r2) return true;
    }
  }
  return false;
}
const closingIntensity = () => { const window = Math.max(1, Math.min(20, settings.time * 0.2)); return clamp((window - timeLeft) / window, 0, 1); };
function tackleSteal(c, hold) {   // мяч выбит у владельца и летит вперёд, к воротам соперника
  ball.carrier = null; ball.holder = null; hold.cd = 26; hold.stum = 1; c.kickAnim = 0.7; c.tackleAnim = 1; c.kickKind = 'touch'; c.kickLeg = legSide(c); lastTouch = c;
  const tdx = hold.x - c.x, tdy = hold.y - c.y, tLen = Math.sqrt(tdx * tdx + tdy * tdy) || 1;
  const ca = Math.cos(hold.ang), sa = Math.sin(hold.ang);
  hold.ragT = 26; hold.ragMax = 26;
  hold.ragDirX = (tdx * ca - tdy * sa) / tLen;
  const locZ = (tdx * sa + tdy * ca) / tLen;
  hold.ragDirZ = Math.abs(locZ) > 0.16 ? locZ : (c.team === 0 ? 0.85 : -0.85);
  hold.vx += (tdx / tLen) * 2.4; hold.vy += (tdy / tLen) * 2.4;
  if (c) c.mSteals = (c.mSteals || 0) + 1;
  if (stats && stats.steals && c) stats.steals[c.team]++;
  if (stats && stats.passStreak) stats.passStreak[0] = stats.passStreak[1] = 0;
  if (c && c.ctrl) triggerHaptic(22);
  const [dx, dy] = normOut(ball.x - c.x, ball.y - c.y, _normTmp0V74), [gx, gy] = normOut((c.team === 0 ? FX + FW : FX) - ball.x, H / 2 - ball.y, _normTmp1V74);
  ball.vx = dx * 3.2 + gx * 3 + c.vx * 0.5; ball.vy = dy * 3.2 + gy * 3 + c.vy * 0.5; ball.hitSquash = Math.max(ball.hitSquash || 0, 0.16);
  SFX.kick(0.3, sPan(ball.x)); addShake(0.18);
  if (effParts()) { scatterGrass(c, 4, 0.06); spawnSkidV57(wx(hold.x), wz(hold.y), hold.ang, 0x3b2a19); }
}
function aiOrTackle(c, D) {
  if ((ball.h || 0) >= 1.25 || c.cd > 0) return;
  const cTr = _traitOfV72(c);
  const stealMul = cTr ? cTr.stealRadiusMul : 1;
  const hold = ball.carrier;
  if (hold && hold.team !== c.team) {
    if (dBall(c) < (CR + BR + 14) * stealMul) {
      c.cd = 26;
      const defBonus = c.utCard ? clamp(((c.utCard.def || 65) - 65) / 100, -.12, .18) : 0;
      const holdShield = hold.utCard ? clamp(((hold.utCard.phy || 65) - 65) / 160, -.1, .12) : 0;
      const holdTr = _traitOfV72(hold);
      const resistMul = holdTr ? holdTr.tackleResist : 1;
      const shieldMul = (hold.shieldT > 0 ? 0.45 : 1) * resistMul;
      if (_simNext() < clamp((0.13 + 0.035 * aiBrain(c) + defBonus - holdShield - (hold.ctrl ? 0.04 : 0)) * shieldMul, .03, .38)) tackleSteal(c, hold);
    }
    return;
  }
  if (dBall(c) < CR + BR + 4) aiAct(c, D);
}
function wallSafeDir(b, inside, goalX, out) {   // направление на ворота с отклонением от бортов: мяч не загоняют в стену
  const dst = out || _wallDirTmpV74;
  let ax = goalX - b.x, ay = H / 2 - b.y; const l = Math.sqrt(ax * ax + ay * ay) || 1; ax /= l; ay /= l;
  const m = 70; let ix = 0, iy = 0;
  if (b.y < FY + m) iy += 1 - (b.y - FY) / m; if (b.y > FY + FH - m) iy -= 1 - (FY + FH - b.y) / m;
  const endX = inside > 0 ? FX + FW : FX, dEnd = Math.abs(endX - b.x);
  if (dEnd < m && Math.abs(b.y - H / 2) > GH / 2 - 10) ix -= inside * (1 - dEnd / m);
  const vx = ax + ix * 0.9, vy = ay + iy * 0.9, vl = Math.sqrt(vx * vx + vy * vy) || 1;
  dst[0] = vx / vl; dst[1] = vy / vl;
  return dst;
}
const _dribbleOppsTmpV57 = [];
function dribbleDir(c, inside, goalX, out) {   // ведение: использует Web Worker (11x11) или выбирает безопасный коридор
  const dst = out || _dribDirTmpV74;
  const eng = window.CowballEngine;
  if (cows.length >= 10 && eng && eng.tacticalWorker && c._idxV72 !== undefined) {
    const adv = eng.tacticalWorker.getAdvice(c._idxV72);
    if (adv && Number.isFinite(adv.dribbleDx) && Number.isFinite(adv.dribbleDy)) {
      dst[0] = adv.dribbleDx; dst[1] = adv.dribbleDy;
      return dst;
    }
  }
  if (window.CowballAIV47 && typeof window.CowballAIV47.chooseDribbleHeading === 'function') {
    _dribbleOppsTmpV57.length = 0;
    for (let i = 0; i < cows.length; i++) { const o = cows[i]; if (o.team !== c.team && !o.dismissed) _dribbleOppsTmpV57.push(o); }
    const chosen = window.CowballAIV47.chooseDribbleHeading({
      x: c.x, y: c.y, goalX, goalY: H / 2,
      left: FX + CR, right: FX + FW - CR, top: FY + CR, bottom: FY + FH - CR,
      opponents: _dribbleOppsTmpV57
    });
    if (chosen && Number.isFinite(chosen.x) && Number.isFinite(chosen.y)) { dst[0] = chosen.x; dst[1] = chosen.y; return dst; }
  }
  let ax = goalX - c.x, ay = H / 2 - c.y; const al = Math.sqrt(ax * ax + ay * ay) || 1; ax /= al; ay /= al;
  let rx = 0, ry = 0;
  for (let i = 0; i < cows.length; i++) {
    const o = cows[i];
    if (o.team === c.team) continue;
    const ddx = c.x - o.x, ddy = c.y - o.y, d2 = ddx * ddx + ddy * ddy;
    if (d2 > 14400 || d2 < 0.01) continue;
    const d = Math.sqrt(d2);
    const ahead = (o.x - c.x) * inside > -20 ? 1.4 : 0.5, w = (1 - d / 120) * ahead * (o.role === 'gk' ? 0.7 : 1.4);
    rx += ddx / d * w; ry += ddy / d * w + (ddy >= 0 ? 1 : -1) * w * 0.8;
  }
  const mx = 62; if (c.y < FY + mx) ry += (1 - (c.y - FY) / mx) * 1.2; if (c.y > FY + FH - mx) ry -= (1 - (FY + FH - c.y) / mx) * 1.2;
  const endX = inside > 0 ? FX + FW : FX, dEnd = Math.abs(endX - c.x);
  if (dEnd < 90 && Math.abs(c.y - H / 2) > GH / 2 - 10) rx -= inside * (1 - dEnd / 90) * 1.2;
  const vx = ax + rx * 1.1, vy = ay + ry * 1.1, l = Math.sqrt(vx * vx + vy * vy) || 1;
  dst[0] = vx / l; dst[1] = vy / l;
  return dst;
}
function aiAct(c, D) {
  if (matchCfg && matchCfg.customMode === 'foottennis') {
    const insideFt = c.team === 0 ? 1 : -1;
    const tx = W / 2 + insideFt * (90 + _simNext() * 140), ty = clamp(H / 2 + (_simNext() - 0.5) * 180, FY + 40, FY + FH - 40);
    const [dx, dy] = normOut(tx - ball.x, ty - ball.y, _normTmp0V74);
    kickBall(c, dx, dy, 8.2 + _simNext() * 2.4, 'pass', 0.175);
    c.cd = 18;
    return;
  }
  const sk = aiBrain(c);
  if ((c.decT = (c.decT || 0) - 1) > 0) return; c.decT = 3 + (2 - sk) * 3 + (_simNext() * 3 | 0);
  const inside = c.team === 0 ? 1 : -1, goalX = c.team === 0 ? FX + FW : FX, dGoal = Math.abs(goalX - ball.x);
  const behind = inside > 0 ? c.x < ball.x + 6 : c.x > ball.x - 6, power = D.pow * (0.85 + 0.07 * c.tdef.pow);
  const quality = aiTeamQuality(c), pressure = clamp(1 - minOppDist(c, c.x, c.y) / 85, 0, 1), noiseAmp = 0.5 - 0.15 * sk;
  const closing = closingIntensity(), deficit = score[1 - c.team] - score[c.team];
  const urgency = closing * (deficit > 0 ? 0.28 : deficit === 0 ? 0.1 : -0.06), protect = closing * (deficit < 0 ? 0.16 : 0);
  let keeper = null;
  for (let i = 0; i < cows.length; i++) { const o = cows[i]; if (o.team !== c.team && o.role === 'gk' && !o.dismissed) { keeper = o; break; } }
  const y0 = H / 2 - GH * 0.34, y1 = H / 2 + GH * 0.34;
  const blk0 = laneBlocked(c, ball.x, ball.y, goalX, y0, 22), blk1 = laneBlocked(c, ball.x, ball.y, goalX, y1, 22);
  const gap0 = keeper ? Math.abs(y0 - keeper.y) : GH * 0.5, gap1 = keeper ? Math.abs(y1 - keeper.y) : GH * 0.5;
  const sc0 = clamp(gap0 / (GH * 0.5), 0, 1) * 0.34 - (blk0 ? 0.52 : 0), sc1 = clamp(gap1 / (GH * 0.5), 0, 1) * 0.34 - (blk1 ? 0.52 : 0);
  const bestShotY = sc0 >= sc1 ? y0 : y1, shotBlocked = sc0 >= sc1 ? blk0 : blk1, bestShotScore = sc0 >= sc1 ? sc0 : sc1;
  const sShoot = behind && dGoal < 470 ? (1 - dGoal / 470) * 1.05 + (shotBlocked ? -0.16 : 0.32) + bestShotScore - clamp(Math.abs(c.y - H / 2) / (H / 2), 0, 1) * 0.15 + 0.05 * sk + (D.shoot - 0.13) * 2.4 + urgency + (_simNext() - 0.5) * noiseAmp : -9;
  let sPass = -9, target = null;
  for (let mi = 0; mi < cows.length; mi++) {
    const m = cows[mi];
    if (m === c || m.team !== c.team || m.role === 'gk' || m.dismissed) continue;
    const dx = m.x - c.x, dy = m.y - c.y, d2 = dx * dx + dy * dy;
    if (d2 < 3600 || d2 > 202500) continue;
    const d = Math.sqrt(d2);
    const receiveEta = d / Math.max(4, power * 0.75);
    const receiveX = clamp(m.x + m.vx * receiveEta * 0.65, FX + CR, FX + FW - CR);
    const receiveY = clamp(m.y + m.vy * receiveEta * 0.65, FY + CR, FY + FH - CR);
    const blocked = laneBlocked(c, c.x, c.y, receiveX, receiveY, 26); if (blocked && d < 240) continue;
    const targetSpace = clamp(minOppDist(c, receiveX, receiveY) / 100, 0, 1);
    const forward = clamp((receiveX - c.x) * inside / 200, -0.5, 1);
    const s = 0.62 * targetSpace + 0.48 * forward - d / 900 + (Math.abs(goalX - receiveX) + 60 < dGoal ? 0.18 : 0) + 0.20 * pressure + urgency * forward + protect * targetSpace - (blocked ? 0.62 : 0) + (_simNext() - 0.5) * noiseAmp;
    if (s > sPass) { sPass = s; target = m; }
  }
  const aheadBlocked = minOppDist(c, c.x + inside * 70, c.y) < 45;
  const endX = inside > 0 ? FX + FW : FX, dEnd = Math.abs(endX - c.x), edgePenalty = (dEnd < 85 && Math.abs(c.y - H / 2) > GH / 2 - 8 ? 1.1 : 0) + (c.y < FY + 48 || c.y > FY + FH - 48 ? 0.45 : 0);
  let crossM = null, crossS = 0;
  if (Math.abs(c.y - H / 2) > 105 && dGoal > 70 && dGoal < 300) {
    for (let mi = 0; mi < cows.length; mi++) {
      const m = cows[mi];
      if (m === c || m.team !== c.team || m.role === 'gk' || m.dismissed || Math.abs(goalX - m.x) > 210 || Math.abs(m.y - H / 2) > 120) continue;
      const sp = clamp(minOppDist(c, m.x, m.y) / 80, 0, 1); if (sp > crossS) { crossS = sp; crossM = m; }
    }
  }
  const sCross = crossM ? 0.7 + 0.5 * crossS + urgency * 0.3 + (edgePenalty ? 0.35 : 0) : -9;
  const forwardSpace = minOppDist(c, c.x + inside * 95, c.y) / 120;
  const goalProgress = clamp((FW - dGoal) / FW, 0, 1);
  const sCarry = 0.64 + 0.30 * (1 - pressure) + 0.18 * clamp(forwardSpace, 0, 1) + 0.12 * goalProgress + urgency * 0.35 - (aheadBlocked ? 0.55 : 0) - edgePenalty + (_simNext() - 0.5) * noiseAmp;
  if (sShoot >= sPass && sShoot >= sCarry && sShoot > 0.3) {
    const aimError = D.aim * (1.0 - 0.3 * quality);
    const ay = clamp(bestShotY + (_simNext() - 0.5) * aimError, H / 2 - GH / 2 + 12, H / 2 + GH / 2 - 12);
    const sx = goalX - ball.x, sy = ay - ball.y, sm = 1 / (Math.sqrt(sx * sx + sy * sy) || 1);
    kickBall(c, sx * sm, sy * sm, power * 1.15, 'shot');
  } else if (crossM && sCross > sCarry && sCross > sShoot - 0.15) {
    const ux = crossM.x - c.x, uy = crossM.y - c.y, d = Math.sqrt(ux * ux + uy * uy) || 1; launchCross(c, ux / d, uy / d, d, 0, 0);
  } else if (target && ((pressure > 0.66 && sPass > sCarry - 0.08) || sPass > sCarry + 0.11 || (c.carryT > 110 && sPass > -0.3))) {
    const px = target.x - c.x, py = target.y - c.y, pm = 1 / (Math.sqrt(px * px + py * py) || 1); doPass(c, px * pm, py * pm);
    if (sk < 2) { const an = (_simNext() - 0.5) * (2 - sk) * 0.10, cs = Math.cos(an), sn = Math.sin(an), vx = ball.vx; ball.vx = vx * cs - ball.vy * sn; ball.vy = vx * sn + ball.vy * cs; }
  } else if (!aheadBlocked && (behind || forwardSpace > 0.22)) {
    if (ball.carrier !== c && lastTouch && lastTouch.team === c.team && lastTouch !== c) SFX.receive(sPan(ball.x));
    ball.holder = null; ball.carrier = c; ball.h = 0; ball.vh = 0; ball.vx = c.vx; ball.vy = c.vy; lastTouch = c;
    c.aiCarrySide = 0; c.decT = Math.max(c.decT || 0, 5);
  } else if (pressure > 0.6) {
    if (!doPass(c, inside, 0)) { const sx = goalX - ball.x, sy = H / 2 - ball.y, sm = 1 / (Math.sqrt(sx * sx + sy * sy) || 1); kickBall(c, sx * sm, sy * sm, power, 'kick'); }
  }
}
const _freeSpotBaseV62 = [[0, 0], [0, -50], [0, 50], [-35, 0], [35, 0], [40, -45], [40, 45]];
const _freeSpotRunV62 = [[0, 0], [0, -50], [0, 50], [-35, 0], [35, 0], [40, -45], [40, 45], [70, 0], [90, -60], [90, 60], [0, -90], [0, 90]];
function freeSpot(c, tx, ty, attacking, runner, out) {   // выбирает свободную точку без выделения массивов и с учётом карты контроля
  const inside = c.team === 0 ? 1 : -1, eng = window.CowballEngine;
  const pts = runner ? _freeSpotRunV62 : _freeSpotBaseV62;
  const best = out || _freeSpotTmpV74;
  best[0] = tx; best[1] = ty;
  let bs = -1e9;
  for (let pi = 0; pi < pts.length; pi++) {
    const da = pts[pi][0], dy = pts[pi][1];
    const x = clamp(tx + da * inside, FX + CR + 16, FX + FW - CR - 16), y = clamp(ty + dy, FY + CR + 16, FY + FH - CR - 16);
    let minMateSq = 999 * 999, minOppSq = 999 * 999, blocked = false;
    const sx = x - ball.x, sy = y - ball.y, L2 = sx * sx + sy * sy || 1;
    for (let ci = 0; ci < cows.length; ci++) {
      const o = cows[ci];
      if (o === c || o.role === 'gk' || o.dismissed) continue;
      const odx = o.x - x, ody = o.y - y, d2 = odx * odx + ody * ody;
      if (o.team === c.team) {
        if (d2 < minMateSq) minMateSq = d2;
      } else {
        if (d2 < minOppSq) minOppSq = d2;
        if (attacking && !blocked) {
          const t = clamp(((o.x - ball.x) * sx + (o.y - ball.y) * sy) / L2, 0, 1);
          if (t > 0.1 && t < 0.95) {
            const bx = ball.x + sx * t - o.x, by = ball.y + sy * t - o.y;
            if (bx * bx + by * by < 676) blocked = true;
          }
        }
      }
    }
    const dx0 = x - tx, dy0 = y - ty;
    let s = -Math.sqrt(dx0 * dx0 + dy0 * dy0) * 0.015 + Math.min(120, Math.sqrt(minMateSq)) * 0.012;
    if (attacking) {
      s += Math.min(110, Math.sqrt(minOppSq)) * 0.02 * (runner ? 1.5 : 1) + (runner ? da * 0.006 : 0);
      if (eng) s += eng.samplePitchControl(x, y) * (c.team === 0 ? 0.16 : -0.16);
      if (blocked) s -= 1.2;
    }
    if (s > bs) { bs = s; best[0] = x; best[1] = y; }
  }
  return best;
}
const _aiRunOutV71 = { x: 0, y: 0 };
const _aiRunInV71 = { x: 0, y: 0, ballX: 0, ballY: 0, goalX: 0, goalY: 0, ownGoalX: 0, homeY: 0, team: 0, role: 'fw', oppLineX: null, opponents: _dribbleOppsTmpV57, trapActive: false, pressActive: false, left: 0, right: 0, top: 0, bottom: 0 };
function shapeTarget(c, ti, inside, ownX) {   // позиция по роли и фазе игры; пересчёт раз в ~10 кадров
  if ((c.aiT = (c.aiT || 0) - 1) > 0 && c.tgt) return c.tgt;
  const tgtOut = c.tgt || (c.tgt = [0, 0]);
  const sk = aiBrain(c); c.aiT = 14 - 3 * sk;
  const u = c.home[0], v = c.home[1], span = (matchCfg.size === 11 ? 180 : 140) * fieldVisualScale, mine = ti.poss === c.team, def = ti.poss !== -1 && !mine;
  const eng = window.CowballEngine;
  if (mine && c.role !== 'gk' && c.role !== 'df' && cows.length >= 10 && eng && eng.tacticalWorker && c._idxV72 !== undefined) {
    const adv = eng.tacticalWorker.getAdvice(c._idxV72);
    if (adv && Number.isFinite(adv.runX) && Number.isFinite(adv.runY)) {
      tgtOut[0] = clamp(adv.runX, FX + CR + 16, FX + FW - CR - 16);
      tgtOut[1] = clamp(adv.runY, FY + CR + 16, FY + FH - CR - 16);
      return tgtOut;
    }
  }
  const trapOn = c.team === 0 && (matchCfg.liveTrapT || 0) > 0;
  const pressOn = c.team === 0 && (matchCfg.livePressT || 0) > 0;
  const aiApi = window.CowballAIV47;
  if (aiApi && (mine || def) && c.role !== 'gk') {
    _dribbleOppsTmpV57.length = 0;
    let oppLine = inside > 0 ? FX : FX + FW;
    for (let i = 0; i < cows.length; i++) {
      const o = cows[i];
      if (!o || o.team === c.team || o.role === 'gk' || o.dismissed) continue;
      _dribbleOppsTmpV57.push(o);
      if (inside > 0 ? o.x > oppLine : o.x < oppLine) oppLine = o.x;
    }
    _aiRunInV71.x = c.x; _aiRunInV71.y = c.y;
    _aiRunInV71.ballX = ball.x; _aiRunInV71.ballY = ball.y;
    _aiRunInV71.goalX = c.team === 0 ? FX + FW : FX; _aiRunInV71.goalY = H / 2;
    _aiRunInV71.ownGoalX = ownX;
    _aiRunInV71.homeY = H / 2 + v * span;
    _aiRunInV71.team = c.team; _aiRunInV71.role = c.role;
    _aiRunInV71.oppLineX = _dribbleOppsTmpV57.length ? oppLine : null;
    _aiRunInV71.trapActive = trapOn; _aiRunInV71.pressActive = pressOn;
    _aiRunInV71.left = FX; _aiRunInV71.right = FX + FW; _aiRunInV71.top = FY; _aiRunInV71.bottom = FY + FH;
    if (mine && c.role !== 'df' && typeof aiApi.chooseOffBallRun === 'function') {
      const runPt = aiApi.chooseOffBallRun(_aiRunInV71, _aiRunOutV71);
      if (runPt) return freeSpot(c, runPt.x, runPt.y, true, c.role === 'fw', tgtOut);
    } else if (def && typeof aiApi.chooseDefensiveShift === 'function') {
      const shPt = aiApi.chooseDefensiveShift(_aiRunInV71, _aiRunOutV71);
      if (shPt) return freeSpot(c, shPt.x, shPt.y, false, false, tgtOut);
    }
  }
  const aBall = (ball.x - ownX) * inside, aBase = 30 + u * 320 + clamp(aBall - FW / 2, -210, 210) * 0.09 * (0.35 + u);
  let a = aBase, y = H / 2 + v * span * (def ? 0.82 : 1) + (ball.y - H / 2) * 0.12;   // в обороне линия сжимается
  if (c.role === 'df') a = mine ? aBase + 70 : (def ? Math.min(aBase, aBall - 55) : aBase);          // защитник: вперёд при атаке, за мяч при обороне
  else if (c.role === 'mf') a = mine ? aBase + 60 : (def ? Math.min(aBase, aBall - 30) : aBase);
  else if (mine) a = Math.max(aBase, Math.min(aBall + 70 + (ti.gainT > 0 ? 50 : 0), FW - 60));                                // нападающий: выходит вперёд мяча под передачу
  { const st = c.team === 0 ? matchCfg.style : matchCfg.styleB, so = st === 'att' ? 40 : st === 'def' ? -40 : st === 'ctr' ? (mine ? 65 : -52) : 0; a += so * (c.role === 'fw' ? 0.5 : 1); }   // стиль игры сдвигает линии
  if (trapOn && def) a += c.role === 'df' ? 68 : 42;
  if (pressOn && def) a += 52;
  a = clamp(a, 30, FW - 40);
  if (mine) {   // атака: нападающие занимают позиции в штрафной (ближняя/дальняя штанга), крайние игроки растягивают оборону
    if (c.role === 'fw' && aBall > FW * 0.5) { a = FW - 85 - ((c.lk || 0) % 3) * 28; y = H / 2 + ((c.lk || 0) % 2 ? 1 : -1) * (35 + ((c.lk || 0) % 3) * 28); }
    else if (Math.abs(v) >= 0.5) { y = H / 2 + Math.sign(v) * (H / 2 - 75); a = Math.max(a, aBall - 20); }
  }
  if (def && c.role !== 'fw') {   // опека ближайшего соперника, оставаясь между ним и своими воротами
    let opp = null, odSq = (100 + 30 * sk);
    odSq *= odSq;
    const refX = ownX + inside * a;
    for (let i = 0; i < cows.length; i++) {
      const o = cows[i];
      if (o.team === c.team || o.role === 'gk') continue;
      const dx = o.x - refX, dy = o.y - y, dSq = dx * dx + dy * dy;
      if (dSq < odSq) { odSq = dSq; opp = o; }
    }
    if (opp) { y = lerp(y, opp.y, 0.55 + 0.08 * sk); a = Math.max(30, Math.min(a, (opp.x - ownX) * inside - 25)); }
  }
  return freeSpot(c, ownX + inside * a, y, mine && c.role !== 'df', mine && c.role === 'fw', tgtOut);
}
function fieldAI(c, dt = 1) {
  const dIdx = _effDiffV72();
  const D = DIFF[dIdx] || DIFF[settings.diff], T = c.tdef, inside = c.team === 0 ? 1 : -1, goalX = c.team === 0 ? FX + FW : FX, ownX = c.team === 0 ? FX : FX + FW;
  const quality = aiTeamQuality(c);
  const speed = (c.team === 1 && !matchCfg.versus ? D.spd : 2.05) * (0.92 + 0.035 * T.spd) * (0.94 + 0.12 * quality) * (c.speedBoost > 0 ? 1.22 : 1);
  const ti = tinfo[c.team], dB = dBall(c), retreat = c.wait > 0 || ballStuck > 22;
  const pressBoost = c.team === 0 && (matchCfg.livePressT || 0) > 0;
  if (ball.carrier !== c) c.carryT = 0; else c.carryT = (c.carryT || 0) + dt;
  let tx, ty;
  if (!retreat && ball.carrier === c && !c.ctrl) {
    const dd = dribbleDir(c, inside, goalX, _dribDirTmpV74); tx = c.x + dd[0] * 90; ty = c.y + dd[1] * 90;
    if (dB < CR + BR + 38 && c.cd <= 0) aiAct(c, D);
  } else if (!retreat && (c.giveGoT || 0) > 0 && ti.chaser !== c) {
    // 1-2 Give-and-go sprint: burst forward into open attacking half-space channel.
    const laneY = clamp(c.home && Math.abs(c.home[1]) > 0.2 ? H / 2 + Math.sign(c.home[1]) * 110 : c.y, FY + 32, FY + FH - 32);
    const targetX = clamp(c.x + inside * 135, FX + 34, FX + FW - 34);
    const p = freeSpot(c, targetX, laneY, true, true, _freeSpotTmpV74);
    tx = p[0]; ty = p[1];
  } else if (!retreat && ti.chaser === c) {
    const [gx, gy] = wallSafeDir(ball, inside, goalX, _wallDirTmpV74);
    const bSpd = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
    const lead = clamp(dB / Math.max(4, speed + bSpd), 0, 5);
    const pk = 0.85 + 0.32 * dIdx;
    tx = ball.x + clamp(ball.vx * lead * pk, -95, 95) - gx * 24;
    ty = ball.y + clamp(ball.vy * lead * pk, -95, 95) - gy * 24;
    if (dB < 42) { tx = ball.x; ty = ball.y; }
    aiOrTackle(c, D);
  } else if (!retreat && ti.support === c) {
    if (settings.crossRun && ball.crossT > 0 && ball.crossTeam === c.team && c.role !== 'df') {
      const runX = clamp(ball.x + inside * (c.role === 'fw' ? 76 : 48), FX + CR + 20, FX + FW - CR - 20);
      const runY = clamp(ball.y + (c.home[1] || 0) * 34, FY + CR + 20, FY + FH - CR - 20);
      const p = freeSpot(c, runX, runY, true, c.role === 'fw', _freeSpotTmpV74); tx = p[0]; ty = p[1];
    } else if (ti.poss === c.team) { const p = freeSpot(c, ball.x + inside * 115, clamp(ball.y + (ball.y > H / 2 ? -70 : 70), FY + 40, FY + FH - 40), true, false, _freeSpotTmpV74); tx = p[0]; ty = p[1]; }   // открывается под пас
    else if (pressBoost || ti.lostT > 0 || (aiBrain(c) >= 2 && (ball.x - ownX) * inside < 260)) { tx = ball.x - inside * 24; ty = ball.y; aiOrTackle(c, D); }   // контрпрессинг / высокий прессинг
    else { tx = ball.x - inside * 90; ty = lerp(ball.y, H / 2, 0.4); }                                                                                                    // страхует преследователя
  } else {
    const p = shapeTarget(c, ti, inside, ownX); tx = p[0]; ty = p[1];
  }
  if (!retreat && ball.carrier && ball.carrier.team !== c.team && ti.chaser !== c) aiOrTackle(c, D);   // любой защитник рядом может отобрать мяч
  const def = ti.poss !== -1 && ti.poss !== c.team;
  const stTeam = c.team === 0 ? matchCfg.style : matchCfg.styleB;
  c.recov = def && c.role !== 'fw' && ti.chaser !== c && ((c.x - ownX) * inside > (ball.x - ownX) * inside + 20 || ti.lostT > 0);   // бежит назад быстрее
  c.rush = (c.giveGoT || 0) > 0 || pressBoost || (ti.gainT > 0 && (c.role === 'fw' || stTeam === 'ctr'));
  const runoffX = Math.max(CR * 3, 70 * fieldVisualScale), runoffY = Math.max(CR * 3, 55 * fieldVisualScale);
  tx = clamp(tx, FX - runoffX, FX + FW + runoffX); ty = clamp(ty, FY - runoffY, FY + FH + runoffY);
  const tdx = tx - c.x, tdy = ty - c.y, tDist = Math.sqrt(tdx * tdx + tdy * tdy);
  const invT = 1 / (tDist || 1), dx = tdx * invT, dy = tdy * invT, k = Math.min(1, tDist / 20);
  const rushMul = (c.giveGoT || 0) > 0 ? 1.18 : pressBoost ? 1.14 : c.rush ? (stTeam === 'ctr' ? 1.15 : 1.08) : 1;
  return { ix: dx * k, iy: dy * k, speed: speed * (c.recov ? 1.12 : rushMul) };
}

// ================== Вратари ==================
function keeperSkill(c) {
  const base = c.team === 1 && !matchCfg.versus ? (DIFF[_effDiffV72()] || DIFF[settings.diff]).gk : 0.52;
  const teamSkill = base * (0.62 + 0.045 * c.tdef.def);
  const utSkill = c.utCard && c.role === 'gk' ? 0.30 + 0.70 * clamp((c.utCard.gk || c.utCard.rating || 65) / 100, 0.25, 0.99) : 1;
  return clamp(teamSkill * utSkill, 0.22, 0.62);
}
function keeperAI(c) {
  const inside = c.team === 0 ? 1 : -1, ownX = c.team === 0 ? FX : FX + FW, gy = H / 2;
  const skill = keeperSkill(c);
  if (ball.holder === c) return { ix: 0, iy: 0, speed: 0 };
  const p0 = !matchCfg.versus && c.team === 0 && !c.ctrl ? players[0] : null;
  if (p0 && p0.input && p0.input.gkRush && dBall(c) < 300) {
    const [rx, ry] = normOut(ball.x - c.x, ball.y - c.y, _normTmp0V74);
    return { ix: rx, iy: ry, speed: 2.38 * (0.94 + 0.045 * c.tdef.def) };
  }
  const sp = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy), ballDist = Math.abs(ball.x - ownX);
  // 42: следит за мячом с небольшим запаздыванием (чем слабее вратарь, тем больше)
  if (c.trkX === undefined) { c.trkX = ball.x; c.trkY = ball.y; }
  const lag = clamp(0.30 - 0.22 * skill, 0.12, 0.28); c.trkX += (ball.x - c.trkX) * lag; c.trkY += (ball.y - c.trkY) * lag;
  // 41: стоит на дуге между центром ворот и мячом; чем дальше мяч, тем ближе к линии
  const vx = (c.trkX - ownX) * inside, vy = c.trkY - gy, d = Math.sqrt(vx * vx + vy * vy) || 1;
  let r = clamp(18 + d * 0.11, 22, 64);
  let odSq = 999 * 999;
  for (let i = 0; i < cows.length; i++) {
    const o = cows[i];
    if (o.team !== c.team && o.role !== 'gk') {
      const dx = o.x - ball.x, dy = o.y - ball.y, d2 = dx * dx + dy * dy;
      if (d2 < odSq) odSq = d2;
    }
  }
  const od = Math.sqrt(odSq);
  const kdx = c.x - ball.x, kdy = c.y - ball.y, kd = Math.sqrt(kdx * kdx + kdy * kdy);
  if (od < 45 && ballDist > 48 && ballDist < 235 && sp < 6.5) r += clamp((235 - ballDist) * 0.24, 0, 42) * (0.45 + skill);   // 48: выход навстречу 1v1, плавно сужает угол обстрела
  let tx = ownX + inside * Math.max(14, r * vx / d), ty = clamp(gy + r * vy / d, gy - GH / 2 + 12, gy + GH / 2 - 12);
  // предсказание удара по воротам с учётом баллистики ветра и подкрутки
  if (ball.vx * -inside > 1.0 && c.diveT <= 0) {
    const t = (ownX - ball.x) / ball.vx;
    if (t > 0 && t < 70) {
      const curveShift = (ball.curve || 0) * t * t * 0.28;
      const rawPredY = (_ballPredV62 && _ballPredV62.goalArrivalSide === c.team && _ballPredV62.goalArrivalY !== null)
        ? _ballPredV62.goalArrivalY
        : (ball.y + ball.vy * t * 0.9 + curveShift);
      const predY = rawPredY, onTarget = Math.abs(predY - gy) < GH / 2 + 4, py = clamp(predY, gy - GH / 2 + 10, gy + GH / 2 - 10);
      if (onTarget) {
        ty = lerp(ty, py, 0.35 + 0.6 * skill); tx = ownX + inside * 20;
        // 43-45: бросок только при опасном ударе в створ, если успевает, с учётом скорости и реакции
        const need = Math.abs(py - c.y), react = (1 - skill) * 12, reach = 3.4 * Math.max(0, t - react) + 22;
        if (sp > 6.5 && t > 3 && t < 26 && need > 24 && (c.diveCd || 0) <= 0 && (need < reach * 1.25 || _simNext() < 0.2)) {
          c.diveT = 26; c.diveDir = Math.sign(py - c.y) || 1; c.diveY = py; c.diveCd = 70; c.vy += c.diveDir * 3;
          if (cbMatchVfxV78 && effParts()) {
            const wD = (curEnv && curEnv.weather) || settings.weather;
            const sD = wD === 'snow' || settings.stadium === 'winter';
            cbMatchVfxV78.spawnClods(wx(c.x), wz(c.y), 0, -c.diveDir, 6, sD);
            if (wD === 'rain' || sD) cbMatchVfxV78.spawnSpray(wx(c.x), 0.1, wz(c.y), 0, -c.diveDir * 0.14, 5, sD);
          }
        }
      }
    }
  }
  if (c.diveT > 0 && c.diveY !== undefined) { tx = ownX + inside * 20; ty = c.diveY; }
  else {
    const inBox = ballDist < 100 && Math.abs(ball.y - gy) < 105;
    if (inBox && sp < 5 && !ball.holder) { tx = ball.x; ty = ball.y; }
    else if (!ball.holder && sp < 8 && ballDist < 190 && Math.abs(ball.y - gy) < 135 && kd < od - 10 && (ball.h || 0) < 1.2) { tx = ball.x; ty = ball.y; }   // 48: выбегает на свободный мяч
  }
  // 49: не застревает и не уходит за пределы зоны
  tx = clamp(tx, Math.min(ownX + inside * 10, ownX + inside * 160), Math.max(ownX + inside * 10, ownX + inside * 160)); ty = clamp(ty, gy - GH / 2 - 40, gy + GH / 2 + 40);
  const dxRaw = tx - c.x, dyRaw = ty - c.y, dist = Math.sqrt(dxRaw * dxRaw + dyRaw * dyRaw);
  if (c.vx * c.vx + c.vy * c.vy < 0.0064 && dist > 14 && c.diveT <= 0) c.gkStill = (c.gkStill || 0) + 1; else c.gkStill = 0;
  const invD = 1 / (dist || 1), ux = dxRaw * invD, uy = dyRaw * invD;
  if (c.gkStill > 45) { c.vx += ux * 2; c.vy += uy * 2; c.gkStill = 0; }
  const k = c.diveT > 0 ? (dist > 6 ? 1 : dist / 6) : Math.min(1, dist / 14);
  const base = c.diveT > 0 ? 3.6 + 1.2 * skill : (1.85 + 0.055 * c.tdef.def) * (dist > 60 ? 1.15 : 1);
  return { ix: ux * k, iy: uy * k, speed: base * (c.getUp > 0 ? 0.45 : 1) };
}
function keeperTouch(c) {
  const sp = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy), inside = c.team === 0 ? 1 : -1;
  c.mSaves = (c.mSaves || 0) + 1;
  if (matchCfg && matchCfg.customMode === 'gkSurvival' && c.team === 0 && ball._gkWaveShotV72) {
    ball._gkWaveShotV72 = false;
    _gkSaves++;
    score[0] = _gkSaves;
    SFX.save(sPan(ball.x)); SFX.cheer(0.38, 1.5); say('save');
  } else if (ball.onTarget > 0 && ball.shotSide !== c.team) { stats.saves[c.team]++; SFX.save(sPan(ball.x)); say('save'); ball.onTarget = 0; SFX.cheer(0.35, 1.8); }
  const skill = keeperSkill(c), high = (ball.h || 0) > 0.9;
  const wetSlip = grassShaderUniformsV61 && grassShaderUniformsV61.uWetness ? grassShaderUniformsV61.uWetness.value * 0.24 : 0;
  const catchP = clamp(1.05 - sp / 17, 0.06, 0.9) * (0.50 + 0.55 * skill) * (high ? 0.50 : 1) * (c.diveT > 0 ? 0.92 : 1) * (1 - wetSlip);   // шанс зависит от силы удара, влажности и уровня вратаря
  const holdDur = (!matchCfg.versus && c.team === 0) ? (matchCfg.customMode === 'gkSurvival' ? 60 : 210) : (matchCfg.versus ? 180 : 55);
  if ((ball.h || 0) < 1.4 && _simNext() < catchP) { ball.holder = c; c.hold = holdDur; c.cd = 10; SFX.glove(sPan(ball.x)); }
  else {   // реалистичное отбивание в сторону фланга / углового, уводя мяч из центра штрафной
    const side = Math.sign(ball.y - H / 2) || (_simNext() < 0.5 ? -1 : 1);
    const [dx, dy] = normOut(inside * 0.36, side * (c.diveT > 0 ? 1.48 : 1.18), _normTmp0V74);
    const out = clamp(sp * (0.58 + wetSlip * 0.22), 5.4, 12.2);
    ball.vx = dx * out; ball.vy = dy * out; ball.vh = Math.max(ball.vh || 0, 0.06);
    c.cd = 22; c.kickAnim = 1; c.kickKind = 'kick'; c.kickLeg = 0; lastTouch = c;
  }
  if (effParts() && cbMatchVfxV78 && sp > 6.5) {
    const gxK = wx(ball.x), gzK = wz(ball.y), gyK = Math.max(0.2, ball.h || 0);
    if (sp > 7.5) cbMatchVfxV78.spawnShockwave(gxK, gyK, gzK, 0x38bdf8, 2.2, 18);
    const wGk = (curEnv && curEnv.weather) || settings.weather;
    const isSnowGk = wGk === 'snow' || settings.stadium === 'winter';
    if (isSnowGk || wGk === 'rain') cbMatchVfxV78.spawnSpray(gxK, gyK, gzK, inside * 0.16, 0, 6, isSnowGk);
    else cbMatchVfxV78.spawnChalkDust(gxK, gzK, 5);
  }
}
function releaseKeeper(h) {
  ball.holder = null; h.cd = 0; const inside = h.team === 0 ? 1 : -1;
  let best = null, bs = -Infinity;
  for (let i = 0; i < cows.length; i++) {
    const m = cows[i];
    if (m.team !== h.team || m.role === 'gk' || m.dismissed) continue;
    const dx = m.x - h.x, dy = m.y - h.y, d2 = dx * dx + dy * dy;
    if (d2 < 2500 || d2 > 270400) continue;
    const d = Math.sqrt(d2);
    const open = clamp(minOppDist(h, m.x, m.y) / 110, 0, 1);
    const fwd = clamp((m.x - h.x) * inside / 220, -0.2, 1.2);
    const lanePenalty = laneBlocked(h, h.x, h.y, m.x, m.y, CR + 12) ? 0.55 : 0;
    const sc = open * 1.15 + fwd * 0.85 - d / 950 - lanePenalty;
    if (sc > bs) { bs = sc; best = m; }
  }
  if (best) {
    const rx = best.x - h.x, ry = best.y - h.y, dist = Math.sqrt(rx * rx + ry * ry), inv = 1 / (dist || 1);
    const dx = rx * inv, dy = ry * inv;
    if (!doPass(h, dx, dy, dist > 260)) kickBall(h, dx, dy, 8.8, 'pass', 0.12);
  } else {
    doPass(h, inside, (_simNext() - 0.5) * 0.6);
  }
  h.cd = 20;
}

// ================== Физика ==================
const _colPairLastAtV60 = new Map();
let _colHitT0V60 = -1e9, _colHitT1V60 = -1e9, _colLastGlobalAtV60 = -1e9;
function computeBodyImpactV60(vn, relSpd) {
  if (!Number.isFinite(vn) || !Number.isFinite(relSpd)) return 0;
  const app = -vn;
  if (app > 1.15) return clamp((app - 1.15) / 3.4, 0.16, 0.92);
  if (relSpd > 2.55 && app > 0.35) return clamp((relSpd - 2.3) / 6.0, 0.12, 0.32);
  return 0;
}
function canTriggerColSfxV60(a, b, nowMs, strength) {
  if (!(strength > 0) || !Number.isFinite(nowMs)) return false;
  if (nowMs - _colLastGlobalAtV60 < 95) return false;
  const ia = a.id ?? cows.indexOf(a), ib = b.id ?? cows.indexOf(b);
  const key = ia < ib ? ((ia << 10) | ib) : ((ib << 10) | ia);
  const prev = _colPairLastAtV60.get(key);
  if (prev !== undefined && nowMs - prev < 260) return false;
  const cut = nowMs - 240;
  if (_colHitT0V60 > cut && _colHitT1V60 > cut) return false;
  _colLastGlobalAtV60 = nowMs;
  _colPairLastAtV60.set(key, nowMs);
  _colHitT0V60 = _colHitT1V60;
  _colHitT1V60 = nowMs;
  if (_colPairLastAtV60.size > 160) {
    for (const [k, t] of _colPairLastAtV60) if (nowMs - t > 1040) _colPairLastAtV60.delete(k);
  }
  return true;
}
function collide() {
  const eb = effBR(), eng = window.CowballEngine, useGrid = !!(eng && _cowGridEntsV62.length === cows.length && cows.length);
  const physFT = window.CowballPhysicsV47;
  if (!ball.holder && (ball.h || 0) < 1.15) {
    const bList = useGrid ? eng.queryNearbyEntities(ball.x, ball.y, CR + eb + 18, _nearbyQueryBufV62) : null;
    const bLen = bList ? bList.length : cows.length;
    for (let bi = 0; bi < bLen; bi++) {
      if (ball.holder) break;
      const c = bList ? cows[bList[bi]] : cows[bi];
      if (!c) continue;
      const dx = ball.x - c.x, dy = ball.y - c.y, m = CR + eb + (c.role === 'gk' && c.diveT > 0 ? 9 : 0), d2 = dx * dx + dy * dy;
      if (d2 < m * m && d2 > 1e-6) {
        const d = Math.sqrt(d2);
        if (ball.carrier && ball.carrier.team !== c.team) { ball.carrier = null; if (stats && stats.passStreak) stats.passStreak[1 - c.team] = 0; }
        const nx = dx / d, ny = dy / d; ball.x += nx * (m - d); ball.y += ny * (m - d);
        if (c.role === 'gk' && c.cd <= 0) { keeperTouch(c); return; }
        const bSpd2 = ball.vx * ball.vx + ball.vy * ball.vy;
        let aerialHandled = false;
        if ((ball.h || 0) >= 0.35 && c.role !== 'gk' && c.cd <= 0 && physFT && typeof physFT.computeAerialDeflection === 'function') {
          const wantHead = (ball.h || 0) >= 0.86 || (c.ctrl && c.ctrl.input && (c.ctrl.input.kick || c.ctrl.input.pass)) || bSpd2 >= 144;
          const dirX = c.ctrl && c.ctrl.input && Math.hypot(c.ctrl.input.x, c.ctrl.input.y) > 0.2 ? c.ctrl.input.x : Math.cos(c.ang);
          const dirY = c.ctrl && c.ctrl.input && Math.hypot(c.ctrl.input.x, c.ctrl.input.y) > 0.2 ? c.ctrl.input.y : -Math.sin(c.ang);
          const phyStat = c.utCard ? (c.utCard.phy || 70) : (68 + (((c.tdef && c.tdef.pow) || 3) - 3) * 4);
          const ad = physFT.computeAerialDeflection(ball.vx, ball.vy, ball.vh || 0, ball.h || 0, c.vx, c.vy, dirX, dirY, wantHead, phyStat, _aerialOutV75);
          ball.vx = ad.vx; ball.vy = ad.vy; ball.vh = ad.vh; ball.h = ad.h;
          if (wantHead) { c.headAnim = 1; ball.hitSquash = Math.max(ball.hitSquash || 0, 0.18); SFX.kick(0.32, sPan(ball.x)); }
          else { c.chestAnim = 1; ball.hitSquash = Math.max(ball.hitSquash || 0, 0.14); SFX.receive(sPan(ball.x)); }
          aerialHandled = true;
        } else if ((ball.h || 0) >= 0.92) { c.headAnim = 1; ball.hitSquash = Math.max(ball.hitSquash || 0, 0.18); }
        else if ((ball.h || 0) >= 0.35 && c.role !== 'gk' && bSpd2 < 156.25) {
          c.chestAnim = 1; ball.vh = Math.min(ball.vh || 0, 0.02); ball.h = Math.max(0.05, ball.h * 0.45);
          ball.hitSquash = Math.max(ball.hitSquash || 0, 0.14);
        } else if ((ball.h || 0) > 0.35) { c.headAnim = 1; ball.hitSquash = Math.max(ball.hitSquash || 0, 0.16); }
        const rel = (ball.vx - c.vx) * nx + (ball.vy - c.vy) * ny;
        if (!aerialHandled && rel < 0) {
          const cTr = _traitOfV72(c);
          if (c.role !== 'gk' && c.cd <= 0 && cTr && cTr.cleanFirstTouch) {
            ball.vx = c.vx * 0.92 + nx * 0.16; ball.vy = c.vy * 0.92 + ny * 0.16;
          } else if (c.role !== 'gk' && c.cd <= 0 && physFT && typeof physFT.computeFirstTouch === 'function') {
            const cSpr = !!(c.ctrl && c.ctrl.input && c.ctrl.input.sprint);
            const ftSkill = c.utCard ? Math.round((c.utCard.dri || 70) * 0.6 + (c.utCard.pas || 70) * 0.4) : (70 + (((c.tdef && c.tdef.spd) || 3) - 3) * 3);
            const ft = physFT.computeFirstTouch(ball.vx, ball.vy, c.vx, c.vy, Math.cos(c.ang), -Math.sin(c.ang), cSpr, ftSkill, _firstTouchV70);
            ball.vx = ft.vx + nx * 0.18; ball.vy = ft.vy + ny * 0.18;
          } else if (!c.ctrl && c.role !== 'gk' && c.cd <= 0 && (ball.vx - c.vx) * (ball.vx - c.vx) + (ball.vy - c.vy) * (ball.vy - c.vy) < 121) {
            ball.vx += (c.vx - ball.vx) * 0.6 + nx * 0.25; ball.vy += (c.vy - ball.vy) * 0.6 + ny * 0.25;
          } else {
            const restitution = c.role === 'gk' ? 0.5 : 0.06;
            const impulse = -(1 + restitution) * rel;
            ball.vx += impulse * nx; ball.vy += impulse * ny;
          }
        }
        if (stats && stats.passStreak && lastTouch && lastTouch.team !== c.team) stats.passStreak[1 - c.team] = 0;
        lastTouch = c; if (ball.onTarget > 0 && c.team === ball.shotSide) ball.onTarget = Math.min(ball.onTarget, 20);
      }
    }
  }
  const nowColMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const cRad = CR * 2 + 4;
  const mCow = CR * 2, mCowSq = mCow * mCow;
  const handleBodyPair = (a, b) => {
    const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
    if (d2 >= mCowSq || d2 <= 1e-6) return;
    const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, rvx = b.vx - a.vx, rvy = b.vy - a.vy, vn = rvx * nx + rvy * ny, relSpd = Math.sqrt(rvx * rvx + rvy * rvy);
    const ma = 0.85 + ((a.tdef && a.tdef.pow) || 3) * 0.07 + (((a.utCard && a.utCard.phy) || 70) - 70) * 0.0022;
    const mb = 0.85 + ((b.tdef && b.tdef.pow) || 3) * 0.07 + (((b.utCard && b.utCard.phy) || 70) - 70) * 0.0022;
    let colImpact = computeBodyImpactV60(vn, relSpd);
    if (physFT && typeof physFT.resolveBodyDuel === 'function') {
      const duel = physFT.resolveBodyDuel(a.vx, a.vy, ma, b.vx, b.vy, mb, nx, ny, a.shieldT > 0, b.shieldT > 0, _bodyDuelOutV75);
      colImpact = duel.impact;
      if (vn < 0) {
        a.vx += duel.impAx; a.vy += duel.impAy;
        b.vx += duel.impBx; b.vy += duel.impBy;
      }
      if (colImpact > 0.42) {
        const aTr = _traitOfV72(a), bTr = _traitOfV72(b);
        const aResist = aTr && aTr.tackleResist < 1 ? (_simNext() > aTr.tackleResist) : false;
        const bResist = bTr && bTr.tackleResist < 1 ? (_simNext() > bTr.tackleResist) : false;
        if (!aResist && duel.stumbleA > 0.36 && !(a.ragT > 6) && a.role !== 'gk') {
          const hitA = clamp(Math.round(14 + duel.stumbleA * 14), 14, 28);
          const ca = Math.cos(a.ang), sa = Math.sin(a.ang);
          a.ragT = hitA; a.ragMax = hitA; a.ragDirX = -(nx * ca - ny * sa); a.ragDirZ = -(nx * sa + ny * ca);
          a.cd = Math.max(a.cd || 0, 14); if (ball.carrier === a) ball.carrier = null;
        }
        if (!bResist && duel.stumbleB > 0.36 && !(b.ragT > 6) && b.role !== 'gk') {
          const hitB = clamp(Math.round(14 + duel.stumbleB * 14), 14, 28);
          const cb = Math.cos(b.ang), sb = Math.sin(b.ang);
          b.ragT = hitB; b.ragMax = hitB; b.ragDirX = nx * cb - ny * sb; b.ragDirZ = nx * sb + ny * cb;
          b.cd = Math.max(b.cd || 0, 14); if (ball.carrier === b) ball.carrier = null;
        }
      }
    } else if (vn < 0) {
      const invSum = 1 / (ma + mb);
      const imp = -1.24 * vn;
      a.vx -= imp * mb * invSum * nx; a.vy -= imp * mb * invSum * ny;
      b.vx += imp * ma * invSum * nx; b.vy += imp * ma * invSum * ny;
    }
    if (colImpact > 0 && !(a.stum > 0.2) && !(b.stum > 0.2)) {
      a.stum = b.stum = 1;
      if (canTriggerColSfxV60(a, b, nowColMs, colImpact)) SFX.bodyHit(sPan((a.x + b.x) * 0.5), colImpact);
      if (effParts() && colImpact > 0.22) {
        scatterGrass(a, 2, 0.04); scatterGrass(b, 2, 0.04);
        if (cbMatchVfxV78 && colImpact > 0.36) {
          const wNowC = (curEnv && curEnv.weather) || settings.weather;
          cbMatchVfxV78.spawnClods(wx((a.x + b.x) * 0.5), wz((a.y + b.y) * 0.5), nx, ny, 4, wNowC === 'snow' || settings.stadium === 'winter');
          cbMatchVfxV78.spawnShockwave(wx((a.x + b.x) * 0.5), 0.05, wz((a.y + b.y) * 0.5), 0xfbbf24, 1.5, 14);
        }
      }
    }
    const p = (mCow - d) * 0.52; a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p;
  };
  for (let i = 0; i < cows.length; i++) {
    const a = cows[i];
    if (useGrid) {
      const nList = eng.queryNearbyEntities(a.x, a.y, cRad, _nearbyQueryBufV62);
      for (let ni = 0; ni < nList.length; ni++) { const j = nList[ni]; if (j > i) handleBodyPair(a, cows[j]); }
    } else {
      for (let j = i + 1; j < cows.length; j++) handleBodyPair(a, cows[j]);
    }
  }
}
function popBall() {
  const sx = ball.x < W / 2 ? 1 : -1, sy = ball.y < H / 2 ? 1 : -1, [dx, dy] = normOut(sx + (_simNext() - 0.5) * 0.4, sy * 0.8 + (_simNext() - 0.5) * 0.4, _normTmp0V74);
  ball.vx = dx * 7.5; ball.vy = dy * 7.5; ballStuck = 0;
  for (let i = 0; i < cows.length; i++) {
    const c = cows[i], cx = c.x - ball.x, cy = c.y - ball.y;
    if (cx * cx + cy * cy < 14400) {
      const [ax, ay] = normOut(cx, cy, _normTmp1V74);
      c.vx += ax * 3; c.vy += ay * 3;
      if (!c.ctrl) c.wait = 80;
    }
  }
  SFX.kick(0.4, 0); say('corner');
}
function hitGoalFrameV57(gi, intensity = 1) {
  const f = goalFramesV57[gi]; if (!f) return;
  f.hitT = Math.max(f.hitT || 0, clamp(intensity, 0.4, 1.4));
  if (f.mat && f.mat.emissive) { f.mat.emissive.setHex(0xffd25a); f.mat.emissiveIntensity = 0.85; }
}
function wallPost(sp) {
  if (sp > 5 && Math.abs(Math.abs(ball.y - H / 2) - GH / 2) < effBR() + 4) {
    SFX.post(sPan(ball.x)); say('post'); SFX.ooh(); triggerHaptic(32);
    if (effParts() && cbMatchVfxV78) {
      cbMatchVfxV78.spawnPostSparks(wx(ball.x), clamp((ball.h || 0) + BRW, 0.35, 2.42), wz(ball.y), 0xffd25a);
    }
  }
}
function awardFootTennisPointV72(winTeam, reason) {
  if (state !== 'play' || !matchCfg || matchCfg.customMode !== 'foottennis') return;
  score[winTeam]++;
  matchCfg._ftServe = winTeam;
  lastScorer = winTeam; goalT = 0; goalFx = 0;
  SFX.whistle(0.45); SFX.cheer(0.55, 2.2);
  say(reason || 'Очко!', true);
  if (score[0] >= 7 || score[1] >= 7) {
    bannerEl().innerHTML = `<div class="gb" style="--tc:${hex(sideKit[winTeam])}"><div><div class="gt">${winTeam === 0 ? 'ПОБЕДА!' : 'МАТЧ ОКОНЧЕН'}</div><div class="gs">${sideTeam[0].name} ${score[0]} : ${score[1]} ${sideTeam[1].name}</div></div></div>`;
    endMatch();
    return;
  }
  bannerEl().innerHTML = `<div class="gb s" style="--tc:${hex(sideKit[winTeam])}"><div><div class="gt">ОЧКО · ${sideTeam[winTeam].code}</div><div class="gs">${cbEsc(reason || '')} · ${score[0]} : ${score[1]}</div></div></div>`;
  resetPositions();
  beginReady(false);
}
function cowballCheckOutV24(prevX=ball.x,prevY=ball.y) {
  if (state !== 'play' || ruleModalState) return false;
  const eb = effBR();
  const L=FX-eb, R=FX+FW+eb, T=FY-eb, B=FY+FH+eb;
  const outL=ball.x<L, outR=ball.x>R, outT=ball.y<T, outB=ball.y>B;
  const outX=outL||outR, outY=outT||outB;
  if(!outX&&!outY) return false;
  if (matchCfg && matchCfg.customMode === 'foottennis') {
    const side = ball.x < W / 2 ? 0 : 1;
    const winTeam = (ball._ftBounces || 0) >= 1 ? (1 - side) : (lastTouch && Number.isFinite(lastTouch.team) ? 1 - lastTouch.team : (1 - side));
    awardFootTennisPointV72(winTeam, 'Аут в футтеннисе');
    return true;
  }
  // Return the segment's first crossing time. If collision correction left the ball already outside,
  // use t=0 so the restart is still triggered instead of allowing it to drift farther away.
  const crossAt=(a,b,line,below)=>{
    if(!(below?b<line:b>line)) return Infinity;
    if(below ? a<line : a>line) return 0;
    const d=b-a; if(Math.abs(d)<1e-9) return Infinity;
    return clamp((line-a)/d,0,1);
  };
  const tx=outL?crossAt(prevX,ball.x,L,true):outR?crossAt(prevX,ball.x,R,false):Infinity;
  const ty=outT?crossAt(prevY,ball.y,T,true):outB?crossAt(prevY,ball.y,B,false):Infinity;
  const xFirst=outX&&(!outY||tx<=ty);
  const atX=Number.isFinite(ty)&&ty>0&&ty<1 ? prevX+(ball.x-prevX)*ty : ball.x;
  const atY=Number.isFinite(tx)&&tx>0&&tx<1 ? prevY+(ball.y-prevY)*tx : ball.y;
  const award=lastTouch&&Number.isFinite(lastTouch.team)?1-lastTouch.team:(players[0]&&players[0].team===0?1:0);
  if (xFirst) {
    const left=outL, crossY=atY;
    const inGoalY=Math.abs(crossY-H/2)<GH/2-eb*.15;
    const phys = window.CowballPhysicsV47;
    const ballHeight = Number(ball.h) || 0;
    const goalHeightClear = phys && typeof phys.isGoalHeightClear === 'function'
      ? phys.isGoalHeightClear(ballHeight, BRW, BVIS)
      : ballHeight < 1.73;
    if (inGoalY && !goalHeightClear && phys && typeof phys.touchesCrossbar === 'function' &&
        phys.touchesCrossbar(ballHeight, BRW, BVIS)) {
      // The crossbar is a solid 3D obstacle: bounce back into play instead of awarding a goal.
      ball.x = left ? FX + eb : FX + FW - eb;
      ball.y = clamp(crossY, H / 2 - GH / 2 + eb, H / 2 + GH / 2 - eb);
      ball.vx = left ? Math.abs(ball.vx) * 0.48 : -Math.abs(ball.vx) * 0.48;
      ball.vy *= 0.72;
      ball.vh = ball.vh > 0 ? -ball.vh * 0.42 : Math.abs(ball.vh) * 0.22;
      ball.curve *= 0.5;
      hitGoalFrameV57(left ? 0 : 1, 1.15); triggerHaptic(32);
      SFX.post(sPan(ball.x)); say('post'); addShake(0.22); hitstopT = Math.max(hitstopT, 2.4); ball.hitSquash = 0.26;
      if (effParts()) {
        const sx = wx(ball.x), sz = wz(ball.y);
        if (cbMatchVfxV78) cbMatchVfxV78.spawnPostSparks(sx, 2.4, sz, 0xffe49e);
        else for (let i = 0; i < 10; i++) sparkPool.spawn(sx, 2.4, sz, (_fxRandV72() - 0.5) * 0.12, 0.03 + _fxRandV72() * 0.06, (_fxRandV72() - 0.5) * 0.12, 0xffe49e, 18 + _fxRandV72() * 10);
      }
      return true;
    }
    if(inGoalY && goalHeightClear){goal(left?1:0);return true;}
  }
  if (matchCfg && matchCfg.customMode === 'gkSurvival') {
    if (ball._gkWaveShotV72) {
      ball._gkWaveShotV72 = false;
      _gkSaves++; score[0] = _gkSaves;
      SFX.cheer(0.32, 1.2); say('save');
    }
    ball.x = FX + FW * 0.62; ball.y = H / 2; ball.vx = 0; ball.vy = 0; ball.h = 0; ball.vh = 0;
    ball.carrier = null; ball.holder = null;
    return true;
  }
  if (settings.mutNoOut) {
    if (outL) { ball.x = FX + eb; ball.vx = Math.abs(ball.vx) * 0.84; }
    else if (outR) { ball.x = FX + FW - eb; ball.vx = -Math.abs(ball.vx) * 0.84; }
    if (outT) { ball.y = FY + eb; ball.vy = Math.abs(ball.vy) * 0.84; }
    else if (outB) { ball.y = FY + FH - eb; ball.vy = -Math.abs(ball.vy) * 0.84; }
    ball.carrier = null; SFX.bounce(sPan(ball.x), 0.35);
    return false;
  }
  if(!xFirst){
    const spotY=outT?FY+CR:FY+FH-CR, spotX=clamp(atX,FX+CR,FX+FW-CR);
    if(ruleStats&&ruleStats.throwIns)ruleStats.throwIns[award]++;
    if(settings.rulesEnabled&&typeof cbShowRestart==='function') cbShowRestart('throwin',award,spotX,spotY,'Мяч полностью пересёк боковую линию.');
    else setRestartStateV17('throwin',award,spotX,spotY,'Мяч полностью пересёк боковую линию.',lastTouch);
    return true;
  }
  const left=outL, crossY=atY;
  const defending=left?0:1,lastTeam=lastTouch?lastTouch.team:-1,isCorner=lastTeam===defending,team=isCorner?1-defending:defending;
  const spotX=isCorner?(left?FX+CR:FX+FW-CR):(left?FX+64:FX+FW-64);
  const spotY=isCorner?(crossY<H/2?FY+CR:FY+FH-CR):H/2;
  if(isCorner&&ruleStats&&ruleStats.corners)ruleStats.corners[team]++;
  else if(!isCorner&&ruleStats&&ruleStats.goalKicks)ruleStats.goalKicks[team]++;
  const why=isCorner?'Последним мяча коснулся защитник.':'Последним мяча коснулся нападающий.';
  if(settings.rulesEnabled&&typeof cbShowRestart==='function') cbShowRestart(isCorner?'corner':'goalkick',team,spotX,spotY,why);
  else setRestartStateV17(isCorner?'corner':'goalkick',team,spotX,spotY,why,lastTouch);
  return true;
}
const _physDribV63 = { x: 0, y: 0 }, _physSpinV63 = { vx: 0, vy: 0, spin: 0 }, _physWindV63 = { vx: 0, vy: 0 }, _physVelV63 = { vx: 0, vy: 0 };
const _dribStV67 = { cowX: 0, cowY: 0, cowVx: 0, cowVy: 0, cowAng: 0, phase: 0, ballX: 0, ballY: 0, ballVx: 0, ballVy: 0, inputX: 0, inputY: 0, reach: 26, sprinting: false };
const _dribOutV67 = { x: 0, y: 0, vx: 0, vy: 0, sharpCut: false };
const _ballDynV70 = { vx: 0, vy: 0, h: 0, vh: 0, spin: 0, topspin: 0, bounced: 0 };
const _firstTouchV70 = { vx: 0, vy: 0, knockDist: 0, cleanTrap: true };
const _surfV70 = { wetness: 0, snow: false, agile: false, jockey: false };
const _bodyDuelOutV75 = { impAx: 0, impAy: 0, impBx: 0, impBy: 0, stumbleA: 0, stumbleB: 0, impact: 0 };
const _aerialOutV75 = { vx: 0, vy: 0, vh: 0, h: 0, mode: 'chest' };
const _postOutV75 = { vx: 0, vy: 0, curve: 0, hitSpeed: 0 };
function updateBall(dt) {
  const outPrevX = ball.x, outPrevY = ball.y;
  if (ball.crossT > 0) { ball.crossT = Math.max(0, ball.crossT - dt); if (ball.crossT === 0) ball.crossTeam = -1; }
  if (ball.carrier && !ball.holder) {
    const c = ball.carrier, inp = c.ctrl && c.ctrl.input;
    const physD = window.CowballPhysicsV47;
    if (!c.ctrl) {
      if (c.freeze > 0 || c.ragT > 6) ball.carrier = null;
      else {
        const goalX = c.team === 0 ? FX + FW : FX, [gx, gy] = normOut(goalX - c.x, H / 2 - c.y, _normTmp0V74), [mx, my] = normOut(c.vx, c.vy, _normTmp1V74);
        const [dx, dy] = normOut(gx * 0.28 + mx * 0.72, gy * 0.28 + my * 0.72, _normTmp0V74);
        if (physD && typeof physD.stepRealisticDribble === 'function') {
          _dribStV67.cowX = c.x; _dribStV67.cowY = c.y; _dribStV67.cowVx = c.vx; _dribStV67.cowVy = c.vy;
          _dribStV67.cowAng = c.ang; _dribStV67.phase = c.phase || 0;
          _dribStV67.ballX = ball.x; _dribStV67.ballY = ball.y; _dribStV67.ballVx = ball.vx; _dribStV67.ballVy = ball.vy;
          _dribStV67.inputX = dx; _dribStV67.inputY = dy; _dribStV67.reach = CR + BR + 5; _dribStV67.sprinting = false;
          physD.stepRealisticDribble(_dribStV67, dt, _dribOutV67);
          ball.x = _dribOutV67.x; ball.y = _dribOutV67.y; ball.vx = _dribOutV67.vx; ball.vy = _dribOutV67.vy;
        } else {
          const tx = c.x + dx * (CR + BR + 5), ty = c.y + dy * (CR + BR + 5), follow = 1 - Math.pow(0.62, dt);
          ball.x = lerp(ball.x, tx, follow); ball.y = lerp(ball.y, ty, follow);
          ball.vx = c.vx; ball.vy = c.vy;
        }
        ball.h = 0; ball.vh = 0; ball.topspin = 0; ballStuck = 0;
        if (ball.fire > 0) ball.fire -= dt; if (ball.onTarget > 0) ball.onTarget -= dt;
        if (cowballCheckOutV24(outPrevX, outPrevY)) return;
        return;
      }
    } else {
      const m = inp ? Math.sqrt(inp.x * inp.x + inp.y * inp.y) : 0;
      const magMul = settings.mutMagnet ? 1.55 : 1;
      const stayCradle = m <= 0.16 && !inp.kick && c.ragT <= 6 && (ball.h || 0) <= 0.9 && dBall(c) <= (CR + BR + 24) * magMul && c.vx * c.vx + c.vy * c.vy < 4.84;
      if (!inp || (!stayCradle && m <= 0.16) || inp.kick || c.ragT > 6 || (ball.h || 0) > 0.9 || dBall(c) > (CR + BR + 58) * magMul) {
        ball.carrier = null;
      } else {
        const agileD = (c.agileT || 0) > 0;
        const sprD = !agileD && !!(inp.sprint && c.ctrl && c.ctrl.stamina > 0.05);
        const wantReach = CR + BR + (c.shieldT > 0 ? -1 : agileD ? 1 : sprD ? 10 : 3);
        const dirInX = (c.shieldT > 0 || stayCradle) ? Math.cos(c.ang) : inp.x;
        const dirInY = (c.shieldT > 0 || stayCradle) ? -Math.sin(c.ang) : inp.y;
        if (physD && typeof physD.stepRealisticDribble === 'function') {
          _dribStV67.cowX = c.x; _dribStV67.cowY = c.y; _dribStV67.cowVx = c.vx; _dribStV67.cowVy = c.vy;
          _dribStV67.cowAng = c.ang; _dribStV67.phase = c.phase || 0;
          _dribStV67.ballX = ball.x; _dribStV67.ballY = ball.y; _dribStV67.ballVx = ball.vx; _dribStV67.ballVy = ball.vy;
          _dribStV67.inputX = dirInX; _dribStV67.inputY = dirInY; _dribStV67.reach = wantReach; _dribStV67.sprinting = sprD;
          physD.stepRealisticDribble(_dribStV67, dt, _dribOutV67);
          ball.x = _dribOutV67.x; ball.y = _dribOutV67.y;
          ball.vx = _dribOutV67.vx; ball.vy = _dribOutV67.vy;
          if (_dribOutV67.sharpCut && (c._cutFxT || 0) <= 0) {
            c._cutFxT = 14; c.pivotT = 14;
            c.kickAnim = Math.max(c.kickAnim || 0, 0.44);
            c.kickKind = 'touch';
            c.kickLeg = legSide(c);
            if (effParts()) { scatterGrass(c, 3, 0.045); spawnSkidV57(wx(c.x), wz(c.y), c.ang, 0x3b2a19); }
            SFX.footstep(sPan(c.x), 0.72);
          }
        } else {
          const tgt = physD && typeof physD.dribbleBallTarget === 'function'
            ? physD.dribbleBallTarget(c.x, c.y, dirInX, dirInY, wantReach, _physDribV63)
            : (_physDribV63.x = c.x + dirInX * wantReach, _physDribV63.y = c.y + dirInY * wantReach, _physDribV63);
          const follow = physD && typeof physD.dampAlpha === 'function' ? physD.dampAlpha(0.38, dt) : 1 - Math.pow(0.62, dt);
          ball.x = lerp(ball.x, tgt.x, follow); ball.y = lerp(ball.y, tgt.y, follow);
          ball.vx = c.vx; ball.vy = c.vy;
        }
        ball.h = 0; ball.vh = 0; ball.topspin = 0; ballStuck = 0;
        if (ball.fire > 0) ball.fire -= dt; if (ball.onTarget > 0) ball.onTarget -= dt;
        if (cowballCheckOutV24(outPrevX, outPrevY)) return;
        return;
      }
    }
  }
  if (ball.holder) {
    const h = ball.holder, inside = h.team === 0 ? 1 : -1; ball.x = h.x + inside * (CR + 2); ball.y = h.y; ball.vx = ball.vy = 0;
    const pCtrl = !matchCfg.versus && h.team === 0 ? players[0] : (matchCfg.versus ? players.find(pl => pl.team === h.team) : null);
    const gInp = pCtrl ? (pCtrl.input || gather(pCtrl)) : null;
    if (gInp && (gInp.pass || gInp.kick || gInp.cross) && (!matchCfg.versus || h.hold < 165)) {
      const mDir = Math.hypot(gInp.x || 0, gInp.y || 0);
      const dx = mDir > 0.2 ? gInp.x / mDir : inside;
      const dy = mDir > 0.2 ? gInp.y / mDir : 0;
      if (gInp.kick) kickBall(h, dx, dy, 16.5, 'shot', 0.16);
      else if (gInp.cross) kickBall(h, dx, dy, 13.5, 'pass', 0.19);
      else if (!doPass(h, dx, dy, false)) kickBall(h, dx, dy, 10.2, 'pass', 0.06);
      h.hold = 0; h.cd = 22;
      if (pCtrl) { pCtrl.passBuffer = 0; pCtrl.crossBuffer = 0; pCtrl.charge = 0; pCtrl.kPrev = false; pCtrl.pPrev = false; }
      return;
    }
    h.hold -= dt; if (cowballCheckOutV24(outPrevX, outPrevY)) return; if (h.hold <= 0) releaseKeeper(h); return;
  }
  ball.x += ball.vx * dt; ball.y += ball.vy * dt;
  const isFootTennis = !!(matchCfg && matchCfg.customMode === 'foottennis');
  if (isFootTennis) {
    const prevSideFT = outPrevX < W / 2 ? 0 : 1;
    const curSideFT = ball.x < W / 2 ? 0 : 1;
    if (prevSideFT !== curSideFT && (ball.h || 0) >= 0.92) {
      ball._ftBounces = 0;
      ball._ftSide = curSideFT;
    }
    const ebFT = effBR();
    if (((outPrevX - W / 2) * (ball.x - W / 2) <= 0 || Math.abs(ball.x - W / 2) < ebFT + 3) && (ball.h || 0) < 0.92) {
      const fromLeft = outPrevX < W / 2;
      ball.x = fromLeft ? (W / 2 - ebFT - 3) : (W / 2 + ebFT + 3);
      ball.vx = (fromLeft ? -1 : 1) * Math.max(2.2, Math.abs(ball.vx) * 0.55);
      ball.vy *= 0.8;
      SFX.post(0);
    }
  }
  const wNowB = (curEnv && curEnv.weather) || settings.weather;
  const wetNowB = grassShaderUniformsV61 ? grassShaderUniformsV61.uWetness.value : 0;
  const physDyn = window.CowballPhysicsV47;
  if (physDyn && typeof physDyn.stepBallDynamics === 'function') {
    const bd = physDyn.stepBallDynamics(ball.vx, ball.vy, ball.h || 0, ball.vh || 0, ball.curve || 0, ball.topspin || 0, matchWindV56.x, matchWindV56.y, wNowB, wetNowB, !!settings.mutLowGrav, dt, _ballDynV70);
    ball.vx = bd.vx; ball.vy = bd.vy; ball.h = bd.h; ball.vh = bd.vh; ball.curve = bd.spin; ball.topspin = bd.topspin;
    if (isFootTennis && bd.bounced > 0.075) {
      const ftSide = ball.x < W / 2 ? 0 : 1;
      ball._ftBounces = (ball._ftBounces || 0) + 1;
      if (ball._ftBounces >= 2) { awardFootTennisPointV72(1 - ftSide, 'Двойной отскок!'); return; }
    }
    if (bd.bounced > 0.055) {
      ball.hitSquash = Math.max(ball.hitSquash || 0, clamp(bd.bounced * 1.15, 0.06, 0.28));
      if (bd.bounced > 0.08) checkWaterOrWearStepV68(wx(ball.x), wz(ball.y), 0, 0.44, 0.44, clamp(bd.bounced * 0.12, 0, 0.10), clamp(bd.bounced * 0.20, 0, 0.18), 0.45, clamp(0.8 + bd.bounced * 1.4, 0.7, 1.8), bd.bounced > 0.14);
      if (bd.bounced > 0.1) {
        SFX.bounce(sPan(ball.x), bd.bounced);
        if (effParts()) {
          for (let i = 0; i < 3; i++) grassPool.spawn(wx(ball.x), 0.1, wz(ball.y), (_fxRandV72() - 0.5) * 0.06, 0.04 + _fxRandV72() * 0.03, (_fxRandV72() - 0.5) * 0.06, GRASS_COLS[(_fxRandV72() * 4) | 0], 20);
          if (cbMatchVfxV78) {
            const isSnowBnc = wNowB === 'snow' || settings.stadium === 'winter';
            if (isSnowBnc || wNowB === 'rain' || wetNowB > 0.28) {
              cbMatchVfxV78.spawnSpray(wx(ball.x), 0.08, wz(ball.y), -ball.vx * 0.04, -ball.vy * 0.04, 4, isSnowBnc);
            }
            if (bd.bounced > 0.16) {
              cbMatchVfxV78.spawnClods(wx(ball.x), wz(ball.y), -ball.vx, -ball.vy, 4, isSnowBnc);
              cbMatchVfxV78.spawnShockwave(wx(ball.x), 0.04, wz(ball.y), 0xb8ff3d, 1.4, 14);
            }
          }
        }
      }
    }
    const spG = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
    if ((ball.h || 0) <= 0.15 && spG > 0.05) {
      const isSnowB = wNowB === 'snow' || settings.stadium === 'winter';
      const dirtRate = (wNowB === 'rain' || wetNowB > 0.4) ? 0.00055 : isSnowB ? -0.0008 : 0.00024;
      ballDirtV68 = clamp(ballDirtV68 + spG * dt * dirtRate, 0, 0.92);
      if (isSnowB && spG > 0.45 && cbPitchWearV68) {
        cbPitchWearV68.stampSnowTrack(wx(ball.x), wz(ball.y), -Math.atan2(ball.vy, ball.vx), 0.34, 0.32, 0.24);
      } else if (wetNowB > 0.28 && spG > 3.2 && (matchFrames & 3) === 0 && effParts() && atmoFxV68 && cbGfxV68 && cbGfxV68.samplePuddle(wx(ball.x), wz(ball.y), wetNowB) > 0.18) {
        atmoFxV68.spawnRipple(wx(ball.x), wz(ball.y), 0.72);
      }
      if ((isSnowB || wetNowB > 0.34) && spG > 4.4 && (matchFrames & 3) === 0 && effParts() && cbMatchVfxV78) {
        cbMatchVfxV78.spawnSpray(wx(ball.x), 0.06, wz(ball.y), -ball.vx * 0.055, -ball.vy * 0.055, 2, isSnowB);
      }
    }
  } else {
    const sp0 = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
    if (sp0 > 0) {
      const air = (ball.h || 0) > 0.02;
      const ns = air
        ? sp0 * Math.pow(0.996, dt)
        : Math.max(0, sp0 * Math.pow(0.9925 - clamp(sp0 * 0.00045, 0, 0.006), dt) - 0.0085 * dt);
      ball.vx *= ns / sp0; ball.vy *= ns / sp0;
      if ((ball.h || 0) <= 0.15) {
        const isSnowB = wNowB === 'snow' || settings.stadium === 'winter';
        const dirtRate = wNowB === 'rain' ? 0.00055 : isSnowB ? -0.0008 : 0.00024;
        ballDirtV68 = clamp(ballDirtV68 + sp0 * dt * dirtRate, 0, 0.92);
        if (isSnowB && sp0 > 0.45 && cbPitchWearV68) {
          cbPitchWearV68.stampSnowTrack(wx(ball.x), wz(ball.y), -Math.atan2(ball.vy, ball.vx), 0.34, 0.32, 0.24);
        } else if (wNowB === 'rain' && sp0 > 3.2 && (matchFrames & 3) === 0 && effParts() && atmoFxV68 && cbGfxV68 && cbGfxV68.samplePuddle(wx(ball.x), wz(ball.y), wetNowB) > 0.18) {
          atmoFxV68.spawnRipple(wx(ball.x), wz(ball.y), 0.72);
        }
      }
    }
    if (Math.abs(ball.curve) > 0.0001 && sp0 > 0.35) {
      const spun = physDyn && typeof physDyn.applyBallSpin === 'function'
        ? physDyn.applyBallSpin(ball.vx, ball.vy, ball.curve, dt, _physSpinV63) : null;
      if (spun) { ball.vx = spun.vx; ball.vy = spun.vy; ball.curve = spun.spin; }
      else {
        const cvx = ball.vx, cvy = ball.vy, speed = Math.sqrt(cvx * cvx + cvy * cvy);
        ball.vx = cvx - cvy / speed * ball.curve * dt; ball.vy = cvy + cvx / speed * ball.curve * dt;
        ball.curve *= Math.pow(0.985, dt);
      }
    } else if (Math.abs(ball.curve) > 0.0001) ball.curve *= Math.pow(0.88, dt);
    if ((ball.h || 0) > 0 || ball.vh) {
      const grav = settings.mutLowGrav ? 0.0052 : 0.0105;
      ball.vh = (ball.vh || 0) - grav * dt; ball.h = (ball.h || 0) + ball.vh * dt;
      if (ball.h <= 0) {
        ball.h = 0;
        if (ball.vh < -0.06) { const hit = -ball.vh; const bounceK = wNowB === 'rain' ? 0.68 : wNowB === 'snow' ? 0.52 : 0.61; ball.vh = hit * bounceK; const slideK = wNowB === 'rain' ? 0.965 : wNowB === 'snow' ? 0.91 : 0.945; ball.vx *= slideK; ball.vy *= slideK;
          if (isFootTennis && hit > 0.075) {
            const ftSide = ball.x < W / 2 ? 0 : 1;
            ball._ftBounces = (ball._ftBounces || 0) + 1;
            if (ball._ftBounces >= 2) { awardFootTennisPointV72(1 - ftSide, 'Двойной отскок!'); return; }
          }
          ball.hitSquash = Math.max(ball.hitSquash || 0, clamp(hit * 1.15, 0.06, 0.28));
          if (hit > 0.08) checkWaterOrWearStepV68(wx(ball.x), wz(ball.y), 0, 0.44, 0.44, clamp(hit * 0.12, 0, 0.10), clamp(hit * 0.20, 0, 0.18), 0.45, clamp(0.8 + hit * 1.4, 0.7, 1.8), hit > 0.14);
          if (hit > 0.1) { SFX.bounce(sPan(ball.x), hit); if (effParts()) for (let i = 0; i < 3; i++) grassPool.spawn(wx(ball.x), 0.1, wz(ball.y), (_fxRandV72() - 0.5) * 0.06, 0.04 + _fxRandV72() * 0.03, (_fxRandV72() - 0.5) * 0.06, GRASS_COLS[(_fxRandV72() * 4) | 0], 20); }
        } else ball.vh = 0;
      }
    }
    if (physDyn && typeof physDyn.applyWeatherWind === 'function') {
      const ww = physDyn.applyWeatherWind(ball.vx, ball.vy, ball.h || 0, matchWindV56.x, matchWindV56.y, wNowB, dt, _physWindV63);
      ball.vx = ww.vx; ball.vy = ww.vy;
    }
  }
  const ballMax = (ball.fire > 0 ? 26 : 23.5) * (_mutTurboOnV72() ? 1.24 : 1);
  const sp = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy); if (sp > ballMax) { ball.vx *= ballMax / sp; ball.vy *= ballMax / sp; }
  if (ball.fire > 0) ball.fire -= dt; if (ball.onTarget > 0) ball.onTarget -= dt;
  const nx = Math.min(ball.x - FX, FX + FW - ball.x), ny = Math.min(ball.y - FY, FY + FH - ball.y);
  const cornerPin = nx < 62 && ny < 62 && sp < 3.2, wallPin = Math.min(nx, ny) < 26 && sp < 1.4;
  if (cornerPin || wallPin) ballStuck += dt * (cornerPin ? 1 : 0.7); else ballStuck = Math.max(0, ballStuck - dt * 3);
  if (ballStuck > 55) popBall();
  if ((ball.h || 0) < 2.4 + BRW) {
    const eb = effBR(), mr = eb + 3, mrSq = mr * mr;
    const physP = window.CowballPhysicsV47;
    for (let s = 0; s < 4; s++) {   // штанги — круглые препятствия; мяч над стойкой проходит свободно
      const px = s & 1 ? FX + FW : FX, py = H / 2 + (s & 2 ? GH / 2 : -GH / 2), ddx = ball.x - px, ddy = ball.y - py, ddSq = ddx * ddx + ddy * ddy;
      if (ddSq < mrSq && ddSq > 1e-6) {
        const dd = Math.sqrt(ddSq), nx = ddx / dd, ny = ddy / dd, vn = ball.vx * nx + ball.vy * ny;
        ball.x = px + nx * mr; ball.y = py + ny * mr;
        if (vn < 0) {
          if (physP && typeof physP.deflectOffCylindricalPost === 'function') {
            const dp = physP.deflectOffCylindricalPost(ball.vx, ball.vy, ball.curve || 0, nx, ny, _postOutV75);
            ball.vx = dp.vx; ball.vy = dp.vy; ball.curve = dp.curve;
            wallPost(dp.hitSpeed); hitGoalFrameV57(s & 1, clamp(dp.hitSpeed / 14, 0.5, 1.3));
          } else {
            ball.vx -= 1.8 * vn * nx; ball.vy -= 1.8 * vn * ny;
            const hitSpd = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
            wallPost(hitSpd); hitGoalFrameV57(s & 1, clamp(hitSpd / 14, 0.5, 1.3));
          }
        }
      }
    }
  }
  if (cowballCheckOutV24(outPrevX, outPrevY)) return;
}
function ballInNet(dt) {
  ball.vh = 0; ball.h = Math.max(0, (ball.h || 0) - 0.04 * dt);
  ball.x += ball.vx * dt; ball.y += ball.vy * dt; const f = Math.pow(0.93, dt); ball.vx *= f; ball.vy *= f;
  const lo = FX - 32 + BR, hi = FX + FW + 32 - BR;
  if (ball.x < lo) { if (-ball.vx > 1.2) netHit(1, ball.y, ball.h || 0, -ball.vx * 0.6); ball.x = lo; ball.vx = Math.abs(ball.vx) * 0.3; } if (ball.x > hi) { if (ball.vx > 1.2) netHit(0, ball.y, ball.h || 0, ball.vx * 0.6); ball.x = hi; ball.vx = -Math.abs(ball.vx) * 0.3; }
  const zl = H / 2 - GH / 2 + BR, zh = H / 2 + GH / 2 - BR;
  if (ball.y < zl) { ball.y = zl; ball.vy = Math.abs(ball.vy) * 0.3; } if (ball.y > zh) { ball.y = zh; ball.vy = -Math.abs(ball.vy) * 0.3; }
}

function updateCow(c, dt) {
  if (c.dismissed) { c.vx = 0; c.vy = 0; if (c.g) c.g.visible = false; return; }
  let ctl;
  if (c.freeze > 0) { c.freeze -= dt; ctl = { ix: 0, iy: 0, speed: 0 }; if (c.ctrl) { c.ctrl.charge = 0; if (c.ctrl.id === 1) updateShotMeterV63(0, false); } }
  else if (c.ctrl) ctl = humanControl(c.ctrl, c, dt);
  else if (c.role === 'gk') ctl = keeperAI(c);
  else ctl = fieldAI(c, dt);
  // UT attributes affect every assigned cow, including AI-controlled teammates.
  if (c.utCard && ctl && Number.isFinite(ctl.speed)) ctl.speed *= clamp(0.84 + (c.utCard.pac || 65) / 100 * 0.22 + (c.utCard.chemBonus || 0), 0.9, 1.08);
  if (c.speedBoost > 0) c.speedBoost -= dt; if (c.milkT > 0) { c.milkT -= dt; if (c.milkT <= 0) c.milk = 0; }
  if (c.wait > 0) c.wait -= dt; if (c.cd > 0) c.cd -= dt; if (c.diveT > 0) { c.diveT -= dt; if (c.diveT <= 0) c.getUp = 32; } if (c.getUp > 0) c.getUp -= dt; if (c.diveCd > 0) c.diveCd -= dt;
  if (c.ragT > 0) c.ragT = Math.max(0, c.ragT - dt);
  if (c._cutFxT > 0) c._cutFxT = Math.max(0, c._cutFxT - dt);
  if (c.shieldT > 0) c.shieldT = Math.max(0, c.shieldT - dt);
  if (c.jockeyT > 0) c.jockeyT = Math.max(0, c.jockeyT - dt);
  if (c.agileT > 0) c.agileT = Math.max(0, c.agileT - dt);
  if (c.giveGoT > 0) c.giveGoT = Math.max(0, c.giveGoT - dt);
  if (c.pivotT > 0) c.pivotT = Math.max(0, c.pivotT - dt);
  if (c.hold > 0 && ball.holder !== c) c.hold = 0;
  const hold = ball.holder === c;
  // Shared, dt-stable movement model: weather/surface traction, agile R1 cuts, jockeying, braking and tighter low-speed turns.
  const cowMoveScale = 0.80 * (_mutTurboOnV72() ? 1.24 : 1) * (c.ragT > (c.ragMax || 26) * 0.45 ? 0.18 : 1);
  const targetVx = hold ? 0 : ctl.ix * ctl.speed * cowMoveScale;
  const targetVy = hold ? 0 : ctl.iy * ctl.speed * cowMoveScale;
  const physMv = window.CowballPhysicsV47;
  if (physMv && typeof physMv.moveVelocitySurface === 'function') {
    _surfV70.wetness = grassShaderUniformsV61 ? grassShaderUniformsV61.uWetness.value : 0;
    _surfV70.snow = (curEnv && curEnv.weather === 'snow') || settings.stadium === 'winter';
    _surfV70.agile = (c.agileT || 0) > 0;
    _surfV70.jockey = (c.jockeyT || 0) > 0;
    const nextV = physMv.moveVelocitySurface(c.vx, c.vy, targetVx, targetVy, _surfV70, dt, _physVelV63);
    c.vx = nextV.vx; c.vy = nextV.vy;
  } else if (physMv && typeof physMv.moveVelocity === 'function') {
    const nextV = physMv.moveVelocity(c.vx, c.vy, targetVx, targetVy, dt, _physVelV63);
    c.vx = nextV.vx; c.vy = nextV.vy;
  } else {
    const k = Math.min(1, 0.30 * dt);
    c.vx += (targetVx - c.vx) * k; c.vy += (targetVy - c.vy) * k;
  }
  // Permit players to cross the painted boundary; stop them only beyond the runoff area.
  const runoffX = Math.max(CR * 3, 70 * fieldVisualScale), runoffY = Math.max(CR * 3, 55 * fieldVisualScale);
  c.x = clamp(c.x + c.vx * dt, FX - runoffX, FX + FW + runoffX); c.y = clamp(c.y + c.vy * dt, FY - runoffY, FY + FH + runoffY);
  if (matchCfg && matchCfg.customMode === 'foottennis') {
    const minX = c.team === 0 ? FX : W / 2 + CR + 4, maxX = c.team === 0 ? W / 2 - CR - 4 : FX + FW;
    c.x = clamp(c.x, minX, maxX);
  }
  if (state === 'play' && c.ctrl) {
    c.stepSfxT = (c.stepSfxT || 0) - dt;
    const footSpeed = Math.sqrt(c.vx * c.vx + c.vy * c.vy);
    if (footSpeed > 1.25 && c.stepSfxT <= 0) { SFX.footstep(sPan(c.x), footSpeed > 2.5 ? 1 : 0.55); c.stepSfxT = footSpeed > 2.5 ? 15 : 20; }
  } else c.stepSfxT = 0;
}

// ================== Бонусы на поле ==================
function spawnPickup() {
  const free = PICK_TYPES.filter(k => !pickups.some(p => p.type === k)); if (!free.length) return;
  const type = pick(free); pickups.push({ type, x: rnd(260, 540), y: rnd(90, 360), t: 0 });
  pickupMeshes[type].visible = true; SFX.pick(); say('power');
}
function collectPickup(c, p) {
  pickups.splice(pickups.indexOf(p), 1); pickupMeshes[p.type].visible = false; stats.pick[c.team]++; SFX.pick();
  if (p.type === 'hay') { c.speedBoost = 480; say('hay', true); }
  else if (p.type === 'milk') { c.milk = 1; c.milkT = 900; say('milk', true); }
  else { for (let i = 0; i < cows.length; i++) { const o = cows[i]; if (o.team !== c.team && o.role !== 'gk') o.freeze = 150; } SFX.bell(); say('bell', true); }
}
function updatePickups(dt) {
  if (!settings.power || (matchCfg && (matchCfg.customMode === 'foottennis' || matchCfg.customMode === 'gkSurvival'))) return;
  pickupT -= dt; if (pickupT <= 0) { if (pickups.length < 2) spawnPickup(); pickupT = rnd(520, 840); }
  for (let pi = pickups.length - 1; pi >= 0; pi--) {
    const p = pickups[pi]; if (!p) continue;
    p.t += dt; const m = pickupMeshes[p.type]; m.position.set(wx(p.x), 0.9 + Math.sin(p.t * 0.08) * 0.12, wz(p.y)); m.rotation.y = p.t * 0.04;
    for (let ci = 0; ci < cows.length; ci++) { const c = cows[ci], dx = c.x - p.x, dy = c.y - p.y; if (c.role !== 'gk' && dx * dx + dy * dy < 1156) { collectPickup(c, p); break; } }
  }
}
let chipTxt = '';
const TACTIC_LABEL_V53 = { att: '🔥 Атака [1]', bal: '⚖ Баланс [2]', def: '🛡 Оборона [3]', ctr: '⚡ Контр [4]' };
const CAM_LABEL_V53 = ['📺 ТВ [C]', '⚡ Динамика [C]', '🗺 Тактика [C]', '🎯 Pro [C]', '🏟 Трибуна [C]'];
function setLiveTactic(next) {
  const order = ['att', 'bal', 'def', 'ctr'];
  const st = order.includes(next) ? next : order[(order.indexOf(matchCfg.style || 'bal') + 1) % order.length];
  matchCfg.style = st;
  for (let i = 0; i < cows.length; i++) { if (cows[i].team === 0) cows[i].aiT = 0; }
  say(st === 'att' ? 'Команда идёт вперёд!' : st === 'def' ? 'Плотная оборона!' : st === 'ctr' ? 'Быстрая контратака!' : 'Сбалансированная схема!', true);
  renderChips();
}
function triggerLiveTacticV71(kind) {
  if (state !== 'play') return;
  if (kind === 'trap') {
    matchCfg.liveTrapT = 240;
    for (let i = 0; i < cows.length; i++) if (cows[i].team === 0) cows[i].aiT = 0;
    say('Офсайдная ловушка!', true);
  } else if (kind === 'press') {
    matchCfg.livePressT = 360;
    for (let i = 0; i < cows.length; i++) if (cows[i].team === 0) cows[i].aiT = 0;
    say('Высокий прессинг!', true);
  }
  renderChips();
}
function setLiveCam(next) {
  const idx = Number.isFinite(next) ? clamp(Math.round(next), 0, CAMS.length - 1) : ((Number(settings.cam) || 0) + 1) % CAMS.length;
  settings.cam = idx; save();
  const names = ['ТВ-камера', 'Динамика', 'Тактика', 'За игроком (Pro)', 'Трибуна'];
  say('Камера: ' + (names[idx] || names[0]), true);
  renderChips();
}
let matchHighlightsV56 = [];
function saveHighlightV56(kind, title, sub) {
  if (_recCountV62 < 16) return;
  matchHighlightsV56.unshift({ kind, title, sub, frames: snapshotRecV62(58), time: Math.max(0, Math.ceil(timeLeft)) });
  if (matchHighlightsV56.length > 6) matchHighlightsV56.length = 6;
}
const _uiCacheV57 = Object.create(null);
function _uiElV57(id) { const c = _uiCacheV57[id]; if (c && c.isConnected) return c; const el = $(id); if (el) _uiCacheV57[id] = el; return el; }
function renderChips() {
  const p = players[0]; let t = '';
  const elPass = _uiElV57('bPass'), elCross = _uiElV57('bCross'), elChips = _uiElV57('chips');
  if (elPass) elPass.classList.toggle('ready', !!(p && canPassFrom(p.cow)));
  if (elCross) elCross.classList.toggle('ready', !!(settings.crossHint && settings.crossEnabled && p && canPassFrom(p.cow)));
  if (state === 'play' || state === 'ready' || state === 'rule') {
    const st = matchCfg.style || 'bal';
    const camIdx = clamp(Number(settings.cam) || 0, 0, CAM_LABEL_V53.length - 1);
    t += `<button type="button" class="chip chip-tac" data-a="cycleTactic" title="Сменить тактику (1/2/3/4)">${TACTIC_LABEL_V53[st] || TACTIC_LABEL_V53.bal}</button>`;
    if (state === 'play') {
      const trapOn = (matchCfg.liveTrapT || 0) > 0, pressOn = (matchCfg.livePressT || 0) > 0;
      t += `<button type="button" class="chip chip-tac-live ${trapOn ? 'on' : ''}" data-a="liveTrap" title="Офсайдная ловушка (G / 5)">⬆ Ловушка [G]${trapOn ? ' ' + Math.ceil(matchCfg.liveTrapT / 60) + 'с' : ''}</button>`;
      t += `<button type="button" class="chip chip-tac-live ${pressOn ? 'on' : ''}" data-a="livePress" title="Высокий прессинг (H / 6)">⚡ Прессинг [H]${pressOn ? ' ' + Math.ceil(matchCfg.livePressT / 60) + 'с' : ''}</button>`;
    }
    t += `<button type="button" class="chip chip-cam" data-a="cycleCam" title="Сменить камеру (C)">${CAM_LABEL_V53[camIdx]}</button>`;
  }
  if (state === 'rule' && restartStateV17) {
    const r = restartStateV17;
    const hint = r.type === 'corner' ? 'Угловой: стик + НАВЕС / ПАС / УДАР'
      : r.type === 'throwin' ? 'Вбрасывание: стик + ПАС'
      : r.type === 'goalkick' ? 'От ворот: стик + ПАС / УДАР'
      : 'Штрафной: выбери цель и ударь';
    t += `<span class="chip chip-restart">${hint}</span>`;
    if (r.human && r.type !== 'goalkick') {
      t += `<button type="button" class="chip chip-tac-live" data-a="swapRestartTakerV71" title="Сменить исполнителя (Q)">🔄 Бьёт: ${cbEsc(r.taker && r.taker.pname || 'Игрок')}</button>`;
    }
  }
  if (state === 'play' && ball.holder && (!matchCfg.versus && ball.holder.team === 0)) {
    t += `<span class="chip chip-tac-live on">🧤 ПАС / УДАР / НАВЕС — выбить мяч (${Math.max(1, Math.ceil(ball.holder.hold / 60))}с)</span>`;
  }
  if (matchCfg && matchCfg.customMode === 'gkSurvival') {
    const livesIcons = '❤️'.repeat(Math.max(0, _gkLives)) + '🖤'.repeat(Math.max(0, 3 - _gkLives));
    t += `<span class="chip chip-tac-live on">🧤 ${livesIcons} · Волна ${_gkWave} · Сейвы: ${_gkSaves}</span>`;
  } else if (matchCfg && matchCfg.customMode === 'foottennis') {
    t += `<span class="chip chip-tac-live on">🎾 Футтеннис до 7 · отскок ${ball._ftBounces || 0}/1</span>`;
  }
  if (p && p.cow) { const c = p.cow; if (c.shieldT > 0) t += '<span class="chip chip-tac-live on">🛡 корпус</span>'; if (c.speedBoost > 0) t += `<span class="chip">⚡ ${Math.ceil(c.speedBoost / 60)}с</span>`; if (c.milk > 0) t += '<span class="chip">🥛 сверхудар</span>'; if (c.skillBurstT > 0) t += '<span class="chip">✨ финт</span>'; }
  if (state === 'play' && stats && stats.passStreak && stats.passStreak[0] >= 3) t += `<span class="chip chip-streak">⚡ Тики-така ×${stats.passStreak[0]}</span>`;
  if (p && p.perfectShotT > 0) t += '<span class="chip chip-perfect">🎯 ТОЧНЫЙ УДАР!</span>';
  if (state === 'play' && ball._shotMetaV81 && clock < _shotChipUntilV81) t += `<span class="chip chip-shot">🚀 ${ball._shotMetaV81.kmh} км/ч · ${ball._shotMetaV81.meters} м</span>`;
  let freeze0 = false, freeze1 = false;
  for (let i = 0; i < cows.length; i++) { const o = cows[i]; if (o.freeze > 0) { if (o.team === 0) freeze0 = true; else if (o.team === 1) freeze1 = true; } }
  if (freeze0) t += '<span class="chip">❄ заморожены</span>';
  if (freeze1) t += '<span class="chip">🔔 соперники стоят</span>';
  if (t !== chipTxt) { chipTxt = t; if (elChips) elChips.innerHTML = t; }
}

// ================== Повтор гола и CBREP1 кодек ==================
const REC_CAP_V62 = 110;
const _recRingV62 = new Array(REC_CAP_V62);
let _recHeadV62 = 0, _recCountV62 = 0, recTick = 0, replayFrames = null, replayIdx = 0;
let lastReplayFramesV72 = null, _externalReplayV72 = false, _externalReturnToV72 = 'menu';
function clearRecV62() { _recHeadV62 = 0; _recCountV62 = 0; recTick = 0; }
function snapshotRecV62(maxLast) {
  const count = maxLast ? Math.min(_recCountV62, maxLast) : _recCountV62;
  const out = new Array(count);
  const start = (_recHeadV62 - count + REC_CAP_V62 * 2) % REC_CAP_V62;
  for (let i = 0; i < count; i++) {
    const slot = _recRingV62[(start + i) % REC_CAP_V62];
    out[i] = slot ? slot.slice() : slot;
  }
  return out;
}
function recordFrame() {
  if ((recTick++ & 1) !== 0) return;
  const needLen = cows.length * 5 + 5;
  let f = _recRingV62[_recHeadV62];
  if (!f || f.length !== needLen) {
    f = new Float32Array(needLen);
    _recRingV62[_recHeadV62] = f;
  }
  let i = 0;
  for (let ci = 0; ci < cows.length; ci++) { const c = cows[ci]; f[i++] = c.x; f[i++] = c.y; f[i++] = c.vx; f[i++] = c.vy; f[i++] = c.ang; }
  f[i++] = ball.x; f[i++] = ball.y; f[i++] = ball.vx; f[i++] = ball.vy; f[i++] = ball.h || 0;
  _recHeadV62 = (_recHeadV62 + 1) % REC_CAP_V62;
  if (_recCountV62 < REC_CAP_V62) _recCountV62++;
}
function encodeReplayCode(frames) {
  const src = Array.isArray(frames) && frames.length >= 4 ? frames : snapshotRecV62(58);
  const mod = window.CowballModules && window.CowballModules.replay;
  if (mod && typeof mod.encodeReplayCode === 'function') return mod.encodeReplayCode(src);
  return '';
}
function decodeReplayCode(code) {
  const mod = window.CowballModules && window.CowballModules.replay;
  if (mod && typeof mod.decodeReplayCode === 'function') return mod.decodeReplayCode(code);
  return null;
}
function getLastReplayCode() {
  return encodeReplayCode(lastReplayFramesV72 || replayFrames || snapshotRecV62(58));
}
function playReplayCode(code) {
  const decoded = decodeReplayCode(code);
  if (!decoded) return false;
  const fromEnd = state === 'end';
  _externalReplayV72 = true;
  _externalReturnToV72 = fromEnd ? 'end' : 'menu';
  if (!cows.length || cows.length !== decoded.n) {
    const tA = (matchCfg && matchCfg.tA) || teamById(settings.myTeam) || TEAMS[0];
    const tB = (matchCfg && matchCfg.tB) || TEAMS.find(t => t.id !== tA.id) || TEAMS[1] || TEAMS[0];
    buildMatch({ tA, tB, size: Math.max(2, Math.round(decoded.n / 2)), noTactics: true, skipIntro: true });
  }
  setScreen(null);
  startReplay(decoded.frames);
  applyUIState();
  return true;
}
function startReplay(customFrames) {
  replayFrames = (Array.isArray(customFrames) && customFrames.length > 4) ? customFrames.slice() : snapshotRecV62();
  replayIdx = 0; bannerEl().innerHTML = ''; clearParticles();
  cows.forEach(c => resetCowPoseState(c));
  if (replayFrames[0]) { const k = Math.min(cows.length, Math.floor((replayFrames[0].length - 5) / 5)) * 5; ball.h = replayFrames[0][k + 4] || 0; ball.vh = 0; }
  const scEl = _uiElV57('replayScrubV57'), tmEl = _uiElV57('replayTimeV57'), tagEl = _uiElV57('replayTag');
  if (scEl) { scEl.max = String(Math.max(1, replayFrames.length - 1)); scEl.value = '0'; }
  if (tmEl) tmEl.textContent = '0.0с';
  if (tagEl) tagEl.classList.remove('hide'); setState('replay'); SFX.whistle(0.2);
}
function applyReplay(dt) {
  if (!replayFrames || replayFrames.length < 2) return endReplay();
  if (dt > 0) replayIdx += dt * 0.5 * 0.55;
  if (dt > 0 && replayIdx >= replayFrames.length - 1) return endReplay();
  replayIdx = clamp(replayIdx, 0, Math.max(0, replayFrames.length - 1.001));
  const i = Math.floor(replayIdx), t = replayIdx - i, a = replayFrames[i], b = replayFrames[i + 1]; let k = 0;
  const maxC = Math.min(cows.length, Math.floor((a.length - 5) / 5), Math.floor((b.length - 5) / 5));
  for (let ci = 0; ci < maxC; ci++) {
    const c = cows[ci];
    c.x = lerp(a[k], b[k], t); c.y = lerp(a[k + 1], b[k + 1], t); c.vx = a[k + 2]; c.vy = a[k + 3]; c.ang = a[k + 4]; k += 5;
  }
  if (k + 4 < a.length && k + 4 < b.length) {
    ball.x = lerp(a[k], b[k], t); ball.y = lerp(a[k + 1], b[k + 1], t); ball.vx = a[k + 2]; ball.vy = a[k + 3];
    ball.h = lerp(a[k + 4] || 0, b[k + 4] || 0, t);
  }
  const scEl = _uiElV57('replayScrubV57'), tmEl = _uiElV57('replayTimeV57');
  if (scEl && document.activeElement !== scEl) { scEl.max = String(Math.max(1, replayFrames.length - 1)); scEl.value = String(Math.round(replayIdx)); }
  if (tmEl) tmEl.textContent = (replayIdx * 2 / 60).toFixed(1) + 'с';
}
function endReplay() {
  $('replayTag').classList.add('hide');
  if (_externalReplayV72) {
    _externalReplayV72 = false;
    if (_externalReturnToV72 === 'end') { setState('end'); setScreen('end'); applyUIState(); return; }
    goHome(); return;
  }
  if (state === 'replay' && matchCfg._highlightReview) { matchCfg._highlightReview = false; setState('end'); setScreen('end'); applyUIState(); return; }
  afterGoal();
}
const bannerEl = () => _uiElV57('banner');

// ================== Ход матча ==================
function setCenter(t) { const el = _uiElV57('center'); if (setCenter.last !== t) { setCenter.last = t; if (el) el.innerHTML = t ? `<span>${t}</span>` : ''; } }
function updateHUD() {
  const hudEl = _uiElV57('hud');
  const hudHidden = !!(hudEl && hudEl.classList.contains('hide'));
  const t = Math.max(0, Math.ceil(timeLeft)), ts = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  if (!hudHidden) {
    const s0 = _uiElV57('s0'), s1 = _uiElV57('s1'), tm = _uiElV57('tm');
    if (updateHUD.a !== score[0]) {
      if (s0) {
        s0.textContent = score[0];
        if (updateHUD.a !== undefined && s0.parentElement) { const p = s0.parentElement; p.classList.remove('sb-pop'); void p.offsetWidth; p.classList.add('sb-pop'); }
      }
      updateHUD.a = score[0];
    }
    if (updateHUD.b !== score[1]) {
      if (s1) {
        s1.textContent = score[1];
        if (updateHUD.b !== undefined && s1.parentElement) { const p = s1.parentElement; p.classList.remove('sb-pop'); void p.offsetWidth; p.classList.add('sb-pop'); }
      }
      updateHUD.b = score[1];
    }
    if (updateHUD.t !== ts) { if (tm) tm.textContent = ts; updateHUD.t = ts; }
  }
  const boardKey = `${score[0]}:${score[1]}:${ts}:${sideTeam[0].id}:${sideTeam[1].id}:${lastGoalInfoV71}:${curEnv ? curEnv.weather : ''}`;
  if (updateHUD.board !== boardKey) { drawStadiumScoreboard(); updateHUD.board = boardKey; }
}
let _gkLives = 3, _gkSaves = 0, _gkWave = 1, _gkWaveCd = 65;
function startMatchNow(cfg) {
  if (typeof clearTrainPropsV57 === 'function') clearTrainPropsV57();
  ruleModalState = null; restartStateV17 = null; if (typeof restartArcV55 !== 'undefined' && restartArcV55) restartArcV55.visible = false;
  ['career', 'careerCup', 'tactic', 'utManaged', 'utMode', 'net', 'netMatchId', 'netRanked', 'startRedTeam0', 'startScore', 'timeOverride', 'customMode', 'challengeId', 'dailyDate', 'diffOverride', 'mutTurbo', 'weatherOverride', 'todOverride', 'careerStartStamV71'].forEach(k => delete matchCfg[k]);
  let effCfg = Object.assign({}, cfg || {});
  const modsV72 = window.CowballModules;
  if (modsV72?.career?.decorateMatchConfig) effCfg = modsV72.career.decorateMatchConfig(effCfg);
  if (modsV72?.net?.onStartMatchNow) effCfg = modsV72.net.onStartMatchNow(effCfg);
  Object.assign(matchCfg, effCfg);
  cfg = matchCfg;
  matchCfg.formB = pickAIForm(matchCfg); matchCfg.styleB = pickAIStyle();
  matchCfg.liveTrapT = 0; matchCfg.livePressT = 0; lastGoalInfoV71 = '';
  buildMatch(matchCfg);
  for (let i = 0; i < cows.length; i++) { const c = cows[i]; c.mGoals = c.mShots = c.mPasses = c.mSaves = c.mSteals = 0; c.shieldT = 0; c.giveGoT = 0; c.pivotT = 0; c.chestAnim = 0; }
  score = (cfg && Array.isArray(cfg.startScore) && cfg.startScore.length === 2) ? [Number(cfg.startScore[0]) || 0, Number(cfg.startScore[1]) || 0] : [0, 0];
  matchCfg._effTimeSec = (cfg && Number(cfg.timeOverride) > 0) ? Number(cfg.timeOverride) : settings.time;
  timeLeft = matchCfg._effTimeSec;
  _gkLives = 3; _gkSaves = 0; _gkWave = 1; _gkWaveCd = 65; ball._gkWaveShotV72 = false; ball._shotDistV72 = 0;
  matchFrames = 0; stats = newStats(); lastMinute = false; clearRecV62(); hitstopT = 0; fovKick = 0; matchHighlightsV56 = [];
  ballDirtV68 = 0; pyroSmokeAmtV68 = 0;
  clearParticles(); bannerEl().innerHTML = ''; chipTxt = ''; const chEl = _uiElV57('chips'); if (chEl) chEl.innerHTML = '';
  applyEnv((cfg && cfg.todOverride) || settings.tod, (cfg && cfg.weatherOverride) || settings.weather); introEv = {};
  if (cbPitchWearV68) cbPitchWearV68.resetMatch(curEnv.weather === 'snow' || settings.stadium === 'winter');
  resetFrameClockV73();
  if (cfg && (cfg.skipIntro || cfg.customMode === 'foottennis' || cfg.customMode === 'gkSurvival' || cfg.challengeId)) { startKickoff(); } else { beginReady(true); }
}
const INTRO = { P1: 270, P2: 640, P3: 730, TOT: 880 };   // выход из тоннеля, стартовые составы, капитаны и рукопожатие, отсчёт 3-2-1
function lineupHTML() {
  const side = (ti) => {
    const tm = sideTeam[ti], list = cows.filter(c => c.team === ti), ord = { gk: 0, df: 1, mf: 2, fw: 3 };
    list.sort((a, b) => ord[a.role] - ord[b.role] || a.num - b.num);
    const n = r => list.filter(c => c.role === r).length, form = [n('df'), n('mf'), n('fw')].filter(x => x > 0).join('-');
    const rl = { gk: 'ВРТ', df: 'ЗАЩ', mf: 'ПЗ', fw: 'НАП' };
    return `<div class="lu" style="--tc:${hex(sideKit[ti])}"><div class="luH"><span>${tm.nation ? tm.flag : '🐄'}</span><b>${tm.name}</b><em>${form || ''}</em></div>${list.map((c, i) => `<div class="luR" style="--d:${i * 70}ms"><i>${c.num}</i><span>${c.pname}</span><small>${rl[c.role] || ''}</small></div>`).join('')}<div class="luF">Стартовый состав</div></div>`;
  };
  return `<div class="lineup">${side(0)}<div class="luVs">VS</div>${side(1)}</div>`;
}
const ezs = p => { p = clamp(p, 0, 1); return p * p * (3 - 2 * p); };
const plate = (t, col, sub) => `<div class="gb s" style="--tc:${hex(col)}"><div><div class="gt">${t.nation ? t.flag + ' ' : '🐄 '}${t.name}</div><div class="gs">${sub}</div></div></div>`;
function assignLk() { const n = [0, 0]; cows.forEach(c => { c.lk = n[c.team]++; }); }
function ensureTunnelEntrance(){
  let g=scene.getObjectByName('CowballTunnelEntrance');
  if(!g){
    g=new THREE.Group(); g.name='CowballTunnelEntrance';
    const dark=new THREE.MeshStandardMaterial({color:0x101b2a,roughness:.92}), trim=new THREE.MeshStandardMaterial({color:0x9baec4,metalness:.25,roughness:.6});
    const back=new THREE.Mesh(new THREE.BoxGeometry(5.1,3.1,.35),dark); back.position.set(0,1.55,-6.9); g.add(back);
    const left=new THREE.Mesh(new THREE.BoxGeometry(.35,3.5,.55),trim); left.position.set(-2.7,1.75,-.12); g.add(left);
    const right=left.clone(); right.position.x=2.7; g.add(right);
    const top=new THREE.Mesh(new THREE.BoxGeometry(5.7,.35,.6),trim); top.position.set(0,3.45,-.12); g.add(top);
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(4.9,7),new THREE.MeshLambertMaterial({color:0x263444})); floor.rotation.x=-Math.PI/2; floor.position.set(0,.012,-3.45); g.add(floor);
    const wallM=new THREE.MeshLambertMaterial({color:0x182436}), lightM=new THREE.MeshBasicMaterial({color:0xcfe8ff}), lineM=new THREE.MeshBasicMaterial({color:0xb8ff3d});
    [-2.55,2.55].forEach(sx=>{const w=new THREE.Mesh(new THREE.BoxGeometry(.2,3.2,7),wallM); w.position.set(sx,1.6,-3.5); g.add(w);});
    const roof=new THREE.Mesh(new THREE.BoxGeometry(5.3,.2,7),wallM); roof.position.set(0,3.3,-3.5); g.add(roof);
    const strip=new THREE.Mesh(new THREE.BoxGeometry(.4,.06,6.4),lightM); strip.position.set(0,3.17,-3.5); g.add(strip);
    [-1.2,1.2].forEach(lx=>{const ln=new THREE.Mesh(new THREE.BoxGeometry(.08,.015,6.6),lineM); ln.position.set(lx,.02,-3.4); g.add(ln);});
    g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}}); scene.add(g);
  }
  g.position.set(0,0,-(hz+3)*(fieldVisualScale||1));
  g.scale.setScalar(fieldVisualScale||1);
  freezeStatic(g);
}
function beginReady(full) {
  if(full) ensureTunnelEntrance();
  introFull = !!full; introT = 0; introEv = {}; lastCount = 0; readyT = full ? INTRO.TOT : 150; assignLk();
  if (full) {
    camPos.set(-9.5 * fieldVisualScale, 15.2, 8.8 * fieldVisualScale);
    camLook.set(0, 1.0, -2.0 * fieldVisualScale);
    camera.position.copy(camPos);
  }
  cows.forEach(c => {
    c.faceAng = undefined;
    if (full) {   // обе команды выходят из тоннеля северной трибуны и строятся шеренгами лицом к камере
      c.introTargetX = c.x; c.introTargetY = c.y;
      c.lx = W / 2 + (c.team ? 1 : -1) * (30 + c.lk * 27); c.ly = H / 2 - 26;
      c.introStartX = W / 2 + (c.team ? 14 : -14); c.introStartY = FY - 150 * fieldVisualScale; c.x = c.introStartX; c.y = c.introStartY; c.g.visible = true;
    } else c.g.visible = true;
  });
  setState('ready'); resetInputs(); resetFrameClockV73();
  if (full) Audio_.music.play('match'); else Audio_.music.stop();
}
function startKickoff() {
  introFull = false;
  cows.forEach(c => { c.faceAng = undefined; c.g.visible = true; delete c.introTargetX; resetCowPoseState(c); });
  // Matchday soundtrack ends before the first whistle; only stadium ambience and gameplay SFX remain.
  Audio_.music.stop(); Audio_.crowd(0.6);
  ball.x = W / 2; ball.y = H / 2; ball.h = ball.vh = 0; ball.vx = ball.vy = 0; ball.carrier = null; ball.holder = null;
  bannerEl().innerHTML = ''; setCenter(''); setState('play'); flashT = 55; SFX.kickoff(); say('kickoff');
  resetFrameClockV73();
  if (typeof trainV28 !== 'undefined' && trainV28 && trainV28.on && matchCfg && matchCfg.training && trainV28.kind === 'freekick' && typeof setupFreekickSpotV57 === 'function') {
    setupFreekickSpotV57();
  }
}
function stepIntro(dt) {
  introT += dt; const T = introT, I = INTRO, nT = Math.max(1, cows.filter(o => o.team === 0).length), dur = I.P1 - 8 * (nT - 1) - 10, ev = introEv, tA = sideTeam[0], tB = sideTeam[1];
  cows.forEach(c => {
    const ox = c.x, oy = c.y, dly = c.lk * 8; let tx, ty;
    if (T < I.P2) { const p = ezs((T - dly) / dur); tx = lerp(c.introStartX, c.lx, p); ty = lerp(c.introStartY, c.ly, p); }
    else if (T < I.P3) { const p = ezs((T - I.P2) / (I.P3 - I.P2)); tx = lerp(c.lx, c.introTargetX, p); ty = lerp(c.ly, c.introTargetY, p); }
    else { tx = c.introTargetX; ty = c.introTargetY; }
    c.x = tx; c.y = ty; c.g.visible = true;
    if (T >= I.P3) c.vx = c.vy = 0; else { c.vx = (c.x - ox) / Math.max(dt, 0.001); c.vy = (c.y - oy) / Math.max(dt, 0.001); }
    c.faceAng = (T >= dly + dur && T < I.P2) ? -Math.PI / 2 : (T >= I.P3 ? (c.team ? Math.PI : 0) : undefined);
  });
  if (T >= I.P2 - 75 && T < I.P2 + 35) {
    const cp = clamp((T - (I.P2 - 75)) / 92, 0, 1);
    coinPropV53.visible = true;
    coinPropV53.position.set(0, 1.35 + Math.sin(cp * Math.PI) * 2.25, 0);
    coinPropV53.rotation.set(T * 0.44, T * 0.14, 0.3);
  } else coinPropV53.visible = false;
  if (!ev.a) { ev.a = 1; Audio_.crowd(0.55); SFX.cheer(0.5, 3); SFX.anthem(); bannerEl().innerHTML = `<div class="gb s" style="--tc:${hex(sideKit[0])}"><div><div class="gt">КОМАНДЫ ВЫХОДЯТ ИЗ ТОННЕЛЯ</div><div class="gs">Предматчевое представление · Cowball Stadium</div></div></div>`; }
  if (T >= I.P1 && !ev.b) { ev.b = 1; SFX.cheer(0.7, 4); Audio_.swell(0.6, 4); bannerEl().innerHTML = lineupHTML(); }
  if (T >= I.P2 - 70 && !ev.c) { ev.c = 1; SFX.coinToss(); bannerEl().innerHTML = `<div class="gb s" style="--tc:${hex(sideKit[0])}"><div><div class="gt">ЖЕРЕБЬЁВКА КАПИТАНОВ</div><div class="gs">Выбор стороны поля и права первого удара</div></div></div>`; }
  if (T >= I.P2 && !ev.d) { ev.d = 1; SFX.handshake(); SFX.whistle(0.25); Audio_.swell(0.42, 2.5); bannerEl().innerHTML = `<div class="gb s" style="--tc:${hex(sideKit[1])}"><div><div class="gt">ПРИВЕТСТВИЕ ПЕРЕД МАТЧЕМ</div><div class="gs">${tA.nation ? tA.flag + ' ' : ''}${tA.name} · ${tB.nation ? tB.flag + ' ' : ''}${tB.name} · Fair Play</div></div></div>`; }
  if (T >= I.P3) { coinPropV53.visible = false; if (!ev.e) { ev.e = 1; bannerEl().innerHTML = ''; } const n = Math.max(1, Math.ceil((I.TOT - T) / 50)); if (n !== lastCount) { lastCount = n; SFX.beep(false); } setCenter(String(n)); if (T >= I.TOT) startKickoff(); } else setCenter('');
}
// --- завершение матча: три свистка, рукопожатия, празднование победителя ---
const outroTimersV50 = [];
function outroTimerV50(fn, ms) { const id = setTimeout(() => { const k = outroTimersV50.indexOf(id); if (k >= 0) outroTimersV50.splice(k, 1); fn(); }, ms); outroTimersV50.push(id); return id; }
function cancelOutroTimersV50() { while (outroTimersV50.length) clearTimeout(outroTimersV50.pop()); }
function beginOutro() {
  cancelOutroTimersV50(); setCenter(''); assignLk(); SFX.whistle(0.9); outroTimerV50(() => { if (state === 'outro') SFX.whistle(0.9); }, 450); outroTimerV50(() => { if (state === 'outro') SFX.whistle(1.2); }, 900);
  Audio_.crowd(0.5); ball.carrier = null; ball.holder = null; outroT = 0; outroGreet = false; outroCheer = false;
  outroWinner = score[0] === score[1] ? -1 : (score[0] > score[1] ? 0 : 1);
  cows.forEach(c => { c.ox = c.x; c.oy = c.y; c.faceAng = undefined; c.ctrl = null; });
  resetInputs(); setState('outro');
  const tA = sideTeam[0], tB = sideTeam[1];
  const finalName = t => `${t.nation ? t.flag + ' ' : ''}${t.name}`;
  const finalTitle = outroWinner < 0 ? 'НИЧЬЯ' : 'ПОБЕДА!';
  const finalSub = outroWinner < 0 ? 'ФИНАЛЬНЫЙ СВИСТОК' : `${finalName(sideTeam[outroWinner])} · ФИНАЛЬНЫЙ СВИСТОК`;
  bannerEl().innerHTML = `<div class="gb" style="--tc:${hex(outroWinner >= 0 ? sideKit[outroWinner] : 0xffffff)}"><div><div class="gt">${finalTitle}</div><div class="gs">${finalName(tA)} ${score[0]} : ${score[1]} ${finalName(tB)}<br>${finalSub}</div></div></div>`;
}
function stepOutro(dt) {
  outroT += dt; const T = outroT, A = 70, B = 230, C = 340, END = outroWinner >= 0 ? 520 : 400;
  const teamCounts = [cows.filter(o => o.team === 0).length, cows.filter(o => o.team === 1).length];
  cows.forEach(c => {
    const ox = c.x, oy = c.y, n = teamCounts[c.team], sx = W / 2 + (c.team ? 16 : -16) * fieldVisualScale, sy = H / 2 + (c.lk - (n - 1) / 2) * 28 * fieldVisualScale, p = ezs((T - A) / (B - A));
    c.x = lerp(c.ox, sx, p); c.y = lerp(c.oy, sy, p); c.vx = (c.x - ox) / Math.max(dt, 0.001); c.vy = (c.y - oy) / Math.max(dt, 0.001);
    c.faceAng = T >= B ? ((T >= C && outroWinner >= 0) ? -Math.PI / 2 : (c.team ? Math.PI : 0)) : undefined;   // две шеренги лицом друг к другу, затем к трибунам
  });
  outroGreet = T >= B && T < C;
  if (T >= B && !introEv.o1) { introEv.o1 = 1; bannerEl().innerHTML = ''; SFX.cheer(0.5, 2.5); }
  if (T >= C && outroWinner >= 0) {
    if (!outroCheer) { outroCheer = true; lastScorer = outroWinner; celeb = cows.find(c => c.team === outroWinner && c.role !== 'gk'); goalT = 0; goalFx = 0; burstConfetti(sideTeam[outroWinner].c1); SFX.cheer(0.9, 4); SFX.horn(); }
    goalT += dt; if (goalT > goalFx * 28) { goalFx++; spawnFirework((_fxRandV72() - 0.5) * 30, 7 + _fxRandV72() * 6, -4 - _fxRandV72() * 6, [sideTeam[outroWinner].c1, 0xffffff, 0xb8ff3d][goalFx % 3]); }
  }
  if (T >= END) finishMatchNow();
}
function pauseGame() {
  if (window.CowballModules?.net?.onPauseCheck?.()) return;
  if (state === 'play' || state === 'ready' || state === 'rule' || state === 'goal' || state === 'replay') { pauseGame.from = state; if (typeof restartArcV55 !== 'undefined' && restartArcV55) restartArcV55.visible = false; setState('paused'); resetInputs(); resetFrameClockV73(); }
}
function resumeGame() {
  if (state === 'paused') {
    const target = pauseGame.from || 'play';
    setState(target); resetFrameClockV73();
    if (target === 'rule' && ruleModalState && !restartStateV17 && typeof cbTakeRestart === 'function') {
      const tok = ruleModalState;
      setTimeout(() => {
        if (ruleModalState === tok && state === 'rule') {
          const ac = tok.type === 'penalty' ? 'shot' : tok.type === 'corner' ? 'cross' : tok.type === 'goalkick' ? 'lob' : 'pass';
          cbTakeRestart(ac);
        }
      }, 220);
    }
  }
}
let _goalHuddlersV57 = [];
function goal(team) {
  if (state !== 'play') return;
  if (typeof trainV28 !== 'undefined' && trainV28 && trainV28.on && matchCfg && matchCfg.training && trainV28.kind === 'targets') {
    netHit(team, ball.y, ball.h || 0, Math.hypot(ball.vx, ball.vy));
    let hitTarget = false;
    if (team === 0 && Array.isArray(trainV28.targets)) {
      for (let i = 0; i < trainV28.targets.length; i++) {
        const tgt = trainV28.targets[i];
        if (tgt && !tgt.hit && Math.hypot(ball.x - tgt.x, ball.y - tgt.y) < 28 && Math.abs((ball.h || 0) - tgt.h) < 0.85) {
          tgt.hit = true;
          if (tgt.mesh) tgt.mesh.visible = false;
          score[0] += 2;
          hitTarget = true;
          try { SFX.bell(); } catch (_) {}
          if (effParts()) for (let k = 0; k < 10; k++) sparkPool.spawn(wx(tgt.x), tgt.h, wz(tgt.y), (_fxRandV72() - 0.5) * 0.08, 0.05 + _fxRandV72() * 0.06, (_fxRandV72() - 0.5) * 0.08, 0xffd23f, 22);
          break;
        }
      }
      if (trainV28.targets.every(t => t.hit)) {
        trainV28.targets.forEach(t => { t.hit = false; if (t.mesh) t.mesh.visible = true; });
      }
    }
    if (!hitTarget && team === 0) {
      score[0] += 1;
      try { SFX.whistle(0.24); } catch (_) {}
    }
    const me = players[0] && players[0].cow;
    if (me) {
      me.x = FX + FW * 0.60; me.y = H / 2; me.vx = 0; me.vy = 0;
      ball.x = me.x + 22; ball.y = me.y; ball.vx = 0; ball.vy = 0; ball.h = 0; ball.vh = 0;
      ball.carrier = me; ball.holder = null;
    } else {
      ball.x = W / 2; ball.y = H / 2; ball.vx = 0; ball.vy = 0; ball.h = 0; ball.vh = 0; ball.carrier = null; ball.holder = null;
    }
    return;
  }
  if (matchCfg && matchCfg.customMode === 'gkSurvival') {
    ball._gkWaveShotV72 = false;
    netHit(team, ball.y, ball.h || 0, Math.hypot(ball.vx, ball.vy));
    if (team === 1) {
      _gkLives = Math.max(0, _gkLives - 1);
      score[1]++;
      SFX.whistle(0.5); SFX.boo();
      if (_gkLives <= 0) {
        bannerEl().innerHTML = `<div class="gb" style="--tc:${hex(sideKit[1])}"><div><div class="gt">ИГРА ОКОНЧЕНА</div><div class="gs">Сейвы: ${_gkSaves} · Волна ${_gkWave}</div></div></div>`;
        endMatch();
        return;
      }
      bannerEl().innerHTML = `<div class="gb s" style="--tc:${hex(sideKit[1])}"><div><div class="gt">ПРОПУЩЕНО!</div><div class="gs">Осталось жизней: ${_gkLives}</div></div></div>`;
      resetPositions(); beginReady(false);
    }
    return;
  }
  if (!(ball.onTarget > 0 && ball.shotSide === team)) { stats.shots[team]++; stats.on[team]++; }
  netHit(team, ball.y, ball.h || 0, Math.hypot(ball.vx, ball.vy)); score[team]++; lastScorer = team; goalT = 0; goalFx = 0; goalCamBX = clamp(wx(ball.x), -hx, hx); goalCamBZ = clamp(wz(ball.y), -hz * 0.6, hz * 0.6); resetInputs(); replayFrames = null;
  try { window.CowballModules?.net?.onGoal?.(team, score); } catch (_) {}
  const ownGoal = !!(lastTouch && lastTouch.team !== team && dBall(lastTouch) < 120);
  celeb = (!ownGoal && lastTouch && lastTouch.team === team)
    ? lastTouch
    : cows.filter(c => c.team === team && !c.dismissed).sort((a, b) => dBall(a) - dBall(b))[0] || cows.find(c => c.team === team);
  _goalHuddlersV57 = celeb ? cows.filter(m => m.team === lastScorer && m !== celeb && m.role !== 'gk' && !m.dismissed).sort((a, b) => Math.hypot(a.x - celeb.x, a.y - celeb.y) - Math.hypot(b.x - celeb.x, b.y - celeb.y)).slice(0, 2) : [];
  if (!ownGoal && celeb) celeb.mGoals = (celeb.mGoals || 0) + 1;
  if (!ownGoal && (ball._shotDistV72 || 0) >= 220 && stats.longGoals) { stats.longGoals[team] = (stats.longGoals[team] || 0) + 1; }
  const lateLead = timeLeft <= 12 && score[team] === score[1 - team] + 1;
  const headline = ownGoal ? 'АВТОГОЛ!' : lateLead ? 'ПОБЕДНЫЙ ГОЛ!' : 'ГОЛ!';
  const scorerName = (celeb && celeb.pname) ? celeb.pname : sideTeam[team].name;
  const totTime = Math.max(1, (matchCfg && matchCfg._effTimeSec) || settings.time);
  const matchMin = clamp(Math.round((1 - timeLeft / totTime) * 90), 1, 90);
  lastGoalInfoV71 = `${scorerName} ${matchMin}'`;
  if (_recCountV62 > 4) lastReplayFramesV72 = snapshotRecV62(58);
  saveHighlightV56('goal', `${headline} · ${scorerName}`, `${sideTeam[0].code} ${score[0]} : ${score[1]} ${sideTeam[1].code}`);
  if (celeb && comp && !matchCfg.versus) {
    comp.scorers = comp.scorers || {};
    const sk = `${sideTeam[team].code}:${scorerName}`;
    comp.scorers[sk] = (comp.scorers[sk] || 0) + 1;
  }
  setState('goal'); lightPulse = 1; addShake(0.36); goalFlash(); SFX.whistle(0.5); SFX.horn(); SFX.goal(sPan(ball.x)); SFX.cheer(0.65, 3.2); Audio_.music.stop();
  setTimeout(() => { if (state === 'goal') SFX.creature(sideTeam[team].kind, true, 0); }, 300);
  triggerHaptic([80, 40, 140]);
  const pyro = settings.stadiumPyro || 'classic';
  pyroSmokeAmtV68 = pyro === 'smoke' ? 1.35 : 0.42;
  if (atmoFxV68) atmoFxV68.setPyroBurst((team === 0 ? 1 : -1) * (hx + 1.0) * (fieldVisualScale || 1), 0, sideTeam[team].c1);
  if (cbMatchVfxV78 && effParts()) {
    const gxSw = (team === 0 ? 1 : -1) * hx * (fieldVisualScale || 1);
    cbMatchVfxV78.spawnShockwave(gxSw, 0.08, wz(ball.y), sideTeam[team].c1, 5.2, 34);
    cbMatchVfxV78.spawnShockwave(gxSw, 0.12, wz(ball.y), 0xb8ff3d, 3.8, 26);
    cbMatchVfxV78.spawnPyroJet(gxSw + (team === 0 ? 0.7 : -0.7), gw * 0.56, sideTeam[team].c1);
  }
  if (pyro === 'neon') {
    burstConfetti(0xb8ff3d);
    if (effParts()) {
      const gx = (team === 0 ? 1 : -1) * hx * (fieldVisualScale || 1);
      [0x2ff3ff, 0xff2fd6, 0xb8ff3d].forEach((nc, ni) => {
        for (let k = 0; k < 7; k++) sparkPool.spawn(gx, 0.3 + k * 0.28, (ni - 1) * 1.4, (_fxRandV72() - 0.5) * 0.08, 0.06 + _fxRandV72() * 0.06, (_fxRandV72() - 0.5) * 0.08, nc, 26 + _fxRandV72() * 12);
      });
    }
  } else if (pyro === 'smoke') {
    burstConfetti(sideTeam[team].c1);
    if (effParts()) {
      const gx = (team === 0 ? 1 : -1) * (hx + 1.2) * (fieldVisualScale || 1);
      for (let k = 0; k < 18; k++) grassPool.spawn(gx, 0.25, (_fxRandV72() - 0.5) * 5.2, (_fxRandV72() - 0.5) * 0.05, 0.06 + _fxRandV72() * 0.05, (_fxRandV72() - 0.5) * 0.05, sideTeam[team].c1, 34 + _fxRandV72() * 14);
    }
  } else {
    burstConfetti(sideTeam[team].c1);
    if (pyro === 'fireworks') { spawnFirework(-12, 8.5, -5, sideTeam[team].c1); spawnFirework(12, 9.5, -5, 0xffd23f); }
  }
  if (effParts() && settings.uiAnim !== 'off' && window.CowballEngine && typeof window.CowballEngine.fireConfetti === 'function') {
    window.CowballEngine.fireConfetti('goal', hex(sideTeam[team].c1));
  }
  say('goal', true);
  const col = hex(sideTeam[team].c1);
  const telApi = window.CowballModules && window.CowballModules.matchTelemetry;
  const gMeta = (telApi && typeof telApi.formatGoalBroadcastMeta === 'function')
    ? telApi.formatGoalBroadcastMeta({ scorerName, teamName: sideTeam[team].name, scoreA: score[0], scoreB: score[1], matchMin, ownGoal, shotMeta: ball._shotMetaV81 || null })
    : { headlineLine: `${scorerName} · ${sideTeam[team].name} · ${score[0]} : ${score[1]}`, detailLine: ownGoal ? `${matchMin}' · Автогол` : (ball._shotMetaV81 ? `${matchMin}' · ${ball._shotMetaV81.tag} · ${ball._shotMetaV81.kmh} км/ч · ${ball._shotMetaV81.meters} м` : `${matchMin}'`) };
  bannerEl().innerHTML = `<div class="gb" style="--tc:${col}"><div><div class="gt">${headline}</div><div class="gs">${cbEsc(gMeta.headlineLine)}<span class="gs-meta">${cbEsc(gMeta.detailLine)}</span></div></div></div>`;
}
function afterGoal() {
  bannerEl().innerHTML = ''; clearParticles(); _goalHuddlersV57 = []; ball._shotMetaV81 = null; _shotChipUntilV81 = 0;
  if (timeLeft <= 0 || (settings.mutGoldenGoal && !matchCfg.training && score[0] !== score[1])) endMatch(); else { resetPositions(); beginReady(false); }
}
function endMatch() { beginOutro(); }
function finishMatchNow() {
  setCenter(''); bannerEl().innerHTML = ''; introEv = {}; cows.forEach(c => { c.faceAng = undefined; }); Audio_.crowd(0.2); settings.played++; if (!matchCfg.versus) settings.goals += score[0];
  if (!lastReplayFramesV72 && _recCountV62 > 4) lastReplayFramesV72 = snapshotRecV62(58);
  if (matchCfg && matchCfg.customMode === 'gkSurvival') {
    const ab = settings.arcadeBest || (settings.arcadeBest = { gkSurvival: 0, footTennisWins: 0 });
    ab.gkSurvival = Math.max(Number(ab.gkSurvival) || 0, _gkSaves);
    const coins = _gkSaves * 35;
    if (coins > 0 && window.CowballModules && window.CowballModules.ut && typeof window.CowballModules.ut.addRewardCoins === 'function') {
      window.CowballModules.ut.addRewardCoins(coins, `Выживание вратаря (${_gkSaves} сейвов)`);
    }
  }
  try { const a = matchCfg.tA.id, b = matchCfg.tB.id, k = [a, b].sort().join('|'), h = settings.h2h || (settings.h2h = {}), r = h[k] || (h[k] = {}); if (score[0] > score[1]) r[a] = (r[a] | 0) + 1; else if (score[1] > score[0]) r[b] = (r[b] | 0) + 1; else r.d = (r.d | 0) + 1; } catch (e) { window.__cbLog && window.__cbLog(e); }
  save();
  setState('end'); onMatchEnd({ score: score.slice(), stats, cfg: matchCfg });
}
let hitstopT = 0, fovKick = 0;
const _workerCowsV72 = [];
const _ballPredInV62 = { x: 0, y: 0, vx: 0, vy: 0, h: 0, vh: 0, spin: 0, windX: 0, windY: 0, weather: 'clear', left: 0, right: 0, top: 0, bottom: 0, goalHalfH: 0, bounceRestitution: 0.61, lowGrav: false };
const _ballPredOutV62 = { landingX: 0, landingY: 0, landingT: 0, interceptX: 0, interceptY: 0, interceptT: 0, goalArrivalSide: -1, goalArrivalY: null, samples: [] };
function stepGame(dt) {
  clock += dt;
  const netMod = window.CowballModules?.net;
  if (netMod?.isGuestRun?.()) { netMod.guestStep(dt); return; }
  if (state === 'ready' || state === 'play') stepDynamicWeatherV70(dt);
  if (state === 'ready') {
    readyT -= dt;
    if (introFull) stepIntro(dt);
    else {   // быстрый перезапуск после гола: позиции уже расставлены, только отсчёт
      const n = Math.max(1, Math.ceil(readyT / 50)); if (n !== lastCount) { lastCount = n; SFX.beep(false); } setCenter(String(n));
      for (let i = 0; i < cows.length; i++) { cows[i].vx = cows[i].vy = 0; }
      if (readyT <= 0) startKickoff();
    }
  } else if (state === 'play') {
    if (hitstopT > 0) { hitstopT = Math.max(0, hitstopT - dt); return; }
    matchFrames += dt; timeLeft -= dt / 60;
    if (flashT > 0) { flashT -= dt; setCenter('ВПЕРЁД!'); } else setCenter('');
    if (!lastMinute && closingIntensity() > 0) { lastMinute = true; say('last', true); }
    const eng = window.CowballEngine;
    if (eng) {
      while (_cowGridEntsV62.length < cows.length) _cowGridEntsV62.push({ x: 0, y: 0, team: 0, role: 'mf', radius: CR });
      _cowGridEntsV62.length = cows.length;
      for (let i = 0; i < cows.length; i++) {
        const c = cows[i], g = _cowGridEntsV62[i];
        g.x = c.x; g.y = c.y; g.team = c.team; g.role = c.role; g.radius = CR;
      }
      eng.rebuildEntityGrid(_cowGridEntsV62, FX, FY, FW, FH);
      const mf = Math.floor(matchFrames);
      const wNow = (curEnv && curEnv.weather) || settings.weather;
      if ((mf % 6) === 0) eng.updateInfluenceSync(_cowGridEntsV62, FX, FY, FW, FH);
      if ((mf % 3) === 0 && cows.length >= 10 && eng.tacticalWorker && eng.tacticalWorker.isWorkerActive) {
        while (_workerCowsV72.length < cows.length) _workerCowsV72.push({ idx: 0, team: 0, role: 'mf', x: 0, y: 0, vx: 0, vy: 0, homeY: 0, hasBall: false });
        _workerCowsV72.length = cows.length;
        for (let i = 0; i < cows.length; i++) {
          const c = cows[i], wc = _workerCowsV72[i];
          wc.idx = i; wc.team = c.team; wc.role = c.role; wc.x = c.x; wc.y = c.y; wc.vx = c.vx; wc.vy = c.vy;
          wc.homeY = c.home ? (c.home[1] || 0) : 0; wc.hasBall = ball.carrier === c;
        }
        eng.tacticalWorker.evaluateFrame({
          left: FX, top: FY, right: FX + FW, bottom: FY + FH,
          ballX: ball.x, ballY: ball.y, ballVx: ball.vx, ballVy: ball.vy,
          ballH: ball.h || 0, ballVh: ball.vh || 0, ballSpin: ball.curve || 0, ballTopspin: ball.topspin || 0,
          windX: matchWindV56.x, windY: matchWindV56.y, weather: wNow,
          wetness: grassShaderUniformsV61 ? grassShaderUniformsV61.uWetness.value : 0,
          lowGrav: !!settings.mutLowGrav, cows: _workerCowsV72
        });
      }
      if ((mf % 12) === 0 && eng.noise) {
        const wAmp = wNow === 'snow' ? 1.8 : wNow === 'rain' ? 1.5 : 0.7;
        const gGust = eng.noise.windGust(clock * 0.004, wAmp);
        matchWindV56.x = clamp(matchWindV56.x * 0.92 + gGust.x * 0.25, -7, 7);
        matchWindV56.y = clamp(matchWindV56.y * 0.92 + gGust.y * 0.25, -7, 7);
        grassShaderUniformsV61.uWind.value.set(matchWindV56.x, matchWindV56.y);
      }
      if (!ball.carrier && !ball.holder && (Math.hypot(ball.vx, ball.vy) > 1.8 || (ball.h || 0) > 0.1)) {
        _ballPredInV62.x = ball.x; _ballPredInV62.y = ball.y; _ballPredInV62.vx = ball.vx; _ballPredInV62.vy = ball.vy;
        _ballPredInV62.h = ball.h || 0; _ballPredInV62.vh = ball.vh || 0; _ballPredInV62.spin = ball.curve || 0;
        _ballPredInV62.windX = matchWindV56.x; _ballPredInV62.windY = matchWindV56.y; _ballPredInV62.weather = wNow;
        _ballPredInV62.left = FX; _ballPredInV62.right = FX + FW; _ballPredInV62.top = FY; _ballPredInV62.bottom = FY + FH;
        _ballPredInV62.goalHalfH = GH / 2;
        _ballPredInV62.bounceRestitution = wNow === 'rain' ? 0.68 : wNow === 'snow' ? 0.52 : 0.61;
        _ballPredInV62.lowGrav = !!settings.mutLowGrav;
        _ballPredV62 = eng.predictBallTrajectory(_ballPredInV62, 42, 3, _ballPredOutV62);
      } else {
        _ballPredV62 = null;
      }
    }
    if (matchCfg && matchCfg.customMode === 'gkSurvival') {
      _gkWaveCd -= dt;
      if (_gkWaveCd <= 0 && !ball.holder) {
        const shooters = cows.filter(o => o.team === 1 && o.role !== 'gk' && !o.dismissed);
        const shooter = shooters.length ? shooters[_gkWave % shooters.length] : cows.find(o => o.team === 1);
        if (shooter) {
          const distGoal = 175 + _simNext() * 75;
          const angOff = (_simNext() - 0.5) * 1.15;
          shooter.x = FX + Math.cos(angOff) * distGoal;
          shooter.y = H / 2 + Math.sin(angOff) * distGoal * 0.72;
          shooter.vx = 0; shooter.vy = 0;
          ball.x = shooter.x - 16; ball.y = shooter.y; ball.h = 0; ball.vh = 0;
          ball.carrier = null; ball.holder = null;
          const aimY = H / 2 + (_simNext() - 0.5) * (GH * 0.88);
          const [sdx, sdy] = norm(FX - ball.x, aimY - ball.y);
          const spWave = 9.8 + Math.min(7.5, _gkWave * 0.45);
          const kindChoice = _simNext();
          const liftW = kindChoice > 0.72 ? 0.22 : kindChoice > 0.35 ? 0.08 : 0.02;
          const curveW = kindChoice < 0.48 ? ((_simNext() - 0.5) * 0.068) : 0;
          kickBall(shooter, sdx, sdy, spWave, 'shot', liftW, curveW, liftW > 0.16 ? -0.02 : 0.015);
          ball._gkWaveShotV72 = true;
          _gkWave++;
          _gkWaveCd = Math.max(58, 125 - _gkWave * 3);
        }
      }
    }
    computeTeamInfo();
    for (let i = 0; i < cows.length; i++) updateCow(cows[i], dt);
    for (let i = 0, n = Math.max(1, Math.ceil(dt / 1.01)); i < n && state === 'play'; i++) { updateBall(dt / n); if (state === 'play') collide(); }
    if (state === 'play') {
      if ((matchCfg.liveTrapT || 0) > 0) matchCfg.liveTrapT = Math.max(0, matchCfg.liveTrapT - dt);
      if ((matchCfg.livePressT || 0) > 0) matchCfg.livePressT = Math.max(0, matchCfg.livePressT - dt);
      for (let pi = 0; pi < players.length; pi++) if (players[pi].perfectShotT > 0) players[pi].perfectShotT = Math.max(0, players[pi].perfectShotT - dt);
      updatePickups(dt); if (lastTouch) stats.poss[lastTouch.team] += dt; recordFrame(); renderChips();
      if (timeLeft <= 0) { timeLeft = 0; endMatch(); }
    }
    if ((matchFrames & 15) === 0) {
      const near = 1 - Math.min(Math.abs(ball.x - FX), Math.abs(ball.x - FX - FW)) / 260;
      Audio_.crowd(0.3 + 0.5 * Math.max(0, near));
      if (near > 0.52 && (Math.floor(matchFrames) % 240 === 0) && RealSnd && typeof RealSnd.chant === 'function') RealSnd.chant(sPan(ball.x), 0.7);
    }
  } else if (state === 'goal') {
    setCenter(''); goalT += dt; ballInNet(dt);
    const huddlers = _goalHuddlersV57;
    for (let i = 0; i < cows.length; i++) {
      const c = cows[i], hi = (celeb && goalT > 20 && goalT < 168) ? huddlers.indexOf(c) : -1;
      if (hi >= 0) {
        const ang = hi === 0 ? -2.35 : 2.35;
        const offX = clamp(celeb.x + Math.cos(ang) * 34, FX + CR, FX + FW - CR), offY = clamp(celeb.y + Math.sin(ang) * 34, FY + CR, FY + FH - CR);
        const dx = offX - c.x, dy = offY - c.y, dist = Math.hypot(dx, dy);
        if (dist > 14) { c.vx = lerp(c.vx, dx / dist * 2.0, 0.14 * dt); c.vy = lerp(c.vy, dy / dist * 2.0, 0.14 * dt); c.x += c.vx * dt; c.y += c.vy * dt; }
        else { c.vx *= 0.84; c.vy *= 0.84; c.faceAng = Math.atan2(-(celeb.y - c.y), celeb.x - c.x); }
      } else { c.vx *= 0.88; c.vy *= 0.88; }
    }
    if (goalT > goalFx * 28) { goalFx++; spawnFirework((_fxRandV72() - 0.5) * 30, 7 + _fxRandV72() * 6, -4 - _fxRandV72() * 6, [sideTeam[lastScorer].c1, 0xffffff, 0xb8ff3d][goalFx % 3]); }
    const goalEnd = timeLeft <= 0 ? 155 : 185;
    if (goalT >= goalEnd) { if (settings.replay && _recCountV62 > 20 && !(matchCfg && matchCfg.training)) startReplay(); else afterGoal(); }
  } else if (state === 'replay') { applyReplay(dt); }
  else if (state === 'outro') { stepOutro(dt); }
  if (state !== 'ready') coinPropV53.visible = false;
}

// ================== Анимация, зрители, камера ==================
const camPos = new THREE.Vector3(0, 17, 16), camLook = new THREE.Vector3(0, 0, 0.5), tP = new THREE.Vector3(), tL = new THREE.Vector3();
let goalCamBX = 0, goalCamBZ = 0;
window.CowballV2Hook = window.CowballV2Hook || {};
window.CowballV2Hook.getCam = () => ({ x: camera.position.x, y: camera.position.y, z: camera.position.z, lx: camLook.x, ly: camLook.y, lz: camLook.z, fov: camera.fov, state, goalT });
window.CowballV2Hook.getState = () => ({ state, screen, pauseFrom: pauseGame.from || null, hudHidden: $('hud').classList.contains('hide'), restart: !!restartStateV17, rule: !!ruleModalState, renderScale, autoPerfTier: _autoPerfTierV59, fpsAvg: Math.round(fpsAvg) });
window.CowballV2Hook.triggerGoal = t => goal(t | 0);
window.CowballV2Hook.triggerRestart = (t = 'throwin') => cbShowRestart(t, 0, FX + FW * 0.5, FY - 2, 'Мяч полностью пересёк боковую линию.');
const qTmp = new THREE.Quaternion(), axTmp = new THREE.Vector3();
const CAMS = [[17, 15], [11.2, 9.8], [27, 6.2], [4.8, 7.6], [13.8, 19.5]];
let camLeadX = 0, camLeadZ = 0, shakePhase = 0;
const _gaitTmpV67 = { rotZ: 0, posY: 0.62, hoofPitch: 0, planted: false };
const _ragTmpV67 = { active: false, roll: 0, pitch: 0, heightOffset: 0, legSplay: 0, headFlop: 0 };
function cowAnimExtra(c, spd, dt) {   // надстройка над базовой анимацией: стили бега, торможение, ведение, выпад, верховая борьба, празднование
  const run = clamp((spd - 1.2) / 1.4, 0, 1), spr = clamp((spd - 2.5) / 0.8, 0, 1), ph = c.phase, fx = effParts();
  if (c.xs === undefined) c.xs = spd;
  const acc = (spd - c.xs) / Math.max(dt, 0.25); c.xs = spd;
  if (acc < -0.07 && spd > 0.9) c.skid = 1; else if (c.skid > 0) c.skid = Math.max(0, c.skid - 0.07 * dt);
  if (c.tackleAnim > 0) c.tackleAnim = Math.max(0, c.tackleAnim - 0.055 * dt);
  if (c.headAnim > 0) c.headAnim = Math.max(0, c.headAnim - 0.08 * dt);
  if (c.chestAnim > 0) c.chestAnim = Math.max(0, c.chestAnim - 0.07 * dt);
  if (c.wallHopT > 0) c.wallHopT = Math.max(0, c.wallHopT - 0.045 * dt);
  const sk = c.skid || 0, ta = c.tackleAnim || 0, ha = c.headAnim || 0, ca = c.chestAnim || 0, wh = c.wallHopT || 0, piv = clamp((c.pivotT || 0) / 14, 0, 1), drib = ball.carrier === c && state === 'play';
  const jockey = (c.jockeyT || 0) > 0 || (state === 'play' && ball.carrier && ball.carrier.team !== c.team && c.role !== 'gk' && spd < 1.6 && dBall(c) < 95);
  for (let i = 0; i < c.legs.length; i++) {
    const lg = c.legs[i];
    if (sk > 0 && i < 2) lg.rotation.z += 0.42 * sk;
    if (ta > 0) lg.rotation.z += (i < 2 ? 0.65 : -0.32) * ta;
    if (jockey) lg.rotation.z += Math.sin(clock * 0.5 + i * Math.PI) * 0.16;
  }
  const bn = Math.abs(Math.sin(ph * 2));
  c.lift += bn * 0.018 * run + bn * 0.015 * spr - (jockey ? 0.05 : 0) - ta * 0.12;
  c.hd += Math.sin(ph * 2) * 0.07 * run - 0.09 * spr - (drib ? 0.05 : 0) - Math.sin(ha * Math.PI) * 0.45 + Math.sin(ca * Math.PI) * 0.18;
  c.body.rotation.z += -0.08 * spr + 0.18 * sk - 0.42 * ta - (jockey ? 0.06 : 0) - Math.sin(ca * Math.PI) * 0.24 - (c.shieldT > 0 ? 0.12 : 0);
  c.body.rotation.x += (drib ? Math.sin(ph) * ((c.agileT || 0) > 0 ? 0.095 : 0.06) : 0) + (piv > 0 ? Math.sin(piv * Math.PI) * 0.22 : 0) + (spd < 0.12 ? Math.sin(clock * 0.03 + (c.lk || 0)) * 0.015 : 0);
  c.body.rotation.y = 0;
  c.hopY = (state === 'menu' || state === 'ready' || state === 'rule' || state === 'replay')
    ? 0
    : Math.max(Math.sin(ha * Math.PI) * 0.34, Math.sin(ca * Math.PI) * 0.12, Math.sin(wh * Math.PI) * 0.62);
  if (state === 'goal' && c === celeb) {
    const v = (c.celebrationV15 !== undefined ? c.celebrationV15 : (score[0] + score[1]) % 8);
    if (v === 2) c.body.rotation.y = goalT * 0.25;
    else if (v === 1) c.hopY = Math.max(c.hopY, Math.abs(Math.sin(goalT * 0.35)) * 0.48);
    else if (v === 3) c.body.rotation.z += -0.58 * Math.min(1, goalT / 20);
  }
  const wthV55 = (typeof curEnv !== 'undefined' && curEnv.weather) || settings.weather;
  const stV55 = settings.stadium || 'classic';
  const dustColV55 = (wthV55 === 'snow' || stV55 === 'winter') ? 0xeef6ff : stV55 === 'desert' ? 0xe6c88a : 0xcdb98a;
  if (spr > 0.3 && fx && (c.dT = (c.dT || 0) + dt) > 5) {
    c.dT = 0;
    if (wthV55 === 'rain') {
      if (atmoFxV68 && cbGfxV68 && cbGfxV68.samplePuddle(wx(c.x), wz(c.y), grassShaderUniformsV61.uWetness.value) > 0.14) atmoFxV68.spawnRipple(wx(c.x), wz(c.y), 0.72);
    } else {
      grassPool.spawn(wx(c.x), 0.08, wz(c.y), -c.vx * 0.012, 0.025, -c.vy * 0.012, dustColV55, 16);
    }
  }
  if ((sk > 0.78 || ta > 0.72) && fx) {
    scatterGrass(c, 2, 0.04);
    if ((c.skidFxT = (c.skidFxT || 0) - dt) <= 0) {
      c.skidFxT = 6;
      const skidCol = (wthV55 === 'snow' || stV55 === 'winter') ? 0xd2e6f5 : stV55 === 'desert' ? 0xb48a52 : 0x3b2a19;
      spawnSkidV57(wx(c.x), wz(c.y), c.ang, skidCol);
    }
  }
}
const wrapAngleFast = a => { let r = (a + Math.PI) % 6.283185307179586; if (r < 0) r += 6.283185307179586; return r - Math.PI; };
let _cowAnimDtV63 = -1, _sm80V63 = 0.2, _sm75V63 = 0.25, _sm35V63 = 0.65;
function cowAnim(c, spd, dt) {
  if (c.rA === undefined) { c.rA = 0; c.lean = 0; c.turn = 0; c.pang = c.ang; c.pspd = spd; c.hd = 0; c.lift = 0; c.kE = 0; c.stum = c.stum || 0; c.headYaw = 0; }
  const gait = Math.min(1, spd / 2.0), d = Math.max(dt, 0.25);
  if (dt !== _cowAnimDtV63) { _cowAnimDtV63 = dt; _sm80V63 = 1 - Math.pow(0.8, dt); _sm75V63 = 1 - Math.pow(0.75, dt); _sm35V63 = 1 - Math.pow(0.35, dt); }
  const sm80 = _sm80V63, sm75 = _sm75V63, sm35 = _sm35V63;
  // Sync quadruped stride cycle to ground displacement so hooves plant cleanly on the grass.
  c.phase += spd * (0.095 + 0.025 * gait) * dt;
  c.rA += ((spd > 0.12 ? gait * 0.85 : 0) - c.rA) * sm80;
  const acc = (spd - c.pspd) / d; c.pspd = spd;
  const da = wrapAngleFast(c.ang - c.pang); c.pang = c.ang;
  c.turn += (clamp(da / d * 3, -0.34, 0.34) - c.turn) * sm75;
  c.lean += (clamp(-(gait * 0.08 + acc * 0.8), -0.22, 0.22) - c.lean) * sm80;
  const k = c.kickAnim > 0 ? c.kickAnim : 0; if (k > 0) c.kickAnim = Math.max(0, k - 0.09 * dt);
  c.kE += (k - c.kE) * sm35; const e = c.kE, kl = c.kickLeg || 0, kind = c.kickKind || 'kick';
  const kLean = kind === 'shot' ? -0.22 * e : kind === 'kick' ? -0.1 * e : kind === 'pass' ? -0.03 * e : 0;
  const drib = ball.carrier === c && state === 'play';
  const physG = window.CowballPhysicsV47;
  const useGait = !!(physG && typeof physG.computeQuadrupedGait === 'function');
  const plantedArr = c._legPlanted || (c._legPlanted = [false, false, false, false]);
  const fx = effParts();
  for (let i = 0; i < c.legs.length; i++) {
    const lg = c.legs[i];
    const legKick = i === kl ? e : (kind === 'shot' ? -e * 0.28 : 0);
    if (useGait) {
      const gRes = physG.computeQuadrupedGait(c.phase, c.rA / 0.85, i < 2, (i & 1) === 0, legKick, kind, _gaitTmpV67);
      let rotZ = gRes.rotZ;
      if (drib && i < 2 && legKick === 0) rotZ += Math.max(0, Math.sin(c.phase * 2 + i * Math.PI)) * 0.16;
      lg.rotation.z = rotZ;
      lg.position.y = gRes.posY;
      if (c.hoofs && c.hoofs[i]) c.hoofs[i].rotation.z = gRes.hoofPitch;
      if (!plantedArr[i] && gRes.planted && spd > 0.45 && (state === 'play' || state === 'ready')) {
        const sc = (CR / 22) * 0.68;
        const lx = (i < 2 ? 0.65 : -0.65) * sc, lz = ((i & 1) ? -0.33 : 0.33) * sc;
        const cs = Math.cos(c.ang), sn = Math.sin(c.ang);
        const hxPos = wx(c.x) + lx * cs + lz * sn, hzPos = wz(c.y) - lx * sn + lz * cs;
        if (spd > 1.85 && state === 'play' && fx && (i & 1) === 0) {
          grassPool.spawn(hxPos, 0.05, hzPos, -c.vx * 0.008 + (_fxRandV72() - 0.5) * 0.02, 0.02 + _fxRandV72() * 0.015, -c.vy * 0.008 + (_fxRandV72() - 0.5) * 0.02, GRASS_COLS[(_fxRandV72() * 4) | 0], 14);
        }
        checkWaterOrWearStepV68(hxPos, hzPos, c.ang, 0.24, 0.18, spd > 2.15 ? 0.026 : 0, spd > 2.15 ? 0.048 : 0, 0.34, 0.72, spd > 2.15 && state === 'play');
      }
      plantedArr[i] = gRes.planted;
    } else {
      const a = c.phase + (i === 0 || i === 3 ? 0 : Math.PI);
      const sw = kind === 'pass' ? 0.36 : kind === 'touch' ? 0.4 : kind === 'shot' ? 1.5 : 1.1;
      lg.rotation.z = Math.sin(a) * c.rA + (i === kl ? e * sw : 0);
      lg.position.y = 0.62 + Math.max(0, Math.cos(a)) * 0.045 * c.rA + (i === kl ? e * 0.06 : 0);
    }
  }
  if (c.stum > 0) c.stum = Math.max(0, c.stum - 0.04 * dt);
  const st = c.stum, stL = Math.sin(st * Math.PI) * 0.35, stR = Math.sin(st * 14) * 0.12 * st;
  c.body.rotation.z = c.lean + kLean + stL; c.body.rotation.x = -c.turn + stR;
  c.hd = -(kind === 'shot' ? 0.2 : 0.12) * e - (drib ? 0.08 : 0) - stL * 0.4; c.lift = kind === 'shot' ? e * 0.05 : 0;
}
function syncScene(dt) {
  const frozen = dt <= 0 || isWorldFrozenV73();
  dt = frozen ? 0 : Math.min(dt, 3);
  referee.visible = false;
  const cheer = state === 'goal' || (state === 'outro' && outroCheer);
  const cowAlpha = frozen ? 0 : Math.min(1, 0.2 * dt), leanAlpha = frozen ? 0 : Math.min(1, 0.25 * dt), yawAlpha = frozen ? 0 : Math.min(1, 0.16 * dt), posAlpha = frozen ? 0 : (1 - Math.pow(0.48, dt));
  const lodThresh = 480 - _autoLodTierV62 * 95;
  const physR = window.CowballPhysicsV47;
  for (let idx = 0; idx < cows.length; idx++) {
    const c = cows[idx], spd = Math.hypot(c.vx, c.vy);
    const ragPose = (c.ragT > 0 && physR && typeof physR.computeRagdollPose === 'function')
      ? physR.computeRagdollPose(c.ragT, c.ragMax || 26, c.ragDirX || 0, c.ragDirZ || 0, _ragTmpV67)
      : null;
    let jump = 0, flip = 0, headDown = 0, roll = 0;
    if (!frozen) {
      let target = null;
      if (c.role === 'gk') target = c.team === 0 ? 0 : Math.PI; else if (spd > 0.4) target = -Math.atan2(c.vy, c.vx);
      if (c.faceAng !== undefined) target = c.faceAng;
      const prevAngV28 = c.ang;
      if (target !== null) { const da = wrapAngleFast(target - c.ang); c.ang += clamp(da * cowAlpha, -0.3 * dt, 0.3 * dt); }
      { const turnV = wrapAngleFast(c.ang - prevAngV28) / Math.max(dt, 0.25), want = clamp(-turnV * 1.6, -0.22, 0.22) * Math.min(1, spd / 1.5);
        c.lean = (c.lean || 0) + (want - (c.lean || 0)) * leanAlpha; }
      cowAnim(c, spd, dt); cowAnimExtra(c, spd, dt);
      if (state !== 'play' && state !== 'pens') {
        if (c.diveT > 0) { c.diveT = Math.max(0, c.diveT - dt * 1.35); if (c.diveT <= 0) c.getUp = Math.min(18, c.getUp || 18); }
        if (c.getUp > 0) c.getUp = Math.max(0, c.getUp - dt * 1.5);
        if (c.ragT > 0) c.ragT = Math.max(0, c.ragT - dt * 1.5);
      }
      if (state === 'replay') {
        jump = 0; roll = 0; c.hopY = 0; c.diveT = 0; c.getUp = 0; c.ragT = 0;
      } else {
        if (cheer) {
          if (state === 'outro') {
            if (c.team === lastScorer) jump = Math.abs(Math.sin(clock * 0.21 + idx)) * (c === celeb ? 0.62 : 0.08);
            else headDown = -0.42;
          } else if (c.team === lastScorer) {
            const cv = (c.celebrationV15 !== undefined ? c.celebrationV15 : (score[0] + score[1]) % 8);
            jump = Math.abs(Math.sin(clock * 0.24 + idx)) * (c === celeb ? 0.72 : 0.55);
            if (c === celeb && goalT < 44 && cv <= 1) { const p = goalT / 44; flip = -p * Math.PI * 2; jump = Math.sin(p * Math.PI) * 1.8; }
          } else headDown = -0.65;
        }
        if (state === 'outro' && outroGreet) jump = Math.abs(Math.sin(clock * 0.22 + idx * 0.7)) * 0.2;
        if (ball.holder === c) headDown = -0.35;
        if (c.diveT > 0 || c.getUp > 0) {
          let kk;
          if (c.diveT > 0) { const pr = 1 - c.diveT / 26; kk = Math.min(1, pr * 2.4); kk = kk * kk * (3 - 2 * kk); jump = Math.sin(Math.min(1, pr * 1.3) * Math.PI) * 0.55; }
          else kk = Math.min(1, c.getUp / 20);
          roll = c.diveDir * (Math.cos(c.ang) >= 0 ? 1 : -1) * 1.3 * kk;
        }
      }
      const bob = Math.abs(Math.sin(c.phase * 2)) * 0.022 * Math.min(1, spd / 1.8) + (spd < 0.3 ? Math.sin(clock * 0.06 + idx) * 0.008 : 0);
      c.body.position.y = -1 + bob + c.lift;
      c.fl.rotation.z = flip - (ragPose && ragPose.active ? ragPose.pitch : 0);
      c.fl.rotation.x = roll + ((c.diveT > 0 || c.getUp > 0) ? 0 : (c.lean || 0)) + (ragPose && ragPose.active ? ragPose.roll : 0);
      if (ragPose && ragPose.active) {
        for (let li = 0; li < c.legs.length; li++) {
          c.legs[li].rotation.x = (li & 1 ? -1 : 1) * ragPose.legSplay;
          c.legs[li].rotation.z += (li < 2 ? 0.55 : -0.55) * ragPose.legSplay;
          if (c.hoofs && c.hoofs[li]) c.hoofs[li].rotation.z = 0.25 * (li < 2 ? -1 : 1);
        }
      } else {
        for (let li = 0; li < c.legs.length; li++) c.legs[li].rotation.x = 0;
      }
      const wantHeadYaw = (state === 'play' || state === 'rule') ? clamp(wrapAngleFast(-Math.atan2(ball.y - c.y, ball.x - c.x) - c.ang) * 0.5, -0.52, 0.52) : 0;
      c.headYaw = (c.headYaw || 0) + (wantHeadYaw - (c.headYaw || 0)) * yawAlpha;
      c.head.rotation.y = c.headYaw;
      c.head.rotation.z = (headDown || (Math.sin(c.phase) * 0.05 + c.hd)) + (ragPose && ragPose.active ? ragPose.headFlop : 0);
      const swPh = clock * (0.14 + 0.16 * Math.min(1, spd / 2.6)) + (c.tailPhase || idx);
      const runFrac = Math.min(1, spd / 2.6), excited = cheer ? 1 : 0;
      if (c.face) {
        const fc = c.face;
        fc.blinkT -= dt * 0.0167;
        if (fc.blinkT <= 0 && fc.blinkDur <= 0) { fc.blinkDur = 0.15; fc.blinkT = 1.6 + _fxRandV72() * 3.6; }
        let lidScale = runFrac > 0.78 ? 0.24 : 0.11;
        if ((ragPose && ragPose.active) || c.stum > 0.35 || c.diveT > 0) lidScale = 0.96;
        else if (fc.blinkDur > 0) {
          fc.blinkDur = Math.max(0, fc.blinkDur - dt * 0.0167);
          lidScale = clamp(Math.sin(clamp(1 - fc.blinkDur / 0.15, 0, 1) * Math.PI) * 1.0, lidScale, 1.0);
        }
        const wantLookYaw = clamp(wrapAngleFast(-Math.atan2(ball.y - c.y, ball.x - c.x) - c.ang - c.headYaw), -0.85, 0.85);
        fc.eyeYawSm = (fc.eyeYawSm || 0) + (wantLookYaw - (fc.eyeYawSm || 0)) * clamp(0.28 * dt, 0, 1);
        const lookUp = clamp(((ball.h || 0) - 0.45) * 0.016, -0.018, 0.022);
        for (let ei = 0; ei < fc.eyes.length; ei++) {
          const ey = fc.eyes[ei];
          ey.lid.scale.y = lidScale;
          ey.iris.position.x = clamp(0.265 - fc.eyeYawSm * ey.side * 0.024, 0.236, 0.284);
          ey.iris.position.y = 0.12 + lookUp;
        }
        const wantMouth = (cheer && c.team === lastScorer) ? (0.24 + 0.18 * Math.abs(Math.sin(clock * 0.28 + idx)))
          : ((ragPose && ragPose.active) || c.diveT > 0) ? 0.34
          : c.kickAnim > 0.4 ? 0.22 * c.kickAnim
          : spd > 2.1 ? (0.09 + 0.07 * Math.abs(Math.sin(clock * 0.34 + idx)))
          : (0.02 + 0.015 * Math.max(0, Math.sin(clock * 0.05 + idx)));
        fc.mouthAmt += (wantMouth - fc.mouthAmt) * clamp(0.24 * dt, 0, 1);
        fc.jaw.rotation.z = -fc.mouthAmt;
        const earBack = (ragPose && ragPose.active) ? -0.42 : runFrac * -0.25;
        const earPerk = (ball.carrier === c ? 0.16 : 0) + ((cheer && c.team === lastScorer) ? Math.sin(clock * 0.42 + idx) * 0.24 : 0);
        for (let ri = 0; ri < fc.ears.length; ri++) {
          const er = fc.ears[ri];
          er.pivot.rotation.y = er.side * (earBack + earPerk);
          er.pivot.rotation.x = er.side * (Math.sin(c.phase * 2 + er.side) * 0.08 * runFrac + (cheer ? 0.16 : 0));
        }
      }
      c.tail.rotation.z = -0.26 + runFrac * 0.56 + excited * 0.42 + Math.sin(c.phase * 2) * 0.06 * runFrac;
      c.tail.rotation.x = Math.sin(swPh) * (0.18 + 0.24 * runFrac + excited * 0.34);
      c.tail.rotation.y = clamp(-(c.turn || 0) * 1.25, -0.45, 0.45) + Math.cos(swPh * 0.85) * 0.10;
      const camCowDistSq = (c.rx !== undefined) ? ((c.rx - camera.position.x) ** 2 + (c.rz - camera.position.z) ** 2) : 0;
      const farCowLod = camCowDistSq > lodThresh;
      if (c.tailTip) {
        c.tailTip.visible = _autoLodTierV62 < 2 || !farCowLod;
        if (c.tailTip.visible) {
          c.tailTip.rotation.x = Math.sin(swPh - 1.15) * (0.28 + 0.34 * runFrac + excited * 0.45) + clamp(-(c.turn || 0) * 1.65, -0.65, 0.65);
          c.tailTip.rotation.z = -0.18 + Math.cos(swPh * 1.3 - 0.8) * (0.14 + 0.22 * runFrac);
        }
      }
      if (c.arms) {
        const divePose = c.diveT > 0 ? 1 : (ball.holder === c ? 0.85 : 0);
        for (let ai = 0; ai < c.arms.length; ai++) {
          const a = c.arms[ai];
          a.rotation.x = divePose ? (ai === 0 ? -0.92 : 0.92) * divePose : Math.sin(clock * 0.045 + ai * Math.PI) * 0.08;
          a.rotation.z = divePose ? (ai === 0 ? -0.52 : 0.52) : 0;
        }
      }
      if (state === 'play') grassFx(c, spd, dt);
      const tx = wx(c.x), tz = wz(c.y);
      if (c.rx === undefined || Math.hypot(tx - c.rx, tz - c.rz) > 1.5) { c.rx = tx; c.rz = tz; } else { c.rx += (tx - c.rx) * posAlpha; c.rz += (tz - c.rz) * posAlpha; }
      const diveGroundClearance = Math.abs(Math.sin(roll)) * 0.24;
      const cowVertical = 0.036 + Math.max(0, jump + (c.hopY || 0)) + ((c.diveT > 0 || c.getUp > 0) ? 0.045 : 0) + diveGroundClearance + (ragPose && ragPose.active ? ragPose.heightOffset : 0);
      const hLift = Math.max(0, jump + (c.hopY || 0) + (ragPose && ragPose.active ? ragPose.heightOffset : 0));
      if (c.torsoMesh) {
        const breath = Math.sin(clock * (0.09 + 0.13 * runFrac) + idx) * (0.011 + 0.017 * runFrac);
        c.torsoMesh.scale.set(1, 1 + breath, 1 + breath * 0.85);
      }
      c.g.position.set(c.rx, cowVertical, c.rz); c.g.rotation.y = c.ang;
      c.shadow.position.set(wx(c.x), 0.032, wz(c.y)); c.shadow.scale.set(Math.max(0.68, 1.3 - hLift * 0.28), Math.max(0.48, 0.9 - hLift * 0.20), 1);
      if ((curEnv.weather === 'snow' || settings.stadium === 'winter') && effParts() > 0 && !settings.powerSave && (state === 'play' || state === 'ready' || state === 'goal')) {
        c._breathCdV72 = (c._breathCdV72 || 0) - dt;
        if (c._breathCdV72 <= 0) {
          c._breathCdV72 = 34 + _fxRandV72() * 48;
          const angYaw = c.ang + (c.headYaw || 0);
          const mx = c.rx + Math.cos(angYaw) * 0.72, mz = c.rz - Math.sin(angYaw) * 0.72;
          breathPoolV72.spawn(mx, cowVertical + 0.95, mz, Math.cos(angYaw) * 0.015 + (_fxRandV72() - 0.5) * 0.008, 0.014 + _fxRandV72() * 0.012, -Math.sin(angYaw) * 0.015 + (_fxRandV72() - 0.5) * 0.008, 0xe8f4ff, 26 + _fxRandV72() * 14);
        }
      }
    } else {
      const tx = wx(c.x), tz = wz(c.y);
      if (c.rx === undefined) { c.rx = tx; c.rz = tz; }
      const snapGround = (state === 'menu' || state === 'ready' || state === 'rule');
      c.g.position.set(c.rx, snapGround ? 0.036 : c.g.position.y, c.rz);
      c.g.rotation.y = c.ang;
      c.shadow.position.set(tx, 0.032, tz);
    }
  }
  if (footTennisNetGroup) {
    footTennisNetGroup.visible = !!(matchCfg && matchCfg.customMode === 'foottennis' && state !== 'menu');
    if (footTennisNetGroup.visible) footTennisNetGroup.scale.set(1, 1, fieldVisualScale || 1);
  }
  const showM = state !== 'menu' && state !== 'pens';
  for (let i = 0; i < markers.length; i++) {
    const m = markers[i], p = players[i], on = showM && p && p.cow; m.r.visible = m.a.visible = !!on; if (!on) continue;
    const c = p.cow; m.r.position.set(wx(c.x), 0.04, wz(c.y)); m.a.position.set(wx(c.x), 2.7 + Math.sin(clock * 0.12) * 0.15, wz(c.y)); if (!frozen) m.a.rotation.y = clock * 0.05;
  }
  let passTargetCow = null;
  if (state === 'play' && players[0] && players[0].cow && canPassFrom(players[0].cow)) {
    const p0 = players[0], c0 = p0.cow, inp0 = p0.input;
    let ix0 = inp0 ? inp0.x : 0, iy0 = inp0 ? inp0.y : 0;
    const m0 = Math.hypot(ix0, iy0);
    if (m0 < 0.2) { ix0 = Math.cos(c0.ang); iy0 = -Math.sin(c0.ang); }
    else { ix0 /= m0; iy0 /= m0; }
    passTargetCow = selectPassTargetV81(c0, ix0, iy0, false, false, false);
  }
  passTargetRingV81.visible = !!passTargetCow;
  if (passTargetCow) {
    passTargetRingV81.position.set(wx(passTargetCow.x), 0.044, wz(passTargetCow.y));
    const pPulse = 1 + Math.sin(clock * 0.24) * 0.06;
    passTargetRingV81.scale.set(pPulse, pPulse, 1);
  }
  if (!frozen) ball.hitSquash = Math.max(0, (ball.hitSquash || 0) * Math.pow(0.76, dt));
  const bSq = ball.hitSquash || 0, bMulV57 = BVIS * (settings.mutBigBall ? 1.45 : 1);
  ballMesh.scale.set(bMulV57 * (1 + bSq * 0.42), bMulV57 * (1 - bSq * 0.72), bMulV57 * (1 + bSq * 0.42));
  const bLift = Math.max(0, ball.h || 0), bShScale = clamp(1 - bLift * 0.085, 0.42, 1.0) * (settings.mutBigBall ? 1.38 : 1);
  ballMesh.position.set(wx(ball.x), BRW * bMulV57 * (1 - bSq * 0.45) + (ball.h || 0), wz(ball.y)); ballShadow.position.set(wx(ball.x), 0.036, wz(ball.y)); ballShadow.scale.setScalar(bShScale);
  ballGlow.visible = !!settings.glow && ball.fire > 0;
  if (ballGlow.visible) {
    if (!frozen) ballGlow.rotation.y = clock * 0.08;
    if (ballGlow.material && ballGlow.material.uniforms) {
      ballGlow.material.uniforms.uTime.value = clock * 0.0167;
      ballGlow.material.uniforms.uIntensity.value = clamp(0.65 + (ball.fire || 0) * 0.012, 0.65, 1.25);
    }
  }
  if (!frozen) {
    updateTrail(dt);
    const bsp = Math.hypot(ball.vx, ball.vy) * S * dt;
    if (bsp > 0.0005) { axTmp.set(ball.vy, 0, -ball.vx).normalize(); qTmp.setFromAxisAngle(axTmp, bsp / (BRW * bMulV57)); ballMesh.quaternion.premultiply(qTmp); }
    const bCurveSpin = (ball.curve || 0) * 6.8 * dt;
    if (Math.abs(bCurveSpin) > 0.0005) { axTmp.set(0, 1, 0); qTmp.setFromAxisAngle(axTmp, bCurveSpin); ballMesh.quaternion.premultiply(qTmp); }
    const bTopSpin = (ball.topspin || 0) * 5.2 * dt;
    if (Math.abs(bTopSpin) > 0.0005 && bsp > 0.0005) { axTmp.set(ball.vy, 0, -ball.vx).normalize(); qTmp.setFromAxisAngle(axTmp, bTopSpin); ballMesh.quaternion.premultiply(qTmp); }
    for (let fi = 0; fi < goalFramesV57.length; fi++) {
      const f = goalFramesV57[fi];
      if (f.hitT > 0) {
        f.hitT = Math.max(0, f.hitT - dt * 0.085);
        const amp = Math.sin(clock * 1.4) * f.hitT * 0.055;
        for (let mi = 0; mi < f.meshes.length; mi++) { const m = f.meshes[mi]; m.position.set((m.userData.bx || 0) + amp, m.userData.by || 0, (m.userData.bz || 0) + amp * 0.7); }
        if (f.mat && f.mat.emissiveIntensity !== undefined) f.mat.emissiveIntensity = f.hitT * 0.85;
        if (f.hitT <= 0.01) {
          f.hitT = 0;
          for (let mi = 0; mi < f.meshes.length; mi++) { const m = f.meshes[mi]; m.position.set(m.userData.bx || 0, m.userData.by || 0, m.userData.bz || 0); }
          if (f.mat && f.mat.emissiveIntensity !== undefined) f.mat.emissiveIntensity = 0;
        }
      }
    }
    if (typeof dugoutCowsV57 !== 'undefined' && dugoutCowsV57.length) {
      for (let di = 0; di < dugoutCowsV57.length; di++) {
        const d = dugoutCowsV57[di];
        if (d.role === 'coach') {
          const excitement = cheer ? 1 : 0;
          d.g.position.set(d.bx + Math.sin(clock * 0.035 + di) * 0.55, d.by + (cheer ? Math.abs(Math.sin(clock * 0.25 + di)) * 0.35 : Math.abs(Math.sin(clock * 0.05 + di)) * 0.04), d.bz);
          if (d.armL) d.armL.rotation.x = Math.sin(clock * (excitement ? 0.3 : 0.09) + di) * (excitement ? 0.9 : 0.35);
          if (d.armR) d.armR.rotation.x = -Math.sin(clock * (excitement ? 0.3 : 0.09) + di) * (excitement ? 0.9 : 0.35);
        } else if (d.role === 'subsIM' && (cheer || (Math.floor(clock) % 3 === 0))) {
          const dm = d.dummy, subs = d.subs;
          for (let si = 0; si < subs.length; si++) {
            const s = subs[si];
            const yOff = cheer ? Math.abs(Math.sin(clock * 0.24 + si)) * 0.22 : Math.sin(clock * 0.04 + si) * 0.015;
            dm.position.set(s.bx, s.by + 0.24 + yOff, s.bz);
            dm.rotation.set(0, 0, 0);
            dm.scale.set(0.32, 0.42, 0.26);
            dm.updateMatrix();
            s.kitIM.setMatrixAt(s.slot, dm.matrix);
            dm.position.set(s.bx, s.by + 0.56 + yOff, s.bz + 0.04);
            dm.rotation.set(0, Math.sin(clock * 0.03 + si) * 0.28, 0);
            dm.scale.set(1, 1, 1);
            dm.updateMatrix();
            d.headIM.setMatrixAt(si, dm.matrix);
          }
          d.kit0IM.instanceMatrix.needsUpdate = true;
          d.kit1IM.instanceMatrix.needsUpdate = true;
          d.headIM.instanceMatrix.needsUpdate = true;
        }
      }
    }
    pyroSmokeAmtV68 = Math.max(0, pyroSmokeAmtV68 - dt * 0.008);
    if (_spiderCamV79) {
      const showSpider = !(__cbIsSoftwareGl || settings.powerSave || gfxLevel() === 'low');
      if (_spiderCamV79.grp && _spiderCamV79.grp.visible !== showSpider) _spiderCamV79.grp.visible = showSpider;
      if (showSpider) {
        const fSc = fieldVisualScale || 1;
        const sxT = clamp(wx(ball.x) * 0.65, -hx * fSc * 0.85, hx * fSc * 0.85);
        const szT = clamp(wz(ball.y) * 0.52, -hz * fSc * 0.70, hz * fSc * 0.70);
        const syT = 13.4 + Math.sin(clock * 0.024) * 0.32;
        const spPod = _spiderCamV79.pod, cp = _spiderCamV79.cPos, anc = _spiderCamV79.anchors;
        const prevX = spPod.position.x, prevY = spPod.position.y, prevZ = spPod.position.z;
        const lf = 1 - Math.pow(0.92, dt);
        spPod.position.x = lerp(prevX, sxT, lf);
        spPod.position.y = lerp(prevY, syT, lf);
        spPod.position.z = lerp(prevZ, szT, lf);
        spPod.rotation.y = Math.atan2(wx(ball.x) - spPod.position.x, wz(ball.y) - spPod.position.z);
        if (Math.abs(spPod.position.x - prevX) + Math.abs(spPod.position.y - prevY) + Math.abs(spPod.position.z - prevZ) > 0.002) {
          for (let ai = 0; ai < 4; ai++) {
            const k6 = ai * 6;
            cp[k6] = spPod.position.x; cp[k6 + 1] = spPod.position.y + 0.18; cp[k6 + 2] = spPod.position.z;
            cp[k6 + 3] = anc[ai][0]; cp[k6 + 4] = anc[ai][1]; cp[k6 + 5] = anc[ai][2];
          }
          _spiderCamV79.cGeo.attributes.position.needsUpdate = true;
        }
      }
    }
    if (lampBeaconsV79.length) {
      const bShowNight = !!(curEnv && (curEnv.tod !== 'day' || curEnv.weather !== 'clear'));
      for (let bi = 0; bi < lampBeaconsV79.length; bi++) {
        const bc = lampBeaconsV79[bi];
        bc.visible = bShowNight && ((clock * 0.055 + (bc.userData.phase || 0)) % 2.4) < 1.1;
      }
    }
  }
  const bX = wx(ball.x), bZ = wz(ball.y);
  const fmElV58 = _uiElV57('cbFeatureModal'), fmOpenV58 = fmElV58 && !fmElV58.classList.contains('hide');
  const opaqueMenuV57 = state === 'menu' && !['home', 'ward'].includes(screen) && !_uiElV57('tacOv') && !fmOpenV58;
  const gLvlV68 = gfxLevel();
  const isSnowEnvV68 = curEnv.weather === 'snow' || settings.stadium === 'winter';
  grassShaderUniformsV61.uTime.value = clock * 0.0167;
  cbSkyUniformsV64.uTime.value = clock * 0.0167;
  cbLampBeamUniformsV64.uTime.value = clock * 0.0167;
  grassShaderUniformsV61.uBallPos.value.copy(ballMesh.position);
  grassShaderUniformsV61.uBallFire.value = ball.fire > 0 ? clamp(ball.fire / 35, 0.35, 1.0) : 0;
  grassShaderUniformsV61.uBallDirt.value = ballDirtV68;
  grassShaderUniformsV61.uSweat.value = clamp(matchFrames / 4200, 0, 1);
  grassShaderUniformsV61.uFieldScale.value = fieldVisualScale || 1;
  grassShaderUniformsV61.uFieldSizeV68.value.set(fieldW * (fieldVisualScale || 1), fieldD * (fieldVisualScale || 1));
  if (cbPitchWearV68) cbPitchWearV68.setFieldScale(fieldVisualScale || 1);
  const focusGX = state === 'menu' ? 0 : (state === 'goal' && celeb ? wx(celeb.x) : lerp(bX, camLook.x, 0.45));
  const focusGZ = state === 'menu' ? 0 : (state === 'goal' && celeb ? wz(celeb.y) : lerp(bZ, camLook.z, 0.45));
  {
    const aArr = grassShaderUniformsV61.uActorPos.value;
    const maxSlots = Math.min(8, aArr.length);
    const focusAX = state === 'menu' ? 0 : focusGX, focusAZ = state === 'menu' ? 0 : focusGZ;
    const dists = _nearActorDistV73;
    for (let j = 0; j < aArr.length; j++) { dists[j] = 1e9; aArr[j].set(999, 0, 999, 0); }
    for (let i = 0; i < cows.length; i++) {
      const c = cows[i];
      if (!c || c.dismissed) continue;
      const ax = wx(c.x), az = wz(c.y);
      const lift = c.g ? Math.max(0, c.g.position.y - 0.04) : 0;
      if (lift > 1.35) continue;
      const dx = ax - focusAX, dz = az - focusAZ, dd = dx * dx + dz * dz + lift * 20;
      if (dd > 676) continue;
      for (let k = 0; k < maxSlots; k++) {
        if (dd < dists[k]) {
          for (let j = maxSlots - 1; j > k; j--) {
            dists[j] = dists[j - 1];
            aArr[j].copy(aArr[j - 1]);
          }
          dists[k] = dd;
          aArr[k].set(ax, lift, az, 1.0);
          break;
        }
      }
    }
  }
  if (cbPitchWearV68) cbPitchWearV68.update(false);
  if (grass3DV68) {
    let grassCnt = (__cbIsSoftwareGl || settings.powerSave || !settings.grassDetail || opaqueMenuV57 || gLvlV68 === 'low' || gLvlV68 === 'min')
      ? 0 : (IS_TOUCH
        ? (gLvlV68 === 'ultra' ? 750 : gLvlV68 === 'high' ? 360 : 0)
        : (gLvlV68 === 'ultra' ? 1600 : gLvlV68 === 'high' ? 950 : 400));
    if (grassCnt > 0 && _autoPerfTierV59 >= 1) grassCnt = Math.round(grassCnt * 0.5);
    grass3DV68.update(focusGX, focusGZ, grassCnt, isSnowEnvV68, {
      sun: grassShaderUniformsV61.uSunCol.value,
      ambient: grassShaderUniformsV61.uAmbientCol.value,
      pitch: (ENVS[curEnv.tod] ? ENVS[curEnv.tod].pitch : 1) * (curEnv.weather === 'rain' ? 0.92 : 1),
      sunIntensity: dirL.intensity,
      hemiIntensity: hemi.intensity
    }, scene.fog, cows, cows.length, wx, wz, fieldVisualScale, bX, ballMesh.position.y, bZ);
  }
  if (atmoFxV68) {
    camera.getWorldDirection(_sunCamFwdV60);
    const camShowsSky = _sunCamFwdV60.y > -0.22 || state === 'goal' || state === 'outro' || state === 'replay' || state === 'menu';
    const skyTilt = clamp((_sunCamFwdV60.y + 0.22) / 0.34, 0, 1);
    const sunShaftAmt = (curEnv.weather === 'clear' && curEnv.tod !== 'night' && camShowsSky)
      ? clamp((_envBlendV77.cur ? _envBlendV77.cur.sunOp : 1) * (1 - (_envBlendV77.cur ? _envBlendV77.cur.rainMix : 0)) * skyTilt * skyTilt * (3 - 2 * skyTilt), 0, 1)
      : 0;
    atmoFxV68.update(dt, state, curEnv.weather, curEnv.tod, ball.onTarget || 0, pyroSmokeAmtV68, gLvlV68, settings.powerSave || opaqueMenuV57, renderer.getPixelRatio(), sunShaftAmt);
  }
  if (cbMatchVfxV78) {
    cbMatchVfxV78.update(
      frozen ? 0 : dt,
      !opaqueMenuV57 && (state === 'play' || state === 'goal' || state === 'replay' || state === 'outro'),
      !!settings.ballTrail && !settings.powerSave && effParts() > 0,
      bX, ballMesh.position.y, bZ,
      ball.vx || 0, ball.vy || 0,
      Math.hypot(ball.vx || 0, ball.vy || 0),
      (ball.fire || 0) > 0,
      gLvlV68 === 'low' || settings.powerSave || __cbIsSoftwareGl
    );
  }
  if (!frozen && _cornerFlagsV61 && !opaqueMenuV57 && !settings.powerSave && Math.abs(clock - _lastFlagTickV61) >= (IS_TOUCH ? 2 : 1)) {
    _lastFlagTickV61 = clock;
    const tSec = clock * 0.0167, wxv = matchWindV56.x || 0, wyv = matchWindV56.y || 0, spd = Math.sqrt(wxv * wxv + wyv * wyv);
    const amp = 0.09 + Math.min(0.24, spd * 0.045), freq = 3.6 + Math.min(3.4, spd * 0.65);
    const dm = _cornerFlagsV61.dummy, bases = _cornerFlagsV61.bases, fm = _cornerFlagsV61.mesh, pm = _cornerFlagsV61.polesMesh;
    const stepDt = Math.min(dt, 2.5);
    let _polesDirtyV82 = false;
    for (let i = 0; i < bases.length; i++) {
      const b = bases[i], wAng = spd > 0.15 ? Math.atan2(-wyv, wxv) : b.baseYaw, ph = tSec * freq + i * 1.37;
      const bdX = bX - b.px, bdZ = bZ - b.pz, bDist2 = bdX * bdX + bdZ * bdZ;
      if (bDist2 < 0.3025 && (ball.h || 0) < 1.35) {
        const bDist = Math.sqrt(bDist2);
        const push = (0.55 - bDist) * 0.28 / Math.max(bDist, 0.04);
        b.vx -= bdX * push; b.vz -= bdZ * push;
      }
      for (let ci = 0; ci < cows.length; ci++) {
        const cw = cows[ci];
        if (!cw || cw.dismissed) continue;
        const cx = wx(cw.x) - b.px, cz = wz(cw.y) - b.pz, cDist2 = cx * cx + cz * cz;
        if (cDist2 < 0.81) {
          const cDist = Math.sqrt(cDist2);
          const push = (0.90 - cDist) * 0.22 / Math.max(cDist, 0.05);
          b.vx -= cx * push; b.vz -= cz * push;
        }
      }
      b.vx += (-0.19 * b.bx - 0.16 * b.vx) * stepDt;
      b.vz += (-0.19 * b.bz - 0.16 * b.vz) * stepDt;
      b.bx = clamp(b.bx + b.vx * stepDt, -0.55, 0.55);
      b.bz = clamp(b.bz + b.vz * stepDt, -0.55, 0.55);
      const deflected = Math.abs(b.bx) + Math.abs(b.bz) + Math.abs(b.vx) + Math.abs(b.vz) > 0.0005;
      if (!deflected) { b.bx = b.bz = b.vx = b.vz = 0; }
      const tiltX = b.bz, tiltZ = -b.bx;
      if (pm && (deflected || !b._poleRestSynced)) {
        dm.position.set(b.px + b.bx * 0.5, 0.69 * (1 - (b.bx * b.bx + b.bz * b.bz) * 0.35), b.pz + b.bz * 0.5);
        dm.rotation.set(tiltX, 0, tiltZ);
        dm.updateMatrix();
        pm.setMatrixAt(i, dm.matrix);
        b._poleRestSynced = !deflected;
        _polesDirtyV82 = true;
      }
      dm.position.set(b.px + b.bx * 0.85, 1.06 - (b.bx * b.bx + b.bz * b.bz) * 0.32, b.pz + b.bz * 0.85);
      dm.rotation.set(tiltX, wAng + Math.sin(ph) * amp, tiltZ + Math.sin(ph * 1.45 + 0.6) * (0.04 + Math.min(0.08, spd * 0.015)));
      dm.updateMatrix();
      fm.setMatrixAt(i, dm.matrix);
    }
    fm.instanceMatrix.needsUpdate = true;
    if (pm && typeof _polesDirtyV82 !== 'undefined' && _polesDirtyV82) pm.instanceMatrix.needsUpdate = true;
  }
  // Камера: трансляция, Pro-вид, предсказание мяча, многоракурсные голы и повторы
  if (!frozen) {
    if (state === 'menu') { const th = Math.sin(clock * 0.006) * 0.55; tP.set(Math.sin(th) * 11.5, 4.2, Math.cos(th) * 11.5); tL.set(-3.6, 1.1, 0); }
    else if (state === 'ready' && introFull && introT < 0) { ceremonyCam(); }
    else if (state === 'ready' && introFull) {
      const T = introT, I = INTRO; let px, py, pz, lx, ly, lz;
      if (T < I.P1) { const k = ezs(T / I.P1); px = lerp(0, -4.0, k); py = lerp(12.2, 4.8, k); pz = lerp(11.0, 5.4, k); lx = lerp(0, -0.3, k); ly = lerp(1.1, 1.35, k); lz = lerp(-6.2, -9.0, k); }
      else if (T < I.P2 - 75) { const k = ezs((T - I.P1) / Math.max(1, I.P2 - 75 - I.P1)); px = lerp(-4.0, 4.0, k); py = lerp(4.8, 4.2, k); pz = lerp(5.4, 7.2, k); lx = lerp(-0.3, 0.3, k); ly = 1.25; lz = lerp(-9.0, -1.6, k); }
      else if (T < I.P2 + 35) { const k = ezs((T - (I.P2 - 75)) / 110); px = lerp(4.0, 2.0, k); py = lerp(4.2, 3.2, k); pz = lerp(7.2, 5.4, k); lx = 0; ly = lerp(1.3, 1.8, k); lz = -0.2; }
      else if (T < I.P3) { const k = ezs((T - (I.P2 + 35)) / Math.max(1, I.P3 - (I.P2 + 35))); px = lerp(2.0, 0, k); py = lerp(3.2, 14.5, k); pz = lerp(5.4, 14.0, k); lx = 0; ly = lerp(1.8, 0, k); lz = lerp(-0.2, 0.3, k); }
      else { px = 0; py = 15.0; pz = 14.2; lx = 0; ly = 0; lz = 0.3; }
      tP.set(px * fieldVisualScale, py * (1 + 0.18 * (fieldVisualScale - 1)), pz * fieldVisualScale); tL.set(lx * fieldVisualScale, ly, lz * fieldVisualScale);
    }
    else if (state === 'outro') { tP.set(Math.sin(outroT * 0.005) * 6 * fieldVisualScale, (4.4 + Math.min(1, outroT / 300) * 1.6) * (1 + 0.22 * (fieldVisualScale - 1)), 11.2 * fieldVisualScale); tL.set(0, 1.1, 0); }
    else if (state === 'pens' && penCamFn) penCamFn(tP, tL);
    else if (state === 'goal') {
      const f = fieldVisualScale || 1;
      const gx = clamp(goalCamBX, -hx * 0.96, hx * 0.96);
      const gz = clamp(goalCamBZ, -hz * 0.6, hz * 0.6);
      const cx = celeb ? clamp(wx(celeb.x), -hx * f + 2.6, hx * f - 2.6) : gx * 0.85;
      const cz = celeb ? clamp(wz(celeb.y), -hz * f + 2.6, hz * f - 2.6) : gz;
      const eLook = ezs(clamp(goalT / 48, 0, 1));
      const pDolly = ezs(clamp(goalT / 54, 0, 1));
      const sway = Math.max(0, goalT - 54) * 0.011;
      const lx = lerp(gx * 0.92, cx, eLook);
      const lz = lerp(gz * 0.85, cz, eLook);
      const lookY = lerp(0.9, 1.12, eLook);
      const fSide = gx >= 0 ? -1 : 1;
      const camZBase = clamp(lerp(gz * 0.6 + 8.8 * f, cz + 6.8, pDolly) - (1 - Math.cos(sway)) * 0.9, -hz * f + 4.4, hz * f + 1.4);
      const dz = Math.max(3.4, camZBase - lz);
      const sidePad = Math.max(0, 5.6 - dz) * 0.45 * (cx >= 0 ? -1 : 1);
      const extraY = Math.max(0, 5.6 - dz) * 0.3;
      const camX = clamp(lx + fSide * lerp(1.9, 0.4, pDolly) + sidePad + Math.sin(sway) * 2.5, -hx * f - 0.5, hx * f + 0.5);
      const camY = Math.max(lerp(6.8, 3.85, pDolly) + extraY + Math.sin(sway * 0.65) * 0.22, 3.6);
      tP.set(camX, camY, camZBase);
      tL.set(lx, lookY, lz);
    }
    else if (state === 'replay') {
      const preset = (typeof replayCamState !== 'undefined' && replayCamState.preset) || 'auto';
      const prog = replayFrames && replayFrames.length > 1 ? replayIdx / (replayFrames.length - 1) : 0;
      const gSide = bX >= 0 ? 1 : -1;
      if (preset === 'goal') {
        tP.set(gSide * (hx + 3.2), 2.55 * (1 + 0.12 * (fieldVisualScale - 1)), clamp(bZ * 0.45 + (bZ >= 0 ? -3.4 : 3.4), -7 * fieldVisualScale, 7 * fieldVisualScale));
        tL.set(bX * 0.88, 0.85, bZ * 0.65);
      } else if (preset === 'top') {
        tP.set(clamp(bX * 0.7, -12 * fieldVisualScale, 12 * fieldVisualScale), 15.5 * (1 + 0.2 * (fieldVisualScale - 1)), clamp(bZ * 0.55 + 4.2, -hz, hz + 6));
        tL.set(bX * 0.85, 0.3, bZ * 0.7);
      } else if (preset === 'close') {
        tP.set(clamp(bX - gSide * 4.4, -hx - 2, hx + 2), 2.15, clamp(bZ + 4.6, -hz - 1, hz + 4));
        tL.set(bX, 0.85, bZ);
      } else if (prog < 0.52) {
        tP.set(clamp(bX * 0.65, -13 * fieldVisualScale, 13 * fieldVisualScale), 3.6 * (1 + 0.14 * (fieldVisualScale - 1)), clamp(bZ * 0.35 + 10.5 * fieldVisualScale, -hz + 1, hz + 7.5));
        tL.set(bX, 0.85, bZ * 0.5);
      } else {
        tP.set(gSide * (hx + 3.4), 2.75 * (1 + 0.12 * (fieldVisualScale - 1)), clamp(bZ * 0.55 + (bZ >= 0 ? -4.2 : 4.2), -7.5 * fieldVisualScale, 7.5 * fieldVisualScale));
        tL.set(bX * 0.85, 0.9, bZ * 0.65);
      }
    }
    else {
      const camIdx = clamp(Number(settings.cam) || 0, 0, CAMS.length - 1), cm = CAMS[camIdx] || CAMS[0];
      const pFocus = players[0] && players[0].cow;
      const leadAlpha = 1 - Math.pow(0.86, dt);
      camLeadX += (clamp(ball.vx * 0.44, -6.2, 6.2) - camLeadX) * leadAlpha;
      camLeadZ += (clamp(ball.vy * 0.28, -4.0, 4.0) - camLeadZ) * leadAlpha;
      if (camIdx === 3 && pFocus) {
        const gDir = pFocus.team === 0 ? 1 : -1;
        const fx = wx(pFocus.x), fz = wz(pFocus.y);
        const bxMix = lerp(fx, bX, 0.35), bzMix = lerp(fz, bZ, 0.35);
        const hScale = (settings.cameraHeight / 100) * (1 + 0.16 * (fieldVisualScale - 1));
        const dScale = (settings.cameraDistance / 100) * (1 + 0.18 * (fieldVisualScale - 1));
        tP.set(clamp(bxMix - gDir * cm[1] * dScale, -hx - 6, hx + 6), cm[0] * camF * hScale, clamp(bzMix + 4.4 * dScale, -hz - 3, hz + 8));
        tL.set(bxMix + gDir * 7.2 + camLeadX * 0.5, 0.9, bzMix * 0.65 + camLeadZ * 0.4);
      } else {
        const boxPull = clamp((Math.abs(bX) - hx * 0.55) / (hx * 0.45), 0, 1);
        const follow = camIdx === 1 ? 0.82 : camIdx === 4 ? 0.62 : camIdx === 2 ? 0.38 : 0.54;
        const lim = (camIdx === 1 ? 14.5 : camIdx === 4 ? 11.5 : 9.5) * fieldVisualScale;
        const focusX = pFocus && state === 'play' ? lerp(bX, wx(pFocus.x), 0.16) : bX;
        const tx = clamp((focusX + camLeadX * 0.48) * follow, -lim, lim);
        const zoomFactor = 1 - boxPull * (camIdx === 2 ? 0.05 : 0.11);
        tP.set(tx, cm[0] * camF * zoomFactor * (settings.cameraHeight / 100) * (1 + 0.24 * (fieldVisualScale - 1)), cm[1] * camF * zoomFactor * (settings.cameraDistance / 100) * fieldVisualScale + 1);
        tL.set(tx * 0.9 + camLeadX * 0.25, 0, 0.5 + (camIdx === 1 || camIdx === 4 ? bZ * 0.28 : camLeadZ * 0.18));
      }
    }
    const smooth = clamp(100 / settings.cameraSmooth, 0.5, 1.8);
    const goalRate = lerp(0.048, 0.072, clamp(goalT / 45, 0, 1));
    const kk = 1 - Math.pow(1 - clamp((state === 'play' || state === 'ready' ? 0.095 : state === 'goal' ? goalRate : 0.055) * smooth, 0.02, 0.22), dt);
    const clampBowlCam = v => {
      if (Number(settings.cam) === 3 && state === 'play') return;
      const f = fieldVisualScale || 1;
      const padX = hx * f + 2.2, padZ = hz * f + (state === 'goal' ? 2.2 : 0.9);
      const minRimY = state === 'goal' ? 4.8 : 9.6;
      if (v.z > padZ) v.y = Math.max(v.y, minRimY + Math.max(0, v.z - (padZ + 5.0)) * 0.65);
      if (v.z < -padZ) v.y = Math.max(v.y, 13.6);
      if (Math.abs(v.x) > padX) v.y = Math.max(v.y, minRimY + Math.max(0, Math.abs(v.x) - (padX + 5.0)) * 0.65);
    };
    clampBowlCam(tP);
    camPos.lerp(tP, kk * 0.62); camLook.lerp(tL, kk * 0.62);
    clampBowlCam(camPos);
    camera.position.copy(camPos);
    if (shake > 0.008) {
      shakePhase += dt * 1.55;
      camera.position.x += Math.sin(shakePhase * 2.3) * shake * 0.28;
      camera.position.y += Math.cos(shakePhase * 3.1) * shake * 0.2;
      shake *= Math.pow(0.89, dt);
    } else shake = 0;
    fovKick *= Math.pow(0.9, dt);
    const p0 = players[0], sprintFov = (state === 'play' && p0 && p0.input && p0.input.sprint && p0.stamina > 0.08) ? 2.1 : 0;
    const presetFovShift = state === 'goal' ? -3.2 : state === 'replay' ? -3.0 : Number(settings.cam) === 3 ? 6.5 : 0;
    const wantFov = clamp((Number(settings.cameraFov) || 50) + presetFovShift + fovKick + sprintFov, 35, 85);
    const nextFov = camera.fov + (wantFov - camera.fov) * (1 - Math.pow(0.82, dt));
    if (Math.abs(nextFov - camera.fov) > 0.025) { camera.fov = nextFov; camera.updateProjectionMatrix(); }
    camera.lookAt(camLook);
    const camDxV68 = camera.position.x - (syncScene._prevCamXV68 !== undefined ? syncScene._prevCamXV68 : camera.position.x);
    syncScene._prevCamXV68 = camera.position.x;
    let wantRollV68 = 0;
    if (settings.realisticCamera && !settings.powerSave && state !== 'menu' && state !== 'pens') {
      const panRoll = clamp(-camDxV68 * 0.045 / Math.max(dt, 0.25), -0.022, 0.022);
      const turnRoll = (Number(settings.cam) === 3 && p0 && p0.cow) ? clamp(-(p0.cow.turn || 0) * 0.095, -0.030, 0.030) : 0;
      wantRollV68 = clamp(panRoll + turnRoll, -0.036, 0.036);
    }
    syncScene._camRollV68 = (syncScene._camRollV68 || 0) + (wantRollV68 - (syncScene._camRollV68 || 0)) * (1 - Math.pow(0.84, dt));
    if (Math.abs(syncScene._camRollV68) > 0.0003) camera.rotateZ(syncScene._camRollV68);
  }
  // v62: Flatbush + Frustum culling, rear-hemisphere occlusion и дистанционный LOD
  const engCull = window.CowballEngine;
  if (_stadiumSectorsV62.length && engCull) {
    camera.updateMatrixWorld();
    _projScreenMatV62.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    _frustumV62.setFromProjectionMatrix(_projScreenMatV62);
    camera.getWorldDirection(_camDirV62);
    let culled = 0;
    let idx = engCull.getSectorIndex && engCull.getSectorIndex();
    if ((!idx || idx.count !== _stadiumSectorsV62.length) && typeof engCull.setStadiumSectors === 'function') {
      syncStadiumSectorIndexV62();
      idx = engCull.getSectorIndex && engCull.getSectorIndex();
    }
    const maxDist = ((settings.viewDist || 100) / 100) * 145;
    if (idx && idx.count === _stadiumSectorsV62.length && typeof engCull.evaluateSectorsBatch === 'function') {
      const cosHalfFov = Math.cos(((camera.fov || 50) * Math.PI / 180) * 0.72);
      const res = engCull.evaluateSectorsBatch(idx, camera.position.x, camera.position.z, _camDirV62.x, _camDirV62.z, cosHalfFov, maxDist, _sectorBoxesV62, _frustumV62, _sectorVisV62, _sectorLodV62);
      culled = res.culledCount;
      for (let si = 0; si < _stadiumSectorsV62.length; si++) {
        const item = _stadiumSectorsV62[si];
        if (!item || !item.mesh) continue;
        const nextLod = res.lod[si];
        const nextVis = res.vis[si] === 1 && !(item.id === 'trees-c2' && nextLod >= 2);
        if (item.mesh.visible !== nextVis) item.mesh.visible = nextVis;
        if (nextVis && item.lodDetails && nextLod !== item._lastLodV74) {
          item._lastLodV74 = nextLod;
          for (let li = 0; li < item.lodDetails.length; li++) {
            const ch = item.lodDetails[li];
            ch.visible = nextLod <= ch.userData.cbLodMax;
          }
        }
      }
    }
    _culledSectorsCountV62 = culled;
  }
  if (crowdHornsV24) crowdHornsV24.visible = _autoLodTierV62 < 2;
  if (crowdEarsV24) crowdEarsV24.visible = _autoLodTierV62 < 2;
  if (crowdScarvesV24) crowdScarvesV24.visible = _autoLodTierV62 < 3;
  updateParticles(dt); updateFx(dt); updateNets(dt); updateInstancedCrowd(dt); updatePName();
  if (!frozen && dirL && dirL.castShadow && typeof applyPitchShadowBoundsV61 === 'function') {
    if (applyPitchShadowBoundsV61(focusGX, focusGZ, false)) renderer.shadowMap.needsUpdate = true;
  }
  // экранные кнопки: кольца заряда и сил
  if (touchUIOn() && (state === 'play' || state === 'ready')) {
    const p = players[0]; if (p) {
      const kc = Math.round(p.charge * 100), sc = Math.round(p.stamina * 100);
      if (syncScene.kc !== kc) { const bk = _uiElV57('bKick'); if (bk) bk.style.setProperty('--p', kc); syncScene.kc = kc; }
      if (syncScene.sc !== sc) { const bs = _uiElV57('bSprint'); if (bs) bs.style.setProperty('--p', sc); syncScene.sc = sc; }
    }
  }
}

// ================== Турниры ==================
const COMPS = {
  league: { name: 'Молочная лига',   icon: '🥛', theme: 'th-league', desc: '8 команд, каждый с каждым' },
  cup:    { name: 'Кубок Рога',      icon: '🏆', theme: 'th-cup',    desc: 'Плей-офф: 1/4, 1/2 финала, финал' },
  ucl:    { name: 'Лига Чемпионов',  icon: '⭐', theme: 'th-ucl',    desc: 'Общий этап и плей-офф' },
  world:  { name: 'Чемпионат мира',  icon: '🌍', theme: 'th-world',  desc: 'Только национальные сборные' },
  league_premier: { name: 'Премьер-лига', icon: '⚡', theme: 'th-league', desc: '4 топ-клуба Англии' },
  league_laliga: { name: 'Ла Лига', icon: '☀️', theme: 'th-cup', desc: '4 топ-клуба Испании' },
  league_bundesliga: { name: 'Бундеслига', icon: '🛡️', theme: 'th-league', desc: '4 топ-клуба Германии' },
  league_seriea: { name: 'Серия A', icon: '🌑', theme: 'th-world', desc: '4 топ-клуба Италии' },
  league_ligue1: { name: 'Лига 1', icon: '🚀', theme: 'th-cup', desc: '4 топ-клуба Франции' },
  custom: { name: 'Свой турнир', icon: '🛠️', theme: 'th-ucl', desc: 'Лига, группы или плей-офф до 16 команд' }
};
function poisson(l) { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= rngV50(); } while (p > L && k < 12); return k - 1; }
function simScore(a, b) {
  const A = teamPower(teamById(a)), B = teamPower(teamById(b));
  return { ga: Math.min(6, poisson(1.25 * Math.pow(A / B, 0.9))), gb: Math.min(6, poisson(1.25 * Math.pow(B / A, 0.9))) };
}
function simPens(a, b) {
  const pa0 = 0.72 + 0.03 * (teamById(a).pow - 3), pb0 = 0.72 + 0.03 * (teamById(b).pow - 3);
  let pa = 0, pb = 0; for (let i = 0; i < 5; i++) { if (rngV50() < pa0) pa++; if (rngV50() < pb0) pb++; }
  let n = 0; while (pa === pb && n++ < 30) { if (rngV50() < pa0) pa++; if (rngV50() < pb0) pb++; }
  if (pa === pb) pa++;
  return { pa, pb };
}
function rrRounds(ids) {   // «круговая система»: каждый с каждым
  const n = ids.length, arr = ids.slice(), rounds = [];
  for (let r = 0; r < n - 1; r++) {
    const m = []; for (let i = 0; i < n / 2; i++) m.push([arr[i], arr[n - 1 - i]]);
    rounds.push(m); arr.splice(1, 0, arr.pop());
  }
  return rounds;
}
const mkMatch = (a, b, grp) => ({ a, b, ga: 0, gb: 0, pa: 0, pb: 0, done: false, grp: grp || '' });
// Returns the winner's id, or null while the match is level on goals AND penalties (never silently picks side B).
function matchWinner(m) { if (!m) return null; if (m.ga !== m.gb) return m.ga > m.gb ? m.a : m.b; if (m.pa !== m.pb) return m.pa > m.pb ? m.a : m.b; return null; }
function legAggScoresV72(c, r, m) {
  if (!c || !r || !r.leg2 || !m) return null;
  const idx = c.rounds.indexOf(r);
  const prevR = idx > 0 ? c.rounds[idx - 1] : c.rounds.find(x => x && x.legStage === r.stage);
  const leg1 = prevR && Array.isArray(prevR.matches) ? prevR.matches.find(x => x.a === m.b && x.b === m.a) : null;
  if (!leg1) return null;
  return { a: leg1.gb + m.ga, b: leg1.ga + m.gb, leg1 };
}
function legWinnerV72(c, r, m) {
  if (!m) return null;
  const agg = legAggScoresV72(c, r, m);
  if (!agg) return matchWinner(m);
  if (agg.a !== agg.b) return agg.a > agg.b ? m.a : m.b;
  if (m.pa !== m.pb) return m.pa > m.pb ? m.a : m.b;
  return null;
}
function legAggForUserV72(c, r, m, gm, go) {
  if (!c || !r || !r.leg2 || !m) return null;
  const idx = c.rounds.indexOf(r);
  const prevR = idx > 0 ? c.rounds[idx - 1] : c.rounds.find(x => x && x.legStage === r.stage);
  const leg1 = prevR && Array.isArray(prevR.matches) ? prevR.matches.find(x => x.a === m.b && x.b === m.a) : null;
  if (!leg1) return null;
  const myLeg1 = leg1.a === c.my ? leg1.ga : leg1.gb;
  const oppLeg1 = leg1.a === c.my ? leg1.gb : leg1.ga;
  return { my: myLeg1 + gm, opp: oppLeg1 + go };
}
// Stable logic keys for knockout rounds; r.name is display text only. Old saves without r.stage are recognised by their legacy names.
const ROUND_STAGE_LEGACY_V50 = { '1/8 финала': 'r16', '1/4 финала': 'qf', '1/2 финала': 'sf', 'Финал': 'final' };
const roundStage = r => (r && (r.stage || ROUND_STAGE_LEGACY_V50[r.name])) || null;
function pushKoRoundsV72(c, pairs, stage, label, twoLeg) {
  if (twoLeg && stage !== 'final') {
    c.rounds.push({ name: label + ' · 1-й матч', stage: stage + '_leg1', legStage: stage, ko: false, matches: pairs.map(p => mkMatch(p[0], p[1], '')) });
    c.rounds.push({ name: label + ' · 2-й матч', stage, leg2: true, ko: true, matches: pairs.map(p => mkMatch(p[1], p[0], '')) });
  } else {
    c.rounds.push({ name: label, stage, ko: true, matches: pairs.map(p => mkMatch(p[0], p[1], '')) });
  }
}

function newComp(type, my, customSpec) {
  if (type === 'custom' && customSpec && typeof customSpec === 'object') {
    const rawIds = Array.isArray(customSpec.teams) ? customSpec.teams.map(String) : [];
    const seen = new Set();
    let ids = rawIds.filter(id => { if (!TEAMS.some(t => t.id === id) || seen.has(id)) return false; seen.add(id); return true; });
    for (const t of TEAMS) { if (ids.length >= 16) break; if (!seen.has(t.id)) { seen.add(t.id); if (ids.length < (customSpec.teams?.length || 8)) ids.push(t.id); } }
    const count = ids.length >= 16 ? 16 : ids.length >= 8 ? 8 : 4;
    ids = ids.slice(0, count);
    if (!ids.includes(my)) ids[0] = my;
    const format = ['league', 'groups_ko', 'ko'].includes(customSpec.format) ? customSpec.format : 'groups_ko';
    const twoLeg = !!customSpec.twoLeg;
    const customName = String(customSpec.name || 'Свой турнир').trim().slice(0, 32) || 'Свой турнир';
    const c = { type: 'custom', customName, format, twoLeg, groups: [], my, ids, rounds: [], cur: 0, done: false, champion: null, out: false };
    if (format === 'league') {
      c.groups = ['L'];
      const rr = rrRounds(ids);
      rr.forEach((r, i) => c.rounds.push({ name: 'Тур ' + (i + 1), ko: false, matches: r.map(p => mkMatch(p[0], p[1], 'L')) }));
      if (twoLeg) rr.forEach((r, i) => c.rounds.push({ name: 'Тур ' + (rr.length + i + 1) + ' (ответный)', ko: false, matches: r.map(p => mkMatch(p[1], p[0], 'L')) }));
    } else if (format === 'ko') {
      const pairs = []; for (let i = 0; i < count; i += 2) pairs.push([ids[i], ids[i + 1]]);
      const stage = count === 16 ? 'r16' : count === 8 ? 'qf' : 'sf';
      const label = count === 16 ? '1/8 финала' : count === 8 ? '1/4 финала' : '1/2 финала';
      pushKoRoundsV72(c, pairs, stage, label, twoLeg);
    } else {
      const gNames = count === 16 ? ['A', 'B', 'C', 'D'] : count === 8 ? ['A', 'B'] : ['A'];
      c.groups = gNames;
      const gRounds = gNames.map((gn, gi) => rrRounds(ids.slice(gi * 4, (gi + 1) * 4)));
      for (let r = 0; r < 3; r++) {
        const ms = [];
        gNames.forEach((gn, gi) => { gRounds[gi][r].forEach(p => ms.push(mkMatch(p[0], p[1], gn))); });
        c.rounds.push({ name: 'Группы, тур ' + (r + 1), ko: false, matches: ms });
      }
    }
    return c;
  }
  const pool = type === 'world' ? TEAMS.filter(t => t.nation) : type.startsWith('league_') ? TEAMS.filter(t => t.league === type.slice(7)) : TEAMS.filter(t => !t.nation && !t.league);
  const eligible = pool.some(t => t.id === my) ? pool : (pool.length ? pool : TEAMS);
  const ids = type.startsWith('league_') ? shuffle(eligible.map(t => t.id)) : shuffle([my].concat(shuffle(eligible.filter(t => t.id !== my)).slice(0, 7).map(t => t.id)));
  if (!ids.includes(my)) { ids[0] = my; }
  const c = { type, my, ids, rounds: [], cur: 0, done: false, champion: null, out: false };
  if (type === 'league' || type.startsWith('league_')) {
    rrRounds(ids).forEach((r, i) => c.rounds.push({ name: 'Тур ' + (i + 1), ko: false, matches: r.map(p => mkMatch(p[0], p[1], 'L')) }));
  } else if (type === 'ucl') {
    rrRounds(ids).slice(0, 4).forEach((r, i) => c.rounds.push({ name: 'Общий этап, тур ' + (i + 1), ko: false, matches: r.map(p => mkMatch(p[0], p[1], 'L')) }));
  } else if (type === 'world') {
    const A = rrRounds(ids.slice(0, 4)), B = rrRounds(ids.slice(4, 8));
    for (let i = 0; i < 3; i++) c.rounds.push({ name: 'Группы, тур ' + (i + 1), ko: false, matches: A[i].map(p => mkMatch(p[0], p[1], 'A')).concat(B[i].map(p => mkMatch(p[0], p[1], 'B'))) });
  } else {
    c.rounds.push({ name: '1/4 финала', stage: 'qf', ko: true, matches: [0, 2, 4, 6].map(i => mkMatch(ids[i], ids[i + 1], '')) });
  }
  return c;
}
function compGroups(c) {
  if (Array.isArray(c.groups)) return c.groups;
  return c.type === 'world' ? ['A', 'B'] : (c.type === 'cup' ? [] : ['L']);
}
function compStandings(c, grp) {
  const t = {};
  c.rounds.forEach(r => r.matches.forEach(m => {
    if (m.grp !== grp) return;
    [m.a, m.b].forEach(id => { if (!t[id]) t[id] = { id, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }; });
    if (!m.done) return;
    const A = t[m.a], B = t[m.b]; A.p++; B.p++; A.gf += m.ga; A.ga += m.gb; B.gf += m.gb; B.ga += m.ga;
    if (m.ga > m.gb) { A.w++; B.l++; A.pts += 3; } else if (m.ga < m.gb) { B.w++; A.l++; B.pts += 3; } else { A.d++; B.d++; A.pts++; B.pts++; }
  }));
  return Object.keys(t).map(k => t[k]).sort((x, y) => y.pts - x.pts || (y.gf - y.ga) - (x.gf - x.ga) || y.gf - x.gf || (x.id < y.id ? -1 : 1));
}
const compNextMatch = c => { if (c.done || c.out) return null; const r = c.rounds[c.cur]; return r ? (r.matches.find(m => !m.done && (m.a === c.my || m.b === c.my)) || null) : null; };
const compNeedsPens = (c, m) => {
  if (!m || !c.rounds[c.cur] || !c.rounds[c.cur].ko) return false;
  const r = c.rounds[c.cur];
  const agg = legAggScoresV72(c, r, m);
  return agg ? agg.a === agg.b : m.ga === m.gb;
};

// Сыграть текущий тур. ures — результат матча игрока: { gm, go, pm, po } (мои голы, чужие, мои/чужие пенальти)
function compPlay(c, ures) {
  const r = c.rounds[c.cur];
  r.matches.forEach(m => {
    if (m.done) return;
    const mine = m.a === c.my || m.b === c.my;
    if (mine && ures) {
      const a = m.a === c.my; m.ga = a ? ures.gm : ures.go; m.gb = a ? ures.go : ures.gm; m.pa = a ? (ures.pm || 0) : (ures.po || 0); m.pb = a ? (ures.po || 0) : (ures.pm || 0);
    } else {
      const s = simScore(m.a, m.b); m.ga = s.ga; m.gb = s.gb;
      if (r.ko && legWinnerV72(c, r, m) === null) { const p = simPens(m.a, m.b); m.pa = p.pa; m.pb = p.pb; }
    }
    if (r.ko && legWinnerV72(c, r, m) === null) { let p = simPens(m.a, m.b), n = 0; while (p.pa === p.pb && n++ < 20) p = simPens(m.a, m.b); m.pa = p.pa; m.pb = p.pb + (p.pa === p.pb ? 1 : 0); }   // v50: a knockout match always has a winner
    m.done = true;
  });
  if (r.ko && !r.matches.some(m => legWinnerV72(c, r, m) === c.my && (m.a === c.my || m.b === c.my))) c.out = true;
  compAfterRound(c);
}
function compAfterRound(c) {
  const r = c.rounds[c.cur];
  if (c.cur < c.rounds.length - 1) { c.cur++; return; }
  if (roundStage(r) === 'final') { c.done = true; c.champion = legWinnerV72(c, r, r.matches[0]); return; }
  if (c.type === 'league' || c.type.startsWith('league_') || (c.type === 'custom' && c.format === 'league')) {
    c.done = true; c.champion = compStandings(c, 'L')[0].id; return;
  }
  const twoLeg = !!(c.type === 'custom' && c.twoLeg);
  let pairs = [], nxtStage = 'final', nxtLabel = 'Финал';
  if (r.ko) {
    const w = r.matches.map(m => legWinnerV72(c, r, m));
    for (let i = 0; i < w.length; i += 2) pairs.push([w[i], w[i + 1]]);
    if (pairs.length === 4) { nxtStage = 'qf'; nxtLabel = '1/4 финала'; }
    else if (pairs.length === 2) { nxtStage = 'sf'; nxtLabel = '1/2 финала'; }
    else { nxtStage = 'final'; nxtLabel = 'Финал'; }
  } else if (c.type === 'ucl') {
    const t = compStandings(c, 'L');
    pairs = [[t[0].id, t[3].id], [t[1].id, t[2].id]];
    nxtStage = 'sf'; nxtLabel = '1/2 финала';
  } else if (c.type === 'custom' && c.format === 'groups_ko') {
    const gs = compGroups(c);
    if (gs.length === 1) {
      const A = compStandings(c, 'A');
      pairs = [[A[0].id, A[1].id]]; nxtStage = 'final'; nxtLabel = 'Финал';
    } else if (gs.length === 2) {
      const A = compStandings(c, 'A'), B = compStandings(c, 'B');
      pairs = [[A[0].id, B[1].id], [B[0].id, A[1].id]]; nxtStage = 'sf'; nxtLabel = '1/2 финала';
    } else {
      const A = compStandings(c, 'A'), B = compStandings(c, 'B'), C = compStandings(c, 'C'), D = compStandings(c, 'D');
      pairs = [[A[0].id, B[1].id], [B[0].id, A[1].id], [C[0].id, D[1].id], [D[0].id, C[1].id]];
      nxtStage = 'qf'; nxtLabel = '1/4 финала';
    }
  } else {
    const A = compStandings(c, 'A'), B = compStandings(c, 'B');
    pairs = [[A[0].id, B[1].id], [B[0].id, A[1].id]];
    nxtStage = 'sf'; nxtLabel = '1/2 финала';
  }
  pushKoRoundsV72(c, pairs, nxtStage, nxtLabel, twoLeg);
  const nxt = c.rounds[c.cur + 1];
  if (!nxt.matches.some(m => m.a === c.my || m.b === c.my)) c.out = true;   // команда игрока не прошла дальше
  c.cur++;
}
function compSimRest(c) { let n = 0; while (!c.done && n++ < 40) compPlay(c, null); }

// ================== Серия пенальти ==================
let PSPOT = 696, PGX = FX + FW;
const pens = { on: false, phase: '', t: 0, turn: 0, kicks: [[], []], u: 0, v: 0.35, power: 0, powDir: 1, kPrev: false, res: null, dive: 0,
  cfg: null, shooter: null, keeper: null, diveWait: 0, aiShot: null, dur: 60, end: null, msg: '' };
function penCam(a, b) {
  if (pens.phase === 'intro') {
    const k = ezs(clamp(pens.t / 100, 0, 1));
    a.set(wx(PSPOT) - lerp(12.5, 8.2, k), lerp(6.8, 3.3, k), lerp(8.5, 0.2, k));
    b.set(lerp(wx(PGX) - 1, wx(PGX), k), 1.25, 0);
    return;
  }
  a.set(wx(PSPOT) - 8.2, 3.3, Math.sin(clock * 0.01) * 0.3); b.set(wx(PGX), 1.2, 0);
}
const penSum = a => a.reduce((s, x) => s + x, 0);
function penDots(side) { const k = pens.kicks[side], n = Math.max(5, k.length); let s = ''; for (let i = 0; i < n; i++) s += i < k.length ? (k[i] ? '●' : '✕') : '○'; return s; }
function updatePenHUD() {
  $('pA').textContent = /^FT\d+$/i.test(String(sideTeam[0].code||'')) ? String(sideTeam[0].name||'КЛУБ').replace(/[^A-ZА-ЯЁ]/gi,'').slice(0,4).toUpperCase() : sideTeam[0].code; $('pB').textContent = /^FT\d+$/i.test(String(sideTeam[1].code||'')) ? String(sideTeam[1].name||'КЛУБ').replace(/[^A-ZА-ЯЁ]/gi,'').slice(0,4).toUpperCase() : sideTeam[1].code;
  $('pdA').textContent = penDots(0) + ' ' + penSum(pens.kicks[0]); $('pdB').textContent = penSum(pens.kicks[1]) + ' ' + penDots(1);
}
function penUI(reticle, powbar, dive, msg) {
  $('reticle').classList.toggle('hide', !reticle); $('powbar').classList.toggle('hide', !powbar); $('dive').classList.toggle('hide', !dive);
  $('penmsg').textContent = msg || '';
}
function startPens(cfg) {
  buildMatch({ tA: cfg.tA, tB: cfg.tB, size: 3, versus: false, ko: false });
  pens.on = true; pens.cfg = cfg; pens.kicks = [[], []]; pens.turn = 0; pens.end = null; pens.phase = 'intro'; pens.t = 0; penCamFn = penCam;
  cows.forEach(c => { c.g.visible = false; c.shadow.visible = false; });
  applyEnv(settings.tod, settings.weather); setState('pens'); Audio_.music.play('tour'); Audio_.crowd(0.5); resetInputs();
  ball.holder = null; ball.carrier = null; ball.fire = 0; ball.h = 0; updatePenHUD(); penUI(false, false, false, 'Серия пенальти');
}
function penBeginKick() {
  const s = pens.turn;
  cows.forEach(c => { c.g.visible = false; c.shadow.visible = false; });
  pens.shooter = cows.find(c => c.team === s && c.role === 'fw'); pens.keeper = cows.find(c => c.team === 1 - s && c.role === 'gk');
  [pens.shooter, pens.keeper].forEach(c => { c.g.visible = true; c.shadow.visible = true; c.vx = c.vy = 0; c.diveT = 0; c.kickAnim = 0; c.ragT = 0; c.ragMax = 26; c.ragDirX = 0; c.ragDirZ = 0; });
  pens.shooter.x = PSPOT - 48; pens.shooter.y = H / 2; pens.shooter.ang = 0;
  pens.keeper.x = PGX - 14; pens.keeper.y = H / 2; pens.keeper.ang = Math.PI;
  ball.x = PSPOT; ball.y = H / 2; ball.vx = ball.vy = 0; ball.h = 0;
  pens.u = 0; pens.v = 0.35; pens.power = 0; pens.powDir = 1; pens.kPrev = false; pens.t = 0; pens.dive = 0; pens.res = null;
  if (s === 0) { pens.phase = 'aim'; penUI(true, true, false, 'Прицел: WASD / Стрелки · Удар: Пробел (отпусти в зелёной зоне)'); }
  else {
    const D = DIFF[settings.diff], corner = _simNext() < 0.45 + 0.15 * settings.diff, err = _simNext() < 0.14 - 0.03 * settings.diff;
    let tu = corner ? (_simNext() < 0.5 ? -1 : 1) * rnd(0.55, 0.95) : rnd(-0.45, 0.45), tv = rnd(0.12, 0.82);
    if (err) { if (_simNext() < 0.5) tu = (tu < 0 ? -1 : 1) * rnd(1.1, 1.3); else tv = rnd(1.1, 1.3); }
    pens.aiShot = { tu, tv, power: rnd(0.5, 0.92) }; pens.diveWait = 200; pens.phase = 'wait';
    penUI(false, false, true, 'Прыжок вратаря: A / W / D или Стрелки / Пробел');
  }
}
function penDive(v) { if (state === 'pens' && pens.phase === 'wait') { pens.dive = v; penShoot(pens.aiShot.tu, pens.aiShot.tv, pens.aiShot.power, v); } }
function penResolve(u, v, power, diveSide) {
  const over = Math.max(0, power - 0.85), nu = (_simNext() - 0.5) * (0.12 + over * 2.2), nv = (_simNext() - 0.5) * (0.1 + over * 1.6);
  const tu = u + nu, tv = v + nv + (over > 0.12 ? over * 0.9 : 0); let out;
  if (Math.abs(tu) > 1.03 || tv > 1.05) out = (tv > 1.05 && Math.abs(tu) <= 1.03) ? 'over' : 'wide';
  else if (Math.abs(Math.abs(tu) - 1) < 0.06 || Math.abs(tv - 1) < 0.05) out = 'post';
  else out = ((diveSide === 0 ? (Math.abs(tu) < 0.32 && tv < 0.95) : (Math.abs(tu - diveSide * 0.62) < 0.4 && tv < 0.78)) || (power < 0.35 && Math.abs(tu) < 0.85)) ? 'save' : 'goal';
  return { tu, tv, out };
}
function penShoot(u, v, power, diveSide) {
  const s = pens.turn;
  if (s === 0) {   // вратарь ИИ: угадывает сторону с шансом, зависящим от сложности и защиты
    const D = DIFF[settings.diff], p = clamp(0.28 + 0.15 * settings.diff + 0.03 * (sideTeam[1].def - 3), 0.15, 0.8), right = Math.abs(u) < 0.3 ? 0 : (u < 0 ? -1 : 1);
    diveSide = _simNext() < p ? right : pick([-1, 0, 1]);
  }
  pens.res = penResolve(u, v, power, diveSide); pens.dive = diveSide; pens.phase = 'fly'; pens.t = 0; pens.dur = Math.round(76 - 34 * power);
  pens.shooter.kickAnim = 1; pens.shooter.kickKind = 'shot'; pens.shooter.kickLeg = 0; SFX.kick(0.4 + 0.6 * power, 0); SFX.creature(pens.shooter.tdef.kind, false, 0);
  pens.keeper.diveDir = diveSide || 1; penUI(false, false, false, '');
}
function penWinner() {
  const a = pens.kicks[0], b = pens.kicks[1], sa = penSum(a), sb = penSum(b);
  if (a.length + b.length > 24) return _simNext() < 0.5 ? 0 : 1;
  if (a.length <= 5 && b.length <= 5) {
    const ra = 5 - a.length, rb = 5 - b.length;
    if (sa > sb + rb) return 0; if (sb > sa + ra) return 1;
    if (a.length === 5 && b.length === 5) return sa > sb ? 0 : sa < sb ? 1 : -1;
    return -1;
  }
  return a.length === b.length ? (sa > sb ? 0 : sa < sb ? 1 : -1) : -1;
}
const PMSG = { goal: 'ГОЛ!', save: 'СЕЙВ!', post: 'ШТАНГА!', wide: 'МИМО!', over: 'ВЫШЕ ВОРОТ!' };
function penImpact() {
  const r = pens.res, goalIn = r.out === 'goal';
  pens.kicks[pens.turn].push(goalIn ? 1 : 0); updatePenHUD();
  if (goalIn) { SFX.horn(); SFX.goal(0); SFX.cheer(0.6, 2.5); } else if (r.out === 'save') { SFX.save(0); SFX.cheer(0.3, 1.5); stats.saves[1 - pens.turn]++; } else if (r.out === 'post') { SFX.post(0); SFX.ooh(); } else SFX.ooh();
  penUI(false, false, false, PMSG[r.out]); say(goalIn ? 'goal' : r.out === 'save' ? 'save' : r.out === 'post' ? 'post' : 'miss', true);
}
const _penProjV3 = new THREE.Vector3();
function stepPens(dt) {
  clock += dt; pens.t += dt; const ph = pens.phase;
  if (ph === 'intro') { if (pens.t > 100) penBeginKick(); }
  else if (ph === 'aim') {
    const inp = gather({ id: 1 }); pens.u = clamp(pens.u + inp.x * 0.024 * dt, -1.25, 1.25); pens.v = clamp(pens.v - inp.y * 0.02 * dt, 0, 1.25);
    if (inp.kick) { pens.power += pens.powDir * dt / 36; if (pens.power >= 1) { pens.power = 1; pens.powDir = -1; } if (pens.power <= 0) { pens.power = 0; pens.powDir = 1; } }
    $('powfill').style.width = Math.round(pens.power * 100) + '%';
    _penProjV3.set(hx, clamp(pens.v, 0, 1.3) * gHt, pens.u * gw / 2); camera.updateMatrixWorld(); _penProjV3.project(camera);
    const rt = $('reticle'); rt.style.left = ((_penProjV3.x * 0.5 + 0.5) * window.innerWidth) + 'px'; rt.style.top = ((-_penProjV3.y * 0.5 + 0.5) * window.innerHeight) + 'px';
    if (pens.kPrev && !inp.kick) penShoot(pens.u, pens.v, Math.max(0.15, pens.power), 0);
    pens.kPrev = inp.kick;
  } else if (ph === 'wait') {
    if (kd('KeyA') || kd('ArrowLeft')) penDive(-1);
    else if (kd('KeyD') || kd('ArrowRight')) penDive(1);
    else if (kd('KeyW') || kd('ArrowUp') || kd('KeyS') || kd('ArrowDown') || kd('Space') || kd('Enter')) penDive(0);
    else {
      const inp = gather({ id: 1 });
      if (inp.x < -0.5) penDive(-1);
      else if (inp.x > 0.5) penDive(1);
      else if (inp.kick || inp.pass) penDive(0);
    }
    pens.diveWait -= dt; if (pens.diveWait <= 0) penDive(0);
  } else if (ph === 'fly') {
    const r = pens.res, tt = Math.min(1, pens.t / pens.dur), gk = pens.keeper, sh = pens.shooter;
    sh.x = lerp(PSPOT - 48, PSPOT - 20, Math.min(1, pens.t / 12)); sh.vx = pens.t < 12 ? 3 : 0;
    ball.x = lerp(PSPOT, PGX, tt); ball.y = H / 2 + r.tu * (GH / 2) * tt; ball.h = r.tv * gHt * tt + 0.5 * Math.sin(Math.PI * tt); ball.vx = ball.vy = 0;
    const tgtY = H / 2 + (r.out === 'save' ? r.tu * (GH / 2) * 0.9 : pens.dive * (GH / 2) * 0.6);
    gk.y = lerp(H / 2, tgtY, Math.min(1, tt * 1.15)); gk.vy = (tgtY - H / 2) * 0.02 * (tt < 1 ? 1 : 0); gk.diveT = pens.dive !== 0 || r.out === 'save' ? 26 * Math.max(0, 1 - tt) : 0;
    if (tt >= 1) { pens.phase = 'after'; pens.t = 0; pens.endX = ball.x; pens.endY = ball.y; pens.endH = ball.h; penImpact(); }
  } else if (ph === 'after') {
    const r = pens.res, t = Math.min(1, pens.t / 40), gk = pens.keeper; pens.shooter.vx = 0; gk.vy = 0;
    if (r.out === 'goal') { ball.x = lerp(PGX, PGX + 22, t); ball.h = lerp(pens.endH, 0.1, t); }
    else if (r.out === 'save') { ball.x = PGX - 8; ball.y = gk.y; ball.h = lerp(pens.endH, 0.4, t); }
    else if (r.out === 'post') { ball.x = lerp(PGX, PGX - 36, t); ball.y = pens.endY + Math.sign(r.tu || 1) * 24 * t; ball.h = lerp(pens.endH, 0, t); }
    else { ball.x = lerp(PGX, PGX + 40, t); ball.y = pens.endY + (r.out === 'wide' ? Math.sign(r.tu || 1) * 40 * t : 0); ball.h = r.out === 'over' ? lerp(pens.endH, 5, t) : lerp(pens.endH, 0, t); }
    if (pens.t > 90) {
      const w = penWinner();
      if (w >= 0) { pens.phase = 'done'; pens.t = 0; pens.end = { win: w === 0, scoreA: penSum(pens.kicks[0]), scoreB: penSum(pens.kicks[1]), kicks: pens.kicks.map(k => k.slice()) }; penUI(false, false, false, w === 0 ? 'Победа в серии!' : 'Поражение в серии'); SFX.whistle(0.8); }
      else { pens.turn ^= 1; penBeginKick(); }
    }
  } else if (ph === 'done') {
    if (pens.t > 110) endPens();
  }
  ball.vx = ball.vy = 0;
}
function endPens() {
  pens.on = false; penCamFn = null; ball.h = 0; penUI(false, false, false, '');
  cows.forEach(c => { c.g.visible = true; c.shadow.visible = true; });
  const res = pens.end || { win: false, scoreA: 0, scoreB: 0, kicks: [[], []] }; pens.phase = '';
  if (pens.cfg && pens.cfg.onDone) pens.cfg.onDone(res);
}

// ================== Экраны и интерфейс ==================
const SCREENS = ['home', 'tours', 'teams', 'hub', 'settings', 'author', 'ward', 'ut', 'help', 'tut', 'pause', 'end', 'net'];
let screen = 'home', setReturn = 'home', teamFlow = null, comp = null, hubTab = 0, pendingCfg = null, endCtx = null, teamCategory = 'fictional';
let screenAnimTimer = 0;
function setScreen(name) {
  _opaqueMenuRendered = false;
  const previous = screen; screen = name;
  if (screenAnimTimer) { clearTimeout(screenAnimTimer); screenAnimTimer = 0; }
  if (!name) {
    SCREENS.forEach(s => { const el = $('sc-' + s); if (el) { el.classList.add('hide'); el.classList.remove('menu-enter', 'menu-exit', 'cb-interacted'); el.setAttribute('aria-hidden', 'true'); } });
    return;
  }
  SCREENS.forEach(s => {
    const el = $('sc-' + s);
    if (!el) return;
    if (s === name) {
      el.classList.remove('hide', 'menu-exit', 'menu-enter', 'cb-interacted');
      el.setAttribute('aria-hidden', 'false');
      void el.offsetWidth;
      el.classList.add('menu-enter');
    } else {
      el.classList.add('hide'); el.classList.remove('menu-enter', 'menu-exit', 'cb-interacted');
      el.setAttribute('aria-hidden', 'true');
    }
  });
}
function show(name) { setScreen(name); applyUIState(); syncMusic(); }
function setTheme(cls) {
  const cl = document.documentElement.classList;
  cl.remove('th-ucl', 'th-world', 'th-cup', 'th-league');
  if (cls) cl.add(cls);
  document.documentElement.dataset.comp = cls || '';
}
function syncMusic() {
  if (state === 'menu') Audio_.music.play(screen === 'hub' || screen === 'tours' || screen === 'teams' ? 'tour' : 'menu');
  else if (state === 'ready' && introFull) Audio_.music.play('match');
  else Audio_.music.stop();
  if (screen === 'home') updateMusicBarV72();
}
function applyUIState() {
  if (state === 'paused' && !['settings', 'help', 'author'].includes(screen)) setScreen('pause');
  else if (state !== 'paused' && screen === 'pause') setScreen(null);
  if ((state === 'play' || state === 'ready' || state === 'goal' || state === 'replay' || state === 'pens' || state === 'outro') && screen && screen !== 'tut') setScreen(null);
  const overlayScreen = !!(screen && screen !== 'pause');
  const inGame = !overlayScreen && ['ready', 'play', 'goal', 'replay', 'paused', 'end', 'outro', 'rule'].indexOf(state) >= 0;
  $('hud').classList.toggle('hide', !inGame);
  $('penhud').classList.toggle('hide', overlayScreen || state !== 'pens'); $('penui').classList.toggle('hide', overlayScreen || state !== 'pens');
  $('tbtns').classList.toggle('hide', overlayScreen || !(touchUIOn() && ['play', 'ready', 'goal', 'pens', 'rule'].indexOf(state) >= 0 && !(state === 'ready' && introFull)));
  $('bCross').disabled = !settings.crossEnabled;
  $('skipTag').classList.toggle('hide', overlayScreen || !((state === 'ready' && introFull) || state === 'outro'));
  $('replayTag').classList.toggle('hide', overlayScreen || state !== 'replay');
  const cinemaOn = !overlayScreen && ((state === 'ready' && introFull) || state === 'goal' || state === 'replay' || state === 'outro' || (state === 'pens' && pens.phase === 'intro'));
  if ($('cbCinema')) $('cbCinema').classList.toggle('hide', !cinemaOn);
  $('fps').classList.toggle('hide', !settings.showFps);
  if (state === 'paused') renderPauseWeatherBtnV70();
  if (state !== 'play') $('hint').style.display = 'none';
  $('rot').style.display = (window.innerHeight > window.innerWidth * 1.1 && state !== 'menu' && !overlayScreen) ? 'block' : 'none';
}
function enterMenuScene() {
  _opaqueMenuRendered = false;
  clearParticles(); $('banner').innerHTML = ''; setCenter(''); $('commentary').classList.remove('on'); $('replayTag').classList.add('hide');
  ruleModalState = null; restartStateV17 = null; _goalHuddlersV57 = [];
  if (typeof restartArcV55 !== 'undefined' && restartArcV55) restartArcV55.visible = false;
  if (typeof trainV28 !== 'undefined' && trainV28) trainV28.on = false;
  if (typeof matchCfg !== 'undefined' && matchCfg) matchCfg.training = false;
  if (typeof clearTrainPropsV57 === 'function') clearTrainPropsV57();
  const opp = pick(TEAMS.filter(t => t.id !== settings.myTeam));
  buildMatch({ tA: teamById(settings.myTeam), tB: opp, size: 3, versus: false, ko: false, comp: false });
  menuPositions(); resetInputs(); penCamFn = null; pens.on = false; ball.h = 0; ball.fire = 0;
  applyEnv(settings.tod, settings.weather); setState('menu'); Audio_.crowd(0);
}

// Ultimate Team logic is provided by src/modules/ut.ts

// ---------- Главное меню (FC 27 Hub) ----------
let _homeTabV72 = 'all';
function getCurrentMusicMeta() {
  const slot = screen === 'hub' || screen === 'tours' || screen === 'teams' ? 'musicTour' : 'musicMenu';
  const fallback = slot === 'musicTour' ? 'fc27_golden' : 'fc27_kickoff';
  const id = MUSIC_LIBRARY[settings[slot]] ? settings[slot] : fallback;
  const track = MUSIC_LIBRARY[id] || MUSIC_LIBRARY.fc27_kickoff;
  const active = !!settings.musicEnabled && (
    (typeof CowballAssetAudioV44 !== 'undefined' && CowballAssetAudioV44.active()) ||
    !!_musicSynthActiveV44 ||
    (!!Audio_.ctx && Audio_.ctx.state === 'running' && !_musicBlockedV44)
  );
  return { id, slot, title: track ? track.name : 'FC 27: Выход на газон', bpm: track ? track.bpm : 122, playing: active };
}
function cycleMusic(dir) {
  const meta = getCurrentMusicMeta();
  const pool = meta.slot === 'musicTour' ? MUSIC_OPTIONS.tour : MUSIC_OPTIONS.menu;
  const idx = Math.max(0, pool.findIndex(x => x[0] === meta.id));
  const nextIdx = (idx + (dir < 0 ? -1 : 1) + pool.length) % pool.length;
  settings[meta.slot] = pool[nextIdx][0];
  settings.musicEnabled = true;
  save();
  try { Audio_.init(); Audio_.applyVolumes(); } catch (_) {}
  syncMusic();
  updateMusicBarV72();
}
function updateMusicBarV72() {
  const bar = document.getElementById('fc27MusicBar');
  if (!bar) return;
  const meta = getCurrentMusicMeta();
  const titleEl = bar.querySelector('.fc27-m-title');
  const bpmEl = bar.querySelector('.fc27-m-bpm');
  const toggleBtn = bar.querySelector('[data-a="musicToggle"]');
  if (titleEl) titleEl.textContent = meta.title;
  if (bpmEl) bpmEl.textContent = `${meta.bpm} BPM`;
  if (toggleBtn) {
    toggleBtn.textContent = meta.playing ? '❚❚' : '▶';
    toggleBtn.setAttribute('aria-label', meta.playing ? 'Пауза музыки' : 'Включить музыку');
    toggleBtn.classList.toggle('is-playing', meta.playing);
  }
}
function renderHomeWinsBarV72() {
  const wEl = $('wins');
  if (!wEl) return;
  const cups = Math.max(settings.trophies.length, settings.trophyCabinet.length);
  wEl.innerHTML = `<span class="fc27-stat"><em>Побед</em><b>${settings.wins}</b></span><span class="fc27-stat"><em>Матчей</em><b>${settings.played}</b></span><span class="fc27-stat"><em>Голов</em><b>${settings.goals}</b></span><span class="fc27-stat"><em>Кубков</em><b>${cups}</b></span>`;
}
function renderHome() {
  const saved = settings.comp && !settings.comp.done;
  const myTeam = teamById(settings.myTeam);
  const myOvr = Math.round(teamPower(myTeam) * 18 + 8);
  const myStars = Math.max(1, Math.min(5, Math.round(teamPower(myTeam))));
  const c1Hex = hex(myTeam.c1 || 0x3a86ff);
  const c2Hex = hex(myTeam.c2 || 0xffffff);
  const crestHtml = myTeam.custom && myTeam.crestSvg
    ? `<div class="fc27-crest">${myTeam.crestSvg}</div>`
    : `<div class="fc27-crest" style="--tc:${c1Hex};--tc2:${c2Hex}"><span class="kit k${myTeam.pat | 0}"><i></i></span></div>`;

  const heroEl = document.getElementById('fc27Hero');
  if (heroEl) {
    let primaryAction = '';
    if (saved) {
      const compName = settings.comp.customName || (COMPS[settings.comp.type] && COMPS[settings.comp.type].name) || 'Турнир';
      const roundName = settings.comp.rounds && settings.comp.rounds[settings.comp.cur] ? settings.comp.rounds[settings.comp.cur].name : 'Матч';
      primaryAction = `<button class="fc27-cta pri" data-a="continue" data-start="true"><b>Продолжить турнир</b><small>${cbEsc(compName)} · ${cbEsc(roundName)}</small></button>`;
    } else {
      primaryAction = `<button class="fc27-cta pri" data-a="quick" data-start="true"><b>Быстрый матч</b><small>Выбор команд и старт</small></button>`;
    }
    heroEl.innerHTML = `
      <div class="fc27-club">
        ${crestHtml}
        <div class="fc27-club-info">
          <div class="fc27-club-name">${myTeam.nation ? cbEsc(myTeam.flag) + ' ' : ''}${cbEsc(myTeam.name)}</div>
          <div class="fc27-club-meta"><span class="fc27-ovr">OVR ${myOvr}</span><span class="fc27-stars">${'★'.repeat(myStars)}${'☆'.repeat(5 - myStars)}</span><span class="fc27-code">${cbEsc(myTeam.code)}</span></div>
        </div>
      </div>
      <div class="fc27-hero-actions">
        ${primaryAction}
        <button class="fc27-cta sec" data-a="dailyMatch"><b>Матч дня</b><small>Ежедневный рейтинг</small></button>
      </div>
    `;
  }

  const tabsEl = document.getElementById('fc27Tabs');
  if (tabsEl) {
    const tabs = [
      ['all', 'Все'],
      ['matches', 'Матчи'],
      ['career', 'Карьера · UT'],
      ['club', 'Клуб']
    ];
    tabsEl.innerHTML = tabs.map(([id, label]) => `<button type="button" role="tab" aria-selected="${_homeTabV72 === id}" class="${_homeTabV72 === id ? 'on' : ''}" data-a="homeTab" data-v="${id}">${label}</button>`).join('');
  }

  const allTiles = [
    ...(saved ? [{ cat: 'matches', wide: true, pri: false, a: 'quick', start: true, title: 'Быстрый матч', sub: 'Товарищеская игра' }] : []),
    { cat: 'matches', a: 'tours', title: 'Турниры', sub: 'Лига, Кубок, ЛЧ, ЧМ' },
    { cat: 'matches', a: 'arcade', title: 'Аркада', sub: 'Футтеннис и вратарь' },
    { cat: 'matches', a: 'pens', title: 'Пенальти', sub: 'Серия ударов' },
    { cat: 'matches', a: 'versus', title: 'Вдвоём', sub: 'На одном экране' },
    { cat: 'matches', a: 'training', title: 'Тренировки', sub: 'Штрафные, удары и пас' },
    { cat: 'career', pri: true, a: 'ut', title: 'Ultimate Team', sub: 'Состав, паки и SBC' },
    { cat: 'career', a: 'career', title: 'Карьера', sub: 'Сезоны и титулы' },
    { cat: 'career', a: 'challenges', title: 'Испытания', sub: 'Сценарии и звёзды' },
    { cat: 'career', a: 'openCustomTour', title: 'Свой турнир', sub: 'До 16 команд и 2 матча' },
    { cat: 'club', a: 'openClubCreator', title: 'Создать клуб', sub: 'Эмблема, цвета и стадио' },
    { cat: 'club', a: 'clubHub', title: 'Клуб и профиль', sub: 'Трофеи, форма и рекорды' },
    { cat: 'club', a: 'net', title: 'Игра по сети', sub: 'Онлайн-матч и рейтинг' },
    { cat: 'club', a: 'replayShareGoal', title: 'Повторы', sub: 'Код CBREP1 и загрузка' },
    { cat: 'club', a: 'settings', title: 'Настройки', sub: 'Графика, звук и кнопки' }
  ];

  const visibleTiles = _homeTabV72 === 'all' ? allTiles : allTiles.filter(t => t.cat === _homeTabV72);
  let h = '';
  visibleTiles.forEach((t, idx) => {
    h += `<button class="mi${t.pri ? ' pri' : ''}${t.wide ? ' wide' : ''}" style="--i:${idx}" data-a="${t.a}"${t.start ? ' data-start="true"' : ''}><span>${t.title}</span><small>${t.sub}</small></button>`;
  });
  const tilesEl = $('tiles');
  if (tilesEl) {
    tilesEl.classList.toggle('is-all', _homeTabV72 === 'all');
    tilesEl.innerHTML = h;
  }
  renderHomeWinsBarV72();
  updateMusicBarV72();
}
function goHome() { if (typeof trainV28 !== 'undefined' && trainV28) trainV28.on = false; if (typeof matchCfg !== 'undefined' && matchCfg) matchCfg.training = false; if (typeof clearTrainPropsV57 === 'function') clearTrainPropsV57(); ruleModalState = null; restartStateV17 = null; setTheme(''); if ($('sbComp')) $('sbComp').classList.add('hide'); if (state !== 'menu') enterMenuScene(); renderHome(); show('home'); }
// Public bridge used by the separate v44 navigation helper; game state remains private.
window.CowballV44 = window.CowballV44 || {};
window.CowballV44.goHome = goHome;
window.CowballV44.openScreen = show;
window.CowballV44.getScreen = () => screen;
window.CowballV44.getState = () => state;

// ---------- Турниры и выбор команд ----------
function renderTours() {
  $('tourCards').innerHTML = Object.keys(COMPS).map(k => `<button class="cc" data-a="${k === 'custom' ? 'openCustomTour' : 'tour'}" data-v="${k}"><span class="ic">${COMPS[k].icon}</span><b>${COMPS[k].name}</b><small>${COMPS[k].desc}</small></button>`).join('');
}
const pips = n => '<span class="pips">' + [1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('') + '</span>';
function teamsForFlow(f) {
  if (!f.comp) return TEAMS;
  if (f.comp === 'world') return TEAMS.filter(t => t.nation);
  if (f.comp && f.comp.startsWith('league_')) return TEAMS.filter(t => t.league === f.comp.slice(7));
  return TEAMS.filter(t => !t.nation && !t.league);
}
function teamsEligibleForFlow(f) {
  return teamsForFlow(f).filter(t => f.comp || teamCategory === 'all' || (teamCategory === 'nation' ? !!t.nation : teamCategory === 'club' ? !!t.league : !t.nation && !t.league));
}
function balancedOpponent(f, candidates) {
  const pool = (candidates || teamsEligibleForFlow(f)).filter(t => t.id !== f.my);
  if (!pool.length) return null;
  const mine = teamById(f.my), gaps = pool.map(t => ({ team: t, gap: Math.abs(teamPower(t) - teamPower(mine)) }));
  const bestGap = Math.min(...gaps.map(v => v.gap));
  const near = gaps.filter(v => v.gap <= bestGap + 0.16).map(v => v.team);
  return pick(near);
}
function openTeams(mode, compType) {
  const f = { mode, comp: compType || null, step: 0, cur: settings.myTeam, my: null };
  if (!f.comp) { const _curT = teamById(f.cur); teamCategory = (_curT && _curT.custom) ? 'fictional' : 'club'; f.leaguePick = null; }
  const pool = teamsForFlow(f); if (f.comp && !pool.some(t => t.id === f.cur)) f.cur = pool[0] ? pool[0].id : settings.myTeam;
  teamFlow = f; renderTeams(); show('teams');
}
function renderTeamsAtmoBarV77() {
  const bar = document.getElementById('teamsAtmoBar');
  if (!bar) return;
  const stLbl = STADIUM_LABELS_V77[settings.stadium] || 'Классика';
  const wLbl = WEATHER_LABELS_V70[settings.weather] || 'Авто';
  const tLbl = TOD_LABELS_V77[settings.tod] || 'Авто';
  const wIcon = settings.weather === 'rain' ? '🌧' : settings.weather === 'snow' ? '❄' : settings.weather === 'fog' ? '🌫' : settings.weather === 'dynamic' ? '🌦' : '☀';
  const tIcon = settings.tod === 'night' ? '🌙' : settings.tod === 'dusk' ? '🌇' : '🌤';
  bar.innerHTML = `<span class="atmo-label">Атмосфера матча</span>` +
    `<div class="atmo-pills">` +
    `<button type="button" class="atmo-pill" data-a="setTeamAtmo" data-k="stadium" aria-label="Сменить стадион">🏟 Стадион: <b>${stLbl}</b></button>` +
    `<button type="button" class="atmo-pill" data-a="setTeamAtmo" data-k="weather" aria-label="Сменить погоду">${wIcon} Погода: <b>${wLbl}</b></button>` +
    `<button type="button" class="atmo-pill" data-a="setTeamAtmo" data-k="tod" aria-label="Сменить время суток">${tIcon} Время: <b>${tLbl}</b></button>` +
    `</div>`;
}
function renderTeams() {
  renderTeamsAtmoBarV77();
  const f = teamFlow, two = f.mode === 'quick' || f.mode === 'versus' || f.mode === 'pens';
  const oldCats = $('teamGrid').previousElementSibling;
  if (oldCats && oldCats.classList.contains('team-cats')) oldCats.remove();
  if (!f.comp) { const cats = [{id:'fictional',label:'Выдуманные команды'},{id:'nation',label:'Сборные'},{id:'club',label:'Лиги'},{id:'all',label:'Все'}]; $('teamGrid').insertAdjacentHTML('beforebegin', `<div class="tabs team-cats">${cats.map(c => `<button data-a="teamcat" data-v="${c.id}" class="${teamCategory===c.id?'on':''}">${c.label}</button>`).join('')}</div>`); }
  $('teamsTitle').textContent = f.step === 0 ? (f.mode === 'versus' ? 'Игрок 1: выбери команду' : 'Выбери свою команду') : (f.mode === 'versus' ? 'Игрок 2: выбери команду' : 'Выбери соперника');
  let h = '';
  if (f.step === 1 && f.mode !== 'versus') h += `<button class="tc ${f.cur === 'rand' ? 'sel' : ''}" data-a="pickteam" data-v="rand" style="--tc:#8f9ab0"><span class="kit emo">🎲</span><span class="tnm"><b>Случайная</b><small>Сюрприз</small></span></button>`;
  const visibleTeams = teamsEligibleForFlow(f);
  if (f.step === 1 && f.mode !== 'versus') {
    h += `<button class="tc ${f.cur === 'balanced' ? 'sel' : ''}" data-a="pickteam" data-v="balanced" style="--tc:#22c55e"><span class="kit emo">⚖️</span><span class="tnm"><b>Равный матч</b><small>Соперник с близким рейтингом</small></span></button>`;
  }
  visibleTeams.forEach(t => {
    const dis = f.step === 1 && t.id === f.my, ov = Math.round(teamPower(t));
    const kitHtml = (t.custom && t.crestSvg) ? `<span class="kit custom-crest">${t.crestSvg}</span>` : `<span class="kit k${t.pat | 0}"><i></i></span>`;
    h += `<button class="tc ${f.cur === t.id ? 'sel' : ''} ${dis ? 'dis' : ''}" data-a="pickteam" data-v="${t.id}" style="--tc:${hex(t.c1)};--tc2:${hex(t.c2)}">${kitHtml}<span class="tnm"><b>${t.name}</b><small>${t.nation ? t.flag + ' ' : ''}${t.code} · ${'★'.repeat(ov)}${'☆'.repeat(5 - ov)}</small></span><span class="rt"><i style="width:${Math.min(100, ov * 20)}%"></i></span></button>`;
  });
  $('teamGrid').innerHTML = h;
  let t = f.cur && f.cur !== 'rand' && f.cur !== 'balanced' ? teamById(f.cur) : null;
  if (f.step === 1 && f.cur === 'balanced') {
    const candidates = visibleTeams.filter(team => team.id !== f.my);
    const remembered = candidates.find(team => team.id === f.balancedOpp);
    t = remembered || balancedOpponent(f, candidates);
    f.balancedOpp = t ? t.id : null;
  }
  const preview = $('matchupPreview');
  const showPreview = f.step === 1 && two;
  preview.classList.toggle('hide', !showPreview);
  if (showPreview) {
    if (t && f.my) {
      const mine = teamById(f.my), minePower = teamPower(mine), otherPower = teamPower(t);
      const delta = otherPower - minePower, balance = Math.abs(delta) < 0.4
        ? 'Силы близки — хороший равный матч'
        : delta > 0 ? `Соперник сильнее на ${delta.toFixed(1)} балла` : `Твоя команда сильнее на ${Math.abs(delta).toFixed(1)} балла`;
      const side = (team, label, power) => `<div class="mp-side" style="--mpc:${hex(team.c1)}"><span class="mp-label">${label}</span><b class="mp-name">${team.nation ? team.flag + ' ' : ''}${team.name}</b><div class="mp-track"><i style="width:${clamp(power / 5 * 100, 0, 100)}%"></i></div><span class="mp-rating">${power.toFixed(1)} / 5 · ${teamTierLabel(team)}</span></div>`;
      const opponentLabel = f.cur === 'balanced' ? 'Подобранный соперник' : f.mode === 'versus' ? 'Игрок 2' : 'Соперник';
      preview.innerHTML = `<div class="mp-grid">${side(mine, f.mode === 'versus' ? 'Игрок 1' : 'Твоя команда', minePower)}<span class="mp-vs">VS</span>${side(t, opponentLabel, otherPower)}</div><div class="mp-verdict">${balance}</div>`;
    } else {
      preview.innerHTML = `<div class="mp-empty">${f.cur === 'rand' ? '🎲 Случайный соперник — сравнение появится после выбора команды' : f.cur === 'balanced' ? 'В этой категории пока нет подходящего соперника' : 'Выбери команду, чтобы сравнить составы'}</div>`;
    }
  }
  const nextInfoKeyV58 = `${f.step}|${f.cur}|${t ? t.id : ''}`;
  const infoEl = $('teamInfo');
  infoEl.classList.remove('team-info-change');
  infoEl.innerHTML = t ? `<b>${t.nation ? t.flag + ' ' : ''}${t.name}</b> — <span class="stat">${teamTierLabel(t)} команда</span> · ${t.tag}<br><span class="stat">Скорость ${pips(t.spd)}</span><span class="stat">Сила ${pips(t.pow)}</span><span class="stat">Защита ${pips(t.def)}</span>`
    : (f.cur === 'rand' ? '<b>Случайная команда</b><br>Кто достанется — тот и соперник' : f.cur === 'balanced' ? '<b>Равный матч</b><br>Подберём соперника с близкой силой состава' : 'Выбери команду');
  if (typeof renderTeams._lastKeyV58 === 'string' && renderTeams._lastKeyV58 !== nextInfoKeyV58 && $('sc-teams') && !$('sc-teams').classList.contains('hide')) {
    void infoEl.offsetWidth; infoEl.classList.add('team-info-change');
  }
  renderTeams._lastKeyV58 = nextInfoKeyV58;
  const last = !(two && f.step === 0) && f.mode !== 'ward';
  const disGo = !f.cur || (f.cur === 'balanced' && !t);
  $('teamGo').textContent = last ? (f.mode === 'comp' ? 'В турнир' : f.mode === 'myteam' ? 'Готово' : 'В бой!') : 'Дальше';
  $('teamGo').classList.toggle('dis', disGo);
  $('teamGo').disabled = disGo;
}
function teamGo() {
  const f = teamFlow; if (!f.cur) return;
  if (f.step === 0) {
    f.my = f.cur; settings.myTeam = f.cur; save();
    if (f.mode === 'comp') { comp = newComp(f.comp, f.cur); settings.comp = comp; hubTab = 0; save(); enterHub(); return; }
    if (f.mode === 'myteam') { enterMenuScene(); show('ward'); renderWard(); return; }
    f.step = 1; f.cur = f.mode === 'versus' ? null : 'rand'; f.balancedOpp = null; f.leaguePick = null; renderTeams();
    const wc = document.querySelector('#sc-teams .wcol'); if (wc) wc.scrollTop = 0;
    return;
  }
  const eligible = teamsEligibleForFlow(f); const oppPool = eligible.filter(t => t.id !== f.my); const opp = f.cur === 'rand' ? pick(oppPool.length ? oppPool : teamsForFlow(f).filter(t => t.id !== f.my)) : f.cur === 'balanced' ? (oppPool.find(t => t.id === f.balancedOpp) || balancedOpponent(f, oppPool)) : teamById(f.cur), mine = teamById(f.my);
  if (!opp) return;
  if (f.mode === 'pens') startPensFlow(mine, opp);
  else launchMatch({ tA: mine, tB: opp, size: settings.size, versus: f.mode === 'versus', ko: false, comp: false });
}
function launchMatch(cfg) {
  pendingCfg = cfg;
  if (!settings.tutDone) { show('tut'); return; }
  setScreen(null); startMatch(cfg);
}
function startPensFlow(a, b) {
  setScreen(null); setTheme(''); if ($('sbComp')) $('sbComp').classList.add('hide');
  startPens({ tA: a, tB: b, onDone: r => {
    enterMenuScene(); if (r.win) { settings.wins++; save(); }
    $('endBody').innerHTML = `<div class="et">Серия пенальти</div><div class="es"><span class="b">${a.code}</span>${r.scoreA}<span>:</span>${r.scoreB}<span class="r">${b.code}</span></div><div class="er">${r.win ? 'Победа в серии!' : 'Поражение в серии'}</div>`;
    $('endBtns').innerHTML = '<button class="mi pri" data-a="pensagain">Ещё раз</button><button class="mi" data-a="tomenu">В меню</button>';
    endCtx = { pensTeams: [a, b] }; show('end');
  } });
}

// ---------- Турнирный хаб ----------
const tmLabel = id => { const t = teamById(id); return `<span style="color:${hex(t.c1)}">●</span> ${t.name}`; };
function tableHTML(grp, q) {
  const st = compStandings(comp, grp);
  let h = '<table class="tb"><tr><th>#</th><th>Команда</th><th>И</th><th>В</th><th>Н</th><th>П</th><th>Р</th><th>О</th></tr>';
  st.forEach((r, i) => { h += `<tr class="${r.id === comp.my ? 'me' : ''} ${i < q ? 'q' : ''}"><td>${i + 1}</td><td>${tmLabel(r.id)}</td><td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.gf - r.ga}</td><td>${r.pts}</td></tr>`; });
  return h + '</table>';
}
function matchRow(m) {
  const me = m.a === comp.my || m.b === comp.my;
  const sc = m.done ? `${m.ga} : ${m.gb}${(m.ga === m.gb && (m.pa || m.pb)) ? ` (${m.pa}:${m.pb} пен.)` : ''}` : 'vs';
  return `<div class="mrow ${me ? 'me' : ''}"><span class="a">${tmLabel(m.a)}</span><span class="sc">${sc}</span><span>${tmLabel(m.b)}</span></div>`;
}
function hubTabs() {
  const t = comp.type;
  if (t === 'league' || t.startsWith('league_') || (t === 'custom' && comp.format === 'league')) return ['Таблица', 'Матчи', 'Бомбардиры'];
  if (t === 'cup' || (t === 'custom' && comp.format === 'ko')) return ['Сетка', 'Матчи', 'Бомбардиры'];
  if (t === 'ucl') return ['Таблица', 'Плей-офф', 'Матчи', 'Бомбардиры'];
  return ['Группы', 'Плей-офф', 'Матчи', 'Бомбардиры'];
}
function computeCompAwardsV57(c) {
  if (!c) return null;
  const scorers = Object.entries(c.scorers || {}).map(([k, g]) => { const [code, player] = k.split(':'); return { code, player, g }; }).sort((a, b) => b.g - a.g);
  const grps = compGroups(c);
  const stAll = grps.flatMap(g => compStandings(c, g));
  const played = stAll.filter(r => r.p > 0);
  const bestDef = played.slice().sort((a, b) => (a.ga / a.p) - (b.ga / b.p) || b.pts - a.pts)[0] || null;
  const topAtk = played.slice().sort((a, b) => b.gf - a.gf)[0] || null;
  const hoof = scorers[0] ? { name: scorers[0].player, sub: `${scorers[0].code} · ${scorers[0].g} гол.` } : topAtk ? { name: teamById(topAtk.id).name, sub: `${topAtk.gf} забитых` } : null;
  const glove = bestDef ? { name: teamById(bestDef.id).name, sub: `${bestDef.ga} пропущ. / ${bestDef.p} игр` } : null;
  if (!hoof && !glove) return null;
  return `<div class="awardsRowV57">${hoof ? `<div class="awardCardV57"><i>🥇</i><div><small>Золотое копыто</small><b>${cbEsc(hoof.name)}</b><span>${cbEsc(hoof.sub)}</span></div></div>` : ''}${glove ? `<div class="awardCardV57"><i>🧤</i><div><small>Золотая перчатка</small><b>${cbEsc(glove.name)}</b><span>${cbEsc(glove.sub)}</span></div></div>` : ''}</div>`;
}
function renderHub() {
  const C = COMPS[comp.type] || COMPS.custom, r = comp.rounds[comp.cur], tabs = hubTabs();
  const titleName = comp.customName || C.name;
  $('hubTitle').textContent = C.icon + ' ' + titleName + (comp.done ? ' · завершён' : comp.out ? ' · ты выбыл' : ' · ' + r.name);
  $('hubTabs').innerHTML = tabs.map((n, i) => `<button class="${i === hubTab ? 'on' : ''}" data-a="hubtab" data-v="${i}">${n}</button>`).join('');
  const name = tabs[hubTab]; let h = '';
  if (comp.done) {
    const ch = teamById(comp.champion);
    h += `<div class="trophy cbTrophyCard cbTrophyHubCard" style="--trophy-col:${hex(ch.c1 || 0xffd23f)}"><div class="cbTrophyStage"><div class="cbTrophyAura"></div><div class="big cbTrophyCup">🏆</div><div class="cbTrophyPedestal"></div></div><div class="er">${comp.champion === comp.my ? 'Ты чемпион!' : 'Чемпион: ' + ch.name}</div></div>`;
  }
  const awHtml = computeCompAwardsV57(comp);
  if (awHtml && (comp.done || name === 'Бомбардиры')) h += awHtml;
  if (name === 'Таблица') h += tableHTML('L', comp.type === 'ucl' ? 4 : 1);
  else if (name === 'Группы') h += compGroups(comp).map(gn => `<div class="gname">Группа ${cbEsc(gn)}</div>` + tableHTML(gn, 2)).join('');
  else if (name === 'Плей-офф' || name === 'Сетка') {
    const ko = comp.rounds.filter(x => x.ko || x.legStage); h += ko.length ? ko.map(x => `<div class="gname">${x.name}</div>` + x.matches.map(matchRow).join('')).join('') : '<p class="help">Плей-офф начнётся после общего этапа.</p>';
  } else if (name === 'Бомбардиры') {
    const entries = Object.entries(comp.scorers || {}).map(([k, goals]) => {
      const [code, player] = k.split(':'); return { code, player, goals };
    }).sort((a, b) => b.goals - a.goals).slice(0, 12);
    h += entries.length
      ? `<table class="scorersV56"><thead><tr><th>#</th><th>Игрок</th><th>Команда</th><th>Голы</th></tr></thead><tbody>${entries.map((e, idx) => `<tr><td>${idx + 1}</td><td>${cbEsc(e.player)}</td><td>${cbEsc(e.code)}</td><td><b>${e.goals}</b></td></tr>`).join('')}</tbody></table>`
      : '<p class="help">Голы игроков появятся здесь после первого сыгранного матча.</p>';
  } else h += comp.rounds.map(x => `<div class="gname">${x.name}</div>` + x.matches.map(matchRow).join('')).join('');
  $('hubBody').innerHTML = h;
  const nm = compNextMatch(comp); let b = '';
  if (comp.done) b = '<button class="mi pri" data-a="hubexit">В меню</button>';
  else if (comp.out || !nm) b = '<button class="mi pri" data-a="simrest">Досчитать турнир</button><button class="mi" data-a="hubexit">В меню</button>';
  else b = `<button class="mi pri" data-a="playcomp">Играть: ${teamById(nm.a).code} — ${teamById(nm.b).code}</button><button class="mi" data-a="simround">Симулировать</button><button class="mi" data-a="hubexit">В меню</button>`;
  $('hubBtns').innerHTML = b;
}
const renderHubV33Base = renderHub;
renderHub = function(){ renderHubV33Base.apply(this, arguments); const host = $('hubBtns'); if(host && !host.querySelector('[data-a="hubbackV33"]')) host.insertAdjacentHTML('afterbegin','<button class="mi" data-a="hubbackV33">← Назад к турнирам</button>'); };
function enterHub() { enterMenuScene(); setTheme(COMPS[comp.type].theme); renderHub(); show('hub'); }
function playComp() {
  const m = compNextMatch(comp); if (!m) return; const mine = teamById(comp.my), opp = teamById(m.a === comp.my ? m.b : m.a);
  launchMatch({ tA: mine, tB: opp, size: settings.size, versus: false, ko: comp.rounds[comp.cur].ko, comp: true });
}
function finishComp(ures) {
  compPlay(comp, ures); settings.comp = comp;
  if (comp.done && comp.champion === comp.my) settings.trophies.push(comp.type);
  save(); hubTab = 0; enterHub();
}

// ---------- Конец матча ----------
function calcCowRatingV57(c, sc) {
  const winBonus = sc && ((c.team === 0 && sc[0] > sc[1]) || (c.team === 1 && sc[1] > sc[0])) ? 0.4 : 0;
  return clamp(6.0 + (c.mGoals || 0) * 1.15 + (c.mShots || 0) * 0.22 + (c.mPasses || 0) * 0.12 + (c.mSaves || 0) * 0.65 + (c.mSteals || 0) * 0.45 + winBonus, 6.0, 10.0);
}
function statRow(l, a, b) { return `<tr><td>${a}</td><td>${l}</td><td>${b}</td></tr>`; }
function onMatchEnd(res) {
  endCtx = res; const cfg = res.cfg, sc = res.score, st = res.stats, tie = sc[0] === sc[1];
  const curR = cfg.comp && comp && comp.rounds ? comp.rounds[comp.cur] : null;
  const curM = cfg.comp && comp ? compNextMatch(comp) : null;
  const legAgg = (curR && curR.leg2 && curM) ? legAggForUserV72(comp, curR, curM, sc[0], sc[1]) : null;
  const needPens = !!(cfg.comp && cfg.ko && (legAgg ? legAgg.my === legAgg.opp : tie));
  const _mods = window.CowballModules;
  if (cfg.utManaged) _mods?.ut?.onMatchFinished?.(res);
  if (cfg.comp || cfg.career || cfg.careerCup) _mods?.career?.onMatchFinished?.(res);
  _mods?.modes?.onMatchEnd?.(res);
  if (cfg.net) _mods?.net?.onEndMatch?.(sc, cfg);
  if (!cfg.versus && sc[0] > sc[1]) { settings.wins++; save(); }
  const tA = cfg.tA, tB = cfg.tB, p0 = st.poss[0] + st.poss[1] || 1, pa = Math.round(st.poss[0] / p0 * 100);
  const aggTxt = legAgg ? ` (сумма ${legAgg.my}:${legAgg.opp})` : '';
  const r = cfg.versus ? (tie ? 'Ничья' : (sc[0] > sc[1] ? 'Победил игрок 1' : 'Победил игрок 2')) : (needPens ? 'Ничья' + aggTxt + ' — пенальти!' : (tie ? 'Ничья' + aggTxt : (sc[0] > sc[1] ? 'Победа!' + aggTxt : 'Поражение' + aggTxt)));
  const mvpCow = cows && cows.length ? cows.filter(c => !c.dismissed).map(c => ({ c, rat: calcCowRatingV57(c, sc) })).sort((a, b) => b.rat - a.rat)[0] : null;
  const mvpHtml = mvpCow ? `<div class="mvpCardV57"><div class="mvpL"><div class="mvpTag">★ Игрок матча (MVP)</div><div class="mvpName">#${mvpCow.c.num || 10} ${cbEsc(mvpCow.c.pname || 'Игрок')} · ${cbEsc((mvpCow.c.team === 0 ? tA : tB).code)}</div><div class="mvpMeta">Голы: ${mvpCow.c.mGoals || 0} · Удары: ${mvpCow.c.mShots || 0} · Пасы: ${mvpCow.c.mPasses || 0}${mvpCow.c.role === 'gk' ? ` · Сейвы: ${mvpCow.c.mSaves || 0}` : ` · Отборы: ${mvpCow.c.mSteals || 0}`}</div></div><div class="mvpScore">${mvpCow.rat.toFixed(1)}</div></div>` : '';
  const hlHtml = (matchHighlightsV56 && matchHighlightsV56.length)
    ? `<h3>Лучшие моменты матча</h3><div class="hlListV56">${matchHighlightsV56.map((h, i) => `<div class="hlCardV56"><div><b>${cbEsc(h.title)}</b><small>${cbEsc(h.sub)}</small></div><button class="mi" data-a="playHighlightV56" data-v="${i}">▶ Повтор</button></div>`).join('')}</div>`
    : '';
  $('endBody').innerHTML = `<div class="et">Финальный свисток${cfg.comp ? ' · ' + comp.rounds[comp.cur].name : ''}</div>
    <div class="es"><span class="b">${tA.code}</span>${sc[0]}<span>:</span>${sc[1]}<span class="r">${tB.code}</span></div><div class="er">${r}</div>${mvpHtml}
     <table class="stats">${statRow('Удары', st.shots[0], st.shots[1])}${statRow('В створ', st.on[0], st.on[1])}${statRow('xG (ожид. голы)', (st.xg ? st.xg[0] : 0).toFixed(2), (st.xg ? st.xg[1] : 0).toFixed(2))}${statRow('Сейвы', st.saves[0], st.saves[1])}${statRow('Передачи', st.pass[0], st.pass[1])}${statRow('Серия пасов (макс)', st.bestStreak ? st.bestStreak[0] : 0, st.bestStreak ? st.bestStreak[1] : 0)}${statRow('Отборы', st.steals ? st.steals[0] : 0, st.steals ? st.steals[1] : 0)}${statRow('Навесы', st.cross[0], st.cross[1])}${statRow('Владение', pa + '%', (100 - pa) + '%')}${statRow('Бонусы', st.pick[0], st.pick[1])}</table>${hlHtml}`;
  const shareBtn = '<button class="mi" data-a="replayShareGoal">📤 Код повтора</button>';
  $('endBtns').innerHTML = (cfg.comp ? `<button class="mi pri" data-a="endnext">${needPens ? 'Серия пенальти' : 'Дальше'}</button>`
    : cfg.utManaged ? '<button class="mi pri" data-a="utReplay">Реванш клуба</button><button class="mi" data-a="utReturn">В Ultimate Team</button>'
    : '<button class="mi pri" data-a="restart">Реванш</button><button class="mi" data-a="tomenu">В меню</button>') + shareBtn;
  say(cfg.versus ? 'draw' : tie ? 'draw' : sc[0] > sc[1] ? 'win' : 'lose', true); setScreen('end'); applyUIState();
  if (!cfg.versus && sc[0] > sc[1] && window.CowballEngine && typeof window.CowballEngine.fireConfetti === 'function') {
    window.CowballEngine.fireConfetti('trophy', hex(tA.c1));
  }
}

// ---------- Настройки ----------
const onoff = [[true, 'Вкл'], [false, 'Выкл']];
const SET_TABS = [
  { id: 'game', name: 'Игровой процесс', items: [
    { k: 'time', label: 'Длительность матча', type: 'slider', min: 60, max: 600, step: 30, fmt: v => `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}` },
    { k: 'diff', label: 'Сложность', opts: [[0, 'Лёгкая'], [1, 'Обычная'], [2, 'Сложная']] },
    { k: 'size', label: 'Состав', opts: [[3, '3×3'], [5, '5×5'], [11, '11×11']] },
    { k: 'power', label: 'Бонусы на поле', opts: onoff }, { k: 'autoSwitch', label: 'Авто-смена игрока', opts: onoff },
    { k: 'assist', label: 'Помощь в прицеле', opts: onoff }, { k: 'comment', label: 'Комментатор', opts: onoff }, { k: 'replay', label: 'Повтор гола', opts: onoff },
    { k: 'stadium', label: 'Стадион', opts: [['classic', 'Классика'], ['arena', 'Большая арена'], ['dome', 'Крытый'], ['coastal', 'Морской'], ['neon', 'Неон'], ['royal', 'Королевский'], ['desert', 'Пустынный'], ['winter', 'Зимний']] },
    { k: 'stadiumSeatPal', label: 'Цвет кресел', opts: [['classic', 'По арене'], ['blue', 'Синие'], ['gold', 'Золотые'], ['crimson', 'Бордовые'], ['emerald', 'Изумрудные'], ['neon', 'Неон']] },
    { k: 'stadiumNetColor', label: 'Цвет сетки ворот', opts: [['white', 'Белая'], ['gold', 'Золотая'], ['neon', 'Лайм'], ['cyan', 'Бирюза'], ['red', 'Алая']] },
    { k: 'stadiumPyro', label: 'Пиротехника гола', opts: [['classic', 'Конфетти'], ['fireworks', 'Салют'], ['smoke', 'Цветной дым'], ['neon', 'Неон-искры']] },
    { k: 'tod', label: 'Время суток', opts: [['auto', 'Авто'], ['day', 'День'], ['dusk', 'Вечер'], ['night', 'Ночь']] },
    { k: 'weather', label: 'Погода', opts: [['auto', 'Авто'], ['dynamic', 'Динамическая'], ['clear', 'Ясно'], ['rain', 'Дождь'], ['snow', 'Снег'], ['fog', 'Туман']] },
    { k: 'mutNoOut', label: 'Без аутов (рикошет)', opts: onoff },
    { k: 'mutGoldenGoal', label: 'Золотой гол', opts: onoff },
    { k: 'mutLowGrav', label: 'Лунная гравитация', opts: onoff },
    { k: 'mutBigBall', label: 'Гигантский мяч', opts: onoff },
    { k: 'mutTurbo', label: 'Турбо-режим', opts: onoff },
    { k: 'mutSuperCurve', label: 'Супер-подкрутка', opts: onoff },
    { k: 'mutMagnet', label: 'Магнит мяча', opts: onoff }] },
  { id: 'ctl', name: 'Управление', items: [
    { k: 'inputModeV33', label: 'Устройство управления', opts: [['auto','Авто'],['pc','ПК / клавиатура'],['touch','Телефон / планшет'],['gamepad','Геймпад']] },
    { k: 'keyboardLayoutV33', label: 'Схема клавиатуры', opts: [['wasd','WASD + пробел'],['arrows','Стрелки + Enter']] },
    { k: 'hand', label: 'Стик', opts: [['right', 'Справа'], ['left', 'Слева']] },
    { k: 'joyMode', label: 'Режим джойстика', opts: [['float', 'Плавающий'], ['fixed', 'Фиксированный']] },
    { k: 'sensitivity', label: 'Чувствительность стика', type: 'slider', min: 50, max: 150, fmt: v => v + '%' }, { k: 'deadZone', label: 'Мёртвая зона', type: 'slider', min: 0, max: 40, fmt: v => v + '%' },
    { k: 'btn', label: 'Размер всех кнопок', type: 'slider', min: 65, max: 145, fmt: v => v + '%' },
    { k: 'btnSize_bKick', label: 'Размер: Удар', type: 'slider', min: 65, max: 145, fmt: v => v + '%' },
    { k: 'btnSize_bPass', label: 'Размер: Пас', type: 'slider', min: 65, max: 145, fmt: v => v + '%' },
    { k: 'btnSize_bSprint', label: 'Размер: Рывок', type: 'slider', min: 65, max: 145, fmt: v => v + '%' },
    { k: 'btnSize_bSwitch', label: 'Размер: Смена', type: 'slider', min: 65, max: 145, fmt: v => v + '%' },
    { k: 'btnSize_bCross', label: 'Размер: Навес', type: 'slider', min: 65, max: 145, fmt: v => v + '%' },
    { k: 'btnSize_bGkRush', label: 'Размер: Выход вратаря', type: 'slider', min: 65, max: 145, fmt: v => v + '%' },
    { k: 'opac', label: 'Прозрачность кнопок', type: 'slider', min: 30, max: 100, fmt: v => v + '%' },
    { k: 'vib', label: 'Вибрация', opts: onoff }, { k: 'touchUI', label: 'Экранные кнопки', opts: [['auto', 'Авто'], ['on', 'Вкл'], ['off', 'Выкл']] }] },
  { id: 'camera', name: 'Камера', items: [
    { k: 'cam', label: 'Ракурс', opts: [[0, 'ТВ'], [1, 'Динамика'], [2, 'Тактика'], [3, 'За игроком'], [4, 'Трибуна']] },
    { k: 'cameraFov', label: 'Угол обзора', type: 'slider', min: 40, max: 75, fmt: v => v + '°' },
    { k: 'cameraHeight', label: 'Высота камеры', type: 'slider', min: 70, max: 150, fmt: v => v + '%' },
    { k: 'cameraDistance', label: 'Дистанция камеры', type: 'slider', min: 70, max: 150, fmt: v => v + '%' },
    { k: 'cameraSmooth', label: 'Плавность камеры', type: 'slider', min: 50, max: 150, fmt: v => v + '%' },
    { k: 'cameraShake', label: 'Тряска камеры', opts: onoff },
    { k: 'uiAnim', label: 'Анимации интерфейса', opts: [['full','Полные'],['reduced','Уменьшенные'],['off','Выключены']] }] },
  { id: 'snd', name: 'Звук', items: [
    { k: 'vMaster', label: 'Общая громкость', type: 'slider', min: 0, max: 100, fmt: v => v + '%' }, { k: 'vMusic', label: 'Музыка', type: 'slider', min: 0, max: 100, fmt: v => v + '%' },
    { k: 'vSfx', label: 'Эффекты', type: 'slider', min: 0, max: 100, fmt: v => v + '%' }, { k: 'vCrowd', label: 'Трибуны', type: 'slider', min: 0, max: 100, fmt: v => v + '%' }] },
  { id: 'music', name: 'Музыка', items: [
    { k: 'musicEnabled', label: 'Музыка включена', opts: onoff },
    { k: 'musicMenu', label: 'Трек главного меню', opts: MUSIC_OPTIONS.menu },
    { k: 'musicTour', label: 'Трек турнира', opts: MUSIC_OPTIONS.tour },
    { k: 'musicMatch', label: 'Тема выхода команд', opts: MUSIC_OPTIONS.match }
  ] },
  { id: 'gfx', name: 'Графика', items: [
    { k: 'gfx', label: 'Пресет графики', opts: [['min', 'Минимум'], ['low', 'Низкое'], ['med', 'Среднее'], ['high', 'Высокое'], ['ultra', 'Ультра'], ['auto', 'Авто'], ['custom', 'Свои']] },
    { k: 'res', label: 'Чёткость рендера (от 100%)', type: 'slider', min: 100, max: 150, fmt: v => v + '%' },
    { k: 'shadowQ', label: 'Тени', opts: [['off','Выкл'],['low','Низкие'],['medium','Средние'],['high','Высокие'],['auto','Авто']] },
    { k: 'shadowRate', label: 'Частота обновления теней', opts: [[0,'Авто'],[1,'Каждый кадр'],[2,'Каждые 2 кадра'],[4,'Каждые 4 кадра']] },
    { k: 'stadiumDetail', label: 'Детализация стадиона', opts: [['auto','Авто'],['low','Низкая'],['medium','Средняя'],['high','Высокая']] },
    { k: 'crowd', label: 'Плотность толпы', opts: [[-1, 'Авто'], [0, 'Нет'], [1, 'Мало'], [2, 'Средне'], [3, 'Много']] },
    { k: 'crowdAnimate', label: 'Анимация толпы', opts: onoff },
    { k: 'grassDetail', label: 'Детализация травы', opts: onoff }, { k: 'reflections', label: 'Блеск мокрого поля', opts: onoff },
    { k: 'parts', label: 'Количество частиц', opts: [[-1, 'Авто'], [0, 'Выкл'], [1, 'Мало'], [2, 'Много']] },
    { k: 'brightness', label: 'Яркость', type: 'slider', min: 50, max: 150, fmt: v => v + '%' },
    { k: 'contrast', label: 'Контраст', type: 'slider', min: 50, max: 150, fmt: v => v + '%' },
    { k: 'saturation', label: 'Насыщенность', type: 'slider', min: 0, max: 150, fmt: v => v + '%' },
    { k: 'vignette', label: 'Виньетка', opts: onoff }, { k: 'glow', label: 'Вспышка гола', opts: onoff },
    { k: 'ballTrail', label: 'След мяча', opts: onoff }, { k: 'showFps', label: 'FPS и время кадра', opts: onoff }] },
  { id: 'shaders', name: 'Шейдеры', items: [
    { k: 'shaderFXV36', label: 'Постобработка включена', opts: onoff },
    { k: 'shaderFXAA', label: 'Сглаживание краёв (FXAA)', opts: onoff },
    { k: 'shaderPreset', label: 'Визуальный стиль', opts: [['cinematic','Кино'],['sport','Спорт'],['neon','Неон'],['natural','Натуральный'],['custom','Ручной']] },
    { k: 'shaderQuality', label: 'Качество шейдеров', opts: [['balanced','Лёгкие'],['high','Высокие'],['ultra','Ультра'],['auto','Авто']] },
    { k: 'shaderBloom', label: 'Сила свечения (Bloom)', type: 'slider', min: 0, max: 150, fmt: v => v + '%' },
    { k: 'shaderChromatic', label: 'Цветные края объектива', type: 'slider', min: 0, max: 100, fmt: v => v + '%' },
    { k: 'shaderGrain', label: 'Киношное зерно', type: 'slider', min: 0, max: 50, fmt: v => v + '%' },
    { k: 'shaderSharpen', label: 'Резкость изображения', type: 'slider', min: 0, max: 100, fmt: v => v + '%' },
    { k: 'shaderVignette', label: 'Затемнение по краям', type: 'slider', min: 0, max: 70, fmt: v => v + '%' },
    { k: 'shaderExposure', label: 'Экспозиция', type: 'slider', min: 50, max: 150, fmt: v => v + '%' },
    { k: 'shaderSaturation', label: 'Насыщенность цветов', type: 'slider', min: 0, max: 150, fmt: v => v + '%' }
  ] },
  { id: 'performance', name: 'Производительность', items: [
    { k: 'fpsCap', label: 'Лимит кадров', opts: [[30,'30 FPS'],[45,'45 FPS'],[60,'60 FPS'],[90,'90 FPS'],[120,'120 FPS'],[0,'Без лимита']] },
    { k: 'dynamicRes', label: 'Умный LOD и баланс FPS', opts: onoff }, { k: 'powerSave', label: 'Экономия батареи', opts: onoff },
    { k: 'viewDist', label: 'Дальность видимости', type: 'slider', min: 70, max: 160, fmt: v => v + '%' },
    { k: 'weatherIntensity', label: 'Интенсивность погоды', type: 'slider', min: 0, max: 150, fmt: v => v + '%' }] },
  { id: 'cross', name: 'Навесы', items: [
    { k: 'crossEnabled', label: 'Навесы включены', opts: onoff },
    { k: 'crossAutoTarget', label: 'Автовыбор партнёра', opts: onoff },
    { k: 'crossLead', label: 'Пас на ход', opts: onoff },
    { k: 'crossHigh', label: 'Высокая дуга', opts: onoff },
    { k: 'crossLow', label: 'Низкий прострел', opts: onoff },
    { k: 'crossCurve', label: 'Подкрутка мяча', opts: onoff },
    { k: 'crossAvoidBlocks', label: 'Учитывать защитников', opts: onoff },
    { k: 'crossRun', label: 'Забегание в штрафную', opts: onoff },
    { k: 'crossPower', label: 'Сила по расстоянию', opts: onoff },
    { k: 'crossHint', label: 'Подсветка кнопки навеса', opts: onoff }
  ] }
];
let setTab = 0;
function renderSettings() {
  $('setTabs').innerHTML = SET_TABS.map((t, i) => `<button class="${i === setTab ? 'on' : ''}" data-a="settab" data-v="${i}">${t.name}</button>`).join('');
  const tab = SET_TABS[setTab];
  let h = tab.items.map(it => it.type === 'slider'
    ? `<div class="opt"><span>${it.label}</span><div class="sl" data-k="${it.k}" data-min="${it.min}" data-max="${it.max}"><i></i><b></b><em></em></div></div>`
    : `<div class="opt"><span>${it.label}</span><div class="sg">${it.opts.map((o, i) => `<button data-a="setopt" data-k="${it.k}" data-i="${i}" class="${String(settings[it.k]) === String(o[0]) ? 'on' : ''}">${o[1]}</button>`).join('')}</div></div>`).join('');
  if (tab.id === 'performance') h += '<div class="kbhelp" id="perfDiag">HUD показывает FPS и время кадра.</div><div class="setResetRow"><button class="mi pri" data-a="openLabV45">📊 Лаборатория FPS и диагностики</button></div>';
  h += '<div class="setResetRow"><button class="mi" data-a="resetsettab">Сбросить вкладку</button><button class="mi" data-a="resetsettings">Сбросить настройки</button></div>';
  if (tab.id === 'ctl') h += '<div class="cbCtrlActionsV80"><button class="mi pri" data-a="controlsLayoutV46">📍 Переместить / поменять кнопки</button><button class="mi" data-a="controlsLayoutSwapV80">⇄ Поменять Удар и Пас</button><button class="mi" data-a="controlsLayoutMirrorV80">🪞 Отзеркалить кнопки</button><button class="mi" data-a="gamepadConfigV33">Геймпад</button></div><div class="kbhelp">WASD / Стрелки — движение · Пробел — удар (→E ложный замах) / подкат · Z/Ctrl — кручёный · E — пас (Q+E стенка) · F — вразрез (Shift+F заброс) · R — навес · X/Alt — корпус · Shift — рывок (×2 финт) · Q/Tab/Клик — смена · G/H — ловушка/прессинг · P/Esc — пауза</div><div class="kbhelp" id="padStatusV33" aria-live="polite"></div>';
  $('setBody').scrollTop = 0; $('setBody').innerHTML = h; bindSliders($('setBody'), tab);
}
function bindSliders(root, tab) {
  root.querySelectorAll('.sl').forEach(el => {
    const k = el.dataset.k, mn = +el.dataset.min, mx = +el.dataset.max, it = tab.items.find(x => x.k === k), down = { on: false };
    const isBtnSelf = k.startsWith('btnSize_');
    const btnId = isBtnSelf ? k.slice(8) : '';
    const getVal = () => isBtnSelf ? (sanitizeBtnSizesV80(), Number(settings.btnSizesV80[btnId]) || 100) : settings[k];
    const setVal = v => { if (isBtnSelf) { sanitizeBtnSizesV80(); settings.btnSizesV80[btnId] = v; } else { settings[k] = v; } };
    const paint = () => { const val = getVal(); const p = clamp((val - mn) / (mx - mn), 0, 1); el.querySelector('i').style.width = (p * 100) + '%'; el.querySelector('b').style.left = (p * 100) + '%'; el.querySelector('em').textContent = it.fmt(val); };
    const setFrom = e => {
      const r = el.getBoundingClientRect();
      let nextV = Math.round(mn + clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1) * (mx - mn));
      if (k === 'time') nextV = clamp(Math.round(nextV / (it.step || 1)) * (it.step || 1), mn, mx);
      setVal(nextV);
      if (/^shader(Bloom|Chromatic|Grain|Sharpen|Vignette|Exposure|Saturation)$/.test(k)) {
        settings.shaderPreset = 'custom';
        root.querySelectorAll('[data-k="shaderPreset"]').forEach(btn => btn.classList.toggle('on', btn.dataset.i === String((SET_TABS.find(t=>t.id==='shaders').items.find(x=>x.k==='shaderPreset').opts.findIndex(o=>o[0]==='custom')))));
      }
      paint(); onSettingChanged(isBtnSelf ? 'btnSizesV80' : k); save();
    };
    el.addEventListener('pointerdown', e => { down.on = true; try { el.setPointerCapture(e.pointerId); } catch (_) { window.__cbLog && window.__cbLog(_); } Audio_.init(); setFrom(e); });
    el.addEventListener('pointermove', e => { if (down.on) setFrom(e); });
    const up = () => { down.on = false; if (/^v/.test(k)) SFX.kick(0.5, 0); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    paint();
  });
}
function applyVisualFilters() {
  const gpuPostActive = isPostFXEnabledV80() && !!(renderer && renderer.__cowballPostFXV36);
  if (renderer) {
    renderer.toneMapping = gpuPostActive ? THREE.LinearToneMapping : THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = gpuPostActive ? 1.02 : 1.06;
  }
  const v = $('vig');
  if (gpuPostActive) {
    if (renderer && renderer.domElement && renderer.domElement.style.filter) renderer.domElement.style.filter = '';
    if (v) v.style.display = 'none';
    const u = renderer.__cowballPostFXV36.material.uniforms;
    if (u.uUserBright) u.uUserBright.value = Math.max(0.5, Number(settings.brightness) || 100) / 100;
    if (u.uUserContrast) u.uUserContrast.value = Math.max(0.5, Number(settings.contrast) || 100) / 100;
    if (u.uUserSat) u.uUserSat.value = Math.max(0, Number(settings.saturation) || 100) / 100;
    if (u.uVignetteOn) u.uVignetteOn.value = settings.vignette ? 1.0 : 0.0;
  } else {
    if (renderer && renderer.domElement) renderer.domElement.style.filter = `brightness(${settings.brightness / 100}) contrast(${settings.contrast / 100}) saturate(${settings.saturation / 100})`;
    if (v) v.style.display = settings.vignette ? '' : 'none';
  }
  document.documentElement.dataset.anim = settings.uiAnim || 'full';
  ballGlow.visible = !!settings.glow && ball.fire > 0;
  trailPts.visible = !!settings.ballTrail && trailCountV63 > 1;
}
function onSettingChanged(k) {
  if (k === 'gfx' || k === 'res' || k === 'powerSave') { applyRes(); }
  if (k === 'stadium' || k === 'stadiumSeatPal' || k === 'stadiumNetColor') applyStadiumStyle();
  if (['gfx','shadowQ','grassDetail','powerSave'].includes(k)) applyGfxQuality();
  if (['gfx','crowd','stadium','stadiumDetail','powerSave','crowdAnimate'].includes(k)) { buildStands(); refreshSpectatorTeams(sideTeam[0], sideTeam[1]); }
  if (['gfx','parts','weatherIntensity','reflections','viewDist'].includes(k)) applyEnv(curEnv.tod, curEnv.weather);
  if (k === 'tod' || k === 'weather') { applyEnv(settings.tod, settings.weather); renderPauseWeatherBtnV70(); }
  if (['brightness','contrast','saturation','vignette','glow','ballTrail','uiAnim'].includes(k)) applyVisualFilters();
  if (k === 'shaderFXV36' || k === 'shaderFXAA' || k === 'shaderPreset' || k === 'shaderQuality' || /^shader(Bloom|Chromatic|Grain|Sharpen|Vignette|Exposure|Saturation)$/.test(k)) {
    if (renderer && renderer.__cowballPostFXV36) {
      renderer.__cowballPostFXV36.material.uniforms.uBloomStrength.value = Math.max(0, Number(settings.shaderBloom) || 0) * 0.0044;
      if (renderer.__cowballPostFXV36.material.uniforms.uFxaa) renderer.__cowballPostFXV36.material.uniforms.uFxaa.value = settings.shaderFXAA ? 1.0 : 0.0;
    }
    applyVisualFilters();
  }
  if (k === 'cameraFov') { camera.fov = settings.cameraFov; camera.updateProjectionMatrix(); }
  if (k === 'cameraHeight' || k === 'cameraDistance' || k === 'cameraSmooth') { /* применяются плавно в цикле камеры */ }
  if (k === 'cameraShake' && !settings.cameraShake) shake = 0;
  if (k === 'vMaster' || k === 'vMusic' || k === 'vSfx' || k === 'vCrowd') Audio_.applyVolumes();
  if (k === 'musicEnabled' || k === 'musicMenu' || k === 'musicTour' || k === 'musicMatch') {
    Audio_.applyVolumes();
    const mode = state === 'menu' ? (screen === 'hub' || screen === 'tours' || screen === 'teams' ? 'tour' : 'menu') : (state === 'ready' && introFull ? 'match' : null);
    if (mode) Audio_.music.play(mode); else Audio_.music.stop();
  }
  if (k === 'crossEnabled') $('bCross').disabled = !settings.crossEnabled;
  if (k === 'hand' || k === 'joyMode' || k === 'btn' || k === 'opac' || k === 'controlsLayoutV46' || k === 'btnSizesV80') applyControlsLayout();
  if (k === 'touchUI' || k === 'showFps') applyUIState();
  if (k === 'crowdAnimate' || k === 'powerSave') applyVisualFilters();
}

// ---------- Гардероб, автор ----------
function renderWard() {
  const row = (label, key, arr) => `<div class="opt"><span>${label}</span><div class="sg">${arr.map((n, i) => `<button data-a="wardopt" data-k="${key}" data-i="${i}" class="${settings[key] === i ? 'on' : ''}">${n}</button>`).join('')}</div></div>`;
  const rowStr = (label, key, opts) => `<div class="opt"><span>${label}</span><div class="sg">${opts.map(([v, n]) => `<button data-a="wardset" data-k="${key}" data-v="${v}" class="${settings[key] === v ? 'on' : ''}">${n}</button>`).join('')}</div></div>`;
  ACT.wardset = ACT.wardset || function (d) { settings[d.k] = d.v; save(); onSettingChanged(d.k); renderWard(); };
  $('wardBody').innerHTML = `<div class="opt"><span>Команда</span><div class="sg"><button class="on">${teamById(settings.myTeam).name}</button><button data-a="wardteam">Сменить</button></div></div>` +
    row('Шапка', 'hat', HATS) + row('Мяч', 'ballStyle', BALLS.map(b => b.n)) +
    rowStr('Кресла арены', 'stadiumSeatPal', [['classic', 'По арене'], ['blue', 'Синие'], ['gold', 'Золотые'], ['crimson', 'Бордовые'], ['emerald', 'Изумрудные'], ['neon', 'Неон']]) +
    rowStr('Сетка ворот', 'stadiumNetColor', [['white', 'Белая'], ['gold', 'Золотая'], ['neon', 'Лайм'], ['cyan', 'Бирюза'], ['red', 'Алая']]) +
    rowStr('Пиротехника гола', 'stadiumPyro', [['classic', 'Конфетти'], ['fireworks', 'Салют'], ['smoke', 'Дым'], ['neon', 'Неон']]);
}
function renderAuthor() {
  $('verTxt').textContent = APP_VERSION; $('authName').textContent = AUTHOR.name; $('authHandle').textContent = AUTHOR.handle;
  $('authLinks').innerHTML = AUTHOR.links.length ? AUTHOR.links.map(l => `<p class="help"><b>${l.label}:</b> ${l.url}</p>`).join('') : '<p class="help" style="color:var(--mut)">Ссылки на соцсети скоро появятся.</p>';
}

// ---------- Роутер действий ----------
const ACT = {
  home() { goHome(); },
  clubHub() {
    cbOpenModal('clubHub', 'Клуб и профиль', `
      <div class="cbFeatureStat">Трофеи, кастомизация команды, достижения и статистика клуба.</div>
      <div class="cbFeatureGrid">
        <button class="mi pri" data-a="trophies">🏆 Трофеи</button>
        <button class="mi" data-a="wardrobe">👕 Гардероб</button>
        <button class="mi" data-a="v21Profile">🐮 Внешность</button>
        <button class="mi" data-a="v21Achievements">🏅 Достижения</button>
        <button class="mi" data-a="v21Records">📊 Рекорды</button>
        <button class="mi" data-a="v21Photo">📸 Фоторежим</button>
        <button class="mi" data-a="v21Tutorial">📖 Обучение</button>
        <button class="mi" data-a="help">❓ Помощь</button>
        <button class="mi" data-a="author">✨ Об авторе</button>
      </div>
      <button class="mi" data-a="featureClose">Закрыть</button>
    `);
  },
  controlsLayoutV46() { openTouchControlEditorV46(); },
  controlsLayoutCloseV46() { if(settings.controlsLayoutV46&&!Object.keys(settings.controlsLayoutV46).length)settings.controlsLayoutV46=null; save(); closeTouchControlEditorV46(); },
  controlsLayoutSwapV80() {
    const base = (settings.controlsLayoutV46 && typeof settings.controlsLayoutV46 === 'object' && Object.keys(settings.controlsLayoutV46).length)
      ? Object.assign(buildDefaultTouchLayoutV80(), settings.controlsLayoutV46)
      : buildDefaultTouchLayoutV80();
    const tmp = base.bKick;
    base.bKick = base.bPass;
    base.bPass = tmp;
    settings.controlsLayoutV46 = base;
    applyControlsLayout();
    syncControlsEditorV80();
    save();
    showToastV72('Удар и Пас поменяны местами');
  },
  controlsLayoutMirrorV80() {
    const base = (settings.controlsLayoutV46 && typeof settings.controlsLayoutV46 === 'object' && Object.keys(settings.controlsLayoutV46).length)
      ? Object.assign(buildDefaultTouchLayoutV80(), settings.controlsLayoutV46)
      : buildDefaultTouchLayoutV80();
    TOUCH_CONTROL_IDS_V46.forEach(id => {
      const p = base[id];
      if (p) base[id] = { x: Number(clamp(100 - Number(p.x), 6, 94).toFixed(2)), y: Number(clamp(Number(p.y), 14, 90).toFixed(2)) };
    });
    settings.controlsLayoutV46 = base;
    applyControlsLayout();
    syncControlsEditorV80();
    save();
    showToastV72('Кнопки отзеркалены');
  },
  controlsLayoutResetV46() {
    settings.controlsLayoutV46 = null;
    settings.btnSizesV80 = Object.assign({}, DEF.btnSizesV80);
    settings.btn = DEF.btn;
    save();
    applyControlsLayout();
    if (controlsEditorV46) {
      settings.controlsLayoutV46 = buildDefaultTouchLayoutV80();
      applyControlsLayout();
      syncControlsEditorV80();
    } else if (screen === 'settings') {
      renderSettings();
    }
    showToastV72('Расположение и размеры сброшены');
  },
  quick() { openTeams('quick'); }, versus() { openTeams('versus'); }, pens() { openTeams('pens'); },
  tours() { renderTours(); show('tours'); }, tour(d) { openTeams('comp', d.v); },
  continue() { comp = settings.comp; hubTab = 0; if (comp) enterHub(); },
  wardrobe() { cbCloseModal(); renderWard(); show('ward'); }, wardteam() { openTeams('myteam'); },
  wardopt(d) { settings[d.k] = +d.i; save(); setBallStyle(settings.ballStyle); enterMenuScene(); renderWard(); },
  settings() { setReturn = 'home'; setTab = 0; renderSettings(); show('settings'); },
  settab(d) { setTab = +d.v; renderSettings(); },
  async resetsettab() { const t=SET_TABS[setTab]; if(!t||!(await cbConfirm('Сбросить настройки вкладки «'+t.name+'»?'))) return; const keys=[...new Set(t.items.map(it=>it.k))]; keys.forEach(k=>{ if(Object.prototype.hasOwnProperty.call(DEF,k)) settings[k]= k==='btnSizesV80' ? Object.assign({},DEF.btnSizesV80) : DEF[k]; }); if(t.id==='ctl'){settings.controlsLayoutV46=null;settings.btnSizesV80=Object.assign({},DEF.btnSizesV80);} save(); keys.forEach(onSettingChanged); applyControlsLayout(); applyVisualFilters(); renderSettings(); },
  async resetsettings() { if(!(await cbConfirm('Сбросить все настройки игры? Прогресс, турниры и клуб Ultimate Team останутся.'))) return; const keep=['myTeam','wins','played','goals','tutDone','trophies','comp','utData']; Object.keys(DEF).forEach(k=>{ if(!keep.includes(k)) settings[k]= k==='btnSizesV80' ? Object.assign({},DEF.btnSizesV80) : DEF[k]; }); save(); applyControlsLayout(); applyRes(); applyGfxQuality(); buildStands(); applyVisualFilters(); applyEnv(settings.tod,settings.weather); renderSettings(); },
  utReturn() { window.CowballModules?.ut?.actions?.utReturn?.(); },
  utReplay() { const mode=endCtx&&endCtx.cfg?endCtx.cfg.utMode:'friendly'; window.CowballModules?.ut?.actions?.utReplay?.({ v: mode }); },
  setopt(d) { const tab = SET_TABS[setTab], it = tab.items.find(x => x.k === d.k); settings[d.k] = it.opts[+d.i][0];
    if (d.k === 'shaderPreset') {
      const presets = {
        cinematic: { shaderBloom:70, shaderChromatic:30, shaderGrain:10, shaderSharpen:30, shaderVignette:25, shaderExposure:100, shaderSaturation:105 },
        sport:     { shaderBloom:55, shaderChromatic:5,  shaderGrain:0,  shaderSharpen:62, shaderVignette:8,  shaderExposure:103, shaderSaturation:112 },
        neon:      { shaderBloom:125,shaderChromatic:45, shaderGrain:5,  shaderSharpen:25, shaderVignette:32, shaderExposure:105, shaderSaturation:135 },
        natural:   { shaderBloom:25, shaderChromatic:0,  shaderGrain:0,  shaderSharpen:22, shaderVignette:0,  shaderExposure:100, shaderSaturation:100 }
      };
      if (presets[settings.shaderPreset]) Object.assign(settings, presets[settings.shaderPreset]);
    }
    save(); onSettingChanged(d.k); renderSettings(); },
  setback() { save(); if (setReturn === 'pause') { setScreen('pause'); applyUIState(); } else show('home'); },
  help() { cbCloseModal(); show('help'); }, author() { cbCloseModal(); renderAuthor(); show('author'); },
  pickteam(d) { teamFlow.cur = d.v; renderTeams(); }, teamcat(d) { teamCategory = d.v; teamFlow.balancedOpp = null; const visible = teamsEligibleForFlow(teamFlow); const special = ['rand','balanced'].includes(teamFlow.cur); if ((!special && !visible.some(t => t.id === teamFlow.cur)) || (teamFlow.cur === 'balanced' && !visible.some(t => t.id !== teamFlow.my))) teamFlow.cur = visible[0] ? visible[0].id : null; renderTeams(); }, teamgo() { teamGo(); },
  teamback() { if (teamFlow.step > 0) { teamFlow.step--; teamFlow.cur = teamFlow.my; renderTeams(); } else if (teamFlow.mode === 'comp') { renderTours(); show('tours'); } else if (teamFlow.mode === 'myteam') { renderWard(); show('ward'); } else goHome(); },
  hubtab(d) { hubTab = +d.v; renderHub(); }, playcomp() { playComp(); },
  simround() { compPlay(comp, null); settings.comp = comp; if (comp.done && comp.champion === comp.my) settings.trophies.push(comp.type); save(); hubTab = 0; renderHub(); },
  simrest() { compSimRest(comp); settings.comp = comp; save(); renderHub(); },
  hubexit() { if (comp && (comp.done)) { settings.comp = null; save(); } goHome(); },
  pause() { pauseGame(); }, resume() { resumeGame(); },
  pausesettings() { setReturn = 'pause'; setTab = 0; renderSettings(); setScreen('settings'); applyUIState(); },
  restart() { const base = (state === 'end' && endCtx && endCtx.cfg) ? endCtx.cfg : matchCfg; setScreen(null); startMatch(Object.assign({}, base)); },
  tomenu() { goHome(); },
  endnext() {
    const c = endCtx, sc = c.score, cfg = c.cfg; setScreen(null);
    const curR = cfg.comp && comp && comp.rounds ? comp.rounds[comp.cur] : null;
    const curM = cfg.comp && comp ? compNextMatch(comp) : null;
    const legAgg = (curR && curR.leg2 && curM) ? legAggForUserV72(comp, curR, curM, sc[0], sc[1]) : null;
    const needPens = !!(cfg.comp && cfg.ko && (legAgg ? legAgg.my === legAgg.opp : sc[0] === sc[1]));
    if (needPens) startPens({ tA: cfg.tA, tB: cfg.tB, onDone: r => finishComp({ gm: sc[0], go: sc[1], pm: r.scoreA, po: r.scoreB }) });
    else finishComp({ gm: sc[0], go: sc[1], pm: 0, po: 0 });
  },
  pensagain() { startPensFlow(endCtx.pensTeams[0], endCtx.pensTeams[1]); },
  tutok() { settings.tutDone = true; save(); setScreen(null); startMatch(pendingCfg); },
  skipreplay() { if (state === 'replay') endReplay(); },
  skipintro() {
    if (state === 'ready' && introFull) {
      introT = Math.max(introT, INTRO.P3); bannerEl().innerHTML = ''; coinPropV53.visible = false;
      cows.forEach(c => { if (c.introTargetX !== undefined) { c.x = c.introTargetX; c.y = c.introTargetY; c.vx = c.vy = 0; } c.g.visible = true; });
    } else if (state === 'outro') finishMatchNow();
  },
  dive(d) { penDive(+d.v); },
  cycleTactic() { setLiveTactic(); },
  liveTrap() { triggerLiveTacticV71('trap'); },
  livePress() { triggerLiveTacticV71('press'); },
  swapRestartTakerV71() {
    const r = restartStateV17;
    if (state !== 'rule' || !r || !r.human) return;
    const list = cows.filter(c => c.team === r.team && !c.dismissed && (r.type === 'goalkick' ? c.role === 'gk' : c.role !== 'gk'));
    if (list.length < 2) return;
    const idx = list.indexOf(r.taker);
    const next = list[(idx + 1) % list.length];
    r.taker = next;
    setActive(r.human, next);
    r.skipWalk = true;
    renderChips();
  },
  cycleCam() { setLiveCam(); },
  cyclePauseWeather() {
    const order = ['auto', 'dynamic', 'clear', 'rain', 'snow', 'fog'];
    const cur = order.indexOf(settings.weather);
    settings.weather = order[(cur + 1) % order.length];
    save();
    applyEnv(settings.tod, settings.weather);
    renderPauseWeatherBtnV70();
    if (screen === 'settings') renderSettings();
  },
  cyclePauseTod() {
    const order = ['auto', 'day', 'dusk', 'night'];
    const cur = order.indexOf(settings.tod);
    settings.tod = order[(cur + 1) % order.length];
    save();
    applyEnv(settings.tod, settings.weather);
    renderPauseWeatherBtnV70();
    if (screen === 'settings') renderSettings();
  },
  cyclePauseStadium() {
    const order = ['classic', 'arena', 'dome', 'coastal', 'neon', 'royal', 'desert', 'winter'];
    const cur = order.indexOf(settings.stadium);
    settings.stadium = order[(cur + 1) % order.length];
    save();
    applyStadiumStyle();
    applyEnv(settings.tod, settings.weather);
    renderPauseWeatherBtnV70();
    if (screen === 'settings') renderSettings();
  },
  setTeamAtmo(d) {
    const k = d && d.k;
    if (k === 'weather') {
      const order = ['auto', 'dynamic', 'clear', 'rain', 'snow', 'fog'];
      settings.weather = order[(order.indexOf(settings.weather) + 1) % order.length];
      applyEnv(settings.tod, settings.weather);
    } else if (k === 'tod') {
      const order = ['auto', 'day', 'dusk', 'night'];
      settings.tod = order[(order.indexOf(settings.tod) + 1) % order.length];
      applyEnv(settings.tod, settings.weather);
    } else if (k === 'stadium') {
      const order = ['classic', 'arena', 'dome', 'coastal', 'neon', 'royal', 'desert', 'winter'];
      settings.stadium = order[(order.indexOf(settings.stadium) + 1) % order.length];
      applyStadiumStyle();
      applyEnv(settings.tod, settings.weather);
    }
    save();
    renderTeamsAtmoBarV77();
    stepEnvBlendV77(6);
  },
  openLabV45() {
    cbCloseModal();
    if (window.CowballV45Lab && typeof window.CowballV45Lab.open === 'function') window.CowballV45Lab.open();
  },
  homeTab(d) {
    _homeTabV72 = ['all', 'matches', 'career', 'club'].includes(d && d.v) ? d.v : 'all';
    renderHome();
  },
  musicToggle() {
    settings.musicEnabled = !settings.musicEnabled;
    save();
    try { Audio_.init(); Audio_.applyVolumes(); } catch (_) {}
    if (settings.musicEnabled) syncMusic(); else Audio_.music.stop();
    updateMusicBarV72();
  },
  musicPrev() { cycleMusic(-1); },
  musicNext() { cycleMusic(1); }
};

// ================== ДОПОЛНИТЕЛЬНЫЕ ФУНКЦИИ v11 ==================
// Этот слой расширяет существующие функции Cowball вместо замены игрового движка.
const featureStyle = document.createElement('style');
featureStyle.textContent = `
#cbFeatureModal{position:fixed;inset:0;z-index:120;display:grid;place-items:center;padding:max(10px,env(safe-area-inset-top)) 10px max(10px,env(safe-area-inset-bottom));background:rgba(9,11,15,.84)}
#cbFeatureModal.hide{display:none!important}#cbFeatureModal .cbFeaturePanel{width:min(760px,100%);max-height:94%;overflow:auto;touch-action:pan-y;border:1px solid rgba(255,255,255,.1);border-top:2px solid var(--acc);border-radius:12px;padding:18px;background:#181b22;box-shadow:0 24px 60px rgba(0,0,0,.68);color:var(--txt);animation:cb46In .22s cubic-bezier(.16,1,.3,1) both}
#cbFeatureModal h2{margin:0;font-size:clamp(20px,4.2vw,28px);font-weight:800;letter-spacing:-.02em}#cbFeatureModal .cbFeatureHead{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 10px;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,.08)}#cbFeatureModal .cbFeatureClose{flex:none;min-width:40px;min-height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:#111318;color:#f8fafc;font-size:22px;display:grid;place-items:center;cursor:pointer}
#cbFeatureModal .cbFeatureGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;margin:10px 0}
#cbFeatureModal .cbFeatureCard{border:1px solid rgba(255,255,255,.085);border-radius:10px;padding:10px;background:#111318;min-width:0}
#cbFeatureModal button{min-height:40px}#cbFeatureModal .mi{justify-content:center;margin:3px 0;white-space:normal;padding:8px 12px}#cbFeatureModal #cbFeatureContent>.mi,#cbFeatureModal .cbCareerMainAction{width:100%}
#cbFeatureModal label{display:block;margin:12px 0 6px;font-weight:700}#cbFeatureModal input[type=range]{width:100%;min-height:34px;accent-color:var(--acc)}#cbFeatureModal input[type=color],#cbFeatureModal select,#cbFeatureModal input[type=text]{width:100%;min-height:42px;border-radius:8px;border:1px solid rgba(255,255,255,.12);padding:7px;background:#111318;color:#f8fafc}
#cbFeatureModal .cbFeatureStat{font-size:13px;color:var(--mut);line-height:1.45}#cbFeatureModal .cbBadge{font-size:28px;display:inline-grid;place-items:center;width:42px;height:42px;border-radius:10px;background:#1e222b}
html[data-access=large] .mi,html[data-access=large] .tabs button,html[data-access=large] .tc,html[data-access=large] .tbtn{min-height:52px;font-size:1.08em}html[data-access=large] #tbtns{transform:scale(1.12);transform-origin:bottom right}
html[data-access=contrast]{--panel:rgba(0,0,0,.98);--line:rgba(255,255,255,.55);--mut:#e1e9f6;--surface:rgba(255,255,255,.15)}html[data-access=contrast] .mi,html[data-access=contrast] .tc,html[data-access=contrast] .cc{border:2px solid #fff!important}
html[data-access=colorblind] #sb .nm.b{border-bottom:4px solid #56b4e9}html[data-access=colorblind] #sb .nm.r{border-bottom:4px dashed #e69f00}html[data-access=colorblind] .tc{outline:1px dashed rgba(255,255,255,.32)}
html[data-access=reduced] *,html[data-access=reduced] *:before,html[data-access=reduced] *:after{animation-duration:.01ms!important;transition-duration:.01ms!important}
@media(max-width:540px){#cbFeatureModal .cbFeaturePanel{padding:12px;border-radius:12px}#cbFeatureModal .cbFeatureGrid{grid-template-columns:1fr 1fr}}
`;
document.head.appendChild(featureStyle);
let featureModalState = null;
let photoModeState = { active: false, angle: 35, distance: 17, height: 8 };
let replayCamState = { angle: 0, distance: 15, height: 7, preset: 'auto' };
let kitEditorIndex = settings.activeFormTemplate || 0;
let subSelectOut = null, matchSubsUsed = 0, genericBench = [];
const ruleStats = { offsides: [0,0], foulsFor: [0,0], foulsAgainst: [0,0], yellows: [0,0], reds: [0,0], corners: [0,0], throwIns: [0,0], goalKicks: [0,0], penalties: [0,0], substitutions: [0,0] };
let ruleFouls = new WeakMap();
let offsidePhase = null, ruleModalState = null, nextFoulClock = 0, ruleIgnoreOffsideUntil = 0;
function cbEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function cbLocalDate(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function cbOpenModal(kind,title,body,closeAllowed=true){
  featureModalState={kind}; let host=$('cbFeatureModal'); if(!host){host=document.createElement('div');host.id='cbFeatureModal';document.body.appendChild(host);}
  host.classList.remove('hide'); host.innerHTML=`<div class="cbFeaturePanel" role="dialog" aria-modal="true"><div class="cbFeatureHead"><h2>${title}</h2><button class="cbFeatureClose" data-a="featureClose" aria-label="Закрыть" ${closeAllowed?'':'style="display:none"'}>×</button></div><div id="cbFeatureContent">${body}</div></div>`;
  const first=host.querySelector('button:not([disabled])'); if(first) first.focus({preventScroll:true});
}
function cbCloseModal(){const k=featureModalState&&featureModalState.kind;featureModalState=null;const host=$('cbFeatureModal');if(host){host.classList.add('hide');host.innerHTML='';}if(k==='photo')photoModeState.active=false;}
function resetRuleStats(){Object.keys(ruleStats).forEach(k=>{if(Array.isArray(ruleStats[k]))ruleStats[k].fill(0);});ruleFouls=new WeakMap();offsidePhase=null;ruleModalState=null;nextFoulClock=0;ruleIgnoreOffsideUntil=0;matchSubsUsed=0;subSelectOut=null;genericBench=[];}
function cbRuleLabel(type){return ({offside:'Офсайд',foul:'Фол · штрафной',penalty:'Пенальти',corner:'Угловой',throwin:'Вбрасывание',goalkick:'Удар от ворот'})[type]||'Стандарт';}
function cbShowRestart(type,team,x,y,reason,offender=null){
  if(state!=='play'||ruleModalState)return;
  const spotX=clamp(Number.isFinite(x)?x:ball.x,FX+CR,FX+FW-CR),spotY=type==='throwin'?clamp(Number.isFinite(y)?y:ball.y,FY+1,FY+FH-1):clamp(Number.isFinite(y)?y:ball.y,FY+CR,FY+FH-CR);
  // Freeze the scene at the whistle; players must not drift while the restart is being chosen.
  ruleModalState={type,team,x:spotX,y:spotY,reason,offender};offsidePhase=null;
  ball.carrier=null;ball.holder=null;ball.vx=ball.vy=ball.vh=0;ball.h=0;ball.curve=0;ball.crossT=0;
  ball.x=spotX;ball.y=spotY;cows.forEach(c=>{c.vx=0;c.vy=0;c.wait=Math.max(c.wait||0,8);});resetInputs();setState('rule');
  // No blocking rule menus during a match: restart automatically after a short whistle pause.
  // The awarded team always takes possession from the recorded restart spot.
  setState('rule');
  SFX.whistle(0.35);Audio_.crowd(0.18);say(type==='offside'?'foul':'tackle',true);
  const token=ruleModalState;
  const autoChoice=type==='penalty'?'shot':type==='corner'?'cross':type==='foul'?'pass':type==='throwin'?'pass':type==='goalkick'?'lob':'pass';
  setTimeout(()=>{
    if(ruleModalState===token&&state==='rule') cbTakeRestart(autoChoice);
  },420);

}
function cbSecondLastLine(team){const opp=cows.filter(c=>c.team!==team&&!c.dismissed);if(opp.length<2)return team===0?FX+FW:FX;const a=opp.slice().sort((u,v)=>team===0?v.x-u.x:u.x-v.x);return a[1].x;}
function cbCaptureOffside(kicker){
  offsidePhase=null;if(!settings.rulesEnabled||clock<ruleIgnoreOffsideUntil||!kicker||state!=='play')return;
  const team=kicker.team,dir=team===0?1:-1,line=cbSecondLastLine(team),ballX=ball.x;
  const candidates=cows.filter(c=>c.team===team&&c!==kicker&&c.role!=='gk'&&!c.dismissed&&dir*c.x>dir*(W/2)&&dir*c.x>dir*ballX+0.05&&dir*c.x>dir*line+0.05);
  if(candidates.length)offsidePhase={team,candidates:new Set(candidates),clock,ballX,line};
}
function cbCheckOffside(){
  if(!offsidePhase||ruleModalState||state!=='play')return;
  if(clock-offsidePhase.clock>600){offsidePhase=null;return;}
  const phase=offsidePhase;
  const offender=cows.find(c=>phase.candidates.has(c)&&!c.dismissed&&(ball.carrier===c||ball.holder===c||lastTouch===c)&&dBall(c)<CR+BR+38&&(ball.h||0)<1.2);
  if(offender){ruleStats.offsides[offender.team]++;const awarded=1-offender.team;cbShowRestart('offside',awarded,offender.x,offender.y,'Нападающий коснулся мяча, находясь за вторым последним соперником в момент передачи.',offender);}
}
function cbOutOfBounds(dt){
  if(!settings.rulesEnabled||state!=='play'||ruleModalState||ball.carrier||ball.holder||(ball.h||0)>12)return false;
  const px=ball.x,py=ball.y,nx=px+ball.vx*dt,ny=py+ball.vy*dt;
  const L=FX-BR,R=FX+FW+BR,T=FY-BR,B=FY+FH+BR;
  const outL=nx<L,outR=nx>R,outT=ny<T,outB=ny>B;
  if(!(outL||outR||outT||outB))return false;
  const tFor=(a,b,line)=>Math.abs(b-a)<1e-9?Infinity:(line-a)/(b-a);
  const tx=outL?tFor(px,nx,L):outR?tFor(px,nx,R):Infinity;
  const ty=outT?tFor(py,ny,T):outB?tFor(py,ny,B):Infinity;
  const crossedX=tx>=0&&tx<=1,crossedY=ty>=0&&ty<=1;
  const xFirst=(outL||outR)&&(!outT&&!outB||crossedX&&(!crossedY||tx<=ty));
  const last=lastTouch&&Number.isFinite(lastTouch.team)?lastTouch.team:1;
  if(!xFirst){
    const team=1-last;ruleStats.throwIns[team]++;
    const atX=crossedY?px+(nx-px)*ty:nx,spotX=clamp(atX,FX+CR,FX+FW-CR),spotY=outT?FY+1:FY+FH-1;
    cbShowRestart('throwin',team,spotX,spotY,'Мяч полностью пересёк боковую линию.');return true;
  }
  const crossY=crossedX?py+(ny-py)*tx:ny,inGoalY=Math.abs(crossY-H/2)<GH/2-BR*.15;
  // Let updateBall advance the ball through an open goal mouth; it will score at the crossing instead of an out restart.
  if(inGoalY&&(ball.h||0)<12)return false;
  const left=outL,attacking=left?1:0,defending=1-attacking;
  const isCorner=last===defending,team=isCorner?attacking:defending;
  const spotX=isCorner?(left?FX+CR:FX+FW-CR):(left?FX+64:FX+FW-64);
  const spotY=isCorner?(crossY<H/2?FY+CR:FY+FH-CR):H/2;
  if(isCorner)ruleStats.corners[team]++;else ruleStats.goalKicks[team]++;
  cbShowRestart(isCorner?'corner':'goalkick',team,spotX,spotY,isCorner?'Последним мяча коснулся защитник перед выходом за лицевую линию.':'Последним мяча коснулся нападающий перед выходом за лицевую линию.');return true;
}
function cbSendOff(c){if(!c||c.dismissed)return;c.dismissed=true;c.g.visible=false;const ix=cows.indexOf(c);if(ix>=0)cows.splice(ix,1);disposeCow(c);players.forEach(p=>{if(p.cow===c){p.cow=null;const next=cows.find(o=>o.team===p.team&&o.role!=='gk');if(next)setActive(p,next);}});}
function cbFoul(offender,victim,impact){
  if(!settings.rulesEnabled||state!=='play'||ruleModalState||!offender||!victim||offender.team===victim.team)return false;
  const team=victim.team;ruleStats.foulsFor[team]++;ruleStats.foulsAgainst[offender.team]++;
  const count=(ruleFouls.get(offender)||0)+1;ruleFouls.set(offender,count);
  let card=null;
  if(count>=2||impact>6.4&&_simNext()<.09){
    const yellow=(offender.cbYellows||0)+1;offender.cbYellows=yellow;ruleStats.yellows[offender.team]++;offender.cbCard='yellow';card='yellow';
    if(yellow>=2||impact>8.2&&_simNext()<.08){card='red';offender.cbCard='red';ruleStats.reds[offender.team]++;}
  }
  const nearGoal=Math.abs((team===0?FX+FW:FX)-victim.x)<155&&Math.abs(victim.y-H/2)<GH/2+75;
  const type=nearGoal?'penalty':'foul';if(type==='penalty')ruleStats.penalties[team]++;
  const restartX=type==='penalty'?(team===0?FX+FW-105:FX+105):victim.x;
  const restartY=type==='penalty'?H/2:victim.y;
  cbShowRestart(type,team,restartX,restartY,card==='red'?'Опасный фол. Игрок удалён.':card==='yellow'?'Фол остановлен: показана жёлтая карточка.':'Фол при столкновении. Назначен стандарт.',offender);
  if(card==='red')cbSendOff(offender);
  return true;
}
function cbTakeRestart(choice){
  const r=ruleModalState;if(!r)return;const team=r.team,dir=team===0?1:-1;cbCloseModal();ruleModalState=null;setState('play');
  cows.forEach(c=>{c.freeze=0;c.wait=Math.max(c.wait||0,4);});
  let human=players.find(p=>p.team===team),taker=null;
  if(human){taker=human.cow;if(!taker||taker.dismissed)taker=cows.filter(c=>c.team===team&&c.role!=='gk').sort((a,b)=>Math.hypot(a.x-r.x,a.y-r.y)-Math.hypot(b.x-r.x,b.y-r.y))[0];if(taker)setActive(human,taker);}
  else taker=cows.filter(c=>c.team===team&&c.role!=='gk').sort((a,b)=>Math.hypot(a.x-r.x,a.y-r.y)-Math.hypot(b.x-r.x,b.y-r.y))[0];
  if(!taker){resetPositions();return;}
  taker.x=clamp(r.x-dir*(CR+BR+8),FX+CR,FX+FW-CR);taker.y=clamp(r.y,FY+CR,FY+FH-CR);taker.vx=taker.vy=0;taker.ang=team===0?0:Math.PI;
  ball.x=r.x;ball.y=r.y;ball.h=ball.vh=0;ball.vx=ball.vy=0;ball.carrier=taker;ball.holder=null;lastTouch=taker;ruleIgnoreOffsideUntil=clock+25;
  const goalX=team===0?FX+FW:FX;
  if(!human){const [dx,dy]=norm(goalX-ball.x,H/2-ball.y);kickBall(taker,dx,dy,choice==='shot'||r.type==='penalty'?14:8.2,choice==='shot'||r.type==='penalty'?'shot':'pass',choice==='lob'||choice==='cross'?.20:0);}
  else if(choice==='shot'||r.type==='penalty'){let ay=H/2-ball.y;const [dx,dy]=norm(goalX-ball.x,ay);kickBall(taker,dx,dy,r.type==='penalty'?17:14,'shot',r.type==='penalty'?.015:0);}
  else {
    let target=null,bs=-Infinity;cows.forEach(m=>{if(m.team!==team||m===taker||m.role==='gk'||m.dismissed)return;const dx=m.x-taker.x,dy=m.y-taker.y,d=Math.hypot(dx,dy)||1,forward=dx*dir/d,space=Math.min(...cows.filter(o=>o.team!==team&&!o.dismissed).map(o=>Math.hypot(o.x-m.x,o.y-m.y)),200);const sc=forward*.55+Math.min(space/140,1)*.35-d/900;if(sc>bs){bs=sc;target=m;}});
    const [dx,dy]=target?norm(target.x-taker.x,target.y-taker.y):norm(goalX-ball.x,H/2-ball.y);
    const lift=choice==='lob'||choice==='cross'?.18:0;kickBall(taker,dx,dy,choice==='cross'?11:choice==='lob'?10:8.2,'pass',lift);if(target){ball.recv=target;ball.recvT=95;}if(choice==='cross')stats.cross[team]++;else stats.pass[team]++;
  }
  say(r.type==='offside'?'foul':'pass',true);applyUIState();
}
function cbRuleSummaryRows(){const a=ruleStats;return `<tr><td>Офсайды</td><td>${a.offsides[0]}</td><td>${a.offsides[1]}</td></tr><tr><td>Фолы получены</td><td>${a.foulsFor[0]}</td><td>${a.foulsFor[1]}</td></tr><tr><td>Жёлтые / красные</td><td>${a.yellows[0]} / ${a.reds[0]}</td><td>${a.yellows[1]} / ${a.reds[1]}</td></tr><tr><td>Угловые</td><td>${a.corners[0]}</td><td>${a.corners[1]}</td></tr><tr><td>Вбрасывания</td><td>${a.throwIns[0]}</td><td>${a.throwIns[1]}</td></tr><tr><td>Замены</td><td>${a.substitutions[0]}</td><td>${a.substitutions[1]}</td></tr>`;}
function cbRenderKitEditor(){const t=settings.kitTemplates[kitEditorIndex]||settings.kitTemplates[0];cbOpenModal('kit','Редактор формы',`<p class="help">Шаблоны сохраняются на устройстве. Активный шаблон применяется к форме твоей команды в новых матчах.</p><div class="cbFeatureGrid">${settings.kitTemplates.map((x,i)=>`<button class="mi ${i===kitEditorIndex?'pri':''}" data-a="kitChoose" data-i="${i}">${cbEsc(x.name)}</button>`).join('')}</div><div class="cbFeatureCard"><label for="kitTemplateName">Название комплекта</label><input id="kitTemplateName" type="text" maxlength="24" value="${cbEsc(t.name)}"><label for="kitColor1">Основной цвет</label><input id="kitColor1" type="color" value="${t.c1}"><label for="kitColor2">Дополнительный цвет</label><input id="kitColor2" type="color" value="${t.c2}"><label for="kitPattern">Рисунок майки</label><select id="kitPattern"><option value="0" ${t.pat===0?'selected':''}>Однотонная</option><option value="1" ${t.pat===1?'selected':''}>Два кольца</option><option value="2" ${t.pat===2?'selected':''}>Полосы</option><option value="3" ${t.pat===3?'selected':''}>Перевязь</option><option value="4" ${t.pat===4?'selected':''}>Диагональ</option></select><div class="utActions" style="margin-top:10px"><button class="mi pri" data-a="kitSave">Сохранить шаблон</button><button class="mi" data-a="kitUse">${settings.useCustomForm?'Отключить применение':'Применить в матчах'}</button></div><p class="cbFeatureStat">${settings.useCustomForm?'Сейчас пользовательский комплект применяется к твоей команде.':'Сейчас используются цвета выбранной команды.'}</p></div>`);
}
function cbRenderSubs(){
  const field=cows.filter(c=>c.team===0&&c.role!=='gk'&&!c.dismissed);
  let body=`<p class="help">Замены доступны в паузе. Усталость накапливается во время бега и рывка и влияет на скорость и точность; после замены игрок получает полную энергию. Замены использованы: ${matchSubsUsed}/5.</p>`;
  if(matchSubsUsed<5&&field.length) body+=`<button class="mi pri" data-a="smartSub">⚡ Умная замена в 1 клик (свежий игрок вместо уставшего)</button>`;
  if(matchSubsUsed>=5)body+='<div class="cbFeatureCard">Лимит замен исчерпан.</div>';
  else if(!subSelectOut)body+=`<p><b>1. Выбери игрока, которого заменить:</b></p><div class="cbFeatureGrid">${field.map(c=>`<button class="mi" data-a="subPickOut" data-id="${c.num}"><b>#${c.num} ${cbEsc(c.pname||'Игрок')}</b><small> · энергия ${Math.round((c.matchStamina??1)*100)}%</small></button>`).join('')}</div>`;
  else {
    body+=`<p><b>Выходящий:</b> #${subSelectOut.num} ${cbEsc(subSelectOut.pname)} · выбери замену.</p>`;
    if(matchCfg&&matchCfg.utManaged){const roleMap={gk:'ВРТ',df:'ЗЩ',mf:'ПЗ',fw:'НАП'},pos=roleMap[subSelectOut.role]||'ПЗ';const _utM=window.CowballModules?.ut,_u=_utM?.getState?.();const bench=(_u?.bench||[]).map(id=>_utM?.byId?.(id)).filter(c=>c&&([pos,'ЦП'].includes(c.pos)||pos===c.pos));body+=`<div class="cbFeatureGrid">${bench.map(c=>`<button class="mi" data-a="subPickIn" data-id="${cbEsc(c.uid)}"><b>${c.rating} · ${cbEsc(c.name)}</b><small>${c.pos} · СКР ${c.pac} · УД ${c.sho} · ПАС ${c.pas}</small></button>`).join('')||'<div class="cbFeatureCard">Нет запасного игрока подходящей позиции.</div>'}</div>`;}
    else body+=`<div class="cbFeatureGrid">${genericBench.map((c,i)=>`<button class="mi" data-a="subPickIn" data-id="${i}"><b>${cbEsc(c.name)} · ${c.rating}</b><small>${c.pos} · скорость ${c.pac} · удар ${c.sho}</small></button>`).join('')}</div>`;
    body+='<button class="mi" data-a="subCancelPick">Назад к составу</button>';
  }
  body+='<p class="cbFeatureStat">Форма игрока остаётся формой команды. Фамилия, номер, рейтинг и игровые характеристики замены обновляются.</p>';
  cbOpenModal('subs','Замены и усталость',body);
}
function cbPrepareGenericBench(out){
 const roleMap={gk:'ВРТ',df:'ЗЩ',mf:'ПЗ',fw:'НАП'},pos=roleMap[out.role]||'ПЗ';
 const style=out.role==='df'?'df':out.role==='fw'?'fw':'mf';
 const jersey=[12,13,17,18,21];
 genericBench=Array.from({length:5},(_,i)=>{
  const h=hash32((matchCfg.tA.code||'cow')+'|bench|'+out.num+'|'+i+'|'+matchSubsUsed);
  const stat=(shift,base,span)=>base+((h>>>shift)%span);
  let pac,sho,pas,dri,def,phy;
  if(style==='df'){
   pac=stat(2,48,39); sho=stat(5,34,38); pas=stat(8,48,39); dri=stat(11,40,40); def=stat(13,61,35); phy=stat(17,56,38);
  } else if(style==='fw'){
   pac=stat(2,58,39); sho=stat(5,59,36); pas=stat(8,39,40); dri=stat(11,55,40); def=stat(13,27,39); phy=stat(17,45,40);
  } else {
   pac=stat(2,51,40); sho=stat(5,44,40); pas=stat(8,57,37); dri=stat(11,54,40); def=stat(13,42,40); phy=stat(17,45,39);
  }
  const weighted=style==='df' ? pac*.12+sho*.07+pas*.15+dri*.09+def*.38+phy*.19
   : style==='fw' ? pac*.22+sho*.34+pas*.10+dri*.20+def*.04+phy*.10
   : pac*.15+sho*.11+pas*.28+dri*.20+def*.13+phy*.13;
  const rating=clamp(Math.round(weighted),58,86);
  return {uid:'gen'+i,name:NM_FIRST[h%NM_FIRST.length]+' '+NM_SUR[(h>>>5)%NM_SUR.length],pos,num:jersey[i],rating,pac,sho,pas,dri,def,phy,chemBonus:0,playStyle:style};
 });
}
function cbRefreshCowNumber(c){if(!c)return;c.isCaptain=false;applyCowSkinV54(c);}
function cbPerformSub(id){if(!subSelectOut||matchSubsUsed>=5)return;const out=subSelectOut;let incoming=null;
 if(matchCfg&&matchCfg.utManaged){const _utM=window.CowballModules?.ut,_u=_utM?.getState?.();incoming=_utM?.byId?.(id);if(!incoming||!_u||!_u.bench.includes(id)){cbAlert('Карточка больше недоступна в запасе.');return;}const old=out.utCard;if(old){const ix=_u.lineup.indexOf(old.uid);if(ix>=0)_u.lineup[ix]=incoming.uid;if(!_u.bench.includes(old.uid))_u.bench.push(old.uid);}_u.bench=_u.bench.filter(x=>x!==incoming.uid);}
 else incoming=genericBench[Number(id)];
 if(!incoming)return;out.utCard=incoming;out.pname=incoming.name;out.num=incoming.num||(20+matchSubsUsed);out.matchStamina=1;out.vx=out.vy=0;out.wait=0;out.freeze=0;cbRefreshCowNumber(out);matchSubsUsed++;ruleStats.substitutions[0]++;if(matchCfg&&matchCfg.utManaged){window.CowballModules?.ut?.saveUT?.();}subSelectOut=null;cbCloseModal();if(state==='paused')setScreen('pause');
}
function cbOpenPhoto(kind){
 if(kind==='photo'&&state!=='paused'&&state!=='replay'){cbAlert('Сначала поставь матч на паузу, затем открой фоторежим.');return;}
 if(kind==='photo')photoModeState.active=true;
 const v=kind==='photo'?photoModeState:replayCamState;
 const presetsHtml=kind==='replayCamera'?`<label>Ракурс повтора</label><div class="sg" style="margin:4px 0 8px">${[['auto','Авто'],['goal','За воротами'],['top','Сверху'],['close','Крупно']].map(([id,lbl])=>`<button type="button" class="${(v.preset||'auto')===id?'on':''}" data-a="replayPreset" data-v="${id}">${lbl}</button>`).join('')}</div>`:'';
 const body=`<p class="help">${kind==='photo'?'Положение камеры фиксируется, пока открыт фоторежим.':'Настрой камеру повтора. Повтор остановлен, пока открыта панель.'} Изменяй ракурс, дистанцию и высоту ползунками или колёсиком мыши.</p>${presetsHtml}<label>Поворот камеры · <span id="cbAngleVal">${v.angle}°</span></label><input type="range" min="-180" max="180" value="${v.angle}" data-photo="angle"><label>Дистанция · <span id="cbDistVal">${v.distance}</span></label><input type="range" min="8" max="30" value="${v.distance}" data-photo="distance"><label>Высота · <span id="cbHeightVal">${v.height}</span></label><input type="range" min="3" max="24" value="${v.height}" data-photo="height"><div class="cbFeatureGrid"><button class="mi pri" data-a="featureScreenshot">Сохранить PNG</button><button class="mi" data-a="featureClose">${kind==='photo'?'Готово':'Продолжить повтор'}</button></div><p class="cbFeatureStat">Скриншот берётся непосредственно из WebGL-канваса. Горячие клавиши: <b>S / Пробел</b> — снимок, <b>колёсико мыши</b> — зум.</p>`;
 cbOpenModal(kind,kind==='photo'?'Фоторежим':'Камера повтора',body);
}
function cbSaveScreenshot(){try{renderer.render(scene,camera);const href=renderer.domElement.toDataURL('image/png');const a=document.createElement('a');a.href=href;a.download='cowball-'+Date.now()+'.png';document.body.appendChild(a);a.click();a.remove();}catch(e){cbAlert('Не удалось сохранить кадр. Повтори попытку после загрузки 3D-сцены.');}}
function cbApplyAccess(){const a=settings.accessProfile||'standard';document.documentElement.dataset.access=a;if(a==='reduced'&&settings.uiAnim==='full')document.documentElement.dataset.anim='reduced';}
function cbAddRecords(res){try{const row={date:new Date().toLocaleString('ru-RU'),a:res.cfg.tA.name,b:res.cfg.tB.name,score:res.score.slice(),mode:res.cfg.utManaged?('Ultimate Team · '+(res.cfg.utMode||'friendly')):res.cfg.comp?'Турнир':res.cfg.versus?'Вдвоём':'Матч',goals:res.score[0]+res.score[1]};settings.localRecords.unshift(row);settings.localRecords=settings.localRecords.slice(0,100);save();}catch (e) { window.__cbLog && window.__cbLog(e); }}
function cbRenderRecords(){const rows=settings.localRecords||[];return `<div class="utPanel"><h3>Рекорды на этом устройстве</h3><p class="help">Здесь хранится история завершённых матчей только на этом устройстве.</p><div class="utSummary"><div class="utStat"><small>Матчи</small><b>${rows.length}</b></div><div class="utStat"><small>Голов</small><b>${rows.reduce((n,r)=>n+(r.goals||0),0)}</b></div><div class="utStat"><small>Лучший результат</small><b>${Math.max(0,...rows.map(r=>r.score?r.score[0]:0))}</b></div></div>${rows.map(r=>`<div class="korow"><div><b>${cbEsc(r.a)} ${r.score[0]} : ${r.score[1]} ${cbEsc(r.b)}</b><small style="display:block;color:var(--mut)">${cbEsc(r.date)} · ${cbEsc(r.mode)}</small></div></div>`).join('')||'<p class="help">Матчи пока не записаны.</p>'}<button class="mi" data-a="clearRecords">Очистить историю рекордов…</button></div>`;}


// A) Случайные масти построены через уже существующую геометрию и кэш, без создания объектов в каждом кадре.
const cbCoats=[{fur:0xffffff,dark:0x25282d},{fur:0xd8c3a0,dark:0x6b4d32},{fur:0x777b82,dark:0x25252a},{fur:0xeee4ce,dark:0x9c6f4c},{fur:0x2b2d36,dark:0x101116}];
let _coatSlotV82=0;
const _cbMakeCow=makeCow;makeCow=function(team,role,hat){if(!settings.coatVariety)return _cbMakeCow(team,role,hat);const tid=String(team&&team.id||'');let h=0;for(let i=0;i<tid.length;i++)h=(h*31+tid.charCodeAt(i))|0;const idx=Math.abs(h+(_coatSlotV82++))%3,coat=cbCoats[idx],variant=Object.assign({},team,{id:tid+'-coat'+idx,fur:team.fur==null?coat.fur:(idx===0?team.fur:coat.fur),dark:team.dark==null?coat.dark:(idx===0?team.dark:coat.dark)});return _cbMakeCow(variant,role,hat);};
// B) Custom kit templates affect the actual match scene, but only after the player explicitly activates one.
const _cbBuildMatch=buildMatch;buildMatch=function(cfg){let use=cfg;if(settings.useCustomForm&&!cfg?.utManaged){const t=settings.kitTemplates[settings.activeFormTemplate]||settings.kitTemplates[0];use=Object.assign({},cfg,{tA:Object.assign({},cfg.tA,{c1:parseInt(t.c1.slice(1),16),c2:parseInt(t.c2.slice(1),16),pat:t.pat})});}return _cbBuildMatch(use);};
// C) Football rules are evaluated at the instant of the touch, not from the final receiver position.
const _cbKickBall=kickBall;kickBall=function(c,dx,dy,power,kind,lift){if(c&&['pass','shot','kick'].includes(kind)&&state==='play'&&!ruleModalState)cbCaptureOffside(c);else if(c&&offsidePhase&&c.team!==offsidePhase.team)offsidePhase=null;return _cbKickBall(c,dx,dy,power,kind,lift);};
const _cbUpdateBall=updateBall;updateBall=function(dt){_cbUpdateBall(dt);cbCheckOffside();};
const _cbCollide=collide;collide=function(){const preBallX=ball.x,preBallY=ball.y;if(state==='play'&&!ruleModalState&&settings.rulesEnabled&&clock>=nextFoulClock){let candidate=null,best=0;const carrier=ball.carrier; if(carrier&&!carrier.dismissed){for(const c of cows){if(c.team===carrier.team||c.role==='gk'||c.dismissed)continue;const d=Math.hypot(c.x-carrier.x,c.y-carrier.y),rel=Math.hypot(c.vx-carrier.vx,c.vy-carrier.vy);if(d<CR*2+4&&rel>3.1&&rel>best){best=rel;candidate={offender:c,victim:carrier,impact:rel};}}}if(candidate&&_simNext()<0.018){nextFoulClock=clock+110;cbFoul(candidate.offender,candidate.victim,candidate.impact);if(ruleModalState)return;}}
 const prior=lastTouch;_cbCollide();if(state==='play')cowballCheckOutV24(preBallX,preBallY);if(offsidePhase&&lastTouch&&lastTouch.team!==offsidePhase.team)offsidePhase=null;cbCheckOffside();};
const _cbUpdateCow=updateCow;updateCow=function(c,dt){if(c.dismissed)return;const was=Math.hypot(c.vx,c.vy);_cbUpdateCow(c,dt);const moving=Math.hypot(c.vx,c.vy),inp=c.ctrl&&c.ctrl.input;if(c.matchStamina==null)c.matchStamina=1;if(moving>1.5){c.matchStamina=Math.max(.18,c.matchStamina-dt*((inp&&inp.sprint)?0.000085:0.000025));}else c.matchStamina=Math.min(1,c.matchStamina+dt*.000045);};
function cbWrapSpeed(fn){return function(c,...args){const r=fn(c,...args);if(r&&Number.isFinite(r.speed)&&c&&c.matchStamina!=null)r.speed*=.80+.20*c.matchStamina;return r;};}
humanControl=cbWrapSpeed(humanControl);fieldAI=cbWrapSpeed(fieldAI);keeperAI=cbWrapSpeed(keeperAI);
const _cbTackleSteal=tackleSteal;tackleSteal=function(c,hold){if(c)c.slideT=24;if(hold)hold.stum=1;const r=_cbTackleSteal(c,hold);return r;};
const _cbCowAnimExtra=cowAnimExtra;cowAnimExtra=function(c,spd,dt){_cbCowAnimExtra(c,spd,dt);if(c.slideT>0){c.slideT=Math.max(0,c.slideT-dt);if(!(c.ragT>0)){const k=Math.sin(c.slideT/24*Math.PI);c.body.rotation.z+=.28*k;c.body.rotation.x+=.10*k;c.legs.forEach((l,i)=>{if(i<2)l.rotation.z+=.2*k*(i===0?1:-1);});}}if(c.stum>0&&!(c.ragT>0))c.body.rotation.z+=Math.sin(clock*.9+(c.lk||0))*Math.min(.2,c.stum*.2);};
const _cbStartMatchNow=startMatchNow;startMatchNow=function(cfg){resetRuleStats();const r=_cbStartMatchNow(cfg);cows.forEach(c=>{c.matchStamina=(c.team===0&&cfg&&Number.isFinite(cfg.careerStartStamV71))?cfg.careerStartStamV71:1;});return r;};
const _cbOnMatchEnd=onMatchEnd;onMatchEnd=function(res){_cbOnMatchEnd(res);try{$('endBody').insertAdjacentHTML('beforeend',`<h3>Игровые правила</h3><table class="stats">${cbRuleSummaryRows()}</table>`);}catch (e) { window.__cbLog && window.__cbLog(e); }};
const _cbFinishMatchNow=finishMatchNow;finishMatchNow=function(){try{cbAddRecords({cfg:matchCfg,score:score});}catch (e) { window.__cbLog && window.__cbLog(e); }return _cbFinishMatchNow();};
const _cbStepGame=stepGame;stepGame=function(dt){if(featureModalState&&featureModalState.kind==='replayCamera')return _cbStepGame(0);return _cbStepGame(dt);};
const _cbSyncScene=syncScene;syncScene=function(dt){_cbSyncScene(dt);let opt=null;if(photoModeState.active)opt=photoModeState;else if(featureModalState&&featureModalState.kind==='replayCamera'&&state==='replay')opt=replayCamState;if(opt){const a=opt.angle*Math.PI/180,dist=+opt.distance,h=+opt.height,x=wx(ball.x),z=wz(ball.y);camera.position.set(x+Math.sin(a)*dist,h,z+Math.cos(a)*dist);camera.lookAt(x,.4,z);}};
// D) Main features: rules, substitutions, shirt editor, photography, achievements, daily/season rewards and records.
SET_TABS.push({id:'accessibility',name:'Доступность',items:[{k:'accessProfile',label:'Профиль доступности',opts:[['standard','Обычный'],['large','Крупные кнопки'],['contrast','Высокий контраст'],['colorblind','Различимые команды'],['reduced','Меньше движения']]},{k:'coatVariety',label:'Разные масти коров',opts:onoff}]});
const _cbOnSettingChanged=onSettingChanged;onSettingChanged=function(k){_cbOnSettingChanged(k);if(k==='accessProfile')cbApplyAccess();if(k==='coatVariety'){if(state==='menu')enterMenuScene();}if(k==='useCustomForm')save();};
const _cbRenderWard=renderWard;renderWard=function(){_cbRenderWard();$('wardBody').insertAdjacentHTML('beforeend','<div class="utPanel"><h3>Редактор формы</h3><p class="help">Сохраняй до восьми комплектов с отдельными цветами и рисунком майки.</p><button class="mi pri" data-a="kitEditor">Открыть редактор формы</button></div>');};

// Add actions without replacing the original action router.
let _statsFromPlayV63 = false;
function cbOpenLiveStatsV63() {
  _statsFromPlayV63 = state === 'play';
  if (_statsFromPlayV63) pauseGame();
  const st = stats || newStats();
  const p0 = st.poss[0] + st.poss[1] || 1;
  const pa = Math.round(st.poss[0] / p0 * 100);
  const row = (l, a, b) => `<tr><td>${a}</td><td>${l}</td><td>${b}</td></tr>`;
  const tA = sideTeam[0], tB = sideTeam[1];
  const html = `
    <div class="cbFeatureStat">${cbEsc(tA.name)} <b>${score[0]} : ${score[1]}</b> ${cbEsc(tB.name)} · Осталось ${koTime(Math.max(0, Math.ceil(timeLeft)))}</div>
    <table class="cbLiveStatsTable">
      <thead><tr><th>${cbEsc(tA.code)}</th><th>Показатель</th><th>${cbEsc(tB.code)}</th></tr></thead>
      <tbody>
        ${row('Владение', pa + '%', (100 - pa) + '%')}
        ${row('Удары (в створ)', `${st.shots[0]} (${st.on[0]})`, `${st.shots[1]} (${st.on[1]})`)}
        ${row('xG (ожид. голы)', (st.xg ? st.xg[0] : 0).toFixed(2), (st.xg ? st.xg[1] : 0).toFixed(2))}
        ${row('Передачи (макс. серия)', `${st.pass[0]} (${st.bestStreak ? st.bestStreak[0] : 0})`, `${st.pass[1]} (${st.bestStreak ? st.bestStreak[1] : 0})`)}
        ${row('Сейвы / Отборы', `${st.saves[0]} / ${st.steals ? st.steals[0] : 0}`, `${st.saves[1]} / ${st.steals ? st.steals[1] : 0}`)}
        ${row('Навесы / Бонусы', `${st.cross[0]} / ${st.pick[0]}`, `${st.cross[1]} / ${st.pick[1]}`)}
      </tbody>
    </table>
    <button class="mi pri" data-a="featureClose">${_statsFromPlayV63 ? 'Продолжить матч' : 'Назад в паузу'}</button>
  `;
  cbOpenModal('matchStats', 'Статистика матча', html);
}
Object.assign(ACT,{
 featureClose(){const k=featureModalState&&featureModalState.kind;if(k==='rules')return;cbCloseModal();if(k==='matchStats'&&_statsFromPlayV63){_statsFromPlayV63=false;resumeGame();return;}_statsFromPlayV63=false;if(state==='paused')setScreen('pause');},
 matchStats(){cbOpenLiveStatsV63();},
 ruleRestart(d){cbTakeRestart(d.v||'pass');},
 photoMode(){cbOpenPhoto('photo');}, replayCamera(){cbOpenPhoto('replayCamera');}, featureScreenshot(){cbSaveScreenshot();},
 substitutions(){if(state!=='paused'){cbAlert('Открой замены во время паузы матча.');return;}subSelectOut=null;cbRenderSubs();},
 smartSub(){if(state!=='paused'||matchSubsUsed>=5)return;const field=cows.filter(c=>c.team===0&&c.role!=='gk'&&!c.dismissed).sort((a,b)=>(a.matchStamina??1)-(b.matchStamina??1));const out=field[0];if(!out)return;subSelectOut=out;if(matchCfg&&matchCfg.utManaged){const _utM=window.CowballModules?.ut,_u=_utM?.getState?.();const bench=(_u?.bench||[]).map(id=>_utM?.byId?.(id)).filter(Boolean).sort((a,b)=>(b.rating||0)-(a.rating||0));if(bench[0])cbPerformSub(bench[0].uid);}else{cbPrepareGenericBench(out);const bestIdx=genericBench.reduce((bi,x,idx,arr)=>(x.rating||0)>(arr[bi].rating||0)?idx:bi,0);cbPerformSub(bestIdx);}},
 playHighlightV56(d){const h=matchHighlightsV56[Number(d&&d.v)];if(!h||!h.frames||h.frames.length<5)return;matchCfg._highlightReview=true;setScreen(null);startReplay(h.frames);},
 subPickOut(d){const c=cows.find(x=>x.team===0&&String(x.num)===String(d.id)&&x.role!=='gk');if(!c)return;subSelectOut=c;if(!(matchCfg&&matchCfg.utManaged))cbPrepareGenericBench(c);cbRenderSubs();},
 subPickIn(d){cbPerformSub(d.id);},subCancelPick(){subSelectOut=null;genericBench=[];cbRenderSubs();},
 kitEditor(){kitEditorIndex=clamp(settings.activeFormTemplate||0,0,settings.kitTemplates.length-1);cbRenderKitEditor();},
 kitChoose(d){kitEditorIndex=clamp(+d.i||0,0,settings.kitTemplates.length-1);settings.activeFormTemplate=kitEditorIndex;save();cbRenderKitEditor();},
 kitSave(){const t=settings.kitTemplates[kitEditorIndex];if(!t)return;t.name=($('kitTemplateName').value||'Комплект').trim().slice(0,24)||'Комплект';t.c1=$('kitColor1').value;t.c2=$('kitColor2').value;t.pat=clamp(+$('kitPattern').value||0,0,4);settings.activeFormTemplate=kitEditorIndex;settings.useCustomForm=true;save();cbRenderKitEditor();},
 kitUse(){settings.activeFormTemplate=kitEditorIndex;settings.useCustomForm=!settings.useCustomForm;save();if(state==='menu')enterMenuScene();cbRenderKitEditor();},
 async clearRecords(){if(!(await cbConfirm('Очистить историю матчей на этом устройстве?')))return;settings.localRecords=[];save();window.CowballModules?.ut?.render?.();}
});
// Add accessibility tab buttons and immediate application.
cbApplyAccess();
// Keep settings resets from destroying a custom shirt or a local record archive.
const _cbResetSettings=ACT.resetsettings;ACT.resetsettings=async function(){if(!(await cbConfirm('Сбросить все настройки игры? Прогресс, турниры, клуб, формы и локальные рекорды останутся.')))return;const keep=['myTeam','wins','played','goals','tutDone','trophies','trophyCabinet','career','comp','utData','kitTemplates','activeFormTemplate','useCustomForm','localRecords'];Object.keys(DEF).forEach(k=>{if(!keep.includes(k))settings[k]= k==='btnSizesV80' ? Object.assign({},DEF.btnSizesV80) : DEF[k];});save();applyControlsLayout();applyRes();applyGfxQuality();buildStands();applyVisualFilters();applyEnv(settings.tod,settings.weather);cbApplyAccess();renderSettings();};
// Make forms editor available through the wardrobe without changing the original screen navigation.
$('replayTag').insertAdjacentHTML('beforeend','');
// Camera sliders update continuously, but never allocate 3D objects in the render loop.
document.addEventListener('input',e=>{const type=e.target&&e.target.dataset&&e.target.dataset.photo;if(!type||!featureModalState)return;const target=featureModalState.kind==='photo'?photoModeState:replayCamState;target[type]=+e.target.value;const id=type==='angle'?'cbAngleVal':type==='distance'?'cbDistVal':'cbHeightVal',span=$(id);if(span)span.textContent=type==='angle'?target[type]+'°':String(target[type]);});


// ===== Ultimate Team Exchange v13: backward-compatible local economy + localization =====
const UTX_LANGS={ru:'Русский',en:'English',fr:'Français',es:'Español',tr:'Türkçe',az:'Azərbaycanca'};
const UTX_LOCALES={ru:'ru-RU',en:'en-GB',fr:'fr-FR',es:'es-ES',tr:'tr-TR',az:'az-AZ'};
const UTX_ROWS=[
 ['Настройки','Settings','Paramètres','Ajustes','Ayarlar','Parametrlər'],['Готово','Done','Terminé','Listo','Bitti','Hazır'],['Язык','Language','Langue','Idioma','Dil','Dil'],['Вкл','On','Activé','Activado','Açık','Açıq'],['Выкл','Off','Désactivé','Desactivado','Kapalı','Söndürülüb'],['СИНИЕ','BLUES','BLEUS','AZULES','MAVİLER','MAVİLƏR'],['КРАСНЫЕ','REDS','ROUGES','ROJOS','KIRMIZILAR','QIRMIZILAR'],['ВПЕРЁД!','GO!','ALLEZ !','¡VAMOS!','HADİ!','İRƏLİ!'],['Полное время','Full Time','Fin du match','Final del partido','Maç sonu','Matçın sonu']
];
const UTX_DICT=Object.fromEntries(UTX_ROWS.map(r=>[r[0],r.slice(1)]));

function utxLang(){return ['ru','en','fr','es','tr','az'].indexOf(settings.lang||'ru')+0;}
function utxT(s){const a=UTX_DICT[s];return a?(settings.lang==='ru'?s:a[utxLang()-1]||s):s;}
function utxLocale(){return UTX_LOCALES[settings.lang]||'ru-RU';}
function utxDate(ts){try{return new Intl.DateTimeFormat(utxLocale(),{dateStyle:'short',timeStyle:'short'}).format(new Date(ts));}catch(e){return new Date(ts).toLocaleString();}}
const UTX_STATIC=new MutationObserver(entries=>{const roots=new Set();for(const e of entries){const el=e.target.nodeType===1?e.target:e.target.parentElement,root=el?.closest?.('.scr');if(root)roots.add(root);}roots.forEach(root=>utxTranslateDOM(root));});let UTX_BUSY=false;
const UTX_FROM=Object.assign(Object.create(null), Object.fromEntries(UTX_ROWS.flatMap(r=>r.slice(1).map(v=>[v,r[0]]))));
const UTX_PARTIAL_KEYS=new Set(['СИНИЕ','КРАСНЫЕ']);const UTX_PARTIAL_ROWS=UTX_ROWS.filter(r=>UTX_PARTIAL_KEYS.has(r[0])).sort((a,b)=>b[0].length-a[0].length);
let UTX_PARTIAL_TRANSLATED=[];
function utxRebuildPartialCache(){UTX_PARTIAL_ROWS.sort((a,b)=>b[0].length-a[0].length);UTX_PARTIAL_TRANSLATED=UTX_PARTIAL_ROWS.flatMap(r=>r.slice(1).map(v=>({v,src:r[0]}))).filter(x=>x.v&&x.v!==x.src).sort((a,b)=>b.v.length-a.v.length);}
function utxMergeDictV74(rows, partialKeys){
  if(Array.isArray(rows)){
    for(let i=0;i<rows.length;i++){
      const r=rows[i]; if(!r||!r[0]) continue;
      if(!UTX_DICT[r[0]]){ UTX_ROWS.push(r); UTX_DICT[r[0]]=r.slice(1); for(let k=1;k<r.length;k++){ if(r[k]) UTX_FROM[r[k]]=r[0]; } }
    }
  }
  if(Array.isArray(partialKeys)){
    for(let i=0;i<partialKeys.length;i++) UTX_PARTIAL_KEYS.add(partialKeys[i]);
    for(let i=0;i<UTX_ROWS.length;i++){
      const r=UTX_ROWS[i];
      if(UTX_PARTIAL_KEYS.has(r[0])&&!UTX_PARTIAL_ROWS.some(x=>x[0]===r[0])) UTX_PARTIAL_ROWS.push(r);
    }
  }
  utxRebuildPartialCache();
}
utxRebuildPartialCache();
const UTX_SKIP_TEXT_RE=/^[0-9:.,\s/%×+−–—•()[\]🪙⚽🏆⚡🥛🔔❄💨🎯🎮🔥🛡⚖🗺🏟📺▶Ⅱ]+$/u;
function utxTranslateText(raw){const trim=raw.trim();if(!trim||UTX_SKIP_TEXT_RE.test(trim))return raw;const src=UTX_FROM[trim]||trim;if(UTX_DICT[src]){const target=settings.lang==='ru'?src:UTX_DICT[src][utxLang()-1]||src;return raw.replace(trim,target);}let text=trim;for(let i=0;i<UTX_PARTIAL_TRANSLATED.length;i++){const x=UTX_PARTIAL_TRANSLATED[i];if(text.includes(x.v))text=text.split(x.v).join(x.src);}if(settings.lang!=='ru'){const li=utxLang();for(let i=0;i<UTX_PARTIAL_ROWS.length;i++){const r=UTX_PARTIAL_ROWS[i],v=r[0],target=r[li];if(text.includes(v)&&target)text=text.split(v).join(target);}}return raw.replace(trim,text);}
function utxTranslateDOM(root=document){if(UTX_BUSY||!root)return;UTX_BUSY=true;try{const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){const translated=utxTranslateText(n.nodeValue);if(translated!==n.nodeValue)n.nodeValue=translated;}if(root.querySelectorAll)root.querySelectorAll('input[placeholder],input[aria-label],button[aria-label],select[aria-label], [title]').forEach(el=>['placeholder','aria-label','title'].forEach(a=>{const v=el.getAttribute(a);if(v){const translated=utxTranslateText(v);if(translated!==v)el.setAttribute(a,translated);}}));}finally{UTX_BUSY=false;}}
function utxTranslateAll(){document.querySelectorAll('.scr').forEach(el=>utxTranslateDOM(el));['tacOv','cbFeatureModal','utReveal','penui','penhud','banner','commentary','center','hud','tbtns','skipTag','replayTag','pName'].forEach(id=>{const el=document.getElementById(id);if(el)utxTranslateDOM(el);});}
function utxApplyLanguage(){try{document.documentElement.lang=settings.lang||'ru';if(window.applyTeamNames)window.applyTeamNames();utxTranslateAll();}catch (e) { window.__cbLog && window.__cbLog(e); }if(screen==='ut')window.CowballModules?.ut?.render?.();if(screen==='settings')renderSettings();if(screen==='home')renderHome();}

// Locale selector lives cleanly inside the Gameplay settings tab instead of the modal header.
const UTX_PREV_SETTINGS=renderSettings;
renderSettings=function(){
  UTX_PREV_SETTINGS();
  const body=$('setBody'), cur=SET_TABS[setTab];
  if(body && cur && cur.id==='game'){
    const old=$('langSetting'); if(old)old.remove();
    const langHtml=`<div id="langSetting" class="opt utxLangOpt"><div class="utxLangRow"><label for="gameLanguage">${utxT('Язык')}</label><select id="gameLanguage">${Object.entries(UTX_LANGS).map(([k,v])=>`<option value="${k}" ${settings.lang===k?'selected':''}>${v}</option>`).join('')}</select><div class="lflags">${Object.entries(UTX_LANGS).map(([k,v])=>`<button type="button" class="lf ${settings.lang===k?'on':''}" onclick="var s=document.getElementById('gameLanguage');document.querySelectorAll('.lf').forEach(function(x){x.classList.toggle('on',x===this)},this);s.value='${k}';s.dispatchEvent(new Event('change',{bubbles:true}))">${({ru:'🇷🇺',en:'🇬🇧',fr:'🇫🇷',es:'🇪🇸',tr:'🇹🇷',az:'🇦🇿'})[k]} <span>${v}</span></button>`).join('')}</div></div></div>`;
    body.insertAdjacentHTML('afterbegin',langHtml);
  }
  utxTranslateDOM($('sc-settings'));
};

function utxTranslateWholeDOM(){utxTranslateDOM(document);}
// Observe only UI screens, never the live HUD or 3D loop, so localization stays lightweight.
['sc-home','sc-tours','sc-teams','sc-hub','sc-settings','sc-ward','sc-ut','sc-end'].forEach(id=>{const el=document.getElementById(id);if(el)UTX_STATIC.observe(el,{childList:true,subtree:true});});
// These compact overlays are updated during live play; observe insertions only so language stays live
// without scanning the entire interface every animation frame.
const UTX_NUMERIC_SKIP_IDS=new Set(['tm','s0','s1','fps','replayTimeV57']);
const UTX_DYNAMIC_OBS_V26=new MutationObserver(records=>{
 if(UTX_BUSY)return;const roots=new Set();
 records.forEach(r=>{const el=r.target.nodeType===1?r.target:r.target.parentElement;if(el&&UTX_NUMERIC_SKIP_IDS.has(el.id))return;if(el&&el.nodeType===1&&r.addedNodes&&r.addedNodes.length){roots.add(el);return;}const root=el&&el.closest?el.closest('#hud,#banner,#commentary,#center,#penui,#penhud,#replayTag,#skipTag,#pName,#tbtns'):null;if(root)roots.add(root);});
 roots.forEach(root=>utxTranslateDOM(root));
});
['hud','banner','commentary','center','penui','penhud','replayTag','skipTag','pName','tbtns'].forEach(id=>{const el=document.getElementById(id);if(el)UTX_DYNAMIC_OBS_V26.observe(el,{childList:true,subtree:true});});
utxTranslateAll();
const UTX_OLD_BUILD_MATCH=buildMatch;buildMatch=function(cfg){UTX_OLD_BUILD_MATCH(cfg);if(cfg&&cfg.utManaged){const _u=window.CowballModules?.ut?.getState?.();const a=$('nA');if(a&&_u)a.textContent=(_u.badge||'🐮')+' '+String(_u.name||'CLUB').slice(0,12);}};
document.addEventListener('change',e=>{if(e.target&&e.target.id==='gameLanguage'){const v=e.target.value;if(UTX_LANGS[v]){settings.lang=v;save();utxApplyLanguage();}}});
// Keep resolution sharp (100%+); adaptive tier controls LOD, shadow cadence and particles instead of downscaling.
settings.res=clamp(Number(settings.res)||100,100,150);save();

// ================== Главный цикл ==================
let last = performance.now(), lastRender = 0, fpsAvg = 60, msAvg = 16.67, fpsT = 0, lowT = 0, highT = 0, prevNow = performance.now();
function _applyAutoPerfTierV59(tier) {
  _autoPerfTierV59 = tier;
  _autoLodTierV62 = Math.min(2, tier);
  renderScale = 1;
  {
    const dr = !isPostFXEnabledV80() ? 1 : (tier === 0 ? 1 : tier === 1 ? 0.94 : tier === 2 ? 0.90 : 0.85);
    if (dr !== _dynResV76) { _dynResV76 = dr; try { const fx = renderer.__cowballPostFXV36; if (fx && fx.resize) fx.resize(); } catch (_) {} }
  }
  const qLvl = gfxLevel();
  if (grassShaderUniformsV61 && grassShaderUniformsV61.uShaderTier) {
    grassShaderUniformsV61.uShaderTier.value = (!__cbIsSoftwareGl && !IS_TOUCH && (qLvl === 'high' || qLvl === 'ultra') && !settings.powerSave && tier === 0) ? 1.0 : 0.0;
  }
  if (cbSkyUniformsV64 && cbSkyUniformsV64.uFastMode) {
    cbSkyUniformsV64.uFastMode.value = (IS_TOUCH || qLvl === 'low' || qLvl === 'med' || tier >= 1) ? 1.0 : 0.0;
  }
  _autoShadowRateV59 = tier === 0 ? 0 : tier === 1 ? 1 : tier === 2 ? 2 : 4;
  _autoCrowdMulV59 = tier === 0 ? 1 : tier === 1 ? 1.5 : tier === 2 ? 2 : 3;
  const nextPart = tier === 0 ? 1 : tier === 1 ? 0.85 : tier === 2 ? 0.65 : 0.45;
  const partChanged = Math.abs(nextPart - _autoPartScaleV59) > 0.01;
  _autoPartScaleV59 = nextPart;
  if (partChanged && !__cbIsSoftwareGl) {
    const n = (effParts() === 2 ? 1 : 0.5) * clamp(settings.weatherIntensity / 100, 0, 1.5) * _autoPartScaleV59;
    rainGeo.setDrawRange(0, Math.floor(RAIN_N * 2 * n)); snowGeo.setDrawRange(0, Math.floor(SNOW_N * n));
  }
  document.documentElement.classList.toggle('lowfx', tier >= 3);
}
function adaptQuality(now, dt) {
  const instMs = clamp(now - prevNow, 1, 250); prevNow = now;
  const inst = 1000 / instMs;
  msAvg += (instMs - msAvg) * 0.08;
  fpsAvg += (inst - fpsAvg) * 0.08;
  fpsT += dt;
  if (fpsT >= 10) {
    const rf = Math.round(fpsAvg), rm = Number(msAvg.toFixed(1));
    if (settings.showFps) { const fpsEl = _uiElV57('fps'); if (fpsEl) fpsEl.textContent = `${rf} FPS · ${rm.toFixed(1)} мс`; }
    const slot = _perfTelemetryRingV62[_perfTelHeadV62];
    slot.fps = rf; slot.ms = rm;
    _perfTelHeadV62 = (_perfTelHeadV62 + 1) % _perfTelCapV62;
    if (_perfTelCountV62 < _perfTelCapV62) _perfTelCountV62++;
    if (typeof _perfTelemetrySinkV62 === 'function') { try { _perfTelemetrySinkV62(rf, rm); } catch (_) {} }
    fpsT = 0;
  }
  if (!settings.dynamicRes) {
    lowT = highT = 0;
    if (_autoPerfTierV59 !== 0) _applyAutoPerfTierV59(0);
    return;
  }
  if (state === 'paused' || state === 'menu') return;
  const target = Number(settings.fpsCap) > 0 ? Number(settings.fpsCap) : 60;
  const budgetMs = 1000 / target;
  if (msAvg > budgetMs * 1.35 || fpsAvg < target * 0.74) { lowT += dt; highT = 0; }
  else if (msAvg < budgetMs * 0.96 && fpsAvg > target - 4) { highT += dt; lowT = 0; }
  else { lowT = Math.max(0, lowT - dt * 0.4); highT = Math.max(0, highT - dt * 0.4); }
  if (lowT > 14 && _autoPerfTierV59 < 3) { lowT = 0; _applyAutoPerfTierV59(_autoPerfTierV59 + 1); }
  else if (highT > 120 && _autoPerfTierV59 > 0) { highT = 0; _applyAutoPerfTierV59(_autoPerfTierV59 - 1); }
}
let _fixedLoopV72 = null;
function showToastV72(msg) {
  let el = document.getElementById('cbToastV72');
  if (!el) {
    el = document.createElement('div');
    el.id = 'cbToastV72';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = String(msg || '');
  el.classList.add('on');
  clearTimeout(showToastV72.timer);
  showToastV72.timer = setTimeout(() => el.classList.remove('on'), 2400);
}
function attachModulesV72() {
  const mods = window.CowballModules;
  if (!mods || mods._coreAttachedV72) return;
  mods._coreAttachedV72 = true;
  if (typeof mods.createFixedLoop === 'function' && !_fixedLoopV72) {
    _fixedLoopV72 = mods.createFixedLoop(1 / 60);
  }
  mods.attachCore?.({
    getSettings: () => settings,
    saveSettings: () => save(),
    getTeams: () => TEAMS,
    teamById: id => teamById(id),
    registerCustomClubInTeams: club => registerCustomClubInTeams(club),
    unregisterCustomClubFromTeams: id => unregisterCustomClubFromTeams(id),
    setScreen: name => setScreen(name),
    showScreen: name => show(name),
    goHome: () => goHome(),
    enterHub: () => enterHub(),
    openTeams: (flow, compType) => openTeams(flow, compType),
    launchMatch: cfg => launchMatch(cfg),
    startMatchNow: cfg => startMatchNow(cfg),
    newComp: (type, teamId, customSpec) => newComp(type, teamId, customSpec),
    getComp: () => comp,
    setComp: c => { comp = c; },
    openFeatureModal: (id, title, html) => cbOpenModal(id, title, html),
    closeFeatureModal: () => cbCloseModal(),
    alertDialog: msg => { CowballDialog.alert(msg); },
    promptDialog: (msg, def) => CowballDialog.prompt(msg, def),
    toast: msg => showToastV72(msg),
    translate: s => utxT(s),
    translateDom: el => utxTranslateDOM(el),
    locale: () => utxLocale(),
    esc: s => cbEsc(s),
    hex: n => hex(n),
    getState: () => state,
    getMatchCfg: () => matchCfg,
    getCows: () => cows,
    applyEnv: (tod, weather) => applyEnv(tod, weather),
    applyVisualFilters: () => applyVisualFilters(),
    renderHome: () => renderHome(),
    playReplayCode: code => playReplayCode(code),
    getLastReplayCode: () => getLastReplayCode(),
  });
  if (mods.i18nDict && Array.isArray(mods.i18nDict.UTX_FULL_ROWS)) {
    utxMergeDictV74(mods.i18nDict.UTX_FULL_ROWS, mods.i18nDict.UTX_PARTIAL_KEYS_LIST);
    if (settings.lang && settings.lang !== 'ru') utxTranslateAll();
  }
  mods.attachNetHooks?.({
    getCore: () => mods.core || null,
    getState: () => state,
    getScreen: () => screen,
    getMatchCfg: () => matchCfg,
    getScore: () => score,
    setScore: sc => { score = sc; },
    getTimeLeft: () => timeLeft,
    setTimeLeft: tl => { timeLeft = tl; },
    getIntroT: () => introT,
    setIntroT: v => { introT = v; },
    getIntroFull: () => introFull,
    setIntroFull: v => { introFull = v; },
    addClock: dt => { clock += dt; },
    getCows: () => cows,
    getBall: () => ball,
    getPlayers: () => players,
    setActive: (p, c) => setActive(p, c),
    gatherLocal: p => gather(p),
    getBannerHtml: () => bannerEl()?.innerHTML || '',
    setBannerHtml: html => { const b = bannerEl(); if (b) b.innerHTML = html; },
    getCenterText: () => setCenter.last || '',
    setCenterText: text => setCenter(text),
    setGameState: s => setState(s),
    startMatchDirect: cfg => startMatchNow(cfg),
    beginOutroDirect: () => beginOutro(),
    clearParticles: () => clearParticles(),
    applyUIState: () => applyUIState(),
    goalInNet: dt => ballInNet(dt),
    spawnFirework: (x, y, z, color) => spawnFirework(x, y, z, color),
    burstConfetti: color => burstConfetti(color),
    goalFlash: () => goalFlash(),
    addShake: v => addShake(v),
    getSideTeam: () => sideTeam,
    dBall: c => dBall(c),
    sPan: x => sPan(x),
    setGoalState: t => { lastScorer = t; goalT = 0; goalFx = 0; setState('goal'); },
    getGoalTimers: () => ({ goalT, goalFx }),
    setGoalTimers: (gt, gf) => { goalT = gt; goalFx = gf; },
    sfxGoal: p => SFX.goal(p),
    stopMusic: () => Audio_.music.stop(),
    getOptList: key => { for (const t of SET_TABS) { const it = t.items.find(x => x.k === key); if (it?.opts) return it.opts; } return []; },
    toMenu: () => goHome(),
  });
}
function loop(now) {
  if (document.hidden) { _fixedLoopV72?.reset(); last = now; lastRender = now; prevNow = now; requestAnimationFrame(loop); return; }
  const fmElLoop = _uiElV57('cbFeatureModal'), fmOpen = fmElLoop && !fmElLoop.classList.contains('hide');
  const opaqueMenuV57 = state === 'menu' && !['home', 'ward'].includes(screen) && !_uiElV57('tacOv') && !fmOpen;
  if (opaqueMenuV57 && _opaqueMenuRendered) {
    _fixedLoopV72?.reset(); last = now; prevNow = now;
    setTimeout(() => requestAnimationFrame(loop), 120);
    return;
  }
  const baseCap = opaqueMenuV57 ? 15 : ((state === 'menu' && !(settings.fpsCap && settings.fpsCap < 30)) ? 30 : settings.fpsCap);
  const cap = __cbIsSoftwareGl ? Math.min(baseCap || 30, 30) : baseCap;
  if (cap && now - lastRender < 1000 / cap - 2) { requestAnimationFrame(loop); return; }
  const wallDeltaMs = now - lastRender;
  lastRender = now;
  const elapsedSec = Math.max(0, (now - last) / 1000);
  const simElapsedSec = Math.min(elapsedSec, 0.036);
  const rawDt = (now - last) / 16.667;
  const dt = Math.min(1.25, Math.max(0.05, rawDt)); last = now;
  if (wallDeltaMs > 0 && wallDeltaMs < 1000 && window.CowballV2Hook && window.CowballV2Hook.onFrame) {
    window.CowballV2Hook.onFrame(wallDeltaMs);
  }
  pollPadPause();
  const worldFrozen = isWorldFrozenV73();
  const activeSim = state === 'pens' || (state === 'rule' && restartStateV17) || state === 'ready' || state === 'play' || state === 'goal' || state === 'replay' || state === 'outro';
  if (worldFrozen || !activeSim) {
    _fixedLoopV72?.reset();
    if (!worldFrozen && !activeSim) clock += dt;
    updateHUD(); syncScene(worldFrozen ? 0 : dt);
  } else if (_fixedLoopV72) {
    _fixedLoopV72.advance(simElapsedSec > 0 ? simElapsedSec : 1 / 60, stepSec => {
      const fDt = stepSec * 60;
      if (state === 'pens') stepPens(fDt);
      else if (state === 'rule' && restartStateV17) stepRestart(fDt);
      else if (state === 'ready' || state === 'play' || state === 'goal' || state === 'replay' || state === 'outro') stepGame(fDt);
    });
    updateHUD(); syncScene(dt);
  } else {
    if (state === 'pens') stepPens(dt);
    else if (state === 'rule' && restartStateV17) stepRestart(dt);
    else if (state === 'ready' || state === 'play' || state === 'goal' || state === 'replay' || state === 'outro') stepGame(dt);
    updateHUD(); syncScene(dt);
  }
  if (!opaqueMenuV57 && !worldFrozen) {
    const fpsNow = Number.isFinite(fpsAvg) ? fpsAvg : 60;
    const glv = gfxLevel();
    const autoEv = (fpsNow < 32 ? 6 : fpsNow < 45 ? 4 : glv === 'ultra' ? 3 : glv === 'high' ? 3 : glv === 'med' ? 4 : 6) + _autoShadowRateV59;
    const baseEv = Number(settings.shadowRate) > 0 ? Number(settings.shadowRate) : autoEv;
    const ev = state === 'menu' ? baseEv * 4 : baseEv;
    shadowTick = (shadowTick + 1) % ev; if (shadowTick === 0 && renderer.shadowMap.enabled) renderer.shadowMap.needsUpdate = true;
  }
  renderer.render(scene, camera);
  if (opaqueMenuV57) _opaqueMenuRendered = true;
  else { _opaqueMenuRendered = false; if (!worldFrozen) adaptQuality(now, dt); }
  if (__cbIsSoftwareGl) {
    const glSw = renderer && renderer.getContext ? renderer.getContext() : null;
    if (glSw && typeof glSw.fenceSync === 'function') {
      const sync = glSw.fenceSync(glSw.SYNC_GPU_COMMANDS_COMPLETE, 0);
      glSw.flush();
      const pollSw = () => {
        const st = glSw.clientWaitSync(sync, 0, 0);
        if (st === glSw.ALREADY_SIGNALED || st === glSw.CONDITION_SATISFIED || st === glSw.WAIT_FAILED) {
          glSw.deleteSync(sync);
          setTimeout(() => requestAnimationFrame(loop), 68);
        } else {
          setTimeout(pollSw, 5);
        }
      };
      setTimeout(pollSw, 5);
    } else {
      setTimeout(() => requestAnimationFrame(loop), 75);
    }
  } else {
    requestAnimationFrame(loop);
  }
}

// ================== Запуск ==================

document.addEventListener('click', e => {
  const b = e.target.closest ? e.target.closest('[data-a]') : null; if (!b) return;
  if (screen) { const active=$('sc-'+screen); if(active) active.classList.add('cb-interacted'); }
  Audio_.init(); SFX.ui();
  const f = ACT[b.dataset.a] || (window.CowballModules && window.CowballModules.actions && window.CowballModules.actions[b.dataset.a]);
  if (f) f(b.dataset, b);
  syncMusic();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches && settings.uiAnim === 'full') { settings.uiAnim = 'reduced'; }

// v28: экран загрузки с реальным прогрессом — шаги init() идут по очереди, между ними браузер перерисовывает экран
const INIT_LBL_V28 = {
  ru: ['Подготовка движка', 'Строим стадион', 'Выводим команды на поле', 'Готовим меню'],
  en: ['Preparing engine', 'Building the stadium', 'Bringing teams out', 'Preparing the menu'],
  fr: ['Préparation du moteur', 'Construction du stade', 'Entrée des équipes', 'Préparation du menu'],
  es: ['Preparando el motor', 'Construyendo el estadio', 'Saliendo al campo', 'Preparando el menú'],
  tr: ['Motor hazırlanıyor', 'Stadyum kuruluyor', 'Takımlar sahaya çıkıyor', 'Menü hazırlanıyor'],
  az: ['Mühərrik hazırlanır', 'Stadion qurulur', 'Komandalar meydana çıxır', 'Menyu hazırlanır']
};
function initStepV28(pct, idx) {
  const sp = document.getElementById('splash');
  if (sp) {
    const L = INIT_LBL_V28[settings.lang] || INIT_LBL_V28.ru;
    sp.innerHTML = '<div class="spw"><div class="spt">COW<em>BALL</em></div><div class="spbar"><i style="width:' + pct + '%"></i></div><small>' + L[idx] + ' · ' + pct + '%</small></div>';
  }
  return new Promise(res => { let done = false; const f = () => { if (!done) { done = true; res(); } }; requestAnimationFrame(() => setTimeout(f, 0)); setTimeout(f, 80); });
}
async function init() {
 try {
  const autostart = new URLSearchParams(location.search).get('autostart') === '1';
  document.body.dataset.rawState = 'menu';
  document.body.dataset.state = 'title';
  await initStepV28(5, 0); resizeGL(); window.addEventListener('resize', () => { resizeGL(); applyControlsLayout(); applyUIState(); });
  applyControlsLayout(); bindInput(); setBallStyle(settings.ballStyle);
  applyVisualFilters(); camera.fov = settings.cameraFov; camera.updateProjectionMatrix();
  await initStepV28(30, 1); buildStands(); cbInstallFieldStageV19(); applyEnv(settings.tod, settings.weather);
  if (settings.comp && settings.comp.done) { settings.comp = null; }
  await initStepV28(70, 2); enterMenuScene();
  if (!__cbIsSoftwareGl && typeof renderer.compile === 'function') { try { renderer.compile(scene, camera); } catch (_) {} }
  await initStepV28(92, 3);
  if (window.CowballModules?.ready) attachModulesV72();
  else window.addEventListener('cowball-modules-ready', attachModulesV72, { once: true });
  try { syncScene(0); renderer.render(scene, camera); } catch (_) {}
  resizeGL._sceneReady = true;
  renderHome();
  const sp = $('splash'); if (sp && sp.parentNode) sp.parentNode.removeChild(sp);
  if (autostart) {
    const tA = teamById(settings.myTeam) || TEAMS[0];
    const tB = TEAMS.find(t => t.id !== tA.id) || TEAMS[1];
    settings.tutDone = true;
    setScreen(null);
    startMatch({ tA, tB, size: settings.size || 5, versus: false, ko: false, comp: false, noTactics: true, skipIntro: true });
    applyUIState();
  } else {
    show('home');
  }
  requestAnimationFrame(loop);
  if (window.__TEST) window.__cowball = { settings, ACT, get state() { return state; }, cows, pens, openTeams, teamGo, get comp() { return comp; }, setComp(c) { comp = c; }, renderHub, finishComp, enterHub, renderHome, show, get screen() { return screen; }, get ut() { return window.CowballModules?.ut?.getState?.(); }, renderUT: () => window.CowballModules?.ut?.render?.(), utOpenPack: p => window.CowballModules?.ut?.actions?.utPack?.({ v: p }), utAutoLineup: () => window.CowballModules?.ut?.utAutoLineup?.(), renderer, scene, camera, ball, wx, wz, onSettingChanged, applyEnv, applyGfxQuality, syncScene, updateParticles, rainLines, grass3DV68, patchPlane, snowCover, atmoFxV68, cbPitchWearV68 };
 } catch (e) { setTimeout(() => { throw e; }, 0); }
}

// ================== Cowball Matchday — реалистичный звук и церемонии ==================
// Новые настройки используют тот же объект настроек и существующее сохранение localStorage.
['vBall','vWhistle','vSteps','vGoal'].forEach(k => {
  const v = Number(settings[k]); settings[k] = Number.isFinite(v) ? clamp(v, 0, 100) : (DEF[k] || 0);
});
['stadiumSound','anthemEnabled','cartoonSounds','realisticCamera'].forEach(k => {
  if (typeof settings[k] !== 'boolean') settings[k] = !!DEF[k];
});
const _sndTab = SET_TABS.find(t => t.id === 'snd');
if (_sndTab) {
  _sndTab.items.unshift(
    { k:'stadiumSound', label:'Звуки стадиона', opts:onoff },
    { k:'anthemEnabled', label:'Гимны перед матчем', opts:onoff },
    { k:'cartoonSounds', label:'Мультяшные звуки', opts:onoff },
    { k:'vBall', label:'Удары и отскоки', type:'slider', min:0, max:100, fmt:v=>v+'%' },
    { k:'vWhistle', label:'Свисток судьи', type:'slider', min:0, max:100, fmt:v=>v+'%' },
    { k:'vSteps', label:'Шаги и дыхание', type:'slider', min:0, max:100, fmt:v=>v+'%' },
    { k:'vGoal', label:'Гол и реакции', type:'slider', min:0, max:100, fmt:v=>v+'%' }
  );
}
const _camTabReal = SET_TABS.find(t => t.id === 'camera');
if (_camTabReal && !_camTabReal.items.some(x => x.k === 'realisticCamera')) _camTabReal.items.unshift({ k:'realisticCamera', label:'Реалистичная камера церемоний', opts:onoff });
const _renderSettingsReal = renderSettings;
renderSettings = function() { _renderSettingsReal(); };

// Свой небольшой WebAudio-слой даёт более сухие и реалистичные переходные звуки.
const RealSnd = (() => {
  let ctx = null, master = null, crowdOsc = null, crowdGain = null;
  const r = (a,b)=>a+_fxRandV72()*(b-a);
  const normVol = (key, fallback=70) => clamp((Number(settings[key] ?? fallback) / 100) * (Number(settings.vSfx ?? 85) / 100) * (Number(settings.vMaster ?? 80) / 100), 0, 1);
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(()=>{}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try {
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
      const n = Math.floor(ctx.sampleRate * 1.6), b=ctx.createBuffer(1,n,ctx.sampleRate), d=b.getChannelData(0); let z=0;
      for(let i=0;i<n;i++){z=(z+0.018*(_fxRandV72()*2-1))/1.018;d[i]=z*4.2;}
      const src=ctx.createBufferSource(); src.buffer=b; src.loop=true;
      const bp=ctx.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=430; bp.Q.value=.45;
      crowdGain=ctx.createGain(); crowdGain.gain.value=0; src.connect(bp);bp.connect(crowdGain);crowdGain.connect(master);src.start();
    } catch(e) { ctx=null; }
  }
  function route(node, pan=0, key='vBall', amp=1, wet=false) {
    if (!ctx || !master) return;
    const g=ctx.createGain(); const cp = (typeof camera!=='undefined' && camera.position) ? camera.position : null; const sx=(clamp(pan,-.8,.8)/.8)*20; const dist=cp ? Math.hypot(sx-cp.x, 1.0-cp.y, -cp.z) : 10; const attenuation=1/(1+Math.max(0,dist)*.025); g.gain.value=normVol(key)*amp*attenuation;
    let n=node; if (ctx.createStereoPanner) { const p=ctx.createStereoPanner(); p.pan.value=clamp(pan-(cp?cp.x*.018:0),-1,1); n.connect(p); p.connect(g); } else n.connect(g);
    g.connect(master);
    if (wet) { const d=ctx.createDelay(); d.delayTime.value=.055; const dg=ctx.createGain(); dg.gain.value=.09; g.connect(d);d.connect(dg);dg.connect(master); }
    return g;
  }
  let whiteNoiseBuf = null;
  function getNoiseBuffer() {
    if (!ctx) return null;
    if (whiteNoiseBuf && whiteNoiseBuf.sampleRate === ctx.sampleRate) return whiteNoiseBuf;
    const len = ctx.sampleRate;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = _fxRandV72() * 2 - 1;
    whiteNoiseBuf = buf;
    return buf;
  }
  function noise(dur, amp, cutoff, type='bandpass', pan=0, key='vBall', q=.8, freq=0) {
    if (!ctx) return; const t=ctx.currentTime, b=getNoiseBuffer(); if (!b) return;
    const src=ctx.createBufferSource();src.buffer=b;src.loop=true;const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=cutoff;f.Q.value=q;
    const g=ctx.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(Math.max(.0002,amp),t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    src.connect(f);f.connect(g); route(g,pan,key,1,true);src.start(t, _fxRandV72()*0.6, dur+.01);
  }
  function tone(f0,f1,dur,amp,pan=0,key='vBall',wave='sine',detune=0) {
    if (!ctx) return; const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type=wave;o.frequency.setValueAtTime(f0,t);o.detune.value=detune;
    if(f0!==f1)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);route(g,pan,key,1,true);o.start(t);o.stop(t+dur+.02);
  }
  function hit(power,pan,hard=false) {
    if(!ctx)return; const p=clamp(Number(power)||.4,.15,1), v=(hard?.2:.12)+p*(hard?.29:.17);
    noise(hard?.075:.048,v,hard?1250:820,'bandpass',pan,'vBall',.75);
    tone(hard?105:88,hard?42:46,hard?.12:.075,.08+p*.16,pan,'vBall','sine');
    noise(.018,.05+p*.045,2600,'highpass',pan,'vBall',.7);
  }
  function whistle(len=.45, pan=0) {
    if(!ctx)return; const dur=clamp(len,.18,1.5), t=ctx.currentTime;
    // Воздушный свисток с лёгкой модуляцией, не электронный бип.
    noise(dur,.10,2850,'bandpass',pan,'vWhistle',2.6);
    const o=ctx.createOscillator(), l=ctx.createOscillator(), lg=ctx.createGain(), g=ctx.createGain();
    o.type='sine';o.frequency.value=2650;l.frequency.value=7.2;lg.gain.value=42;l.connect(lg);lg.connect(o.frequency);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(normVol('vWhistle')*.11,t+.025);g.gain.setValueAtTime(normVol('vWhistle')*.11,t+dur*.76);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);route(g,pan,'vWhistle',.8,true);o.start(t);l.start(t);o.stop(t+dur+.02);l.stop(t+dur+.02);
  }
  function goalCry(pan=0) {
    if(!ctx)return;
    // Короткий многослойный крик/рев: низкий тон, среднечастотная толпа и мягкий верх без клиппинга.
    noise(.95,.15,850,'bandpass',pan,'vGoal',.72); noise(1.12,.105,1380,'bandpass',pan,'vGoal',.55); noise(.9,.085,480,'lowpass',pan,'vGoal',.82);
    tone(215,145,.92,.075,pan,'vGoal','sawtooth'); tone(560,370,.66,.032,pan,'vGoal','triangle',-6);
  }
  function net(pan=0,speed=4) { const v=clamp((speed||4)/18,.2,1); noise(.22,.05+v*.07,850,'bandpass',pan,'vBall',1.1); noise(.12,.04,1300,'lowpass',pan,'vBall',.8); }
  function crowd(level=0) {
    if (!ctx || !crowdGain) return; const t=ctx.currentTime;
    const target = settings.stadiumSound ? (level<=0?0:(.012+.105*clamp(level,0,1)) * (Number(settings.vCrowd||0)/100) * (Number(settings.vMaster||0)/100)) : 0;
    crowdGain.gain.cancelScheduledValues(t); crowdGain.gain.setTargetAtTime(target,t,.7);
  }
  function anthem() {
    if(!ctx || !settings.anthemEnabled)return;
    // Короткая последовательная фанфарная фраза с мягким медным тембром.
    const melody=[196,247,294,247,220,262,330,294,196,247,294,392];
    melody.forEach((f,i)=>{
      const t=ctx.currentTime+i*.24,o=ctx.createOscillator(),lp=ctx.createBiquadFilter(),g=ctx.createGain();
      o.type='triangle';o.frequency.value=f;lp.type='lowpass';lp.frequency.value=1250;g.gain.setValueAtTime(.0001,t);
      g.gain.linearRampToValueAtTime(normVol('vGoal')*.075,t+.025);g.gain.setValueAtTime(normVol('vGoal')*.075,t+.14);g.gain.exponentialRampToValueAtTime(.0001,t+.23);
      o.connect(lp);lp.connect(g);route(g,0,'vGoal',.8,true);o.start(t);o.stop(t+.25);
    });
  }
  function hand(pan=0) { noise(.055,.035,620,'lowpass',pan,'vSteps',.8); }
  function step(pan=0,run=.5) { const k=clamp(run,.2,1); noise(.043,.03+k*.045,340+k*130,'lowpass',pan,'vSteps',.65); tone(82+k*18,48,.05,.025+k*.025,pan,'vSteps','sine'); }
  function breath(pan=0,run=.7) { const k=clamp(run,.2,1); noise(.22,.018+k*.022,650,'bandpass',pan,'vSteps',.5); }
  function crowdCheer(level=.45,dur=2.5) { crowd(Math.max(level,.45)); setTimeout(()=>{if(state!=='outro'&&state!=='goal'&&state!=='pens')crowd(.35);},Math.min(6000,dur*1000)); }
  let _lastChantAt = 0;
  function chant(pan=0, level=.48) {
    if(!ctx || !settings.stadiumSound) return;
    const now = performance.now(); if(now - _lastChantAt < 2600) return; _lastChantAt = now;
    const t = ctx.currentTime, amp = normVol('vCrowd', 65) * clamp(level, .2, 1) * .042;
    if(amp <= .0002) return;
    [146.83, 185.00, 220.00].forEach((f, idx)=>{
      const o = ctx.createOscillator(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = idx === 0 ? 'sawtooth' : 'triangle'; o.frequency.setValueAtTime(f, t);
      bp.type = 'bandpass'; bp.frequency.setValueAtTime(520 + idx * 140, t); bp.Q.value = 1.4;
      g.gain.setValueAtTime(.0001, t);
      g.gain.linearRampToValueAtTime(amp, t + .35);
      g.gain.setValueAtTime(amp * .85, t + 1.3);
      g.gain.exponentialRampToValueAtTime(.0001, t + 2.15);
      o.connect(bp); bp.connect(g); route(g, pan, 'vCrowd', 1, true);
      o.start(t); o.stop(t + 2.2);
    });
    noise(1.9, amp * 1.4, 640, 'bandpass', pan, 'vCrowd', .75);
  }
  function gasp(pan=0) {
    if(!ctx || !settings.stadiumSound) return;
    const t = ctx.currentTime, amp = normVol('vCrowd', 65) * .095;
    if(amp <= .0002) return;
    const b = getNoiseBuffer(); if(!b) return;
    const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = b; src.loop = true;
    bp.type = 'bandpass'; bp.frequency.setValueAtTime(840, t); bp.frequency.exponentialRampToValueAtTime(340, t + .58); bp.Q.value = 1.9;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(amp, t + .07); g.gain.exponentialRampToValueAtTime(.0001, t + .65);
    src.connect(bp); bp.connect(g); route(g, pan, 'vCrowd', 1, true);
    src.start(t, _fxRandV72() * .4, .68);
  }
  return {init, hit, whistle, goalCry, net, crowd, anthem, hand, step, breath, crowdCheer, chant, gasp,
    click(pan=0,isBack=false){
      if(!ctx)return;
      if(isBack){tone(490,360,.055,.065,pan,'vSfx','sine');tone(740,560,.04,.025,pan,'vSfx','triangle');}
      else{tone(660,920,.048,.072,pan,'vSfx','sine');tone(1320,1760,.032,.024,pan,'vSfx','triangle');}
    },
    horn(){if(!ctx)return;tone(130.8,130.8,.85,.08,0,'vGoal','sawtooth');tone(196,196,.85,.065,0,'vGoal','triangle');tone(261.6,261.6,.8,.055,0,'vGoal','triangle');},
    bell(){if(!ctx)return;tone(880,874,.45,.075,0,'vSfx','sine');tone(1320,1312,.38,.05,0,'vSfx','sine');},
    post(pan=0){tone(460,380,.36,.12,pan,'vBall','triangle');tone(920,860,.28,.06,pan,'vBall','sine');noise(.065,.095,1450,'bandpass',pan,'vBall',1.2);},
    bounce(pan=0,impact=.3){tone(112,60,.085,.06+clamp(impact,.1,.6)*.14,pan,'vBall','sine');noise(.024,.04,480,'lowpass',pan,'vBall',.7);},
    bodyBump(pan=0,strength=.42){
      if(!ctx)return;
      const s=clamp(Number(strength)||.42,.12,.95);
      tone(96+s*22,42,.095,.055+s*.085,pan,'vBall','sine');
      noise(.055+s*.03,.04+s*.068,480+s*340,'bandpass',pan,'vBall',.88);
      noise(.036,.022+s*.032,1600,'bandpass',pan,'vSteps',.85);
    },
    stop(){if(crowdGain&&ctx){crowdGain.gain.setTargetAtTime(0,ctx.currentTime,.4);}}
  };
})();
const _audioInitReal = Audio_.init;
Audio_.init = function(){ try{_audioInitReal();}catch (e) { window.__cbLog && window.__cbLog(e); } RealSnd.init(); };
const _crowdAudioReal = Audio_.crowd;
Audio_.crowd = function(level){ try{_crowdAudioReal(settings.stadiumSound ? level : 0);}catch (e) { window.__cbLog && window.__cbLog(e); } RealSnd.crowd(settings.stadiumSound ? level : 0); };
const _swellAudioReal = Audio_.swell;
Audio_.swell = function(level,dur){ if(settings.stadiumSound){ try{_swellAudioReal(level,dur);}catch (e) { window.__cbLog && window.__cbLog(e); } RealSnd.crowdCheer(level,dur); } else { try{_crowdAudioReal(0);}catch (e) { window.__cbLog && window.__cbLog(e); } RealSnd.crowd(0); } };
// Переназначаем только звуковые события: физика и триггеры матча не меняются.
SFX.kick = (p,pan)=>RealSnd.hit(p,pan,true);
SFX.pass = (p,pan)=>RealSnd.hit(p,pan,false);
SFX.shot = (p,pan)=>RealSnd.hit(p,pan,true);
SFX.receive = pan=>{RealSnd.hit(.18,pan,false);};
SFX.footstep = (pan,run)=>RealSnd.step(pan,run);
SFX.breath = (pan,run)=>RealSnd.breath(pan,run);
SFX.glove = pan=>RealSnd.hit(.35,pan,false);
SFX.net = (pan,speed)=>RealSnd.net(pan,speed);
SFX.bodyHit = pan=>RealSnd.hit(.35,pan,false);
SFX.coinToss = ()=>RealSnd.click(0,false);
SFX.handshake = ()=>RealSnd.hand(0);
SFX.moo = (len,pitch,v,pan)=>{if(settings.cartoonSounds)RealSnd.breath(pan||0,.4);};
SFX.bzz = (len,v,pan)=>{if(settings.cartoonSounds)RealSnd.breath(pan||0,.3);};
SFX.creature = (kind,big,pan)=>{if(settings.cartoonSounds)RealSnd.breath(pan||0,big?.8:.4);};
SFX.whistle = len=>RealSnd.whistle(len||.45,0);
SFX.horn = ()=>RealSnd.horn();
SFX.post = pan=>RealSnd.post(pan||0);
SFX.save = pan=>RealSnd.hit(.28,pan||0,false);
SFX.cross = pan=>RealSnd.hit(.3,pan||0,false);
SFX.bounce = (pan,impact)=>RealSnd.bounce(pan||0,impact||.3);
SFX.tackle = pan=>RealSnd.hit(.32,pan||0,false);
SFX.goal = pan=>RealSnd.goalCry(pan||0);
SFX.pick = ()=>RealSnd.bell();
SFX.bell = ()=>RealSnd.bell();
SFX.ui = ()=>RealSnd.click(0,false);
SFX.back = ()=>RealSnd.click(0,true);
SFX.beep = final=>{ if(final)RealSnd.whistle(.23,0); else RealSnd.bell(); };
SFX.anthem = ()=>RealSnd.anthem();
SFX.kickoff = ()=>RealSnd.whistle(.42,0);
SFX.cheer = (a,d)=>{if(settings.stadiumSound)Audio_.swell(a||.4,d||2.5);};
SFX.ooh = (pan)=>{if(settings.stadiumSound){ RealSnd.gasp(pan||0); Audio_.swell(.28,1.1); }};
RealSnd.headTouch = function(pan=0){ RealSnd.hit(.22,pan,false); };
const _collideHeadAudioReal = collide;
collide = function(){
  let airborne=false, before=0, nearest=null;
  if(!ball.holder && (ball.h||0)>.45 && (ball.h||0)<1.2){
    before=Math.hypot(ball.vx,ball.vy);
    nearest=cows.find(c=>Math.hypot(ball.x-c.x,ball.y-c.y)<CR+BR+1)||null;
    airborne=!!nearest && before>1.4;
  }
  _collideHeadAudioReal();
  if(airborne && nearest && Math.abs(Math.hypot(ball.vx,ball.vy)-before)>.8) RealSnd.headTouch(sPan(ball.x));
};

// Небольшое добавление вращения обычному пасу; полёт, трение и перехваты остаются исходными.
const _kickBallReal = kickBall;
kickBall = function(c,dx,dy,power,kind,lift,customSpin){
  _kickBallReal(c,dx,dy,power,kind,lift,customSpin);
  if(kind==='pass' && !lift && typeof customSpin!=='number' && Math.hypot(ball.vx,ball.vy)>1){
    const side = ((c && (c.lk||0))%2 ? 1 : -1);
    ball.curve = clamp((ball.curve||0) + side * .0032 * Math.min(1,Math.hypot(ball.vx,ball.vy)/10),-.009,.009);
  }
};

// Шаги и дыхание звучат редко и только у управляемых коров, которые действительно ускоряются.
const _cowAnimExtraReal = cowAnimExtra;
cowAnimExtra = function(c,spd,dt){
  _cowAnimExtraReal(c,spd,dt);
  if(!c || state!=='play' || !c.ctrl || spd<2.35) { if(c){c.realStepT=0;c.realBreathT=0;} return; }
  c.realStepT=(c.realStepT||0)+dt; c.realBreathT=(c.realBreathT||0)+dt;
  if(c.realStepT>13){c.realStepT=0;RealSnd.step(sPan(c.x),clamp(spd/3.5,.3,1));}
  if(c.realBreathT>75){c.realBreathT=0;RealSnd.breath(sPan(c.x),clamp(spd/3.5,.3,1));}
};

// Небольшой кубок появляется только у капитана победителей и скрывается после церемонии.
function ensureOutroCupV16(c){
  if(!c||c.cupV16||!c.g)return;
  const group=new THREE.Group(),gold=new THREE.MeshLambertMaterial({color:0xf5c84b}),dark=new THREE.MeshLambertMaterial({color:0xc58d21});
  const bowl=new THREE.Mesh(new THREE.CylinderGeometry(.11,.19,.22,8),gold);bowl.position.y=.20;group.add(bowl);
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.055,.065,.16,8),dark);stem.position.y=.015;group.add(stem);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.14,.16,.07,8),gold);base.position.y=-.10;group.add(base);
  [-1,1].forEach(sign=>{const h=new THREE.Mesh(new THREE.TorusGeometry(.12,.025,5,10),gold);h.position.set(sign*.17,.22,0);h.rotation.z=sign*.55;group.add(h);});
  group.position.set(0,2.35,0);group.visible=false;c.g.add(group);c.cupV16=group;
}
// Церемония окончания: заминка, медленный сбор, рукопожатия, реакции, статистика и уход.
beginOutro = function(){
  cancelOutroTimersV50(); setCenter(''); assignLk();
  SFX.whistle(.52);
  outroTimerV50(()=>{if(state==='outro')SFX.whistle(.55);},650);
  outroTimerV50(()=>{if(state==='outro')SFX.whistle(1.05);},1320);
  Audio_.crowd(.5); ball.carrier=null; ball.holder=null; outroT=0; outroGreet=false; outroCheer=false;
  outroWinner=score[0]===score[1]?-1:(score[0]>score[1]?0:1);
  cows.forEach(c=>{c.ox=c.x;c.oy=c.y;c.outroStartX=c.x;c.outroStartY=c.y;c.faceAng=undefined;ensureOutroCupV16(c);if(c.cupV16)c.cupV16.visible=false;});
  resetInputs();setState('outro');
  const label=t=>`${t.nation?t.flag+' ':''}${t.name}`;
  const title=outroWinner<0?'НИЧЬЯ':'ФИНАЛЬНЫЙ СВИСТОК';
  const sub=outroWinner<0?'Обе команды набрали одинаково':`${label(sideTeam[outroWinner])} · ${score[outroWinner]>0?'ПОБЕДА':'МАТЧ ЗАВЕРШЁН'}`;
  bannerEl().innerHTML=`<div class="gb" style="--tc:${hex(outroWinner>=0?sideKit[outroWinner]:0xffffff)}"><div><div class="gt">${title}</div><div class="gs">${label(sideTeam[0])} ${score[0]} : ${score[1]} ${label(sideTeam[1])}<br>${sub}</div></div></div>`;
  introEv.outroStats=false;introEv.outroTunnel=false;introEv.outroGreeting=false;introEv.outroCelebration=false;
  RealSnd.crowd(.48);
};
stepOutro = function(dt){
  outroT += dt; const T=outroT, nByTeam=[cows.filter(c=>c.team===0).length,cows.filter(c=>c.team===1).length];
  outroGreet=T>=245&&T<360; outroCheer=T>=360&&outroWinner>=0&&T<575;
  if(T>18 && T<105) cows.forEach(c=>{ c.vx*=Math.pow(.90,dt); c.vy*=Math.pow(.90,dt); });
  cows.forEach(c=>{
    if(c.cupV16){c.cupV16.visible=!!(T>=360&&T<575&&outroWinner>=0&&c===celeb);if(c.cupV16.visible)c.cupV16.rotation.z=Math.sin(clock*.11)*.08;}
    const ox=c.x,oy=c.y,n=nByTeam[c.team],idx=c.lk||0;
    let tx,ty;const teamSide=c.team?1:-1,row=idx-(n-1)/2;
    if(T<260){
      const stage=ezs((T-28)/225), sx=c.outroStartX??c.ox??c.x, sy=c.outroStartY??c.oy??c.y;
      tx=lerp(sx,W/2+teamSide*48,stage);ty=lerp(sy,H/2+row*34,stage);
    } else if(T<360){tx=W/2+teamSide*48;ty=H/2+row*34;}
    else if(T<575){
      if(outroWinner===-1){tx=W/2+teamSide*52;ty=H/2+row*36;}
      else if(c.team===outroWinner){
        const winnerSide=c.team===0?-1:1, isCaptain=c===celeb;
        tx=W/2+winnerSide*(isCaptain?30:66+Math.abs(row)*5)+Math.sin(T*.025+idx)*2;
        ty=H/2+row*36+(isCaptain?0:Math.cos(T*.025+idx)*2);
      } else {tx=W/2+teamSide*124;ty=H/2+row*38;}
    } else {
      const f=ezs((T-575)/80),fromX=outroWinner>=0&&c.team===outroWinner?(c.team===0?-66:66):teamSide*124;
      tx=lerp(W/2+fromX,W/2+teamSide*96,f);
      ty=lerp(H/2+row*38,FY+FH+42+idx*4,f);
    }
    const smooth=1-Math.pow(.90,Math.max(.1,dt));c.x=lerp(c.x,tx,smooth);c.y=lerp(c.y,ty,smooth);c.vx=(c.x-ox)/Math.max(.001,dt);c.vy=(c.y-oy)/Math.max(.001,dt);
    c.faceAng=T<245 ? -Math.atan2(c.vy,c.vx) : (T<360 ? (c.team?Math.PI:0) : (outroWinner===c.team&&outroWinner>=0 ? -Math.PI/2 : Math.PI/2));
  });
  if(T>=245 && !introEv.outroGreeting){introEv.outroGreeting=true;bannerEl().innerHTML='';SFX.handshake();}
  if(T>=360 && outroWinner>=0 && !introEv.outroCelebration){introEv.outroCelebration=true;lastScorer=outroWinner;celeb=cows.find(c=>c.team===outroWinner&&c.role!=='gk')||cows.find(c=>c.team===outroWinner);goalT=0;goalFx=0;SFX.cheer(.8,4);}
  if(T>=400 && !introEv.outroStats){
    introEv.outroStats=true; const poss=stats.poss[0]+stats.poss[1]||1,p0=Math.round(stats.poss[0]/poss*100),p1=100-p0;
    const label=t=>`${t.nation?t.flag+' ':''}${t.name}`;
    bannerEl().innerHTML=`<div class="gb s"><div><div class="gt">ИТОГИ МАТЧА</div><div class="gs">${label(sideTeam[0])} ${score[0]} : ${score[1]} ${label(sideTeam[1])}<br>Удары ${stats.shots[0]} : ${stats.shots[1]} · В створ ${stats.on[0]} : ${stats.on[1]}<br>Пасы ${stats.pass[0]} : ${stats.pass[1]} · Владение ${p0}% : ${p1}%</div></div></div>`;
  }
  if(T>=575 && !introEv.outroTunnel){introEv.outroTunnel=true;bannerEl().innerHTML='<div class="gb s"><div><div class="gt">КОМАНДЫ УХОДЯТ В ТОННЕЛЬ</div><div class="gs">Финальный свисток · Cowball Stadium</div></div></div>';RealSnd.crowd(.18);}
  if(T>=665) finishMatchNow();
};

// Плавные телевизионные ракурсы; камера остаётся над полем/за его границей и синхронизирована с 3-актовым интро/аутро.
let _realCamPos=new THREE.Vector3(), _realCamLook=new THREE.Vector3(), _realTargetPV57=new THREE.Vector3(), _realTargetLV57=new THREE.Vector3(), _realCamReady=false;
const _syncSceneReal=syncScene;
syncScene=function(dt){
  _syncSceneReal(dt);
  if(!settings.realisticCamera){_realCamReady=false;return;}
  const inCeremony=(state==='ready'&&introFull)||state==='outro';
  if(!inCeremony){_realCamReady=false;return;}
  const f=fieldVisualScale||1;
  const clampCeremony=v=>{
    const padX=hx*f+2.2, padZ=hz*f+0.9;
    if(v.z>padZ) v.y=Math.max(v.y,9.8+Math.max(0,v.z-(padZ+5.0))*.65);
    if(v.z<-padZ) v.y=Math.max(v.y,13.6);
    if(Math.abs(v.x)>padX) v.y=Math.max(v.y,9.8+Math.max(0,Math.abs(v.x)-(padX+5.0))*.65);
  };
  let p,l;
  if(state==='ready'&&introFull){
    if(introT<0){
      const k=clamp((introT+SHOW)/SHOW,0,1),e=ezs(k),a=-1.05+1.05*e,r=15.5-2.0*e,h=17.5-4.0*e;
      p=[Math.sin(a)*r*f,h*(1+.18*(f-1)),clamp(Math.cos(a)*r,-hz+2.2,hz-1.6)*f];
      l=[0,.9+.5*e,-1.5*f];
    } else {
      const T=introT, I=INTRO;
      if(T<I.P1){
        const k=ezs(T/I.P1);
        p=[lerp(0,-5.4,k)*f,lerp(13.5,6.2,k),lerp(12.2,11.6,k)*f];
        l=[lerp(0,-0.6,k),1.15,lerp(-2.5,-4.5,k)*f];
      } else if(T<I.P2-75){
        const k=ezs((T-I.P1)/Math.max(1,I.P2-75-I.P1));
        p=[lerp(-5.4,5.4,k)*f,lerp(6.2,5.0,k),lerp(11.6,10.6,k)*f];
        l=[lerp(-0.6,0.8,k),1.2,lerp(-4.5,-1.2,k)*f];
      } else if(T<I.P2+35){
        const k=ezs((T-(I.P2-75))/110);
        p=[lerp(5.4,2.2,k)*f,lerp(5.0,3.6,k),lerp(10.6,6.8,k)*f];
        l=[0,lerp(1.4,1.8,k),.2];
      } else if(T<I.P3){
        const k=ezs((T-(I.P2+35))/Math.max(1,I.P3-(I.P2+35)));
        p=[lerp(2.2,0,k)*f,lerp(3.6,14.8,k),lerp(6.8,14.2,k)*f];
        l=[0,lerp(1.8,0,k),.2];
      } else {
        p=[0,16.5*(1+.16*(f-1)),15.6*f]; l=[0,0,.3];
      }
    }
  } else {
    const T=outroT;
    if(T<100){const k=ezs(T/100); p=[lerp(0,-4.5,k)*f,lerp(15.5,12.5,k),lerp(14.5,12.8,k)*f]; l=[0,.8,0];}
    else if(T<245){p=[-7.5*f,11.0,12.2*f]; l=[-1.0,1.0,0];}
    else if(T<360){p=[7.5*f,10.2,11.6*f]; l=[1.0,1.0,0];}
    else if(T<495){const c=celeb||cows.find(x=>x.team===outroWinner), orb=(T-360)*.012; p=[clamp((c?wx(c.x):0)+Math.sin(orb)*6.0,-hx+3.5,hx-3.5),5.8,clamp((c?wz(c.y):0)+Math.cos(orb)*7.5,-hz+3.0,hz-2.4)*f]; l=[c?wx(c.x):0,1.3,c?wz(c.y):0];}
    else if(T<575){p=[0,16.0,-14.0*f]; l=[0,1.1,0];}
    else {p=[0,17.5,16.5*f]; l=[0,0,0];}
  }
  if(p&&l){_realTargetPV57.set(p[0],p[1],p[2]);_realTargetLV57.set(l[0],l[1],l[2]);const targetP=_realTargetPV57,targetL=_realTargetLV57;
    clampCeremony(targetP);
    if(!_realCamReady){_realCamPos.copy(targetP);_realCamLook.copy(targetL);_realCamReady=true;}
    const alpha=1-Math.pow(.89,Math.max(.1,dt));_realCamPos.lerp(targetP,alpha);_realCamLook.lerp(targetL,alpha);
    clampCeremony(_realCamPos);
    camera.position.copy(_realCamPos);camera.lookAt(_realCamLook);
  }
};
// Плавные жесты коров в церемонии без изменения модели или управления.
const _cowAnimCeremonyReal=cowAnimExtra;
cowAnimExtra=function(c,spd,dt){
  _cowAnimCeremonyReal(c,spd,dt);
  if(!c)return;
  if(state==='outro'){
    if(outroGreet){const wave=Math.sin(clock*.18+(c.lk||0));c.body.rotation.z+=wave*.045;c.body.rotation.x+=Math.abs(wave)*.025;if(c.arms)c.arms.forEach((a,i)=>a.rotation.x+=Math.sin(clock*.16+i*Math.PI)*.22);}
    else if(outroT>=360&&outroT<575&&outroWinner>=0){
      if(c.team===outroWinner&&c===celeb){c.body.rotation.z-=.08+Math.max(0,Math.sin(clock*.2+(c.lk||0)))*.10;c.body.rotation.y+=Math.sin(clock*.04+(c.lk||0))*.08;c.hopY=Math.max(c.hopY||0,Math.max(0,Math.sin(clock*.19))* .42);if(c.arms)c.arms.forEach((a,i)=>a.rotation.z+=(i?1:-1)*.24);}
      else if(c.team===outroWinner){c.body.rotation.z-=.035;if(c.arms)c.arms.forEach((a,i)=>a.rotation.x+=Math.max(0,Math.sin(clock*.12+(c.lk||0)+i*Math.PI))*.11);}
      else {c.body.rotation.z+=.045;c.body.rotation.x+=.02;}
    }
  }
};
const _settingChangedReal=onSettingChanged;
onSettingChanged=function(k){_settingChangedReal(k);if(['vMaster','vSfx','vBall','vWhistle','vSteps','vGoal','vCrowd','stadiumSound','anthemEnabled','cartoonSounds','realisticCamera'].includes(k)){if(k==='stadiumSound'&&!settings.stadiumSound){try{_crowdAudioReal(0);}catch (e) { window.__cbLog && window.__cbLog(e); }RealSnd.crowd(0);} if(k==='stadiumSound'&&settings.stadiumSound)Audio_.crowd(.35);}};


// ================== v17: responsive fixes, weather, audio unlock, names, and human-controlled restarts ==================
// Keep exactly one full-screen menu mounted/visible. Previous screens no longer remain underneath for the exit animation.
setScreen = function(name){
  _opaqueMenuRendered = false;
  if (screenAnimTimer) { clearTimeout(screenAnimTimer); screenAnimTimer=0; }
  const next = name && SCREENS.includes(name) ? name : null;
  const alreadyVisible = next ? !!$('sc-'+next) && !$('sc-'+next).classList.contains('hide') : !screen;
  if (next === screen && alreadyVisible) return;
  screen = next;
  SCREENS.forEach(s=>{const el=$('sc-'+s);if(!el)return;if(s===screen){el.classList.remove('hide','menu-exit','menu-enter','cb-interacted');el.setAttribute('aria-hidden','false');void el.offsetWidth;el.classList.add('menu-enter');}else{el.classList.add('hide');el.classList.remove('menu-enter','menu-exit','cb-interacted');el.setAttribute('aria-hidden','true');}});
};
// FPS lives under Performance, and its off-by-default behaviour is retained.
(()=>{const gx=SET_TABS.find(t=>t.id==='gfx'),pf=SET_TABS.find(t=>t.id==='performance');if(gx&&pf){const i=gx.items.findIndex(x=>x.k==='showFps');if(i>=0){const [it]=gx.items.splice(i,1);if(!pf.items.some(x=>x.k==='showFps'))pf.items.unshift(it);}}})();
// Defensive localStorage sanitation for all newly introduced settings.
['vBall','vWhistle','vSteps','vGoal'].forEach(k=>{const n=Number(settings[k]);settings[k]=Number.isFinite(n)?clamp(n,0,100):DEF[k];});
['stadiumSound','anthemEnabled','cartoonSounds','realisticCamera','showFps'].forEach(k=>{if(typeof settings[k]!=='boolean')settings[k]=DEF[k];});
try{save();}catch (e) { window.__cbLog && window.__cbLog(e); }
// Do not allow stale names from old tournament/UT saves to render as "undefined".
const _assignNamesV17=assignNames;
function safeNameV17(c,i){let candidate='';try{const t=c.tdef||sideTeam[c.team]||TEAMS[0];candidate=nameFor(t,c.role||'fw',Number.isFinite(c.lk)?c.lk:(i||0));}catch (e) { window.__cbLog && window.__cbLog(e); }if(!candidate||/undefined|null/i.test(String(candidate))){const n=Math.abs(Number(c.num)||i||0);candidate=String(NM_FIRST[n%NM_FIRST.length]).charAt(0)+'. '+NM_SUR[(n*7+3)%NM_SUR.length];}return candidate;}
assignNames=function(){_assignNamesV17();cows.forEach((c,i)=>{if(!c.pname||/undefined|null/i.test(String(c.pname)))c.pname=safeNameV17(c,i);if(!Number.isFinite(Number(c.num))||Number(c.num)<1)c.num=20+i;});cows._namesVerifiedV61=true;};
function fixCowNameV17(c,i){if(!c)return;if(c._nameOkV17===c.pname&&Number.isFinite(Number(c.num))&&Number(c.num)>=1)return;if(!c.pname||/undefined|null/i.test(String(c.pname)))c.pname=safeNameV17(c,i);if(!Number.isFinite(Number(c.num))||Number(c.num)<1)c.num=20+(i||0);c._nameOkV17=c.pname;}
const _syncSceneNamesV17=syncScene;
syncScene=function(dt){if(!cows._namesVerifiedV61){for(let i=0;i<cows.length;i++)fixCowNameV17(cows[i],i);cows._namesVerifiedV61=true;}_syncSceneNamesV17(dt);};
// Reset camera-relative weather tracking on environment switch (weather updates run in a single pass inside updateParticles).
const _applyEnvV17=applyEnv;
applyEnv=function(tod,weather){_opaqueMenuRendered=false;const out=_applyEnvV17(tod,weather);_weatherCamX=camera.position.x;_weatherCamZ=camera.position.z;_fogPhaseV65=0;return out;};

// Unlock WebAudio & music reliably on first user gesture and recover if initial boot autoplay was blocked.
let _audioGestureUnlockedV17=false;
const _wakeAudioV17=()=>{
  try{
    Audio_.init();
    if(Audio_.ctx&&Audio_.ctx.state==='suspended'){
      Audio_.ctx.resume().then(()=>{_musicBlockedV44=false;syncMusic();}).catch(()=>{});
    }
    _musicBlockedV44=false;
    syncMusic();
    if(Audio_.ctx&&Audio_.ctx.state==='running'&&(!settings.musicEnabled||CowballAssetAudioV44.active()||_musicSynthActiveV44)){
      _audioGestureUnlockedV17=true;
      document.removeEventListener('pointerdown',_wakeAudioV17);
      document.removeEventListener('touchstart',_wakeAudioV17);
      document.removeEventListener('touchend',_wakeAudioV17);
      document.removeEventListener('click',_wakeAudioV17);
      document.removeEventListener('keydown',_wakeAudioV17);
    }
  }catch (e) { window.__cbLog && window.__cbLog(e); }
};
document.addEventListener('pointerdown',_wakeAudioV17,{passive:true});
document.addEventListener('touchstart',_wakeAudioV17,{passive:true});
document.addEventListener('touchend',_wakeAudioV17,{passive:true});
document.addEventListener('click',_wakeAudioV17,{passive:true});
document.addEventListener('keydown',_wakeAudioV17);
const _audioCrowdV17=Audio_.crowd.bind(Audio_);
Audio_.crowd=function(level){return _audioCrowdV17(settings.stadiumSound?level:0);};
const _audioSwellV17=Audio_.swell.bind(Audio_);
Audio_.swell=function(level,duration){if(settings.stadiumSound)return _audioSwellV17(level,duration);};
const _realCrowdV17=RealSnd.crowd.bind(RealSnd);
RealSnd.crowd=function(level){return _realCrowdV17(settings.stadiumSound?level:0);};
const _anthemV17=SFX.anthem;
SFX.anthem=function(){if(settings.anthemEnabled&&_anthemV17)_anthemV17();};
const _musicPlayV17=Audio_.music.play.bind(Audio_.music);
Audio_.music.play=function(which){if(which==='match'&&!settings.anthemEnabled){Audio_.music.stop();return;}return _musicPlayV17(which);};

// ================= Cowball v44: external music + sound assets (delegated to TypeScript audioAssets module) =================
const CowballAssetAudioV44 = (() => {
  const mod = () => window.CowballModules && window.CowballModules.audioAssets;
  return {
    playTrack: (mode, trackId, onFailure) => { const m = mod(); return m ? m.playTrack(mode, trackId, onFailure) : false; },
    stopTrack: (fadeMs = 0) => { const m = mod(); if (m) m.stopTrack(fadeMs); },
    playSfx: (name, strength = 1, setting = 'vSfx', fallback = null) => {
      const m = mod();
      if (m) return m.playSfx(name, strength, setting, fallback);
      if (fallback) fallback();
      return false;
    },
    stopSfx: (name) => { const m = mod(); if (m) m.stopSfx(name); },
    crowd: (level = 0) => { const m = mod(); if (m) m.crowd(level); },
    cheer: (level = 0.5) => { const m = mod(); if (m) m.cheer(level); },
    updateVolumes: () => { const m = mod(); if (m) m.updateVolumes(); },
    active: () => { const m = mod(); return m ? m.active() : false; },
    isTrack: (id) => { const m = mod(); return m ? m.isTrack(id) : false; },
  };
})();
const _musicPlayAssetBaseV44=Audio_.music.play.bind(Audio_.music);
const _musicStopAssetBaseV44=Audio_.music.stop.bind(Audio_.music);
const _audioVolumeAssetBaseV44=Audio_.applyVolumes.bind(Audio_);
let _musicModeV44='',_musicTrackV44='',_musicSynthActiveV44=false,_musicBlockedV44=false;
Audio_.music.play=function(which){
  if(!settings.musicEnabled||(which==='match'&&!settings.anthemEnabled)){Audio_.music.stop();return;}
  const slot=which==='match'?'musicMatch':which==='tour'?'musicTour':'musicMenu';
  const fallback=which==='match'?'fc27_kickoff':which==='tour'?'fc27_golden':'fc27_kickoff';
  const trackId=MUSIC_LIBRARY[settings[slot]]?settings[slot]:fallback;
  if(!_musicBlockedV44&&_musicModeV44===which&&_musicTrackV44===trackId&&((_musicSynthActiveV44&&Audio_.ctx&&Audio_.ctx.state==='running')||CowballAssetAudioV44.isTrack(trackId))){
    CowballAssetAudioV44.updateVolumes(); if(screen==='home')updateMusicBarV72(); return;
  }
  _musicStopAssetBaseV44();
  _musicModeV44=which;_musicTrackV44=trackId;_musicSynthActiveV44=false;_musicBlockedV44=false;
  const fallbackToSynth=()=>{
    if(_musicModeV44!==which||_musicTrackV44!==trackId)return;
    let started=false;
    try{started=!!_musicPlayAssetBaseV44(which);}catch (_) { window.__cbLog && window.__cbLog(_); }
    if(started){_musicSynthActiveV44=true;_musicBlockedV44=false;}
    else{_musicSynthActiveV44=false;_musicBlockedV44=true;_musicModeV44='';_musicTrackV44='';}
    if(screen==='home')updateMusicBarV72();
  };
  const ok=CowballAssetAudioV44.playTrack(which,trackId,fallbackToSynth);
  if(!ok){fallbackToSynth();return;}
  if(screen==='home')updateMusicBarV72();
};
Audio_.music.stop=function(){
  _musicModeV44='';_musicTrackV44='';_musicSynthActiveV44=false;
  CowballAssetAudioV44.stopTrack(180); const res=_musicStopAssetBaseV44(); if(screen==='home')updateMusicBarV72(); return res;
};
Audio_.applyVolumes=function(){_audioVolumeAssetBaseV44();CowballAssetAudioV44.updateVolumes();};
const _crowdAmbientBaseV44=Audio_.crowd.bind(Audio_);
Audio_.crowd=function(level){const r=_crowdAmbientBaseV44(settings.stadiumSound?level:0);CowballAssetAudioV44.crowd(settings.stadiumSound?level:0);return r;};
const _crowdSwellBaseV44=Audio_.swell.bind(Audio_);
Audio_.swell=function(level,duration){const r=settings.stadiumSound?_crowdSwellBaseV44(level,duration):undefined;if(settings.stadiumSound)CowballAssetAudioV44.cheer(level);return r;};
const _sfxFallbackV44={kick:SFX.kick,pass:SFX.pass,shot:SFX.shot,receive:SFX.receive,net:SFX.net,goal:SFX.goal,whistle:SFX.whistle,ui:SFX.ui,back:SFX.back,moo:SFX.moo,anthem:SFX.anthem};
SFX.kick=(p,pan)=>CowballAssetAudioV44.playSfx('ball-impact',clamp(.55+(Number(p)||.4)*.35,0,1),'vBall',()=>_sfxFallbackV44.kick&&_sfxFallbackV44.kick(p,pan));
SFX.shot=(p,pan)=>CowballAssetAudioV44.playSfx('ball-impact',clamp(.7+(Number(p)||.6)*.3,0,1),'vBall',()=>_sfxFallbackV44.shot&&_sfxFallbackV44.shot(p,pan));
SFX.pass=(p,pan)=>CowballAssetAudioV44.playSfx('ball-pass',clamp(.5+(Number(p)||.4)*.4,0,1),'vBall',()=>_sfxFallbackV44.pass&&_sfxFallbackV44.pass(p,pan));
SFX.receive=pan=>CowballAssetAudioV44.playSfx('ball-pass',.45,'vBall',()=>_sfxFallbackV44.receive&&_sfxFallbackV44.receive(pan));
SFX.net=(pan,speed)=>CowballAssetAudioV44.playSfx('net-hit',clamp(.55+(Number(speed)||4)/28,.4,1),'vGoal',()=>_sfxFallbackV44.net&&_sfxFallbackV44.net(pan,speed));
SFX.goal=pan=>CowballAssetAudioV44.playSfx('goal-fanfare',.85,'vGoal',()=>_sfxFallbackV44.goal&&_sfxFallbackV44.goal(pan));
SFX.whistle=len=>CowballAssetAudioV44.playSfx('referee-whistle',clamp((Number(len)||.45)/.6,.3,1),'vWhistle',()=>_sfxFallbackV44.whistle&&_sfxFallbackV44.whistle(len));
SFX.ui=()=>RealSnd.click(0,false);
SFX.back=()=>RealSnd.click(0,true);
SFX.moo=(...args)=>CowballAssetAudioV44.playSfx('cow-moo',.7,'vSfx',()=>_sfxFallbackV44.moo&&_sfxFallbackV44.moo(...args));
SFX.anthem=()=>{if(settings.anthemEnabled)CowballAssetAudioV44.playSfx('goal-fanfare',.42,'vGoal',()=>_sfxFallbackV44.anthem&&_sfxFallbackV44.anthem());};
// ================= Cowball v49: realistic stadium sound events + ceremony bridge =================
(()=>{
  const A=CowballAssetAudioV44, crowdOn=()=>!!settings.stadiumSound, old=Object.assign({},SFX);
  SFX.post=pan=>A.playSfx('post-hit',.85,'vBall',()=>old.post&&old.post(pan));
  SFX.bounce=(pan,impact)=>A.playSfx('ball-bounce',clamp(.25+(Number(impact)||.3)*.9,.2,.9),'vBall',()=>old.bounce&&old.bounce(pan,impact));
  let _lastTackleMp3AtV60 = 0;
  SFX.bodyHit=(pan,impact)=>{ RealSnd.bodyBump(pan||0, impact ?? .42); };
  SFX.tackle=(pan,impact)=>{
    const str = clamp(Number(impact)||.46,.16,.92);
    RealSnd.bodyBump(pan||0, str);
    const now = typeof performance!=='undefined'?performance.now():Date.now();
    if(str>=.52 && now-_lastTackleMp3AtV60>320){ _lastTackleMp3AtV60=now; A.playSfx('tackle',.38,'vBall'); }
  };
  SFX.save=pan=>A.playSfx('glove-save',.75,'vBall',()=>old.save&&old.save(pan));
  SFX.glove=SFX.save;
  SFX.coinToss=()=>A.playSfx('coin-toss',.7,'vSfx',()=>old.coinToss&&old.coinToss());
  SFX.ooh=(pan)=>{if(crowdOn())A.playSfx('crowd-gasp',.7,'vCrowd',()=>old.ooh&&old.ooh(pan));};
  SFX.anthem=()=>{if(settings.anthemEnabled)A.playSfx('pa-chime',.6,'vGoal');};   // goal-fanfare is now a real goal roar, so the pre-match cue is a PA chime
  Object.assign(SFX,{
    boo:()=>{if(crowdOn())A.playSfx('crowd-boo',.7,'vCrowd');},
    applause:()=>{if(crowdOn())A.playSfx('crowd-applause',.8,'vCrowd');},
    chant:()=>{if(crowdOn())A.playSfx('crowd-chant',.6,'vCrowd');},
    roar:()=>{if(crowdOn())A.playSfx('crowd-roar-big',.9,'vCrowd');},
    tunnel:()=>A.playSfx('tunnel-steps',.55,'vSteps'),
    paChime:()=>A.playSfx('pa-chime',.6,'vGoal'),
    drumroll:()=>A.playSfx('drumroll',.8,'vGoal'),
    cymbal:()=>A.playSfx('cymbal-crash',.8,'vGoal'),
    fwLaunch:()=>A.playSfx('fireworks-launch',.6,'vGoal'),
    fwBurst:()=>A.playSfx('fireworks-burst',.75,'vGoal'),
    confettiPop:()=>A.playSfx('confetti-cannon',.75,'vGoal'),
    pyro:()=>A.playSfx('pyro-flame',.6,'vGoal'),
    trophyLift:()=>A.playSfx('trophy-lift',.8,'vGoal'),
    trophyReveal:()=>A.playSfx('trophy-reveal',.9,'vGoal'),
    card:()=>A.playSfx('card-flick',.7,'vWhistle'),
    stopLoopFx:()=>{['crowd-chant','tunnel-steps','drumroll'].forEach(n=>A.stopSfx(n));}
  });

  // Match events: tunnel walk-out + chant before kick-off, applause after the final whistle, boos on fouls, drum roll before penalties.
  const _br=beginReady;beginReady=function(full){const r=_br.apply(this,arguments);if(full){SFX.tunnel();setTimeout(()=>{if(state==='ready'&&introFull)SFX.chant();},2600);}return r;};
  const _sk=startKickoff;startKickoff=function(){SFX.stopLoopFx();return _sk.apply(this,arguments);};
  const _bo=beginOutro;beginOutro=function(){const r=_bo.apply(this,arguments);outroTimerV50(()=>{if(state==='outro')SFX.applause();},1400);return r;};
  const _sp=startPens;startPens=function(){SFX.drumroll();return _sp.apply(this,arguments);};
  const _rs=setRestartStateV17;setRestartStateV17=function(type,team,x,y,reason){const r=_rs.apply(this,arguments);if(type==='foul'||type==='offside'){setTimeout(()=>{if(state==='rule'&&restartStateV17)SFX.boo();},250);if(/карточ/.test(String(reason||'')))SFX.card();}return r;};

  // Ceremonies setting (default on) + keep the menu soundtrack from replacing ceremony music.
  if(typeof settings.ceremonies!=='boolean')settings.ceremonies=true;
  const gt=SET_TABS.find(t=>t.id==='game');
  if(gt&&!gt.items.some(x=>x.k==='ceremonies'))gt.items.push({k:'ceremonies',label:'Церемонии открытия и закрытия',opts:onoff});
  const _mp=Audio_.music.play;Audio_.music.play=function(){if(window.__cbCeremonyOn)return;return _mp.apply(this,arguments);};
  const _ms=Audio_.music.stop;Audio_.music.stop=function(){if(window.__cbCeremonyOn)return;return _ms.apply(this,arguments);};

  // Bridge for cowball-v49-ceremony.js (the core lives inside boot(), so other scripts cannot see its variables).
  window.CowballV49Host={
    get settings(){return settings;},get comp(){return comp;},
    teamById,compStandings,COMPS,matchWinner,hex,
    trophy:(type,team)=>trophyDescriptorV19(type,team),
    audio:{play:(n,s,ch)=>A.playSfx(n,s,ch||'vGoal'),stop:n=>A.stopSfx(n),track:id=>A.playTrack('ceremony',id),stopTrack:ms=>A.stopTrack(ms||0),busy:on=>{window.__cbCeremonyOn=!!on;}},
    resumeMusic:()=>{try{syncMusic();}catch (_) { window.__cbLog && window.__cbLog(_); }}
  };
  // Opening ceremony: first visit of a brand-new competition. Closing ceremony: once the final result is known.
  const _enterHubV49=enterHub;
  enterHub=function(){
    const C=window.CowballCeremony;
    const fresh=!!(comp&&!comp.done&&!comp.ceremonyOpenedV49&&!comp.rounds.some(r=>r.matches.some(m=>m.done)));
    const want=!!(fresh&&C&&settings.ceremonies!==false);
    if(want)window.__cbCeremonyOn=true;   // keep the hub soundtrack from starting under the ceremony
    const r=_enterHubV49.apply(this,arguments);
    if(want){
      comp.ceremonyOpenedV49=true;save();let ok=false;
      try{ok=C.opening(window.CowballV49Host,comp);}catch(e){console.warn('Ceremony:',e);}
      if(!ok){window.__cbCeremonyOn=false;try{syncMusic();}catch (_) { window.__cbLog && window.__cbLog(_); }}
    }
    return r;
  };
  const _renderHubV49=renderHub;
  renderHub=function(){
    const r=_renderHubV49.apply(this,arguments);
    const C=window.CowballCeremony;
    if(comp&&comp.done&&!comp.ceremonyClosedV49&&C&&settings.ceremonies!==false){
      comp.ceremonyClosedV49=true;save();window.__cbCeremonyOn=true;let ok=false;
      try{ok=C.closing(window.CowballV49Host,comp);}catch(e){console.warn('Ceremony:',e);}
      if(!ok){window.__cbCeremonyOn=false;try{syncMusic();}catch (_) { window.__cbLog && window.__cbLog(_); }}
    }
    return r;
  };
})();

// Keep external assets quiet on tab switches and restore full music level on return.
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(CowballAssetAudioV44.active())Audio_.music.stop();CowballAssetAudioV44.crowd(0);}else{if(settings.stadiumSound&&state!=='menu')CowballAssetAudioV44.crowd(.25);if(state==='menu')syncMusic();}});

// Avoid the commentary strip blocking play and enforce a real-time cooldown even on forced lines.
const _sayV17=say;let _sayWallV17=0;
say=function(key,force){const now=performance.now();if(now-_sayWallV17<3600)return;_sayV17(key,force);const el=$('commentary');if(el&&el.classList.contains('on'))_sayWallV17=now;};

let _cartoonAudioCtxV17=null;
function cartoonBeepV17(final){
  try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return; if(!_cartoonAudioCtxV17)_cartoonAudioCtxV17=new AC();const ctx=_cartoonAudioCtxV17;if(ctx.state==='suspended')ctx.resume();const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(final?880:440,t);if(final)o.frequency.exponentialRampToValueAtTime(660,t+.28);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(clamp(settings.vSfx/100,0,1)*.07,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+(final?.32:.12));o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+(final?.34:.14));}catch (e) { window.__cbLog && window.__cbLog(e); }
}
SFX.beep=function(final){if(settings.cartoonSounds){cartoonBeepV17(!!final);return;}if(final)RealSnd.whistle(.23,0);else RealSnd.click(0);};

// Human restart workflow. No timeout auto-kicks the ball: the designated taker walks into position and the human chooses the action.
let restartStateV17=null, restartArcV55=null;
function updateRestartArcV55(sx, sy, ax, ay) {
  if (!restartArcV55) {
    const pts = new Float32Array(12 * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    restartArcV55 = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xb8ff3d, size: 0.24, transparent: true, opacity: 0.9, depthWrite: false }));
    restartArcV55.userData.fieldDynamic = true;
    restartArcV55.frustumCulled = false;
    scene.add(restartArcV55);
  }
  const arr = restartArcV55.geometry.attributes.position.array;
  const x0 = wx(sx), z0 = wz(sy), mag = Math.hypot(ax, ay) || 1, dx = ax / mag, dz = ay / mag;
  for (let i = 0; i < 12; i++) {
    const t = (i + 1) / 12, dist = 1.1 + t * 5.8, arcH = 0.14 + Math.sin(t * Math.PI) * 0.72;
    arr[i * 3] = x0 + dx * dist;
    arr[i * 3 + 1] = arcH;
    arr[i * 3 + 2] = z0 + dz * dist;
  }
  restartArcV55.geometry.attributes.position.needsUpdate = true;
  restartArcV55.visible = true;
}
function setRestartStateV17(type,team,x,y,reason,offender){
  const spotX=clamp(Number.isFinite(x)?x:ball.x,FX+CR,FX+FW-CR),spotY=type==='throwin'?clamp(Number.isFinite(y)?y:ball.y,FY+1,FY+FH-1):clamp(Number.isFinite(y)?y:ball.y,FY+CR,FY+FH-CR);
  ruleModalState={type,team,x:spotX,y:spotY,reason,offender};offsidePhase=null;
  ball.carrier=null;ball.holder=null;ball.vx=ball.vy=ball.vh=0;ball.h=0;ball.curve=0;ball.crossT=0;ball.x=spotX;ball.y=spotY;
  cows.forEach(c=>{c.vx=0;c.vy=0;c.wait=0;c.freeze=0;c.restartHomeV17={x:c.x,y:c.y};});resetInputs();
  const human=players.find(p=>p.team===team),list=cows.filter(c=>c.team===team&&!c.dismissed);
  const specScore=(q)=>(Number(q.utCard&&q.utCard.sho)||(Number(q.tdef&&q.tdef.pow||3)*18))+(Number(q.utCard&&q.utCard.pas)||65);
  let taker=null;
  if(type==='foul'||type==='corner'){taker=list.filter(c=>c.role!=='gk').sort((a,b)=>specScore(b)-specScore(a))[0]||null;}
  if(!taker&&type==='goalkick'){taker=list.find(c=>c.role==='gk')||null;}
  if(!taker)taker=human&&human.cow&&!human.cow.dismissed?human.cow:null;
  if(!taker){const prefersGK=type==='goalkick';taker=list.filter(c=>prefersGK?c.role==='gk':c.role!=='gk').sort((a,b)=>Math.hypot(a.x-spotX,a.y-spotY)-Math.hypot(b.x-spotX,b.y-spotY))[0]||list[0];}
  if(human&&taker)setActive(human,taker);
  if (type === 'foul') {
    const oppGoalX = team === 0 ? FX + FW : FX;
    const [gx, gy] = norm(oppGoalX - spotX, H / 2 - spotY);
    const wxWall = clamp(spotX + gx * 95, FX + CR + 24, FX + FW - CR - 24);
    const wyWall = clamp(spotY + gy * 95, FY + CR + 28, FY + FH - CR - 28);
    const px = -gy, py = gx;
    const defenders = cows.filter(c => c.team !== team && c.role !== 'gk' && !c.dismissed).sort((a, b) => Math.hypot(a.x - wxWall, a.y - wyWall) - Math.hypot(b.x - wxWall, b.y - wyWall)).slice(0, 3);
    defenders.forEach((d, idx) => {
      const offset = (idx - (defenders.length - 1) / 2) * (CR * 2.15);
      d.restartHomeV17 = { x: clamp(wxWall + px * offset, FX + CR, FX + FW - CR), y: clamp(wyWall + py * offset, FY + CR, FY + FH - CR) };
    });
  }
  if (type === 'corner') {
    const atkGoalX = team === 0 ? FX + FW : FX, inside = team === 0 ? 1 : -1;
    const runners = cows.filter(c => c.team === team && c.role !== 'gk' && !c.dismissed).slice(0, 3);
    runners.forEach((m, idx) => {
      const targetX = clamp(atkGoalX - inside * (72 + idx * 34), FX + CR, FX + FW - CR);
      const targetY = clamp(H / 2 + (idx - 1) * 56, FY + CR, FY + FH - CR);
      m.restartHomeV17 = { x: targetX, y: targetY };
    });
  }
  restartStateV17={type,team,x:spotX,y:spotY,reason,human,taker,action:null,prevKick:false,charge:0,wait:0,skipWalk:false};
  SFX.whistle((type==='goalkick'||type==='corner')?0.34:0.25);Audio_.crowd(.18);say(type==='offside'?'foul':'tackle',true);setState('rule');applyUIState();
}
const _cbShowRestartDefaultV17=cbShowRestart;
cbShowRestart=function(type,team,x,y,reason,offender=null){
  if(state!=='play'||ruleModalState)return;
  const hasHuman=players.some(p=>p.team===team);
  if(type==='throwin'||type==='corner'||type==='goalkick'||(hasHuman&&(type==='foul'||type==='offside'))){setRestartStateV17(type,team,x,y,reason,offender);return;}
  _cbShowRestartDefaultV17(type,team,x,y,reason,offender);
};
function stepRestart(dt){
  const r=restartStateV17;if(!r||!ruleModalState){if(restartArcV55)restartArcV55.visible=false;state='play';return;}
  clock+=dt;const team=r.team,dir=team===0?1:-1;
  cows.forEach(c=>{if(c!==r.taker){c.vx=0;c.vy=0;if(c.restartHomeV17){c.x=lerp(c.x,c.restartHomeV17.x,Math.min(1,.07*dt));c.y=lerp(c.y,c.restartHomeV17.y,Math.min(1,.07*dt));}}});
  const p=r.human;let inp={x:0,y:0,kick:false,pass:false,cross:false,sprint:false,sw:false};
  if(p){inp=gather(p);handleSwitch(p,inp,dt);if(p.cow&&!p.cow.dismissed)r.taker=p.cow;}
  let c=r.taker;if(!c||c.dismissed){c=cows.filter(q=>q.team===team&&!q.dismissed&&(r.type==='goalkick'?q.role==='gk':q.role!=='gk')).sort((a,b)=>Math.hypot(a.x-r.x,a.y-r.y)-Math.hypot(b.x-r.x,b.y-r.y))[0];r.taker=c;if(p&&c)setActive(p,c);}
  if(!c){if(restartArcV55)restartArcV55.visible=false;return;}
  const aimX = Math.hypot(inp.x || 0, inp.y || 0) >= 0.15 ? inp.x : dir;
  const aimY = Math.hypot(inp.x || 0, inp.y || 0) >= 0.15 ? inp.y : (r.type === 'corner' ? (r.y < H / 2 ? 1 : -1) : clamp((H / 2 - r.y) / 160, -0.65, 0.65));
  if (p) updateRestartArcV55(r.x, r.y, aimX, aimY); else if (restartArcV55) restartArcV55.visible = false;
  const tx=clamp(r.x-dir*(CR+BR+7),FX+CR,FX+FW-CR),ty=clamp(r.y,FY+CR,FY+FH-CR);if(r.skipWalk){c.x=tx;c.y=ty;c.vx=c.vy=0;c.ang=team===0?0:Math.PI;c.kickAnim=0;r.skipWalk=false;}const dist=Math.hypot(tx-c.x,ty-c.y);
  if(p){
    if(inp.kick&&!r.prevKick){r.charge=0;}
    if(inp.kick)r.charge=Math.min(1.5,r.charge+dt/46);
    if(r.prevKick&&!inp.kick)r.action={kind:'shot',power:lerp(8.2,20.0,Math.max(.08,clamp(r.charge,0,1)))};
    if(inp.pass&&!r.prevPass)r.action={kind:'pass'};
    if(inp.cross&&!r.prevCross)r.action={kind:'cross'};
    r.prevKick=inp.kick;r.prevPass=inp.pass;r.prevCross=inp.cross;
  }else r.wait+=dt;
  let mx=inp.x||0,my=inp.y||0,m=Math.hypot(mx,my);
  if(p&&m>.12){mx/=Math.max(1,m);my/=Math.max(1,m);}
  else {mx=tx-c.x;my=ty-c.y;m=Math.hypot(mx,my)||1;mx/=m;my/=m;}
  if(p&&Math.hypot(inp.x,inp.y)>.12){const speed=1.8;c.x=clamp(c.x+inp.x*speed*dt,FX+CR,FX+FW-CR);c.y=clamp(c.y+inp.y*speed*dt,FY+CR,FY+FH-CR);c.vx=inp.x*speed;c.vy=inp.y*speed;c.ang=Math.atan2(-inp.y,inp.x);c.kickAnim=0;}
  else if(dist>CR+BR+8){const speed=p?1.85:2.15,step=Math.min(dist,speed*dt);c.x=clamp(c.x+mx*step,FX+CR,FX+FW-CR);c.y=clamp(c.y+my*step,FY+CR,FY+FH-CR);c.vx=mx*speed;c.vy=my*speed;c.ang=Math.atan2(-my,mx);c.kickAnim=0;}
  else{c.x=lerp(c.x,tx,.24);c.y=lerp(c.y,ty,.24);c.vx=c.vy=0;c.ang=Math.atan2(-(r.y-c.y),r.x-c.x);}
  const near=Math.hypot(c.x-tx,c.y-ty)<CR+BR+12;
  if(!p&&near&&r.wait>16){r.action={kind:r.type==='corner'?'cross':'pass'};}
  if(!r.action||!near)return;
  if(restartArcV55)restartArcV55.visible=false;
  let ax=inp.x||0,ay=inp.y||0;if(Math.hypot(ax,ay)<.15){ax=dir;ay=r.type==='corner'?(r.y<H/2?1:-1):clamp((H/2-r.y)/160,-.65,.65);}
  const mag=Math.hypot(ax,ay)||1;ax/=mag;ay/=mag;
  ball.x=c.x+ax*(CR+BR+3);ball.y=c.y+ay*(CR+BR+3);ball.h=ball.vh=0;ball.holder=null;ball.carrier=c;lastTouch=c;ruleIgnoreOffsideUntil=clock+28;
  const action=r.action.kind;
  if(action==='pass'||action==='cross'){
    const ok=doPass(c,ax,ay,false,action==='cross');
    if(!ok){const [dx,dy]=norm(ax,ay);kickBall(c,dx,dy,action==='cross'?10.5:7.6,'pass',0);}
  }else{const [dx,dy]=kickDir(c,ax,ay);kickBall(c,dx,dy,r.action.power||9.5,'shot',0);}
  r.action=null;ruleModalState=null;restartStateV17=null;cows.forEach(q=>{q.wait=Math.max(q.wait||0,4);delete q.restartHomeV17;});setState('play');say('pass');
}
const _applyUIStateV17=applyUIState;
applyUIState=function(){_applyUIStateV17();if(state==='rule'&&restartStateV17){if(screen)setScreen(null);$('hud').classList.remove('hide');$('tbtns').classList.toggle('hide',!touchUIOn());$('skipTag').classList.add('hide');$('replayTag').classList.add('hide');$('fps').classList.toggle('hide',!settings.showFps);}};
// Tap anywhere during a restart to skip the slow walk-in; the ball still waits for the player's pass/shot input.
document.addEventListener('pointerdown',function(e){if(state==='rule'&&restartStateV17){if(e.target&&e.target.closest&&e.target.closest('button,[data-a],.tbtn,#hud'))return;restartStateV17.skipWalk=true;}},{passive:true});

// Existing main loop is kept, with one branch added for the live restart phase.


// ================== v19: просторное поле, карьера и музей трофеев ==================
let fieldStageRootV19 = null;
function fieldScaleForRosterV19(size){ return Number(size)===3 ? 1.0 : Number(size)===5 ? 1.55 : Number(size)===11 ? 1.95 : 1.0; }
function applyFieldScaleV19(size){ fieldVisualScale=fieldScaleForRosterV19(size); W=800*fieldVisualScale;H=450*fieldVisualScale;FX=20*fieldVisualScale;FY=10*fieldVisualScale;FW=760*fieldVisualScale;FH=430*fieldVisualScale;GH=150*fieldVisualScale;PSPOT=696*fieldVisualScale;PGX=FX+FW;if(fieldStageRootV19)fieldStageRootV19.scale.setScalar(fieldVisualScale);if(typeof grassShaderUniformsV61!=='undefined'){grassShaderUniformsV61.uFieldScale.value=fieldVisualScale;grassShaderUniformsV61.uFieldSizeV68.value.set(FW*S,FH*S);}if(typeof cbPitchWearV68!=='undefined'&&cbPitchWearV68)cbPitchWearV68.setFieldScale(fieldVisualScale);if(typeof applyPitchShadowBoundsV61==='function')applyPitchShadowBoundsV61(); }
function cbInstallFieldStageV19(){
  if(fieldStageRootV19)return;
  fieldStageRootV19=new THREE.Group(); fieldStageRootV19.name='CowballAdaptivePitchStage'; scene.add(fieldStageRootV19);
  const skip=new Set([skyDome,sunGroupV60,stars,ballMesh,ballShadow,rainLines,snowPts,confetti,fireworks,trailPts,grassPool.points,sparkPool.points]);
  markers.forEach(m=>{skip.add(m.r);skip.add(m.a);});
  cows.forEach(c=>{skip.add(c.g);skip.add(c.shadow);});
  Array.from(scene.children).forEach(o=>{
    if(o===fieldStageRootV19||skip.has(o)||o.isLight||(o.userData&&(o.userData.fieldDynamic||o.userData.isLightTarget))||o.isPoints||o.isSprite) return;
    fieldStageRootV19.add(o);
  });
  fieldStageRootV19.scale.set(1,1,1);
}
const _buildMatchFieldV19=buildMatch;
buildMatch=function(cfg){applyFieldScaleV19(cfg&&cfg.size);return _buildMatchFieldV19(cfg);};
const _buildStandsFieldV19=buildStands;
buildStands=function(){
  if(standRoot&&fieldStageRootV19&&standRoot.parent===fieldStageRootV19)fieldStageRootV19.remove(standRoot);
  else if(standRoot&&fieldStageRootV19&&standRoot.parent===scene)scene.remove(standRoot);
  const r=_buildStandsFieldV19();
  if(fieldStageRootV19&&standRoot&&standRoot.parent!==fieldStageRootV19)fieldStageRootV19.add(standRoot);
  if(fieldStageRootV19&&typeof roofPennantsV68!=='undefined'&&roofPennantsV68&&roofPennantsV68.mesh&&roofPennantsV68.mesh.parent!==fieldStageRootV19)fieldStageRootV19.add(roofPennantsV68.mesh);
  if(fieldStageRootV19)fieldStageRootV19.scale.setScalar(fieldVisualScale);
  return r;
};
// Country-specific trophies are earned, stored with the profile, and never require a server.
const COUNTRY_CUPS_V19={
  AZE:['Кубок Полумесяца','🌙',0x00a3dd],BRA:['Золотой кубок Карнавала','🌟',0xffdf00],ENG:['Королевский кубок','👑',0xd71920],
  GER:['Стальной кубок','🛡️',0x111111],ESP:['Солнечный кубок','☀️',0xffd43b],FRA:['Триколорный кубок','🔵',0x173f8a],
  ITA:['Кубок лазурного берега','🌊',0x0877b9],ARG:['Серебряный кубок Пампасов','☁️',0x75c9ed],POR:['Кубок Атлантики','🌿',0xc51e32],
  NED:['Оранжевый кубок','🟠',0xf36c21],JPN:['Кубок восходящего солнца','🌅',0x173d8a],CRO:['Кубок шахматной доски','♟️',0xd71920],
  URU:['Кубок небесного берега','🩵',0x70c7ed],MAR:['Кубок Атласа','⭐',0xc1272d],KOR:['Кубок тигриного духа','🐯',0xcd2e3a],USA:['Кубок звёзд','⭐',0x17468a]
};
function trophyDescriptorV19(type,team){
  const cc=team&&team.nation?COUNTRY_CUPS_V19[team.code]:null;
  if(cc)return {name:cc[0],icon:cc[1],color:cc[2],country:team.name,flag:team.flag||'🏳️'};
  const meta=COMPS[type]||{name:'Турнир Cowball',icon:'🏆'};
  return {name:type==='world'?'Кубок чемпионов мира':meta.name,icon:meta.icon||'🏆',color:team&&team.c1||0xffd24a,country:team&&team.nation?team.name:'Cowball',flag:team&&team.flag||'🏆'};
}
function awardCupV19(c){
  if(!c||!c.done||!c.champion||c.champion!==c.my||c.trophyAwarded)return false;
  c.trophyAwarded=true; const winner=teamById(c.champion),d=trophyDescriptorV19(c.type,winner);
  const item={id:'cup_'+Date.now().toString(36)+'_'+Math.floor(_simNext()*1e8).toString(36).slice(0,5),type:c.type,name:d.name,icon:d.icon,color:d.color,country:d.country,flag:d.flag,team:winner?winner.name:'Клуб',date:new Date().toLocaleDateString('ru-RU'),season:settings.career&&c.type==='league'?settings.career.season:null};
  settings.trophyCabinet.unshift(item); settings.trophyCabinet=settings.trophyCabinet.slice(0,100);
  if(!Array.isArray(settings.trophies))settings.trophies=[]; if(!settings.trophies.includes(c.type))settings.trophies.push(c.type);
  save(); return true;
}
const _finishCompV19=finishComp;
finishComp=function(ures){_finishCompV19(ures);if(comp&&comp.done){window.CowballModules?.career?.recordSeasonComplete?.(comp);if(awardCupV19(comp)){if(screen==='hub')renderHub();}}};
const _oldRenderHomeV19=renderHome;
renderHome=function(){_oldRenderHomeV19();renderHomeWinsBarV72();};
const _stepOutroFieldV19=stepOutro;
stepOutro=function(dt){_stepOutroFieldV19(dt);const showPodium=state==='outro'&&outroT>=340&&outroWinner>=0&&outroT<575;champPodiumV53.visible=!!showPodium;if(showPodium){const rise=ezs((outroT-340)/30);champPodiumV53.position.set(0,(rise-1)*0.42,0);podiumRimV53.material.color.setHex(sideKit[outroWinner]||0xb8ff3d);}const finalCup=showPodium&&outroWinner===0&&matchCfg&&matchCfg.comp&&matchCfg.ko&&comp&&comp.rounds[comp.cur]&&roundStage(comp.rounds[comp.cur])==='final';trophyPropV19.visible=!!finalCup;if(finalCup){trophyPropV19.position.set(0,.44,0);trophyPropV19.rotation.y=Math.sin(clock*.025)*.14;const win=sideTeam[0];cupBaseV19.material.color.setHex(win.c1||0xffd24a);cupBadgeV19.material.color.setHex(win.c2||0xffffff);}};
// Golden 3D trophy used during a cup final celebration.
const trophyPropV19=new THREE.Group();trophyPropV19.name='CowballCupPresentation';trophyPropV19.userData.fieldDynamic=true;
const trophyGoldV19=new THREE.MeshStandardMaterial({color:0xffd34d,metalness:.78,roughness:.24}),trophyDarkV19=new THREE.MeshStandardMaterial({color:0x8a6219,metalness:.65,roughness:.32});
const cupBaseV19=new THREE.Mesh(new THREE.CylinderGeometry(.42,.52,.17,10),trophyDarkV19);cupBaseV19.position.y=.12;trophyPropV19.add(cupBaseV19);
const cupStemV19=new THREE.Mesh(new THREE.CylinderGeometry(.14,.22,.48,10),trophyGoldV19);cupStemV19.position.y=.42;trophyPropV19.add(cupStemV19);
const cupBowlV19=new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0,.56),new THREE.Vector2(.22,.56),new THREE.Vector2(.34,.68),new THREE.Vector2(.43,.98),new THREE.Vector2(.4,1.12),new THREE.Vector2(.28,1.06),new THREE.Vector2(.24,.82),new THREE.Vector2(.13,.72),new THREE.Vector2(0,.72)],20),trophyGoldV19);trophyPropV19.add(cupBowlV19);
[-1,1].forEach(side=>{const h=new THREE.Mesh(new THREE.TorusGeometry(.26,.055,8,18),trophyGoldV19);h.position.set(side*.39,.86,0);h.rotation.y=side*.16;trophyPropV19.add(h);});
const cupBadgeV19=new THREE.Mesh(new THREE.CylinderGeometry(.105,.105,.035,8),trophyDarkV19);cupBadgeV19.position.set(0,.82,.405);cupBadgeV19.rotation.x=Math.PI/2;trophyPropV19.add(cupBadgeV19);
trophyPropV19.visible=false;scene.add(trophyPropV19);trophyPropV19.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
function trophyCabinetBodyV19(){
  const won=settings.trophyCabinet||[];
  const renderTrophyCard = (icon, title, sub, col, unlocked) => `<div class="cbFeatureCard cbTrophyCard ${unlocked?'unlocked':'locked'}" style="--trophy-col:${hex(col)}"><div class="cbTrophyStage"><div class="cbTrophyAura"></div><div class="cbTrophyCup">${icon}</div><div class="cbTrophyPedestal"></div></div><b>${cbEsc(title)}</b><div class="cbFeatureStat">${sub}</div></div>`;
  const cards=won.map(t=>renderTrophyCard(`${t.icon||'🏆'}`, t.name||'Кубок Cowball', `${cbEsc(t.team||'Чемпион')} · ${cbEsc(t.date||'')}${t.country?'<br>'+cbEsc(t.country):''}`, Number(t.color)||0xffd24a, true)).join('');
  const nations=TEAMS.filter(t=>t.nation).map(t=>{const d=trophyDescriptorV19('world',t),got=won.some(w=>w.type==='world'&&w.team===t.name&&/Кубок|кубок/.test(w.name||''));return renderTrophyCard(`${d.icon} ${t.flag||'🏳️'}`, d.name, got?'✅ Получен':'🔒 Выиграй чемпионат мира за '+cbEsc(t.name), d.color, got);}).join('');
  return `<div class="cbFeatureStat">Трофеи сохраняются в этом браузере и не пропадают при закрытии игры.</div><h3>Твои награды (${won.length})</h3><div class="cbFeatureGrid">${cards||'<div class="cbFeatureCard cbTrophyCard unlocked" style="--trophy-col:#ffd24a"><div class="cbTrophyStage"><div class="cbTrophyAura"></div><div class="cbTrophyCup">🏆</div><div class="cbTrophyPedestal"></div></div><b>Зал трофеев ждёт победителя</b><div class="cbFeatureStat">Выиграй кубок или турнир, чтобы открыть первую награду.</div></div>'}</div><h3>Национальные трофеи</h3><div class="cbFeatureGrid">${nations}</div><button class="mi" data-a="featureClose">Закрыть</button>`;
}
ACT.trophies=function(){cbOpenModal('trophies','Зал трофеев',trophyCabinetBodyV19());};
/* Career modal & season recording delegated to /src/modules/career.ts */
const _simRoundV19=ACT.simround;ACT.simround=function(){_simRoundV19();if(comp&&comp.done){window.CowballModules?.career?.recordSeasonComplete?.(comp);if(awardCupV19(comp))renderHub();}};
const _simRestV19=ACT.simrest;ACT.simrest=function(){_simRestV19();if(comp&&comp.done){window.CowballModules?.career?.recordSeasonComplete?.(comp);if(awardCupV19(comp))renderHub();}};
// Arms are shown only during celebrations and handshakes, while retaining the blocky cow silhouettes.
const _syncSceneArmsV19=syncScene;
let _lastArmsKeyV61='';
syncScene=function(dt){_syncSceneArmsV19(dt);if(restartArcV55&&state!=='rule')restartArcV55.visible=false;const armsKey=state+'|'+lastScorer+'|'+(outroGreet?1:0)+'|'+outroWinner+'|'+cows.length;if(armsKey!==_lastArmsKeyV61){_lastArmsKeyV61=armsKey;for(let i=0;i<cows.length;i++){const c=cows[i];if(!c.arms)continue;const showArms=(state==='goal'&&c.team===lastScorer)||(state==='outro'&&(outroGreet||(outroWinner>=0&&c.team===outroWinner)));for(let ai=0;ai<c.arms.length;ai++)c.arms[ai].visible=c.role==='gk'||showArms;}}};

// v20: extended localization rows now live in src/modules/i18n-dict.ts and merge via attachModulesV72.
// Translate newly generated modals and rerender them using the active locale.
const _cbOpenModalV20=cbOpenModal;
cbOpenModal=function(id,title,body){const out=_cbOpenModalV20(id,utxT(title),body);const el=$('cbFeatureModal');if(el)utxTranslateDOM(el);return out;};
// Avoid applying a second scale to field geometry: dimensions are already scaled in field coordinates.
if(fieldStageRootV19)fieldStageRootV19.scale.setScalar(fieldVisualScale);


// ===== Cowball v21: fullscreen, avatar, photo mode, achievements, radar, tutorial, split touch =====
const v21perf=SET_TABS.find(t=>t.id==='performance');
if(v21perf){v21perf.items.unshift({k:'minimapV21',label:'Мини-карта и радар',opts:onoff});}
const v21ctl=SET_TABS.find(t=>t.id==='ctl');
if(v21ctl){v21ctl.items.unshift({k:'oneButtonV21',label:'Управление одной кнопкой',opts:onoff},{k:'localTouchV21',label:'Раздельное сенсорное управление вдвоём',opts:onoff});}
const v21access=SET_TABS.find(t=>t.id==='accessibility');
if(v21access&&!v21access.items.some(x=>x.k==='commentaryVoiceV21'))v21access.items.push({k:'commentaryVoiceV21',label:'Голосовой комментатор',opts:onoff});
const v21style=document.createElement('style');v21style.textContent=`
#v21FullWrap{position:fixed;right:max(12px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));z-index:1200;display:flex;flex-direction:column;align-items:flex-end;gap:5px;pointer-events:none}
#v21Full{pointer-events:auto;min-width:42px;min-height:42px;padding:7px 11px;border:1px solid rgba(255,255,255,.14);border-radius:10px;background:#181b22;color:#f8fafc;font:700 16px var(--f);box-shadow:0 6px 18px rgba(0,0,0,.45)}
#v21HomeHint{display:none;max-width:210px;background:#181b22;border:1px solid rgba(255,255,255,.14);padding:6px 9px;border-radius:8px;font-size:11px;line-height:1.25;pointer-events:none;text-align:right}
#v21Radar{position:fixed;z-index:5;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));width:clamp(116px,18vw,180px);height:auto;aspect-ratio:16/9;top:calc(max(10px,env(safe-area-inset-top)) + 62px);bottom:auto;border:1px solid rgba(255,255,255,.28);border-radius:8px;background:#111318e6;opacity:.88;pointer-events:none;display:none}
#v21Controls{position:fixed;inset:0;z-index:65;pointer-events:none;display:none}
#v21Controls .v21side{position:absolute;bottom:max(12px,env(safe-area-inset-bottom));width:48%;display:flex;gap:5px;pointer-events:none}
#v21Controls .v21side.left{left:max(8px,env(safe-area-inset-left));justify-content:flex-start}
#v21Controls .v21side.right{right:max(8px,env(safe-area-inset-right));justify-content:flex-end}
#v21Controls .v21action{pointer-events:auto;touch-action:none;min-width:clamp(40px,8vw,60px);min-height:clamp(42px,8vw,60px);border-radius:50%;border:1px solid rgba(255,255,255,.35);background:#181b22e0;color:white;font:800 clamp(10px,2vw,14px) var(--f);box-shadow:0 4px 12px rgba(0,0,0,.45)}
#v21Joy{position:fixed;z-index:64;width:110px;height:110px;margin:-55px 0 0 -55px;border:2px solid rgba(255,255,255,.35);border-radius:50%;background:rgba(24,27,34,.35);display:none;pointer-events:none}
#v21Joy:after{content:'';position:absolute;width:40px;height:40px;left:33px;top:33px;border-radius:50%;background:rgba(34,197,94,.7)}
html[data-access=large] #v21Full{font-size:19px;min-height:52px}
@media(orientation:landscape) and (max-height:500px){#v21Controls .v21side{bottom:5px}#v21Controls .v21action{min-width:38px;min-height:38px}}
`;
document.head.appendChild(v21style);
const v21wrap=document.createElement('div');v21wrap.id='v21FullWrap';v21wrap.innerHTML='<button id="v21Full" aria-label="На весь экран">⛶</button><div id="v21HomeHint" aria-hidden="true"></div>';
document.body.appendChild(v21wrap);
const v21radar=document.createElement('canvas');v21radar.id='v21Radar';v21radar.width=320;v21radar.height=180;document.body.appendChild(v21radar);
const v21controls=document.createElement('div');v21controls.id='v21Controls';v21controls.innerHTML='<div class="v21side left"><button class="v21action" data-v21action="left-switch">СМЕНА</button><button class="v21action" data-v21action="left-pass">ПАС</button><button class="v21action" data-v21action="left-kick">УДАР</button><button class="v21action" data-v21action="left-sprint">РЫВОК</button></div><div class="v21side right"><button class="v21action" data-v21action="right-sprint">РЫВОК</button><button class="v21action" data-v21action="right-kick">УДАР</button><button class="v21action" data-v21action="right-pass">ПАС</button><button class="v21action" data-v21action="right-switch">СМЕНА</button></div>';
document.body.appendChild(v21controls);
const v21joy=document.createElement('div');v21joy.id='v21Joy';document.body.appendChild(v21joy);
let v21Fullscreen=false,v21JoyState={left:{id:null,x:0,y:0,ox:0,oy:0},right:{id:null,x:0,y:0,ox:0,oy:0}},v21TouchActions={left:{},right:{}},v21PhotoDrag=null,v21TutPage=0,v21RadarLast=0,v21AvatarCow=null;
const v21FsApi=()=>!!(document.fullscreenEnabled||document.webkitFullscreenEnabled||document.mozFullScreenEnabled||document.msFullscreenEnabled||document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen||document.documentElement.msRequestFullscreen);
function v21Resize(){try{resizeGL();if(typeof applyRes==='function')applyRes();}catch (e) { window.__cbLog && window.__cbLog(e); } }
function v21FsState(){v21Fullscreen=!!(document.fullscreenElement||document.webkitFullscreenElement||document.mozFullScreenElement||document.msFullscreenElement);$('v21Full').textContent=v21Fullscreen?'⤢':'⛶';$('v21Full').title=v21Fullscreen?'Выйти из полного экрана':'На весь экран';setTimeout(v21Resize,100);}
function v21FullscreenToggle(){
 const root=document.documentElement;let result;
 try{
   if(document.fullscreenElement||document.webkitFullscreenElement||document.mozFullScreenElement||document.msFullscreenElement){result=(document.exitFullscreen&&document.exitFullscreen())||(document.webkitExitFullscreen&&document.webkitExitFullscreen())||(document.mozCancelFullScreen&&document.mozCancelFullScreen())||(document.msExitFullscreen&&document.msExitFullscreen());}
   else{const req=root.requestFullscreen||root.webkitRequestFullscreen||root.webkitRequestFullScreen||root.mozRequestFullScreen||root.msRequestFullscreen;if(!req){$('v21HomeHint').style.display='none';return;}result=req.call(root);if(window.screen&&window.screen.orientation&&window.screen.orientation.lock){try{window.screen.orientation.lock('landscape').catch(()=>{});}catch (e) { window.__cbLog && window.__cbLog(e); }}}
   if(result&&result.catch)result.catch(()=>{$('v21HomeHint').style.display='none';});setTimeout(v21FsState,120);
 }catch(e){$('v21HomeHint').style.display='none';}
}
$('v21Full').addEventListener('click',v21FullscreenToggle);
['fullscreenchange','webkitfullscreenchange','mozfullscreenchange','MSFullscreenChange'].forEach(ev=>document.addEventListener(ev,v21FsState));
window.addEventListener('resize',()=>{v21Resize();v21FsState();});
if(!v21FsApi()){$('v21Full').style.display='none';$('v21HomeHint').style.display='none';}
const _v21UiCache = {};
function v21SetControlVisibility(){
  const restartActive=state==='rule'&&!!restartStateV17&&!!ruleModalState;
  const gameplayState=['ready','play','goal','pens'].includes(state);
  const touchOn=touchUIOn();
  const active=!!(settings.localTouchV21&&matchCfg&&matchCfg.versus&&(gameplayState||restartActive)&&!(state==='ready'&&introFull)&&touchOn);
  const legacyControlsAllowed=touchOn&&(gameplayState||restartActive)&&!(state==='ready'&&introFull);
  const simplified=!!(settings.oneButtonV21&&matchCfg&&!matchCfg.versus&&touchOn&&['ready','play','goal'].includes(state));
  const radarOn=!!(settings.minimapV21&&!settings.powerSave&&(['play','goal'].includes(state)||(state==='ready'&&!introFull)));
  const overlayScreen=!!(screen&&screen!=='pause');
  const fsVisible=state==='menu'?screen==='home':(!overlayScreen&&(['ready','play','goal','replay','paused','end','outro','pens'].includes(state)||restartActive));
  const fsRight=state==='menu'?'max(12px,env(safe-area-inset-right))':'max(68px,env(safe-area-inset-right))';
  if(_v21UiCache.active!==active){_v21UiCache.active=active;v21controls.style.display=active?'block':'none';}
  const hideTbtns=active||!legacyControlsAllowed;
  if(_v21UiCache.hideTbtns!==hideTbtns){_v21UiCache.hideTbtns=hideTbtns;$('tbtns').classList.toggle('hide',hideTbtns);}
  if(_v21UiCache.simplified!==simplified){_v21UiCache.simplified=simplified;['bPass','bSprint','bSwitch','bCross'].forEach(id=>{const el=$(id);if(el)el.style.display=simplified?'none':'';});if(simplified&&$('jbase'))$('jbase').style.display='none';}
  if(_v21UiCache.radarOn!==radarOn){_v21UiCache.radarOn=radarOn;v21radar.style.display=radarOn?'block':'none';}
  const hideMh=state!=='play';
  if(_v21UiCache.hideMateHint!==hideMh){_v21UiCache.hideMateHint=hideMh;const mh=_uiElV57('mateHintV56');if(mh&&hideMh)mh.classList.add('hide');}
  if(_v21UiCache.fsVisible!==fsVisible){_v21UiCache.fsVisible=fsVisible;v21wrap.style.display=fsVisible?'flex':'none';}
  if(_v21UiCache.fsRight!==fsRight){_v21UiCache.fsRight=fsRight;v21wrap.style.right=fsRight;}
}
const _radarWpV57 = new THREE.Vector3();
let _radarBgV63 = null, _radarBgW63 = 0, _radarBgH63 = 0;
function v21DrawRadar(now){
 if(now-v21RadarLast<75)return;v21RadarLast=now;
 if(!_v21UiCache.radarOn||!v21radar.getContext){if(!_v21UiCache.hideMateHint){_v21UiCache.hideMateHint=true;const mh=_uiElV57('mateHintV56');if(mh)mh.classList.add('hide');}return;}
 const c=v21radar.getContext('2d');if(!c)return;
 const w=v21radar.width,h=v21radar.height;
 if(!_radarBgV63||_radarBgW63!==w||_radarBgH63!==h){
  _radarBgW63=w;_radarBgH63=h;_radarBgV63=document.createElement('canvas');_radarBgV63.width=w;_radarBgV63.height=h;
  const bg=_radarBgV63.getContext('2d');
  bg.fillStyle='rgba(15,52,33,.92)';bg.fillRect(0,0,w,h);
  bg.strokeStyle='#ffffff99';bg.lineWidth=1.8;bg.strokeRect(7,7,w-14,h-14);
  const bw=(w-14)*0.16,bh=(h-14)*0.48;
  bg.strokeRect(7,h/2-bh/2,bw,bh);
  bg.strokeRect(w-7-bw,h/2-bh/2,bw,bh);
  bg.beginPath();bg.moveTo(w/2,7);bg.lineTo(w/2,h-7);bg.stroke();
  bg.beginPath();bg.arc(w/2,h/2,h*.17,0,Math.PI*2);bg.stroke();
 }
 c.clearRect(0,0,w,h);c.drawImage(_radarBgV63,0,0);
 const px=x=>7+clamp((x-FX)/Math.max(1,FW),0,1)*(w-14),py=y=>7+clamp((y-FY)/Math.max(1,FH),0,1)*(h-14);
 const cb=(x,y,col,r)=>{c.fillStyle=col;c.beginPath();c.arc(px(x),py(y),r,0,Math.PI*2);c.fill();};
 const activeCow=players&&players[0]&&players[0].cow;
 let passMate=null,openMate=null,bestPassDistSq=Infinity,bestOpenScore=-Infinity;
 const col0=settings.accessProfile==='colorblind'?'#56b4e9':'#39b7ff';
 const col1=settings.accessProfile==='colorblind'?'#e69f00':'#ff9b37';
 if(cows&&cows.length){
  for(let i=0;i<cows.length;i++){
   const q=cows[i];
   if(!q.g||!q.g.visible||q.dismissed)continue;
   if(q.team===0&&q!==activeCow&&q.role!=='gk'){
    const dx=q.x-ball.x,dy=q.y-ball.y,dsq=dx*dx+dy*dy;
    if(dsq<bestPassDistSq){bestPassDistSq=dsq;passMate=q;}
    const oScore=q.x-Math.sqrt(dsq)*.25;
    if(oScore>bestOpenScore){bestOpenScore=oScore;openMate=q;}
   }
  }
  if(!openMate)openMate=passMate;
  for(let i=0;i<cows.length;i++){
   const q=cows[i];
   if(!q.g||!q.g.visible||q.dismissed)continue;
   cb(q.x,q.y,q.team===0?col0:col1,q===activeCow?4.5:3.5);
   if(q===activeCow){c.strokeStyle='#22c55e';c.lineWidth=2;c.beginPath();c.arc(px(q.x),py(q.y),7.5,0,Math.PI*2);c.stroke();}
   else if(q===passMate){c.strokeStyle='#f6ff69';c.lineWidth=1.8;c.beginPath();c.arc(px(q.x),py(q.y),6.5,0,Math.PI*2);c.stroke();}
  }
 }
 cb(ball.x,ball.y,'#ffffff',4.5);
 // Off-screen open teammate directional badge
 let mh=_uiElV57('mateHintV56');
 if(!mh){mh=document.createElement('div');mh.id='mateHintV56';mh.className='hide';document.body.appendChild(mh);}
 if(state==='play'&&openMate&&activeCow&&ball.carrier===activeCow&&camera){
  const wp=_radarWpV57.set(wx(openMate.x),1.2,wz(openMate.y)).project(camera);
  if(Math.abs(wp.x)>0.96||Math.abs(wp.y)>0.94||wp.z>1){
   const dir=wp.x>=0?'→':'←';
   mh.textContent=`${dir} Партнёр #${openMate.num||''} открыт`;
   mh.classList.remove('hide');
   _v21UiCache.hideMateHint=false;
  }else if(!_v21UiCache.hideMateHint){mh.classList.add('hide');_v21UiCache.hideMateHint=true;}
 }else if(!_v21UiCache.hideMateHint){mh.classList.add('hide');_v21UiCache.hideMateHint=true;}
}
function v21SafeProfile(){const d=DEF.playerProfileV21||{};let a=settings.playerProfileV21;if(!a||typeof a!=='object')a=settings.playerProfileV21=Object.assign({},d);return a;}
let _v21AvatarCacheV61 = null, _v21AvatarCacheKeyV61 = '';
function v21ApplyAvatar(force){
  if(!v21AvatarCow||v21AvatarCow.dismissed||!cows.includes(v21AvatarCow)){
    v21AvatarCow=(cows.find(q=>q.team===0&&q.role!=='gk'&&!q.dismissed)||null);
  }
  const c=v21AvatarCow;
  if(!c||!c.g)return;
  const a=v21SafeProfile();
  const key=String(a.coat)+'|'+(a.customCoat?1:0)+'|'+String(a.scarf)+'|'+(a.scarfOn?1:0)+'|'+(a.number||10)+'|'+String(a.surname||'');
  if(!force&&_v21AvatarCacheV61===c&&c._v21AvatarKey===key)return;
  _v21AvatarCacheV61=c; _v21AvatarCacheKeyV61=key;
  if(force)c._skinKeyV54='';
  applyCowSkinV54(c,a);
  c._v21AvatarKey=key;
}
function v21ProfileEditor(){const a=v21SafeProfile();cbOpenModal('playerProfileV21','Редактор внешности',`<div class="cbFeatureGrid"><div class="cbFeatureCard"><label>Цвет меха</label><input id="v21Coat" type="color" value="${a.coat}"></div><div class="cbFeatureCard"><label>Цвет шарфа</label><input id="v21Scarf" type="color" value="${a.scarf}"></div></div><label>Номер игрока</label><input id="v21Number" type="number" min="1" max="99" value="${a.number}"><label>Фамилия</label><input id="v21Surname" type="text" maxlength="12" value="${cbEsc(a.surname)}"><label>Любимое празднование</label><select id="v21Celebration">${['Прыжок','Вращение','Танец','Поклон','Указать на трибуны','Скольжение на коленях','Поднять руки','Командный жест'].map((n,i)=>`<option value="${i}" ${+a.celebration===i?'selected':''}>${n}</option>`).join('')}</select><label><input id="v21ScarfOn" type="checkbox" ${a.scarfOn?'checked':''}> Шарф</label><button class="mi pri" data-a="v21ProfileSave">Сохранить внешний вид</button><p class="cbFeatureStat">Внешность применяется к управляемой корове и сохраняется на этом устройстве.</p>`);}
const v21Achievements=[{id:'match1',name:'Первый матч',desc:'Заверши первый матч',icon:'⚽',ok:()=>settings.played>=1},{id:'win1',name:'Первая победа',desc:'Выиграй матч',icon:'🥇',ok:()=>settings.wins>=1},{id:'goals10',name:'Бомбардир',desc:'Забей 10 голов',icon:'🎯',ok:()=>settings.goals>=10},{id:'wins5',name:'Серия побед',desc:'Добейся 5 побед',icon:'🔥',ok:()=>settings.wins>=5},{id:'cup1',name:'Обладатель кубка',desc:'Выиграй турнирный трофей',icon:'🏆',ok:()=>Array.isArray(settings.trophyCabinet)&&settings.trophyCabinet.length>0}];
function v21UnlockAchievements(){const arr=settings.achievementsV21||(settings.achievementsV21=[]);let changed=false;v21Achievements.forEach(a=>{if(a.ok()&&!arr.includes(a.id)){arr.push(a.id);changed=true;}});if(changed)save();}
function v21AchievementsModal(){v21UnlockAchievements();const unlock=settings.achievementsV21||[];cbOpenModal('achievementsV21','Достижения',`<p class="cbFeatureStat">Значки открываются автоматически и сохраняются вместе с прогрессом.</p><div class="cbFeatureGrid">${v21Achievements.map(a=>`<div class="cbFeatureCard" style="opacity:${unlock.includes(a.id)?1:.45}"><div style="font-size:32px">${a.icon}</div><b>${a.name}</b><div class="cbFeatureStat">${a.desc}</div><small>${unlock.includes(a.id)?'✅ Открыто':'🔒 Не открыто'}</small></div>`).join('')}</div><h3>Трофеи (${(settings.trophyCabinet||[]).length})</h3><button class="mi pri" data-a="trophies">Открыть полку трофеев</button><button class="mi" data-a="featureClose">Закрыть</button>`);}
function v21RecordsModal(){const rows=settings.localRecords||[];cbOpenModal('recordsV21','Локальные рекорды',`<div class="cbFeatureGrid"><div class="cbFeatureCard"><b>Матчи</b><div style="font-size:24px">${rows.length}</div></div><div class="cbFeatureCard"><b>Голы</b><div style="font-size:24px">${rows.reduce((n,r)=>n+(+r.goals||0),0)}</div></div><div class="cbFeatureCard"><b>Лучший счёт</b><div style="font-size:24px">${Math.max(0,...rows.map(r=>r.score?+r.score[0]||0:0))}</div></div></div>${rows.slice(0,25).map(r=>`<div class="cbFeatureCard"><b>${cbEsc(r.a||'Команда')} ${r.score&&r.score[0]||0} : ${r.score&&r.score[1]||0} ${cbEsc(r.b||'Соперник')}</b><div class="cbFeatureStat">${cbEsc(r.date||'')} · ${cbEsc(r.mode||'Матч')}</div></div>`).join('')||'<p class="cbFeatureStat">Сыграй матч, чтобы начать историю.</p>'}<button class="mi" data-a="featureClose">Закрыть</button>`);}
function v21OpenTutorial(){v21TutPage=0;v21TutorialRender();}function v21TutorialRender(){const pages=[['Движение','Веди стиком на своей стороне экрана или используй WASD. Стрелки работают для второго игрока.'],['Удар и пас','«УДАР» завершает атаку, «ПАС» отдаёт мяч партнёру. Удерживай рывок только когда нужно ускориться.'],['Защита','Кнопка «СМЕНА» переключает управляемую корову. Двигайся к сопернику и перекрывай направление передачи.'],['Сохраняй прогресс','Карьера, рекорды, внешний вид и трофеи сохраняются локально в браузере.']];const p=pages[v21TutPage];cbOpenModal('tutorialV21','Обучение · '+(v21TutPage+1)+'/'+pages.length,`<p>${p[0]}</p><p class="cbFeatureStat">${p[1]}</p><div class="cbFeatureGrid"><button class="mi" data-a="v21TutPrev" ${v21TutPage===0?'disabled':''}>Назад</button><button class="mi pri" data-a="v21TutNext">${v21TutPage===pages.length-1?'Завершить':'Далее'}</button></div>`);}
let v21LastSpoken=0;
const v21OldSay=say;say=function(key,force){const r=v21OldSay(key,force);try{if(!settings.commentaryVoiceV21||!settings.comment||!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window))return r;const now=Date.now();if(!force&&now-v21LastSpoken<5500)return r;const phrase=String($('commentary')&&$('commentary').textContent||'').trim();if(!phrase)return r;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(phrase);u.lang=({ru:'ru-RU',en:'en-GB',fr:'fr-FR',es:'es-ES',tr:'tr-TR',az:'az-AZ'})[settings.lang]||'ru-RU';u.rate=.96;u.pitch=.9;u.volume=clamp((settings.vMaster||80)/100,0,1);window.speechSynthesis.speak(u);v21LastSpoken=now;}catch (e) { window.__cbLog && window.__cbLog(e); }return r;};
const v21OldSettingChanged=onSettingChanged;onSettingChanged=function(k){v21OldSettingChanged(k);if(k==='commentaryVoiceV21'&& !settings.commentaryVoiceV21 && 'speechSynthesis' in window){try{window.speechSynthesis.cancel();}catch (e) { window.__cbLog && window.__cbLog(e); }}if(k==='accessProfile')cbApplyAccess();};
const _v21RenderHome=renderHome;renderHome=function(){_v21RenderHome();};
Object.assign(ACT,{
 v21Profile(){v21ProfileEditor();},v21ProfileSave(){const n=$('v21Number'),s=$('v21Surname'),co=$('v21Coat'),sc=$('v21Scarf'),ce=$('v21Celebration');const nextCoat=co&&co.value||'#d8dce2';const customCoat=nextCoat.toLowerCase()!==String(DEF.playerProfileV21.coat).toLowerCase();settings.playerProfileV21={coat:nextCoat,customCoat,scarf:sc&&sc.value||'#22c55e',scarfOn:!!$('v21ScarfOn')?.checked,horns:!!$('v21Horns')?.checked,number:clamp(+(n&&n.value)||10,1,99),surname:String(s&&s.value||'PLAYER').trim().slice(0,12)||'PLAYER',celebration:clamp(+(ce&&ce.value)||0,0,7)};save();v21ApplyAvatar(true);cbCloseModal();},
 v21Achievements(){v21AchievementsModal();},v21Records(){v21RecordsModal();},v21Photo(){cbOpenPhoto('photo');},v21Tutorial(){v21OpenTutorial();},v21TutPrev(){v21TutPage=Math.max(0,v21TutPage-1);v21TutorialRender();},v21TutNext(){if(v21TutPage>=3){settings.tutDone=true;save();cbCloseModal();return;}v21TutPage++;v21TutorialRender();},
 v21LocalVersus(){settings.localTouchV21=true;save();openTeams('versus');},v21DisableLocal(){settings.localTouchV21=false;save();v21SetControlVisibility();}
});
// Keep the selected celebration for the player's team and apply the saved look to the controlled cow.
const v21OldGoal=goal;goal=function(team){v21OldGoal(team);const a=v21SafeProfile();if(team===0&&celeb)celeb.celebrationV15=clamp(+a.celebration||0,0,7);};
const v21OldSyncScene=syncScene;syncScene=function(dt){v21OldSyncScene(dt);try{v21ApplyAvatar();v21DrawRadar(performance.now());v21SetControlVisibility();}catch (e) { window.__cbLog && window.__cbLog(e); }};
const v21OldStepGame=stepGame;stepGame=function(dt){if(photoModeState&&photoModeState.active)return;return v21OldStepGame(dt);};
// Single-button mode: assist the controlled player towards the ball, while preserving original shot physics and AI.
const v21OldGather=gather;gather=function(p){const o=v21OldGather(p);if(settings.oneButtonV21&&p&&p.id===1&&state==='play'&&!(matchCfg&&matchCfg.versus)){const c=p.cow||cows.find(q=>q.team===0&&q.role!=='gk');if(c){let tx=ball.x,ty=ball.y;if(ball.carrier&&ball.carrier.team===0){tx=FX+FW-8;ty=H/2;}const dx=tx-c.x,dy=ty-c.y,m=Math.hypot(dx,dy)||1;o.x=dx/m;o.y=dy/m;}o.pass=false;o.cross=false;o.sw=false;}if(settings.localTouchV21&&matchCfg&&matchCfg.versus&&(['play','ready','goal','pens'].includes(state)||(state==='rule'&&!!restartStateV17&&!!ruleModalState))){const side=p.id===1?'left':'right',v=v21JoyState[side],a=v21TouchActions[side];if(v.id!==null){o.x=v.x;o.y=v.y;}if(a.kick)o.kick=true;if(a.pass)o.pass=true;if(a.sprint)o.sprint=true;if(a.switch)o.sw=true;}return o;};
// Photo mode slider camera is already available; dragging the dark overlay also orbits the free camera.
document.addEventListener('pointerdown',e=>{if(!photoModeState.active||e.target.closest('input,button,select')||!e.target.closest('#cbFeatureModal'))return;v21PhotoDrag={id:e.pointerId,x:e.clientX,y:e.clientY};});
document.addEventListener('pointermove',e=>{if(!v21PhotoDrag||e.pointerId!==v21PhotoDrag.id)return;const dx=e.clientX-v21PhotoDrag.x,dy=e.clientY-v21PhotoDrag.y;photoModeState.angle=(photoModeState.angle+dx*.45+360)%360;photoModeState.height=clamp(photoModeState.height-dy*.035,2,22);v21PhotoDrag.x=e.clientX;v21PhotoDrag.y=e.clientY;const el=$('cbAngleVal');if(el)el.textContent=Math.round(photoModeState.angle)+'°';const h=$('cbHeightVal');if(h)h.textContent=photoModeState.height.toFixed(1);});
document.addEventListener('pointerup',e=>{if(v21PhotoDrag&&e.pointerId===v21PhotoDrag.id)v21PhotoDrag=null;});
// Two local touch sticks/actions. Capturing only the background touch avoids stealing presses from the controls.
document.addEventListener('pointerdown',e=>{if(!(settings.localTouchV21&&matchCfg&&matchCfg.versus&&touchUIOn()&&['play','ready','goal'].includes(state)))return;if(e.target.closest('.v21action,[data-a],input,button'))return;const side=e.clientX<innerWidth/2?'left':'right',v=v21JoyState[side];if(v.id!==null)return;v.id=e.pointerId;v.ox=e.clientX;v.oy=e.clientY;v.x=v.y=0;v21joy.style.display='block';v21joy.style.left=e.clientX+'px';v21joy.style.top=e.clientY+'px';e.preventDefault();e.stopPropagation();},true);
document.addEventListener('pointermove',e=>{for(const side of ['left','right']){const v=v21JoyState[side];if(v.id!==e.pointerId)continue;let dx=e.clientX-v.ox,dy=e.clientY-v.oy,m=Math.hypot(dx,dy),R=52;if(m>R){dx=dx/m*R;dy=dy/m*R;}v.x=clamp(dx/R,-1,1);v.y=clamp(dy/R,-1,1);v21joy.style.left=v.ox+'px';v21joy.style.top=v.oy+'px';e.preventDefault();e.stopPropagation();}},true);
function v21ReleasePointer(e){for(const side of ['left','right']){const v=v21JoyState[side];if(v.id===e.pointerId){v.id=null;v.x=v.y=0;v21joy.style.display='none';}}}document.addEventListener('pointerup',v21ReleasePointer,true);document.addEventListener('pointercancel',v21ReleasePointer,true);
v21controls.querySelectorAll('.v21action').forEach(b=>{const [side,key]=b.dataset.v21action.split('-');const down=e=>{e.preventDefault();v21TouchActions[side][key==='switch'?'switch':key]=true;try{b.setPointerCapture(e.pointerId)}catch (_) { window.__cbLog && window.__cbLog(_); };};const up=()=>{v21TouchActions[side][key==='switch'?'switch':key]=false;};b.addEventListener('pointerdown',down);['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,up));});
const v21OldApplyUI=applyUIState;applyUIState=function(){v21OldApplyUI();v21SetControlVisibility();};
const v21OldFinish=finishMatchNow;finishMatchNow=function(){const r=v21OldFinish();v21UnlockAchievements();return r;};
// Make the selected avatar visible as soon as a match is built and in menu previews where possible.
const v21OldStartMatch=startMatch;startMatch=function(cfg){const r=v21OldStartMatch(cfg);v21AvatarCow=null;return r;};
// iPhone Safari does not expose document-level fullscreen; inform users rather than leaving a dead control.
if(!v21FsApi()){$('v21HomeHint').style.display='none';$('v21HomeHint').textContent='На iPhone/iPad Safari полного экрана для страницы нет. Добавьте игру на экран «Домой».';}

// v32: keep touch controls available and functional during throw-ins, corners and goal kicks.
const _v21SetControlVisibilityV32=v21SetControlVisibility;
v21SetControlVisibility=function(){_v21SetControlVisibilityV32();if(state==='rule'&&restartStateV17&&ruleModalState&&touchUIOn()){const legacy=$('tbtns');if(legacy)legacy.classList.remove('hide');if(settings.localTouchV21&&matchCfg&&matchCfg.versus){v21controls.style.display='block';if(legacy)legacy.classList.add('hide');}}};

// ================== v24: focused cow/stadium/ball-boundary fixes ==================
// The tunnel is created in scene space after the stadium objects are scaled. Keep it aligned to the selected pitch size.
const _ensureTunnelV24 = ensureTunnelEntrance;
ensureTunnelEntrance = function(){
  _ensureTunnelV24();
  const t = scene.getObjectByName('CowballTunnelEntrance');
  if (t) {
    const f = fieldVisualScale || 1;
    t.position.set(0, 0, -(hz + 3) * f);
    t.scale.setScalar(f);
    t.traverse(o=>{ if(o.isMesh){o.castShadow=false;o.receiveShadow=false;} });
    freezeStatic(t);
  }
};

// Render kit number, surname, and captain stripe flush on the torso texture instead of floating decals/blocks.
function ensureCowKitLabelV24(c){
  if(!c||!c.g)return;
  applyCowSkinV54(c, (typeof v21AvatarCow!=='undefined'&&v21AvatarCow===c)?v21SafeProfile():null);
}

// Shadows are restricted to the player models. In one-shadow mode the directional light owns the map;
// in four-shadow mode the four stadium spotlights own it. Quality 'off' still disables all maps.
let fourShadowFallbackV24=false, fourShadowLowSinceV24=0, fourShadowStatusV24='';
function fourShadowsRequestedV24(){return false;}   // четыре тени убраны: сильно роняли FPS
function applyShadowPolicyV24(){
  const qualityOn=settings.shadowQ!=='off'&&!__cbIsSoftwareGl;
  const wantFour=fourShadowsRequestedV24()&&!fourShadowFallbackV24&&qualityOn;
  const lvShadow=gfxLevel();
  const shadowPreset=settings.shadowQ==='auto'?(lvShadow==='low'?'off':lvShadow==='med'?'low':lvShadow==='ultra'?'ultra':'high'):settings.shadowQ;
  const wantAny=qualityOn&&shadowPreset!=='off'&&(wantFour||settings.shadowQ!=='off');
  const shadowSize=shadowPreset==='low'?768:shadowPreset==='medium'?1024:(shadowPreset==='ultra'&&!IS_TOUCH)?1536:1024;
  renderer.shadowMap.enabled=!!wantAny;
  shadowMat.opacity=renderer.shadowMap.enabled?0.25:0.48;
  renderer.shadowMap.type=shadowPreset==='low'?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;
  const setShadowSize=(light,q)=>{if(!light||!light.shadow)return;if(light.shadow.mapSize.x!==q||light.shadow.mapSize.y!==q){if(light.shadow.map){light.shadow.map.dispose();light.shadow.map=null;}light.shadow.mapSize.set(q,q);}};
  dirL.castShadow=!!(wantAny&&!wantFour);
  applyPitchShadowBoundsV61(_shadowFocusXV73,_shadowFocusZV73,true);
  dirL.shadow.bias=-0.00018;dirL.shadow.normalBias=0.024;dirL.shadow.radius=IS_TOUCH?1.4:(shadowPreset==='ultra'?1.25:1.55);
  setShadowSize(dirL,IS_TOUCH?Math.min(1024,shadowSize):shadowSize);
  stadiumSpots.forEach((light,i)=>{
    light.castShadow=!!(wantFour&&i<4);
    if(light.castShadow){const q=IS_TOUCH?512:Math.min(1024,shadowSize);setShadowSize(light,q);light.shadow.bias=-0.00025;light.shadow.normalBias=0.025;light.shadow.radius=IS_TOUCH?2:3;light.shadow.camera.near=.5;light.shadow.camera.far=85;}
    else if(light.shadow&&light.shadow.map){light.shadow.map.dispose();light.shadow.map=null;}
  });
  scene.traverse(o=>{if(o.isMesh){const caster=!!o.userData.cowballPlayerCaster||!!o.userData.cowballPropCaster;o.castShadow=!!(wantAny&&caster);if(o.userData.cowballPlayerCaster)o.receiveShadow=false;}});
  fourShadowStatusV24= __cbIsSoftwareGl ? 'Программный рендер: активны облегчённые контактные тени.' : !qualityOn ? 'Тени выключены общим параметром «Тени».' : fourShadowFallbackV24 ? 'Производительность низкая: автоматически оставлена одна тень. Переключите «Четыре тени» вручную, чтобы повторить попытку.' : wantFour ? 'Активны четыре теневые карты прожекторов; тени отбрасывают только коровы-игроки.' : 'Активна одна теневая карта; тени отбрасывают только коровы-игроки.';
  return wantFour;
}
const _makeCowShadowV24=makeCow;
makeCow=function(team,role,hatIdx){
  const rig=_makeCowShadowV24(team,role,hatIdx), g=rig&&rig.g?rig.g:rig;   // makeCow возвращает объект {g, body, legs...}, а не Group
  if(g&&g.traverse){g.traverse(o=>{if(o.isMesh){o.userData.cowballPlayerCaster=true;o.castShadow=true;o.receiveShadow=false;}});g.userData.cowballPlayerCaster=true;}
  return rig;
};
const _buildStandsShadowV24=buildStands;
buildStands=function(){const r=_buildStandsShadowV24();if(standRoot)standRoot.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});return r;};
const _onSettingV24=onSettingChanged;
onSettingChanged=function(k){_onSettingV24(k);if(k==='fourShadows'||k==='gfx'||k==='shadowQ'){fourShadowFallbackV24=false;fourShadowLowSinceV24=0;applyShadowPolicyV24();}};
const _renderSettingsV24=renderSettings;
renderSettings=function(){
  _renderSettingsV24();
};

// Cows, goals, and the ball cast crisp shadows; stands remain non-casters for speed.
scene.traverse(o=>{if(o.isMesh){o.castShadow=!!(o.userData.cowballPlayerCaster||o.userData.cowballPropCaster);}});
applyShadowPolicyV24();

// Keep the custom shadow policy as the final authority after preset/resize reconfiguration.
const _applyGfxQualityV24=applyGfxQuality;
applyGfxQuality=function(){const r=_applyGfxQualityV24();if(typeof applyShadowPolicyV24==='function')applyShadowPolicyV24();return r;};

// Create the kit decals and maintain captain armbands outside the render-time geometry build path.
let _lastKitCowV57 = null;
const _syncSceneKitV24=syncScene;
syncScene=function(dt){
  _syncSceneKitV24(dt);
  if(state==='play'||state==='ready'||state==='goal'||state==='outro'){
    const p0cow = players && players[0] ? players[0].cow : null;
    if (p0cow !== _lastKitCowV57) _lastKitCowV57 = p0cow;
    if (!cows._skinsSyncedV61) {
      let missing = false;
      for (let i = 0; i < cows.length; i++) {
        if (!cows[i]._skinKeyV54) { ensureCowKitLabelV24(cows[i]); missing = true; }
      }
      cows._skinsSyncedV61 = !missing;
    }
  }
};

// Automatic safeguard: if four-shadow mode sustains a low frame rate for 2.5 seconds, fall back to one shadow.
const _loopShadowGuardV24=loop;
loop=function(now){
  _loopShadowGuardV24(now);
  const t=Number(now)||performance.now(), active=fourShadowsRequestedV24()&&!fourShadowFallbackV24&&settings.shadowQ!=='off';
  if(active && Number.isFinite(fpsAvg) && fpsAvg<28){if(!fourShadowLowSinceV24)fourShadowLowSinceV24=t;if(t-fourShadowLowSinceV24>2500){fourShadowFallbackV24=true;applyShadowPolicyV24();if(screen==='settings')renderSettings();}}else if(!active||fpsAvg>34)fourShadowLowSinceV24=0;
};

// ================== v26: Group 1 corrective pass ==================
// Out-of-bounds is checked by the physics helper and again after collision correction; the old predictive
// cbOutOfBounds() helper is retained for compatibility but is no longer called in parallel.
// Keep crowd/stand meshes explicitly non-shadow-casting after a stadium rebuild.
const _buildStandsGroup1V26=buildStands;
buildStands=function(){const result=_buildStandsGroup1V26();if(standRoot)standRoot.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});return result;};
// Re-apply the one-vs-four-shadow policy after each match builds new player meshes. This keeps all newly
// spawned cows (including keepers) as the only objects allowed to cast shadows.
const _buildMatchGroup1V26=buildMatch;
buildMatch=function(cfg){const result=_buildMatchGroup1V26(cfg);applyShadowPolicyV24();return result;};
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
    for (let i = snowTrimV57.length - 1; i >= 0; i--) { if (snowTrimV57[i]?.userData?.isDugoutTrim) snowTrimV57.splice(i, 1); }
    if (_sdV28) { if (_sdV28.parent) _sdV28.parent.remove(_sdV28); (_sdV28.userData.own || []).forEach(o => o && o.dispose && o.dispose()); _sdV28 = null; }
    if (!standRoot) return;
    const mode = settings.stadium || 'classic', lite = !!settings.powerSave || gfxLevel() === 'low';
    const g = new THREE.Group(), own = []; g.userData.own = own;
    const E = hx + gDepth + 3.6, outer = E + 4.4, Xo = E + 8 * 1.25 + 4, Zn = hz + 3 + 10 * 1.25 + 4, Zs = hz + 3 + 8 * 1.25 + 4;
    let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const lam = c => { const m = new THREE.MeshLambertMaterial({ color: c }); own.push(m); return m; };
    const bas = c => { const m = new THREE.MeshBasicMaterial({ color: c }); own.push(m); return m; };
    const dummy = new THREE.Object3D();
    const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 8), CON = new THREE.ConeGeometry(1, 1, 8), PYR = new THREE.ConeGeometry(1, 1, 4), SPH = new THREE.SphereGeometry(1, 8, 6);
    own.push(BOX, CYL, CON, PYR, SPH);
    // t = [x, y, z, rotY, sx, sy, sz]; y — центр объекта
    const inst = (geo, mat, list) => {
      if (!list.length) return;
      const im = new THREE.InstancedMesh(geo, mat, list.length);
      list.forEach((t, i) => { const sx = t[4] === undefined ? 1 : t[4], sy = t[5] === undefined ? sx : t[5], sz = t[6] === undefined ? sx : t[6];
        dummy.position.set(t[0], t[1], t[2]); dummy.rotation.set(0, t[3] || 0, 0); dummy.scale.set(sx, sy, sz); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
      im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; g.add(im);
    };
    const mergedPlanes = (mat, rects) => {
      const parts = [], tmp = [];
      for (let i = 0; i < rects.length; i++) {
        const [x0, x1, z0, z1] = rects[i];
        const p = new THREE.PlaneGeometry(Math.abs(x1 - x0), Math.abs(z1 - z0));
        p.rotateX(-Math.PI / 2); tmp.push(p);
        parts.push({ g: p, x: (x0 + x1) / 2, y: -0.012, z: (z0 + z1) / 2 });
      }
      const m = new THREE.Mesh(mergeGeos(parts), mat);
      own.push(m.geometry); g.add(m);
      tmp.forEach(p => p.dispose());
    };
    const strip = (c, x0, x1, z0, z1) => mergedPlanes(lam(c), [[x0, x1, z0, z1]]);
    const ground = c => mergedPlanes(lam(c), [[-170, 170, -170, -Zn], [-170, 170, Zs, 170], [-170, -Xo, -Zn, Zs], [Xo, 170, -Zn, Zs]]);
    const dark = lam(0x2a303c), steel = lam(0x8a94a6), glow = bas(0xfff6d8);

    // --- прожекторные мачты в четырёх углах (у всех стилей) ---
    const corners = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(c => [c[0] * (E + 10), c[1] * (hz + 8)]);
    inst(CYL, dark, corners.map(c => [c[0], 13, c[1], 0, 0.55, 26, 0.55]));
    inst(BOX, dark, corners.map(c => [c[0], 26.6, c[1], Math.atan2(-c[0], -c[1]), 8, 3.6, 0.8]));
    inst(BOX, glow, corners.map(c => { const l = Math.hypot(c[0], c[1]), o = 0.55; return [c[0] - c[0] / l * o, 26.6, c[1] - c[1] / l * o, Math.atan2(-c[0], -c[1]), 7.2, 3, 0.2]; }));

    const xs = (a, b, st) => { const r = []; for (let x = a; x <= b + 0.01; x += st) r.push(x); return r; };
    if (mode === 'classic') {
      // арочный фасад за главной и дальней трибунами + флагштоки
      const px = xs(-outer, outer, 6), brick = lam(0x7a4a3a), cream = lam(0xd8cfb8);
      inst(BOX, brick, px.map(x => [x, 7, -Zn + 2, 0, 1.4, 14, 1.4]).concat(px.map(x => [x, 7, Zs - 2, 0, 1.4, 14, 1.4])));
      inst(BOX, cream, [[0, 14.4, -Zn + 2, 0, outer * 2 + 2, 1.2, 1.8], [0, 14.4, Zs - 2, 0, outer * 2 + 2, 1.2, 1.8]]);
      if (!lite) { const fl = []; for (let z = -hz; z <= hz; z += 12) { fl.push([-(Xo + 2), 5, z, 0, .12, 10, .12]); fl.push([(Xo + 2), 5, z, 0, .12, 10, .12]); }
        inst(BOX, steel, fl); inst(BOX, lam(0xd0384a), fl.map(f => [f[0] + .5, 9.2, f[2], 0, 1, .7, .05])); }
    } else if (mode === 'arena') {
      // огромные видеоэкраны на торцах и светодиодное кольцо
      const frame = lam(0x161b26), scr = bas(0x4fa3ff), led = bas(0xc6d6ff);
      [-1, 1].forEach(s => { const a = s > 0 ? -Math.PI / 2 : Math.PI / 2; inst(BOX, frame, [[s * (Xo + 6), 13, 0, a, 22, 9, .8]]); inst(BOX, scr, [[s * (Xo + 5.5), 13, 0, a, 20.5, 7.6, .2]]); inst(BOX, steel, [[s * (Xo + 6), 5, 0, 0, .8, 10, .8]]); });
      inst(BOX, led, [[0, 9.5, -Zn + 1, 0, outer * 2, .3, .3], [0, 9.5, Zs - 1, 0, outer * 2, .3, .3]]);
    } else if (mode === 'dome') {
      // кольцевая ферма над чашей: балки и колонны
      const beam = lam(0xaab4cc), ry = 22;
      inst(BOX, beam, [[0, ry, -Zn + 3, 0, Xo * 2, 1, 1.2], [0, ry, Zs - 3, 0, Xo * 2, 1, 1.2], [-Xo + 1, ry, (Zs - Zn) / 2, 0, 1.2, 1, Zn + Zs], [Xo - 1, ry, (Zs - Zn) / 2, 0, 1.2, 1, Zn + Zs]]);
      const cols = []; xs(-Xo + 1, Xo - 1, (Xo - 1) / 3).forEach(x => { cols.push([x, ry / 2, -Zn + 3, 0, .7, ry, .7], [x, ry / 2, Zs - 3, 0, .7, ry, .7]); });
      xs(-Zn + 3, Zs - 3, (Zn + Zs - 6) / 3).forEach(z => { cols.push([-Xo + 1, ry / 2, z, 0, .7, ry, .7], [Xo - 1, ry / 2, z, 0, .7, ry, .7]); });
      inst(BOX, steel, cols);
      if (!lite) inst(BOX, glow, [[0, ry - .7, -Zn + 3, 0, Xo * 2 - 6, .25, .4], [0, ry - .7, Zs - 3, 0, Xo * 2 - 6, .25, .4]]);
    } else if (mode === 'coastal') {
      // море за торцами, песчаный пляж, пальмы с текстурами, маяк
      const sandMat = lam(0xe6d29a); cbLoadTex('sand-desert.png', { rx: 10, ry: 10 }, tx => { sandMat.map = tx; sandMat.needsUpdate = true; });
      mergedPlanes(sandMat, [[-170, -Xo, -Zn, Zs], [Xo, 170, -Zn, Zs]]);
      mergedPlanes(lam(0x1b8fb0), [[-170, -Xo - 22, -Zn, Zs], [Xo + 22, 170, -Zn, Zs]]);
      const trunks = [], tops = [], n = lite ? 8 : 22;
      for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1, z = -Zn + 6 + rnd() * (Zn + Zs - 12), x = side * (Xo + 4 + rnd() * 14), h = 5 + rnd() * 3;
        trunks.push([x, h / 2, z, 0, .28, h, .28]); tops.push([x, h + .8, z, rnd() * 6, 2.6, 1.1, 2.6]); }
      const pTrunk = lam(0xa07a50), pTop = lam(0x2f9e4a);
      cbLoadTex('wood-bark.png', { rx: 2, ry: 3 }, tx => { pTrunk.map = tx; pTrunk.needsUpdate = true; });
      cbLoadTex('tree-foliage.png', { rx: 2, ry: 2 }, tx => { pTop.map = tx; pTop.needsUpdate = true; });
      inst(CYL, pTrunk, trunks); inst(CON, pTop, tops);
      inst(CYL, lam(0xf4f4f4), [[-(Xo + 28), 8, -hz - 6, 0, 2.2, 16, 2.2]]); inst(CYL, lam(0xd0384a), [[-(Xo + 28), 12, -hz - 6, 0, 2.3, 4, 2.3]]); inst(CON, lam(0x2a303c), [[-(Xo + 28), 17.5, -hz - 6, 0, 2.6, 3, 2.6]]); inst(SPH, glow, [[-(Xo + 28), 16.2, -hz - 6, 0, 1, 1, 1]]);
    } else if (mode === 'neon') {
      // неоновые линии и вертикальные световые стелы
      const mg = bas(0xff2fd6), cy = bas(0x2ff3ff), lime = bas(0xc7ff3d);
      inst(BOX, mg, [[0, 11, -Zn + 1, 0, outer * 2, .35, .35], [0, 11, Zs - 1, 0, outer * 2, .35, .35]]);
      inst(BOX, cy, [[-Xo + 1, 11, (Zs - Zn) / 2, 0, .35, .35, Zn + Zs], [Xo - 1, 11, (Zs - Zn) / 2, 0, .35, .35, Zn + Zs]]);
      const st = []; for (let i = -3; i <= 3; i++) { st.push([i * (outer / 3.2), 9, -Zn - 2, 0, .5, 18, .5]); st.push([i * (outer / 3.2), 9, Zs + 2, 0, .5, 18, .5]); }
      inst(BOX, lime, st);
      if (!lite) mergedPlanes(lam(0x1a1030), [[-170, 170, -170, -Zn], [-170, 170, Zs, 170]]);
    } else if (mode === 'royal') {
      // золотые башни с куполами, знамёна и парадная арка
      const gold = lam(0xe0b341), stone = lam(0xcfc5d8), red = lam(0x9b1d3a);
      inst(CYL, stone, corners.map(c => [c[0] * 1.25, 6, c[1] * 1.1, 0, 2.4, 12, 2.4])); inst(CON, gold, corners.map(c => [c[0] * 1.25, 14, c[1] * 1.1, 0, 3.1, 5, 3.1])); inst(SPH, gold, corners.map(c => [c[0] * 1.25, 17.2, c[1] * 1.1, 0, .6, .6, .6]));
      const bn = []; xs(-outer + 8, outer - 8, 14).forEach(x => { bn.push([x, 8, -Zn + 1.2, 0, 3, 8, .15], [x, 8, Zs - 1.2, 0, 3, 8, .15]); });
      inst(BOX, red, bn); inst(BOX, gold, bn.map(b => [b[0], b[1] + 4.3, b[2], 0, 3.4, .35, .3]));
      inst(BOX, stone, [[-6, 8, Zs + 1, 0, 2.2, 16, 2.2], [6, 8, Zs + 1, 0, 2.2, 16, 2.2], [0, 15.5, Zs + 1, 0, 14, 2.5, 2.4]]);
    } else if (mode === 'desert') {
      // песок, колонны из песчаника, пирамиды и барханы с текстурой песка
      const sandGround = lam(0xd9b77a), sand = lam(0xc99a5c), sandD = lam(0xb98a4e), pyrM = lam(0xd8b06a), p = [];
      cbLoadTex('sand-desert.png', { rx: 18, ry: 18 }, tx => { sandGround.map = tx; sandGround.needsUpdate = true; });
      cbLoadTex('sand-desert.png', { rx: 4, ry: 4 }, tx => { pyrM.map = tx; sand.map = tx; pyrM.needsUpdate = sand.needsUpdate = true; });
      mergedPlanes(sandGround, [[-170, 170, -170, -Zn], [-170, 170, Zs, 170], [-170, -Xo, -Zn, Zs], [Xo, 170, -Zn, Zs]]);
      xs(-outer, outer, 9).forEach(x => { p.push([x, 6, -Zn + 2, 0, 2, 12, 2], [x, 6, Zs - 2, 0, 2, 12, 2]); });
      inst(BOX, sand, p); inst(BOX, sandD, [[0, 12.6, -Zn + 2, 0, outer * 2 + 3, 1.4, 2.6], [0, 12.6, Zs - 2, 0, outer * 2 + 3, 1.4, 2.6]]);
      inst(PYR, pyrM, [[-(Xo + 40), 17, -hz - 20, Math.PI / 4, 24, 34, 24], [-(Xo + 70), 12, hz + 20, Math.PI / 4, 16, 24, 16], [Xo + 55, 14, -hz - 10, Math.PI / 4, 20, 28, 20]]);
      const dn = [], cc = [], n = lite ? 6 : 16;
      for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1; dn.push([side * (Xo + 8 + rnd() * 50), 0, (rnd() - .5) * 150, rnd() * 3, 12 + rnd() * 14, 2.5 + rnd() * 2, 8 + rnd() * 6]); if (i < 8) cc.push([side * (Xo + 4 + rnd() * 10), 1.3, (rnd() - .5) * 90, 0, .3, 2.6, .3]); }
      inst(SPH, sand, dn); inst(CYL, lam(0x3f8f45), cc);
    } else if (mode === 'winter') {
      // снег, ели и сугробы с текстурой снега, коры и хвои
      const snowG = lam(0xeef6ff), snowM = lam(0xffffff), wTrunk = lam(0x6c482c), wPine = lam(0x22784d);
      cbLoadTex('snow-sparkle.png', { rx: 18, ry: 18 }, tx => { snowG.map = tx; snowG.needsUpdate = true; });
      cbLoadTex('snow-sparkle.png', { rx: 3, ry: 3 }, tx => { snowM.map = tx; snowM.needsUpdate = true; });
      cbLoadTex('wood-bark.png', { rx: 2, ry: 2 }, tx => { wTrunk.map = tx; wTrunk.needsUpdate = true; });
      cbLoadTex('tree-foliage.png', { rx: 2, ry: 2 }, tx => { wPine.map = tx; wPine.needsUpdate = true; });
      mergedPlanes(snowG, [[-170, 170, -170, -Zn], [-170, 170, Zs, 170], [-170, -Xo, -Zn, Zs], [Xo, 170, -Zn, Zs]]);
      const pine = [], pine2 = [], trunk = [], n = lite ? 12 : 40;
      for (let i = 0; i < n; i++) { const ring = rnd(), sx = rnd() < .5 ? -1 : 1, onSide = rnd() < .5; let x, z;
        if (onSide) { x = sx * (Xo + 3 + rnd() * 26); z = (rnd() * (Zn + Zs)) - Zn; } else { x = (rnd() - .5) * 2 * (outer + 20); z = (rnd() < .5 ? -(Zn + 3 + rnd() * 22) : (Zs + 3 + rnd() * 22)); }
        const h = 6 + rnd() * 5 + ring; trunk.push([x, 1, z, 0, .35, 2, .35]); pine.push([x, 2.5 + h * .3, z, 0, 2.3 + ring, h * .6, 2.3 + ring]); pine2.push([x, 2.5 + h * .62, z, 0, 1.6 + ring * .6, h * .5, 1.6 + ring * .6]); }
      inst(CYL, wTrunk, trunk); inst(CON, wPine, pine); inst(CON, snowM, pine2);
      const dr = []; for (let i = 0; i < (lite ? 8 : 22); i++) dr.push([(rnd() - .5) * 2 * Xo, 0, rnd() < .5 ? -(Zn + 1 + rnd() * 6) : (Zs + 1 + rnd() * 6), rnd() * 3, 6 + rnd() * 6, 1.6 + rnd(), 3 + rnd() * 3]);
      inst(SPH, snowM, dr);
    }
    // Скамейки запасных (изогнутый дымчатый козырёк, индивидуальные кресла, кулер, фишки), туннель выхода команд, ТВ-камеры, стюарды, запасные мячи и пиропушки
    if (!lite) {
      const dgZ = -(hz + 2.25);
      const matGlass = new THREE.MeshStandardMaterial({ color: 0x18253a, roughness: 0.14, metalness: 0.28, transparent: true, opacity: 0.62 });
      const tallyM = new THREE.MeshBasicMaterial({ color: 0xff2b3a, toneMapped: false });
      const hiVisM = lam(0xeef036), orangeConeM = lam(0xff6b1a), bottleM = bas(0x38bdf8), boardM = lam(0x28743c), blackLensM = lam(0x0d121d);
      own.push(matGlass, tallyM);

      // Walkout player tunnel arch + 4th-official substitution booth centered behind north touchline
      inst(BOX, dark, [
        [0, 1.32, -(hz + 3.25), 0, 2.7, 2.55, 1.2],
        [0, 0.56, -(hz + 1.55), 0, 0.12, 1.12, 0.12],
        [0, 1.18, -(hz + 1.55), 0, 0.68, 0.42, 0.10]
      ]);
      inst(BOX, steel, [[-1.38, 1.32, -(hz + 2.70), 0, 0.16, 2.55, 0.22], [1.38, 1.32, -(hz + 2.70), 0, 0.16, 2.55, 0.22], [0, 2.58, -(hz + 2.70), 0, 2.92, 0.18, 0.24]]);
      inst(BOX, bas(0x070b14), [[0, 1.18, -(hz + 2.72), 0, 2.38, 2.32, 0.14]]);
      inst(BOX, glow, [
        [0, 2.38, -(hz + 2.66), 0, 2.1, 0.09, 0.08],
        [0, 1.18, -(hz + 1.49), 0, 0.56, 0.28, 0.03]
      ]);

      // Dashed painted technical area markings along north dugouts (batched into 1 mesh)
      const techParts = [], techFrontZ = -(hz + 0.45), techBackZ = dgZ + 0.92;
      const techTmp = new THREE.PlaneGeometry(1, 1); techTmp.rotateX(-Math.PI / 2);
      const addTechDash = (x, z, w, d) => {
        const pg = techTmp.clone(); pg.scale(w, 1, d);
        techParts.push({ g: pg, x, y: 0.016, z });
      };
      [-6.5, 6.5].forEach(cx => {
        for (let dx = -2.4; dx <= 2.45; dx += 0.85) addTechDash(cx + dx, techFrontZ, 0.52, 0.08);
        for (let sx = -1; sx <= 1; sx += 2) {
          for (let dz = techBackZ; dz <= techFrontZ; dz += 0.55) addTechDash(cx + sx * 2.55, dz, 0.08, 0.34);
        }
      });
      const techMesh = new THREE.Mesh(mergeGeos(techParts), bas(0xe4ebf2));
      own.push(techMesh.geometry); techParts.forEach(p => p.g.dispose()); techTmp.dispose();
      g.add(techMesh);

      // Dugout steel ribs + sloped smoked-glass roof canopy + rear panel
      inst(BOX, matGlass, [[-6.5, 1.66, dgZ + 0.02, 0, 4.42, 0.08, 1.44], [6.5, 1.66, dgZ + 0.02, 0, 4.42, 0.08, 1.44]]);
      inst(BOX, matGlass, [[-6.5, 0.94, dgZ - 0.66, 0, 4.38, 1.44, 0.06], [6.5, 0.94, dgZ - 0.66, 0, 4.38, 1.44, 0.06]]);
      inst(BOX, dark, [
        [-8.64, 0.85, dgZ - 0.55, 0, 0.14, 1.66, 0.14], [-4.36, 0.85, dgZ - 0.55, 0, 0.14, 1.66, 0.14],
        [4.36, 0.85, dgZ - 0.55, 0, 0.14, 1.66, 0.14], [8.64, 0.85, dgZ - 0.55, 0, 0.14, 1.66, 0.14],
        [-8.64, 1.62, dgZ, 0, 0.10, 0.12, 1.48], [-4.36, 1.62, dgZ, 0, 0.10, 0.12, 1.48],
        [4.36, 1.62, dgZ, 0, 0.10, 0.12, 1.48], [8.64, 1.62, dgZ, 0, 0.10, 0.12, 1.48]
      ]);
      const kit0 = lam(0x2f6bff), kit1 = lam(0xe23b3b), seat0M = lam(0x1b3e99), seat1M = lam(0x882323);
      _dugoutKitMatsV28 = { kit0, kit1, seat0M, seat1M };
      syncDugoutKitColorsV28();
      const seat0 = [], seat1 = [];
      [-1.35, -0.45, 0.45, 1.35].forEach(ox => {
        seat0.push([-6.5 + ox, 0.34, dgZ - 0.15, 0, 0.56, 0.14, 0.54], [-6.5 + ox, 0.66, dgZ - 0.40, 0, 0.52, 0.60, 0.12]);
        seat1.push([6.5 + ox, 0.34, dgZ - 0.15, 0, 0.56, 0.14, 0.54], [6.5 + ox, 0.66, dgZ - 0.40, 0, 0.52, 0.60, 0.12]);
      });
      inst(BOX, seat0M, seat0);
      inst(BOX, seat1M, seat1);

      // Drinks crates, water bottles, warm-up cones & coaching tactic board
      inst(BOX, dark, [[-9.15, 0.18, dgZ + 0.15, 0, 0.55, 0.32, 0.38], [9.15, 0.18, dgZ + 0.15, 0, 0.55, 0.32, 0.38]]);
      inst(CYL, bottleM, [
        [-9.25, 0.42, dgZ + 0.12, 0, 0.05, 0.22, 0.05], [-9.05, 0.42, dgZ + 0.18, 0, 0.05, 0.22, 0.05],
        [9.05, 0.42, dgZ + 0.12, 0, 0.05, 0.22, 0.05], [9.25, 0.42, dgZ + 0.18, 0, 0.05, 0.22, 0.05]
      ]);
      inst(CON, orangeConeM, [
        [-10.1, 0.14, dgZ + 0.35, 0, 0.16, 0.28, 0.16], [-10.55, 0.14, dgZ + 0.35, 0, 0.16, 0.28, 0.16],
        [10.1, 0.14, dgZ + 0.35, 0, 0.16, 0.28, 0.16], [10.55, 0.14, dgZ + 0.35, 0, 0.16, 0.28, 0.16]
      ]);
      inst(CYL, steel, [[-3.7, 0.58, dgZ + 0.25, 0, 0.04, 1.15, 0.04], [3.7, 0.58, dgZ + 0.25, 0, 0.04, 1.15, 0.04]]);
      inst(BOX, boardM, [[-3.7, 1.08, dgZ + 0.26, 0, 0.72, 0.48, 0.05], [3.7, 1.08, dgZ + 0.26, 0, 0.72, 0.48, 0.05]]);

      // Broadcast TV cameras on tripods + red tally LEDs + cameramen (4 corners + behind goals)
      const camSpots = [
        [-(hx + 2.6), hz + 1.8], [hx + 2.6, hz + 1.8],
        [-(hx + 2.6), -(hz + 1.8)], [hx + 2.6, -(hz + 1.8)],
        [-(hx + gDepth + 1.5), -3.2], [hx + gDepth + 1.5, 3.2]
      ];
      const camTripods = [], camBodies = [], camLenses = [], camTallies = [], camOps = [];
      camSpots.forEach(([cx, cz]) => {
        const yaw = Math.atan2(-cx, -cz);
        const fx = Math.sin(yaw), fz = Math.cos(yaw);
        camTripods.push([cx, 0.55, cz, yaw, 0.08, 1.1, 0.08]);
        camBodies.push([cx, 1.24, cz, yaw, 0.34, 0.28, 0.52]);
        camLenses.push([cx + fx * 0.34, 1.24, cz + fz * 0.34, yaw, 0.12, 0.12, 0.28]);
        camTallies.push([cx + fx * 0.18, 1.42, cz + fz * 0.18, yaw, 0.07, 0.07, 0.07]);
        camOps.push([cx - fx * 0.58, 0.58, cz - fz * 0.58, yaw, 0.30, 0.92, 0.26]);
      });
      inst(CYL, steel, camTripods);
      inst(BOX, dark, camBodies);
      inst(BOX, blackLensM, camLenses);
      inst(SPH, tallyM, camTallies);
      inst(BOX, lam(0x1f2838), camOps);

      // Touchline stewards in hi-vis vests & spare match ball pedestals behind goals
      const stewards = [];
      [-hx * 0.78, -hx * 0.28, hx * 0.28, hx * 0.78].forEach(sx => {
        stewards.push([sx, 0.52, hz + 1.95, Math.PI, 0.34, 0.88, 0.28]);
      });
      inst(BOX, hiVisM, stewards);
      const ballSpots = [[-(hx + gDepth + 1.2), 2.5], [hx + gDepth + 1.2, -2.5]];
      inst(CYL, steel, ballSpots.map(([bx, bz]) => [bx, 0.26, bz, 0, 0.08, 0.52, 0.08]));
      inst(SPH, lam(0xf8fafc), ballSpots.map(([bx, bz]) => [bx, 0.62, bz, 0, 0.24, 0.24, 0.24]));

      // Corner goal-line pyro cannon housings
      const pyroPads = [
        [-(hx + 0.7), -gw * 0.56], [-(hx + 0.7), gw * 0.56],
        [hx + 0.7, -gw * 0.56], [hx + 0.7, gw * 0.56]
      ];
      inst(CYL, dark, pyroPads.map(([px, pz]) => [px, 0.16, pz, 0, 0.18, 0.32, 0.18]));

      const snowMTrim = bas(0xf2f7ff);
      const snowTrimMesh = new THREE.InstancedMesh(BOX, snowMTrim, 2);
      [[-6.5, 1.75, dgZ], [6.5, 1.75, dgZ]].forEach((p, idx) => {
        dummy.position.set(p[0], p[1], p[2]); dummy.rotation.set(0, 0, 0); dummy.scale.set(4.46, 0.07, 1.46); dummy.updateMatrix(); snowTrimMesh.setMatrixAt(idx, dummy.matrix);
      });
      snowTrimMesh.instanceMatrix.needsUpdate = true; snowTrimMesh.frustumCulled = false;
      snowTrimMesh.userData.isDugoutTrim = true;
      snowTrimMesh.visible = (curEnv && curEnv.weather === 'snow') || mode === 'winter';
      g.add(snowTrimMesh); snowTrimV57.push(snowTrimMesh);

      // Cow-styled dugout head (natural cream coat, dark brow, pink cow snout, small horns) + batched sub InstancedMeshes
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
      const mkCoach = (bx, by, bz) => {
        const dg = new THREE.Group(); dg.position.set(bx, by, bz);
        const body = new THREE.Mesh(BOX, coatM); body.scale.set(0.34, 0.52, 0.26); body.position.y = 0.44; dg.add(body);
        const head = new THREE.Mesh(cowSubHeadGeo, cowHeadMat); head.position.set(0, 0.84, 0.04); dg.add(head);
        const armL = new THREE.Mesh(BOX, coatM); armL.scale.set(0.1, 0.36, 0.1); armL.position.set(-0.24, 0.46, 0.02); dg.add(armL);
        const armR = new THREE.Mesh(BOX, coatM); armR.scale.set(0.1, 0.36, 0.1); armR.position.set(0.24, 0.46, 0.02); dg.add(armR);
        dg.traverse(o => { o.userData.dynamicV57 = true; });
        g.add(dg);
        dugoutCowsV57.push({ role: 'coach', g: dg, bx, by, bz, armL, armR, head });
      };
      mkCoach(-6.5 + 2.6, 0.16, dgZ + 0.55);
      mkCoach(6.5 - 2.6, 0.16, dgZ + 0.55);

      const subKit0IM = new THREE.InstancedMesh(BOX, kit0, 4);
      const subKit1IM = new THREE.InstancedMesh(BOX, kit1, 4);
      const subHeadIM = new THREE.InstancedMesh(cowSubHeadGeo, cowHeadMat, 8);
      [subKit0IM, subKit1IM, subHeadIM].forEach(im => {
        im.frustumCulled = false; im.userData.dynamicV57 = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(im);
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
    freezeStatic(g);
    standRoot.add(g); _sdV28 = g;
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
  clearParticles(); bannerEl().innerHTML = ''; chipTxt = ''; const chEl = _uiElV57('chips'); if (chEl) chEl.innerHTML = '';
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
        if (effParts()) for (let k = 0; k < 10; k++) sparkPool.spawn(wx(t.x), t.h, wz(t.y), (_fxRandV72() - 0.5) * 0.08, 0.05 + _fxRandV72() * 0.06, (_fxRandV72() - 0.5) * 0.08, 0xffd23f, 22);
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
        if (effParts()) for (let k = 0; k < 12; k++) sparkPool.spawn(wx(me.x), 0.7, wz(me.y), (_fxRandV72() - 0.5) * 0.09, 0.06 + _fxRandV72() * 0.06, (_fxRandV72() - 0.5) * 0.09, 0xb8ff3d, 24);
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

// ===== Cowball v29 polish: Ultimate Team presentation, card-opening sequence, replay controls,
// saved tactics, seasonal limited cards and expanded local career features. =====

// Fresh installs start on Ultra as requested; existing saved graphics choices are preserved above.
// The existing frame-time adaptive-resolution controller remains active for mobile devices.

const UTX_V29_TRANSLATIONS = {
  'Открыть пак': ['Open pack','Ouvrir le pack','Abrir sobre','Paketi aç','Paketi aç'],
  'Сезонный пак': ['Season pack','Pack saisonnier','Sobre de temporada','Sezon paketi','Mövsüm paketi'],
  'Сезонная серия': ['Seasonal edition','Édition saisonnière','Edición de temporada','Sezon sürümü','Mövsüm buraxılışı'],
  'Вероятности': ['Odds','Probabilités','Probabilidades','Olasılıklar','Ehtimallar'],
  'Новый пак готов': ['Your pack is ready','Votre pack est prêt','Tu sobre está listo','Paketin hazır','Paketin hazırdır'],
  'Нажми, чтобы раскрыть': ['Tap to reveal','Touchez pour révéler','Toca para revelar','Açmak için dokun','Açmaq üçün toxun'],
  'Вскрываем пак…': ['Opening pack…','Ouverture du pack…','Abriendo sobre…','Paket açılıyor…','Paket açılır…'],
  'Карточка получена!': ['Player revealed!','Joueur révélé !','¡Jugador revelado!','Oyuncu açıldı!','Oyunçu açıldı!'],
  'Сезонная карточка получена!': ['Season card revealed!','Carte de saison révélée !','¡Carta de temporada revelada!','Sezon kartı açıldı!','Mövsüm kartı açıldı!'],
  'Редкость скоро будет раскрыта': ['Rarity reveal incoming','La rareté sera bientôt révélée','Pronto se revelará la rareza','Nadirlik birazdan açıklanacak','Nadirlik az sonra açıqlanacaq'],
  'Забрать карточку': ['Collect player','Récupérer la carte','Añadir carta','Kartı al','Kartı götür'],
  'Открыть ещё пак': ['Open another pack','Ouvrir un autre pack','Abrir otro sobre','Başka paket aç','Başqa paket aç'],
  'Добавлена в коллекцию': ['Added to your collection','Ajouté à la collection','Añadida a la colección','Koleksiyona eklendi','Kolleksiyaya əlavə edildi'],
  'Ограниченная серия': ['Limited edition','Édition limitée','Edición limitada','Sınırlı seri','Məhdud buraxılış'],
  'Редкий сезонный дизайн': ['Rare seasonal design','Design saisonnier rare','Diseño de temporada poco común','Nadir sezon tasarımı','Nadir mövsüm dizaynı'],
  'Твой состав': ['Your squad','Votre équipe','Tu plantilla','Kadron','Heyətin'],
  'Рейтинг состава': ['Squad rating','Note de l’équipe','Valoración de plantilla','Kadro puanı','Heyət reytinqi'],
  'Карточки': ['Cards','Cartes','Cartas','Kartlar','Kartlar'],
  'Клубная химия': ['Club chemistry','Collectif du club','Química del club','Kulüp kimyası','Klub kimyası'],
  'Сезонный рынок': ['Season market','Marché de saison','Mercado de temporada','Sezon pazarı','Mövsüm bazarı'],
  'Старт карьеры': ['Start career','Démarrer la carrière','Iniciar carrera','Kariyere başla','Karyeraya başla'],
  'Продолжить сезон': ['Continue season','Continuer la saison','Continuar temporada','Sezonu sürdür','Mövsümü davam et'],
  'Начать следующий сезон': ['Start next season','Démarrer la saison suivante','Iniciar la próxima temporada','Sonraki sezonu başlat','Növbəti mövsümə başla'],
  'Трансферный рынок карьеры': ['Career transfer market','Marché des transferts carrière','Mercado de fichajes','Kariyer transfer pazarı','Karyera transfer bazarı'],
  'Академия': ['Academy','Académie','Academia','Akademi','Akademiya'],
  'Цели совета': ['Board objectives','Objectifs du conseil','Objetivos de la directiva','Yönetim hedefleri','Rəhbərliyin məqsədləri'],
  'Купить игрока': ['Sign player','Recruter le joueur','Fichar jugador','Oyuncuyu transfer et','Oyunçunu al'],
  'Создать молодого игрока': ['Generate youth prospect','Créer un jeune joueur','Generar juvenil','Genç oyuncu oluştur','Gənc oyunçu yarat'],
  'Подписать в основу': ['Promote to first team','Intégrer à l’équipe première','Subir al primer equipo','A takıma yükselt','Əsas heyətə götür'],
  'Тренировать +1': ['Train +1','Entraîner +1','Entrenar +1','+1 geliştir','+1 məşq etdir'],
  'Забрать награду совета': ['Claim board reward','Récupérer la récompense','Cobrar recompensa','Yönetim ödülünü al','Rəhbərlik mükafatını götür'],
  'Сохранённые тактики': ['Saved tactics','Tactiques enregistrées','Tácticas guardadas','Kayıtlı taktikler','Yadda saxlanmış taktikalar'],
  'Сохранить тактику': ['Save tactic','Enregistrer la tactique','Guardar táctica','Taktiği kaydet','Taktikanı saxla'],
  'Загрузить тактику': ['Load tactic','Charger la tactique','Cargar táctica','Taktiği yükle','Taktikanı yüklə'],
  'Удалить тактику': ['Delete tactic','Supprimer la tactique','Eliminar táctica','Taktiği sil','Taktikanı sil'],
  'Пауза повтора': ['Pause replay','Pause du ralenti','Pausar repetición','Tekrarı duraklat','Təkrarı dayandır'],
  'Продолжить повтор': ['Resume replay','Reprendre le ralenti','Continuar repetición','Tekrara devam et','Təkrara davam et'],
  'Скорость повтора': ['Replay speed','Vitesse du ralenti','Velocidad de repetición','Tekrar hızı','Təkrar sürəti'],
  'Трансфер': ['Transfer','Transfert','Fichaje','Transfer','Transfer'],
  'Молодой игрок': ['Youth player','Jeune joueur','Jugador juvenil','Genç oyuncu','Gənc oyunçu'],
  'Сезонная цель выполнена!': ['Season objective complete!','Objectif de saison atteint !','¡Objetivo de temporada completado!','Sezon hedefi tamamlandı!','Mövsüm hədəfi tamamlandı!'],
  'Не хватает бюджета': ['Not enough budget','Budget insuffisant','Presupuesto insuficiente','Yeterli bütçe yok','Büdcə kifayət etmir'],
  'Этот игрок уже подписан': ['This player is already signed','Ce joueur a déjà signé','Este jugador ya está fichado','Bu oyuncu zaten transfer edildi','Bu oyunçu artıq transfer olunub'],
  'Нужна активная карьера': ['Start a career first','Commencez une carrière','Primero inicia una carrera','Önce kariyere başla','Əvvəl karyera başlat'],
  'Новый игрок академии': ['New academy player','Nouveau joueur de l’académie','Nuevo jugador de academia','Yeni akademi oyuncusu','Akademiyanın yeni oyunçusu'],
  'Отмена': ['Cancel','Annuler','Cancelar','İptal','Ləğv et'],
  'Повтор превращён в монеты': ['Duplicate converted to coins','Doublon converti en pièces','Duplicado convertido en monedas','Tekrar jetona dönüştürüldü','Təkrar sikkəyə çevrildi'],
  '60% золото · 40% особая · редкий сезонный дизайн': ['60% gold · 40% special · rare seasonal design','60 % or · 40 % spéciale · design saisonnier rare','60 % oro · 40 % especial · diseño de temporada raro','%60 altın · %40 özel · nadir sezon tasarımı','60% qızıl · 40% xüsusi · nadir mövsüm dizaynı'],
  'Клуб карьеры': ['Career club','Club de carrière','Club de carrera','Kariyer kulübü','Karyera klubu'],
  'Обзор': ['Overview','Aperçu','Resumen','Genel bakış','İcmal'],
  'Карьера клуба': ['Club career','Carrière du club','Carrera del club','Kulüp kariyeri','Klub karyerası'],
  'Сезоны, результаты, бюджет, трансферы и академия сохраняются локально в этом браузере.': ['Seasons, results, budget, transfers and academy are saved in this browser.','Les saisons, résultats, le budget, les transferts et l’académie sont sauvegardés dans ce navigateur.','Las temporadas, resultados, presupuesto, fichajes y academia se guardan en este navegador.','Sezonlar, sonuçlar, bütçe, transferler ve akademi bu tarayıcıda kaydedilir.','Mövsümlər, nəticələr, büdcə, transferlər və akademiya bu brauzerdə saxlanılır.'],
  'Сезоны, трансферы, академия и цели совета': ['Seasons, transfers, academy and board objectives','Saisons, transferts, académie et objectifs du conseil','Temporadas, fichajes, academia y objetivos de la directiva','Sezonlar, transferler, akademi ve yönetim hedefleri','Mövsümlər, transferlər, akademiya və rəhbərliyin hədəfləri'],
  'Сезон': ['Season','Saison','Temporada','Sezon','Mövsüm'],
  'Бюджет': ['Budget','Budget','Presupuesto','Bütçe','Büdcə'],
  'Локальные деньги клуба': ['Local club funds','Fonds locaux du club','Fondos locales del club','Kulübün yerel bütçesi','Klubun yerli büdcəsi'],
  'Победы в сезоне': ['Season wins','Victoires de la saison','Victorias de la temporada','Sezon galibiyetleri','Mövsüm qələbələri'],
  'подписанных игроков': ['signed players','joueurs recrutés','jugadores fichados','transfer edilen oyuncu','transfer edilmiş oyunçu'],
  'Трансферы дают бонусы скорости, удара и защиты в матчах карьеры. Молодые игроки из академии могут развиваться тренировками.': ['Transfers boost pace, shooting and defense in career matches. Academy prospects can improve through training.','Les transferts améliorent la vitesse, le tir et la défense en carrière. Les jeunes de l’académie progressent à l’entraînement.','Los fichajes mejoran velocidad, tiro y defensa en la carrera. Los juveniles pueden progresar entrenando.','Transferler kariyer maçlarında hız, şut ve savunmayı artırır. Akademi oyuncuları antrenmanla gelişebilir.','Transferlər karyera matçlarında sürət, zərbə və müdafiəni artırır. Akademiya oyunçuları məşqlə inkişaf edə bilər.'],
  'Подписывай игроков за бюджет клуба. Подписанные игроки повышают общие характеристики команды в последующих матчах карьеры.': ['Sign players with the club budget. New signings improve team attributes in later career matches.','Recrutez des joueurs avec le budget du club. Les recrues améliorent l’équipe lors des prochains matchs de carrière.','Ficha jugadores con el presupuesto del club. Los fichajes mejoran al equipo en los siguientes partidos de carrera.','Kulüp bütçesiyle oyuncu al. Yeni transferler sonraki kariyer maçlarında takım özelliklerini artırır.','Klub büdcəsi ilə oyunçu al. Yeni transferlər növbəti karyera matçlarında komanda göstəricilərini artırır.'],
  'История трансферов': ['Transfer history','Historique des transferts','Historial de fichajes','Transfer geçmişi','Transfer tarixçəsi'],
  'Пока нет трансферов.': ['No transfers yet.','Aucun transfert pour le moment.','Todavía no hay fichajes.','Henüz transfer yok.','Hələ transfer yoxdur.'],
  'Создавай молодых игроков, тренируй их и подписывай в основную команду. Академия ограничена пятью игроками.': ['Create youth players, train them and promote them to the first team. The academy holds up to five players.','Créez des jeunes, entraînez-les et faites-les passer en équipe première. L’académie accueille cinq joueurs maximum.','Crea juveniles, entrénalos y súbelos al primer equipo. La academia admite hasta cinco jugadores.','Genç oyuncular oluştur, antrenman yaptır ve A takıma al. Akademi en fazla beş oyuncu tutar.','Gənc oyunçular yarat, məşq etdir və əsas komandaya götür. Akademiyada ən çox beş oyunçu ola bilər.'],
  'Академия пока пустая.': ['The academy is empty for now.','L’académie est vide pour le moment.','La academia está vacía por ahora.','Akademi şimdilik boş.','Akademiya hələlik boşdur.'],
  'Потенциал': ['Potential','Potentiel','Potencial','Potansiyel','Potensial'],
  'тренировка': ['training','entraînement','entrenamiento','antrenman','məşq'],
  'Совет ждёт от клуба не менее 6 побед и 18 забитых голов за сезон. Награда за обе цели — 1 500 монет.': ['The board expects at least 6 wins and 18 goals this season. Completing both objectives rewards 1,500 coins.','Le conseil attend au moins 6 victoires et 18 buts cette saison. Les deux objectifs rapportent 1 500 pièces.','La directiva espera al menos 6 victorias y 18 goles esta temporada. Completar ambos objetivos otorga 1.500 monedas.','Yönetim bu sezon en az 6 galibiyet ve 18 gol bekliyor. İki hedef de tamamlanırsa 1.500 jeton verilir.','Rəhbərlik bu mövsüm ən azı 6 qələbə və 18 qol gözləyir. Hər iki hədəfə görə 1 500 sikkə verilir.'],  'Совет ждёт от клуба не менее 6 побед и 18 забитых голов за сезон. Награда за обе цели — 1 500 монет в бюджет.': ['The board expects at least 6 wins and 18 goals this season. Completing both objectives adds 1,500 coins to the budget.','Le conseil attend au moins 6 victoires et 18 buts cette saison. Les deux objectifs ajoutent 1 500 pièces au budget.','La directiva espera al menos 6 victorias y 18 goles esta temporada. Completar ambos objetivos añade 1.500 monedas al presupuesto.','Yönetim bu sezon en az 6 galibiyet ve 18 gol bekliyor. İki hedef tamamlanınca bütçeye 1.500 jeton eklenir.','Rəhbərlik bu mövsüm ən azı 6 qələbə və 18 qol gözləyir. Hər iki hədəfə görə büdcəyə 1 500 sikkə əlavə olunur.'],
  'Забитые голы': ['Goals scored','Buts marqués','Goles marcados','Atılan goller','Vurulan qollar'],
  'цель': ['target','objectif','objetivo','hedef','hədəf'],
  'Награда уже получена': ['Reward already claimed','Récompense déjà récupérée','Recompensa ya cobrada','Ödül zaten alındı','Mükafat artıq götürülüb'],
  'Уже в клубе': ['Already at the club','Déjà au club','Ya está en el club','Zaten kulüpte','Artıq klubdadır'],
  'Название тактики': ['Tactic name','Nom de la tactique','Nombre de la táctica','Taktik adı','Taktikanın adı'],
  'На этой схеме нет сохранённой расстановки.': ['There is no saved formation for this setup.','Aucune disposition enregistrée pour ce schéma.','No hay una formación guardada para este esquema.','Bu diziliş için kaydedilmiş yerleşim yok.','Bu sxem üçün yadda saxlanmış düzülüş yoxdur.'],
  'Выбери 5×5 или 11×11 и открой вкладку «Команда».': ['Choose 5×5 or 11×11 and open the Team tab.','Choisissez 5×5 ou 11×11 puis ouvrez l’onglet Équipe.','Elige 5×5 u 11×11 y abre la pestaña Equipo.','5×5 veya 11×11 seçip Takım sekmesini aç.','5×5 və ya 11×11 seçib Komanda bölməsini aç.'],
  'Можно сохранить максимум 8 тактик. Удали одну и попробуй снова.': ['You can save up to 8 tactics. Delete one and try again.','Vous pouvez enregistrer 8 tactiques maximum. Supprimez-en une puis réessayez.','Puedes guardar un máximo de 8 tácticas. Elimina una e inténtalo de nuevo.','En fazla 8 taktik kaydedebilirsin. Birini silip tekrar dene.','Ən çox 8 taktika saxlamaq olar. Birini sil və yenidən cəhd et.'],
  'Тактика сохранена для': ['This tactic is saved for','Cette tactique est enregistrée pour','Esta táctica se guardó para','Bu taktik şu diziliş için kaydedildi:','Bu taktika bunun üçün saxlanılıb:'],
  'В настройках матча выбери такой размер состава.': ['Choose the same squad size in match settings.','Choisissez la même taille d’équipe dans les paramètres du match.','Elige el mismo tamaño de equipo en los ajustes del partido.','Maç ayarlarında aynı kadro boyutunu seç.','Matç parametrlərində eyni heyət ölçüsünü seç.'],
  'Выбери вымышленный клуб. Сезоны, результаты, бюджет, трансферы и академия сохраняются локально в этом браузере.': ['Choose a fictional club. Seasons, results, budget, transfers and academy are saved in this browser.','Choisissez un club fictif. Les saisons, résultats, budget, transferts et académie sont sauvegardés dans ce navigateur.','Elige un club ficticio. Las temporadas, resultados, presupuesto, fichajes y academia se guardan en este navegador.','Kurgusal bir kulüp seç. Sezonlar, sonuçlar, bütçe, transferler ve akademi bu tarayıcıda kaydedilir.','Uydurma klub seç. Mövsümlər, nəticələr, büdcə, transferlər və akademiya bu brauzerdə saxlanılır.'],
  'Рейтинг': ['Rating','Note','Valoración','Puan','Reytinq'],
  'История сезонов': ['Season history','Historique des saisons','Historial de temporadas','Sezon geçmişi','Mövsüm tarixçəsi'],
  'Академия уже заполнена: максимум пять игроков.': ['The academy is full: maximum five players.','L’académie est pleine : cinq joueurs maximum.','La academia está llena: máximo cinco jugadores.','Akademi dolu: en fazla beş oyuncu.','Akademiya doludur: maksimum beş oyunçu.']
};
Object.keys(UTX_V29_TRANSLATIONS).forEach(k => {
  UTX_DICT[k] = UTX_V29_TRANSLATIONS[k];
  // Keep reverse translations in sync so changing language repeatedly never leaves stale text.
  (UTX_V29_TRANSLATIONS[k] || []).forEach(v => { if (v && v !== k) UTX_FROM[v] = k; });
});

/* UT v29 styling & reveal wrappers moved to /styles/cowball-v72.css and /src/modules/ut.ts */

// Replay controls: pause/continue and speed presets operate on the existing recorded replay frames.
let replayPausedV29 = false;
let replaySpeedV29 = 1;
function updateReplayControlsV29() {
  const p = $('replayPauseV29'), s = $('replaySpeedV29');
  if (p) { p.textContent = replayPausedV29 ? '▶' : 'Ⅱ'; p.title = utxT(replayPausedV29 ? 'Продолжить повтор' : 'Пауза повтора'); p.setAttribute('aria-label', p.title); }
  if (s) { s.textContent = `${replaySpeedV29}×`; s.title = utxT('Скорость повтора'); s.setAttribute('aria-label', s.title); }
}
if ($('replayTag') && !$('replayPauseV29')) $('replayTag').insertAdjacentHTML('afterbegin', '<button class="replayControlV29" id="replayPauseV29" data-a="replayPauseV29" aria-label="Пауза повтора">Ⅱ</button><button class="replayControlV29" id="replaySpeedV29" data-a="replaySpeedV29" aria-label="Скорость повтора">1×</button>');
const scElV57 = $('replayScrubV57');
if (scElV57 && !scElV57._boundV57) {
  scElV57._boundV57 = true;
  scElV57.addEventListener('input', () => {
    if (state !== 'replay' || !replayFrames || replayFrames.length < 2) return;
    replayPausedV29 = true;
    updateReplayControlsV29();
    replayIdx = clamp(Number(scElV57.value) || 0, 0, Math.max(0, replayFrames.length - 1.001));
    applyReplay(0);
    cows.forEach(c => { c.rx = wx(c.x); c.rz = wz(c.y); });
    syncScene(0.05);
  });
}
const startReplayV29Base = startReplay;
startReplay = function() { replayPausedV29 = false; replaySpeedV29 = 1; updateReplayControlsV29(); return startReplayV29Base.apply(this, arguments); };
const endReplayV29Base = endReplay;
endReplay = function() { replayPausedV29 = false; replaySpeedV29 = 1; updateReplayControlsV29(); return endReplayV29Base.apply(this, arguments); };
const stepGameV29Base = stepGame;
stepGame = function(dt) { if (state === 'replay') { if (replayPausedV29) return; return stepGameV29Base.call(this, dt * replaySpeedV29); } return stepGameV29Base.call(this, dt); };

// Save up to eight formation/style presets directly from the existing Kick-off tactics screen.
settings.tacticalPresetsV29 = Array.isArray(settings.tacticalPresetsV29) ? settings.tacticalPresetsV29.filter(p=>p&&typeof p==='object') : [];
let tacticPresetWidgetV29 = null;
function renderTacticPresetWidgetV29() {
  const ov = $('tacOv');
  if (!ov) { if (tacticPresetWidgetV29) tacticPresetWidgetV29.remove(); tacticPresetWidgetV29 = null; return; }
  if (!tacticPresetWidgetV29) { tacticPresetWidgetV29 = document.createElement('div'); tacticPresetWidgetV29.id='cbTacticPresetsV29'; document.body.appendChild(tacticPresetWidgetV29); }
  const tabs = Array.from(ov.querySelectorAll('.kotabs button'));
  const onTab = tabs.findIndex(b=>b.classList.contains('on'));
  if (onTab !== 1) { tacticPresetWidgetV29.classList.remove('show'); return; }
  const presets = settings.tacticalPresetsV29;
  tacticPresetWidgetV29.classList.add('show');
  tacticPresetWidgetV29.innerHTML = `<div class="cbtpTitle">${utxT('Сохранённые тактики')} · ${presets.length}/8</div><div class="cbtpRow"><input id="cbtpNameV29" maxlength="22" placeholder="${utxT('Название тактики')}" aria-label="Название тактики"><button class="pri" data-cbtac="save">${utxT('Сохранить тактику')}</button></div><div class="cbtpRow" style="margin-top:6px"><select id="cbtpPickV29" aria-label="${utxT('Сохранённые тактики')}">${presets.map((p,i)=>`<option value="${i}">${cbEsc(p.name)} · ${cbEsc(p.form||'—')} · ${cbEsc(p.style||'bal')}</option>`).join('')||`<option value="">${utxT('Пусто')}</option>`}</select><button data-cbtac="load">${utxT('Загрузить тактику')}</button><button data-cbtac="delete">${utxT('Удалить тактику')}</button></div>`;
  utxTranslateDOM(tacticPresetWidgetV29);
}
const tacticPresetObserverV29 = new MutationObserver(records=>{
  if (!$('tacOv') && !tacticPresetWidgetV29) return;
  if (records.length && records.every(r=>tacticPresetWidgetV29 && (r.target===tacticPresetWidgetV29 || tacticPresetWidgetV29.contains(r.target)))) return;
  renderTacticPresetWidgetV29();
});
tacticPresetObserverV29.observe(document.body,{childList:true,subtree:true});
document.addEventListener('click',function(e){
  const btn=e.target.closest('[data-cbtac]');if(!btn)return;
  const op=btn.dataset.cbtac, sel=$('cbtpPickV29'), idx=sel?Number(sel.value):-1;
  if(op==='save') {
    const form=$('tacOv')?.querySelector('.fb.on')?.dataset.f||'';
    const style=$('tacOv')?.querySelector('.sty button.on[data-s]')?.dataset.s||'bal';
    const size=Number(settings.size)||5;
    if(!form){cbAlert(utxT('На этой схеме нет сохранённой расстановки.')+' '+utxT('Выбери 5×5 или 11×11 и открой вкладку «Команда».'));return;}
    const name=String(($('cbtpNameV29')&&$('cbtpNameV29').value)||`Тактика ${settings.tacticalPresetsV29.length+1}`).trim().slice(0,22)||`Тактика ${settings.tacticalPresetsV29.length+1}`;
    const entry={name,form,style,size,kitA:0,updated:Date.now()};
    const old=settings.tacticalPresetsV29.findIndex(p=>p.name.toLowerCase()===name.toLowerCase());
    if(old>=0)settings.tacticalPresetsV29[old]=entry;else if(settings.tacticalPresetsV29.length<8)settings.tacticalPresetsV29.push(entry);else{cbAlert(utxT('Можно сохранить максимум 8 тактик. Удали одну и попробуй снова.'));return;}
    save();renderTacticPresetWidgetV29();
  } else if(op==='load') {
    const p=settings.tacticalPresetsV29[idx];if(!p)return;
    if(Number(p.size)!==Number(settings.size)){cbAlert(utxT('Тактика сохранена для')+' '+p.size+'×'+p.size+'. '+utxT('В настройках матча выбери такой размер состава.'));return;}
    settings.formation=p.form;settings.style=p.style||'bal';save();
    const f=$('tacOv')?.querySelector(`.fb[data-f="${CSS.escape(p.form)}"]`);if(f)f.click();
    setTimeout(()=>{const s=$('tacOv')?.querySelector(`.sty button[data-s="${CSS.escape(p.style||'bal')}"]`);if(s)s.click();renderTacticPresetWidgetV29();},20);
  } else if(op==='delete') {
    if(idx<0||!settings.tacticalPresetsV29[idx])return;
    settings.tacticalPresetsV29.splice(idx,1);save();renderTacticPresetWidgetV29();
  }
  e.preventDefault();e.stopPropagation();
},true);

/* Career v29/v71 delegated to /src/modules/career.ts */

// Replay controls.
Object.assign(ACT, {
  replayPauseV29(){replayPausedV29=!replayPausedV29;updateReplayControlsV29();},
  replaySpeedV29(){const spds=[0.25,0.5,1,1.5];const idx=spds.indexOf(replaySpeedV29);replaySpeedV29=spds[(idx+1)%spds.length];updateReplayControlsV29();}
});

// Update dynamic UI after language changes.
const utxApplyLanguageV29Base = utxApplyLanguage;
utxApplyLanguage = function(){
  utxApplyLanguageV29Base.apply(this,arguments);
  renderTacticPresetWidgetV29(); updateReplayControlsV29();
};

// ================== v30: save portability, migration safety and interaction polish ==================
const UTX_V30_TRANSLATIONS = {
  'Сохранение и резервная копия': ['Save & backup','Sauvegarde et copie','Guardar y copia','Kayıt ve yedek','Yaddaş və ehtiyat nüsxə'],
  'Экспорт сохранения': ['Export save','Exporter la sauvegarde','Exportar guardado','Kaydı dışa aktar','Yaddaşı ixrac et'],
  'Импорт сохранения': ['Import save','Importer la sauvegarde','Importar guardado','Kaydı içe aktar','Yaddaşı idxal et'],
  'Сохранение включает настройки, турниры, карьеру и клуб Ultimate Team. Храни файл в безопасном месте.': ['The backup includes settings, tournaments, career and Ultimate Team. Keep the file somewhere safe.','La sauvegarde inclut les paramètres, tournois, carrière et Ultimate Team. Conservez le fichier en lieu sûr.','La copia incluye ajustes, torneos, carrera y Ultimate Team. Guarda el archivo en un lugar seguro.','Yedek; ayarları, turnuvaları, kariyeri ve Ultimate Team’i içerir. Dosyayı güvenli bir yerde sakla.','Ehtiyat nüsxəyə parametrlər, turnirlər, karyera və Ultimate Team daxildir. Faylı təhlükəsiz yerdə saxla.'],
  'Сохранение экспортировано.': ['Save exported.','Sauvegarde exportée.','Guardado exportado.','Kayıt dışa aktarıldı.','Yaddaş ixrac edildi.'],
  'Файл сохранения не подходит для Cowball.': ['This backup file is not valid for Cowball.','Ce fichier de sauvegarde n’est pas valide pour Cowball.','Este archivo no es válido para Cowball.','Bu yedek dosyası Cowball için geçerli değil.','Bu ehtiyat faylı Cowball üçün uyğun deyil.'],
  'Импорт заменит текущий прогресс Cowball. Продолжить?': ['Importing will replace current Cowball progress. Continue?','L’importation remplacera la progression actuelle de Cowball. Continuer ?','Importar reemplazará el progreso actual de Cowball. ¿Continuar?','İçe aktarma mevcut Cowball ilerlemesinin üzerine yazacak. Devam edilsin mi?','İdxal cari Cowball irəliləyişini əvəz edəcək. Davam edilsin?'],
  'Файл слишком большой или не читается.': ['The file is too large or cannot be read.','Le fichier est trop volumineux ou illisible.','El archivo es demasiado grande o no se puede leer.','Dosya çok büyük veya okunamıyor.','Fayl çox böyükdür və ya oxunmur.'],
  'Не удалось импортировать сохранение. Проверь файл и попробуй снова.': ['Could not import this save. Check the file and try again.','Impossible d’importer cette sauvegarde. Vérifiez le fichier et réessayez.','No se pudo importar. Revisa el archivo e inténtalo de nuevo.','Kayıt içe aktarılamadı. Dosyayı kontrol edip tekrar dene.','Yaddaşı idxal etmək olmadı. Faylı yoxlayıb yenidən cəhd et.']
};
Object.keys(UTX_V30_TRANSLATIONS).forEach(k => {
  UTX_DICT[k] = UTX_V30_TRANSLATIONS[k];
  UTX_V30_TRANSLATIONS[k].forEach(v => { if (v && v !== k) UTX_FROM[v] = k; });
});

// ================== v31: recoverable local saves ==================
const UTX_V31_TRANSLATIONS = {
  'Восстановить резервную копию': ['Restore backup','Restaurer la sauvegarde','Restaurar copia','Yedeği geri yükle','Ehtiyat nüsxəni bərpa et'],
  'Резервная копия восстановлена. Игра перезапустится.': ['Backup restored. The game will reload.','Sauvegarde restaurée. Le jeu va redémarrer.','Copia restaurada. El juego se reiniciará.','Yedek geri yüklendi. Oyun yeniden yüklenecek.','Ehtiyat nüsxə bərpa edildi. Oyun yenidən açılacaq.'],
  'Резервной копии пока нет. Сначала сыграй или сохрани изменения.': ['No backup yet. Play or save changes first.','Aucune sauvegarde disponible. Jouez ou enregistrez des changements.','Todavía no hay copia. Juega o guarda los cambios primero.','Henüz yedek yok. Önce oyna veya değişiklikleri kaydet.','Hələ ehtiyat nüsxə yoxdur. Əvvəl oyna və ya dəyişiklikləri saxla.'],
  'Будет восстановлена предыдущая версия сохранения. Текущий прогресс сначала сохранится в отдельную копию. Продолжить?': ['The previous save will be restored. Current progress will first be saved separately. Continue?','La sauvegarde précédente sera restaurée. La progression actuelle sera d’abord copiée séparément. Continuer ?','Se restaurará la copia anterior. El progreso actual se guardará primero por separado. ¿Continuar?','Önceki kayıt geri yüklenecek. Mevcut ilerleme önce ayrı bir kopyaya kaydedilecek. Devam edilsin mi?','Əvvəlki yaddaş bərpa ediləcək. Cari irəliləyiş öncə ayrıca saxlanacaq. Davam edilsin?'],
  'Резервная копия восстановлена после ошибки сохранения.': ['A backup was recovered after a save error.','Une sauvegarde a été récupérée après une erreur.','Se recuperó una copia tras un error de guardado.','Kayıt hatasından sonra yedek kurtarıldı.','Yaddaş xətasından sonra ehtiyat nüsxə bərpa olundu.']
};
Object.keys(UTX_V31_TRANSLATIONS).forEach(k => {
  UTX_DICT[k] = UTX_V31_TRANSLATIONS[k];
  UTX_V31_TRANSLATIONS[k].forEach(v => { if (v && v !== k) UTX_FROM[v] = k; });
});

/* UT v30 normalization and pack guards handled inside /src/modules/ut.ts */
UTX_DICT['Не удалось открыть пак. Прогресс сохранён; попробуй ещё раз.'] = ['Could not open the pack. Progress was saved; try again.','Impossible d’ouvrir le pack. Progression sauvegardée ; réessayez.','No se pudo abrir el sobre. El progreso se guardó; inténtalo otra vez.','Paket açılamadı. İlerleme kaydedildi; yeniden dene.','Paketi açmaq olmadı. İrəliləyiş saxlanıldı; yenidən cəhd et.'];
UTX_DICT['Не удалось открыть пак. Прогресс сохранён; попробуй ещё раз.'].forEach(v => { UTX_FROM[v] = 'Не удалось открыть пак. Прогресс сохранён; попробуй ещё раз.'; });

const utxSaveToolsStyleV30 = document.createElement('style');
utxSaveToolsStyleV30.textContent = `
.utxSaveToolsV30{margin-top:12px;padding:14px;border:1px solid rgba(255,255,255,.085);border-radius:12px;background:#181b22}
.utxSaveToolsV30 h3{margin:0 0 5px;font-size:14px;letter-spacing:.04em;text-transform:uppercase}
.utxSaveToolsV30 p{margin:0 0 10px;color:var(--mut);font-size:13px;line-height:1.4}
.utxSaveToolsV30 .utxSaveBtnsV30{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.utxSaveToolsV30 button{min-height:42px;padding:8px 10px;text-align:center;justify-content:center;font-size:13px}
@media(max-width:700px){.utxSaveToolsV30{padding:11px}.utxSaveToolsV30 .utxSaveBtnsV30{grid-template-columns:1fr}}
`;
document.head.appendChild(utxSaveToolsStyleV30);

function utxExportSaveV30() {
  try {
    const snapshot = { app:'Cowball', format:'cowball-save-v1', version:String(typeof APP_VERSION !== 'undefined' ? APP_VERSION : 'v31'), exportedAt:new Date().toISOString(), settings:JSON.parse(JSON.stringify(settings)) };
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], {type:'application/json;charset=utf-8'});
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    const d = new Date(), stamp = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    a.href=url; a.download=`Cowball-save-${stamp}.json`; a.style.display='none'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url), 1500);
    cbAlert(utxT('Сохранение экспортировано.'));
  } catch (e) { console.error('Cowball save export failed:',e); cbAlert(utxT('Файл слишком большой или не читается.')); }
}
function utxReadFileV30(file) {
  if (file && typeof file.text === 'function') return file.text();
  return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result||''));r.onerror=()=>reject(r.error||new Error('read failed'));r.readAsText(file);});
}
async function utxImportSaveFileV30(file) {
  if (!file || file.size > 10*1024*1024) { cbAlert(utxT('Файл слишком большой или не читается.')); return; }
  try {
    const parsed = JSON.parse(await utxReadFileV30(file));
    if (!parsed || parsed.app !== 'Cowball' || parsed.format !== 'cowball-save-v1' || !parsed.settings || typeof parsed.settings !== 'object' || Array.isArray(parsed.settings)) {
      cbAlert(utxT('Файл сохранения не подходит для Cowball.')); return;
    }
    if (!(await cbConfirm(utxT('Импорт заменит текущий прогресс Cowball. Продолжить?')))) return;
    const imported = Object.assign({}, DEF, parsed.settings);
    // Refuse malformed data before touching the current save.
    if (!['ru','en','fr','es','tr','az'].includes(imported.lang)) imported.lang='ru';
    if (imported.utData != null && (typeof imported.utData !== 'object' || Array.isArray(imported.utData))) throw new Error('bad UT data');
    const currentRaw = localStorage.getItem('cowball');
    if (currentRaw) {
      try {
        const currentParsed = JSON.parse(currentRaw);
        if (currentParsed && typeof currentParsed === 'object' && !Array.isArray(currentParsed)) localStorage.setItem('cowball_preimport_v31', currentRaw);
      } catch (_) { /* Keep an already available backup if the current primary save is damaged. */ }
    }
    localStorage.setItem('cowball', JSON.stringify(imported));
    location.reload();
  } catch (e) {
    console.error('Cowball save import failed:',e);
    cbAlert(utxT('Не удалось импортировать сохранение. Проверь файл и попробуй снова.'));
  }
}
async function utxRestoreBackupV31() {
  let raw = null, sourceKey = '';
  for (const key of ['cowball_preimport_v31', 'cowball_backup_v31']) {
    try {
      const candidate = localStorage.getItem(key);
      if (!candidate) continue;
      const parsed = JSON.parse(candidate);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) { raw = candidate; sourceKey = key; break; }
    } catch (_) { window.__cbLog && window.__cbLog(_); }
  }
  if (!raw) { cbAlert(utxT('Резервной копии пока нет. Сначала сыграй или сохрани изменения.')); return; }
  if (!(await cbConfirm(utxT('Будет восстановлена предыдущая версия сохранения. Текущий прогресс сначала сохранится в отдельную копию. Продолжить?')))) return;
  try {
    const current = localStorage.getItem('cowball');
    if (current) {
      try {
        const parsedCurrent = JSON.parse(current);
        if (parsedCurrent && typeof parsedCurrent === 'object' && !Array.isArray(parsedCurrent)) localStorage.setItem('cowball_pre_restore_v31', current);
      } catch (_) { window.__cbLog && window.__cbLog(_); }
    }
    // Validate again immediately before the destructive write.
    const recovered = JSON.parse(raw);
    if (!recovered || typeof recovered !== 'object' || Array.isArray(recovered)) throw new Error('invalid backup');
    localStorage.setItem('cowball', JSON.stringify(Object.assign({}, DEF, recovered)));
    await cbAlert(utxT('Резервная копия восстановлена. Игра перезапустится.'));
    location.reload();
  } catch (e) {
    console.error('Cowball backup restore failed:', e);
    cbAlert(utxT('Не удалось импортировать сохранение. Проверь файл и попробуй снова.'));
  }
}
function utxShowRecoveryNoticeV31() {
  if (!window.__cowballRecoveredV31 || document.getElementById('cowballRecoveredNoticeV31')) return;
  const n = document.createElement('div');
  n.id = 'cowballRecoveredNoticeV31';
  n.textContent = utxT('Резервная копия восстановлена после ошибки сохранения.');
  n.style.cssText = 'position:fixed;z-index:1000;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);max-width:90vw;padding:12px 16px;border:1px solid rgba(184,255,61,.65);border-radius:14px;background:rgba(7,11,18,.96);color:#f3f6fb;font:700 14px/1.35 Manrope,Arial,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.4);text-align:center;';
  document.body.appendChild(n);
  setTimeout(() => { if (n.isConnected) n.remove(); }, 6500);
}

/* UT v30 save tools hook handled inside /src/modules/ut.ts */
if (!$('utSaveImportFileV30')) {
  const input = document.createElement('input'); input.type='file'; input.accept='.json,application/json'; input.id='utSaveImportFileV30'; input.className='hide'; input.setAttribute('aria-label',utxT('Импорт сохранения'));
  input.addEventListener('change', async function(){const file=input.files&&input.files[0];input.value='';await utxImportSaveFileV30(file);});
  document.body.appendChild(input);
}
Object.assign(ACT, {
  saveExportV30(){utxExportSaveV30();},
  saveImportV30(){const input=$('utSaveImportFileV30');if(input)input.click();},
  saveRestoreBackupV31(){utxRestoreBackupV31();}
});

// ================== v33: PC/gamepad/iOS and GitHub release hardening ==================
// Button indices follow the standard Gamepad API mapping; users may override every action.
const PAD_BUTTONS_V33 = [
  ['0','A / Cross (0)'],['1','B / Circle (1)'],['2','X / Square (2)'],['3','Y / Triangle (3)'],
  ['4','LB / L1 (4)'],['5','RB / R1 (5)'],['6','LT / L2 (6)'],['7','RT / R2 (7)'],
  ['8','Back / Select (8)'],['9','Start / Menu (9)'],['10','LS click (10)'],['11','RS click (11)'],
  ['12','D-pad Up (12)'],['13','D-pad Down (13)'],['14','D-pad Left (14)'],['15','D-pad Right (15)']
];
const PAD_LABELS_V33 = {kick:'Удар',pass:'Пас',cross:'Навес',sprint:'Рывок',sw:'Смена игрока',pause:'Пауза'};
function gamepadStatusV33(){
  let pads=[]; try{pads=Array.from(navigator.getGamepads?navigator.getGamepads():[]).filter(Boolean);}catch (e) { window.__cbLog && window.__cbLog(e); }
  const connected=pads.filter(p=>p.connected);
  return connected.length ? 'Геймпад подключён: '+connected.map(p=>p.id||'Контроллер').join(', ') : 'Геймпад не обнаружен. Подключи контроллер, нажми любую кнопку и открой эту вкладку ещё раз.';
}
function updatePadStatusV33(){const el=$('padStatusV33');if(el){el.textContent=gamepadStatusV33();el.style.borderLeft='3px solid '+(gamepadStatusV33().startsWith('Геймпад подключён')?'#b8ff3d':'#8a9bb5');el.style.paddingLeft='10px';}}
function renderPadBindingsV33(){
  const map=settings.padBindsV33||DEF.padBindsV33;
  const rows=Object.keys(PAD_LABELS_V33).map(k=>`<label class="opt" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><span style="flex:1 1 130px">${PAD_LABELS_V33[k]}</span><select id="padBindV33_${k}" style="min-width:190px;max-width:100%;padding:10px;border-radius:10px;background:#111b2c;color:#fff;border:1px solid rgba(255,255,255,.18)">${PAD_BUTTONS_V33.map(([v,n])=>`<option value="${v}" ${Number(map[k])===Number(v)?'selected':''}>${n}</option>`).join('')}</select></label>`).join('');
  cbOpenModal('padBindingsV33','Настройка кнопок геймпада',`<p class="help">Назначь отдельную кнопку для каждого действия. Если контроллер использует стандартную раскладку, начни с A/Cross — удар, X/Square — пас, B/Circle — навес, RT/R2 — рывок, Y/Triangle — смена игрока, Start — пауза.</p><div class="cbFeatureStat" id="padModalStatusV33">${gamepadStatusV33()}</div>${rows}<div class="utActions" style="margin-top:12px"><button class="mi pri" data-a="gamepadBindingsSaveV33">Сохранить управление</button><button class="mi" data-a="gamepadBindingsResetV33">Стандартная схема</button><button class="mi" data-a="featureClose">Закрыть</button></div>`);
}
function savePadBindingsV33(){
  const next={}; for(const k of Object.keys(PAD_LABELS_V33)){const el=$('padBindV33_'+k);const v=el?Number(el.value):Number(DEF.padBindsV33[k]);if(!Number.isInteger(v)||v<0||v>15){cbAlert(utxT('Некорректная кнопка геймпада.'));return;}next[k]=v;}
  settings.padBindsV33=next;save();cbCloseModal();renderSettings();updatePadStatusV33();
}
Object.assign(ACT,{
  gamepadConfigV33(){renderPadBindingsV33();},
  gamepadBindingsSaveV33(){savePadBindingsV33();},
  gamepadBindingsResetV33(){settings.padBindsV33=Object.assign({},DEF.padBindsV33);save();renderPadBindingsV33();},
  hubbackV33(){if(comp){settings.comp=comp;save();}comp=null;renderTours();show('tours');}
});
const resetSettingsV33Base=ACT.resetsettings;
ACT.resetsettings=async function(){const r=await resetSettingsV33Base.apply(this,arguments);applyUIState();applyRes();applyGfxQuality();return r;};
// Device profiles never block the browser's other input paths. Gamepad and keyboard can coexist.
const onSettingChangedV33Base=onSettingChanged;
onSettingChanged=function(k){onSettingChangedV33Base(k);if(k==='inputModeV33'){applyControlsLayout();applyUIState();}if(k==='keyboardLayoutV33'){save();}};
const renderSettingsV33Base=renderSettings;
renderSettings=function(){renderSettingsV33Base.apply(this,arguments);if(SET_TABS[setTab]&&SET_TABS[setTab].id==='ctl')updatePadStatusV33();};
window.addEventListener('gamepadconnected',updatePadStatusV33);
window.addEventListener('gamepaddisconnected',updatePadStatusV33);
// Localization for labels introduced by this release.
const V33_TRANSLATIONS=[
['Устройство управления',['Input device','Périphérique de commande','Dispositivo de control','Kontrol cihazı','İdarəetmə qurğusu']],
['ПК / клавиатура',['PC / keyboard','PC / clavier','PC / teclado','PC / klavye','PC / klaviatura']],
['Телефон / планшет',['Phone / tablet','Téléphone / tablette','Teléfono / tableta','Telefon / tablet','Telefon / planşet']],
['Схема клавиатуры',['Keyboard layout','Disposition du clavier','Distribución del teclado','Klavye düzeni','Klaviatura düzümü']],
['Настроить кнопки геймпада',['Configure controller buttons','Configurer les boutons de la manette','Configurar botones del mando','Kontrolcü tuşlarını ayarla','Kontroller düymələrini qur']],
['Настройка кнопок геймпада',['Controller button mapping','Configuration des boutons de la manette','Asignación de botones del mando','Kontrolcü tuş ataması','Kontroller düymələrinin təyini']],
['Сохранить управление',['Save controls','Enregistrer les commandes','Guardar controles','Kontrolleri kaydet','İdarəetməni saxla']],
['Стандартная схема',['Default layout','Disposition standard','Esquema estándar','Varsayılan düzen','Standart sxem']],
['Назад к турнирам',['Back to competitions','Retour aux compétitions','Volver a competiciones','Turnuvalara dön','Turnirlərə qayıt']],
['Некорректная кнопка геймпада.',['Invalid controller button.','Bouton de manette invalide.','Botón de mando no válido.','Geçersiz kontrolcü tuşu.','Kontroller düyməsi düzgün deyil.']]
];
for(const [ru,vals] of V33_TRANSLATIONS){UTX_DICT[ru]=vals;vals.forEach(v=>{if(v)UTX_FROM[v]=ru;});}
// iOS 12 Safari has no Pointer Events; preserve touch buttons and the virtual stick with Touch Events.
if(!('PointerEvent' in window)){
  const legacyTouchButtonsV33=[['bKick','kick'],['bPass','pass'],['bSprint','sprint'],['bSwitch','sw'],['bCross','cross']];
  legacyTouchButtonsV33.forEach(([id,name])=>{
    const el=$(id); if(!el)return; let heldId=null;
    el.addEventListener('touchstart',e=>{if(heldId!==null)return;const t=e.changedTouches&&e.changedTouches[0];if(!t)return;heldId=t.identifier;e.preventDefault();Audio_.init();touch[name]=true;if(name!=='sprint')touch[name+'L']=true;el.classList.add('on');},{passive:false});
    const release=e=>{if(heldId===null)return;for(const t of Array.from(e.changedTouches||[])){if(t.identifier===heldId){heldId=null;touch[name]=false;touch[name+'L']=false;el.classList.remove('on');break;}}};
    window.addEventListener('touchend',release,{passive:true});window.addEventListener('touchcancel',release,{passive:true});
  });
  document.addEventListener('touchstart',e=>{
    if(!inGameState()||!touchUIOn()||joy.id!==null)return;
    const target=e.target;if(target&&target.closest&&target.closest('[data-a],.tbtn'))return;
    const t=e.changedTouches&&e.changedTouches[0];if(!t)return;
    const mine=settings.hand==='right'?t.clientX<window.innerWidth*.55:t.clientX>window.innerWidth*.45;
    if(!mine)return;e.preventDefault();Audio_.init();joy.id=t.identifier;
    if(settings.joyMode==='fixed'){
      joy.ox=settings.hand==='right'?Math.max(76,Math.min(window.innerWidth*0.16,130)):Math.min(window.innerWidth-76,Math.max(window.innerWidth*0.84,window.innerWidth-130));
      joy.oy=window.innerHeight-92;
    }else{
      joy.ox=t.clientX;joy.oy=t.clientY;
    }
    joy.dx=joy.dy=0;jbase.style.display='block';jbase.style.left=joy.ox+'px';jbase.style.top=joy.oy+'px';jknob.style.transform='translate(0,0)';
  },{passive:false});
  document.addEventListener('touchmove',e=>{
    if(joy.id===null)return;let t=null;for(const q of Array.from(e.changedTouches||[])){if(q.identifier===joy.id){t=q;break;}}if(!t){for(const q of Array.from(e.touches||[])){if(q.identifier===joy.id){t=q;break;}}}if(!t)return;e.preventDefault();
    let dx=t.clientX-joy.ox,dy=t.clientY-joy.oy;const m=Math.hypot(dx,dy),R=56;
    if(m>R){if(settings.joyMode!=='fixed'){joy.ox+=dx/m*(m-R);joy.oy+=dy/m*(m-R);jbase.style.left=joy.ox+'px';jbase.style.top=joy.oy+'px';}dx=dx/m*R;dy=dy/m*R;}
    joy.dx=clamp(dx/R*(settings.sensitivity/100),-1,1);joy.dy=clamp(dy/R*(settings.sensitivity/100),-1,1);jknob.style.transform=`translate(${dx}px,${dy}px)`;
  },{passive:false});
  const legacyStickReleaseV33=e=>{if(joy.id===null)return;for(const t of Array.from(e.changedTouches||[])){if(t.identifier===joy.id){joy.id=null;joy.dx=joy.dy=0;jbase.style.display='none';break;}}};
  window.addEventListener('touchend',legacyStickReleaseV33,{passive:true});window.addEventListener('touchcancel',legacyStickReleaseV33,{passive:true});
}
// iOS Safari viewport changes and GPU canvas compositing stability.
const iosCompatStyleV33=document.createElement('style');
iosCompatStyleV33.textContent=`
html,body{overscroll-behavior:none;-webkit-text-size-adjust:100%;}
body{min-height:100%;min-height:100dvh;}
canvas#gl{transform:translate3d(0,0,0);-webkit-transform:translate3d(0,0,0);backface-visibility:hidden;-webkit-backface-visibility:hidden;will-change:transform;}
#sc-hub .hubbtns{display:flex;flex-wrap:wrap;gap:8px;}
#sc-hub .hubbtns .mi{min-height:44px;}
@supports not (height:100dvh){body{min-height:-webkit-fill-available;}canvas#gl{height:-webkit-fill-available;}}
@media(max-width:700px){#setBody select{max-width:100%;}#setBody .opt{row-gap:8px;}#sc-hub .hubbtns .mi{flex:1 1 42%;}}
`;
document.head.appendChild(iosCompatStyleV33);
if(window.visualViewport){window.visualViewport.addEventListener('resize',()=>{requestAnimationFrame(()=>{try{resizeGL();applyUIState();if(typeof applyControlsLayout==='function')applyControlsLayout();}catch (e) { window.__cbLog && window.__cbLog(e); }});},{passive:true});}
// Make field paint layers deterministic: the grass texture stays above turf and lines stay above both.
try{
  if(typeof patchPlane!=='undefined'&&patchPlane){patchPlane.position.y=.008;patchPlane.renderOrder=1;patchPlane.material.polygonOffset=true;patchPlane.material.polygonOffsetFactor=-1;patchPlane.material.polygonOffsetUnits=-1;patchPlane.material.needsUpdate=true;}
  if(typeof wetSheen!=='undefined'&&wetSheen){wetSheen.position.y=.016;wetSheen.renderOrder=2;}
  if(renderer&&renderer.domElement){renderer.domElement.style.transform='translate3d(0,0,0)';renderer.domElement.style.webkitTransform='translate3d(0,0,0)';renderer.domElement.style.backfaceVisibility='hidden';}
}catch(e){console.warn('Cowball renderer compatibility:',e);}
// Reacquire and rebuild GPU resources after transient iOS/Safari context loss instead of silently leaving a black canvas.
const v33Canvas=renderer&&renderer.domElement;
if(v33Canvas){
  v33Canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();const n=$('v33ContextNotice')||document.createElement('div');n.id='v33ContextNotice';n.textContent='Графический контекст потерян. Браузер пытается восстановить поле…';n.style.cssText='position:fixed;z-index:2000;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);padding:10px 14px;border-radius:12px;background:#111b2c;color:#fff;font:600 13px/1.4 sans-serif;max-width:90vw;text-align:center';if(!n.parentNode)document.body.appendChild(n);});
  v33Canvas.addEventListener('webglcontextrestored',()=>{try{renderer.resetState();_appliedPixelRatioV33=0;_appliedWidthV33=_appliedHeightV33=0;applyRes();applyGfxQuality();applyShadowPolicyV24();const n=$('v33ContextNotice');if(n)n.remove();}catch(e){console.error('Cowball context restore failed:',e);}});
}
// Maximum graphics are selected at launch; adaptive render scaling is opt-in and disabled by default.
// Ultra keeps the full device pixel ratio (up to 3x); automatic shadows retain their existing performance policy.
// ================== v35: ЦЕРЕМОНИЯ ОТКРЫТИЯ ==================
const SHOW = 330;   // кадров вступительного шоу до выхода команд
function ceremonyCam() {
  const k = clamp((introT + SHOW) / SHOW, 0, 1), e = ezs(k), f = fieldVisualScale;
  const px = lerp(-9.2, 0, e) * f, py = lerp(14.8, 13.0, e) * (1 + 0.18 * (f - 1)), pz = lerp(8.2, 11.0, e) * f;
  tP.set(px, py, pz); tL.set(0, 1.0 + 0.6 * e, -2.5 * f);
}
const cerCard = (a, b, c) => `<div class="cer"><div class="cerLogo"></div><div class="cerT">${a}</div><div class="cerS">${b}</div>${c ? `<div class="cerM">${c}</div>` : ''}</div>`;
const _beginReady35 = beginReady;
beginReady = function (full) {
  _beginReady35(full);
  if (full) { introT = -SHOW; introEv = {}; cows.forEach(c => { c.g.visible = false; }); }
};
function openingShow(dt) {
  const T = introT + SHOW, ev = introEv, tA = sideTeam[0], tB = sideTeam[1];
  const fw = (col) => spawnFirework((_fxRandV72() - 0.5) * 34, 7 + _fxRandV72() * 6, -3 - _fxRandV72() * 8, col);
  if (!ev.s0) { ev.s0 = 1; Audio_.swell(0.55, 4); SFX.cheer(0.5, 3); lightPulse = 1; bannerEl().innerHTML = cerCard('COWBALL', 'Cowball Stadium · прямая трансляция', 'Добро пожаловать на матч!'); }
  if (T > 40 && !ev.s1) { ev.s1 = 1; for (let i = 0; i < 3; i++) fw([0xb8ff3d, 0xffffff, 0xffd24a][i]); lightPulse = 1; }
  if (T > 95 && !ev.s2) { ev.s2 = 1; bannerEl().innerHTML = cerCard(`${tA.nation ? tA.flag + ' ' : '🐄 '}${tA.name}`, 'против', `${tB.nation ? tB.flag + ' ' : '🐄 '}${tB.name}`); SFX.cheer(0.6, 3); }
  if (T > 150 && !ev.s3) { ev.s3 = 1; for (let i = 0; i < 3; i++) fw([sideKit[0], sideKit[1], 0xffffff][i]); lightPulse = 1; }
  if (T > 205 && !ev.s4) { ev.s4 = 1; bannerEl().innerHTML = cerCard('ТРИБУНЫ ГОТОВЫ', 'Свет, музыка, болельщики', 'Команды выходят на поле'); Audio_.crowd(0.7); }
  if (T > 255 && !ev.s5) { ev.s5 = 1; for (let i = 0; i < 4; i++) fw([sideKit[0], sideKit[1], 0xb8ff3d, 0xffffff][i]); lightPulse = 1; addShake(0.25); }
  if ((T | 0) % 70 < dt && T > 10) lightPulse = Math.max(lightPulse, 0.7);
}
const _stepIntro35 = stepIntro;
stepIntro = function (dt) {
  if (introT < 0) {
    openingShow(dt); introT += dt;
    if (introT >= 0) { introT = 0; bannerEl().innerHTML = ''; cows.forEach(c => { c.g.visible = true; }); }
    return;
  }
  _stepIntro35(dt);
  const T = introT, ev = introEv, fw = (col) => spawnFirework((_fxRandV72() - 0.5) * 34, 7 + _fxRandV72() * 6, -3 - _fxRandV72() * 8, col);
  if (T >= INTRO.P1 && !ev.x1) { ev.x1 = 1; fw(sideKit[0]); fw(sideKit[1]); }
  if (T >= INTRO.P3 && !ev.x2) { ev.x2 = 1; lightPulse = 1; fw(0xffffff); fw(sideKit[0]); fw(sideKit[1]); }
  if (T >= INTRO.TOT - 26 && !ev.x3) { ev.x3 = 1; for (let i = 0; i < 5; i++) fw([sideKit[0], sideKit[1], 0xb8ff3d, 0xffffff, 0xffd24a][i]); lightPulse = 1; addShake(0.3); }
};

// бегущая LED-лента бортов и плавный переход погоды/освещения
const _syncScene35 = syncScene;
syncScene = function (dt) {
  if (dt > 0) stepEnvBlendV77(dt);
  else if (!_envBlendV77.settled) stepEnvBlendV77(0.5);
  if (dt > 0 && !isWorldFrozenV73()) {
    if (adTexA && adTexA.offset.x !== 0) adTexA.offset.x = 0;
    if (adTexB && adTexB.offset.x !== 0) adTexB.offset.x = 0;
    if (lightPulse <= 0.01 && typeof adMat !== 'undefined' && adMat && _envBlendV77.cur) {
      const shimmer = _envBlendV77.cur.adEm * (0.94 + 0.06 * Math.sin(clock * 0.055));
      adMat.emissiveIntensity = shimmer;
      if (typeof adMat2 !== 'undefined' && adMat2) adMat2.emissiveIntensity = shimmer;
    }
  }
  _syncScene35(dt);
};

/* Online Net / WebRTC delegated to /src/modules/net.ts */
// v50: player-controlled names are stripped of markup characters and control codes at the source, in addition to escaping at render time.
const cleanNameV50 = (v, max = 14) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f<>&"'`]/g, '').trim().slice(0, max);

// ================== v38: Adjustable Shader Studio ==================
// Dedicated, settings-driven post-processing pass. All sampling stays on the GPU;
// no extra external dependencies or per-frame object allocations are introduced.
function installCowballPostFXV36() {
  if (!renderer || !scene || !camera || !THREE.WebGLRenderTarget || renderer.__cowballPostFXV36) return;
  const rawRender = renderer.render.bind(renderer);
  const glCtx = renderer.getContext ? renderer.getContext() : null;
  const isWebGL2 = !!(renderer.capabilities && renderer.capabilities.isWebGL2);
  const hasHalfFloatRT = !__cbIsSoftwareGl && glCtx && (
    (isWebGL2 && !!glCtx.getExtension('EXT_color_buffer_float')) ||
    (!isWebGL2 && !!glCtx.getExtension('OES_texture_half_float') && !!glCtx.getExtension('EXT_color_buffer_half_float'))
  );
  const rtType = (!IS_TOUCH && hasHalfFloatRT) ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const hasDepthTex = !__cbIsSoftwareGl && typeof THREE.DepthTexture === 'function' && !!(isWebGL2 || (glCtx && glCtx.getExtension('WEBGL_depth_texture')));
  let depthTex = null;
  if (hasDepthTex) {
    depthTex = new THREE.DepthTexture(1, 1);
    depthTex.type = isWebGL2 ? THREE.UnsignedIntType : THREE.UnsignedShortType;
    depthTex.format = THREE.DepthFormat;
    depthTex.minFilter = THREE.NearestFilter;
    depthTex.magFilter = THREE.NearestFilter;
  }
  const target = new THREE.WebGLRenderTarget(1, 1, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    type: rtType,
    depthBuffer: true,
    stencilBuffer: false,
    depthTexture: depthTex,
    generateMipmaps: false
  });
  target.texture.generateMipmaps = false;
  target.texture.encoding = THREE.LinearEncoding;
  target.texture.name = 'Cowball_PostFX_Source_v64';
  const mkBloomRtV73 = (name) => {
    const rt = new THREE.WebGLRenderTarget(1, 1, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      depthBuffer: false,
      stencilBuffer: false,
      generateMipmaps: false
    });
    rt.texture.generateMipmaps = false;
    rt.texture.encoding = THREE.LinearEncoding;
    rt.texture.name = name;
    return rt;
  };
  const bloomDownRT1 = mkBloomRtV73('Cowball_PostFX_BloomDown1_v73');
  const bloomDownRT2 = mkBloomRtV73('Cowball_PostFX_BloomDown2_v73');
  const bloomRT = mkBloomRtV73('Cowball_PostFX_Bloom_v64');
  const aoRT = new THREE.WebGLRenderTarget(1, 1, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    type: THREE.UnsignedByteType,
    depthBuffer: false,
    stencilBuffer: false,
    generateMipmaps: false
  });
  aoRT.texture.generateMipmaps = false;
  aoRT.texture.encoding = THREE.LinearEncoding;
  aoRT.texture.name = 'Cowball_PostFX_HalfAO_v74';
  const postScene = new THREE.Scene(), bloomScene = new THREE.Scene(), bloomDownScene = new THREE.Scene(), bloomUpScene = new THREE.Scene(), aoScene = new THREE.Scene();
  const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  postCamera.position.z = 1;
  const bloomMaterial = new THREE.ShaderMaterial({
    uniforms: {
      tDiffuse: { value: target.texture },
      uTexel: { value: new THREE.Vector2(1, 1) },
      uSunUv: { value: new THREE.Vector2(0.5, 0.75) },
      uSunVis: { value: 0.0 },
      uSunColor: { value: new THREE.Color(0xffde98) },
      uAspect: { value: 1.77 },
      uQuality: { value: 2.0 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform vec2 uTexel;
      uniform vec2 uSunUv;
      uniform float uSunVis;
      uniform vec3 uSunColor;
      uniform float uAspect;
      uniform float uQuality;
      varying vec2 vUv;
      vec3 extractGlow(vec2 uv) {
        vec3 c = texture2D(tDiffuse, clamp(uv, vec2(0.0), vec2(1.0))).rgb;
        float br = max(max(c.r, c.g), c.b);
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        float peak = mix(l, br, 0.45);
        float knee = 0.16;
        float thresh = 1.06;
        float rq = clamp(peak - (thresh - knee), 0.0, 2.0 * knee);
        float soft = (rq * rq) / (4.0 * knee + 0.0001);
        float contrib = max(soft, peak - thresh) / max(peak, 0.0001);
        return c * clamp(contrib * 0.94, 0.0, 2.0);
      }
      void main() {
        vec2 o = uTexel * 1.25;
        vec3 acc = extractGlow(vUv) * 0.36;
        acc += extractGlow(vUv + vec2( o.x,  o.y)) * 0.16;
        acc += extractGlow(vUv + vec2(-o.x,  o.y)) * 0.16;
        acc += extractGlow(vUv + vec2( o.x, -o.y)) * 0.16;
        acc += extractGlow(vUv + vec2(-o.x, -o.y)) * 0.16;
        float shaftAcc = 0.0;
        if (uSunVis > 0.005) {
          vec2 d = vUv - uSunUv;
          d.x *= uAspect;
          float r = length(d);
          acc += uSunColor * (exp(-r * 5.2) * 0.36 * uSunVis);
          if (uQuality >= 0.5) {
            float shaftTaps = uQuality >= 1.5 ? 8.0 : 5.0;
            vec2 rayStep = (uSunUv - vUv) * (0.58 / shaftTaps);
            vec2 sUv = vUv;
            for (int i = 0; i < 8; i++) {
              if (i >= 5 && uQuality < 1.5) break;
              sUv += rayStep;
              vec3 sCol = texture2D(tDiffuse, clamp(sUv, vec2(0.0), vec2(1.0))).rgb;
              float lum = dot(sCol, vec3(0.2126, 0.7152, 0.0722));
              shaftAcc += smoothstep(0.60, 0.94, lum);
            }
            shaftAcc = clamp((shaftAcc / shaftTaps) * exp(-r * 1.45), 0.0, 1.0);
          }
        }
        gl_FragColor = vec4(acc, shaftAcc);
      }
    `,
    depthTest: false, depthWrite: false, transparent: false, toneMapped: false
  });
  const bloomDownMaterial = new THREE.ShaderMaterial({
    uniforms: {
      tInput: { value: bloomDownRT1.texture },
      uTexel: { value: new THREE.Vector2(1, 1) }
    },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform sampler2D tInput;
      uniform vec2 uTexel;
      varying vec2 vUv;
      void main() {
        vec2 o = uTexel * 1.35;
        vec3 c = texture2D(tInput, vUv).rgb * 0.25;
        c += (texture2D(tInput, clamp(vUv + vec2( o.x, 0.0), vec2(0.0), vec2(1.0))).rgb +
              texture2D(tInput, clamp(vUv - vec2( o.x, 0.0), vec2(0.0), vec2(1.0))).rgb +
              texture2D(tInput, clamp(vUv + vec2(0.0,  o.y), vec2(0.0), vec2(1.0))).rgb +
              texture2D(tInput, clamp(vUv - vec2(0.0,  o.y), vec2(0.0), vec2(1.0))).rgb) * 0.125;
        c += (texture2D(tInput, clamp(vUv + vec2( o.x,  o.y), vec2(0.0), vec2(1.0))).rgb +
              texture2D(tInput, clamp(vUv + vec2(-o.x,  o.y), vec2(0.0), vec2(1.0))).rgb +
              texture2D(tInput, clamp(vUv + vec2( o.x, -o.y), vec2(0.0), vec2(1.0))).rgb +
              texture2D(tInput, clamp(vUv + vec2(-o.x, -o.y), vec2(0.0), vec2(1.0))).rgb) * 0.0625;
        gl_FragColor = vec4(c, 1.0);
      }
    `,
    depthTest: false, depthWrite: false, transparent: false, toneMapped: false
  });
  const bloomUpMaterial = new THREE.ShaderMaterial({
    uniforms: {
      tHigh: { value: bloomDownRT1.texture },
      tLow: { value: bloomDownRT2.texture },
      uTexel: { value: new THREE.Vector2(1, 1) }
    },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform sampler2D tHigh;
      uniform sampler2D tLow;
      uniform vec2 uTexel;
      varying vec2 vUv;
      void main() {
        vec4 hi = texture2D(tHigh, vUv);
        vec2 o = uTexel * 1.4;
        vec3 tent = texture2D(tLow, vUv).rgb * 0.25;
        tent += (texture2D(tLow, clamp(vUv + vec2( o.x, 0.0), vec2(0.0), vec2(1.0))).rgb +
                 texture2D(tLow, clamp(vUv - vec2( o.x, 0.0), vec2(0.0), vec2(1.0))).rgb +
                 texture2D(tLow, clamp(vUv + vec2(0.0,  o.y), vec2(0.0), vec2(1.0))).rgb +
                 texture2D(tLow, clamp(vUv - vec2(0.0,  o.y), vec2(0.0), vec2(1.0))).rgb) * 0.125;
        tent += (texture2D(tLow, clamp(vUv + vec2( o.x,  o.y), vec2(0.0), vec2(1.0))).rgb +
                 texture2D(tLow, clamp(vUv + vec2(-o.x,  o.y), vec2(0.0), vec2(1.0))).rgb +
                 texture2D(tLow, clamp(vUv + vec2( o.x, -o.y), vec2(0.0), vec2(1.0))).rgb +
                 texture2D(tLow, clamp(vUv + vec2(-o.x, -o.y), vec2(0.0), vec2(1.0))).rgb) * 0.0625;
        gl_FragColor = vec4(hi.rgb * 0.42 + tent * 0.72, hi.a);
      }
    `,
    depthTest: false, depthWrite: false, transparent: false, toneMapped: false
  });
  const aoMaterial = new THREE.ShaderMaterial({
    uniforms: {
      tDepth: { value: depthTex },
      uNearFar: { value: new THREE.Vector2(camera.near || 0.3, camera.far || 420) },
      uTexel: { value: new THREE.Vector2(1, 1) },
      uAoStrength: { value: 0.32 },
      uQuality: { value: 2.0 }
    },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform sampler2D tDepth;
      uniform vec2 uNearFar;
      uniform vec2 uTexel;
      uniform float uAoStrength;
      uniform float uQuality;
      varying vec2 vUv;
      float readLinearDepth(vec2 uv) {
        float z = texture2D(tDepth, clamp(uv, vec2(0.001), vec2(0.999))).x;
        float zn = uNearFar.x, zf = uNearFar.y;
        return (zn * zf) / max(zf - z * (zf - zn), 0.0001);
      }
      void main() {
        float depthC = readLinearDepth(vUv);
        if (depthC >= uNearFar.y * 0.65) {
          gl_FragColor = vec4(1.0);
          return;
        }
        float aoOcc = 0.0;
        float aoW = 0.0;
        float tapCnt = uQuality >= 1.5 ? 6.0 : 4.0;
        float radScale = clamp(7.2 / max(depthC * 0.12, 0.6), 2.0, 8.0);
        float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        float baseAng = ign * 1.5707963;
        for (int i = 0; i < 6; i++) {
          if (i >= 4 && uQuality < 1.5) break;
          float fi = float(i);
          float ang = fi * 2.3999632 + baseAng;
          float ring = sqrt((fi + 0.55) / tapCnt);
          vec2 off = vec2(cos(ang), sin(ang)) * uTexel * radScale * ring;
          float dS = readLinearDepth(vUv + off);
          float diff = depthC - dS;
          float bilateralW = 1.0 - smoothstep(0.14, 0.78, abs(diff));
          float horizonOcc = smoothstep(0.045, 0.58, diff) * bilateralW * (1.1 - ring * 0.35);
          aoOcc += horizonOcc * bilateralW;
          aoW += max(0.35, bilateralW);
        }
        float ao = 1.0 - clamp((aoOcc / max(aoW, 1.0)) * uAoStrength * 0.88, 0.0, 0.24);
        gl_FragColor = vec4(ao, ao, ao, 1.0);
      }
    `,
    depthTest: false, depthWrite: false, transparent: false, toneMapped: false
  });
  const postMaterial = new THREE.ShaderMaterial({
    uniforms: {
      tDiffuse: { value: target.texture },
      tBloom: { value: bloomRT.texture },
      tDepth: { value: depthTex },
      tAo: { value: aoRT.texture },
      uHasDepth: { value: depthTex ? 1.0 : 0.0 },
      uHasAoPass: { value: 0.0 },
      uNearFar: { value: new THREE.Vector2(camera.near || 0.3, camera.far || 420) },
      uFocusDepth: { value: 20.0 },
      uAoStrength: { value: 0.32 },
      uLensRain: { value: 0.0 },
      uLampUvs: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] },
      uLampFlareColor: { value: new THREE.Color(0xdcf0ff) },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uBloomTexel: { value: new THREE.Vector2(1, 1) },
      uBloomStrength: { value: 0.30 },
      uTime: { value: 0 },
      uChromatic: { value: 0.00115 },
      uVignette: { value: 0.20 },
      uGrain: { value: 0.012 },
      uSharpen: { value: 0.12 },
      uExposure: { value: 1.0 },
      uSaturation: { value: 1.05 },
      uUserBright: { value: 1.0 },
      uUserContrast: { value: 1.0 },
      uUserSat: { value: 1.0 },
      uVignetteOn: { value: 1.0 },
      uToneMode: { value: 1.0 },
      uQuality: { value: 2.0 },
      uSunUv: { value: new THREE.Vector2(0.5, 0.75) },
      uSunVis: { value: 0.0 },
      uSunColor: { value: new THREE.Color(0xfff1c8) },
      uAspect: { value: 1.77 },
      uFxaa: { value: 1.0 },
      uDof: { value: 0.0 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform sampler2D tBloom;
      uniform sampler2D tDepth;
      uniform sampler2D tAo;
      uniform float uHasDepth;
      uniform float uHasAoPass;
      uniform vec2 uNearFar;
      uniform float uFocusDepth;
      uniform float uAoStrength;
      uniform float uLensRain;
      uniform vec3 uLampUvs[4];
      uniform vec3 uLampFlareColor;
      uniform vec2 uResolution;
      uniform vec2 uBloomTexel;
      uniform float uBloomStrength;
      uniform float uTime;
      uniform float uChromatic;
      uniform float uVignette;
      uniform float uGrain;
      uniform float uSharpen;
      uniform float uExposure;
      uniform float uSaturation;
      uniform float uUserBright;
      uniform float uUserContrast;
      uniform float uUserSat;
      uniform float uVignetteOn;
      uniform float uToneMode;
      uniform float uQuality;
      uniform vec2 uSunUv;
      uniform float uSunVis;
      uniform vec3 uSunColor;
      uniform float uAspect;
      uniform float uFxaa;
      uniform float uDof;
      varying vec2 vUv;
      float readLinearDepth(vec2 uv) {
        float z = texture2D(tDepth, clamp(uv, vec2(0.001), vec2(0.999))).x;
        float zn = uNearFar.x, zf = uNearFar.y;
        return (zn * zf) / max(zf - z * (zf - zn), 0.0001);
      }
      vec3 linearToSRGBVec3(vec3 c) {
        c = max(c, vec3(0.0));
        return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0031308)), vec3(0.416666667)) - 0.055, step(vec3(0.0031308), c));
      }
      // AgX-inspired saturation-preserving filmic curve blended with ACES shoulder
      vec3 agxHybridCurve(vec3 x) {
        const mat3 agxIn = mat3(
          0.84247906, 0.04232824, 0.04237565,
          0.07843360, 0.87846864, 0.07843360,
          0.07922375, 0.07916613, 0.87914297
        );
        const mat3 agxOut = mat3(
           1.19687900, -0.05289685, -0.05297163,
          -0.09802088,  1.15190313, -0.09804345,
          -0.09902974, -0.09896118,  1.15107368
        );
        vec3 val = agxIn * max(x, vec3(0.0));
        vec3 s = (val * (2.35 * val + 0.05)) / (val * (2.15 * val + 0.62) + 0.14);
        return clamp(agxOut * s, 0.0, 1.0);
      }
      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      float fxaaLuma(vec3 c) {
        return dot(c, vec3(0.299, 0.587, 0.114));
      }
      vec3 sampleFxaa(vec2 uv, vec2 px, vec3 center) {
        vec3 nw = texture2D(tDiffuse, clamp(uv + vec2(-px.x,  px.y), vec2(0.0), vec2(1.0))).rgb;
        vec3 ne = texture2D(tDiffuse, clamp(uv + vec2( px.x,  px.y), vec2(0.0), vec2(1.0))).rgb;
        vec3 sw = texture2D(tDiffuse, clamp(uv + vec2(-px.x, -px.y), vec2(0.0), vec2(1.0))).rgb;
        vec3 se = texture2D(tDiffuse, clamp(uv + vec2( px.x, -px.y), vec2(0.0), vec2(1.0))).rgb;
        float lM = fxaaLuma(center), lNW = fxaaLuma(nw), lNE = fxaaLuma(ne), lSW = fxaaLuma(sw), lSE = fxaaLuma(se);
        float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE)));
        float lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
        if (lMax - lMin < max(0.035, lMax * 0.14)) return center;
        vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), (lNW + lSW) - (lNE + lSE));
        float dirReduce = max((lNW + lNE + lSW + lSE) * 0.03125, 0.0078125);
        float rcpDirMin = 1.0 / (min(abs(dir.x), abs(dir.y)) + dirReduce);
        dir = clamp(dir * rcpDirMin, vec2(-3.0), vec2(3.0)) * px;
        vec3 rgbA = 0.5 * (
          texture2D(tDiffuse, clamp(uv + dir * (1.0 / 3.0 - 0.5), vec2(0.0), vec2(1.0))).rgb +
          texture2D(tDiffuse, clamp(uv + dir * (2.0 / 3.0 - 0.5), vec2(0.0), vec2(1.0))).rgb
        );
        vec3 rgbB = rgbA * 0.5 + 0.25 * (
          texture2D(tDiffuse, clamp(uv + dir * -0.5, vec2(0.0), vec2(1.0))).rgb +
          texture2D(tDiffuse, clamp(uv + dir *  0.5, vec2(0.0), vec2(1.0))).rgb
        );
        float lB = fxaaLuma(rgbB);
        return (lB < lMin || lB > lMax) ? rgbA : rgbB;
      }
      // Procedural sliding raindrops + micro-mist droplets on camera lens
      vec3 rainDropsLayer(vec2 uv, float t) {
        vec2 st = vec2(uv.x * uAspect * 6.0, uv.y * 6.0);
        vec2 id = floor(st);
        float rnd = hash21(id);
        float speed = 0.44 + rnd * 0.48;
        st.y += t * speed + rnd * 6.0;
        id = floor(st);
        vec2 gv = fract(st) - 0.5;
        float r2 = hash21(id + 17.3);
        vec2 dropPos = vec2((r2 - 0.5) * 0.54, sin(t * 2.4 + r2 * 6.28) * 0.14);
        vec2 d = gv - dropPos;
        d.y *= 0.70;
        float rad = 0.115 + fract(r2 * 13.7) * 0.085;
        float dist = length(d);
        float drop = smoothstep(rad, rad * 0.30, dist) * step(0.44, r2);
        float rimGlint = smoothstep(rad * 0.55, rad * 0.95, dist) * drop * smoothstep(-0.08, 0.12, d.y);
        float trail = smoothstep(0.048, 0.008, abs(gv.x - dropPos.x)) * smoothstep(-0.02, 0.42, gv.y - dropPos.y) * smoothstep(0.48, 0.22, gv.y - dropPos.y) * step(0.44, r2) * 0.52;
        return vec3(d * drop * 0.19, clamp(drop * 0.48 + rimGlint * 0.85 + trail * 0.45, 0.0, 1.0));
      }
      void main() {
        vec2 px = 1.0 / max(uResolution, vec2(1.0));
        vec2 sampleUv = vUv;
        float rainSpec = 0.0;
        if (uLensRain > 0.01 && uQuality >= 0.5) {
          vec3 r1 = rainDropsLayer(vUv, uTime);
          vec3 r2 = uQuality >= 1.5 ? rainDropsLayer(vUv * 1.65 + vec2(3.7, 1.9), uTime * 1.25) : vec3(0.0);
          vec2 dropOff = (r1.xy + r2.xy * 0.60) * uLensRain;
          sampleUv = clamp(vUv - dropOff, vec2(0.001), vec2(0.999));
          rainSpec = clamp((r1.z + r2.z * 0.60) * uLensRain, 0.0, 1.0);
        }
        vec2 radial = sampleUv - vec2(0.5);
        float edge = clamp(dot(radial, radial) * 4.0, 0.0, 1.0);
        float ca = uChromatic * edge;
        vec3 base = texture2D(tDiffuse, sampleUv).rgb;
        if (uFxaa > 0.5) {
          base = sampleFxaa(sampleUv, px, base);
        }
        if (ca > 0.000035) {
          float edgeGuard = mix(0.65, 0.32, uFxaa);
          float rShift = texture2D(tDiffuse, clamp(sampleUv + radial * ca, vec2(0.0), vec2(1.0))).r;
          float bShift = texture2D(tDiffuse, clamp(sampleUv - radial * ca, vec2(0.0), vec2(1.0))).b;
          base.r = mix(base.r, rShift, edgeGuard);
          base.b = mix(base.b, bShift, edgeGuard);
        }
        if (uHasAoPass > 0.5) {
          base *= texture2D(tAo, sampleUv).r;
        }
        float depthC = (uHasDepth > 0.5 && uQuality >= 0.5 && uDof > 0.04) ? readLinearDepth(sampleUv) : 25.0;
        if (uSharpen > 0.001 && uQuality >= 0.5 && uDof <= 0.35) {
          vec3 north = texture2D(tDiffuse, clamp(sampleUv + vec2(0.0, px.y), vec2(0.0), vec2(1.0))).rgb;
          vec3 south = texture2D(tDiffuse, clamp(sampleUv - vec2(0.0, px.y), vec2(0.0), vec2(1.0))).rgb;
          vec3 east  = texture2D(tDiffuse, clamp(sampleUv + vec2(px.x, 0.0), vec2(0.0), vec2(1.0))).rgb;
          vec3 west  = texture2D(tDiffuse, clamp(sampleUv - vec2(px.x, 0.0), vec2(0.0), vec2(1.0))).rgb;
          vec3 avg = (north + south + east + west) * 0.25;
          float edgeE = clamp(length(base - avg) * 2.0, 0.0, 1.0);
          base += (base - avg) * (uSharpen * (1.0 - edgeE * 0.42));
        }
        // Vogel-disk Bokeh DOF (only when uDof > 0.04; 6 taps High, 8 taps Ultra)
        if (uDof > 0.04 && uQuality >= 0.5) {
          if (uHasDepth > 0.5) {
            float coc = clamp(abs(depthC - uFocusDepth) / max(uFocusDepth * 0.60, 5.5), 0.0, 1.0) * uDof;
            float nearGuard = smoothstep(0.06, 0.85, coc);
            if (nearGuard > 0.03) {
              float blurR = 1.6 + 4.8 * nearGuard;
              float dofCnt = uQuality >= 1.5 ? 8.0 : 6.0;
              vec3 bAcc = vec3(0.0);
              float wSum = 0.0;
              for (int i = 0; i < 8; i++) {
                if (i >= 6 && uQuality < 1.5) break;
                float fi = float(i);
                float rNorm = sqrt((fi + 0.5) / dofCnt);
                float a = fi * 2.3999632 + 0.42;
                vec2 vogel = vec2(cos(a) * 0.86, sin(a) * 1.18) * rNorm;
                vec2 tapUv = clamp(sampleUv + vogel * px * blurR, vec2(0.001), vec2(0.999));
                float tapD = readLinearDepth(tapUv);
                float depthW = smoothstep(-0.75, 0.55, tapD - depthC + 1.35);
                vec3 tapC = texture2D(tDiffuse, tapUv).rgb;
                float luma = dot(tapC, vec3(0.2126, 0.7152, 0.0722));
                float bokehW = depthW * (1.0 + luma * luma * luma * 2.2);
                bAcc += tapC * bokehW;
                wSum += bokehW;
              }
              if (wSum > 0.01) {
                base = mix(base, bAcc / wSum, clamp(nearGuard * 0.86, 0.0, 0.86));
              }
            }
          } else {
            float dofMask = smoothstep(0.32, 0.88, length(vec2(radial.x * uAspect, radial.y) * 1.15)) * uDof;
            if (dofMask > 0.01) {
              vec2 dp = px * (1.6 + 2.8 * dofMask);
              vec3 blurCol = (
                texture2D(tDiffuse, clamp(sampleUv + vec2( dp.x,  dp.y), vec2(0.0), vec2(1.0))).rgb +
                texture2D(tDiffuse, clamp(sampleUv + vec2(-dp.x,  dp.y), vec2(0.0), vec2(1.0))).rgb +
                texture2D(tDiffuse, clamp(sampleUv + vec2( dp.x, -dp.y), vec2(0.0), vec2(1.0))).rgb +
                texture2D(tDiffuse, clamp(sampleUv + vec2(-dp.x, -dp.y), vec2(0.0), vec2(1.0))).rgb
              ) * 0.25;
              base = mix(base, blurCol, clamp(dofMask * 0.72, 0.0, 0.72));
            }
          }
        }
        vec3 color = base;
        if (rainSpec > 0.02) {
          color += vec3(0.18, 0.23, 0.30) * rainSpec;
        }
        vec4 blm4 = vec4(0.0);
        if (uBloomStrength > 0.001 || uSunVis > 0.005) {
          blm4 = texture2D(tBloom, sampleUv);
          if (uBloomStrength > 0.001) {
            color += blm4.rgb * uBloomStrength;
          }
        }
        if (uSunVis > 0.005) {
          vec2 delta = vUv - uSunUv;
          vec2 deltaA = vec2(delta.x * uAspect, delta.y);
          float sunDist = length(deltaA);
          float ang = atan(deltaA.y, deltaA.x);
          // Optical sun glow, veiling glare, radial god-rays & 6-point diffraction starburst
          float halo = exp(-sunDist * 3.8) * 0.24 + exp(-sunDist * 13.5) * 0.28 + exp(-sunDist * 1.45) * 0.095;
          float streak = exp(-abs(delta.y) * 42.0 - abs(delta.x) * 2.0) * 0.28;
          float starSpike = pow(abs(cos(ang * 3.0 + 0.22)), 14.0) * exp(-sunDist * 4.4) * 0.34;
          float shaftAcc = blm4.a * 0.42;
          // Chromatic diffraction corona ring around the solar disc
          float ringR = max(0.0, exp(-pow((sunDist - 0.145) * 20.0, 2.0)));
          float ringG = max(0.0, exp(-pow((sunDist - 0.158) * 20.0, 2.0)));
          float ringB = max(0.0, exp(-pow((sunDist - 0.172) * 20.0, 2.0)));
          vec3 rainbowHalo = vec3(ringR, ringG, ringB) * 0.11;
          // 5 hexagonal iris bokeh ghosts along sun -> viewport center axis
          vec2 ghostAxis = uSunUv - vec2(0.5);
          vec2 gP0 = vec2(0.5) - ghostAxis * 0.34;
          vec2 gP1 = vec2(0.5) + ghostAxis * 0.38;
          vec2 gP2 = vec2(0.5) - ghostAxis * 0.78;
          vec2 gP3 = vec2(0.5) - ghostAxis * 1.18;
          vec2 gP4 = vec2(0.5) - ghostAxis * 1.56;
          vec2 q0 = vec2((vUv.x - gP0.x) * uAspect, vUv.y - gP0.y);
          vec2 q1 = vec2((vUv.x - gP1.x) * uAspect, vUv.y - gP1.y);
          vec2 q2 = vec2((vUv.x - gP2.x) * uAspect, vUv.y - gP2.y);
          vec2 q3 = vec2((vUv.x - gP3.x) * uAspect, vUv.y - gP3.y);
          vec2 q4 = vec2((vUv.x - gP4.x) * uAspect, vUv.y - gP4.y);
          float h0 = max(abs(q0.x) * 0.8660254 + abs(q0.y) * 0.5, abs(q0.y));
          float h1 = max(abs(q1.x) * 0.8660254 + abs(q1.y) * 0.5, abs(q1.y));
          float h2 = max(abs(q2.x) * 0.8660254 + abs(q2.y) * 0.5, abs(q2.y));
          float h3 = max(abs(q3.x) * 0.8660254 + abs(q3.y) * 0.5, abs(q3.y));
          float h4 = max(abs(q4.x) * 0.8660254 + abs(q4.y) * 0.5, abs(q4.y));
          float iris0 = smoothstep(0.068, 0.044, h0) * (0.35 + 0.65 * smoothstep(0.028, 0.056, h0));
          float iris1 = smoothstep(0.044, 0.022, h1) * smoothstep(0.012, 0.028, h1);
          float iris2 = smoothstep(0.088, 0.058, h2) * (0.35 + 0.65 * smoothstep(0.040, 0.072, h2));
          float iris3 = smoothstep(0.054, 0.028, h3) * smoothstep(0.014, 0.034, h3);
          float iris4 = smoothstep(0.112, 0.078, h4) * (0.30 + 0.70 * smoothstep(0.060, 0.095, h4));
          vec3 ghost =
            uSunColor * iris0 * 0.052 +
            vec3(1.0, 0.68, 0.36) * iris1 * 0.042 +
            vec3(0.46, 0.84, 1.0) * iris2 * 0.048 +
            vec3(0.58, 0.96, 0.72) * iris3 * 0.040 +
            vec3(0.95, 0.65, 1.0) * iris4 * 0.036;
          color += (uSunColor * (halo + streak + starSpike + shaftAcc) + rainbowHalo + ghost) * uSunVis;
        }
        // Floodlight anamorphic lens flare streaks & halos (2-exp fast analytic form)
        if (uQuality >= 0.5) {
          for (int li = 0; li < 4; li++) {
            vec3 lu = uLampUvs[li];
            if (lu.z > 0.02) {
              vec2 dl = vUv - lu.xy;
              float lStreak = exp(-abs(dl.y) * 64.0 - abs(dl.x) * 3.0);
              float lCore = exp(-length(vec2(dl.x * uAspect, dl.y)) * 10.0);
              color += (uLampFlareColor * (lStreak * 0.26 + lCore * 0.20) + vec3(0.45, 0.82, 1.0) * (lStreak * 0.14)) * lu.z;
            }
          }
        }
        color *= uExposure * uUserBright;
        float shadowFill77 = 1.0 - smoothstep(0.02, 0.28, dot(color, vec3(0.2126, 0.7152, 0.0722)));
        color += vec3(0.014, 0.019, 0.028) * shadowFill77;
        color = mix(color, agxHybridCurve(color * 1.04), 0.76);
        float luminance = dot(color, vec3(0.2126, 0.7152, 0.0722));
        float sat = uSaturation * uUserSat;
        float contrast = uUserContrast;
        float shadowMask = 1.0 - smoothstep(0.06, 0.48, luminance);
        float highMask = smoothstep(0.42, 0.92, luminance);
        if (uToneMode > 0.5 && uToneMode < 1.5) {
          sat *= 1.08; contrast *= 1.06;
          color = color * (vec3(1.0) + vec3(-0.045, 0.015, 0.065) * shadowMask + vec3(0.055, 0.02, -0.025) * highMask);
        } else if (uToneMode >= 1.5 && uToneMode < 2.5) {
          sat *= 1.10; contrast *= 1.07;
          color *= vec3(0.992, 1.022, 1.006);
        } else if (uToneMode >= 2.5 && uToneMode < 3.5) {
          sat *= 1.16; contrast *= 1.08;
          color = color * (vec3(1.0) + vec3(-0.04, 0.03, 0.09) * shadowMask + vec3(0.07, -0.01, 0.04) * highMask);
        }
        float lumPost = dot(color, vec3(0.2126, 0.7152, 0.0722));
        color = mix(vec3(lumPost), color, sat);
        color = (color - vec3(0.5)) * contrast + vec3(0.5);
        float vigStrength = uVignetteOn > 0.5 ? max(uVignette, 0.12) : uVignette;
        float vignette = 1.0 - smoothstep(0.24, 0.94, length(radial) * 1.32);
        color *= mix(1.0 - vigStrength, 1.0, vignette);
        float grain = (hash21(gl_FragCoord.xy + vec2(mod(uTime, 4096.0))) - 0.5) * uGrain;
        color = clamp(color + vec3(grain), vec3(0.0), vec3(1.0));
        gl_FragColor = vec4(linearToSRGBVec3(color), 1.0);
      }
    `,
    depthTest: false, depthWrite: false, transparent: false, toneMapped: false
  });
  const quadGeo = new THREE.PlaneGeometry(2, 2);
  const aoQuad = new THREE.Mesh(quadGeo, aoMaterial); aoQuad.frustumCulled = false; aoScene.add(aoQuad);
  const bloomQuad = new THREE.Mesh(quadGeo, bloomMaterial); bloomQuad.frustumCulled = false; bloomScene.add(bloomQuad);
  const bloomDownQuad = new THREE.Mesh(quadGeo, bloomDownMaterial); bloomDownQuad.frustumCulled = false; bloomDownScene.add(bloomDownQuad);
  const bloomUpQuad = new THREE.Mesh(quadGeo, bloomUpMaterial); bloomUpQuad.frustumCulled = false; bloomUpScene.add(bloomUpQuad);
  const quad = new THREE.Mesh(quadGeo, postMaterial); quad.frustumCulled = false; quad.renderOrder = 999; postScene.add(quad);
  const drawSize = new THREE.Vector2(1, 1);
  let lastW = 0, lastH = 0, lastBW = 0, lastBH = 0, lastDiv = 0, lastAW = 0, lastAH = 0;
  function resizeCowballPostFXV36() {
    renderer.getDrawingBufferSize(drawSize);
    const w = Math.max(1, Math.floor(drawSize.x * _dynResV76));
    const h = Math.max(1, Math.floor(drawSize.y * _dynResV76));
    const aw = Math.max(2, Math.floor(w * 0.5)), ah = Math.max(2, Math.floor(h * 0.5));
    const div = 4;
    const bw = Math.max(2, Math.floor(w / div)), bh = Math.max(2, Math.floor(h / div));
    const bw2 = Math.max(2, Math.floor(bw / 2)), bh2 = Math.max(2, Math.floor(bh / 2));
    if (w !== lastW || h !== lastH) {
      target.setSize(w, h);
      postMaterial.uniforms.uResolution.value.set(w, h);
      postMaterial.uniforms.uAspect.value = w / Math.max(1, h);
      bloomMaterial.uniforms.uAspect.value = w / Math.max(1, h);
      aoMaterial.uniforms.uTexel.value.set(1 / Math.max(1, w), 1 / Math.max(1, h));
      lastW = w; lastH = h;
    }
    if (aw !== lastAW || ah !== lastAH) {
      aoRT.setSize(aw, ah);
      lastAW = aw; lastAH = ah;
    }
    if (bw !== lastBW || bh !== lastBH || div !== lastDiv) {
      bloomDownRT1.setSize(bw, bh);
      bloomDownRT2.setSize(bw2, bh2);
      bloomRT.setSize(bw, bh);
      bloomMaterial.uniforms.uTexel.value.set(1 / Math.max(1, w), 1 / Math.max(1, h));
      bloomDownMaterial.uniforms.uTexel.value.set(1 / bw, 1 / bh);
      bloomUpMaterial.uniforms.uTexel.value.set(1 / bw2, 1 / bh2);
      postMaterial.uniforms.uBloomTexel.value.set(1 / bw, 1 / bh);
      lastBW = bw; lastBH = bh; lastDiv = div;
    }
  }
  const TONE_MODES_V36 = { natural:0, cinematic:1, sport:2, neon:3, custom:0 };
  const _focusVecV68 = new THREE.Vector3(), _lampPosV68 = new THREE.Vector3(), _lampDirV68 = new THREE.Vector3(), _lampNdcV68 = new THREE.Vector3();
  const _lampCoordsV68 = [[-30, 16.4, -(hz + 9)], [30, 16.4, -(hz + 9)], [-30, 16.4, hz + 9], [30, 16.4, hz + 9]];
  function updateCowballShaderUniforms() {
    const u = postMaterial.uniforms;
    u.uBloomStrength.value = Math.max(0, Number(settings.shaderBloom) || 0) * 0.0052;
    u.uChromatic.value = Math.max(0, Number(settings.shaderChromatic) || 0) / 26000;
    u.uGrain.value = Math.max(0, Number(settings.shaderGrain) || 0) * 0.0012;
    u.uSharpen.value = Math.max(0, Number(settings.shaderSharpen) || 0) * 0.004;
    u.uVignette.value = Math.max(0, Number(settings.shaderVignette) || 0) * 0.008;
    u.uExposure.value = Math.max(0.5, Number(settings.shaderExposure) || 100) / 100;
    u.uSaturation.value = Math.max(0, Number(settings.shaderSaturation) || 0) / 100;
    u.uUserBright.value = Math.max(0.5, Number(settings.brightness) || 100) / 100;
    u.uUserContrast.value = Math.max(0.5, Number(settings.contrast) || 100) / 100;
    u.uUserSat.value = Math.max(0, Number(settings.saturation) || 100) / 100;
    u.uVignetteOn.value = settings.vignette ? 1.0 : 0.0;
    u.uToneMode.value = TONE_MODES_V36[settings.shaderPreset] ?? 1;
    let quality = settings.shaderQuality;
    if (quality === 'auto') {
      const pixelCount = Math.max(1, drawSize.x) * Math.max(1, drawSize.y);
      const gLvl = gfxLevel();
      if (Number.isFinite(fpsAvg) && fpsAvg < 34) quality = 'balanced';
      else if (IS_TOUCH || settings.powerSave || gLvl === 'low' || gLvl === 'med') quality = 'balanced';
      else if (gLvl === 'ultra' && (!Number.isFinite(fpsAvg) || fpsAvg >= 50) && pixelCount <= 2400000) quality = 'ultra';
      else quality = 'high';
    }
    u.uQuality.value = quality === 'balanced' ? 0 : quality === 'high' ? 1 : 2;
    u.uFxaa.value = settings.shaderFXAA ? 1.0 : 0.0;
    const isProPlayV68 = Number(settings.cam) === 3 && state === 'play' && !IS_TOUCH && gfxLevel() !== 'med';
    const wantDof = (state === 'goal' || state === 'replay' || state === 'outro') ? 0.36 : (isProPlayV68 ? 0.12 : 0.0);
    u.uDof.value += (wantDof - u.uDof.value) * 0.14;
    u.uNearFar.value.set(camera.near || 0.3, camera.far || 420);
    _focusVecV68.copy(state === 'goal' && celeb && celeb.g ? celeb.g.position : ballMesh.position);
    u.uFocusDepth.value = Math.max(2.0, camera.position.distanceTo(_focusVecV68));
    u.uAoStrength.value = settings.powerSave ? 0.0 : (u.uQuality.value >= 2.0 ? 0.32 : u.uQuality.value >= 1.0 ? 0.22 : 0.0);
    u.uTime.value = (typeof clock === 'number' ? clock : 0) * 0.0167;
    camera.getWorldDirection(_sunCamFwdV60);
    // Raindrops on camera lens (when looking up/low angles or in replays/goals/intros)
    const rainActiveLens = curEnv.weather === 'rain' && effParts() > 0 && !settings.powerSave && settings.weatherIntensity > 0;
    const isHeroLens = _sunCamFwdV60.y > -0.26 || state === 'goal' || state === 'replay' || state === 'outro' || (state === 'ready' && introFull);
    const rainIntScale = clamp((settings.weatherIntensity || 100) / 100, 0.25, 1.2);
    const wantRain = rainActiveLens ? (isHeroLens ? clamp(0.85 * rainIntScale, 0.35, 1.0) : clamp(0.28 * rainIntScale, 0.14, 0.42)) : 0.0;
    u.uLensRain.value += (wantRain - u.uLensRain.value) * 0.10;
    // Floodlight anamorphic lens flare projections
    const lampStrength = (ENVS[curEnv.tod] ? ENVS[curEnv.tod].lamp : 0) * (curEnv.weather === 'fog' ? 1.15 : 1.0);
    u.uLampFlareColor.value.setHex(curEnv.tod === 'dusk' ? 0xffe4b4 : 0xd6eeff);
    for (let li = 0; li < 4; li++) {
      if (lampStrength > 0.08 && !settings.powerSave && u.uQuality.value >= 1.0) {
        const lc = _lampCoordsV68[li];
        _lampPosV68.set(lc[0], lc[1], lc[2]);
        _lampDirV68.copy(_lampPosV68).sub(camera.position).normalize();
        const dotL = _sunCamFwdV60.dot(_lampDirV68);
        if (dotL > 0.2) {
          _lampNdcV68.copy(_lampPosV68).project(camera);
          const lx = _lampNdcV68.x * 0.5 + 0.5, ly = _lampNdcV68.y * 0.5 + 0.5;
          const edge = (1 - clamp((Math.abs(_lampNdcV68.x) - 0.85) / 0.35, 0, 1)) * (1 - clamp((Math.abs(_lampNdcV68.y) - 0.85) / 0.35, 0, 1));
          const vis = clamp(lampStrength * smoothstepV68(0.2, 0.7, dotL) * edge, 0, 1.2);
          u.uLampUvs.value[li].set(lx, ly, vis);
        } else {
          u.uLampUvs.value[li].set(0, 0, 0);
        }
      } else {
        u.uLampUvs.value[li].set(0, 0, 0);
      }
    }
    // Compute clear-weather screen-space sun optical flare & iris bokeh visibility
    if (typeof sunGroupV60 !== 'undefined' && sunGroupV60) {
      const viewDot = _sunCamFwdV60.dot(_sunDirV60);
      let glareVis = 0;
      if (viewDot > 0.32 && sunGroupV60.visible) {
        _sunNdcV60.copy(_sunWorldPosV60).project(camera);
        if (_sunNdcV60.z >= -1.0 && _sunNdcV60.z <= 1.0 && Math.abs(_sunNdcV60.x) < 1.05 && Math.abs(_sunNdcV60.y) < 1.02) {
          const sp = SUN_PRESETS_V60[curEnv.tod] || SUN_PRESETS_V60.day;
          const rainMelt = _envBlendV77.cur ? clamp(_envBlendV77.cur.rainMix || 0, 0, 1) : 0;
          const wAtten = curEnv.weather === 'fog' ? 0.08 : curEnv.weather === 'rain' ? 0.10 : curEnv.weather === 'snow' ? 0.24 : (1.0 - rainMelt * 0.75);
          const fwdSmooth = smoothstepV68(0.32, 0.74, viewDot);
          const pitchFade = 0.12 + 0.88 * smoothstepV68(-0.42, -0.04, _sunCamFwdV60.y);
          const edgeX = 1 - smoothstepV68(0.76, 1.05, Math.abs(_sunNdcV60.x));
          const edgeY = 1 - smoothstepV68(0.70, 1.02, Math.abs(_sunNdcV60.y));
          glareVis = clamp(sp.glare * wAtten * fwdSmooth * pitchFade * edgeX * edgeY, 0, 1.25);
          u.uSunUv.value.set(_sunNdcV60.x * 0.5 + 0.5, _sunNdcV60.y * 0.5 + 0.5);
          u.uSunColor.value.setHex(sp.coronaC).lerp(_envTmpC.setHex(0xffffff), 0.32);
        }
      }
      u.uSunVis.value += (glareVis - u.uSunVis.value) * 0.18;
      bloomMaterial.uniforms.uSunUv.value.copy(u.uSunUv.value);
      bloomMaterial.uniforms.uSunVis.value = u.uSunVis.value;
      bloomMaterial.uniforms.uSunColor.value.copy(u.uSunColor.value);
    }
    bloomMaterial.uniforms.uQuality.value = u.uQuality.value;
  }
  function smoothstepV68(e0, e1, x) { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }
  renderer.render = function (renderScene, renderCamera) {
    if (renderScene === scene && renderCamera === camera) {
      if (typeof skyDome !== 'undefined' && skyDome) skyDome.position.copy(camera.position);
      if (typeof stars !== 'undefined' && stars) stars.position.copy(camera.position);
      if (typeof sunGroupV60 !== 'undefined' && sunGroupV60) {
        _sunWorldPosV60.copy(_sunDirV60).multiplyScalar(118).add(camera.position);
        sunGroupV60.position.copy(_sunWorldPosV60);
        sunGroupV60.lookAt(camera.position);
      }
    }
    if (!isPostFXEnabledV80() || renderScene !== scene || renderCamera !== camera) {
      if (renderScene === scene && renderCamera === camera) {
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
      }
      return rawRender(renderScene, renderCamera);
    }
    try {
      renderer.toneMapping = THREE.LinearToneMapping;
      updateCowballShaderUniforms();
      resizeCowballPostFXV36();
      renderer.setRenderTarget(target);
      rawRender(scene, camera);
      const runAoPass = hasDepthTex && postMaterial.uniforms.uHasDepth.value > 0.5 && !IS_TOUCH && !settings.powerSave && _autoPerfTierV59 === 0 && postMaterial.uniforms.uQuality.value >= 1.5 && postMaterial.uniforms.uAoStrength.value > 0.01;
      postMaterial.uniforms.uHasAoPass.value = runAoPass ? 1.0 : 0.0;
      if (runAoPass) {
        aoMaterial.uniforms.uNearFar.value.copy(postMaterial.uniforms.uNearFar.value);
        aoMaterial.uniforms.uAoStrength.value = postMaterial.uniforms.uAoStrength.value;
        aoMaterial.uniforms.uQuality.value = postMaterial.uniforms.uQuality.value;
        renderer.setRenderTarget(aoRT);
        rawRender(aoScene, postCamera);
      }
      if (postMaterial.uniforms.uBloomStrength.value > 0.001 || postMaterial.uniforms.uSunVis.value > 0.005) {
        const singlePassBloom = postMaterial.uniforms.uQuality.value < 0.5 || IS_TOUCH || gfxLevel() === 'med';
        renderer.setRenderTarget(bloomDownRT1);
        rawRender(bloomScene, postCamera);
        if (singlePassBloom) {
          postMaterial.uniforms.tBloom.value = bloomDownRT1.texture;
        } else {
          postMaterial.uniforms.tBloom.value = bloomRT.texture;
          renderer.setRenderTarget(bloomDownRT2);
          rawRender(bloomDownScene, postCamera);
          renderer.setRenderTarget(bloomRT);
          rawRender(bloomUpScene, postCamera);
        }
      }
      renderer.setRenderTarget(null);
      rawRender(postScene, postCamera);
    } catch (err) {
      try { renderer.setRenderTarget(null); } catch (_) { window.__cbLog && window.__cbLog(_); }
      console.warn('Cowball post-processing disabled after render error:', err);
      settings.shaderFXV36 = false;
      try { applyVisualFilters(); rawRender(scene, camera); } catch (_) { window.__cbLog && window.__cbLog(_); }
    }
  };
  renderer.__cowballPostFXV36 = { target, aoRT, bloomRT, bloomDownRT1, bloomDownRT2, material: postMaterial, aoMaterial, bloomMaterial, scene: postScene, camera: postCamera, resize: resizeCowballPostFXV36, update: updateCowballShaderUniforms };
  window.addEventListener('resize', resizeCowballPostFXV36, { passive: true });
  try { resizeCowballPostFXV36(); applyVisualFilters(); } catch (_) { window.__cbLog && window.__cbLog(_); }
}
installCowballPostFXV36();
UTX_DICT['Постобработка и шейдеры'] = ['Post-processing and shaders', 'Post-traitement et shaders', 'Posprocesado y shaders', 'Son işleme ve gölgelendiriciler', 'Post-emal və şaderlər'];
UTX_DICT['Шейдеры'] = ['Shaders', 'Shaders', 'Shaders', 'Gölgelendiriciler', 'Şaderlər'];
const COWBALL_SHADER_TRANSLATIONS = {
  'Постобработка включена':['Post-processing enabled','Post-traitement activé','Posprocesado activado','Son işleme etkin','Post-emal aktivdir'],
  'Сглаживание краёв (FXAA)':['Edge anti-aliasing (FXAA)','Anticrénelage FXAA','Suavizado FXAA','Kenar yumuşatma (FXAA)','FXAA hamarlaşdırma'],
  'Визуальный стиль':['Visual style','Style visuel','Estilo visual','Görsel stil','Vizual üslub'],
  'Кино':['Cinema','Cinéma','Cine','Sinema','Kino'],
  'Спорт':['Sport','Sport','Deporte','Spor','İdman'],
  'Неон':['Neon','Néon','Neón','Neon','Neon'],
  'Натуральный':['Natural','Naturel','Natural','Doğal','Təbii'],
  'Ручной':['Manual','Manuel','Manual','El ile','Əl ilə'],
  'Качество шейдеров':['Shader quality','Qualité des shaders','Calidad de shaders','Shader kalitesi','Şader keyfiyyəti'],
  'Лёгкие':['Lightweight','Léger','Ligeros','Hafif','Yüngül'],
  'Высокие':['High','Élevé','Alto','Yüksek','Yüksək'],
  'Ультра':['Ultra','Ultra','Ultra','Ultra','Ultra'],
  'Авто':['Auto','Auto','Automático','Otomatik','Avto'],
  'Сила свечения (Bloom)':['Bloom strength','Intensité du bloom','Fuerza de brillo','Bloom gücü','Bloom gücü'],
  'Цветные края объектива':['Chromatic edge effect','Franges chromatiques','Bordes cromáticos','Kromatik kenarlar','Xromatik kənarlar'],
  'Киношное зерно':['Film grain','Grain cinéma','Grano cinematográfico','Film greni','Film dənəsi'],
  'Резкость изображения':['Image sharpness','Netteté de l’image','Nitidez de imagen','Görüntü keskinliği','Şəklin kəskinliyi'],
  'Затемнение по краям':['Edge vignette','Vignettage des bords','Viñeta de bordes','Kenar karartma','Kənar qaralması'],
  'Экспозиция':['Exposure','Exposition','Exposición','Pozlama','Ekspozisiya'],
  'Насыщенность цветов':['Color saturation','Saturation des couleurs','Saturación de color','Renk doygunluğu','Rəng dolğunluğu']
};
for (const [ru, vals] of Object.entries(COWBALL_SHADER_TRANSLATIONS)) {
  UTX_DICT[ru] = vals;
  UTX_FROM[ru] = ru;
  vals.forEach(v => { if (v) UTX_FROM[v] = ru; });
}

/* Ultimate Team 2.0 delegated to /src/modules/ut.ts */


/* ===================== v40: match stability & progression hardening =====================
   Patches the existing engine in place; no screens or match systems are replaced. */

// Collision correction can move players/ball across a boundary after the movement-step check.
// Recheck the ball segment after collisions and keep every player inside the runoff zone.
const _collideV40 = collide;
collide = function () {
  const beforeX = ball.x, beforeY = ball.y;
  _collideV40.apply(this, arguments);
  if (![ball.x, ball.y, ball.vx, ball.vy, ball.h, ball.vh].every(Number.isFinite)) {
    ball.x = W / 2; ball.y = H / 2; ball.vx = 0; ball.vy = 0; ball.h = 0; ball.vh = 0;
    ball.carrier = null; ball.holder = null; ball.curve = 0; ballStuck = 0;
  } else {
    const speed = Math.hypot(ball.vx, ball.vy);
    const capSpdV57 = settings.mutTurbo ? 23.5 : 19;
    if (speed > capSpdV57) { ball.vx *= capSpdV57 / speed; ball.vy *= capSpdV57 / speed; }
    ball.h = clamp(ball.h, 0, 12);
    if (ball.carrier && !cows.includes(ball.carrier)) ball.carrier = null;
    if (ball.holder && !cows.includes(ball.holder)) ball.holder = null;
  }
  const rx = Math.max(CR * 3, 70 * fieldVisualScale), ry = Math.max(CR * 3, 55 * fieldVisualScale);
  for (const c of cows) {
    if (!Number.isFinite(c.x) || !Number.isFinite(c.y) || !Number.isFinite(c.vx) || !Number.isFinite(c.vy)) {
      c.x = clamp(W / 2, FX, FX + FW); c.y = clamp(H / 2, FY, FY + FH); c.vx = c.vy = 0;
    }
    c.x = clamp(c.x, FX - rx, FX + FW + rx);
    c.y = clamp(c.y, FY - ry, FY + FH + ry);
  }
  if (state === 'play' && !ruleModalState) cowballCheckOutV24(beforeX, beforeY);
};

// PostFX auto-tier adaptation merged into updateCowballShaderUniforms (v60).

// Repair stale or partially written tournament data before the home screen reads it.
function repairCompetitionSaveV40() {
  const c = settings.comp;
  if (!c) return;
  const ids = new Set((TEAMS || []).map(t => String(t.id)));
  if (!c || typeof c !== 'object' || !COMPS[c.type] || !ids.has(String(c.my)) ||
      !Array.isArray(c.rounds) || c.rounds.length < 1) {
    settings.comp = null; save(); return;
  }
  c.ids = Array.isArray(c.ids) ? c.ids.map(String).filter(id => ids.has(id)) : [];
  if (!c.ids.includes(String(c.my))) c.ids.unshift(String(c.my));
  if (typeof c.customName === 'string') c.customName = c.customName.slice(0, 32);
  if (c.format && !['league', 'groups_ko', 'ko'].includes(c.format)) c.format = 'groups_ko';
  c.twoLeg = !!c.twoLeg;
  if (Array.isArray(c.groups)) c.groups = c.groups.map(String).slice(0, 8);
  c.rounds = c.rounds.filter(r => r && typeof r === 'object' && Array.isArray(r.matches));
  c.rounds.forEach(r => {
    r.name = String(r.name || 'Турнир'); r.ko = !!r.ko; r.leg2 = !!r.leg2;
    if (r.legStage != null) r.legStage = String(r.legStage);
    r.matches = r.matches.filter(m => m && ids.has(String(m.a)) && ids.has(String(m.b)) && String(m.a) !== String(m.b));
    r.matches.forEach(m => {
      m.a = String(m.a); m.b = String(m.b);
      m.ga = clamp(Math.floor(Number(m.ga) || 0), 0, 99); m.gb = clamp(Math.floor(Number(m.gb) || 0), 0, 99);
      m.pa = clamp(Math.floor(Number(m.pa) || 0), 0, 99); m.pb = clamp(Math.floor(Number(m.pb) || 0), 0, 99);
      m.done = !!m.done; m.grp = typeof m.grp === 'string' ? m.grp : '';
    });
  });
  if (!c.rounds.length || !c.rounds.some(r => r.matches.length)) { settings.comp = null; save(); return; }
  c.cur = clamp(Math.floor(Number(c.cur) || 0), 0, c.rounds.length - 1);
  c.done = !!c.done; c.out = !!c.out;
  if (c.champion != null && !ids.has(String(c.champion))) c.champion = null;
  if (!Array.isArray(settings.trophies)) settings.trophies = [];
  if (!Array.isArray(settings.trophyCabinet)) settings.trophyCabinet = [];
  settings.trophies = Array.from(new Set(settings.trophies.filter(x => typeof x === 'string')));
}
repairCompetitionSaveV40();

// A pending debounced save is flushed when the tab/app is hidden or closed, reducing lost progress.
function flushCowballSaveV40() {
  try {
    clearTimeout(saveT);
    const payload = JSON.stringify(settings);
    if (!payload || payload.length > 3 * 1024 * 1024) return;
    const previous = localStorage.getItem('cowball');
    if (previous && previous !== payload && previous.length <= 3 * 1024 * 1024) {
      try { JSON.parse(previous); localStorage.setItem('cowball_backup_v31', previous); } catch (_) { window.__cbLog && window.__cbLog(_); }
    }
    localStorage.setItem('cowball', payload);
  } catch (_) { /* Private browsing/quota restrictions must not stop the match. */ }
}
window.addEventListener('pagehide', flushCowballSaveV40);
document.addEventListener('visibilitychange', () => { if (document.hidden) flushCowballSaveV40(); });

// Ensure tournament trophy IDs stay unique even when the same completed screen is reopened.
const _finishCompV40 = finishComp;
finishComp = function () {
  const result = _finishCompV40.apply(this, arguments);
  if (!Array.isArray(settings.trophies)) settings.trophies = [];
  settings.trophies = Array.from(new Set(settings.trophies.filter(x => typeof x === 'string')));
  if (comp) settings.comp = comp;
  save();
  return result;
};
/* ===================== v41/v42 Online Club/Challenges moved to src/modules/net.ts & modes.ts ===================== */
/* ================= Career v42/v71 moved to src/modules/career.ts ================= */

// ================= Cowball v45: performance lab, diagnostics, VAR overlay =================
// APIs are deliberately read-only where possible so the external UI does not bypass game systems.
window.CowballV45 = {
  version: '45.0',
  getMetrics() {
    const r = renderer && renderer.info && renderer.info.render ? renderer.info.render : {};
    const m = renderer && renderer.info && renderer.info.memory ? renderer.info.memory : {};
    const eng = window.CowballEngine;
    return {
      fps: Math.round(Number(fpsAvg) || 0), frameMs: +(1000 / Math.max(1, Number(fpsAvg) || 1)).toFixed(1),
      calls: Number(r.calls) || 0, triangles: Number(r.triangles) || 0, points: Number(r.points) || 0,
      geometries: Number(m.geometries) || 0, textures: Number(m.textures) || 0,
      cows: cows.length, spectators: crowdInstData.length, sceneObjects: scene.children.length,
      quality: settings.gfx, renderScale: Math.round(renderScale * 100), pixelRatio: +(renderer.getPixelRatio ? renderer.getPixelRatio() : 1).toFixed(2),
      fxaa: !!settings.shaderFXAA, lodTier: _autoLodTierV62, culledSectors: _culledSectorsCountV62,
      gpuCrowd: !!(crowdShaderUniformsV62.enabled && crowdBodies),
      workerTactics: !!(eng && eng.tacticalWorker && eng.tacticalWorker.isWorkerActive),
      state, screen
    };
  },
  getTelemetryHistory() {
    const out = new Array(_perfTelCountV62);
    const start = (_perfTelHeadV62 - _perfTelCountV62 + _perfTelCapV62) % _perfTelCapV62;
    for (let i = 0; i < _perfTelCountV62; i++) {
      const s = _perfTelemetryRingV62[(start + i) % _perfTelCapV62];
      out[i] = { fps: s.fps, ms: s.ms };
    }
    return out;
  },
  setTelemetrySink(fn) { _perfTelemetrySinkV62 = typeof fn === 'function' ? fn : null; },
  getSettings() { return { gfx:settings.gfx, res:settings.res, dynamicRes:!!settings.dynamicRes, powerSave:!!settings.powerSave, shadowQ:settings.shadowQ, grassDetail:!!settings.grassDetail, reflections:!!settings.reflections, shaderFXV36:!!settings.shaderFXV36, shaderFXAA:!!settings.shaderFXAA, weather:settings.weather, tod:settings.tod, stadium:settings.stadium, fpsCap:settings.fpsCap, showFps:!!settings.showFps }; },
  setGraphicsPreset(preset) {
    const p = String(preset || 'ultra');
    if (!['ultra','high','med','low'].includes(p)) return false;
    settings.gfx = p; settings.powerSave = p === 'low'; settings.res = 100;
    settings.dynamicRes = true;
    if (p === 'ultra') { settings.shadowQ = 'high'; settings.grassDetail = true; settings.reflections = true; settings.shaderFXV36 = true; settings.shaderFXAA = true; }
    else if (p === 'high') { settings.shadowQ = 'medium'; settings.grassDetail = true; settings.reflections = true; settings.shaderFXV36 = true; settings.shaderFXAA = true; }
    else if (p === 'med') { settings.shadowQ = 'low'; settings.grassDetail = true; settings.reflections = false; settings.shaderFXV36 = true; settings.shaderFXAA = true; }
    else { settings.shadowQ = 'off'; settings.grassDetail = false; settings.reflections = false; settings.shaderFXV36 = false; }
    renderScale = 1; applyGfxQuality(); applyRes(); save();
    try { renderSettings(); } catch (_) { window.__cbLog && window.__cbLog(_); }
    return true;
  },
  setAdaptive(enabled) { settings.dynamicRes = !!enabled; renderScale = 1; applyRes(); if (!enabled) { lowT = highT = 0; _applyAutoPerfTierV59(0); } save(); return settings.dynamicRes; },
  setWeather(value) { if (!['auto','dynamic','clear','rain','snow','fog'].includes(value)) return false; settings.weather=value; applyEnv(settings.tod,value); save(); return true; },
  setTimeOfDay(value) { if (!['auto','day','dusk','night'].includes(value)) return false; settings.tod=value; applyEnv(value,settings.weather); save(); return true; },
  setEffects(key, value) { const allowed={grassDetail:'grassDetail',reflections:'reflections',shaderFXV36:'shaderFXV36',shaderFXAA:'shaderFXAA',showFps:'showFps',crowdAnimate:'crowdAnimate',rulesEnabled:'rulesEnabled',cameraShake:'cameraShake',ballTrail:'ballTrail'}; if(!allowed[key])return false;settings[key]=!!value;if(key==='grassDetail')patchPlane.visible=!!value&&gfxLevel()!=='low';if(key==='reflections')applyEnv(curEnv.tod,curEnv.weather);if(key==='showFps'){const el=$('fps');if(el)el.classList.toggle('hide',!value);}if((key==='shaderFXV36'||key==='shaderFXAA')&&typeof applyVisualFilters==='function')applyVisualFilters();onSettingChanged(key);save();return true; },
  getLocalProfile() { const p=settings.netProfileV41&&typeof settings.netProfileV41==='object'?settings.netProfileV41:{}; return { id:String(p.id||''), nickname:String(settings.netNick||settings.playerProfileV21.surname||'Игрок').slice(0,24), wins:Number(p.wins)||Number(settings.wins)||0, played:Number(p.games)||Number(settings.played)||0, goals:Number(p.goalsFor)||Number(settings.goals)||0, losses:Number(p.losses)||0, draws:Number(p.draws)||0, trophies:Array.isArray(settings.trophies)?settings.trophies.slice(0,100):[], rating:Number.isFinite(Number(p.rating))?Number(p.rating):1000, xp:Number(p.xp)||0, language:settings.lang||'ru' }; },
  applyCloudProfile(raw) { if(!raw||typeof raw!=='object')return false; const q=raw.profile&&typeof raw.profile==='object'?raw.profile:raw; const p=Object.assign({},settings.netProfileV41||{}); const num=(v,d=0)=>Number.isFinite(Number(v))?Math.max(0,Math.floor(Number(v))):d; p.id=String(q.id||p.id||'').slice(0,90);p.rating=clamp(num(q.rating,p.rating||1000),0,4000);['games','wins','losses','draws','xp'].forEach(k=>p[k]=num(q[k],num(p[k],0)));p.goalsFor=num(q.goals,num(q.goalsFor,num(p.goalsFor,0)));if(q.name||q.nickname)settings.netNick=String(q.name||q.nickname).replace(/[\u0000-\u001f]/g,'').slice(0,14);settings.netProfileV41=p;settings.wins=Math.max(Number(settings.wins)||0,p.wins);settings.played=Math.max(Number(settings.played)||0,p.games);settings.goals=Math.max(Number(settings.goals)||0,p.goalsFor);save();return true; },
  getLocalFriends() { return Array.isArray(settings.netFriendsV41)?settings.netFriendsV41.filter(f=>f&&typeof f==='object').slice(0,200).map(f=>({id:String(f.id||''),name:String(f.name||'Игрок').slice(0,24)})):[]; },
  mergeCloudFriends(raw) { if(!Array.isArray(raw))return false; const list=Array.isArray(settings.netFriendsV41)?settings.netFriendsV41.slice():[]; raw.slice(0,200).forEach(f=>{if(!f||typeof f!=='object'||!String(f.id||''))return;const id=String(f.id).slice(0,90),name=String(f.name||'Игрок').replace(/[\u0000-\u001f]/g,'').slice(0,24);let old=list.find(x=>x&&String(x.id)===id);if(!old){old={id,name,rating:1000,games:0,wins:0,losses:0,draws:0,lastSeen:Date.now()};list.push(old);}old.name=name;old.lastSeen=Date.now();});settings.netFriendsV41=list.slice(-200);save();return true; },
  exportSave() { const data={app:'Cowball',version:'45.0',exportedAt:new Date().toISOString(),settings}; const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='cowball-save-v45.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);return true; },
  reviewVAR(type) { if(!['offside','foul','goal'].includes(type))return false; return showVARReviewV45(type); }
};
function showVARReviewV45(type) {
  let el=document.getElementById('cbV45Var');
  if(!el){el=document.createElement('div');el.id='cbV45Var';el.className='cbV45Var';el.setAttribute('role','status');el.setAttribute('aria-live','polite');document.body.appendChild(el);}
  const text=type==='offside'?'Проверка офсайда':type==='goal'?'Проверка гола':'Проверка нарушения';
  el.innerHTML='<span class="cbV45VarTag">VAR · COWBALL</span><b>'+text+'</b><small>Видеоповтор эпизода · учебная игровая симуляция</small><div class="cbV45VarLine"><i></i></div>';
  el.classList.add('on');clearTimeout(showVARReviewV45.timer);showVARReviewV45.timer=setTimeout(()=>el.classList.remove('on'),1450);return true;
}
const _setRestartStateV45Base = setRestartStateV17;
setRestartStateV17 = function(type,team,x,y,reason,offender) {
  if(type==='offside'||type==='foul') showVARReviewV45(type);
  return _setRestartStateV45Base.apply(this,arguments);
};
// ================= end Cowball v45 upgrade hooks =================

updatePadStatusV33();

{ const _setStateV50 = setState; setState = function (s) { if (state === 'outro' && s !== 'outro') cancelOutroTimersV50(); return _setStateV50.apply(this, arguments); }; }

// v50: narrow, read-mostly hook used by automated tests (see tests/). It exposes no game-changing power beyond what the console already has.
window.CowballTest = {
  matchWinner, roundStage, newComp, compPlay, compSimRest, mkMatch, seedRng: seedRngV50, rng: rngV50, cleanName: cleanNameV50,
  get state() { return state; }, setState: s => setState(s), beginOutro: () => beginOutro(), outroTimers: () => outroTimersV50.length,
  settings: () => settings, save: () => save(), TEAMS: () => TEAMS,
  inspect: () => ({
    cam: camera ? { x: +camera.position.x.toFixed(2), y: +camera.position.y.toFixed(2), z: +camera.position.z.toFixed(2) } : null,
    hx: FW / 2, hz: FH / 2, introFull,
    adRepeatA: adTexA ? [adTexA.repeat.x, adTexA.repeat.y] : null,
    adRepeatB: adTexB ? [adTexB.repeat.x, adTexB.repeat.y] : null,
    score: score.slice(), wind: matchWindV56, highlights: matchHighlightsV56.length, ballH: ball.h,
    hasBell: typeof SFX.bell === 'function', hasHorn: typeof SFX.horn === 'function', hasRealClick: typeof RealSnd?.click === 'function'
  })
};

// ===== Cowball v47 UI (merged into the core scope in v50: it needs core variables hidden inside boot()) =====
/* Cowball v47 UI: league-first club selection, refined player indicator, career summary.
   Loaded after the core and optional navigation helpers. Keeps the classic-script/GitHub Pages setup. */
(function () {
  'use strict';

  const LEAGUES_V47 = [
    { id: 'premier', name: 'Премьер-лига', country: 'АНГЛИЯ', flag: '🇬🇧', color: '#50a8ff', symbol: '⚡', subtitle: 'Темп, прессинг и быстрые атаки' },
    { id: 'laliga', name: 'Ла Лига', country: 'ИСПАНИЯ', flag: '🇪🇸', color: '#ff8759', symbol: '☀️', subtitle: 'Техника и контроль мяча' },
    { id: 'bundesliga', name: 'Бундеслига', country: 'ГЕРМАНИЯ', flag: '🇩🇪', color: '#f04455', symbol: '🛡️', subtitle: 'Интенсивность и вертикальный футбол' },
    { id: 'seriea', name: 'Серия A', country: 'ИТАЛИЯ', flag: '🇮🇹', color: '#68a8ff', symbol: '🌑', subtitle: 'Тактика и организованная оборона' },
    { id: 'ligue1', name: 'Лига 1', country: 'ФРАНЦИЯ', flag: '🇫🇷', color: '#ad8aff', symbol: '🚀', subtitle: 'Скорость и молодые таланты' }
  ];
  const escV47 = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const leagueInfoV47 = id => LEAGUES_V47.find(l => l.id === id) || null;

  // Restrict club results to the league selected in the new first screen.
  const eligibleTeamsV47Base = teamsEligibleForFlow;
  teamsEligibleForFlow = function (flow) {
    const all = eligibleTeamsV47Base.apply(this, arguments);
    if (flow && !flow.comp && teamCategory === 'club' && flow.leaguePick) {
      return all.filter(team => team.league === flow.leaguePick);
    }
    return all;
  };

  const renderTeamsV47Base = renderTeams;
  renderTeams = function () {
    const flow = teamFlow;
    if (!flow) return renderTeamsV47Base.apply(this, arguments);

    // Keep tournament-defined team pools unchanged. The league-first screen is for free selection only.
    if (flow.comp || teamCategory !== 'club') return renderTeamsV47Base.apply(this, arguments);

    if (flow.leaguePick) {
      renderTeamsV47Base.apply(this, arguments);
      const league = leagueInfoV47(flow.leaguePick);
      const grid = document.getElementById('teamGrid');
      if (grid && league) {
        const count = TEAMS.filter(team => team.league === league.id && !team.nation).length;
        grid.insertAdjacentHTML('afterbegin', `<div class="cb47LeagueHead"><button class="cb47LeagueBack" type="button" data-a="teamleagueback" aria-label="Вернуться к списку лиг">‹ Все лиги</button><div><small>${league.flag} ${league.country}</small><b>${league.name}</b></div><span>${count} клубов</span></div>`);
        const title = document.getElementById('teamsTitle');
        if (title) {
          const prefix = flow.step === 0
            ? (flow.mode === 'versus' ? 'Игрок 1: выбери команду' : 'Выбери свою команду')
            : (flow.mode === 'versus' ? 'Игрок 2: выбери команду' : 'Выбери соперника');
          title.textContent = `${prefix} · ${league.name}`;
        }
      }
      const go = document.getElementById('teamGo');
      if (go) go.disabled = false;
      const screen = document.getElementById('sc-teams');
      if (screen) screen.classList.add('cb47-team-list');
      return;
    }

    // League overview: no team may be committed until a league has been opened.
    renderTeamsV47Base.apply(this, arguments);
    if (typeof renderTeamsAtmoBarV77 === 'function') renderTeamsAtmoBarV77();
    const grid = document.getElementById('teamGrid');
    if (!grid) return;
    const twoPlayer = flow.mode === 'quick' || flow.mode === 'versus' || flow.mode === 'pens';
    const prompt = flow.step === 0
      ? (flow.mode === 'versus' ? 'Игрок 1: выбери лигу' : 'Выбери лигу для своей команды')
      : (flow.mode === 'versus' ? 'Игрок 2: выбери лигу' : 'Выбери лигу соперника');
    const cards = LEAGUES_V47.map((league, index) => {
      const clubs = TEAMS.filter(team => team.league === league.id && !team.nation);
      const avg = clubs.length ? clubs.reduce((sum, team) => sum + teamPower(team), 0) / clubs.length : 0;
      const samples = clubs.slice(0, 3).map(team => escV47(team.name)).join(' · ');
      return `<button class="cb47LeagueCard" type="button" role="listitem" data-a="teamleague" data-v="${league.id}" style="--cb47-league:${league.color};--cb47-i:${index}" aria-label="Открыть лигу ${escV47(league.name)}">
        <span class="cb47LeagueMeta"><span class="cb47LeagueSymbol">${league.symbol}</span><span>${league.flag} ${league.country}</span></span>
        <strong>${league.name}</strong><span class="cb47LeagueSubtitle">${league.subtitle}</span>
        <span class="cb47LeagueClubs">${clubs.length} клубов <i>·</i> средняя сила ${avg.toFixed(1)}/5</span>
        <span class="cb47LeagueExamples">${samples || 'Команды Cowball'}</span>
        <span class="cb47LeagueOpen">СМОТРЕТЬ КЛУБЫ <b>↗</b></span>
      </button>`;
    }).join('');
    grid.innerHTML = `<div class="cb47LeagueWrap"><div class="cb47LeagueIntro"><span>СОРЕВНОВАНИЯ / КЛУБЫ</span><small>Сначала выбери лигу — затем клуб из её списка.</small></div><div class="cb47LeagueGrid" role="list">${cards}</div></div>`;

    const title = document.getElementById('teamsTitle');
    if (title) title.textContent = prompt;
    const info = document.getElementById('teamInfo');
    if (info) info.innerHTML = '<b>Выбор по лигам</b><br>Открой лигу, чтобы увидеть её клубы и выбрать команду.';
    const preview = document.getElementById('matchupPreview');
    if (preview) preview.classList.add('hide');
    const go = document.getElementById('teamGo');
    if (go) {
      go.textContent = 'Сначала выбери лигу';
      go.disabled = true;
      go.classList.add('dis');
    }
    const screen = document.getElementById('sc-teams');
    if (screen) screen.classList.remove('cb47-team-list');
  };

  // Prevent stale team selections from bypassing the new league screen.
  const teamGoV47Base = teamGo;
  teamGo = function () {
    if (teamFlow && !teamFlow.comp && teamCategory === 'club' && !teamFlow.leaguePick) return;
    return teamGoV47Base.apply(this, arguments);
  };

  // New league navigation actions are added to the existing delegated action router.
  ACT.teamleague = function (data) {
    if (!teamFlow || teamFlow.comp) return;
    const league = leagueInfoV47(String(data && data.v || ''));
    if (!league) return;
    teamFlow.leaguePick = league.id;
    teamFlow.balancedOpp = null;
    const pool = TEAMS.filter(team => team.league === league.id && !team.nation && (teamFlow.step === 0 || team.id !== teamFlow.my));
    const saved = teamFlow.step === 0 ? pool.find(team => team.id === settings.myTeam) : null;
    teamFlow.cur = (saved || pool[0] || {}).id || null;
    renderTeams();
  };
  ACT.teamleagueback = function () {
    if (!teamFlow || teamFlow.comp) return;
    teamFlow.leaguePick = null;
    teamFlow.cur = null;
    teamFlow.balancedOpp = null;
    renderTeams();
  };

  const teamCatV47Base = ACT.teamcat;
  ACT.teamcat = function (data) {
    if (teamFlow && !teamFlow.comp && data && data.v === 'club') {
      teamCategory = 'club';
      teamFlow.leaguePick = null;
      teamFlow.cur = null;
      teamFlow.balancedOpp = null;
      renderTeams();
      return;
    }
    if (teamFlow) teamFlow.leaguePick = null;
    return teamCatV47Base.apply(this, arguments);
  };

  const teamBackV47Base = ACT.teamback;
  ACT.teamback = function () {
    if (teamFlow && !teamFlow.comp && teamCategory === 'club' && teamFlow.leaguePick) {
      teamFlow.leaguePick = null;
      teamFlow.cur = null;
      teamFlow.balancedOpp = null;
      renderTeams();
      return;
    }
    return teamBackV47Base.apply(this, arguments);
  };

  // Single crisp active-player marker ring only (duplicate second halo removed).

  // Career summary moved to src/modules/career.ts

  // The current card flip stays fully interactive; these styles only enrich its presentation.
  document.documentElement.classList.add('cb47-ui-ready');
})();
// ===== end v47 UI =====

init().then(() => {
  window.__cowballBooted = true;
  applyShadowPolicyV24();
  if (window.__cowballRecoveredV31) setTimeout(utxShowRecoveryNoticeV31, 450);
});
}
window.addEventListener('error', function (e) {
  if (window.__cbLog) window.__cbLog(e.error || e.message);
  // After a successful start a stray error must not replace a running game with the "startup error" screen.
  if (window.__cowballBooted) return;
  var sp = document.getElementById('splash');
  if (!sp || !sp.parentNode) return;
  sp.style.display = 'flex';
  sp.innerHTML = 'Ошибка запуска Cowball.<br><small style="font-size:14px;font-weight:600;max-width:90vw;text-align:center;line-height:1.5">' + String(e.message || 'Неизвестная ошибка').replace(/[&<>"']/g, function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}) + '<br>Закройте игру и откройте HTML ещё раз.</small>';
});
window.addEventListener('unhandledrejection', function (e) { if (window.__cbLog) window.__cbLog(e.reason); });
window.__loadThree(function (ok) {
  var sp = document.getElementById('splash');
  if (!ok) {
    if (sp) sp.innerHTML = 'Не удалось загрузить 3D-движок Three.js.<br><small style="font-size:15px;font-weight:600;max-width:90vw;text-align:center;line-height:1.5">Нужен интернет для первого запуска или файл three.min.js рядом с index.html. Проверьте соединение и откройте файл снова.</small>';
    return;
  }
  try { boot(); }
  catch (err) {
    console.error('Cowball boot error:', err);
    if (sp) { sp.style.display = 'flex'; sp.innerHTML = 'Ошибка запуска Cowball.<br><small style="font-size:14px;font-weight:600;max-width:90vw;text-align:center;line-height:1.5">' + String(err && err.message || err).replace(/[&<>"']/g, function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}) + '</small>'; }
  }
});

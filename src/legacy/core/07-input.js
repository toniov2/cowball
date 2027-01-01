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
  const edRoot = controlsEditorV46.root;
  const setVal = (sel, txt, isInput) => { const el = edRoot.querySelector(sel); if (el) { if (isInput) el.value = txt; else el.textContent = txt; } };
  setVal('#ceBtnNameV80', TOUCH_CONTROL_LABELS_V80[selId] || 'Кнопка', false);
  setVal('#ceSelfSizeV80', String(selfPct), true);
  setVal('#ceSelfSizeValV80', selfPct + '%', false);
  setVal('#ceAllSizeV80', String(allPct), true);
  setVal('#ceAllSizeValV80', allPct + '%', false);
}
function openTouchControlEditorV46() {
  if (controlsEditorV46) return;
  if (!settings.controlsLayoutV46) settings.controlsLayoutV46 = {};
  const root = document.createElement('div');
  root.id = 'controlsEditorV46';
  root.innerHTML = '<div class="controlsEditorBarV46"><div><b>Настройка экранных кнопок</b><small>Выбери кнопку для размера или перетащи в удобное место.</small></div><div class="controlsEditorSizesV80"><span id="ceBtnNameV80">Удар</span><label>Кнопка <input type="range" id="ceSelfSizeV80" min="65" max="145" value="100"><b id="ceSelfSizeValV80">100%</b></label><label>Все <input type="range" id="ceAllSizeV80" min="65" max="145" value="100"><b id="ceAllSizeValV80">100%</b></label><button class="mi" data-a="controlsLayoutSwapV80" title="Поменять Удар и Пас">⇄ Удар/Пас</button><button class="mi" data-a="controlsLayoutMirrorV80" title="Отзеркалить раскладку">⇆ Зеркало</button></div><button class="mi" data-a="controlsLayoutResetV46">Сбросить</button><button class="mi pri" data-a="controlsLayoutCloseV46">Готово</button></div>';
  document.body.appendChild(root);
  controlsEditorV46 = { root, handlers: [] };
  document.documentElement.classList.add('controls-editor-open');
  const group = $('tbtns');
  if (group) { group.classList.remove('hide'); group.classList.add('layout-edit'); }
  TOUCH_CONTROL_IDS_V46.forEach(id => { const el = $(id); if (el) el.style.display = ''; });
  applyTouchControlPositionsV46();
  syncControlsEditorV80();
  const selfSlider = root.querySelector('#ceSelfSizeV80');
  const allSlider = root.querySelector('#ceAllSizeV80');
  if (selfSlider) {
    selfSlider.addEventListener('input', () => {
      const id = TOUCH_CONTROL_IDS_V46.includes(controlsSelectedV80) ? controlsSelectedV80 : 'bKick';
      settings.btnSizesV80[id] = clamp(Number(selfSlider.value) || 100, 65, 145);
      applyControlsLayout();
      syncControlsEditorV80();
      save();
    });
  }
  if (allSlider) {
    allSlider.addEventListener('input', () => {
      settings.btn = clamp(Number(allSlider.value) || 100, 65, 145);
      applyControlsLayout();
      syncControlsEditorV80();
      save();
    });
  }
  const onDown = (el, e) => {
    if (!controlsEditorV46 || e.button > 0) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    controlsSelectedV80 = el.id;
    syncControlsEditorV80();
    const r = el.getBoundingClientRect();
    controlsDragV46 = { id: el.id, pointerId: e.pointerId, dx: e.clientX - (r.left + r.width / 2), dy: e.clientY - (r.top + r.height / 2) };
    try { el.setPointerCapture(e.pointerId); } catch (_) { window.__cbLog && window.__cbLog(_); }
  };
  const onMove = e => {
    if (!controlsDragV46 || e.pointerId !== controlsDragV46.pointerId) return;
    e.preventDefault();
    const id = controlsDragV46.id;
    settings.controlsLayoutV46[id] = {
      x: clamp((e.clientX - controlsDragV46.dx) / Math.max(1, innerWidth) * 100, 5, 95),
      y: clamp((e.clientY - controlsDragV46.dy) / Math.max(1, innerHeight) * 100, 12, 88)
    };
    applyTouchControlPositionsV46();
  };
  const onUp = e => {
    if (!controlsDragV46 || e.pointerId !== controlsDragV46.pointerId) return;
    controlsDragV46 = null; save();
  };
  TOUCH_CONTROL_IDS_V46.forEach(id => {
    const el = $(id); if (!el) return;
    const fn = e => onDown(el, e);
    el.addEventListener('pointerdown', fn, true);
    controlsEditorV46.handlers.push(() => el.removeEventListener('pointerdown', fn, true));
  });
  window.addEventListener('pointermove', onMove, true); window.addEventListener('pointerup', onUp, true); window.addEventListener('pointercancel', onUp, true);
  controlsEditorV46.handlers.push(() => window.removeEventListener('pointermove', onMove, true), () => window.removeEventListener('pointerup', onUp, true), () => window.removeEventListener('pointercancel', onUp, true));
}
function closeTouchControlEditorV46() {
  if (!controlsEditorV46) return;
  controlsEditorV46.handlers.forEach(fn => fn()); controlsEditorV46.root.remove();
  controlsEditorV46 = null; controlsDragV46 = null;
  document.documentElement.classList.remove('controls-editor-open');
  TOUCH_CONTROL_IDS_V46.forEach(id => { const el = $(id); if (el) el.classList.remove('is-selected'); });
  const group = $('tbtns');
  if (group) { group.classList.remove('layout-edit'); group.classList.add('hide'); }
  applyTouchControlPositionsV46();
  if (typeof v21SetControlVisibility === 'function') v21SetControlVisibility();
}
function resetInputs() {
  joy.id = null; joy.dx = joy.dy = 0; if (jbase) jbase.style.display = 'none';
  for (const k in touch) touch[k] = false;
  for (const k in keys) keys[k] = false;
  for (const k in latch) latch[k] = false;
  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    p.passBuffer = 0; p.pPrev = false; p.passCharge = 0; p.passCharging = false; p.passLatchedCharge = 0;
    p.passDrivenIntent = false; p.crossBuffer = 0; p.crossPrev = false; p.kPrev = false; p.charge = 0; p.swPrev = false;
    p.timedShotState = 0; p.powerShotMode = false;
  }
  if (typeof updateShotMeterV63 === 'function') updateShotMeterV63(0, false);
  ['bKick', 'bPass', 'bSprint', 'bSwitch', 'bCross', 'bGkRush'].forEach(id => { const el = $(id); if (el) el.classList.remove('on', 'ready'); });
}
function applyControlsLayout() {
  const tb = $('tbtns'); if (tb) tb.classList.toggle('left', settings.hand === 'left');
  document.documentElement.style.setProperty('--bs', settings.btn / 100);
  document.documentElement.style.setProperty('--bs-eff', effBtnScaleV57().toFixed(3));
  document.documentElement.style.setProperty('--op', settings.opac / 100);
  applyTouchControlPositionsV46();
}
function bindBtn(id, name) {
  const el = $(id);
  if (!el) return;
  el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (_) { window.__cbLog && window.__cbLog(_); } Audio_.init(); touch[name] = true; if (name !== 'sprint') touch[name + 'L'] = true; el.classList.add('on'); });
  const up = () => { touch[name] = false; el.classList.remove('on'); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
}
function bindInput() {
  bindBtn('bKick', 'kick'); bindBtn('bPass', 'pass'); bindBtn('bSprint', 'sprint'); bindBtn('bSwitch', 'sw'); bindBtn('bCross', 'cross'); bindBtn('bGkRush', 'gkRush');
  const joyMove = (cx, cy) => {
    let dx = cx - joy.ox, dy = cy - joy.oy; const m = Math.hypot(dx, dy), R = 56;
    if (m > R) {
      if (settings.joyMode !== 'fixed') {
        joy.ox += dx / m * (m - R); joy.oy += dy / m * (m - R);
        if (jbase) { jbase.style.left = joy.ox + 'px'; jbase.style.top = joy.oy + 'px'; }
      }
      dx = dx / m * R; dy = dy / m * R;
    }
    joy.dx = clamp(dx / R * (settings.sensitivity / 100), -1, 1);
    joy.dy = clamp(dy / R * (settings.sensitivity / 100), -1, 1);
    if (jknob) jknob.style.transform = `translate(${dx}px,${dy}px)`;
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
      if (jbase) { jbase.style.display = 'block'; jbase.style.left = joy.ox + 'px'; jbase.style.top = joy.oy + 'px'; }
      if (settings.joyMode === 'fixed') joyMove(e.clientX, e.clientY); else if (jknob) jknob.style.transform = 'translate(0,0)';
    }
  }, { passive: false });
  window.addEventListener('pointermove', e => {
    if (e.pointerId !== joy.id) return;
    joyMove(e.clientX, e.clientY);
  });
  const rel = e => { if (e.pointerId === joy.id) { joy.id = null; joy.dx = joy.dy = 0; if (jbase) jbase.style.display = 'none'; } };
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
    if (!e.repeat && e.code === 'KeyB') {
      const order = ['day', 'dusk', 'night'];
      const cur = (typeof curEnv !== 'undefined' && curEnv.tod) || settings.tod || 'day';
      const nxt = order[(order.indexOf(cur) + 1) % order.length];
      settings.tod = nxt;
      if (typeof applyEnv === 'function') applyEnv(nxt, (typeof curEnv !== 'undefined' && curEnv.weather) || 'clear');
    }
    if (!e.repeat && e.code === 'KeyN') {
      const stOrder = ['classic', 'coastal', 'arena', 'neon', 'royal', 'winter', 'desert'];
      const curSt = settings.stadium || 'classic';
      const nxtSt = stOrder[(stOrder.indexOf(curSt) + 1) % stOrder.length];
      settings.stadium = nxtSt;
      if (typeof buildStands === 'function') buildStands();
      if (typeof applyEnv === 'function') applyEnv((typeof curEnv !== 'undefined' && curEnv.tod) || 'day', (typeof curEnv !== 'undefined' && curEnv.weather) || 'clear');
    }
    if (!e.repeat && e.code === 'KeyK' && state === 'play' && typeof beginReady === 'function') {
      beginReady(false);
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
function kickDir(c, ix, iy, out, fullManual) {
  const dst = out || _normTmp0V74;
  const goalX = c.team === 0 ? FX + FW : FX;
  const gm = Math.hypot(goalX - ball.x, H / 2 - ball.y) || 1;
  const gx = (goalX - ball.x) / gm, gy = (H / 2 - ball.y) / gm;
  const m = Math.hypot(ix, iy);
  if (m <= 0.25) {
    // Without directional input, shoot along cow facing angle instead of auto-snapping to goal.
    const fx = Math.cos(c.ang || 0), fy = -Math.sin(c.ang || 0);
    const fm = Math.hypot(fx, fy) || 1;
    dst[0] = fx / fm; dst[1] = fy / fm;
    return dst;
  }
  const bm = Math.hypot(ball.x - c.x, ball.y - c.y) || 1;
  let dx = ix / m * 0.92 + ((ball.x - c.x) / bm) * 0.08;
  let dy = iy / m * 0.92 + ((ball.y - c.y) / bm) * 0.08;
  let dm = Math.hypot(dx, dy) || 1;
  dx /= dm; dy /= dm;
  // FC-style Semi/Manual aiming: drastically lower goal magnetism; full manual on finesse or power shots.
  if (!fullManual && settings.assist && dx * gx + dy * gy > 0.25) {
    dx = dx * 0.90 + gx * 0.10;
    dy = dy * 0.90 + gy * 0.10;
    dm = Math.hypot(dx, dy) || 1;
    dx /= dm; dy /= dm;
  }
  dst[0] = dx; dst[1] = dy;
  return dst;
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
  if (p.cow !== c) return { ix: 0, iy: 0, speed: 0 };
  const mag = Math.hypot(inp.x, inp.y);
  // Fake Shot: pressing Pass (E) while charging a shot cancels the kick, executes a sharp feint cut, and freezes nearby defenders.
  if (inp.kick && p.charge > 0.08 && inp.pass && !p.pPrev && !p.lobHold && dBall(c) < CR + effBR() + 28 && !ball.holder) {
    p.lobHold = true; p.charge = 0; p.passBuffer = 0; p.passCharging = false; p.passCharge = 0; p.throughIntent = false; p.lobThroughIntent = false; p.giveGoIntent = false;
    const fx = mag > 0.2 ? inp.x / mag : Math.cos(c.ang), fy = mag > 0.2 ? inp.y / mag : -Math.sin(c.ang);
    const cutX = mag > 0.2 ? fx : -fy, cutY = mag > 0.2 ? fy : fx;
    c.skillBurstT = 16; c.pivotT = 14; c.vx += cutX * 2.15; c.vy += cutY * 2.15;
    ball.carrier = c; ball.x = c.x + cutX * (CR + BR + 2); ball.y = c.y + cutY * (CR + BR + 2); ball.vx = c.vx; ball.vy = c.vy;
    for (let oi = 0; oi < cows.length; oi++) {
      const o = cows[oi];
      if (o && o.team !== c.team && o.role !== 'gk' && Math.hypot(o.x - c.x, o.y - c.y) < 82) {
        o.freeze = Math.max(o.freeze || 0, 20);
      }
    }
    SFX.cross(sPan(c.x));
  }
  // FC-style weighted pass charging: hold E / F to charge pass power & lead distance; fire on release (or quick buffer when ball arrives).
  const onBallPass = canPassFrom(c) && !(inp.kick && p.charge > 0.08);
  if (inp.pass && !p.pPrev && !(inp.kick && p.charge > 0.08)) {
    p.passCharging = true;
    p.passCharge = 0.16;
    p.throughIntent = !!inp.through;
    p.lobThroughIntent = !!inp.lobThrough;
    p.giveGoIntent = !!inp.giveGo;
    p.passDrivenIntent = !!(inp.shield && !inp.through);
    if (!onBallPass) {
      // Off-ball quick tap buffers a tackle/lunge poke immediately.
      p.passBuffer = 18;
      p.passCharging = false;
    }
  } else if (p.passCharging && inp.pass) {
    p.passCharge = Math.min(1, (p.passCharge || 0.16) + dt / 36);
    if (inp.through) p.throughIntent = true;
    if (inp.lobThrough) p.lobThroughIntent = true;
    if (inp.shield && !inp.through) p.passDrivenIntent = true;
  } else if (p.passCharging && !inp.pass) {
    p.passCharging = false;
    p.passLatchedCharge = clamp(p.passCharge || 0.18, 0.16, 1);
    p.passCharge = 0;
    p.passBuffer = 22;
  } else {
    p.passBuffer = Math.max(0, (p.passBuffer || 0) - dt);
  }
  if (inp.cross && !p.crossPrev && settings.crossEnabled) p.crossBuffer = 20;
  else p.crossBuffer = Math.max(0, (p.crossBuffer || 0) - dt);
  // Double-tap Sprint OR directional knock-on ball roll (Q/Shift burst while dribbling)
  if (inp.sprint && !p.sPrev) {
    const now = performance.now();
    if (now - (p.lastSprintTap || 0) < 300 && (c.skillCd || 0) <= 0 && p.stamina > 0.16) {
      const kx = mag > 0.2 ? inp.x / mag : Math.cos(c.ang), ky = mag > 0.2 ? inp.y / mag : -Math.sin(c.ang);
      c.skillBurstT = 18; c.skillCd = 110; p.stamina = Math.max(0, p.stamina - 0.12);
      if (ball.carrier === c) {
        ball.carrier = null;
        ball.vx = c.vx * 0.9 + kx * 5.2; ball.vy = c.vy * 0.9 + ky * 5.2;
      }
      c.vx += kx * 1.45; c.vy += ky * 1.45;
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
  const spr = !ragDown && !shielding && !agileDrib && (inp.sprint || c.skillBurstT > 0) && p.stamina > 0.04 && mag > 0.2;
  const cTr = _traitOfV72(c);
  const magMul = settings.mutMagnet ? 1.55 : 1;
  const closeToBall = dBall(c) < (CR + BR + (spr ? 19 : 22)) * magMul;
  const stayStationaryCradle = ball.carrier === c && mag <= 0.16 && dBall(c) <= (CR + BR + 24) * magMul && Math.hypot(c.vx, c.vy) < 2.2;
  if (!ragDown && !inp.kick && c.cd <= 0 && (mag > 0.16 || shielding) && !ball.holder && !((ball.h || 0) > 0.9) && closeToBall) {
    if (ball.carrier !== c) {
      if (lastTouch && lastTouch.team === c.team && lastTouch !== c) SFX.receive(sPan(ball.x));
      if (shielding || agileDrib) {
        // Cushioning with X/Z absorbs driven passes cleanly into tight control.
        ball.vx = c.vx * 0.85 + ball.vx * 0.15; ball.vy = c.vy * 0.85 + ball.vy * 0.15;
      } else if (cTr && cTr.cleanFirstTouch && !spr) {
        ball.vx = c.vx * 0.90 + inp.x * 0.6; ball.vy = c.vy * 0.90 + inp.y * 0.6;
      } else {
        const physFT = window.CowballPhysicsV47;
        if (physFT && typeof physFT.computeFirstTouch === 'function') {
          const ft = physFT.computeFirstTouch(ball.vx, ball.vy, c.vx, c.vy, inp.x, inp.y, spr, c.utCard ? c.utCard.pas : 70, _firstTouchV70);
          const knockScale = spr ? 1.18 : 1.0;
          ball.vx = ft.vx * knockScale; ball.vy = ft.vy * knockScale;
        } else { ball.vx = c.vx; ball.vy = c.vy; }
      }
    }
    ball.carrier = c; lastTouch = c;
  } else if (ball.carrier === c && (ragDown || inp.kick || (!stayStationaryCradle && !shielding && mag <= 0.16) || dBall(c) > (CR + BR + 48) * magMul)) {
    ball.carrier = null;
  }
  // FC-style momentum drag: sharp directional cuts at full sprint briefly brake speed.
  const curSpd = Math.hypot(c.vx || 0, c.vy || 0);
  let turnBrake = 1.0;
  if (mag > 0.25 && curSpd > 1.75 && !agileDrib) {
    const dotMove = (c.vx * inp.x + c.vy * inp.y) / (curSpd * mag);
    if (dotMove < 0.35) turnBrake = clamp(0.72 + Math.max(-0.2, dotMove) * 0.3, 0.62, 0.88);
  }
  const drainMul = cTr ? cTr.staminaDrainMul : 1;
  if (spr) p.stamina = Math.max(0, p.stamina - (dt / 60 / 2.0) * drainMul); else p.stamina = Math.min(1, p.stamina + dt / 60 / (mag < 0.2 ? 2.6 : 4.6));
  const powerWindSlow = (inp.kick && p.charge > 0.18 && (inp.sprint || inp.shield)) ? 0.68 : (inp.kick && p.charge > 0.12 ? 0.84 : 1.0);
  let speed = 2.3 * (0.92 + 0.045 * c.tdef.spd) * (spr ? 1.38 : 1) * (shielding ? 0.76 : jockeying ? 0.88 : agileDrib ? 0.91 : 1) * (c.speedBoost > 0 ? 1.35 : 1) * (c.skillBurstT > 0 ? 1.24 : 1) * (ragDown ? 0.18 : 1) * turnBrake * powerWindSlow;
  if (cTr && cTr.staminaDrainMul < 1 && spr) speed *= 1.04;
  if (inp.kick) {
    if (!p.kPrev) p.powerShotMode = !!(inp.sprint || (inp.shield && inp.finesse));
    const chargeRate = p.powerShotMode ? 54 : 44;
    p.charge = Math.min(1, p.charge + dt / chargeRate);
  }
  if (p.kPrev && !inp.kick && p.lobHold) { p.lobHold = false; p.charge = 0; p.powerShotMode = false; }
  else if (p.kPrev && !inp.kick) {
    const near = dBall(c) < CR + effBR() + 18 && !ball.holder;
    if (near) {
      const isPowerShot = !!p.powerShotMode && p.charge >= 0.42;
      const isFinesse = !isPowerShot && !!inp.finesse;
      let [dx, dy] = kickDir(c, inp.x, inp.y, undefined, isFinesse || isPowerShot);
      const stam = c.matchStamina == null ? 1 : c.matchStamina;
      if (stam < 0.45) { const jitter = (_simNext() - 0.5) * (0.45 - stam) * 0.34; const cs = Math.cos(jitter), sn = Math.sin(jitter); [dx, dy] = [dx * cs - dy * sn, dx * sn + dy * cs]; }
      const oppGk = cows.find(o => o.team !== c.team && o.role === 'gk');
      const goalX = c.team === 0 ? FX + FW : FX;
      const dKeeper = oppGk ? Math.hypot(oppGk.x - ball.x, oppGk.y - ball.y) : 999;
      const gkRushed = oppGk && Math.abs(oppGk.x - goalX) > 48 && dKeeper < 140;
      const isChip = (inp.pass || (gkRushed && p.charge > 0.14 && p.charge < 0.68)) && Math.abs(goalX - ball.x) < 260;
      const isLowDriven = !isChip && !isFinesse && !isPowerShot && p.charge < 0.24;
      const isKnuckle = !isChip && !isFinesse && (isPowerShot || (p.charge >= 0.86 && Math.abs(inp.y || 0) < 0.25));
      const physK = window.CowballPhysicsV47;
      const timing = physK && typeof physK.timedShotBonus === 'function' ? physK.timedShotBonus(p.charge) : null;
      const timingPow = timing ? timing.powerMul : 1;
      const timingCurl = timing ? timing.curlMul : 1;
      const longShot = Math.abs(goalX - ball.x) > 210;
      const spreadMul = (cTr && longShot) ? cTr.longShotSpreadMul : 1;
      // FC-style overcharge & power-shot error makes holding too long risky.
      const extraSpread = isPowerShot ? 0.045 : (p.charge > 0.90 ? (p.charge - 0.90) * 0.65 : 0.015);
      if ((timing && timing.spread > 0) || extraSpread > 0) {
        const jit = (_simNext() - 0.5) * ((timing ? timing.spread : 0) + extraSpread) * spreadMul;
        const csJ = Math.cos(jit), snJ = Math.sin(jit);
        [dx, dy] = [dx * csJ - dy * snJ, dx * snJ + dy * csJ];
      }
      let power = lerp(isChip ? 7.6 : 8.4, isChip ? 14.8 : (isPowerShot ? 24.0 : 21.2), Math.max(0.08, p.charge)) * (0.93 + 0.045 * c.tdef.pow) * timingPow * (isPowerShot ? 1.12 : isLowDriven ? 1.09 : isKnuckle ? 1.07 : isFinesse ? 0.96 : 1);
      if (cTr && longShot) power *= cTr.longShotMul;
      if (cTr && (ball.h || 0) > 0.25) power *= cTr.volleyPowerMul;
      const lift = isChip && physK && typeof physK.chipLift === 'function'
        ? physK.chipLift(dKeeper)
        : (isLowDriven ? 0.016 : isPowerShot ? 0.055 : (physK && typeof physK.shotLift === 'function' ? physK.shotLift(p.charge) : 0));
      const baseCurl = clamp(-(inp.y || 0) * 0.042 + ((ball.y - H / 2) / Math.max(1, FH / 2)) * 0.016, -0.055, 0.055) * (c.team === 0 ? 1 : -1) * timingCurl;
      const sideCurl = isKnuckle ? 0 : (isFinesse ? clamp(baseCurl * 1.55 + (Math.sign(H / 2 - ball.y) || 1) * (c.team === 0 ? 0.024 : -0.024), -0.058, 0.058) : baseCurl);
      const shotTopspin = isChip ? -0.020 : isPowerShot ? 0.010 : isKnuckle ? 0.006 : isFinesse ? 0.032 : isLowDriven ? 0.014 : 0.022;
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
        say('perfectShot', true);
      }
    } else if (!ball.holder && c.cd <= 0 && !ragDown) {
      // Off-ball slide tackle when releasing kick key while defending.
      const hasDir = mag > 0.2;
      const [ldx, ldy] = hasDir ? [inp.x / mag, inp.y / mag] : norm(ball.x - c.x, ball.y - c.y);
      c.cd = 30; c.tackleAnim = 1.0; c.slideT = 22; c.skid = 0.95; c.kickAnim = 0.7; c.kickKind = 'touch'; c.kickLeg = legSide(c);
      c.vx += ldx * 3.0; c.vy += ldy * 3.0;
      SFX.tackle(sPan(c.x), 0.72);
      const hold = ball.carrier;
      const stealMul = cTr ? cTr.stealRadiusMul : 1;
      if (hold && hold.team !== c.team && Math.hypot(hold.x - c.x, hold.y - c.y) < (CR * 2 + effBR() + 26) * stealMul) {
        if (dBall(c) < (CR * 2 + effBR() + 24) * stealMul) tackleSteal(c, hold);
        else if (settings.rulesEnabled) { hold.ragT = 24; hold.ragMax = 24; cbFoul(c, hold, 7.0); }
      } else if (!hold && dBall(c) < (CR + effBR() + 26) * stealMul && (ball.h || 0) < 1.1) {
        ball.vx = ldx * 5.2 + c.vx * 0.65; ball.vy = ldy * 5.2 + c.vy * 0.65; lastTouch = c;
      } else if (settings.rulesEnabled) {
        const opp = cows.find(o => o.team !== c.team && o.role !== 'gk' && !o.dismissed && Math.hypot(o.x - c.x, o.y - c.y) < CR * 2 + 12);
        if (opp) { opp.ragT = 22; opp.ragMax = 22; cbFoul(c, opp, 6.8); }
      }
    } else { c.cd = 8; c.kickAnim = 0.6; c.kickKind = 'touch'; c.kickLeg = legSide(c); }
    p.charge = 0; p.powerShotMode = false;
  }
  if (p.crossBuffer > 0 && settings.crossEnabled && canPassFrom(c)) {
    doPass(c, inp.x, inp.y, false, true, false, false, 0.7, false);
    p.crossBuffer = 0; p.passBuffer = 0; p.throughIntent = false; p.lobThroughIntent = false; p.giveGoIntent = false; p.passDrivenIntent = false;
  } else if (p.passBuffer > 0 && canPassFrom(c)) {
    const lob = inp.kick && p.charge > 0.04;
    const pCh = clamp(p.passLatchedCharge || 0.45, 0.16, 1);
    const recv = doPass(c, inp.x, inp.y, lob, false, !!p.throughIntent, !!p.lobThroughIntent, pCh, !!p.passDrivenIntent);
    if (p.giveGoIntent) { c.giveGoT = 140; c.giveGoPartner = recv || null; }
    if (lob) { p.lobHold = true; p.charge = 0; }
    p.passBuffer = 0; p.passLatchedCharge = 0; p.throughIntent = false; p.lobThroughIntent = false; p.giveGoIntent = false; p.passDrivenIntent = false;
  } else if ((p.passBuffer > 0 || p.crossBuffer > 0) && !canPassFrom(c) && !ball.holder && c.cd <= 0 && !ragDown) {
    // Off-ball standing tackle / quick lunge poke on Pass (E) or Cross (R).
    const isSlide = p.crossBuffer > 0;
    p.passBuffer = 0; p.crossBuffer = 0; p.throughIntent = false; p.lobThroughIntent = false; p.giveGoIntent = false; p.passDrivenIntent = false;
    const hasDir = mag > 0.2;
    const [ldx, ldy] = hasDir ? [inp.x / mag, inp.y / mag] : norm(ball.x - c.x, ball.y - c.y);
    c.cd = isSlide ? 28 : 20; c.tackleAnim = isSlide ? 1.0 : 0.85; c.kickAnim = 0.55; c.kickKind = 'touch'; c.kickLeg = legSide(c);
    if (isSlide) { c.slideT = 20; c.skid = 0.9; }
    const burst = isSlide ? 2.75 : 1.85;
    c.vx += ldx * burst; c.vy += ldy * burst;
    SFX.tackle(sPan(c.x), isSlide ? 0.68 : 0.48);
    const hold = ball.carrier;
    const stealMul = cTr ? cTr.stealRadiusMul : 1;
    if (hold && hold.team !== c.team && dBall(c) < (CR * 2 + effBR() + (isSlide ? 24 : 18)) * stealMul) {
      const fromBehind = (ldx * Math.cos(hold.ang) + ldy * (-Math.sin(hold.ang))) > 0.45 && dBall(c) > CR + effBR() + 10;
      if (fromBehind && settings.rulesEnabled && _simNext() < (isSlide ? 0.58 : 0.30)) cbFoul(c, hold, isSlide ? 6.6 : 5.0);
      else tackleSteal(c, hold);
    } else if (!hold && dBall(c) < (CR + effBR() + 24) * stealMul && (ball.h || 0) < 1.1) {
      ball.vx = ldx * 4.4 + c.vx * 0.6; ball.vy = ldy * 4.4 + c.vy * 0.6; lastTouch = c;
    }
  }
  p.kPrev = inp.kick; p.pPrev = inp.pass; p.crossPrev = inp.cross;
  return { ix: inp.x, iy: inp.y, speed };
}


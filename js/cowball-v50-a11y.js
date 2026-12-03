/* Cowball v50: accessibility layer. Loaded last; touches only attributes, never game logic.
   - icon-only buttons get an aria-label (from title / data-a / a readable fallback)
   - clickable non-button elements with data-a get role="button", tabindex and Enter/Space activation
   - live regions for the goal banner, splash and save warnings; visible keyboard focus ring */
(function () {
  'use strict';
  var LABELS = {
    back: 'Назад', close: 'Закрыть', pause: 'Пауза', resume: 'Продолжить', settings: 'Настройки',
    menu: 'Меню', kick: 'Удар', pass: 'Пас', sprint: 'Спринт', sw: 'Переключить игрока', cross: 'Навес',
    finesse: 'Точный / ловкий удар', shield: 'Укрывание / отбор корпусом', through: 'Разрезающий пас',
    gkRush: 'Выход вратаря', cycleTactic: 'Сменить тактику', liveTrap: 'Офсайдная ловушка',
    livePress: 'Командный прессинг', cycleCam: 'Сменить камеру', pauseWeather: 'Пауза смены погоды'
  };
  var IDS = {
    bKick: 'Удар', bPass: 'Пас', bSprint: 'Спринт', bSwitch: 'Переключить игрока', bCross: 'Навес',
    bFinesse: 'Точный / ловкий удар', bShield: 'Укрывание мяча', bThrough: 'Разрезающий пас', bGkRush: 'Выход вратаря',
    pauseBtn: 'Пауза', pauseWeatherBtn: 'Пауза погоды'
  };
  var hasText = function (el) { return /[\p{L}\p{N}]{2,}/u.test((el.textContent || '').trim()); };
  function label(el) {
    if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')) return;
    if (el.tagName === 'BUTTON' && hasText(el)) return;
    var t = el.getAttribute('title') || IDS[el.id] || LABELS[el.getAttribute('data-a')] || '';
    if (!t && el.tagName === 'BUTTON') t = (el.textContent || '').trim() ? 'Кнопка ' + (el.textContent || '').trim() : 'Кнопка';
    if (t) el.setAttribute('aria-label', t);
  }
  var IGNORE_LIVE = { tm: 1, s0: 1, s1: 1, fps: 1, replayTimeV57: 1 };
  function scan(root) {
    if (!root || (root.nodeType !== 1 && root.nodeType !== 9)) return;
    if (root.nodeType === 1 && root.matches && root.matches('button, [data-a]')) {
      if (root.tagName !== 'BUTTON' && root.tagName !== 'A' && root.tagName !== 'INPUT' && root.tagName !== 'SELECT') {
        if (!root.hasAttribute('role')) root.setAttribute('role', 'button');
        if (!root.hasAttribute('tabindex')) root.setAttribute('tabindex', '0');
      }
      label(root);
    }
    if (!root.querySelectorAll) return;
    var list = root.querySelectorAll('button, [data-a]');
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.tagName !== 'BUTTON' && el.tagName !== 'A' && el.tagName !== 'INPUT' && el.tagName !== 'SELECT') {
        if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
      }
      label(el);
    }
  }
  document.addEventListener('keydown', function (e) {
    var el = e.target;
    if (!el || el.getAttribute('role') !== 'button' || el.tagName === 'BUTTON' || el.hasAttribute('contenteditable')) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
  });
  var live = function (id, mode) { var n = document.getElementById(id); if (n && !n.hasAttribute('aria-live')) n.setAttribute('aria-live', mode || 'polite'); };
  function setup() {
    live('splash'); live('goalBanner'); live('cbSaveWarn', 'assertive');
    var st = document.createElement('style');
    st.textContent = '[role=button]:focus-visible,button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--acc,#22c55e);outline-offset:2px}';
    document.head.appendChild(st);
    scan(document);
    var queued = [], scheduled = false;
    function flush() {
      scheduled = false;
      var batch = queued.splice(0, queued.length);
      for (var i = 0; i < batch.length; i++) scan(batch[i]);
      live('goalBanner');
    }
    new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        var r = records[i], tgt = r.target;
        if (tgt && tgt.id && IGNORE_LIVE[tgt.id]) continue;
        var added = r.addedNodes;
        for (var j = 0; j < added.length; j++) {
          var n = added[j];
          if (n && n.nodeType === 1 && queued.indexOf(n) < 0) queued.push(n);
        }
      }
      if (!queued.length || scheduled) return;
      scheduled = true;
      (window.requestAnimationFrame || setTimeout)(flush);
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) setup(); else document.addEventListener('DOMContentLoaded', setup);
})();

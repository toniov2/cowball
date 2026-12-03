(() => {
 /* Lightweight compositor-only pointerdown ripple (zero pointermove layout reads) */
 if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 const SEL = '.mi,.tc,.cc,.tabs button,.sg button,.sgg button,.stg button,.utTabs button,.kotabs button,#setTabs button,#hubTabs button,.team-cats button,.cb47LeagueCard';
 document.addEventListener('pointerdown', e => {
  const animMode = document.documentElement.getAttribute('data-anim');
  if (animMode === 'off' || animMode === 'reduced') return;
  const el = e.target.closest && e.target.closest(SEL);
  if (!el || el.disabled) return;
  const r = el.getBoundingClientRect();
  const d = Math.max(r.width, r.height) * 1.85;
  const s = document.createElement('span');
  s.className = 'rp';
  s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
  el.appendChild(s);
  setTimeout(() => s.remove(), 480);
 }, { passive: true });
})();

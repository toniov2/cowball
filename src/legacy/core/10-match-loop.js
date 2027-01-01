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
  const scModeKey = (typeof cbShowcase3DV87 !== 'undefined' && cbShowcase3DV87 && cbShowcase3DV87.mode) || '';
  const boardKey = `${state}:${scModeKey}:${settings.myTeam}:${score[0]}:${score[1]}:${ts}:${sideTeam[0].id}:${sideTeam[1].id}:${lastGoalInfoV71}:${curEnv ? curEnv.weather : ''}`;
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
  bannerEl().innerHTML = ''; chipTxt = ''; const chEl = _uiElV57('chips'); if (chEl) chEl.innerHTML = '';
  resetFrameClockV73();
  if (typeof showMatchLoadingScreenV86 === 'function') showMatchLoadingScreenV86(cfg);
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
let _tunnelObjV83 = null;
function ensureTunnelEntrance(){
  // Permanent architectural Players Tunnel lives inside stadiumDetailV28; keep any legacy duplicate hidden
  if (_tunnelObjV83) _tunnelObjV83.visible = false;
}
function beginReady(full) {
  if(full) ensureTunnelEntrance();
  introFull = !!full; introT = 0; introEv = {}; lastCount = 0; readyT = full ? INTRO.TOT : 150; assignLk();
  if (full && !(typeof cbShowcase3DV87 !== 'undefined' && cbShowcase3DV87 && cbShowcase3DV87.active)) {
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
    if (!outroCheer) { outroCheer = true; lastScorer = outroWinner; celeb = cows.find(c => c.team === outroWinner && c.role !== 'gk'); goalT = 0; goalFx = 0; SFX.cheer(0.9, 4); SFX.horn(); }
    goalT += dt;
  }
  if (T >= END) finishMatchNow();
}
let _resumeTimerV96 = 0;
function pauseGame() {
  if (_resumeTimerV96) { clearTimeout(_resumeTimerV96); _resumeTimerV96 = 0; }
  if (window.CowballModules?.net?.onPauseCheck?.()) return;
  if (state === 'play' || state === 'ready' || state === 'rule' || state === 'goal' || state === 'replay') { pauseGame.from = state; if (typeof restartArcV55 !== 'undefined' && restartArcV55) restartArcV55.visible = false; setState('paused'); resetInputs(); resetFrameClockV73(); }
}
function resumeGame() {
  if (state === 'paused') {
    const target = pauseGame.from || 'play';
    setState(target); resetFrameClockV73();
    if (target === 'rule' && ruleModalState && !restartStateV17 && typeof cbTakeRestart === 'function') {
      const tok = ruleModalState;
      if (_resumeTimerV96) clearTimeout(_resumeTimerV96);
      _resumeTimerV96 = setTimeout(() => {
        _resumeTimerV96 = 0;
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
  // Pick a clean in-bounds celebration target near the touchline/corner away from goalposts, net & boards
  const cCornerSide = team === 0 ? 1 : -1;
  const cFlankSide = ball.y >= H / 2 ? 1 : -1;
  const goalSpotX = clamp(W / 2 + cCornerSide * FW * 0.34, FX + 90, FX + FW - 90);
  const goalSpotY = clamp(H / 2 + cFlankSide * FH * 0.30, FY + 68, FY + FH - 68);
  if (celeb) {
    celeb.celebrationV15 = Math.floor(_simNext() * 8);
    celeb._celebTargetX = goalSpotX;
    celeb._celebTargetY = goalSpotY;
  }
  // Select up to 4 closest teammates (spaced semicircle huddle around scorer!)
  _goalHuddlersV57 = celeb
    ? cows.filter(m => m.team === lastScorer && m !== celeb && m.role !== 'gk' && !m.dismissed)
        .sort((a, b) => Math.hypot(a.x - celeb.x, a.y - celeb.y) - Math.hypot(b.x - celeb.x, b.y - celeb.y))
        .slice(0, 4)
    : [];
  _lastGoalCutV102 = -1;
  if (typeof snapCamNowV102 === 'function') snapCamNowV102();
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
  setState('goal'); SFX.whistle(0.5); SFX.horn(); SFX.goal(sPan(ball.x)); SFX.cheer(0.65, 3.2); Audio_.music.stop();
  say('goal', true);
  const col = hex(sideTeam[team].c1);
  const telApi = window.CowballModules && window.CowballModules.matchTelemetry;
  const gMeta = (telApi && typeof telApi.formatGoalBroadcastMeta === 'function')
    ? telApi.formatGoalBroadcastMeta({ scorerName, teamName: sideTeam[team].name, scoreA: score[0], scoreB: score[1], matchMin, ownGoal, shotMeta: ball._shotMetaV81 || null })
    : { headlineLine: `${scorerName} · ${sideTeam[team].name} · ${score[0]} : ${score[1]}`, detailLine: ownGoal ? `${matchMin}' · Автогол` : (ball._shotMetaV81 ? `${matchMin}' · ${ball._shotMetaV81.tag} · ${ball._shotMetaV81.kmh} км/ч · ${ball._shotMetaV81.meters} м` : `${matchMin}'`) };
  bannerEl().innerHTML = `<div class="gb" style="--tc:${col}"><div><div class="gt">${headline}</div><div class="gs">${cbEsc(gMeta.headlineLine)}<span class="gs-meta">${cbEsc(gMeta.detailLine)}</span></div></div></div>`;
}
function afterGoal() {
  bannerEl().innerHTML = ''; clearFx(); _goalHuddlersV57 = []; ball._shotMetaV81 = null; _shotChipUntilV81 = 0;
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
let hitstopT = 0, fovKick = 0, _workerTickV88 = 0;
const _workerCowsV72 = [];
const _ballPredInV62 = { x: 0, y: 0, vx: 0, vy: 0, h: 0, vh: 0, spin: 0, windX: 0, windY: 0, weather: 'clear', left: 0, right: 0, top: 0, bottom: 0, goalHalfH: 0, bounceRestitution: 0.61, lowGrav: false };
const _ballPredOutV62 = { landingX: 0, landingY: 0, landingT: 0, interceptX: 0, interceptY: 0, interceptT: 0, goalArrivalSide: -1, goalArrivalY: null, samples: [] };
function stepGame(dt) {
  clock += dt;
  const netMod = window.CowballModules?.net;
  if (netMod?.isGuestRun?.()) { netMod.guestStep(dt); return; }
  if (state === 'ready') {
    if (window.__cbMatchLoadHoldUntilV86 && performance.now() < window.__cbMatchLoadHoldUntilV86) {
      return;
    }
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
      const tick = _workerTickV88++;
      const wNow = (curEnv && curEnv.weather) || settings.weather;
      if ((tick % 14) === 0) {
        eng.updateInfluenceSync(_cowGridEntsV62, FX, FY, FW, FH);
      }
      if ((tick % 12) === 0) {
        const wAmp = wNow === 'snow' ? 1.8 : wNow === 'rain' ? 1.5 : 0.7;
        const bt = clock * 0.008;
        matchWindV56.x = clamp(matchWindV56.x * 0.90 + Math.sin(bt) * wAmp * 0.25, -7, 7);
        matchWindV56.y = clamp(matchWindV56.y * 0.90 + Math.cos(bt * 0.73) * wAmp * 0.22, -7, 7);
      }
      if (!ball.carrier && !ball.holder && (Math.hypot(ball.vx, ball.vy) > 1.8 || (ball.h || 0) > 0.1)) {
        if ((tick % 4) === 0 || !_ballPredV62) {
          _ballPredInV62.x = ball.x; _ballPredInV62.y = ball.y; _ballPredInV62.vx = ball.vx; _ballPredInV62.vy = ball.vy;
          _ballPredInV62.h = ball.h || 0; _ballPredInV62.vh = ball.vh || 0; _ballPredInV62.spin = ball.curve || 0; _ballPredInV62.topspin = ball.topspin || 0;
          _ballPredInV62.windX = matchWindV56.x; _ballPredInV62.windY = matchWindV56.y; _ballPredInV62.weather = wNow;
          _ballPredInV62.left = FX; _ballPredInV62.right = FX + FW; _ballPredInV62.top = FY; _ballPredInV62.bottom = FY + FH;
          _ballPredInV62.goalHalfH = GH / 2;
          _ballPredInV62.bounceRestitution = wNow === 'rain' ? 0.68 : wNow === 'snow' ? 0.52 : 0.61;
          _ballPredInV62.lowGrav = !!settings.mutLowGrav;
          _ballPredV62 = eng.predictBallTrajectory(_ballPredInV62, 42, 3, _ballPredOutV62);
        }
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
          const [sdx, sdy] = normOut(FX - ball.x, aimY - ball.y, _normTmp0V74);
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
      updatePickups(dt); if (lastTouch) stats.poss[lastTouch.team] += dt; recordFrame();
      if ((matchFrames & 7) === 0) renderChips();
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
    const starTX = (celeb && celeb._celebTargetX !== undefined) ? celeb._celebTargetX : (celeb ? celeb.x : W / 2);
    const starTY = (celeb && celeb._celebTargetY !== undefined) ? celeb._celebTargetY : (celeb ? celeb.y : H / 2);
    for (let i = 0; i < cows.length; i++) {
      const c = cows[i];
      if (!c || c.dismissed) continue;
      if (c === celeb) {
        // Scorer sprints to corner/touchline celebration spot during phase 1, then stops to perform signature pose facing crowd
        const dx = starTX - c.x, dy = starTY - c.y, dist = Math.hypot(dx, dy);
        if (goalT < 50 && dist > 16) {
          const sp = Math.min(3.0, 1.85 + dist * 0.015);
          c.vx = lerp(c.vx, (dx / dist) * sp, 0.22 * dt);
          c.vy = lerp(c.vy, (dy / dist) * sp, 0.22 * dt);
          c.x = clamp(c.x + c.vx * dt, FX + CR + 12, FX + FW - CR - 12);
          c.y = clamp(c.y + c.vy * dt, FY + CR + 12, FY + FH - CR - 12);
          c.faceAng = undefined;
        } else {
          c.vx *= Math.pow(0.76, dt); c.vy *= Math.pow(0.76, dt);
          c.x = clamp(c.x + c.vx * dt, FX + CR + 12, FX + FW - CR - 12);
          c.y = clamp(c.y + c.vy * dt, FY + CR + 12, FY + FH - CR - 12);
          // Turn cleanly toward the broadcast south camera so fans see the face & celebration
          c.faceAng = -Math.PI * 0.5;
        }
        continue;
      }
      const hi = (celeb && goalT > 12 && goalT < 176) ? huddlers.indexOf(c) : -1;
      if (hi >= 0) {
        // Spaced semicircle huddle slots around scorer (zero overlap, safely inside field bounds!)
        const nH = Math.max(1, huddlers.length);
        const arc = nH === 1 ? -Math.PI * 0.5 : lerp(-2.45, -0.69, hi / (nH - 1));
        const rad = 40 + (hi % 2) * 8;
        const offX = clamp(celeb.x + Math.cos(arc) * rad, FX + CR + 16, FX + FW - CR - 16);
        const offY = clamp(celeb.y + Math.sin(arc) * rad * 0.85, FY + CR + 16, FY + FH - CR - 16);
        const dx = offX - c.x, dy = offY - c.y, dist = Math.hypot(dx, dy);
        if (dist > 14) {
          const sp = Math.min(2.65, 1.45 + dist * 0.015);
          c.vx = lerp(c.vx, (dx / dist) * sp, 0.18 * dt);
          c.vy = lerp(c.vy, (dy / dist) * sp, 0.18 * dt);
          c.x = clamp(c.x + c.vx * dt, FX + CR + 12, FX + FW - CR - 12);
          c.y = clamp(c.y + c.vy * dt, FY + CR + 12, FY + FH - CR - 12);
          c.faceAng = undefined;
        } else {
          c.vx *= Math.pow(0.76, dt); c.vy *= Math.pow(0.76, dt);
          c.faceAng = Math.atan2(-(celeb.y - c.y), celeb.x - c.x);
        }
      } else if (c.team === lastScorer) {
        c.vx *= Math.pow(0.84, dt); c.vy *= Math.pow(0.84, dt);
        if (celeb) c.faceAng = Math.atan2(-(celeb.y - c.y), celeb.x - c.x);
      } else {
        // Conceding team slowly trudges back toward their own center half looking disappointed
        const ownX = W / 2 + (c.team === 0 ? -75 : 75);
        const ownY = H / 2 + (c.home ? c.home[1] * 110 : 0);
        const dx = ownX - c.x, dy = ownY - c.y, dist = Math.hypot(dx, dy);
        if (dist > 22 && c.role !== 'gk') {
          c.vx = lerp(c.vx, (dx / dist) * 0.72, 0.08 * dt);
          c.vy = lerp(c.vy, (dy / dist) * 0.72, 0.08 * dt);
          c.x = clamp(c.x + c.vx * dt, FX + CR + 8, FX + FW - CR - 8);
          c.y = clamp(c.y + c.vy * dt, FY + CR + 8, FY + FH - CR - 8);
          c.faceAng = undefined;
        } else {
          c.vx *= Math.pow(0.84, dt); c.vy *= Math.pow(0.84, dt);
        }
      }
    }
    const goalEnd = timeLeft <= 0 ? 155 : 185;
    if (goalT >= goalEnd) { if (settings.replay && _recCountV62 > 20 && !(matchCfg && matchCfg.training)) startReplay(); else afterGoal(); }
  } else if (state === 'replay') { applyReplay(dt); }
  else if (state === 'outro') { stepOutro(dt); }
  if (state !== 'ready') coinPropV53.visible = false;
}

// ================== Анимация, зрители, камера ==================
const camPos = new THREE.Vector3(0, 17, 16), camLook = new THREE.Vector3(0, 0, 0.5), tP = new THREE.Vector3(), tL = new THREE.Vector3();
let goalCamBX = 0, goalCamBZ = 0;
let _camSnapNext = true, _lastCamStateV102 = '', _lastCamIdxV102 = -1, _lastGoalCutV102 = -1, _lastReplayCutV102 = -1, _lastIntroCutV102 = -1;
function snapCamNowV102() { _camSnapNext = true; }
window.CowballV2Hook = window.CowballV2Hook || {};
window.CowballV2Hook.getCam = () => ({ x: camera.position.x, y: camera.position.y, z: camera.position.z, lx: camLook.x, ly: camLook.y, lz: camLook.z, fov: camera.fov, state, goalT });
window.CowballV2Hook.getState = () => ({ state, screen, pauseFrom: pauseGame.from || null, hudHidden: !!($('hud') && $('hud').classList.contains('hide')), restart: !!restartStateV17, rule: !!ruleModalState, renderScale, autoPerfTier: 0, fpsAvg: Math.round(fpsAvg) });
window.CowballV2Hook.triggerGoal = t => goal(t | 0);
window.CowballV2Hook.triggerRestart = (t = 'throwin') => cbShowRestart(t, 0, FX + FW * 0.5, FY - 2, 'Мяч полностью пересёк боковую линию.');
const qTmp = new THREE.Quaternion(), axTmp = new THREE.Vector3();
const CAMS = [[19.6, 22.8], [10.8, 10.2], [23.2, 9.6], [3.4, 5.6], [14.6, 12.6]];
let camLeadX = 0, camLeadZ = 0, shakePhase = 0;
const _camVelPV103 = { x: 0, y: 0, z: 0 }, _camVelLV103 = { x: 0, y: 0, z: 0 }, _smOutV103 = { value: 0, velocity: 0 };
const _camRigInV103 = { camIdx: 0, viewportW: 1280, viewportH: 720, isTouch: false, fieldScale: 1, hx: 19, hz: 10.75, ballX: 0, ballZ: 0, playerX: 0, playerZ: 0, playerTeam: 0, hasPlayer: false, leadX: 0, leadZ: 0, heightPct: 100, distPct: 100, baseFov: 50 };
let _crowdLodKeyV103 = '';
const _gaitTmpV67 = { rotZ: 0, kneeRot: 0, posY: 0.68, hoofPitch: 0, planted: false };
const _ragTmpV67 = { active: false, roll: 0, pitch: 0, heightOffset: 0, legSplay: 0, headFlop: 0 };
const _cowDynOutV90 = { scaleX: 1, scaleY: 1, scaleZ: 1, neckReachX: 0, strideLift: 0, gkReadyBounce: 0 };
function _applyGoalCelebrationV98(c) {
  const t = Math.max(0, goalT), isStar = c === celeb;
  // During the initial sprint to the corner (t < 46), let natural gallop play with subtle joyful chest lift!
  if (isStar && t < 44) {
    c.body.rotation.z -= 0.08;
    c.hd -= 0.14;
    c.tail.rotation.z += 0.35;
    return;
  }
  const ct = isStar ? (t - 44) : Math.max(0, t - 26);
  if (c.celebrationV15 == null && isStar) c.celebrationV15 = Math.floor(_simNext() * 8);
  const type = isStar ? (c.celebrationV15 || 0) : ((Math.abs(c.lk || 0) + (score[0] + score[1])) % 6 | 0);
  const wave = Math.sin(ct * 0.21 + (c.lk || 0) * 0.9);
  const hop = Math.max(0, Math.sin(ct * (type === 1 ? 0.28 : 0.18) + (isStar ? 0 : (c.lk || 0))));
  if (type === 0) {
    // Joyful vertical jump & chest puff
    c.lift += hop * 0.34;
    c.body.rotation.z -= 0.14 + hop * 0.16; c.hd -= 0.18 + hop * 0.08;
    for (let i = 0; i < c.legs.length; i++) c.legs[i].rotation.z += (i < 2 ? -0.32 : 0.26) * hop;
  } else if (type === 1) {
    // Rhythmic leaping dance
    c.lift += hop * 0.24;
    c.body.rotation.z -= 0.12 * hop; c.body.rotation.x += wave * 0.14;
    for (let i = 0; i < c.legs.length; i++) c.legs[i].rotation.z += (i % 2 ? -1 : 1) * hop * 0.28;
  } else if (type === 2) {
    // Clean hero spin + hop
    c.lift += hop * 0.22;
    c.body.rotation.y = isStar ? ct * 0.22 : Math.sin(ct * 0.07) * 0.55;
    c.body.rotation.z -= 0.10;
    c.tail.rotation.x += wave * 0.42;
  } else if (type === 3) {
    // Smooth low knee-slide leaning proudly toward crowd
    const slide = Math.min(1, ct / 16) * (ct < 64 ? 1 : Math.max(0, 1 - (ct - 64) / 22));
    c.lift -= 0.14 * slide;
    c.body.rotation.z -= 0.42 * slide; c.body.rotation.x += 0.14 * slide;
    c.hd -= 0.12 * slide;
    for (let i = 0; i < c.legs.length; i++) c.legs[i].rotation.z += (i < 2 ? 0.52 : -0.22) * slide;
  } else if (type === 4) {
    // Crowd salute & slow sway
    c.lift += hop * 0.10;
    c.body.rotation.z -= 0.18 + hop * 0.05; c.body.rotation.y = Math.sin(ct * 0.045) * 0.24;
    c.hd -= 0.22;
  } else if (type === 5) {
    // Samba bounce dance
    c.lift += Math.abs(wave) * 0.16;
    c.body.rotation.z += wave * 0.20; c.body.rotation.y = Math.sin(ct * 0.09) * 0.36;
    for (let i = 0; i < c.legs.length; i++) c.legs[i].rotation.z += Math.sin(ct * 0.18 + i * Math.PI / 2) * 0.34;
  } else if (type === 6) {
    // Royal bow to the fans
    const bow = Math.min(1, ct / 14) * (ct < 48 ? 1 : Math.max(0, 1 - (ct - 48) / 24));
    c.body.rotation.z += 0.26 * bow; c.hd += 0.20 * bow;
    c.tail.rotation.x += wave * 0.20;
  } else {
    // Power stomp jump
    c.lift += hop * 0.28;
    c.body.rotation.z -= 0.14 + hop * 0.08;
    for (let i = 0; i < c.legs.length; i++) c.legs[i].rotation.z += Math.sin(ct * 0.20 + i * Math.PI) * 0.32;
  }
  if (c.arms && c.arms.length) {
    for (let i = 0; i < c.arms.length; i++) {
      c.arms[i].rotation.x += Math.sin(ct * 0.20 + i * Math.PI) * 0.62;
      c.arms[i].rotation.z += (i ? 1 : -1) * (0.28 + hop * 0.34);
    }
  }
}

function cowAnimExtra(c, spd, dt) {   // unified secondary animation: gallop, skid, dribble, tackle, stumble, and celebrations
  const run = clamp((spd - 1.2) / 1.4, 0, 1), spr = clamp((spd - 2.5) / 0.8, 0, 1), ph = c.phase;
  if (c.xs === undefined) c.xs = spd;
  const acc = (spd - c.xs) / Math.max(dt, 0.25); c.xs = spd;
  if (acc < -0.07 && spd > 0.9) c.skid = 1; else if (c.skid > 0) c.skid = Math.max(0, c.skid - 0.07 * dt);
  if (c.tackleAnim > 0) c.tackleAnim = Math.max(0, c.tackleAnim - 0.055 * dt);
  if (c.headAnim > 0) c.headAnim = Math.max(0, c.headAnim - 0.08 * dt);
  if (c.chestAnim > 0) c.chestAnim = Math.max(0, c.chestAnim - 0.07 * dt);
  if (c.wallHopT > 0) c.wallHopT = Math.max(0, c.wallHopT - 0.045 * dt);
  const sk = c.skid || 0, ta = c.tackleAnim || 0, ha = c.headAnim || 0, ca = c.chestAnim || 0, wh = c.wallHopT || 0;
  const piv = clamp((c.pivotT || 0) / 14, 0, 1), drib = ball.carrier === c && state === 'play';
  const jockey = (c.jockeyT || 0) > 0 || (state === 'play' && ball.carrier && ball.carrier.team !== c.team && c.role !== 'gk' && spd < 1.6 && dBall(c) < 95);
  for (let i = 0; i < c.legs.length; i++) {
    const lg = c.legs[i];
    if (sk > 0 && i < 2) {
      lg.rotation.z += 0.36 * sk;
      if (c.knees && c.knees[i]) c.knees[i].rotation.z *= (1 - 0.6 * sk);
    }
    if (ta > 0) {
      lg.rotation.z += (i < 2 ? 0.58 : -0.28) * ta;
      if (c.knees && c.knees[i]) c.knees[i].rotation.z += (i < 2 ? -0.18 : 0.22) * ta;
    }
    if (jockey) lg.rotation.z += Math.sin(clock * 0.46 + i * Math.PI) * 0.14;
  }
  const bn = Math.abs(Math.sin(ph * 2));
  const gallopRock = Math.sin(ph) * 0.082 * spr + Math.sin(ph) * 0.040 * run;
  c.lift += bn * 0.026 * run + bn * 0.020 * spr - (jockey ? 0.04 : 0) - ta * 0.10;
  c.hd += Math.sin(ph + 0.55) * 0.098 * run - 0.10 * spr - (drib ? 0.04 : 0) - Math.sin(ha * Math.PI) * 0.44 + Math.sin(ca * Math.PI) * 0.16;
  c.body.rotation.z += gallopRock - 0.085 * spr + 0.15 * sk - 0.36 * ta - (jockey ? 0.05 : 0) - Math.sin(ca * Math.PI) * 0.22 + Math.sin(wh * Math.PI) * 0.12 - (c.shieldT > 0 ? 0.10 : 0);
  c.body.rotation.x += Math.sin(ph) * 0.048 * run + (drib ? Math.sin(ph) * ((c.agileT || 0) > 0 ? 0.08 : 0.05) : 0) + (piv > 0 ? Math.sin(piv * Math.PI) * 0.18 : 0) + (spd < 0.12 ? Math.sin(clock * 0.03 + (c.lk || 0)) * 0.016 : 0);
  c.body.rotation.y = 0;
  c.hopY = 0;
  // Slide tackle lunge & stumble wobble (previously wrapped in 12-features-loop.js)
  if (c.slideT > 0) {
    c.slideT = Math.max(0, c.slideT - dt);
    if (!(c.ragT > 0)) {
      const k = Math.sin((c.slideT / 24) * Math.PI);
      c.body.rotation.z += 0.28 * k;
      c.body.rotation.x += 0.10 * k;
      for (let i = 0; i < 2 && i < c.legs.length; i++) c.legs[i].rotation.z += 0.22 * k * (i === 0 ? 1 : -1);
    }
  }
  if (c.stum > 0 && !(c.ragT > 0)) {
    c.body.rotation.z += Math.sin(clock * 0.9 + (c.lk || 0)) * Math.min(0.2, c.stum * 0.2);
  }
  if (state === 'goal' && c.team === lastScorer) _applyGoalCelebrationV98(c);
}
const wrapAngleFast = a => { let r = (a + Math.PI) % 6.283185307179586; if (r < 0) r += 6.283185307179586; return r - Math.PI; };
let _cowAnimDtV63 = -1, _sm80V63 = 0.2, _sm75V63 = 0.25, _sm35V63 = 0.65;
function cowAnim(c, spd, dt) {
  if (c.rA === undefined) { c.rA = 0; c.lean = 0; c.pitchLean = 0; c.turn = 0; c.pang = c.ang; c.pspd = spd; c.hd = 0; c.lift = 0; c.kE = 0; c.stum = c.stum || 0; c.headYaw = 0; }
  const gait = Math.min(1, spd / 1.9), d = Math.max(dt, 0.25);
  if (dt !== _cowAnimDtV63) { _cowAnimDtV63 = dt; _sm80V63 = 1 - Math.pow(0.8, dt); _sm75V63 = 1 - Math.pow(0.75, dt); _sm35V63 = 1 - Math.pow(0.35, dt); }
  const sm80 = _sm80V63, sm75 = _sm75V63, sm35 = _sm35V63;
  // Ground-speed matched stride frequency: crisp, lively trot/gallop with zero leg drift
  c.phase += spd * (0.145 + 0.048 * gait) * dt;
  c.rA += ((spd > 0.12 ? gait * 0.92 : 0) - c.rA) * sm80;
  const acc = (spd - c.pspd) / d; c.pspd = spd;
  const da = wrapAngleFast(c.ang - c.pang); c.pang = c.ang;
  c.turn += (clamp(da / d * 3, -0.34, 0.34) - c.turn) * sm75;
  // Separate forward pitch lean (rotation.z) from cornering bank roll (rotation.x)!
  c.pitchLean += (clamp(-(gait * 0.075 + acc * 0.68), -0.22, 0.22) - c.pitchLean) * sm80;
  const k = c.kickAnim > 0 ? c.kickAnim : 0; if (k > 0) c.kickAnim = Math.max(0, k - 0.09 * dt);
  c.kE += (k - c.kE) * sm35; const e = c.kE, kl = c.kickLeg || 0, kind = c.kickKind || 'kick';
  const kLean = kind === 'shot' ? -0.24 * e : kind === 'kick' ? -0.11 * e : kind === 'pass' ? -0.04 * e : 0;
  const drib = ball.carrier === c && state === 'play';
  const physG = window.CowballPhysicsV47;
  const useGait = !!(physG && typeof physG.computeQuadrupedGait === 'function');
  const plantedArr = c._legPlanted || (c._legPlanted = [false, false, false, false]);
  const gaitNorm = Math.min(1, c.rA / 0.92);
  for (let i = 0; i < c.legs.length; i++) {
    const lg = c.legs[i];
    const legKick = i === kl ? e : (kind === 'shot' ? -e * 0.28 : 0);
    if (useGait) {
      const gRes = physG.computeQuadrupedGait(c.phase, gaitNorm, i < 2, (i & 1) === 0, legKick, kind, _gaitTmpV67);
      let rotZ = gRes.rotZ;
      if (drib && i < 2 && legKick === 0) rotZ += Math.max(0, Math.sin(c.phase * 2 + i * Math.PI)) * 0.16;
      lg.rotation.z = rotZ;
      lg.position.y = gRes.posY;
      if (c.knees && c.knees[i]) c.knees[i].rotation.z = gRes.kneeRot;
      if (c.hoofs && c.hoofs[i]) c.hoofs[i].rotation.z = gRes.hoofPitch;
      plantedArr[i] = gRes.planted;
    } else {
      const a = c.phase + (i === 0 || i === 3 ? 0 : Math.PI);
      const sw = kind === 'pass' ? 0.36 : kind === 'touch' ? 0.4 : kind === 'shot' ? 1.35 : 1.05;
      lg.rotation.z = Math.sin(a) * c.rA + (i === kl ? e * sw : 0);
      lg.position.y = 0.700;
      if (c.knees && c.knees[i]) c.knees[i].rotation.z = (i < 2 ? -1 : 1) * Math.max(0, Math.cos(a)) * 0.72 * gaitNorm;
    }
  }
  if (c.stum > 0) c.stum = Math.max(0, c.stum - 0.04 * dt);
  const st = c.stum, stL = Math.sin(st * Math.PI) * 0.32, stR = Math.sin(st * 14) * 0.10 * st;
  c.body.rotation.z = c.pitchLean + kLean + stL; c.body.rotation.x = -c.turn + stR;
  c.hd = -(kind === 'shot' ? 0.18 : 0.10) * e - (drib ? 0.07 : 0) - stL * 0.35; c.lift = kind === 'shot' ? e * 0.04 : 0;
}
function syncScene(dt, interpAlpha) {
  const frozen = dt <= 0 || isWorldFrozenV73();
  dt = frozen ? 0 : Math.min(dt, 3);
  const useInterp = typeof interpAlpha === 'number' && Number.isFinite(interpAlpha) && !frozen;
  const iA = useInterp ? clamp(interpAlpha, 0, 1) : 1;
  referee.visible = false;
  const cheer = state === 'goal' || (state === 'outro' && outroCheer);
  const cowAlpha = frozen ? 0 : Math.min(1, 0.2 * dt), leanAlpha = frozen ? 0 : Math.min(1, 0.25 * dt), yawAlpha = frozen ? 0 : Math.min(1, 0.16 * dt), posAlpha = frozen ? 0 : (1 - Math.pow(0.48, dt));
  const lodTierName = ['low', 'med', 'high', 'ultra'][settings.qual] || 'med';
  const lodModSync = window.CowballModules && window.CowballModules.lodQuality;
  const cowRigModSync = window.CowballModules && window.CowballModules.cowRig;
  const physR = window.CowballPhysicsV47;
  const _cowDynInV85 = syncScene._cowDynInV85 || (syncScene._cowDynInV85 = { spd: 0, jump: 0, kickAnim: 0, kickKind: 'kick', diveT: 0, ragActive: false, isGk: false, cheer: false, clock: 0, phase: 0, seedOffset: 0 });
  const _showcaseRunningV87 = typeof cbShowcase3DV87 !== 'undefined' && cbShowcase3DV87 && cbShowcase3DV87.active;
  for (let idx = 0; idx < cows.length && !_showcaseRunningV87; idx++) {
    const c = cows[idx], spd = Math.hypot(c.vx, c.vy);
    const camCowDistSq = (c.rx !== undefined) ? ((c.rx - camera.position.x) ** 2 + (c.rz - camera.position.z) ** 2) : 0;
    const isHeroCow = (c.ctrl && c.ctrl.id === 1 && camCowDistSq < 256) || c === celeb || state === 'intro' || state === 'goal' || state === 'pens';
    const cowLod = isHeroCow ? 0 : (lodModSync && typeof lodModSync.computeCowLodTier === 'function'
      ? lodModSync.computeCowLodTier(camCowDistSq, lodTierName, _autoLodTierV62, IS_TOUCH)
      : (camCowDistSq > 440 ? 2 : camCowDistSq > 169 ? 1 : 0));
    if (c._cowLodTier !== cowLod) {
      c._cowLodTier = cowLod;
      if (c.face) {
        const showFull = cowLod === 0, showMid = cowLod <= 1;
        if (c.face.sclera) c.face.sclera.visible = showMid;
        for (let ei = 0; ei < c.face.eyes.length; ei++) {
          const ey = c.face.eyes[ei];
          ey.lid.visible = showFull;
          if (ey.lash) ey.lash.visible = showFull;
          ey.iris.visible = showMid;
        }
        if (c.face.brows) {
          for (let bi = 0; bi < c.face.brows.length; bi++) c.face.brows[bi].mesh.visible = showFull;
        }
        for (let ri = 0; ri < c.face.ears.length; ri++) c.face.ears[ri].pivot.visible = showMid;
        if (c.face.jaw) c.face.jaw.visible = showFull;
      }
      if (c.tailTip) c.tailTip.visible = cowLod <= 1;
    }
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
            if (c.team !== lastScorer) headDown = -0.42;
          } else if (c.team === lastScorer) {
            if (c === celeb) headDown = -0.18;
          } else headDown = -0.65;
        }
        if (ball.holder === c) headDown = -0.35;
        if (c.diveT > 0 || c.getUp > 0) {
          let kk;
          if (c.diveT > 0) { const pr = 1 - c.diveT / 26; kk = Math.min(1, pr * 2.4); kk = kk * kk * (3 - 2 * kk); jump = Math.sin(Math.min(1, pr * 1.3) * Math.PI) * 0.55; }
          else kk = Math.min(1, c.getUp / 20);
          roll = c.diveDir * (Math.cos(c.ang) >= 0 ? 1 : -1) * 1.3 * kk;
        }
      }
      const bob = Math.abs(Math.sin(c.phase * 2)) * 0.046 * Math.min(1, spd / 1.7) + (spd < 0.3 ? Math.sin(clock * 0.06 + idx) * 0.008 : 0);
      let cowDyn = null;
      if (cowRigModSync && typeof cowRigModSync.computeCowMotionDynamics === 'function') {
        _cowDynInV85.spd = spd;
        _cowDynInV85.jump = jump;
        _cowDynInV85.kickAnim = c.kickAnim || 0;
        _cowDynInV85.kickKind = c.kickKind || 'kick';
        _cowDynInV85.diveT = c.diveT || 0;
        _cowDynInV85.ragActive = !!(ragPose && ragPose.active);
        _cowDynInV85.isGk = c.role === 'gk';
        _cowDynInV85.cheer = !!(cheer && c.team === lastScorer);
        _cowDynInV85.clock = clock;
        _cowDynInV85.phase = c.phase;
        _cowDynInV85.seedOffset = idx * 0.9;
        cowDyn = cowRigModSync.computeCowMotionDynamics(_cowDynInV85, _cowDynOutV90);
      }
      c.body.position.y = -1;
      if (c.torsoMesh) c.torsoMesh.position.y = 1.02 + bob * 0.45;
      c.fl.rotation.z = flip - (ragPose && ragPose.active ? ragPose.pitch : 0);
      c.fl.rotation.x = roll + ((c.diveT > 0 || c.getUp > 0) ? 0 : (c.lean || 0)) + (ragPose && ragPose.active ? ragPose.roll : 0);
      if (cowDyn) c.fl.scale.set(cowDyn.scaleX, cowDyn.scaleY, cowDyn.scaleZ);
      else c.fl.scale.set(1, 1, 1);
      if (ragPose && ragPose.active) {
        for (let li = 0; li < c.legs.length; li++) {
          c.legs[li].rotation.x = (li & 1 ? -1 : 1) * ragPose.legSplay;
          c.legs[li].rotation.z += (li < 2 ? 0.55 : -0.55) * ragPose.legSplay;
          if (c.knees && c.knees[li]) c.knees[li].rotation.z = 0;
          if (c.hoofs && c.hoofs[li]) c.hoofs[li].rotation.z = 0.25 * (li < 2 ? -1 : 1);
        }
      } else {
        for (let li = 0; li < c.legs.length; li++) c.legs[li].rotation.x = 0;
      }
      const wantHeadYaw = (state === 'play' || state === 'rule') ? clamp(wrapAngleFast(-Math.atan2(ball.y - c.y, ball.x - c.x) - c.ang) * 0.52, -0.54, 0.54)
        : (state === 'menu' ? Math.sin(clock * 0.032 + idx * 1.7) * 0.24 : Math.sin(clock * 0.025 + idx * 2.1) * 0.09);
      c.headYaw = (c.headYaw || 0) + (wantHeadYaw - (c.headYaw || 0)) * yawAlpha;
      const runFrac = Math.min(1, spd / 2.4), excited = cheer ? 1 : 0;
      c.head.rotation.y = c.headYaw;
      c.head.rotation.x = clamp(-(c.turn || 0) * 0.35, -0.14, 0.14) + Math.sin(clock * 0.045 + idx * 1.3) * (spd < 0.25 ? 0.025 : 0.0);
      c.head.rotation.z = (headDown || (Math.sin(c.phase + 0.35) * (0.04 + 0.085 * runFrac) + c.hd)) + (ragPose && ragPose.active ? ragPose.headFlop : 0);
      const neckReach = (cowDyn ? cowDyn.neckReachX * 0.65 : 0) + Math.cos(c.phase) * 0.028 * runFrac;
      c.head.position.x = 1.12 + neckReach;
      c.head.position.y = 1.40 + bob * 0.52 + (spd < 0.25 ? Math.sin(clock * 0.055 + idx) * 0.014 : 0);
      if (c.neckMesh) {
        c.neckMesh.position.y = bob * 0.48;
        c.neckMesh.position.x = neckReach * 0.45;
      }
      const swPh = clock * (0.15 + 0.22 * runFrac) + (c.tailPhase || idx);
      if (c.face && cowLod <= 1) {
        const fc = c.face;
        const isCelebrating = cheer && c.team === lastScorer;
        const isConceding = cheer && c.team !== lastScorer;
        const isShocked = !!(ragPose && ragPose.active) || c.diveT > 0 || c.stum > 0.35;
        const isFocused = (c.kickAnim > 0.15) || runFrac > 0.62 || (ball.carrier === c);
        if (cowLod === 0) {
          fc.blinkT -= dt * 0.0167;
          if (fc.blinkT <= 0 && fc.blinkDur <= 0) { fc.blinkDur = 0.14; fc.blinkT = 1.5 + _fxRandV72() * 3.4; }
          let lidScale = isShocked ? 0.08 : isCelebrating ? 0.20 : isConceding ? 0.34 : (isFocused ? 0.24 : 0.13);
          if ((ragPose && ragPose.active) || c.diveT > 0) lidScale = 0.92;
          else if (fc.blinkDur > 0) {
            fc.blinkDur = Math.max(0, fc.blinkDur - dt * 0.0167);
            lidScale = clamp(Math.sin(clamp(1 - fc.blinkDur / 0.14, 0, 1) * Math.PI), lidScale, 1.0);
          }
          // Subtle sclera widen on goal/shock vs determined squint during sprint/shot
          if (fc.sclera) {
            const wantScleraY = isShocked ? 1.12 : isCelebrating ? 1.08 : (isFocused ? 0.94 : 1.0);
            fc.sclera.scale.y += (wantScleraY - fc.sclera.scale.y) * clamp(0.24 * dt, 0, 1);
          }
          const wantLookYaw = isCelebrating ? 0 : clamp(wrapAngleFast(-Math.atan2(ball.y - c.y, ball.x - c.x) - c.ang - c.headYaw), -0.85, 0.85);
          fc.eyeYawSm = (fc.eyeYawSm || 0) + (wantLookYaw - (fc.eyeYawSm || 0)) * clamp(0.30 * dt, 0, 1);
          const lookUp = isConceding ? -0.016 : clamp(((ball.h || 0) - 0.45) * 0.016, -0.016, 0.020);
          for (let ei = 0; ei < fc.eyes.length; ei++) {
            const ey = fc.eyes[ei];
            ey.lid.scale.y = lidScale;
            // Eyelashes follow lid downward naturally during every blink & squint!
            if (ey.lash) {
              ey.lash.position.y = 0.164 - clamp(lidScale - 0.13, 0, 0.9) * 0.068;
              ey.lash.rotation.z = isConceding ? -0.20 : isCelebrating ? 0.10 : -0.05;
            }
            ey.iris.position.x = clamp(0.155 - fc.eyeYawSm * ey.side * 0.022, 0.126, 0.180);
            ey.iris.position.y = 0.11 + lookUp;
          }
          if (fc.brows) {
            const browTilt = isShocked ? 0.24 : isCelebrating ? 0.18 : isConceding ? 0.30 : (c.kickAnim > 0.2 ? -0.28 * c.kickAnim : (runFrac > 0.55 ? -0.18 : 0));
            const browLift = isShocked ? 0.028 : isCelebrating ? (0.024 + Math.abs(Math.sin(clock * 0.20 + idx)) * 0.008) : isConceding ? -0.012 : (c.kickAnim > 0.2 ? -0.014 : 0);
            for (let bi = 0; bi < fc.brows.length; bi++) {
              const br = fc.brows[bi];
              br.mesh.position.y += ((br.baseY + browLift) - br.mesh.position.y) * clamp(0.24 * dt, 0, 1);
              br.mesh.rotation.x += ((br.side * (0.06 + browTilt)) - br.mesh.rotation.x) * clamp(0.24 * dt, 0, 1);
            }
          }
          const wantMouth = isCelebrating ? (0.28 + 0.22 * Math.abs(Math.sin(clock * 0.30 + idx)))
            : isShocked ? 0.38
            : isConceding ? 0.05
            : c.kickAnim > 0.35 ? 0.26 * c.kickAnim
            : spd > 2.0 ? (0.10 + 0.08 * Math.abs(Math.sin(clock * 0.36 + idx)))
            : (0.02 + 0.015 * Math.max(0, Math.sin(clock * 0.05 + idx)));
          fc.mouthAmt += (wantMouth - fc.mouthAmt) * clamp(0.26 * dt, 0, 1);
          fc.jaw.rotation.z = -fc.mouthAmt;
        }
        // Natural ear flicks, alert forward perk, sprint pin-back & sad droop
        fc.earFlickT = (fc.earFlickT !== undefined ? fc.earFlickT : 2.0) - dt * 0.0167;
        if (fc.earFlickT <= 0 && (fc.earFlickDur || 0) <= 0) {
          fc.earFlickDur = 0.20;
          fc.earFlickT = 2.0 + _fxRandV72() * 4.2;
          fc.earFlickSide = _fxRandV72() > 0.5 ? 1 : -1;
        }
        let earFlick = 0;
        if ((fc.earFlickDur || 0) > 0) {
          fc.earFlickDur = Math.max(0, fc.earFlickDur - dt * 0.0167);
          earFlick = Math.sin(clamp(1 - fc.earFlickDur / 0.20, 0, 1) * Math.PI * 2) * 0.28;
        }
        const earBack = isShocked ? -0.46 : isConceding ? -0.34 : runFrac * -0.34;
        const earPerk = (ball.carrier === c ? 0.20 : 0) + (isCelebrating ? 0.14 + Math.sin(clock * 0.44 + idx) * 0.26 : 0);
        for (let ri = 0; ri < fc.ears.length; ri++) {
          const er = fc.ears[ri];
          const fAdd = er.side === fc.earFlickSide ? earFlick : 0;
          er.pivot.rotation.y = er.side * (earBack + earPerk + fAdd);
          er.pivot.rotation.x = er.side * ((isConceding ? -0.36 : 0) + Math.sin(c.phase * 2 + er.side * 0.8) * 0.16 * runFrac + (isCelebrating ? 0.20 : 0));
        }
      }
      c.tail.rotation.z = -0.22 + runFrac * 0.68 + excited * 0.42 + Math.sin(c.phase * 2) * 0.10 * runFrac;
      c.tail.rotation.x = Math.sin(swPh) * (0.20 + 0.30 * runFrac + excited * 0.34);
      c.tail.rotation.y = clamp(-(c.turn || 0) * 1.45, -0.52, 0.52) + Math.cos(swPh * 0.85) * 0.12;
      if (c.tailTip && c.tailTip.visible) {
        c.tailTip.rotation.x = Math.sin(swPh - 1.15) * (0.30 + 0.42 * runFrac + excited * 0.45) + clamp(-(c.turn || 0) * 1.85, -0.72, 0.72);
        c.tailTip.rotation.z = -0.14 + Math.cos(swPh * 1.3 - 0.8) * (0.16 + 0.28 * runFrac);
      }
      if (c.arms) {
        const divePose = c.diveT > 0 ? 1 : (ball.holder === c ? 0.85 : 0);
        for (let ai = 0; ai < c.arms.length; ai++) {
          const a = c.arms[ai];
          a.rotation.x = divePose ? (ai === 0 ? -0.92 : 0.92) * divePose : Math.sin(clock * 0.045 + ai * Math.PI) * 0.08;
          a.rotation.z = divePose ? (ai === 0 ? -0.52 : 0.52) : 0;
        }
      }
      const ix = (useInterp && c.prevX !== undefined && Math.abs(c.x - c.prevX) < 120) ? (c.prevX + (c.x - c.prevX) * iA) : c.x;
      const iy = (useInterp && c.prevY !== undefined && Math.abs(c.y - c.prevY) < 120) ? (c.prevY + (c.y - c.prevY) * iA) : c.y;
      const tx = wx(ix), tz = wz(iy);
      if (useInterp || c.rx === undefined || Math.hypot(tx - c.rx, tz - c.rz) > 1.5) { c.rx = tx; c.rz = tz; } else { c.rx += (tx - c.rx) * posAlpha; c.rz += (tz - c.rz) * posAlpha; }
      const diveGroundClearance = Math.abs(Math.sin(roll)) * 0.24;
      const cowVertical = 0.008 + Math.max(-0.18, jump + (c.lift || 0)) + ((c.diveT > 0 || c.getUp > 0) ? 0.045 : 0) + diveGroundClearance + (ragPose && ragPose.active ? ragPose.heightOffset : 0);
      if (c.torsoMesh) {
        if (cowLod <= 1) {
          const breath = Math.sin(clock * (0.09 + 0.15 * runFrac) + idx) * (0.011 + 0.018 * runFrac);
          c.torsoMesh.scale.set(1, 1 + breath, 1 + breath * 0.85);
        } else {
          c.torsoMesh.scale.set(1, 1, 1);
        }
      }
      c.g.position.set(c.rx, cowVertical, c.rz); c.g.rotation.y = c.ang;
    } else {
      const tx = wx(c.x), tz = wz(c.y);
      if (c.rx === undefined) { c.rx = tx; c.rz = tz; }
      const snapGround = (state === 'menu' || state === 'ready' || state === 'rule');
      c.g.position.set(c.rx, snapGround ? 0.008 : c.g.position.y, c.rz);
      c.g.rotation.y = c.ang;
    }
  }
  if (footTennisNetGroup) {
    footTennisNetGroup.visible = !!(matchCfg && matchCfg.customMode === 'foottennis' && state !== 'menu');
    if (footTennisNetGroup.visible) footTennisNetGroup.scale.set(1, 1, fieldVisualScale || 1);
  }
  const showM = state !== 'menu' && state !== 'pens';
  for (let i = 0; i < markers.length; i++) {
    const m = markers[i], p = players[i], on = showM && p && p.cow; m.r.visible = m.a.visible = !!on; if (!on) continue;
    const c = p.cow, mx = c.rx !== undefined ? c.rx : wx(c.x), mz = c.rz !== undefined ? c.rz : wz(c.y);
    m.r.position.set(mx, 0.026, mz); m.a.position.set(mx, 1.85 + Math.sin(clock * 0.12) * 0.10, mz); if (!frozen) m.a.rotation.y = clock * 0.05;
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
    const px = passTargetCow.rx !== undefined ? passTargetCow.rx : wx(passTargetCow.x);
    const pz = passTargetCow.rz !== undefined ? passTargetCow.rz : wz(passTargetCow.y);
    passTargetRingV81.position.set(px, 0.044, pz);
    const pPulse = 1 + Math.sin(clock * 0.24) * 0.06;
    passTargetRingV81.scale.set(pPulse, pPulse, 1);
  }
  if (!frozen) ball.hitSquash = Math.max(0, (ball.hitSquash || 0) * Math.pow(0.76, dt));
  const bSq = ball.hitSquash || 0, bMulV57 = BVIS * (settings.mutBigBall ? 1.45 : 1);
  ballMesh.scale.set(bMulV57 * (1 + bSq * 0.42), bMulV57 * (1 - bSq * 0.72), bMulV57 * (1 + bSq * 0.42));
  const bix = (useInterp && ball.prevX !== undefined && Math.abs(ball.x - ball.prevX) < 160) ? (ball.prevX + (ball.x - ball.prevX) * iA) : ball.x;
  const biy = (useInterp && ball.prevY !== undefined && Math.abs(ball.y - ball.prevY) < 160) ? (ball.prevY + (ball.y - ball.prevY) * iA) : ball.y;
  const ballWX = wx(bix), ballWZ = wz(biy);
  ballMesh.position.set(ballWX, BRW * bMulV57 * (1 - bSq * 0.45) + (ball.h || 0), ballWZ);
  // 2-tier soccer ball geometry LOD
  if (ballMesh.userData && ballMesh.userData.lodMeshes) {
    const bCamDSq = (ballWX - camera.position.x) ** 2 + (ballWZ - camera.position.z) ** 2;
    const bLod = (lodModSync && typeof lodModSync.computeBallLodTier === 'function')
      ? lodModSync.computeBallLodTier(bCamDSq, lodTierName, _autoLodTierV62, IS_TOUCH)
      : (bCamDSq > 420 ? 1 : 0);
    if (ballMesh.userData.lodTier !== bLod) {
      ballMesh.userData.lodTier = bLod;
      ballMesh.userData.lodMeshes[0].visible = bLod === 0;
      ballMesh.userData.lodMeshes[1].visible = bLod !== 0;
    }
  }
  if (typeof syncActorContactAoV108 === 'function') {
    syncActorContactAoV108(cows, ballWX, ball.h || 0, ballWZ, bMulV57);
  }
  if (typeof syncStage4AtmoV110 === 'function') {
    const gActive = state === 'goal' || state === 'outro';
    const gColorHex = (typeof sideTeam !== 'undefined' && sideTeam[lastScorer] && sideTeam[lastScorer].c1) ? sideTeam[lastScorer].c1 : 0xb8ff3d;
    syncStage4AtmoV110(frozen ? 0.016 : dt, gActive, goalT, gColorHex);
  }
  if (typeof syncStage5WaterV111 === 'function') {
    syncStage5WaterV111(frozen ? 0.016 : dt);
  }
  if (typeof cbShowcase3DV87 !== 'undefined' && cbShowcase3DV87 && cbShowcase3DV87.active) {
    for (let si = 0; si < cows.length; si++) {
      if (cows[si].g) cows[si].g.visible = false;
    }
    ballMesh.visible = false;
    for (let mi = 0; mi < markers.length; mi++) { markers[mi].r.visible = false; markers[mi].a.visible = false; }
    passTargetRingV81.visible = false;
    cbShowcase3DV87.update(frozen ? 0.016 : dt);
  }
  if (!frozen) {
    // Physically grounded ball roll + Magnus curve & topspin visual orientation
    const rEff = Math.max(0.08, BRW * bMulV57);
    const bsp = Math.hypot(ball.vx, ball.vy) * S * dt;
    const inAir = (ball.h || 0) > 0.04;
    if (bsp > 0.0005) {
      axTmp.set(ball.vy, 0, -ball.vx).normalize();
      const rollAng = (inAir ? 0.62 : 1.0) * (bsp / rEff);
      const bTopSpin = (ball.topspin || 0) * 6.4 * dt;
      qTmp.setFromAxisAngle(axTmp, rollAng + bTopSpin);
      ballMesh.quaternion.premultiply(qTmp);
    }
    const bCurveSpin = (ball.curve || 0) * (inAir ? 8.2 : 4.2) * dt;
    if (Math.abs(bCurveSpin) > 0.0004) {
      axTmp.set(0, 1, 0);
      qTmp.setFromAxisAngle(axTmp, bCurveSpin);
      ballMesh.quaternion.premultiply(qTmp);
    }
    for (let fi = 0; fi < goalFramesV57.length; fi++) {
      const f = goalFramesV57[fi];
      if (f.hitT > 0) {
        f.hitT = Math.max(0, f.hitT - dt * 0.085);
        const amp = Math.sin(clock * 1.4) * f.hitT * 0.055;
        for (let mi = 0; mi < f.meshes.length; mi++) { const m = f.meshes[mi]; m.position.set((m.userData.bx || 0) + amp, m.userData.by || 0, (m.userData.bz || 0) + amp * 0.7); }
        if (f.hitT <= 0.01) {
          f.hitT = 0;
          for (let mi = 0; mi < f.meshes.length; mi++) { const m = f.meshes[mi]; m.position.set(m.userData.bx || 0, m.userData.by || 0, m.userData.bz || 0); }
        }
      }
    }
    if (typeof dugoutCowsV57 !== 'undefined' && dugoutCowsV57.length && state !== 'menu') {
      const dTick = Math.floor(clock);
      for (let di = 0; di < dugoutCowsV57.length; di++) {
        const d = dugoutCowsV57[di];
        if (d.role === 'coach' && (cheer || (dTick & 1) === 0)) {
          const excitement = cheer ? 1 : 0;
          d.g.position.set(d.bx + Math.sin(clock * 0.035 + di) * 0.55, d.by + (cheer ? Math.abs(Math.sin(clock * 0.25 + di)) * 0.35 : Math.abs(Math.sin(clock * 0.05 + di)) * 0.04), d.bz);
          if (d.armL) d.armL.rotation.x = Math.sin(clock * (excitement ? 0.3 : 0.09) + di) * (excitement ? 0.9 : 0.35);
          if (d.armR) d.armR.rotation.x = -Math.sin(clock * (excitement ? 0.3 : 0.09) + di) * (excitement ? 0.9 : 0.35);
        } else if (d.role === 'subsIM' && (cheer || (dTick % 8 === 0))) {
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
  }
  const bX = wx(ball.x), bZ = wz(ball.y);
  const fmElV58 = _uiElV57('cbFeatureModal'), fmOpenV58 = fmElV58 && !fmElV58.classList.contains('hide');
  const opaqueMenuV57 = state === 'menu' && !['home', 'ward'].includes(screen) && !_uiElV57('tacOv') && !fmOpenV58;
  if (!frozen && _cornerFlagsV61 && !opaqueMenuV57 && Math.abs(clock - _lastFlagTickV61) >= (IS_TOUCH ? 2 : 1)) {
    _lastFlagTickV61 = clock;
    const tSec = clock * 0.0167, wxv = matchWindV56.x || 0, wyv = matchWindV56.y || 0, spd = Math.sqrt(wxv * wxv + wyv * wyv);
    const amp = 0.09 + Math.min(0.24, spd * 0.045), freq = 3.6 + Math.min(3.4, spd * 0.65);
    const dm = _cornerFlagsV61.dummy, bases = _cornerFlagsV61.bases, fm = _cornerFlagsV61.mesh, pm = _cornerFlagsV61.polesMesh;
    const stepDt = Math.min(dt, 2.5);
    let _polesDirtyV82 = false, _flagsDirtyV103 = false;
    const cornerNearX = FX + 52, cornerFarX = FX + FW - 52, cornerNearY = FY + 52, cornerFarY = FY + FH - 52;
    for (let i = 0; i < bases.length; i++) {
      const b = bases[i], wAng = spd > 0.15 ? Math.atan2(-wyv, wxv) : b.baseYaw, ph = tSec * freq + i * 1.37;
      const bdX = bX - b.px, bdZ = bZ - b.pz, bDist2 = bdX * bdX + bdZ * bdZ;
      const camFdSq = (camera.position.x - b.px) ** 2 + (camera.position.z - b.pz) ** 2;
      if (bDist2 < 0.3025 && (ball.h || 0) < 1.35) {
        const bDist = Math.sqrt(bDist2);
        const push = (0.55 - bDist) * 0.28 / Math.max(bDist, 0.04);
        b.vx -= bdX * push; b.vz -= bdZ * push;
      }
      // Corner flag LOD: skip idle wind matrix updates for distant flags when settled
      const wasActive = Math.abs(b.bx) + Math.abs(b.bz) + Math.abs(b.vx) + Math.abs(b.vz) >= 0.001;
      if (camFdSq > 1400 && bDist2 > 4.0 && !wasActive) continue;
      for (let ci = 0; ci < cows.length; ci++) {
        const cw = cows[ci];
        if (!cw || cw.dismissed || (cw.x > cornerNearX && cw.x < cornerFarX) || (cw.y > cornerNearY && cw.y < cornerFarY)) continue;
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
      _flagsDirtyV103 = true;
    }
    if (_flagsDirtyV103) fm.instanceMatrix.needsUpdate = true;
    if (pm && _polesDirtyV82) pm.instanceMatrix.needsUpdate = true;
  }
  // Камера: резкие кинематографичные склейки на событиях + стабильный deadzone-трекинг без качки туда-сюда
  if (typeof cbShowcase3DV87 !== 'undefined' && cbShowcase3DV87 && cbShowcase3DV87.active) {
    cbShowcase3DV87.updateCamera();
  } else if (!frozen) {
    const curCamIdx = clamp(Number(settings.cam) || 0, 0, CAMS.length - 1);
    // Keep throw-ins/outs (rule) in the same smooth broadcast camera group as play/ready/paused (NO hard cut on outs!)
    const camGroup = (state === 'play' || state === 'rule' || state === 'paused' || state === 'end' || (state === 'ready' && !introFull)) ? 'live' : state;
    let forceSnap = _camSnapNext || _lastCamStateV102 !== camGroup || _lastCamIdxV102 !== curCamIdx;
    _lastCamStateV102 = camGroup;
    _lastCamIdxV102 = curCamIdx;
    if (state !== 'goal') _lastGoalCutV102 = -1;
    if (state !== 'replay') _lastReplayCutV102 = -1;
    if (state !== 'ready') _lastIntroCutV102 = -1;

    if (state === 'menu') { const th = Math.sin(clock * 0.006) * 0.55; tP.set(Math.sin(th) * 11.5, 4.2, Math.cos(th) * 11.5); tL.set(-3.6, 1.1, 0); }
    else if (state === 'ready' && introFull && introT < 0) { ceremonyCam(); }
    else if (state === 'ready' && introFull) {
      const T = introT, I = INTRO; let px, py, pz, lx, ly, lz;
      const iCut = T < I.P1 ? 0 : T < I.P2 - 75 ? 1 : T < I.P2 + 35 ? 2 : T < I.P3 ? 3 : 4;
      if (_lastIntroCutV102 !== iCut) { _lastIntroCutV102 = iCut; forceSnap = true; }
      if (iCut === 0) { const k = ezs(T / I.P1); px = lerp(0, -3.2, k); py = lerp(11.8, 5.2, k); pz = lerp(10.8, 6.2, k); lx = 0; ly = 1.25; lz = lerp(-6.2, -8.5, k); }
      else if (iCut === 1) { const k = ezs((T - I.P1) / Math.max(1, I.P2 - 75 - I.P1)); px = lerp(-3.8, 3.8, k); py = 4.6; pz = 6.8; lx = lerp(-0.3, 0.3, k); ly = 1.2; lz = -1.6; }
      else if (iCut === 2) { px = 2.6; py = 3.4; pz = 5.4; lx = 0; ly = 1.5; lz = -0.2; }
      else if (iCut === 3) { px = 0; py = 14.5; pz = 13.8; lx = 0; ly = 0; lz = 0.3; }
      else { px = 0; py = 15.0; pz = 13.6; lx = 0; ly = 0; lz = 0.3; }
      tP.set(px * fieldVisualScale, py * (1 + 0.18 * (fieldVisualScale - 1)), pz * fieldVisualScale); tL.set(lx * fieldVisualScale, ly, lz * fieldVisualScale);
    }
    else if (state === 'outro') { tP.set(Math.sin(outroT * 0.004) * 4.5 * fieldVisualScale, (4.8 + Math.min(1, outroT / 300) * 1.4) * (1 + 0.20 * (fieldVisualScale - 1)), 11.4 * fieldVisualScale); tL.set(0, 1.1, 0); }
    else if (state === 'pens' && penCamFn) penCamFn(tP, tL);
    else if (state === 'goal') {
      const f = fieldVisualScale || 1;
      const gx = clamp(goalCamBX, -hx * 0.96, hx * 0.96);
      const gz = clamp(goalCamBZ, -hz * 0.58, hz * 0.58);
      const cx = celeb ? clamp(wx(celeb.x), -hx * f + 2.2, hx * f - 2.2) : gx * 0.85;
      const cz = celeb ? clamp(wz(celeb.y), -hz * f + 2.2, hz * f - 2.2) : gz;
      // 3 crisp hard-cut broadcast goal shots (zero swooping back and forth!)
      const gCut = goalT < 44 ? 0 : goalT < 126 ? 1 : 2;
      if (_lastGoalCutV102 !== gCut) { _lastGoalCutV102 = gCut; forceSnap = true; }
      if (gCut === 0) {
        // Shot 0: tight impact angle directly on the goal mouth & ball rippling the net
        const side = gx >= 0 ? -1 : 1;
        tP.set(clamp(gx + side * 6.4, -hx * f - 1.2, hx * f + 1.2), 4.6, clamp(gz + 8.6 * f, 4.2, hz * f + 2.6));
        tL.set(gx * 0.96, 1.0, gz * 0.82);
      } else if (gCut === 1) {
        // Shot 1: sharp close-up on scorer celebrating facing the south crowd
        const camSideX = cx >= 0 ? -1.4 : 1.4;
        tP.set(clamp(cx + camSideX, -hx * f + 0.5, hx * f - 0.5), 3.35, clamp(cz + 6.2, -hz * f + 3.2, hz * f + 2.6));
        tL.set(cx, 1.15, cz);
      } else {
        // Shot 2: wide celebratory huddle framing scorer + teammates + stands
        tP.set(clamp(cx * 0.85, -hx * f + 1.5, hx * f - 1.5), 5.6, clamp(cz + 10.6 * f, 4.8, hz * f + 3.6));
        tL.set(cx, 0.95, cz * 0.82);
      }
    }
    else if (state === 'replay') {
      const preset = (typeof replayCamState !== 'undefined' && replayCamState.preset) || 'auto';
      const prog = replayFrames && replayFrames.length > 1 ? replayIdx / (replayFrames.length - 1) : 0;
      const gSide = bX >= 0 ? 1 : -1;
      const rCut = preset !== 'auto' ? 10 : (prog < 0.52 ? 0 : 1);
      if (_lastReplayCutV102 !== rCut) { _lastReplayCutV102 = rCut; forceSnap = true; }
      if (preset === 'goal') {
        tP.set(gSide * (hx + 3.2), 2.55 * (1 + 0.12 * (fieldVisualScale - 1)), clamp(bZ * 0.45 + (bZ >= 0 ? -3.4 : 3.4), -7 * fieldVisualScale, 7 * fieldVisualScale));
        tL.set(bX * 0.88, 0.85, bZ * 0.65);
      } else if (preset === 'top') {
        tP.set(clamp(bX * 0.7, -12 * fieldVisualScale, 12 * fieldVisualScale), 15.5 * (1 + 0.2 * (fieldVisualScale - 1)), clamp(bZ * 0.55 + 4.2, -hz, hz + 6));
        tL.set(bX * 0.85, 0.3, bZ * 0.7);
      } else if (preset === 'close') {
        tP.set(clamp(bX - gSide * 4.4, -hx - 2, hx + 2), 2.15, clamp(bZ + 4.6, -hz - 1, hz + 4));
        tL.set(bX, 0.85, bZ);
      } else if (rCut === 0) {
        tP.set(clamp(bX * 0.65, -13 * fieldVisualScale, 13 * fieldVisualScale), 3.6 * (1 + 0.14 * (fieldVisualScale - 1)), clamp(bZ * 0.35 + 10.5 * fieldVisualScale, -hz + 1, hz + 7.5));
        tL.set(bX, 0.85, bZ * 0.5);
      } else {
        tP.set(gSide * (hx + 3.4), 2.75 * (1 + 0.12 * (fieldVisualScale - 1)), clamp(bZ * 0.55 + (bZ >= 0 ? -4.2 : 4.2), -7.5 * fieldVisualScale, 7.5 * fieldVisualScale));
        tL.set(bX * 0.85, 0.9, bZ * 0.65);
      }
    }
    let playTargetFov = Number(settings.cameraFov) || 50;
    if (_tunnelObjV83) _tunnelObjV83.visible = false;
    if (state === 'play' || state === 'ready' || state === 'rule' || state === 'paused' || state === 'end') {
      if (!(state === 'ready' && introFull)) {
        const camIdx = curCamIdx;
        const pFocus = players[0] && players[0].cow;
        const leadAlpha = 1 - Math.pow(0.92, dt);
        // Calm low-pass velocity lead prevents left-right camera whipsaw on quick passes/deflections
        camLeadX += (clamp(ball.vx * 0.22, -3.4, 3.4) - camLeadX) * leadAlpha;
        camLeadZ += (clamp(ball.vy * 0.14, -2.0, 2.0) - camLeadZ) * leadAlpha;
        const rigMod = window.CowballModules && window.CowballModules.cameraRig;
        if (rigMod && typeof rigMod.computePlayCameraTarget === 'function') {
          _camRigInV103.camIdx = camIdx;
          _camRigInV103.viewportW = window.innerWidth;
          _camRigInV103.viewportH = window.innerHeight;
          _camRigInV103.isTouch = IS_TOUCH;
          _camRigInV103.fieldScale = fieldVisualScale || 1;
          _camRigInV103.hx = hx;
          _camRigInV103.hz = hz;
          _camRigInV103.ballX = bX;
          _camRigInV103.ballZ = bZ;
          _camRigInV103.playerX = pFocus ? wx(pFocus.x) : bX;
          _camRigInV103.playerZ = pFocus ? wz(pFocus.y) : bZ;
          _camRigInV103.playerTeam = pFocus ? pFocus.team : 0;
          _camRigInV103.hasPlayer = !!(pFocus && state === 'play');
          _camRigInV103.leadX = camLeadX;
          _camRigInV103.leadZ = camLeadZ;
          _camRigInV103.heightPct = settings.cameraHeight;
          _camRigInV103.distPct = settings.cameraDistance;
          _camRigInV103.baseFov = settings.cameraFov || 50;
          const res = rigMod.computePlayCameraTarget(_camRigInV103);
          tP.set(res.px, res.py, res.pz);
          tL.set(res.lx, res.ly, res.lz);
          playTargetFov = res.wantFov;
          camF = res.camF;
        } else {
          const cm = CAMS[camIdx] || CAMS[0];
          const followK = camIdx === 0 ? 0.22 : 0.30;
          const limX = (camIdx === 0 ? 5.2 : 6.8) * fieldVisualScale;
          const tx = clamp((bX + camLeadX * (camIdx === 0 ? 0.10 : 0.14)) * followK, -limX, limX);
          tP.set(tx, cm[0] * camF * (settings.cameraHeight / 100), cm[1] * camF * (settings.cameraDistance / 100) * fieldVisualScale + 0.8);
          tL.set(tx * 0.82 + camLeadX * (camIdx === 0 ? 0.05 : 0.06), 0.15, clamp(0.15 + bZ * (camIdx === 0 ? 0.08 : 0.10) + camLeadZ * 0.06, -3.2, 3.4));
        }
      }
    }
    const clampBowlCam = v => {
      if (curCamIdx === 3 && state === 'play') return;
      if (state === 'goal') return;
      const f = fieldVisualScale || 1;
      const isCompactRim = IS_TOUCH || Math.min(window.innerWidth, window.innerHeight) <= 560;
      const padX = hx * f + 2.2, padZ = hz * f + (isCompactRim ? 3.2 : 1.8);
      const minRimY = (curCamIdx === 1 || isCompactRim) ? 7.4 : 9.4;
      if (v.z > padZ) v.y = Math.max(v.y, minRimY + Math.max(0, v.z - (padZ + 4.5)) * 0.58);
      if (v.z < -padZ) v.y = Math.max(v.y, 13.6);
      if (Math.abs(v.x) > padX) v.y = Math.max(v.y, minRimY + Math.max(0, Math.abs(v.x) - (padX + 4.5)) * 0.58);
    };
    clampBowlCam(tP);
    fovKick *= Math.pow(0.9, dt);
    const p0 = players[0], sprintFov = (state === 'play' && p0 && p0.input && p0.input.sprint && p0.stamina > 0.08) ? 1.8 : 0;
    const presetFovShift = state === 'goal' ? (_lastGoalCutV102 === 1 ? -6.0 : -2.5) : state === 'replay' ? -3.0 : 0;
    const baseTargetFov = (state === 'play' || state === 'ready' || state === 'rule') ? playTargetFov : (Number(settings.cameraFov) || 50);
    const wantFov = clamp(baseTargetFov + presetFovShift + fovKick + sprintFov, 35, 85);

    if (forceSnap) {
      // Instant hard cut strictly on dramatic broadcast transitions (preset change, goal shots, replay cut, intro shot)
      _camSnapNext = false;
      camPos.copy(tP);
      camLook.copy(tL);
      _camVelPV103.x = _camVelPV103.y = _camVelPV103.z = 0;
      _camVelLV103.x = _camVelLV103.y = _camVelLV103.z = 0;
      camLeadX = 0; camLeadZ = 0;
      syncScene._camRollV68 = 0;
      camera.fov = wantFov;
      camera.updateProjectionMatrix();
    } else {
      // Silky critically-damped tracking (C1 continuous velocity, zero overshoot, zero deadzone stutter!)
      const rigSm = window.CowballModules && window.CowballModules.cameraRig;
      const smoothScale = clamp((settings.cameraSmooth || 100) / 100, 0.55, 1.85);
      const stPos = (state === 'rule' ? 0.52 : curCamIdx === 0 ? 0.46 : curCamIdx === 3 ? 0.18 : 0.34) * smoothScale;
      const stLook = (state === 'rule' ? 0.42 : curCamIdx === 0 ? 0.38 : curCamIdx === 3 ? 0.15 : 0.28) * smoothScale;
      const dtSec = clamp(dt / 60, 0.001, 0.08);
      if (rigSm && typeof rigSm.stepSmoothAxis === 'function') {
        const maxSpd = state === 'rule' ? 16 : curCamIdx === 3 ? 28 : 19;
        rigSm.stepSmoothAxis(camPos.x, _camVelPV103.x, tP.x, stPos, maxSpd, dtSec, _smOutV103); camPos.x = _smOutV103.value; _camVelPV103.x = _smOutV103.velocity;
        rigSm.stepSmoothAxis(camPos.y, _camVelPV103.y, tP.y, stPos, maxSpd, dtSec, _smOutV103); camPos.y = _smOutV103.value; _camVelPV103.y = _smOutV103.velocity;
        rigSm.stepSmoothAxis(camPos.z, _camVelPV103.z, tP.z, stPos, maxSpd, dtSec, _smOutV103); camPos.z = _smOutV103.value; _camVelPV103.z = _smOutV103.velocity;
        rigSm.stepSmoothAxis(camLook.x, _camVelLV103.x, tL.x, stLook, maxSpd + 4, dtSec, _smOutV103); camLook.x = _smOutV103.value; _camVelLV103.x = _smOutV103.velocity;
        rigSm.stepSmoothAxis(camLook.y, _camVelLV103.y, tL.y, stLook, maxSpd + 4, dtSec, _smOutV103); camLook.y = _smOutV103.value; _camVelLV103.y = _smOutV103.velocity;
        rigSm.stepSmoothAxis(camLook.z, _camVelLV103.z, tL.z, stLook, maxSpd + 4, dtSec, _smOutV103); camLook.z = _smOutV103.value; _camVelLV103.z = _smOutV103.velocity;
      } else {
        const kk = 1 - Math.exp(-dtSec / Math.max(0.08, stPos * 0.55));
        camPos.lerp(tP, kk);
        camLook.lerp(tL, kk);
      }
      const nextFov = camera.fov + (wantFov - camera.fov) * (1 - Math.pow(0.86, dt));
      if (Math.abs(nextFov - camera.fov) > 0.025) { camera.fov = nextFov; camera.updateProjectionMatrix(); }
    }
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    // Eliminate seasick pan-roll wobble on broadcast views; keep subtle crisp lean only in Pro behind-player cam
    let wantRollV68 = 0;
    if (settings.realisticCamera && curCamIdx === 3 && state === 'play' && p0 && p0.cow) {
      wantRollV68 = clamp(-(p0.cow.turn || 0) * 0.065, -0.024, 0.024);
    }
    syncScene._camRollV68 = (syncScene._camRollV68 || 0) + (wantRollV68 - (syncScene._camRollV68 || 0)) * (1 - Math.pow(0.84, dt));
    if (Math.abs(syncScene._camRollV68) > 0.0003) camera.rotateZ(syncScene._camRollV68);
  }
  // v62: Flatbush + Frustum culling, rear-hemisphere occlusion и дистанционный LOD
  const engCull = window.CowballEngine;
  if (_stadiumSectorsV62.length && engCull) {
    const cpx = camera.position.x, cpz = camera.position.z, cfov = camera.fov || 50;
    const prevCull = syncScene._cullStateV90 || (syncScene._cullStateV90 = { x: 1e9, z: 1e9, fov: -1, tick: 0 });
    prevCull.tick++;
    const camMoved = Math.abs(cpx - prevCull.x) > 0.25 || Math.abs(cpz - prevCull.z) > 0.25 || Math.abs(cfov - prevCull.fov) > 0.5;
    if (camMoved || (prevCull.tick % 10) === 0) {
      prevCull.x = cpx; prevCull.z = cpz; prevCull.fov = cfov;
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
      const maxDist = 145;
      if (idx && idx.count === _stadiumSectorsV62.length && typeof engCull.evaluateSectorsBatch === 'function') {
        const cosHalfFov = Math.cos((cfov * Math.PI / 180) * 0.72);
        const res = engCull.evaluateSectorsBatch(idx, cpx, cpz, _camDirV62.x, _camDirV62.z, cosHalfFov, maxDist, _sectorBoxesV62, _frustumV62, _sectorVisV62, _sectorLodV62);
        culled = res.culledCount;
        for (let si = 0; si < _stadiumSectorsV62.length; si++) {
          const item = _stadiumSectorsV62[si];
          if (!item || !item.mesh) continue;
          const nextLod = Math.min(3, res.lod[si]);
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
  }
  // Animate seated/standing cheering crowd (zero cost once settled during normal play)
  if (typeof updateCrowdAnimV104 === 'function' && !frozen) updateCrowdAnimV104(dt);
  // Dynamic distance & quality-tier LOD for crowd spectators (cached key = zero per-frame allocation)
  if (crowdBodies && crowdInstData && crowdInstData.length) {
    const hBucket = Math.round(camera.position.y * 0.5);
    const cKey = `${hBucket}|${lodTierName}|${_autoLodTierV62}|${crowdInstData.length}|${IS_TOUCH ? 1 : 0}`;
    if (cKey !== _crowdLodKeyV103) {
      _crowdLodKeyV103 = cKey;
      const cLod = (lodModSync && typeof lodModSync.computeCrowdLodState === 'function')
        ? lodModSync.computeCrowdLodState(camera.position.y, lodTierName, _autoLodTierV62, crowdInstData.length, IS_TOUCH)
        : { count: crowdInstData.length, showHorns: _autoLodTierV62 < 2, showEars: _autoLodTierV62 < 2, showMuzzles: _autoLodTierV62 < 2, showScarves: _autoLodTierV62 < 3 };
      const fullCount = Math.min(crowdInstData.length, cLod.count);
      if (crowdBodies.count !== fullCount) crowdBodies.count = fullCount;
      if (typeof crowdPantsV104 !== 'undefined' && crowdPantsV104 && crowdPantsV104.count !== fullCount) crowdPantsV104.count = fullCount;
      if (crowdHeads && crowdHeads.count !== fullCount) crowdHeads.count = fullCount;
      if (crowdMuzzlesV24) {
        crowdMuzzlesV24.visible = cLod.showMuzzles;
        if (crowdMuzzlesV24.count !== fullCount) crowdMuzzlesV24.count = fullCount;
      }
      if (crowdHornsV24) {
        crowdHornsV24.visible = cLod.showHorns;
        if (crowdHornsV24.count !== fullCount) crowdHornsV24.count = fullCount;
      }
      if (crowdEarsV24) {
        crowdEarsV24.visible = cLod.showEars;
        if (crowdEarsV24.count !== fullCount) crowdEarsV24.count = fullCount;
      }
      // Sparse accessory meshes keep their compact buffer count — toggle visibility only!
      if (crowdScarvesV24) crowdScarvesV24.visible = cLod.showScarves;
      if (typeof crowdCapsV104 !== 'undefined' && crowdCapsV104) crowdCapsV104.visible = (cLod.showHorns || cLod.showEars);
      if (typeof crowdPopcornV104 !== 'undefined' && crowdPopcornV104) crowdPopcornV104.visible = cLod.showMuzzles;
      if (typeof crowdPopTopV104 !== 'undefined' && crowdPopTopV104) crowdPopTopV104.visible = cLod.showMuzzles;
      if (typeof crowdDrumsV104 !== 'undefined' && crowdDrumsV104) crowdDrumsV104.visible = cLod.showMuzzles;
      if (typeof crowdDrumTopV104 !== 'undefined' && crowdDrumTopV104) crowdDrumTopV104.visible = cLod.showMuzzles;
    }
  }
  updateNets(dt); updatePName();
  // экранные кнопки: кольца заряда и сил
  if (touchUIOn() && (state === 'play' || state === 'ready')) {
    const p = players[0]; if (p) {
      const kc = Math.round(p.charge * 100), sc = Math.round(p.stamina * 100);
      if (syncScene.kc !== kc) { const bk = _uiElV57('bKick'); if (bk) bk.style.setProperty('--p', kc); syncScene.kc = kc; }
      if (syncScene.sc !== sc) { const bs = _uiElV57('bSprint'); if (bs) bs.style.setProperty('--p', sc); syncScene.sc = sc; }
    }
  }
}


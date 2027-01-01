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
  const el = $('commentary'); if (!el) return;
  el.textContent = pick(arr); el.classList.add('on'); sayT = clock + 150;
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
  const f = flags || {};
  let tag = 'Удар';
  if (f.fire) tag = 'Сверхудар';
  else if (f.perfect) tag = 'Идеальный тайминг';
  else if (f.chip) tag = 'Переброс';
  else if (f.finesse) tag = 'Закрученный';
  else if (kmh >= 104) tag = 'Пушечный удар';
  return { kmh, meters, tag, notable: !!(f.fire || f.perfect) || kmh >= 98 || meters >= 22 };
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
  if (power >= 15.0 && c && c.ctrl) { hitstopT = Math.max(hitstopT, 2.2); fovKick = Math.max(fovKick, clamp((power - 11.5) * 0.48, 0, 3.2)); triggerHaptic(36); }
  if (kind === 'pass') {   // кому адресован пас (по направлению)
    if (c) c.mPasses = (c.mPasses || 0) + 1;
    let bm = null, bs = 0.88;
    for (let mi = 0; mi < cows.length; mi++) {
      const m = cows[mi];
      if (m === c || m.team !== c.team || m.role === 'gk' || m.dismissed) continue;
      const mx = m.x - c.x, my = m.y - c.y, d = Math.hypot(mx, my);
      if (d < 40 || d > 650) continue;
      const q = (mx * dx + my * dy) / d;
      if (q > bs) { bs = q; bm = m; }
    }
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
    const invD = 1 / Math.max(1, d);
    const dot = (dx * ix + dy * iy) * invD;
    // FC-style stricter directional cone for human players so passes follow actual stick/WASD aim.
    if (c.ctrl && !isCross && dot < 0.14) continue;
    const forward = dx * inside * invD;
    let pressureSq = 999 * 999;
    for (let oi = 0; oi < cows.length; oi++) {
      const o = cows[oi];
      if (o.team !== c.team && o.role !== 'gk' && !o.dismissed) {
        const ox = o.x - m.x, oy = o.y - m.y;
        const od2 = ox * ox + oy * oy;
        if (od2 < pressureSq) pressureSq = od2;
      }
    }
    const openness = clamp(Math.sqrt(pressureSq) / 90, 0, 1);
    const laneClosed = isCross && settings.crossAvoidBlocks && laneBlocked(c, ball.x, ball.y, m.x, m.y, CR + 10);
    const inBox = Math.abs(goalX - m.x) < 230 && Math.abs(m.y - H / 2) < GH / 2 + 115;
    const sc = isCross
      ? (settings.crossAutoTarget ? (inBox ? 1.25 : 0) + Math.max(0, forward) * 0.55 + dot * 0.25 + openness * 0.65 - d / 1000
        : dot * 3.0 + forward * 0.45 + openness * 0.35 - d / 800) - (laneClosed ? 0.75 : 0)
      : (isThrough || isLobThrough)
        ? dot * 4.2 + Math.max(0, forward) * 1.1 + openness * 0.6 - d / (isLobThrough ? 1050 : 800)
        : dot * 4.4 + forward * 0.35 + openness * 0.4 - d / 700;
    if (sc > bestScore) { bestScore = sc; best = m; }
  }
  return best;
}
function doPass(c, ax, ay, lobReq, isCross, isThrough, isLobThrough, passCharge, drivenPass) {
  if (!c) return null;
  const distance = dBall(c);
  const ownsBall = canPassFrom(c);
  if (!ownsBall || (ball.holder && ball.holder !== c)) return null;
  const pScale = typeof passCharge === 'number' ? lerp(0.72, 1.32, clamp(passCharge, 0, 1)) : 1.0;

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
    const freePow = (isLobThrough ? 11.4 : lobReq ? 10 : isThrough ? 9.8 : drivenPass ? 13.4 : 7.8) * pScale;
    kickBall(c, ix, iy, freePow, 'pass', isLobThrough ? 0.19 : lobReq ? 0.17 : 0, undefined, isLobThrough ? -0.019 : undefined);
    stats.pass[c.team]++; recordPassStreakV63(c.team); return null;
  }
  // Lead the receiver slightly so a moving pass meets them in stride (extra lead on through-balls & lobbed through balls).
  const d0 = Math.hypot(best.x - ball.x, best.y - ball.y), tf = d0 / Math.max(3, passPower(d0) * 0.75 * pScale);
  const lead = isCross ? (settings.crossLead ? 1.05 : 0) : (isLobThrough ? 1.78 : isThrough ? 1.62 : 0.74);
  const throughBias = isLobThrough ? inside * 58 : isThrough ? inside * 38 : 0;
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
    kickBall(c, dx, dy, clamp(dist * 0.90 / (2 * vh / 0.0105), 6.5, 16.5) * thrMul * lerp(0.85, 1.15, clamp(passCharge || 0.5, 0, 1)), 'pass', vh, undefined, -0.019);
  } else if (lobReq || (!c.ctrl && dist > 240 && blocked)) {
    const vh = clamp(0.09 + dist * 0.00022, 0.12, 0.2);
    kickBall(c, dx, dy, clamp(dist * 0.92 / (2 * vh / 0.0105), 5, 15), 'pass', vh);
  } else {
    const basePow = passPower(dist) * (drivenPass ? 1.38 : isThrough ? 1.14 * thrMul : 1) * (c.ctrl ? pScale : 1);
    kickBall(c, dx, dy, clamp(basePow, 4.8, 19.5), 'pass', drivenPass ? 0.015 : 0);
  }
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
  SFX.kick(0.3, sPan(ball.x));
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
function dribbleDir(c, inside, goalX, out) {   // ведение: использует многопоточный пул Web Worker или выбирает безопасный коридор
  const dst = out || _dribDirTmpV74;
  const eng = window.CowballEngine;
  if (cows.length >= 2 && eng && eng.tacticalWorker && c._idxV72 !== undefined) {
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
  if (mine && c.role !== 'gk' && c.role !== 'df' && cows.length >= 2 && eng && eng.tacticalWorker && c._idxV72 !== undefined) {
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
  const wetSlip = 0;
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


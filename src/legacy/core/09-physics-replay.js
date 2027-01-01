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
  // Slightly wider physical clearance matching the smooth sculpted cow body so models never clip into each other
  const mCow = CR * 2.08, mCowSq = mCow * mCow;
  const cRad = mCow + 6;
  const runoffX = Math.max(CR * 3, 70 * fieldVisualScale), runoffY = Math.max(CR * 3, 55 * fieldVisualScale);
  const clampCowBounds = c => {
    c.x = clamp(c.x, FX - runoffX, FX + FW + runoffX);
    c.y = clamp(c.y, FY - runoffY, FY + FH + runoffY);
    if (matchCfg && matchCfg.customMode === 'foottennis') {
      c.x = clamp(c.x, c.team === 0 ? FX : W / 2 + CR + 4, c.team === 0 ? W / 2 - CR - 4 : FX + FW);
    }
    // Push cows cleanly around the 4 cylindrical goalposts so bodies never clip into the frame
    const postR = CR + 5.5, postRSq = postR * postR;
    for (let s = 0; s < 4; s++) {
      const px = s & 1 ? FX + FW : FX, py = H / 2 + (s & 2 ? GH / 2 : -GH / 2);
      const pdx = c.x - px, pdy = c.y - py, pd2 = pdx * pdx + pdy * pdy;
      if (pd2 < postRSq && pd2 > 1e-6) {
        const pd = Math.sqrt(pd2);
        c.x = px + (pdx / pd) * postR;
        c.y = py + (pdy / pd) * postR;
      }
    }
  };
  const handleBodyPair = (a, b, applyImpulse) => {
    if (a.dismissed || b.dismissed) return;
    let dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
    if (d2 >= mCowSq) return;
    let d, nx, ny;
    if (d2 <= 1e-6) {
      // Deterministic tie-breaker when two cows overlap at the exact same point
      const ang = ((a.id || 0) - (b.id || 0) + 1) * 2.399963;
      nx = Math.cos(ang); ny = Math.sin(ang); d = 0.001;
    } else {
      d = Math.sqrt(d2); nx = dx / d; ny = dy / d;
    }
    if (applyImpulse) {
      const rvx = b.vx - a.vx, rvy = b.vy - a.vy, vn = rvx * nx + rvy * ny, relSpd = Math.sqrt(rvx * rvx + rvy * rvy);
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
      }
    }
    const p = (mCow - d) * 0.5;
    a.x -= nx * p; a.y -= ny * p;
    b.x += nx * p; b.y += ny * p;
  };
  // 3 iterative positional solver passes guarantee zero overlapping cows even in dense scrambles
  for (let pass = 0; pass < 3; pass++) {
    const applyImp = pass === 0;
    for (let i = 0; i < cows.length; i++) {
      const a = cows[i];
      if (!a || a.dismissed) continue;
      if (useGrid && pass === 0) {
        const nList = eng.queryNearbyEntities(a.x, a.y, cRad, _nearbyQueryBufV62);
        for (let ni = 0; ni < nList.length; ni++) { const j = nList[ni]; if (j > i) handleBodyPair(a, cows[j], applyImp); }
      } else {
        for (let j = i + 1; j < cows.length; j++) handleBodyPair(a, cows[j], applyImp);
      }
    }
    for (let i = 0; i < cows.length; i++) { if (cows[i] && !cows[i].dismissed) clampCowBounds(cows[i]); }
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
      SFX.post(sPan(ball.x)); say('post'); hitstopT = Math.max(hitstopT, 2.4); ball.hitSquash = 0.26;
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
        const wantReach = CR + BR + (c.shieldT > 0 ? -1.5 : agileD ? 0.5 : sprD ? 15 : 3.5);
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
  const wetNowB = 0;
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
    }
  } else {
    const fG = Math.pow(0.975, dt);
    ball.vx *= fG; ball.vy *= fG;
    if ((ball.h || 0) > 0 || ball.vh) {
      ball.vh = (ball.vh || 0) - (settings.mutLowGrav ? 0.0052 : 0.0105) * dt;
      ball.h = Math.max(0, (ball.h || 0) + ball.vh * dt);
      if (ball.h <= 0) ball.vh = ball.vh < -0.06 ? -ball.vh * 0.6 : 0;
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
    _surfV70.wetness = 0;
    _surfV70.snow = (curEnv && curEnv.weather === 'snow') || settings.stadium === 'winter';
    _surfV70.agile = (c.agileT || 0) > 0;
    _surfV70.jockey = (c.jockeyT || 0) > 0;
    const nextV = physMv.moveVelocitySurface(c.vx, c.vy, targetVx, targetVy, _surfV70, dt, _physVelV63);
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
  if (typeof snapCamNowV102 === 'function') snapCamNowV102();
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
const _RESTART_HINTS_V99 = {
  corner: 'Угловой: стик + НАВЕС / ПАС / УДАР',
  throwin: 'Вбрасывание: стик + ПАС',
  goalkick: 'От ворот: стик + ПАС / УДАР'
};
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
    if (matchWindV56 && matchWindV56.speed > 1.2) {
      t += `<span class="chip chip-wind">💨 ${Math.round(matchWindV56.speed)} м/с ${matchWindV56.arrow}</span>`;
    }
    if (dynWeatherV70.active || curEnv.weather !== 'clear') {
      const wTag = curEnv.weather === 'rain' ? '🌧 Дождь' : curEnv.weather === 'snow' ? '❄ Снег' : curEnv.weather === 'fog' ? '🌫 Туман' : '☀ Ясно';
      t += `<span class="chip chip-wind">${wTag}${dynWeatherV70.active ? ' · дин.' : ''}</span>`;
    }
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
  if (state === 'play' && clock < _shotChipUntilV81 && ball._shotMetaV81) {
    const sm = ball._shotMetaV81;
    t += `<span class="chip chip-tac-live on">⚡ ${cbEsc(sm.tag)} · ${sm.kmh} км/ч (${sm.meters} м)</span>`;
  }
  if (chipTxt !== t) {
    chipTxt = t;
    if (elChips) elChips.innerHTML = t;
  }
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
  replayIdx = 0; bannerEl().innerHTML = ''; clearFx();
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
    c.x = lerp(a[k], b[k], t);
    c.y = lerp(a[k + 1], b[k + 1], t);
    c.vx = lerp(a[k + 2], b[k + 2], t);
    c.vy = lerp(a[k + 3], b[k + 3], t);
    const da = b[k + 4] - a[k + 4];
    const shortestDa = typeof wrapAngleFast === 'function' ? wrapAngleFast(da) : Math.atan2(Math.sin(da), Math.cos(da));
    c.ang = a[k + 4] + shortestDa * t;
    k += 5;
  }
  if (k + 4 < a.length && k + 4 < b.length) {
    ball.x = lerp(a[k], b[k], t);
    ball.y = lerp(a[k + 1], b[k + 1], t);
    ball.vx = lerp(a[k + 2], b[k + 2], t);
    ball.vy = lerp(a[k + 3], b[k + 3], t);
    ball.h = lerp(a[k + 4] || 0, b[k + 4] || 0, t);
  }
  const scEl = _uiElV57('replayScrubV57'), tmEl = _uiElV57('replayTimeV57');
  if (scEl && document.activeElement !== scEl) { scEl.max = String(Math.max(1, replayFrames.length - 1)); scEl.value = String(Math.round(replayIdx)); }
  if (tmEl) tmEl.textContent = (replayIdx * 2 / 60).toFixed(1) + 'с';
}
function endReplay() {
  const rt = $('replayTag'); if (rt) rt.classList.add('hide');
  if (_externalReplayV72) {
    _externalReplayV72 = false;
    if (_externalReturnToV72 === 'end') { setState('end'); setScreen('end'); applyUIState(); return; }
    goHome(); return;
  }
  if (state === 'replay' && matchCfg._highlightReview) { matchCfg._highlightReview = false; setState('end'); setScreen('end'); applyUIState(); return; }
  afterGoal();
}
const _nullBannerV116 = { innerHTML: '', textContent: '', style: {}, classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } } };
const bannerEl = () => _uiElV57('banner') || _nullBannerV116;


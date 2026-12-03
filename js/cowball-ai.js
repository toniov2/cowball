/* Cowball AI helpers: zero-alloc route scoring for dribbling, half-space off-ball runs, and compact defensive shifting. */
(function (global) {
  'use strict';
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const DRIBBLE_OFFSETS = [0, -0.2, 0.2, -0.42, 0.42, -0.68, 0.68, -0.94, 0.94, -1.2, 1.2];
  const RUN_LANES = [
    [115, -0.44],
    [115, 0.44],
    [145, -0.24],
    [145, 0.24],
    [82, -0.78],
    [82, 0.78],
    [168, 0.0],
    [55, -0.52],
    [55, 0.52],
  ];

  const _dribbleOut = { x: 0, y: 0 };
  const _runOut = { x: 0, y: 0 };
  const _shiftOut = { x: 0, y: 0 };

  function chooseDribbleHeading(input) {
    if (!input || !Array.isArray(input.opponents)) return null;
    const { x, y, goalX, goalY, left, right, top, bottom } = input;
    const opponents = input.opponents;
    const oppLen = opponents.length;
    const step = 76;
    const base = Math.atan2(goalY - y, goalX - x);
    const gx0 = goalX - x, gy0 = goalY - y;
    const beforeGoal = Math.sqrt(gx0 * gx0 + gy0 * gy0);
    const eng = global.CowballEngine;
    const hasCtrlSample = !!(eng && typeof eng.samplePitchControl === 'function');
    const teamSign = input.team === 1 ? -1 : 1;
    let bestX = 0, bestY = 0, hasBest = false, bestScore = -Infinity;

    for (let k = 0; k < DRIBBLE_OFFSETS.length; k++) {
      const off = DRIBBLE_OFFSETS[k];
      const angle = base + off, dx = Math.cos(angle), dy = Math.sin(angle);
      const px = x + dx * step, py = y + dy * step;
      const gxp = goalX - px, gyp = goalY - py;
      const afterGoal = Math.sqrt(gxp * gxp + gyp * gyp);
      const progress = (beforeGoal - afterGoal) / step;
      let nearest = 999, blocked = false, pressureAhead = 0;
      for (let i = 0; i < oppLen; i++) {
        const o = opponents[i];
        if (!o || !Number.isFinite(o.x) || !Number.isFinite(o.y)) continue;
        const ex = o.x - px, ey = o.y - py;
        const distEndSq = ex * ex + ey * ey;
        if (distEndSq < nearest * nearest) nearest = Math.sqrt(distEndSq);
        const t = clamp(((o.x - x) * dx + (o.y - y) * dy) / step, 0, 1);
        const lx = x + dx * step * t - o.x, ly = y + dy * step * t - o.y;
        const nearLaneSq = lx * lx + ly * ly;
        const blkR = o.role === 'gk' ? 20 : 31;
        if (t > 0.08 && t < 0.98 && nearLaneSq < blkR * blkR) blocked = true;
        if (t > 0.15 && t < 0.8 && nearLaneSq < 3025) pressureAhead += (55 - Math.sqrt(nearLaneSq)) / 55;
      }
      let edgePenalty = 0;
      const edge = 36;
      if (py < top + edge) edgePenalty += ((top + edge - py) / edge) * 0.85;
      if (py > bottom - edge) edgePenalty += ((py - (bottom - edge)) / edge) * 0.85;
      if (px < left + 25 || px > right - 25) edgePenalty += Math.abs(py - goalY) > 62 ? 0.55 : 0.25;
      const openness = clamp(nearest / 120, 0, 1);
      let zoneBonus = 0;
      if (hasCtrlSample) {
        zoneBonus = clamp(eng.samplePitchControl(px, py) * teamSign * 0.14, -0.18, 0.22);
      }
      const score = progress * 1.12 + openness * 0.64 + zoneBonus - (blocked ? 1.25 : 0) - Math.min(0.85, pressureAhead * 0.32) - edgePenalty - Math.abs(off) * 0.11;
      if (score > bestScore) {
        bestScore = score;
        bestX = dx;
        bestY = dy;
        hasBest = true;
      }
    }
    if (!hasBest) return null;
    _dribbleOut.x = bestX;
    _dribbleOut.y = bestY;
    return _dribbleOut;
  }

  function chooseOffBallRun(input, out) {
    if (!input) return null;
    const dst = out || _runOut;
    const inside = input.team === 1 ? -1 : 1;
    const goalX = input.goalX;
    const goalY = input.goalY;
    const ballX = input.ballX;
    const ballY = input.ballY;
    const homeY = Number.isFinite(input.homeY) ? input.homeY : goalY;
    const halfSpan = Math.max(80, (input.bottom - input.top) * 0.5);
    const opponents = Array.isArray(input.opponents) ? input.opponents : null;
    const oppLen = opponents ? opponents.length : 0;
    const hasOffLine = Number.isFinite(input.oppLineX);
    const maxSafeX = hasOffLine
      ? (inside > 0 ? Math.min(input.right - 22, input.oppLineX - 8) : Math.max(input.left + 22, input.oppLineX + 8))
      : (inside > 0 ? input.right - 26 : input.left + 26);

    let bestX = clamp(ballX + inside * 95, input.left + 24, input.right - 24);
    let bestY = clamp(homeY, input.top + 24, input.bottom - 24);
    let bestScore = -Infinity;

    for (let i = 0; i < RUN_LANES.length; i++) {
      const fwd = RUN_LANES[i][0];
      const latRatio = RUN_LANES[i][1];
      let px = ballX + inside * fwd;
      if (inside > 0) px = Math.min(px, maxSafeX);
      else px = Math.max(px, maxSafeX);
      px = clamp(px, input.left + 26, input.right - 26);

      // Bias toward half-spaces relative to goal center while keeping team width balance.
      const baseLaneY = goalY + latRatio * halfSpan * 0.82;
      const py = clamp(baseLaneY * 0.68 + homeY * 0.32, input.top + 26, input.bottom - 26);

      // Distance from defender markers & passing lane openness.
      let minOppSq = 999 * 999;
      let laneBlocked = false;
      const lx = px - ballX, ly = py - ballY;
      const l2 = lx * lx + ly * ly || 1;
      for (let oi = 0; oi < oppLen; oi++) {
        const o = opponents[oi];
        if (!o || o.role === 'gk') continue;
        const odx = o.x - px, ody = o.y - py;
        const dSq = odx * odx + ody * ody;
        if (dSq < minOppSq) minOppSq = dSq;
        if (!laneBlocked) {
          const t = clamp(((o.x - ballX) * lx + (o.y - ballY) * ly) / l2, 0, 1);
          if (t > 0.1 && t < 0.94) {
            const bx = ballX + lx * t - o.x, by = ballY + ly * t - o.y;
            if (bx * bx + by * by < 676) laneBlocked = true;
          }
        }
      }
      const minOpp = Math.sqrt(minOppSq);
      const gx = goalX - px, gy = goalY - py;
      const dGoal = Math.sqrt(gx * gx + gy * gy);
      const halfSpaceBonus = (Math.abs(py - goalY) > halfSpan * 0.18 && Math.abs(py - goalY) < halfSpan * 0.62) ? 0.35 : 0;
      const behindLineBonus = hasOffLine && ((inside > 0 && px >= input.oppLineX - 24) || (inside < 0 && px <= input.oppLineX + 24)) ? 0.32 : 0;
      const stretchFromBall = Math.abs(py - ballY) > 48 ? 0.25 : -0.15;
      const rolePush = input.role === 'fw' ? 0.25 : 0.08;
      const tx = px - input.x, ty = py - input.y;
      const travelCost = Math.sqrt(tx * tx + ty * ty) * 0.0022;
      const score =
        clamp(minOpp / 110, 0, 1.2) * 0.85 +
        halfSpaceBonus +
        behindLineBonus +
        stretchFromBall +
        rolePush -
        dGoal * 0.0014 -
        travelCost -
        (laneBlocked ? 0.52 : 0);

      if (score > bestScore) {
        bestScore = score;
        bestX = px;
        bestY = py;
      }
    }

    dst.x = bestX;
    dst.y = bestY;
    return dst;
  }

  function chooseDefensiveShift(input, out) {
    if (!input) return null;
    const dst = out || _shiftOut;
    const inside = input.team === 1 ? -1 : 1;
    const ownGoalX = input.ownGoalX;
    const goalY = input.goalY;
    const ballX = input.ballX;
    const ballY = input.ballY;
    const homeY = Number.isFinite(input.homeY) ? input.homeY : goalY;

    // Ball-side horizontal compactness.
    const compactK = input.role === 'df' ? 0.42 : input.role === 'mf' ? 0.36 : 0.24;
    let ty = homeY * (1 - compactK) + ballY * compactK;

    // Guard the central cutback zone when opponent attacks deep on the wing.
    const ballToOwnGoal = Math.abs(ballX - ownGoalX);
    const wideAttack = Math.abs(ballY - goalY) > (input.bottom - input.top) * 0.26;
    if (ballToOwnGoal < 230 && wideAttack && input.role !== 'fw') {
      const cutbackY = goalY + (ballY > goalY ? 18 : -18);
      ty = ty * 0.55 + cutbackY * 0.45;
    }

    let depthFromOwn = Math.max(46, Math.abs(ballX - ownGoalX) - (input.role === 'df' ? 92 : input.role === 'mf' ? 54 : 18));
    if (input.trapActive) {
      depthFromOwn += input.role === 'df' ? 68 : 42;
    } else if (input.pressActive) {
      depthFromOwn += 52;
      ty = ty * 0.72 + ballY * 0.28;
    }

    const tx = clamp(ownGoalX + inside * depthFromOwn, input.left + 26, input.right - 26);
    dst.x = tx;
    dst.y = clamp(ty, input.top + 26, input.bottom - 26);
    return dst;
  }

  global.CowballAIV47 = Object.freeze({ chooseDribbleHeading, chooseOffBallRun, chooseDefensiveShift });
})(window);

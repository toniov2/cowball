/* Cowball AI helpers */
(function (global) {
  'use strict';
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const DRIBBLE_OFFSETS = [0, -0.2, 0.2, -0.42, 0.42, -0.68, 0.68, -0.94, 0.94, -1.2, 1.2];
  const RUN_LANES = [
    [115, -0.44], [115, 0.44], [145, -0.24], [145, 0.24],
    [82, -0.78], [82, 0.78], [168, 0], [55, -0.52], [55, 0.52]
  ];
  const _dribbleOut = { x: 0, y: 0 };
  const _runOut = { x: 0, y: 0 };
  const _shiftOut = { x: 0, y: 0 };

  function chooseDribbleHeading(input) {
    if (!input || !Array.isArray(input.opponents)) return null;
    const { x, y, goalX, goalY, left, right, top, bottom, opponents } = input;
    const step = 76;
    const base = Math.atan2(goalY - y, goalX - x);
    const beforeGoal = Math.hypot(goalX - x, goalY - y);
    const eng = global.CowballEngine;
    const hasCtrl = !!(eng && typeof eng.samplePitchControl === 'function');
    const teamSign = input.team === 1 ? -1 : 1;
    let bestX = 0, bestY = 0, hasBest = false, bestScore = -Infinity;

    for (let k = 0; k < DRIBBLE_OFFSETS.length; k++) {
      const off = DRIBBLE_OFFSETS[k];
      const a = base + off;
      const dx = Math.cos(a), dy = Math.sin(a);
      const px = x + dx * step, py = y + dy * step;
      const progress = (beforeGoal - Math.hypot(goalX - px, goalY - py)) / step;

      let nearestSq = 999 * 999, blocked = false, pressureAhead = 0;
      for (let i = 0; i < opponents.length; i++) {
        const o = opponents[i];
        if (!o || !Number.isFinite(o.x) || !Number.isFinite(o.y)) continue;
        const ex = o.x - px, ey = o.y - py;
        const endSq = ex * ex + ey * ey;
        if (endSq < nearestSq) nearestSq = endSq;

        const t = clamp(((o.x - x) * dx + (o.y - y) * dy) / step, 0, 1);
        const lx = x + dx * step * t - o.x;
        const ly = y + dy * step * t - o.y;
        const sq = lx * lx + ly * ly;
        const br = o.role === 'gk' ? 20 : 31;
        if (t > 0.08 && t < 0.98 && sq < br * br) blocked = true;
        if (t > 0.15 && t < 0.8 && sq < 3025) pressureAhead += (55 - Math.sqrt(sq)) / 55;
      }

      let edge = 0;
      if (py < top + 36) edge += ((top + 36 - py) / 36) * 0.85;
      if (py > bottom - 36) edge += ((py - (bottom - 36)) / 36) * 0.85;
      if (px < left + 25 || px > right - 25) edge += Math.abs(py - goalY) > 62 ? 0.55 : 0.25;

      const zone = hasCtrl ? clamp(eng.samplePitchControl(px, py) * teamSign * 0.14, -0.18, 0.22) : 0;
      const openFactor = clamp(Math.sqrt(nearestSq) / 120, 0, 1);
      const score = progress * 1.12 + openFactor * 0.64 + zone
        - (blocked ? 1.25 : 0)
        - Math.min(0.85, pressureAhead * 0.32)
        - edge
        - Math.abs(off) * 0.11;

      if (score > bestScore) { bestScore = score; bestX = dx; bestY = dy; hasBest = true; }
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
    const { goalX, goalY, ballX, ballY, left, right, top, bottom } = input;
    const homeY = Number.isFinite(input.homeY) ? input.homeY : goalY;
    const halfSpan = Math.max(80, (bottom - top) * 0.5);
    const opps = Array.isArray(input.opponents) ? input.opponents : [];
    const hasOff = Number.isFinite(input.oppLineX);
    const maxSafeX = hasOff
      ? (inside > 0 ? Math.min(right - 22, input.oppLineX - 8) : Math.max(left + 22, input.oppLineX + 8))
      : (inside > 0 ? right - 26 : left + 26);

    let bestX = clamp(ballX + inside * 95, left + 24, right - 24);
    let bestY = clamp(homeY, top + 24, bottom - 24);
    let bestScore = -Infinity;
    const roleBonus = input.role === 'fw' ? 0.25 : 0.08;

    for (let i = 0; i < RUN_LANES.length; i++) {
      const lane = RUN_LANES[i];
      let px = ballX + inside * lane[0];
      px = clamp(inside > 0 ? Math.min(px, maxSafeX) : Math.max(px, maxSafeX), left + 26, right - 26);
      const py = clamp((goalY + lane[1] * halfSpan * 0.82) * 0.68 + homeY * 0.32, top + 26, bottom - 26);

      const lx = px - ballX, ly = py - ballY, invL2 = 1 / (lx * lx + ly * ly || 1);
      let minSq = 999 * 999, blk = false;
      for (let oi = 0; oi < opps.length; oi++) {
        const o = opps[oi];
        if (!o || o.role === 'gk') continue;
        const ox = o.x - px, oy = o.y - py;
        const sq = ox * ox + oy * oy;
        if (sq < minSq) minSq = sq;
        if (!blk) {
          const t = clamp(((o.x - ballX) * lx + (o.y - ballY) * ly) * invL2, 0, 1);
          if (t > 0.1 && t < 0.94) {
            const bx = ballX + lx * t - o.x, by = ballY + ly * t - o.y;
            if (bx * bx + by * by < 676) blk = true;
          }
        }
      }

      const dyGoal = Math.abs(py - goalY);
      const hs = dyGoal > halfSpan * 0.18 && dyGoal < halfSpan * 0.62 ? 0.35 : 0;
      const beh = hasOff && ((inside > 0 && px >= input.oppLineX - 24) || (inside < 0 && px <= input.oppLineX + 24)) ? 0.32 : 0;
      const score = clamp(Math.sqrt(minSq) / 110, 0, 1.2) * 0.85
        + hs + beh
        + (Math.abs(py - ballY) > 48 ? 0.25 : -0.15)
        + roleBonus
        - Math.hypot(goalX - px, goalY - py) * 0.0014
        - Math.hypot(px - input.x, py - input.y) * 0.0022
        - (blk ? 0.52 : 0);

      if (score > bestScore) { bestScore = score; bestX = px; bestY = py; }
    }
    dst.x = bestX;
    dst.y = bestY;
    return dst;
  }

  function chooseDefensiveShift(input, out) {
    if (!input) return null;
    const dst = out || _shiftOut;
    const inside = input.team === 1 ? -1 : 1;
    const { ownGoalX, goalY, ballX, ballY, left, right, top, bottom, role } = input;
    const homeY = Number.isFinite(input.homeY) ? input.homeY : goalY;
    const ck = role === 'df' ? 0.42 : role === 'mf' ? 0.36 : 0.24;
    let ty = homeY * (1 - ck) + ballY * ck;
    if (Math.abs(ballX - ownGoalX) < 230 && Math.abs(ballY - goalY) > (bottom - top) * 0.26 && role !== 'fw') {
      ty = ty * 0.55 + (goalY + (ballY > goalY ? 18 : -18)) * 0.45;
    }
    let depth = Math.max(46, Math.abs(ballX - ownGoalX) - (role === 'df' ? 92 : role === 'mf' ? 54 : 18));
    if (input.trapActive) depth += role === 'df' ? 68 : 42;
    else if (input.pressActive) { depth += 52; ty = ty * 0.72 + ballY * 0.28; }
    dst.x = clamp(ownGoalX + inside * depth, left + 26, right - 26);
    dst.y = clamp(ty, top + 26, bottom - 26);
    return dst;
  }

  global.CowballAIV47 = Object.freeze({ chooseDribbleHeading, chooseOffBallRun, chooseDefensiveShift });
})(window);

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
  cows.forEach(c => { c.g.visible = false; });
  applyEnv(settings.tod, settings.weather); setState('pens'); Audio_.music.play('tour'); Audio_.crowd(0.5); resetInputs();
  ball.holder = null; ball.carrier = null; ball.fire = 0; ball.h = 0; updatePenHUD(); penUI(false, false, false, 'Серия пенальти');
}
function penBeginKick() {
  const s = pens.turn;
  cows.forEach(c => { c.g.visible = false; });
  pens.shooter = cows.find(c => c.team === s && c.role === 'fw'); pens.keeper = cows.find(c => c.team === 1 - s && c.role === 'gk');
  [pens.shooter, pens.keeper].forEach(c => { c.g.visible = true; c.vx = c.vy = 0; c.diveT = 0; c.kickAnim = 0; c.ragT = 0; c.ragMax = 26; c.ragDirX = 0; c.ragDirZ = 0; });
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
  cows.forEach(c => { c.g.visible = true; });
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
  const _mlElV86 = document.getElementById('cbMatchLoadV86');
  const showcaseOverlayV86 = !!((typeof cbShowcase3DV87 !== 'undefined' && cbShowcase3DV87 && cbShowcase3DV87.active) || (_mlElV86 && !_mlElV86.classList.contains('is-exit')));
  const inGame = !overlayScreen && !showcaseOverlayV86 && ['ready', 'play', 'goal', 'replay', 'paused', 'end', 'outro', 'rule'].indexOf(state) >= 0;
  if ($('hud')) $('hud').classList.toggle('hide', !inGame);
  if ($('penhud')) $('penhud').classList.toggle('hide', overlayScreen || showcaseOverlayV86 || state !== 'pens');
  if ($('penui')) $('penui').classList.toggle('hide', overlayScreen || showcaseOverlayV86 || state !== 'pens');
  if ($('tbtns')) $('tbtns').classList.toggle('hide', overlayScreen || showcaseOverlayV86 || !(touchUIOn() && ['play', 'ready', 'goal', 'pens', 'rule'].indexOf(state) >= 0 && !(state === 'ready' && introFull)));
  if ($('bCross')) $('bCross').disabled = !settings.crossEnabled;
  if ($('skipTag')) $('skipTag').classList.toggle('hide', overlayScreen || showcaseOverlayV86 || !((state === 'ready' && introFull) || state === 'outro'));
  if ($('replayTag')) $('replayTag').classList.toggle('hide', overlayScreen || showcaseOverlayV86 || state !== 'replay');
  const cinemaOn = !overlayScreen && !showcaseOverlayV86 && ((state === 'ready' && introFull) || state === 'goal' || state === 'replay' || state === 'outro' || (state === 'pens' && pens.phase === 'intro'));
  if ($('cbCinema')) $('cbCinema').classList.toggle('hide', !cinemaOn);
  if ($('fps')) $('fps').classList.toggle('hide', !settings.showFps);
  if (state === 'paused') renderPauseWeatherBtnV70();
  if (state !== 'play' && $('hint')) $('hint').style.display = 'none';
  if ($('rot')) $('rot').style.display = (window.innerHeight > window.innerWidth * 1.1 && state !== 'menu' && !overlayScreen) ? 'block' : 'none';
}
function enterMenuScene() {
  _opaqueMenuRendered = false;
  clearFx(); const _b = $('banner'); if (_b) _b.innerHTML = ''; setCenter(''); const _cm = $('commentary'); if (_cm) _cm.classList.remove('on'); const _rt = $('replayTag'); if (_rt) _rt.classList.add('hide');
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
  wEl.innerHTML = `<span class="fc27-stat"><b>${settings.wins}</b><em>побед</em></span><span class="fc27-dot" aria-hidden="true">·</span><span class="fc27-stat"><b>${settings.played}</b><em>матчей</em></span><span class="fc27-dot" aria-hidden="true">·</span><span class="fc27-stat"><b>${settings.goals}</b><em>голов</em></span><span class="fc27-dot" aria-hidden="true">·</span><span class="fc27-stat"><b>${cups}</b><em>кубков</em></span>`;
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
    { cat: 'club', a: 'openClubCreator', title: 'Создать клуб', sub: 'Эмблема, цвета и арена' },
    { cat: 'club', a: 'clubHub', title: 'Клуб и профиль', sub: 'Трофеи, форма и рекорды' },
    { cat: 'club', a: 'net', title: 'Игра по сети', sub: 'Онлайн-матч и рейтинг' },
    { cat: 'club', a: 'replayShareGoal', title: 'Повторы', sub: 'Код CBREP1 и загрузка' },
    { cat: 'club', a: 'settings', title: 'Настройки', sub: 'Игра, звук и кнопки' }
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
  const mvpHtml = mvpCow
    ? `<div class="mvpCardV57"><div class="mvpL"><div class="mvpTag">★ Игрок матча (MVP)</div>`
      + `<div class="mvpName">#${mvpCow.c.num || 10} ${cbEsc(mvpCow.c.pname || 'Игрок')} · ${cbEsc((mvpCow.c.team === 0 ? tA : tB).code)}</div>`
      + `<div class="mvpMeta">Голы: ${mvpCow.c.mGoals || 0} · Удары: ${mvpCow.c.mShots || 0} · Пасы: ${mvpCow.c.mPasses || 0}`
      + `${mvpCow.c.role === 'gk' ? ` · Сейвы: ${mvpCow.c.mSaves || 0}` : ` · Отборы: ${mvpCow.c.mSteals || 0}`}</div></div>`
      + `<div class="mvpScore">${mvpCow.rat.toFixed(1)}</div></div>`
    : '';
  const hlHtml = (matchHighlightsV56 && matchHighlightsV56.length)
    ? `<h3>Лучшие моменты матча</h3><div class="hlListV56">${matchHighlightsV56.map((h, i) => `<div class="hlCardV56"><div><b>${cbEsc(h.title)}</b><small>${cbEsc(h.sub)}</small></div><button class="mi" data-a="playHighlightV56" data-v="${i}">▶ Повтор</button></div>`).join('')}</div>`
    : '';
  const statRows = [
    ['Удары', st.shots[0], st.shots[1]],
    ['В створ', st.on[0], st.on[1]],
    ['xG (ожид. голы)', (st.xg ? st.xg[0] : 0).toFixed(2), (st.xg ? st.xg[1] : 0).toFixed(2)],
    ['Сейвы', st.saves[0], st.saves[1]],
    ['Передачи', st.pass[0], st.pass[1]],
    ['Серия пасов (макс)', st.bestStreak ? st.bestStreak[0] : 0, st.bestStreak ? st.bestStreak[1] : 0],
    ['Отборы', st.steals ? st.steals[0] : 0, st.steals ? st.steals[1] : 0],
    ['Навесы', st.cross[0], st.cross[1]],
    ['Владение', pa + '%', (100 - pa) + '%'],
    ['Бонусы', st.pick[0], st.pick[1]]
  ].map(([label, a, b]) => statRow(label, a, b)).join('');
  $('endBody').innerHTML = `<div class="et">Финальный свисток${cfg.comp ? ' · ' + comp.rounds[comp.cur].name : ''}</div>`
    + `<div class="es"><span class="b">${tA.code}</span>${sc[0]}<span>:</span>${sc[1]}<span class="r">${tB.code}</span></div>`
    + `<div class="er">${r}</div>${mvpHtml}<table class="stats">${statRows}</table>${hlHtml}`;
  const shareBtn = '<button class="mi" data-a="replayShareGoal">📤 Код повтора</button>';
  $('endBtns').innerHTML = (cfg.comp ? `<button class="mi pri" data-a="endnext">${needPens ? 'Серия пенальти' : 'Дальше'}</button>`
    : cfg.utManaged ? '<button class="mi pri" data-a="utReplay">Реванш клуба</button><button class="mi" data-a="utReturn">В Ultimate Team</button>'
    : '<button class="mi pri" data-a="restart">Реванш</button><button class="mi" data-a="tomenu">В меню</button>') + shareBtn;
  say(cfg.versus ? 'draw' : tie ? 'draw' : sc[0] > sc[1] ? 'win' : 'lose', true);
  setScreen('end');
  applyUIState();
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
    { k: 'uiAnim', label: 'Анимации интерфейса', opts: [['full','Полные'],['reduced','Уменьшенные'],['off','Выключены']] }] },
  { id: 'gfx', name: 'Графика', items: [
    { k: 'gfxNormalMap', label: 'Normal Mapping (карты нормалей)', opts: onoff },
    { k: 'gfxRoughnessMap', label: 'Roughness Map (карты шероховатости)', opts: onoff },
    { k: 'gfxShadows', label: 'Soft Directional Shadows (мягкие тени)', opts: onoff },
    { k: 'gfxAo', label: 'Ambient Occlusion (затенение углов)', opts: onoff },
    { k: 'gfxSss', label: 'Subsurface Scattering (просвечивание)', opts: onoff },
    { k: 'gfxVolumetricFog', label: 'Volumetric Fog (воздушная дымка)', opts: onoff },
    { k: 'gfxEmissiveBloom', label: 'Emissive Bloom (мягкое свечение)', opts: onoff },
    { k: 'gfxPlanarReflection', label: 'Planar Reflection (отражения воды и луж)', opts: onoff },
    { k: 'gfxWaterCaustics', label: 'Water Caustics (блики и каустика)', opts: onoff }
  ] },
  { id: 'snd', name: 'Звук', items: [
    { k: 'vMaster', label: 'Общая громкость', type: 'slider', min: 0, max: 100, fmt: v => v + '%' }, { k: 'vMusic', label: 'Музыка', type: 'slider', min: 0, max: 100, fmt: v => v + '%' },
    { k: 'vSfx', label: 'Эффекты', type: 'slider', min: 0, max: 100, fmt: v => v + '%' }, { k: 'vCrowd', label: 'Трибуны', type: 'slider', min: 0, max: 100, fmt: v => v + '%' }] },
  { id: 'music', name: 'Музыка', items: [
    { k: 'musicEnabled', label: 'Музыка включена', opts: onoff },
    { k: 'musicMenu', label: 'Трек главного меню', opts: MUSIC_OPTIONS.menu },
    { k: 'musicTour', label: 'Трек турнира', opts: MUSIC_OPTIONS.tour },
    { k: 'musicMatch', label: 'Тема выхода команд', opts: MUSIC_OPTIONS.match }
  ] },
  { id: 'performance', name: 'Производительность', items: [
    { k: 'showFps', label: 'FPS и время кадра', opts: onoff },
    { k: 'fpsCap', label: 'Лимит кадров', opts: [[0,'Макс. (VSync)'],[60,'60 FPS'],[90,'90 FPS'],[120,'120 FPS'],[45,'45 FPS'],[30,'30 FPS']] }] },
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
  if (tab.id === 'gfx') {
    const pm = window.CowballModules && window.CowballModules.proceduralMaterials;
    const list = (pm && Array.isArray(pm.GRAPHICS_PIPELINE_FEATURES)) ? pm.GRAPHICS_PIPELINE_FEATURES : [];
    if (list.length) {
      const renderGroup = (title, hint, items) => {
        if (!items.length) return '';
        const rows = items.map(f => {
          const isToggle = f.implemented && !f.lockedOn && f.key;
          if (isToggle) {
            const cur = settings[f.key] !== false;
            return `<div class="opt gfx-row gfx-live"><div><span>${f.label}</span><small class="gfx-desc">${f.desc}</small></div><div class="sg"><button data-a="setopt" data-k="${f.key}" data-i="0" class="${cur ? 'on' : ''}">Вкл</button><button data-a="setopt" data-k="${f.key}" data-i="1" class="${!cur ? 'on' : ''}">Выкл</button></div></div>`;
          }
          const badge = f.lockedOn
            ? (f.implemented ? 'Вкл · всегда' : `Скоро · Этап ${f.stage}`)
            : `Скоро · Этап ${f.stage}`;
          const cls = f.lockedOn && f.implemented ? 'gfx-state-locked' : 'gfx-state-plan';
          return `<div class="opt gfx-row ${f.implemented ? 'gfx-locked' : 'gfx-plan'}"><div><span>${f.label}</span><small class="gfx-desc">${f.desc}</small></div><span class="${cls}">${f.lockedOn ? '🔒 ' : ''}${badge}</span></div>`;
        }).join('');
        return `<div class="gfx-sec-head"><b>${title}</b><small>${hint}</small></div>${rows}`;
      };
      const baseLocked = list.filter(f => f.lockedOn);
      const toggleable = list.filter(f => !f.lockedOn);
      h = renderGroup('Базовая картинка (нельзя отключить)', 'Основа читаемого поля и чёткого света на любом устройстве.', baseLocked)
        + renderGroup('Переключаемые эффекты', 'Добавляются поэтапно — можно включать или отключать под своё устройство.', toggleable);
    }
  }
  if (tab.id === 'performance') h += '<div class="kbhelp" id="perfDiag">HUD показывает FPS и время кадра.</div><div class="setResetRow"><button class="mi pri" data-a="openLabV45">📊 Лаборатория FPS и диагностики</button></div>';
  h += '<div class="setResetRow"><button class="mi" data-a="resetsettab">Сбросить вкладку</button><button class="mi" data-a="resetsettings">Сбросить настройки</button></div>';
  if (tab.id === 'ctl') {
    h += `<div class="cbCtrlActionsV80">
      <button class="mi pri" data-a="controlsLayoutV46">📍 Переместить / поменять кнопки</button>
      <button class="mi" data-a="controlsLayoutSwapV80">⇄ Поменять Удар и Пас</button>
      <button class="mi" data-a="controlsLayoutMirrorV80">🪞 Отзеркалить кнопки</button>
      <button class="mi" data-a="gamepadConfigV33">Геймпад</button>
    </div>
    <div class="kbhelp">WASD / Стрелки — движение · Пробел — удар (→E ложный замах) / подкат · Z/Ctrl — кручёный · E — пас (Q+E стенка) · F — вразрез (Shift+F заброс) · R — навес · X/Alt — корпус · Shift — рывок (×2 финт) · Q/Tab/Клик — смена · G/H — ловушка/прессинг · P/Esc — пауза</div>
    <div class="kbhelp" id="padStatusV33" aria-live="polite"></div>`;
  }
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
      paint(); onSettingChanged(isBtnSelf ? 'btnSizesV80' : k); save();
    };
    el.addEventListener('pointerdown', e => { down.on = true; try { el.setPointerCapture(e.pointerId); } catch (_) { window.__cbLog && window.__cbLog(_); } Audio_.init(); setFrom(e); });
    el.addEventListener('pointermove', e => { if (down.on) setFrom(e); });
    const up = () => { down.on = false; if (/^v/.test(k)) SFX.kick(0.5, 0); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    paint();
  });
}
function applyVisualFilters() {
  document.documentElement.dataset.anim = settings.uiAnim || 'full';
}
function onSettingChanged(k) {
  if (k === 'stadium' || k === 'stadiumSeatPal' || k === 'stadiumNetColor') applyStadiumStyle();
  if (k === 'stadium') { buildStands(); refreshSpectatorTeams(sideTeam[0], sideTeam[1]); }
  if (k === 'tod' || k === 'weather') { applyEnv(settings.tod, settings.weather); renderPauseWeatherBtnV70(); }
  if (k === 'uiAnim') applyVisualFilters();
  if (k === 'gfxNormalMap' && typeof applyNormalMapSettingV106 === 'function') applyNormalMapSettingV106();
  if (k === 'gfxRoughnessMap' && typeof applyRoughnessMapSettingV107 === 'function') applyRoughnessMapSettingV107();
  if (k === 'gfxShadows' && typeof applyShadowSettingV108 === 'function') applyShadowSettingV108();
  if (k === 'gfxAo' && typeof applyAoSettingV108 === 'function') applyAoSettingV108();
  if (k === 'gfxSss' && typeof applySssSettingV109 === 'function') applySssSettingV109();
  if (k === 'gfxVolumetricFog' && typeof applyVolumetricFogSettingV110 === 'function') applyVolumetricFogSettingV110();
  if (k === 'gfxEmissiveBloom' && typeof applyEmissiveBloomSettingV110 === 'function') applyEmissiveBloomSettingV110();
  if ((k === 'gfxPlanarReflection' || k === 'gfxWaterCaustics') && typeof applyStage5SettingsV111 === 'function') applyStage5SettingsV111();
  if (k === 'cameraFov') { camera.fov = settings.cameraFov; camera.updateProjectionMatrix(); }
  if (k === 'vMaster' || k === 'vMusic' || k === 'vSfx' || k === 'vCrowd') Audio_.applyVolumes();
  if (k === 'musicEnabled' || k === 'musicMenu' || k === 'musicTour' || k === 'musicMatch') {
    Audio_.applyVolumes();
    const mode = state === 'menu' ? (screen === 'hub' || screen === 'tours' || screen === 'teams' ? 'tour' : 'menu') : (state === 'ready' && introFull ? 'match' : null);
    if (mode) Audio_.music.play(mode); else Audio_.music.stop();
  }
  if (k === 'crossEnabled') $('bCross').disabled = !settings.crossEnabled;
  if (k === 'hand' || k === 'joyMode' || k === 'btn' || k === 'opac' || k === 'controlsLayoutV46' || k === 'btnSizesV80') applyControlsLayout();
  if (k === 'touchUI' || k === 'showFps') applyUIState();
}

// ---------- Гардероб, автор ----------
function renderWard() {
  const row = (label, key, arr) => `<div class="opt"><span>${label}</span><div class="sg">${arr.map((n, i) => `<button data-a="wardopt" data-k="${key}" data-i="${i}" class="${settings[key] === i ? 'on' : ''}">${n}</button>`).join('')}</div></div>`;
  const rowStr = (label, key, opts) => `<div class="opt"><span>${label}</span><div class="sg">${opts.map(([v, n]) => `<button data-a="wardset" data-k="${key}" data-v="${v}" class="${settings[key] === v ? 'on' : ''}">${n}</button>`).join('')}</div></div>`;
  ACT.wardset = ACT.wardset || function (d) { settings[d.k] = d.v; save(); onSettingChanged(d.k); renderWard(); };
  $('wardBody').innerHTML = `<div class="opt"><span>Команда</span><div class="sg"><button class="on">${teamById(settings.myTeam).name}</button><button data-a="wardteam">Сменить</button></div></div>` +
    row('Шапка', 'hat', HATS) + row('Мяч', 'ballStyle', BALLS.map(b => b.n)) +
    rowStr('Кресла арены', 'stadiumSeatPal', [['classic', 'По арене'], ['blue', 'Синие'], ['gold', 'Золотые'], ['crimson', 'Бордовые'], ['emerald', 'Изумрудные'], ['neon', 'Неон']]) +
    rowStr('Сетка ворот', 'stadiumNetColor', [['white', 'Белая'], ['gold', 'Золотая'], ['neon', 'Лайм'], ['cyan', 'Бирюза'], ['red', 'Алая']]);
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
  async resetsettab() {
    const t = SET_TABS[setTab];
    if (!t || !(await cbConfirm('Сбросить настройки вкладки «' + t.name + '»?'))) return;
    const keys = [...new Set(t.items.map(it => it.k))];
    keys.forEach(k => {
      if (Object.prototype.hasOwnProperty.call(DEF, k)) {
        settings[k] = k === 'btnSizesV80' ? Object.assign({}, DEF.btnSizesV80) : DEF[k];
      }
    });
    if (t.id === 'ctl') {
      settings.controlsLayoutV46 = null;
      settings.btnSizesV80 = Object.assign({}, DEF.btnSizesV80);
    }
    save();
    keys.forEach(onSettingChanged);
    applyControlsLayout();
    applyVisualFilters();
    renderSettings();
  },
  async resetsettings() {
    if (!(await cbConfirm('Сбросить все настройки игры? Прогресс, турниры, клуб, формы и локальные рекорды останутся.'))) return;
    const keep = ['myTeam', 'wins', 'played', 'goals', 'tutDone', 'trophies', 'trophyCabinet', 'career', 'comp', 'utData', 'kitTemplates', 'activeFormTemplate', 'useCustomForm', 'localRecords'];
    Object.keys(DEF).forEach(k => {
      if (!keep.includes(k)) settings[k] = k === 'btnSizesV80' ? Object.assign({}, DEF.btnSizesV80) : DEF[k];
    });
    save();
    applyControlsLayout();
    applyRes();
    buildStands();
    applyVisualFilters();
    applyEnv(settings.tod, settings.weather);
    if (typeof applyNormalMapSettingV106 === 'function') applyNormalMapSettingV106();
    if (typeof applyRoughnessMapSettingV107 === 'function') applyRoughnessMapSettingV107();
    if (typeof applyShadowSettingV108 === 'function') applyShadowSettingV108();
    if (typeof applyAoSettingV108 === 'function') applyAoSettingV108();
    if (typeof applySssSettingV109 === 'function') applySssSettingV109();
    if (typeof applyVolumetricFogSettingV110 === 'function') applyVolumetricFogSettingV110();
    if (typeof applyEmissiveBloomSettingV110 === 'function') applyEmissiveBloomSettingV110();
    if (typeof applyStage5SettingsV111 === 'function') applyStage5SettingsV111();
    if (typeof cbApplyAccess === 'function') cbApplyAccess();
    renderSettings();
  },
  utReturn() { window.CowballModules?.ut?.actions?.utReturn?.(); },
  utReplay() { const mode = endCtx && endCtx.cfg ? endCtx.cfg.utMode : 'friendly'; window.CowballModules?.ut?.actions?.utReplay?.({ v: mode }); },
  setopt(d) { const tab = SET_TABS[setTab], it = tab.items.find(x => x.k === d.k); settings[d.k] = it.opts[+d.i][0]; save(); onSettingChanged(d.k); renderSettings(); },
  setback() { save(); if (setReturn === 'pause') { setScreen('pause'); applyUIState(); } else show('home'); },
  help() { cbCloseModal(); show('help'); }, author() { cbCloseModal(); renderAuthor(); show('author'); },
  pickteam(d) { teamFlow.cur = d.v; renderTeams(); },
  teamcat(d) {
    teamCategory = d.v;
    teamFlow.balancedOpp = null;
    const visible = teamsEligibleForFlow(teamFlow);
    const special = teamFlow.cur === 'rand' || teamFlow.cur === 'balanced';
    const invalidPick = !special && !visible.some(t => t.id === teamFlow.cur);
    const noBalanced = teamFlow.cur === 'balanced' && !visible.some(t => t.id !== teamFlow.my);
    if (invalidPick || noBalanced) teamFlow.cur = visible[0] ? visible[0].id : null;
    renderTeams();
  },
  teamgo() { teamGo(); },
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
    if (typeof buildStands === 'function') buildStands(); else applyStadiumStyle();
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


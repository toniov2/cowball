import { Rng } from '../core/rng';
import type { CoreBridgeApi, CustomClubDef, MatchResultPayload, TraitId } from './bridge';
import { COW_TRAITS, traitBadgeHtml } from './traits';
import { byId, clamp, esc as escHtml } from './shared';

export interface ChallengeDef {
  id: string; title: string; desc: string; badge: string; tAId: string; tBId: string; size: number;
  timeSec: number; startScore: [number, number]; weather: string; tod: string; diff: number;
  startRedTeam0?: number; mutTurbo?: boolean; goalHint: string; coinPerStar: number;
}

export const CHALLENGES: ChallengeDef[] = [
  { id: 'comeback_02', title: 'Камбэк с 0:2', desc: 'Ты горишь 0:2 за 55 секунд до конца. Вырви победу на характере!', badge: '🔥 Сценарий 1', tAId: 'bur', tBId: 'll_rma', size: 5, timeSec: 55, startScore: [0, 2], weather: 'clear', tod: 'dusk', diff: 1, goalHint: 'Победа (1★), победа +2 (2★), победа без пропущенных (3★)', coinPerStar: 350 },
  { id: 'iron_10men', title: 'Железный щит', desc: 'Один твой игрок удалён! Выстои и добей фаворита 10 против 11.', badge: '🛡️ Сценарий 2', tAId: 'll_atm', tBId: 'll_bar', size: 11, timeSec: 60, startScore: [1, 1], weather: 'clear', tod: 'night', diff: 2, startRedTeam0: 1, goalHint: 'Ничья (1★), победа (2★), победа в 2+ мяча (3★)', coinPerStar: 450 },
  { id: 'snow_sniper', title: 'Снежный снайпер', desc: 'Снегопад и скользкое поле. Бей издали и побеждай в 5×5.', badge: '❄️ Сценарий 3', tAId: 'bl_bay', tBId: 'l1_psg', size: 5, timeSec: 60, startScore: [0, 0], weather: 'snow', tod: 'day', diff: 1, goalHint: 'Победа (1★), дальний гол + победа (2★), победа +3 и дальний гол (3★)', coinPerStar: 400 },
  { id: 'turbo_gold', title: 'Турбо-блиц до 3', desc: 'Режим Турбо! На счёте 1:1 нужно забить 3-й и выиграть за 45 секунд.', badge: '⚡ Сценарий 4', tAId: 'pl_mci', tBId: 'pl_liv', size: 5, timeSec: 45, startScore: [1, 1], weather: 'clear', tod: 'day', diff: 1, mutTurbo: true, goalHint: 'Победа (1★), ≥3 гола команды (2★), победа с ≥4 голами (3★)', coinPerStar: 380 },
  { id: 'wings_acrobat', title: 'Прорыв под дождём', desc: 'Ливень, счёт 0:1. Задействуй навесы и победи в большом матче 11×11.', badge: '🌧️ Сценарий 5', tAId: 'pl_ars', tBId: 'sa_int', size: 11, timeSec: 60, startScore: [0, 1], weather: 'rain', tod: 'night', diff: 2, goalHint: 'Победа (1★), 2+ гола и победа (2★), 3+ гола и победа (3★)', coinPerStar: 420 },
];

export function evaluateChallengeStars(def: ChallengeDef, payload: MatchResultPayload): number {
  const [ga, gb] = payload.score, win = ga > gb, diff = ga - gb, lg = payload.stats?.longGoals?.[0] || 0;
  if (def.id === 'iron_10men') return win && diff >= 2 ? 3 : win ? 2 : ga === gb ? 1 : 0;
  if (!win) return 0;
  switch (def.id) {
    case 'comeback_02': return gb === def.startScore[1] && diff >= 2 ? 3 : (diff >= 2 || gb === def.startScore[1]) ? 2 : 1;
    case 'snow_sniper': return diff >= 3 && lg >= 1 ? 3 : (lg >= 1 || diff >= 2) ? 2 : 1;
    case 'turbo_gold': return ga >= 4 ? 3 : ga >= 3 ? 2 : 1;
    case 'wings_acrobat': return ga >= 3 ? 3 : ga >= 2 ? 2 : 1;
    default: return 2;
  }
}

export function generateClubCrestSvg(club: Pick<CustomClubDef, 'c1' | 'c2' | 'shield' | 'emblem' | 'code'>): string {
  const c1 = /^#[0-9a-f]{6}$/i.test(club.c1) ? club.c1 : '#22c55e', c2 = /^#[0-9a-f]{6}$/i.test(club.c2) ? club.c2 : '#111827';
  const shieldPath = club.shield === 1 ? 'M16,6 H84 V56 Q84,82 50,94 Q16,82 16,56 Z' : club.shield === 2 ? 'M50,6 L88,24 V56 L50,94 L12,56 V24 Z' : 'M14,10 Q50,4 86,10 V52 Q86,80 50,94 Q14,80 14,52 Z';
  const icon = ['🐮', '⚡', '👑', '🔥', '🛡️'][Math.abs(club.emblem || 0) % 5];
  const code = escHtml(String(club.code || 'CLB').slice(0, 3).toUpperCase());
  return `<svg viewBox="0 0 100 100" class="cbClubSvg" aria-hidden="true"><path d="${shieldPath}" fill="${c1}" stroke="${c2}" stroke-width="6"/><path d="M22,20 H78 V48 H22 Z" fill="${c2}" opacity=".35"/><text x="50" y="54" text-anchor="middle" font-size="28">${icon}</text><text x="50" y="79" text-anchor="middle" fill="#fff" font-size="15" font-weight="900">${code}</text></svg>`;
}

export function buildDeterministicDaily(dateStr: string) {
  let seed = 0;
  for (let i = 0; i < dateStr.length; i++) seed = (seed * 131 + dateStr.charCodeAt(i)) | 0;
  const r = new Rng(seed || 2026), clubs = ['ll_rma', 'll_bar', 'bl_bay', 'pl_mci', 'pl_ars', 'l1_psg', 'pl_liv', 'sa_int', 'bur', 'rog'];
  const idxA = r.int(clubs.length); let idxB = r.int(clubs.length); if (idxB === idxA) idxB = (idxA + 1) % clubs.length;
  return {
    date: dateStr, tAId: clubs[idxA], tBId: clubs[idxB], size: r.next() < 0.45 ? 5 : 11,
    weather: r.pick(['clear', 'rain', 'snow', 'fog']), tod: r.pick(['day', 'dusk', 'night']),
    diff: r.next() < 0.5 ? 1 : 2, title: `Матч дня · ${dateStr}`,
  };
}

export function createModesModule(getCore: () => CoreBridgeApi | null, onAwardCoins: (coins: number, reason: string) => void) {
  const clubDraft: CustomClubDef = { id: 'cc_' + Date.now().toString(36), name: 'Мой Клуб', code: 'МКБ', c1: '#22c55e', c2: '#1e293b', pat: 1, shield: 0, emblem: 0, stadium: 'meadow', pyro: 'fireworks', spd: 4, pow: 4, def: 4, trait: 'playmaker' };
  const customTourDraft = { name: 'Кубок Пастбища', format: 'groups_ko' as 'league' | 'groups_ko' | 'ko', count: 8, twoLeg: true, teamIds: [] as string[], myTeam: '' };
  let dailyCache: { challenge: any; leaderboard: any[] } | null = null;
  let challengeFilter: 'all' | 'todo' = 'all';

  function openChallengesModal() {
    const core = getCore(); if (!core) return;
    const s = core.getSettings(), esc = core.esc, starsMap = (s.challengeStars && typeof s.challengeStars === 'object' ? s.challengeStars : {}) as Record<string, number>;
    const starsOf = (id: string) => clamp(Number(starsMap[id]) || 0, 0, 3);
    const totalStars = CHALLENGES.reduce((sum, c) => sum + starsOf(c.id), 0), maxStars = CHALLENGES.length * 3;
    const earnedCoins = CHALLENGES.reduce((sum, c) => sum + starsOf(c.id) * c.coinPerStar, 0), pct = maxStars > 0 ? Math.round((totalStars / maxStars) * 100) : 0;
    const vis = challengeFilter === 'todo' ? CHALLENGES.filter((c) => starsOf(c.id) < 3) : CHALLENGES;
    const cards = vis.length ? vis.map((c) => {
      const earned = starsOf(c.id);
      return `<div class="cbModeCard ${earned >= 3 ? 'is-cleared' : ''}"><div class="cbModeHead"><span class="cbModeBadge">${c.badge}</span><b class="cbStars">${'★'.repeat(earned) + '☆'.repeat(3 - earned)}</b></div><h3>${esc(c.title)}</h3><p class="help sm">${esc(c.desc)}</p><div class="cbModeMeta">${esc(core.teamById(c.tAId).name)} vs ${esc(core.teamById(c.tBId).name)} · ${c.size}×${c.size} · ${c.timeSec}с</div><div class="cbModeGoal">${esc(c.goalHint)}</div><button class="mi pri" data-a="launchChallenge" data-id="${c.id}">▶ ${earned > 0 ? 'Переиграть' : 'Играть'} (🪙 ${c.coinPerStar}/★)</button></div>`;
    }).join('') : '<div class="cbFeatureStat">Все сценарии уже пройдены на 3★! Переключи фильтр на «Все», чтобы переиграть любой матч.</div>';
    core.openFeatureModal('challenges', 'Испытания (Moments)', `<div class="cbFilterRow"><div class="cbFilterGroup"><button class="cbFilterChip ${challengeFilter === 'all' ? 'on' : ''}" data-a="toggleChallengeFilter" data-v="all">Все (${CHALLENGES.length})</button><button class="cbFilterChip ${challengeFilter === 'todo' ? 'on' : ''}" data-a="toggleChallengeFilter" data-v="todo">Не пройдены на 3★</button></div><div class="cbStarProgress" title="Прогресс звёзд"><span>★ ${totalStars}/${maxStars}</span><div class="cbStarTrack"><div class="cbStarFill" style="width:${pct}%"></div></div><span class="cbCoinPill">🪙 ${earnedCoins}</span></div></div><div class="cbModeGrid">${cards}</div><button class="mi" data-a="featureClose">Закрыть</button>`);
  }

  function launchChallenge(id: string) {
    const core = getCore(), ch = CHALLENGES.find((c) => c.id === id);
    if (!core || !ch) return;
    core.closeFeatureModal();
    core.launchMatch({ tA: core.teamById(ch.tAId), tB: core.teamById(ch.tBId), size: ch.size, timeOverride: ch.timeSec, startScore: ch.startScore.slice(), startRedTeam0: ch.startRedTeam0 || 0, weatherOverride: ch.weather, todOverride: ch.tod, diffOverride: ch.diff, mutTurbo: !!ch.mutTurbo, challengeId: ch.id, versus: false, ko: false, comp: false });
  }

  function openClubCreatorModal() {
    const core = getCore(); if (!core) return;
    const s = core.getSettings(), esc = core.esc, saved = Array.isArray(s.customClubs) ? (s.customClubs as CustomClubDef[]) : [], pts = clubDraft.spd + clubDraft.pow + clubDraft.def;
    const existingHtml = saved.length ? `<div class="cbSavedClubs"><h4>Мои созданные клубы (${saved.length})</h4><div class="cbClubList">${saved.map((cl) => `<div class="cbClubRow"><div class="cbClubMini">${generateClubCrestSvg(cl)}</div><div style="flex:1;min-width:0"><b>${esc(cl.name)}</b> <small>(${esc(cl.code)}) · ${COW_TRAITS[cl.trait]?.icon || '⚡'} ${COW_TRAITS[cl.trait]?.name || ''}</small></div><button class="uxb sm ${s.myTeam === cl.id ? 'pri' : ''}" data-a="clubUseCustom" data-id="${esc(cl.id)}">${s.myTeam === cl.id ? '✓ Основной' : 'Выбрать'}</button><button class="mi" style="width:auto" data-a="clubDeleteCustom" data-id="${esc(cl.id)}">✕</button></div>`).join('')}</div></div>` : '';
    const traitsOpts = (Object.keys(COW_TRAITS) as TraitId[]).map((tid) => `<option value="${tid}" ${clubDraft.trait === tid ? 'selected' : ''}>${COW_TRAITS[tid].icon} ${COW_TRAITS[tid].name} — ${COW_TRAITS[tid].shortDesc}</option>`).join('');
    const statRow = (k: 'spd' | 'pow' | 'def', lbl: string) => `<div class="cbStatItem"><span>${lbl} (${clubDraft[k]})</span><div><button class="uxb sm" data-a="ccStat" data-k="${k}" data-v="-1">−</button><button class="uxb sm" data-a="ccStat" data-k="${k}" data-v="1">+</button></div></div>`;
    core.openFeatureModal('clubCreator', 'Создать свой клуб', `<div class="cbCreatorLayout"><div class="cbCreatorPreview" id="cbCreatorPreviewBox">${generateClubCrestSvg(clubDraft)}<b>${esc(clubDraft.name)}</b><small>${esc(clubDraft.code)} · Суммарно очков: ${pts}/12</small>${traitBadgeHtml(clubDraft.trait)}</div><div class="cbCreatorForm"><div class="cbRow2"><label>Название клуба<input id="ccName" class="uxIn" maxlength="18" value="${esc(clubDraft.name)}"></label><label>Код (3 буквы)<input id="ccCode" class="uxIn" maxlength="3" value="${esc(clubDraft.code)}"></label></div><div class="cbRow2"><label>Основной цвет<input id="ccC1" type="color" value="${esc(clubDraft.c1)}"></label><label>Акцент цвет<input id="ccC2" type="color" value="${esc(clubDraft.c2)}"></label></div><div class="cbRow3"><label>Щит<select id="ccShield" class="uxIn">${['Классика', 'Квадрат', 'Алмаз'].map((t, i) => `<option value="${i}" ${clubDraft.shield === i ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label>Эмблема<select id="ccEmblem" class="uxIn">${['🐮 Корова', '⚡ Молния', '👑 Корона', '🔥 Огонь', '🛡️ Щит'].map((t, i) => `<option value="${i}" ${clubDraft.emblem === i ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label>Узор формы<select id="ccPat" class="uxIn">${['Однотонная', 'Полосы', 'Диагональ', 'Рукава', 'Горизонталь'].map((t, i) => `<option value="${i}" ${clubDraft.pat === i ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div><label>Стадион<select id="ccStad" class="uxIn">${[['meadow', 'Солнечный луг'], ['arena', 'Большая арена'], ['night', 'Ночной прожектор'], ['snow', 'Зимние горы']].map(([v, t]) => `<option value="${v}" ${clubDraft.stadium === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label>Игровой стиль (PlayStyle)<select id="ccTrait" class="uxIn">${traitsOpts}</select></label><div class="cbStatAlloc">${statRow('spd', 'Скорость')}${statRow('pow', 'Удар')}${statRow('def', 'Защита')}</div><div class="uxRow wrap"><button class="mi pri" data-a="clubSaveCustom">💾 Сохранить клуб</button><button class="mi" data-a="featureClose">Назад</button></div></div></div>${existingHtml}`);
  }

  function syncDraftFromDom() {
    const g = (id: string) => (byId(id) as HTMLInputElement | HTMLSelectElement | null)?.value;
    const nm = g('ccName'), cd = g('ccCode'), c1 = g('ccC1'), c2 = g('ccC2'), sh = g('ccShield'), em = g('ccEmblem'), pt = g('ccPat'), st = g('ccStad'), tr = g('ccTrait');
    if (nm !== undefined) clubDraft.name = nm.slice(0, 18);
    if (cd !== undefined) clubDraft.code = cd.toUpperCase().slice(0, 3);
    if (c1 && /^#[0-9a-f]{6}$/i.test(c1)) clubDraft.c1 = c1;
    if (c2 && /^#[0-9a-f]{6}$/i.test(c2)) clubDraft.c2 = c2;
    if (sh !== undefined) clubDraft.shield = Number(sh) || 0;
    if (em !== undefined) clubDraft.emblem = Number(em) || 0;
    if (pt !== undefined) clubDraft.pat = Number(pt) || 0;
    if (st) clubDraft.stadium = st;
    if (tr && COW_TRAITS[tr as TraitId]) clubDraft.trait = tr as TraitId;
    const core = getCore(), box = byId('cbCreatorPreviewBox');
    if (core && box) box.innerHTML = `${generateClubCrestSvg(clubDraft)}<b>${core.esc(clubDraft.name || 'Мой Клуб')}</b><small>${core.esc(clubDraft.code || 'CLB')} · Суммарно очков: ${clubDraft.spd + clubDraft.pow + clubDraft.def}/12</small>${traitBadgeHtml(clubDraft.trait)}`;
  }

  function syncTourDraftFromDom() {
    const nm = (byId('ctName') as HTMLInputElement | null)?.value, fmt = (byId('ctFmt') as HTMLSelectElement | null)?.value, two = byId('ctTwoLeg') as HTMLInputElement | null, my = (byId('ctMyTeam') as HTMLSelectElement | null)?.value;
    if (nm !== undefined) customTourDraft.name = nm.slice(0, 26);
    if (fmt && ['league', 'groups_ko', 'ko'].includes(fmt)) customTourDraft.format = fmt as 'league' | 'groups_ko' | 'ko';
    if (two) customTourDraft.twoLeg = two.checked;
    if (my) customTourDraft.myTeam = my;
  }

  function fillTourTeams(core: CoreBridgeApi, preserveExisting = false): string {
    const teams = core.getTeams(), fav = String(core.getSettings().myTeam || teams[0]?.id || 'bur');
    const seed = preserveExisting && customTourDraft.teamIds.length ? customTourDraft.teamIds.slice() : [fav];
    const seedSet = new Set(seed);
    const rest = teams.filter((t) => !seedSet.has(t.id)).map((t) => t.id);
    customTourDraft.teamIds = seed.concat(rest).slice(0, customTourDraft.count);
    return fav;
  }

  function openCustomTourModal() {
    const core = getCore(); if (!core) return;
    const teams = core.getTeams(), esc = core.esc;
    const favId = customTourDraft.teamIds.length < customTourDraft.count ? fillTourTeams(core, true) : String(core.getSettings().myTeam || teams[0]?.id || 'bur');
    const sel = new Set(customTourDraft.teamIds), chosen = teams.filter((t) => sel.has(t.id));
    if (!customTourDraft.myTeam || !sel.has(customTourDraft.myTeam)) customTourDraft.myTeam = sel.has(favId) ? favId : (chosen[0]?.id || '');
    core.openFeatureModal('customTour', 'Конструктор турнира', `<div class="cbFeatureStat">Выбери формат, количество участников (${customTourDraft.count}), свой клуб и команды, которые сразятся за трофей.</div><div class="cbRow2"><label>Название турнира<input id="ctName" class="uxIn" maxlength="26" value="${esc(customTourDraft.name)}"></label><label>Формат<select id="ctFmt" class="uxIn">${[['league', 'Лига (все со всеми)'], ['groups_ko', 'Группы + плей-офф'], ['ko', 'Плей-офф на вылет']].map(([v, l]) => `<option value="${v}" ${customTourDraft.format === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div><div class="cbRow2"><label>Участников<select id="ctCount" class="uxIn">${[4, 8, 16].map((n) => `<option value="${n}" ${customTourDraft.count === n ? 'selected' : ''}>${n} команд</option>`).join('')}</select></label><label>Твоя команда<select id="ctMyTeam" class="uxIn">${chosen.map((t) => `<option value="${esc(t.id)}" ${customTourDraft.myTeam === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label></div><label style="display:flex;align-items:center;gap:8px;margin-top:6px"><input type="checkbox" id="ctTwoLeg" ${customTourDraft.twoLeg ? 'checked' : ''}> Двухматчевый плей-офф (дом/выезд)</label><div class="cbTourTeamCounter">Выбрано команд: <b>${sel.size} / ${customTourDraft.count}</b> <button class="uxb sm" data-a="ctAutoFill">⚡ Авто-набор</button></div><div class="cbTourTeamGrid">${teams.map((t) => `<button class="cbTourChip ${sel.has(t.id) ? 'on' : ''}" data-a="ctToggleTeam" data-id="${esc(t.id)}">${t.custom ? '🎨 ' : ''}${esc(t.name)}</button>`).join('')}</div><div class="uxRow wrap"><button class="mi pri" data-a="ctStart" ${sel.size === customTourDraft.count ? '' : 'disabled'}>🏆 Начать турнир</button><button class="mi" data-a="featureClose">Отмена</button></div>`);
  }

  function openArcadeModal() {
    const core = getCore(); if (!core) return;
    const s = core.getSettings(), best = (s.arcadeBest && typeof s.arcadeBest === 'object' ? s.arcadeBest : { gkSurvival: 0, footTennisWins: 0 }) as Record<string, number>;
    core.openFeatureModal('arcade', 'Аркадные мини-режимы', `<div class="cbModeGrid"><div class="cbModeCard"><div class="cbModeHead"><span class="cbModeBadge">🎾 2 × 2</span><b>Побед: ${Number(best.footTennisWins) || 0}</b></div><h3>Коровий футтеннис 2×2</h3><p class="help sm">Центральная 3D-сетка делит поле пополам. Максимум 1 отскок на своей половине и переброс выше сетки!</p><div class="cbRulePills"><span class="cbRulePill">До 7 очков</span><span class="cbRulePill">1 отскок</span><span class="cbRulePill">🪙 +280 за победу</span></div><button class="mi pri" data-a="launchFootTennis">▶ Играть в футтеннис</button></div><div class="cbModeCard"><div class="cbModeHead"><span class="cbModeBadge">🧤 Вратарь</span><b>Рекорд: ${Number(best.gkSurvival) || 0}</b></div><h3>Выживание вратаря</h3><p class="help sm">Управляй вратарём, читай траекторию и отбивай волны ударов: кручёные, низовые и парашюты.</p><div class="cbRulePills"><span class="cbRulePill">A / D + Пробел</span><span class="cbRulePill">3 жизни</span><span class="cbRulePill">Волны ударов</span></div><button class="mi pri" data-a="launchGkSurvival">▶ Выйти в ворота</button></div></div><div class="cbCreatorBanner"><div><b>🛠️ Конструкторы</b><p class="help sm">Создай свой клуб с уникальным гербом и PlayStyle или запусти свой турнир до 16 команд.</p></div><div class="uxRow wrap"><button class="mi" data-a="openClubCreator">🎨 Создать клуб</button><button class="mi" data-a="openCustomTour">🏆 Свой турнир</button></div></div><button class="mi" data-a="featureClose">Закрыть</button>`);
  }

  async function openDailyMatchModal() {
    const core = getCore(); if (!core) return;
    const today = new Date().toISOString().slice(0, 10);
    let challenge: ReturnType<typeof buildDeterministicDaily> & { teamA?: string; teamB?: string } = buildDeterministicDaily(today), lb: any[] = [];
    try {
      const res = await fetch('/api/daily');
      if (res.ok) { const d = await res.json(); if (d?.challenge) challenge = d.challenge; if (Array.isArray(d?.leaderboard)) lb = d.leaderboard; }
    } catch {}
    dailyCache = { challenge, leaderboard: lb };
    const tA = core.teamById(challenge.tAId || challenge.teamA || 'bur'), tB = core.teamById(challenge.tBId || challenge.teamB || 'rog'), esc = core.esc;
    const ds = (core.getSettings().dailyStats || {}) as Record<string, any>, wMap: Record<string, string> = { clear: 'Ясно', rain: 'Дождь', snow: 'Снег', fog: 'Туман' };
    const wLbl = wMap[String(challenge.weather || 'clear')] || String(challenge.weather || 'Ясно');
    core.openFeatureModal('daily', 'Матч дня', `<div class="cbDailyHero"><div><span class="cbModeBadge">📅 ${esc(challenge.date || today)}</span><h3>${esc(tA.name)} vs ${esc(tB.name)}</h3><div class="cbRulePills" style="margin-top:6px"><span class="cbRulePill">${challenge.size || 5}×${challenge.size || 5}</span><span class="cbRulePill">${esc(wLbl)}</span><span class="cbRulePill">${challenge.diff === 2 ? 'Высокая' : 'Средняя'}</span><span class="cbRulePill">Рекорд: ${ds.lastDate === today ? ds.bestPoints || 0 : 0} очк.</span></div><div class="cbRulePills" style="margin-top:6px"><span class="cbRulePill">Победа +300</span><span class="cbRulePill">Разница ×40</span><span class="cbRulePill">Гол +15</span><span class="cbRulePill">xG ×10</span></div></div><button class="mi pri" data-a="launchDailyMatch">▶ Сыграть матч дня</button></div><div class="nxPanel"><h3>Глобальная таблица дня</h3>${lb.length ? lb.slice(0, 10).map((r, i) => `<div class="cbLbRow ${i < 3 ? `top${i + 1}` : ''}"><b>#${i + 1}</b><span>${esc(r.name)} (${r.scoreFor}:${r.scoreAgainst})</span><strong>${r.points} очк.</strong></div>`).join('') : '<p class="help sm">Пока нет результатов за сегодня — стань первым лидером!</p>'}</div><button class="mi" data-a="featureClose">Закрыть</button>`);
  }

  function openReplayModal(initialCode?: string) {
    const core = getCore(); if (!core) return;
    const esc = core.esc, code = initialCode || core.getLastReplayCode() || '';
    const saved = Array.isArray(core.getSettings().savedReplays) ? (core.getSettings().savedReplays as Array<{ id?: string; title: string; code: string; date: string }>) : [];
    core.openFeatureModal('replays', 'Повторы и экспорт (CBREP1)', `<div class="cbFeatureStat">Скопируй код последнего гола/матча, загрузи короткий код на сервер для друзей или воспроизведи чужой повтор прямо в 3D.</div><label>Код текущего повтора<textarea id="cbRepOut" class="uxIn nxTa" readonly placeholder="Сыграй или дождись гола, чтобы получить код CBREP1:...">${esc(code)}</textarea></label><div class="uxRow wrap"><button class="mi" data-a="replayCopyCode" ${code ? '' : 'disabled'}>📋 Скопировать код</button><button class="mi pri" data-a="replayUploadShort" ${code ? '' : 'disabled'}>☁️ Получить короткий ID</button></div><div id="cbRepShortBox" class="cbFeatureStat hide"></div><hr style="border-color:rgba(255,255,255,.1);margin:12px 0"><label>Вставь код <code>CBREP1:...</code> или 6-значный ID с сервера<textarea id="cbRepIn" class="uxIn nxTa" placeholder="Например: CBREP1:... или A4F91C"></textarea></label><div class="uxRow wrap"><button class="mi pri" data-a="replayPlayFromInput">▶ Смотреть повтор в 3D</button><button class="mi" data-a="featureClose">Закрыть</button></div>${saved.length ? `<h4>Сохранённые повторы</h4><div class="cbClubList">${saved.slice(0, 6).map((r, i) => `<div class="cbClubRow"><div><b>${esc(r.title)}</b> <small>${esc(r.id || '')} · ${esc(r.date)}</small></div><button class="uxb sm pri" data-a="replayPlaySaved" data-i="${i}">▶</button></div>`).join('')}</div>` : ''}`);
  }

  async function onMatchEnd(payload: MatchResultPayload) {
    const core = getCore(); if (!core) return;
    const cfg = payload.cfg, s = core.getSettings();
    if (cfg?.challengeId) {
      const def = CHALLENGES.find((c) => c.id === cfg.challengeId);
      if (def) {
        const stars = evaluateChallengeStars(def, payload);
        const map = (s.challengeStars && typeof s.challengeStars === 'object' ? s.challengeStars : (s.challengeStars = {})) as Record<string, number>;
        const prev = Number(map[def.id]) || 0;
        if (stars > prev) { map[def.id] = stars; onAwardCoins((stars - prev) * def.coinPerStar, `Испытание «${def.title}» (${stars}★)`); }
        core.saveSettings();
      }
    }
    if (cfg?.dailyDate) {
      const [ga, gb] = payload.score, xgFor = Number(payload.stats?.xg?.[0] || 0);
      const pts = (ga > gb ? 300 : ga === gb ? 100 : 25) + (ga - gb) * 40 + ga * 15 + Math.round(xgFor * 10);
      const ds = (s.dailyStats && typeof s.dailyStats === 'object' ? s.dailyStats : { played: 0, bestPoints: 0, lastDate: '' }) as Record<string, any>;
      ds.played = (Number(ds.played) || 0) + 1;
      if (ds.lastDate !== cfg.dailyDate || pts > (Number(ds.bestPoints) || 0)) { ds.bestPoints = pts; ds.lastDate = cfg.dailyDate; }
      s.dailyStats = ds; core.saveSettings();
      const np = (s.netProfileV41 && typeof s.netProfileV41 === 'object' ? s.netProfileV41 : {}) as Record<string, any>;
      try { await fetch('/api/daily/score', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: String(np.id || 'local-' + (s.netNick || 'cow')), name: String(s.netNick || 'Игрок').slice(0, 20), scoreFor: ga, scoreAgainst: gb, xgFor }) }); } catch {}
      onAwardCoins(ga > gb ? 400 : 160, 'Матч дня');
    }
    if (cfg?.customMode === 'foottennis' && payload.score[0] > payload.score[1]) {
      const ab = (s.arcadeBest && typeof s.arcadeBest === 'object' ? s.arcadeBest : { gkSurvival: 0, footTennisWins: 0 }) as Record<string, number>;
      ab.footTennisWins = (Number(ab.footTennisWins) || 0) + 1; s.arcadeBest = ab; core.saveSettings(); onAwardCoins(280, 'Победа в футтеннисе');
    }
  }

  const launchArcade = (customMode: 'foottennis' | 'gkSurvival', size: number, timeOverride: number) => {
    const core = getCore(); if (!core) return;
    core.closeFeatureModal();
    const teams = core.getTeams(), tA = core.teamById(String(core.getSettings().myTeam || '')) || teams[0], tB = teams.find((t) => t.id !== tA.id) || teams[1] || teams[0];
    core.launchMatch({ tA, tB, size, customMode, timeOverride, versus: false, ko: false, comp: false });
  };

  const actions: Record<string, (d?: Record<string, any>) => any> = {
    challenges: openChallengesModal,
    toggleChallengeFilter: (d = {}) => { challengeFilter = d.v === 'todo' ? 'todo' : 'all'; openChallengesModal(); },
    launchChallenge: (d = {}) => launchChallenge(String(d.id || '')),
    openClubCreator: openClubCreatorModal,
    ccStat(d = {}) {
      syncDraftFromDom();
      const k = String(d.k || '') as 'spd' | 'pow' | 'def';
      if (!['spd', 'pow', 'def'].includes(k)) return;
      const next = clamp(clubDraft[k] + Number(d.v || 0), 1, 5);
      if (clubDraft.spd + clubDraft.pow + clubDraft.def - clubDraft[k] + next > 12) return getCore()?.toast('Максимум 12 очков на три характеристики');
      clubDraft[k] = next; openClubCreatorModal();
    },
    clubSaveCustom() {
      const c = getCore(); if (!c) return; syncDraftFromDom();
      const name = clubDraft.name.trim() || 'Мой Клуб', club: CustomClubDef = { ...clubDraft, id: 'cc_' + Date.now().toString(36), name, code: (clubDraft.code.trim() || name.slice(0, 3)).toUpperCase() };
      const s = c.getSettings(); if (!Array.isArray(s.customClubs)) s.customClubs = [];
      (s.customClubs as CustomClubDef[]).push(club); c.registerCustomClubInTeams(club); c.saveSettings(); c.renderHome(); c.toast(`Клуб «${name}» добавлен!`); openClubCreatorModal();
    },
    clubUseCustom(d = {}) {
      const c = getCore(); if (!c) return;
      const s = c.getSettings(), cl = (Array.isArray(s.customClubs) ? s.customClubs as CustomClubDef[] : []).find((x) => x.id === String(d.id || ''));
      if (!cl) return;
      c.registerCustomClubInTeams(cl); s.myTeam = cl.id; c.saveSettings(); c.renderHome(); c.toast(`Клуб «${cl.name}» выбран основным!`); openClubCreatorModal();
    },
    clubDeleteCustom(d = {}) {
      const c = getCore(); if (!c) return;
      const s = c.getSettings(), id = String(d.id || '');
      if (Array.isArray(s.customClubs)) { s.customClubs = (s.customClubs as CustomClubDef[]).filter((x) => x.id !== id); c.unregisterCustomClubFromTeams(id); c.saveSettings(); }
      c.renderHome(); openClubCreatorModal();
    },
    openCustomTour: openCustomTourModal,
    ctAutoFill() {
      const c = getCore(); if (!c) return; syncTourDraftFromDom();
      customTourDraft.myTeam = fillTourTeams(c); openCustomTourModal();
    },
    ctToggleTeam(d = {}) {
      syncTourDraftFromDom();
      const id = String(d.id || ''); if (!id) return;
      if (customTourDraft.teamIds.includes(id)) {
        customTourDraft.teamIds = customTourDraft.teamIds.filter((x) => x !== id);
        if (customTourDraft.myTeam === id) customTourDraft.myTeam = customTourDraft.teamIds[0] || '';
      } else if (customTourDraft.teamIds.length < customTourDraft.count) customTourDraft.teamIds.push(id);
      else getCore()?.toast(`Лимит участников: ${customTourDraft.count}`);
      openCustomTourModal();
    },
    ctStart() {
      const c = getCore(); if (!c) return; syncTourDraftFromDom();
      if (customTourDraft.teamIds.length !== customTourDraft.count) return c.toast(`Выбери ровно ${customTourDraft.count} команд`);
      const myTeam = customTourDraft.teamIds.includes(customTourDraft.myTeam) ? customTourDraft.myTeam : customTourDraft.teamIds[0];
      const comp = c.newComp('custom', myTeam, { name: customTourDraft.name.trim() || 'Свой турнир', format: customTourDraft.format, teams: customTourDraft.teamIds.slice(), twoLeg: customTourDraft.twoLeg });
      c.getSettings().comp = comp; c.setComp(comp); c.saveSettings(); c.closeFeatureModal(); c.enterHub();
    },
    arcade: openArcadeModal,
    launchFootTennis: () => launchArcade('foottennis', 2, 180),
    launchGkSurvival: () => launchArcade('gkSurvival', 5, 300),
    dailyMatch: () => void openDailyMatchModal(),
    launchDailyMatch() {
      const c = getCore(); if (!c) return;
      const ch = dailyCache?.challenge || buildDeterministicDaily(new Date().toISOString().slice(0, 10));
      c.closeFeatureModal(); c.launchMatch({ tA: c.teamById(ch.tAId || ch.teamA), tB: c.teamById(ch.tBId || ch.teamB), size: ch.size || 5, weatherOverride: ch.weather || 'clear', todOverride: ch.tod || 'day', diffOverride: ch.diff ?? 1, dailyDate: ch.date || new Date().toISOString().slice(0, 10), versus: false, ko: false, comp: false });
    },
    replayShareGoal: () => openReplayModal(),
    replayCopyCode() { const el = byId('cbRepOut') as HTMLTextAreaElement | null; if (el?.value) { navigator.clipboard?.writeText(el.value).catch(() => {}); getCore()?.toast('Код повтора скопирован'); } },
    async replayUploadShort() {
      const c = getCore(); if (!c) return;
      const code = (byId('cbRepOut') as HTMLTextAreaElement | null)?.value?.trim() || '';
      if (!code.startsWith('CBREP1:')) return c.toast('Сначала запиши повтор');
      try {
        const res = await fetch('/api/replays', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: 'Гол Cowball', author: String(c.getSettings().netNick || 'Игрок').slice(0, 20), code }) });
        const data = await res.json(); if (!res.ok || !data.id) throw new Error(data.error || 'Ошибка загрузки');
        const box = byId('cbRepShortBox'); if (box) { box.classList.remove('hide'); box.innerHTML = `Короткий код загружен: <b style="font-size:16px;color:#b8ff3d">${c.esc(data.id)}</b>`; }
        const s = c.getSettings(); if (!Array.isArray(s.savedReplays)) s.savedReplays = [];
        s.savedReplays = [{ id: data.id, title: 'Повтор ' + data.id, code, date: new Date().toLocaleDateString('ru-RU') }, ...(s.savedReplays as any[])].slice(0, 12);
        c.saveSettings(); c.toast(`Загружено: код ${data.id}`);
      } catch (e: any) { c.toast('Не удалось загрузить: ' + (e?.message || e)); }
    },
    async replayPlayFromInput() {
      const c = getCore(); if (!c) return;
      let val = (byId('cbRepIn') as HTMLTextAreaElement | null)?.value?.trim() || '';
      if (!val) return c.toast('Вставь код повтора или 6-значный ID');
      if (!val.startsWith('CBREP1:')) {
        try { const res = await fetch(`/api/replays/${encodeURIComponent(val.toUpperCase())}`), d = await res.json(); if (!res.ok || !d?.replay?.code) throw new Error(); val = d.replay.code; }
        catch { return c.toast('Код повтора не найден'); }
      }
      c.closeFeatureModal(); if (!c.playReplayCode(val)) c.toast('Повреждённый код повтора');
    },
    replayPlaySaved(d = {}) {
      const c = getCore(); if (!c) return;
      const item = (Array.isArray(c.getSettings().savedReplays) ? c.getSettings().savedReplays as any[] : [])[Number(d.i || 0)];
      if (item?.code) { c.closeFeatureModal(); c.playReplayCode(item.code); }
    },
  };

  function onDocumentInput(e: Event) {
    const t = e.target as HTMLInputElement | HTMLSelectElement | null;
    if (t?.id?.startsWith('cc')) syncDraftFromDom();
    else if (t?.id === 'ctName') customTourDraft.name = t.value.slice(0, 26);
  }
  function onDocumentChange(e: Event) {
    const t = e.target as HTMLInputElement | HTMLSelectElement | null; if (!t) return;
    if (t.id === 'ctCount') {
      syncTourDraftFromDom();
      customTourDraft.count = Number(t.value) === 16 ? 16 : Number(t.value) === 4 ? 4 : 8;
      const c = getCore(); if (c) fillTourTeams(c);
      openCustomTourModal();
    } else if (['ctFmt', 'ctTwoLeg', 'ctName', 'ctMyTeam'].includes(t.id)) syncTourDraftFromDom();
    else if (t.id?.startsWith('cc')) syncDraftFromDom();
  }

  return { actions, onMatchEnd, onDocumentInput, onDocumentChange, openChallengesModal, openClubCreatorModal, openCustomTourModal, openArcadeModal, openDailyMatchModal, openReplayModal };
}

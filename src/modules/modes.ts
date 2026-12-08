import { Rng } from '../core/rng';
import type { CoreBridgeApi, CustomClubDef, MatchResultPayload, TraitId } from './bridge';
import { COW_TRAITS, traitBadgeHtml } from './traits';

export interface ChallengeDef {
  id: string;
  title: string;
  desc: string;
  badge: string;
  tAId: string;
  tBId: string;
  size: number;
  timeSec: number;
  startScore: [number, number];
  weather: string;
  tod: string;
  diff: number;
  startRedTeam0?: number;
  mutTurbo?: boolean;
  goalHint: string;
  coinPerStar: number;
}

export const CHALLENGES: ChallengeDef[] = [
  {
    id: 'comeback_02',
    title: 'Камбэк с 0:2',
    desc: 'Ты горишь 0:2 за 55 секунд до конца. Вырви победу на характере!',
    badge: '🔥 Сценарий 1',
    tAId: 'bur',
    tBId: 'll_rma',
    size: 5,
    timeSec: 55,
    startScore: [0, 2],
    weather: 'clear',
    tod: 'dusk',
    diff: 1,
    goalHint: 'Победа (1★), победа +2 (2★), победа без пропущенных (3★)',
    coinPerStar: 350,
  },
  {
    id: 'iron_10men',
    title: 'Железный щит',
    desc: 'Один твой игрок удалён! Выстои и добей фаворита 10 против 11.',
    badge: '🛡️ Сценарий 2',
    tAId: 'll_atm',
    tBId: 'll_bar',
    size: 11,
    timeSec: 60,
    startScore: [1, 1],
    weather: 'clear',
    tod: 'night',
    diff: 2,
    startRedTeam0: 1,
    goalHint: 'Ничья (1★), победа (2★), победа в 2+ мяча (3★)',
    coinPerStar: 450,
  },
  {
    id: 'snow_sniper',
    title: 'Снежный снайпер',
    desc: 'Снегопад и скользкое поле. Бей издали и побеждай в 5×5.',
    badge: '❄️ Сценарий 3',
    tAId: 'bl_bay',
    tBId: 'l1_psg',
    size: 5,
    timeSec: 60,
    startScore: [0, 0],
    weather: 'snow',
    tod: 'day',
    diff: 1,
    goalHint: 'Победа (1★), дальний гол + победа (2★), победа +3 и дальний гол (3★)',
    coinPerStar: 400,
  },
  {
    id: 'turbo_gold',
    title: 'Турбо-блиц до 3',
    desc: 'Режим Турбо! На счёте 1:1 нужно забить 3-й и выиграть за 45 секунд.',
    badge: '⚡ Сценарий 4',
    tAId: 'pl_mci',
    tBId: 'pl_liv',
    size: 5,
    timeSec: 45,
    startScore: [1, 1],
    weather: 'clear',
    tod: 'day',
    diff: 1,
    mutTurbo: true,
    goalHint: 'Победа (1★), ≥3 гола команды (2★), победа с ≥4 голами (3★)',
    coinPerStar: 380,
  },
  {
    id: 'wings_acrobat',
    title: 'Прорыв под дождём',
    desc: 'Ливень, счёт 0:1. Задействуй навесы и победи в большом матче 11×11.',
    badge: '🌧️ Сценарий 5',
    tAId: 'pl_ars',
    tBId: 'sa_int',
    size: 11,
    timeSec: 60,
    startScore: [0, 1],
    weather: 'rain',
    tod: 'night',
    diff: 2,
    goalHint: 'Победа (1★), 2+ гола и победа (2★), 3+ гола и победа (3★)',
    coinPerStar: 420,
  },
];

export function evaluateChallengeStars(def: ChallengeDef, payload: MatchResultPayload): number {
  const [ga, gb] = payload.score;
  const win = ga > gb;
  const draw = ga === gb;
  const diff = ga - gb;
  const longGoals = payload.stats?.longGoals?.[0] || 0;

  switch (def.id) {
    case 'comeback_02':
      if (!win) return 0;
      if (gb === def.startScore[1] && diff >= 2) return 3;
      if (diff >= 2 || gb === def.startScore[1]) return 2;
      return 1;
    case 'iron_10men':
      if (win && diff >= 2) return 3;
      if (win) return 2;
      if (draw) return 1;
      return 0;
    case 'snow_sniper':
      if (!win) return 0;
      if (diff >= 3 && longGoals >= 1) return 3;
      if (longGoals >= 1 || diff >= 2) return 2;
      return 1;
    case 'turbo_gold':
      if (!win) return 0;
      if (ga >= 4) return 3;
      if (ga >= 3) return 2;
      return 1;
    case 'wings_acrobat':
      if (!win) return 0;
      if (ga >= 3) return 3;
      if (ga >= 2) return 2;
      return 1;
    default:
      return win ? 2 : draw ? 1 : 0;
  }
}

export function generateClubCrestSvg(club: Pick<CustomClubDef, 'c1' | 'c2' | 'shield' | 'emblem' | 'code'>): string {
  const c1 = /^#[0-9a-f]{6}$/i.test(club.c1) ? club.c1 : '#22c55e';
  const c2 = /^#[0-9a-f]{6}$/i.test(club.c2) ? club.c2 : '#111827';
  const shieldPath =
    club.shield === 1
      ? 'M16,6 H84 V56 Q84,82 50,94 Q16,82 16,56 Z'
      : club.shield === 2
      ? 'M50,6 L88,24 V56 L50,94 L12,56 V24 Z'
      : 'M14,10 Q50,4 86,10 V52 Q86,80 50,94 Q14,80 14,52 Z';
  const icons = ['🐮', '⚡', '👑', '🔥', '🛡️'];
  const icon = icons[Math.abs(club.emblem || 0) % icons.length];
  return `<svg viewBox="0 0 100 100" class="cbClubSvg" aria-hidden="true"><path d="${shieldPath}" fill="${c1}" stroke="${c2}" stroke-width="6"/><path d="M22,20 H78 V48 H22 Z" fill="${c2}" opacity=".35"/><text x="50" y="54" text-anchor="middle" font-size="28">${icon}</text><text x="50" y="79" text-anchor="middle" fill="#fff" font-size="15" font-weight="900">${String(club.code || 'CLB').slice(0, 3).toUpperCase()}</text></svg>`;
}

export function buildDeterministicDaily(dateStr: string): {
  date: string;
  tAId: string;
  tBId: string;
  size: number;
  weather: string;
  tod: string;
  diff: number;
  title: string;
} {
  let seed = 0;
  for (let i = 0; i < dateStr.length; i++) seed = (seed * 131 + dateStr.charCodeAt(i)) | 0;
  const r = new Rng(seed || 2026);
  const clubs = ['ll_rma', 'll_bar', 'bl_bay', 'pl_mci', 'pl_ars', 'l1_psg', 'pl_liv', 'sa_int', 'bur', 'rog'];
  const idxA = r.int(clubs.length);
  let idxB = r.int(clubs.length);
  if (idxB === idxA) idxB = (idxA + 1) % clubs.length;
  const weathers = ['clear', 'rain', 'snow', 'fog'];
  const tods = ['day', 'dusk', 'night'];
  return {
    date: dateStr,
    tAId: clubs[idxA],
    tBId: clubs[idxB],
    size: r.next() < 0.45 ? 5 : 11,
    weather: r.pick(weathers),
    tod: r.pick(tods),
    diff: r.next() < 0.5 ? 1 : 2,
    title: `Матч дня · ${dateStr}`,
  };
}

export function createModesModule(
  getCore: () => CoreBridgeApi | null,
  onAwardCoins: (coins: number, reason: string) => void,
) {
  let clubDraft: CustomClubDef = {
    id: 'cc_' + Date.now().toString(36),
    name: 'Мой Клуб',
    code: 'МКБ',
    c1: '#22c55e',
    c2: '#1e293b',
    pat: 1,
    shield: 0,
    emblem: 0,
    stadium: 'meadow',
    pyro: 'fireworks',
    spd: 4,
    pow: 4,
    def: 4,
    trait: 'playmaker',
  };

  let customTourDraft = {
    name: 'Кубок Пастбища',
    format: 'groups_ko' as 'league' | 'groups_ko' | 'ko',
    count: 8,
    twoLeg: true,
    teamIds: [] as string[],
    myTeam: '',
  };

  let dailyCache: { challenge: any; leaderboard: any[] } | null = null;
  let challengeFilter: 'all' | 'todo' = 'all';

  /* ---------- A4 Challenges ---------- */
  function openChallengesModal() {
    const core = getCore();
    if (!core) return;
    const s = core.getSettings();
    const starsMap = (s.challengeStars && typeof s.challengeStars === 'object' ? s.challengeStars : {}) as Record<string, number>;
    const esc = core.esc;

    const totalStars = CHALLENGES.reduce((sum, c) => sum + Math.min(3, Math.max(0, Number(starsMap[c.id]) || 0)), 0);
    const maxStars = CHALLENGES.length * 3;
    const earnedCoins = CHALLENGES.reduce(
      (sum, c) => sum + Math.min(3, Math.max(0, Number(starsMap[c.id]) || 0)) * c.coinPerStar,
      0,
    );
    const pct = maxStars > 0 ? Math.round((totalStars / maxStars) * 100) : 0;

    const visibleChallenges =
      challengeFilter === 'todo'
        ? CHALLENGES.filter((c) => (Number(starsMap[c.id]) || 0) < 3)
        : CHALLENGES;

    const cards = visibleChallenges.length
      ? visibleChallenges
          .map((c) => {
            const earned = Math.min(3, Math.max(0, Number(starsMap[c.id]) || 0));
            const tA = core.teamById(c.tAId);
            const tB = core.teamById(c.tBId);
            const starsStr = '★'.repeat(earned) + '☆'.repeat(3 - earned);
            return `<div class="cbModeCard ${earned >= 3 ? 'is-cleared' : ''}">
        <div class="cbModeHead"><span class="cbModeBadge">${c.badge}</span><b class="cbStars">${starsStr}</b></div>
        <h3>${esc(c.title)}</h3>
        <p class="help sm">${esc(c.desc)}</p>
        <div class="cbModeMeta">${esc(tA.name)} vs ${esc(tB.name)} · ${c.size}×${c.size} · ${c.timeSec}с</div>
        <div class="cbModeGoal">${esc(c.goalHint)}</div>
        <button class="mi pri" data-a="launchChallenge" data-id="${c.id}">▶ ${earned > 0 ? 'Переиграть' : 'Играть'} (🪙 ${c.coinPerStar}/★)</button>
      </div>`;
          })
          .join('')
      : '<div class="cbFeatureStat">Все сценарии уже пройдены на 3★! Переключи фильтр на «Все», чтобы переиграть любой матч.</div>';

    core.openFeatureModal(
      'challenges',
      'Испытания (Moments)',
      `<div class="cbFilterRow">
         <div class="cbFilterGroup">
           <button class="cbFilterChip ${challengeFilter === 'all' ? 'on' : ''}" data-a="toggleChallengeFilter" data-v="all">Все (${CHALLENGES.length})</button>
           <button class="cbFilterChip ${challengeFilter === 'todo' ? 'on' : ''}" data-a="toggleChallengeFilter" data-v="todo">Не пройдены на 3★</button>
         </div>
         <div class="cbStarProgress" title="Прогресс звёзд">
           <span>★ ${totalStars}/${maxStars}</span>
           <div class="cbStarTrack"><div class="cbStarFill" style="width:${pct}%"></div></div>
           <span class="cbCoinPill">🪙 ${earnedCoins}</span>
         </div>
       </div>
       <div class="cbModeGrid">${cards}</div>
       <button class="mi" data-a="featureClose">Закрыть</button>`,
    );
  }

  function launchChallenge(id: string) {
    const core = getCore();
    if (!core) return;
    const ch = CHALLENGES.find((c) => c.id === id);
    if (!ch) return;
    core.closeFeatureModal();
    core.launchMatch({
      tA: core.teamById(ch.tAId),
      tB: core.teamById(ch.tBId),
      size: ch.size,
      timeOverride: ch.timeSec,
      startScore: ch.startScore.slice(),
      startRedTeam0: ch.startRedTeam0 || 0,
      weatherOverride: ch.weather,
      todOverride: ch.tod,
      diffOverride: ch.diff,
      mutTurbo: !!ch.mutTurbo,
      challengeId: ch.id,
      versus: false,
      ko: false,
      comp: false,
    });
  }

  /* ---------- B3 Create-a-Club ---------- */
  function openClubCreatorModal() {
    const core = getCore();
    if (!core) return;
    const s = core.getSettings();
    const savedClubs = Array.isArray(s.customClubs) ? (s.customClubs as CustomClubDef[]) : [];
    const esc = core.esc;
    const ptsUsed = clubDraft.spd + clubDraft.pow + clubDraft.def;

    const existingHtml = savedClubs.length
      ? `<div class="cbSavedClubs"><h4>Мои созданные клубы (${savedClubs.length})</h4><div class="cbClubList">${savedClubs
          .map(
            (cl) => `<div class="cbClubRow">
              <div class="cbClubMini">${generateClubCrestSvg(cl)}</div>
              <div style="flex:1;min-width:0"><b>${esc(cl.name)}</b> <small>(${esc(cl.code)}) · ${COW_TRAITS[cl.trait]?.icon || '⚡'} ${COW_TRAITS[cl.trait]?.name || ''}</small></div>
              <button class="uxb sm ${s.myTeam === cl.id ? 'pri' : ''}" data-a="clubUseCustom" data-id="${esc(cl.id)}">${s.myTeam === cl.id ? '✓ Основной' : 'Выбрать'}</button>
              <button class="mi" style="width:auto" data-a="clubDeleteCustom" data-id="${esc(cl.id)}">✕</button>
            </div>`,
          )
          .join('')}</div></div>`
      : '';

    const traitsOpts = (Object.keys(COW_TRAITS) as TraitId[])
      .map((tid) => `<option value="${tid}" ${clubDraft.trait === tid ? 'selected' : ''}>${COW_TRAITS[tid].icon} ${COW_TRAITS[tid].name} — ${COW_TRAITS[tid].shortDesc}</option>`)
      .join('');

    core.openFeatureModal(
      'clubCreator',
      'Создать свой клуб',
      `<div class="cbCreatorLayout">
        <div class="cbCreatorPreview" id="cbCreatorPreviewBox">
          ${generateClubCrestSvg(clubDraft)}
          <b>${esc(clubDraft.name)}</b>
          <small>${esc(clubDraft.code)} · Суммарно очков: ${ptsUsed}/12</small>
          ${traitBadgeHtml(clubDraft.trait)}
        </div>
        <div class="cbCreatorForm">
          <div class="cbRow2">
            <label>Название клуба<input id="ccName" class="uxIn" maxlength="18" value="${esc(clubDraft.name)}"></label>
            <label>Код (3 буквы)<input id="ccCode" class="uxIn" maxlength="3" value="${esc(clubDraft.code)}"></label>
          </div>
          <div class="cbRow2">
            <label>Основной цвет<input id="ccC1" type="color" value="${esc(clubDraft.c1)}"></label>
            <label>Акцент цвет<input id="ccC2" type="color" value="${esc(clubDraft.c2)}"></label>
          </div>
          <div class="cbRow3">
            <label>Щит<select id="ccShield" class="uxIn"><option value="0" ${clubDraft.shield === 0 ? 'selected' : ''}>Классика</option><option value="1" ${clubDraft.shield === 1 ? 'selected' : ''}>Квадрат</option><option value="2" ${clubDraft.shield === 2 ? 'selected' : ''}>Алмаз</option></select></label>
            <label>Эмблема<select id="ccEmblem" class="uxIn">${['🐮 Корова', '⚡ Молния', '👑 Корона', '🔥 Огонь', '🛡️ Щит'].map((t, i) => `<option value="${i}" ${clubDraft.emblem === i ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
            <label>Узор формы<select id="ccPat" class="uxIn">${['Однотонная', 'Полосы', 'Диагональ', 'Рукава', 'Горизонталь'].map((t, i) => `<option value="${i}" ${clubDraft.pat === i ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
          </div>
          <div class="cbRow2">
            <label>Стадион<select id="ccStad" class="uxIn"><option value="meadow" ${clubDraft.stadium === 'meadow' ? 'selected' : ''}>Солнечный луг</option><option value="arena" ${clubDraft.stadium === 'arena' ? 'selected' : ''}>Большая арена</option><option value="night" ${clubDraft.stadium === 'night' ? 'selected' : ''}>Ночной прожектор</option><option value="snow" ${clubDraft.stadium === 'snow' ? 'selected' : ''}>Зимние горы</option></select></label>
            <label>Пиротехника<select id="ccPyro" class="uxIn"><option value="fireworks" ${clubDraft.pyro === 'fireworks' ? 'selected' : ''}>Салют</option><option value="classic" ${clubDraft.pyro === 'classic' ? 'selected' : ''}>Классика</option><option value="smoke" ${clubDraft.pyro === 'smoke' ? 'selected' : ''}>Дым</option><option value="neon" ${clubDraft.pyro === 'neon' ? 'selected' : ''}>Неон</option></select></label>
          </div>
          <label>Игровой стиль (PlayStyle)<select id="ccTrait" class="uxIn">${traitsOpts}</select></label>
          <div class="cbStatAlloc">
            <div class="cbStatItem"><span>Скорость (${clubDraft.spd})</span><div><button class="uxb sm" data-a="ccStat" data-k="spd" data-v="-1">−</button><button class="uxb sm" data-a="ccStat" data-k="spd" data-v="1">+</button></div></div>
            <div class="cbStatItem"><span>Удар (${clubDraft.pow})</span><div><button class="uxb sm" data-a="ccStat" data-k="pow" data-v="-1">−</button><button class="uxb sm" data-a="ccStat" data-k="pow" data-v="1">+</button></div></div>
            <div class="cbStatItem"><span>Защита (${clubDraft.def})</span><div><button class="uxb sm" data-a="ccStat" data-k="def" data-v="-1">−</button><button class="uxb sm" data-a="ccStat" data-k="def" data-v="1">+</button></div></div>
          </div>
          <div class="uxRow wrap">
            <button class="mi pri" data-a="clubSaveCustom">💾 Сохранить клуб</button>
            <button class="mi" data-a="featureClose">Назад</button>
          </div>
        </div>
      </div>
      ${existingHtml}`,
    );
  }

  function syncDraftFromDom() {
    const g = (id: string) => (document.getElementById(id) as HTMLInputElement | HTMLSelectElement | null)?.value;
    const nm = g('ccName');
    const cd = g('ccCode');
    const c1 = g('ccC1');
    const c2 = g('ccC2');
    const sh = g('ccShield');
    const em = g('ccEmblem');
    const pt = g('ccPat');
    const st = g('ccStad');
    const py = g('ccPyro');
    const tr = g('ccTrait');
    if (nm !== undefined) clubDraft.name = nm.slice(0, 18);
    if (cd !== undefined) clubDraft.code = cd.toUpperCase().slice(0, 3);
    if (c1 && /^#[0-9a-f]{6}$/i.test(c1)) clubDraft.c1 = c1;
    if (c2 && /^#[0-9a-f]{6}$/i.test(c2)) clubDraft.c2 = c2;
    if (sh !== undefined) clubDraft.shield = Number(sh) || 0;
    if (em !== undefined) clubDraft.emblem = Number(em) || 0;
    if (pt !== undefined) clubDraft.pat = Number(pt) || 0;
    if (st) clubDraft.stadium = st;
    if (py) clubDraft.pyro = py;
    if (tr && COW_TRAITS[tr as TraitId]) clubDraft.trait = tr as TraitId;
    updateClubPreviewDom();
  }

  function updateClubPreviewDom() {
    const core = getCore();
    const box = document.getElementById('cbCreatorPreviewBox');
    if (!core || !box) return;
    const esc = core.esc;
    const ptsUsed = clubDraft.spd + clubDraft.pow + clubDraft.def;
    box.innerHTML = `${generateClubCrestSvg(clubDraft)}<b>${esc(clubDraft.name || 'Мой Клуб')}</b><small>${esc(clubDraft.code || 'CLB')} · Суммарно очков: ${ptsUsed}/12</small>${traitBadgeHtml(clubDraft.trait)}`;
  }

  function syncTourDraftFromDom() {
    const nameEl = document.getElementById('ctName') as HTMLInputElement | null;
    const fmtEl = document.getElementById('ctFmt') as HTMLSelectElement | null;
    const twoEl = document.getElementById('ctTwoLeg') as HTMLInputElement | null;
    const myEl = document.getElementById('ctMyTeam') as HTMLSelectElement | null;
    if (nameEl) customTourDraft.name = nameEl.value.slice(0, 26);
    if (fmtEl && ['league', 'groups_ko', 'ko'].includes(fmtEl.value)) customTourDraft.format = fmtEl.value as 'league' | 'groups_ko' | 'ko';
    if (twoEl) customTourDraft.twoLeg = twoEl.checked;
    if (myEl && myEl.value) customTourDraft.myTeam = myEl.value;
  }

  /* ---------- B3 Custom Tournament Builder ---------- */
  function openCustomTourModal() {
    const core = getCore();
    if (!core) return;
    const teams = core.getTeams();
    const s = core.getSettings();
    const esc = core.esc;
    const favId = String(s.myTeam || teams[0]?.id || 'bur');
    if (customTourDraft.teamIds.length < customTourDraft.count) {
      const rest = teams.filter((t) => t.id !== favId && !customTourDraft.teamIds.includes(t.id)).map((t) => t.id);
      const base = customTourDraft.teamIds.length ? customTourDraft.teamIds.slice() : [favId];
      customTourDraft.teamIds = base.concat(rest).slice(0, customTourDraft.count);
    }
    const selSet = new Set(customTourDraft.teamIds);
    const chosenTeams = teams.filter((t) => selSet.has(t.id));
    if (!customTourDraft.myTeam || !selSet.has(customTourDraft.myTeam)) {
      customTourDraft.myTeam = selSet.has(favId) ? favId : (chosenTeams[0]?.id || '');
    }

    core.openFeatureModal(
      'customTour',
      'Конструктор турнира',
      `<div class="cbFeatureStat">Выбери формат, количество участников (${customTourDraft.count}), свой клуб и команды, которые сразятся за трофей.</div>
       <div class="cbRow2">
         <label>Название турнира<input id="ctName" class="uxIn" maxlength="26" value="${esc(customTourDraft.name)}"></label>
         <label>Формат<select id="ctFmt" class="uxIn">
           <option value="league" ${customTourDraft.format === 'league' ? 'selected' : ''}>Лига (все со всеми)</option>
           <option value="groups_ko" ${customTourDraft.format === 'groups_ko' ? 'selected' : ''}>Группы + плей-офф</option>
           <option value="ko" ${customTourDraft.format === 'ko' ? 'selected' : ''}>Плей-офф на вылет</option>
         </select></label>
       </div>
       <div class="cbRow2">
         <label>Участников<select id="ctCount" class="uxIn">
           <option value="4" ${customTourDraft.count === 4 ? 'selected' : ''}>4 команды</option>
           <option value="8" ${customTourDraft.count === 8 ? 'selected' : ''}>8 команд</option>
           <option value="16" ${customTourDraft.count === 16 ? 'selected' : ''}>16 команд</option>
         </select></label>
         <label>Твоя команда<select id="ctMyTeam" class="uxIn">${chosenTeams.map((t) => `<option value="${esc(t.id)}" ${customTourDraft.myTeam === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label>
       </div>
       <label style="display:flex;align-items:center;gap:8px;margin-top:6px"><input type="checkbox" id="ctTwoLeg" ${customTourDraft.twoLeg ? 'checked' : ''}> Двухматчевый плей-офф (дом/выезд)</label>
       <div class="cbTourTeamCounter">Выбрано команд: <b>${selSet.size} / ${customTourDraft.count}</b> <button class="uxb sm" data-a="ctAutoFill">⚡ Авто-набор</button></div>
       <div class="cbTourTeamGrid">
         ${teams
           .map((t) => {
             const on = selSet.has(t.id);
             return `<button class="cbTourChip ${on ? 'on' : ''}" data-a="ctToggleTeam" data-id="${esc(t.id)}">${t.custom ? '🎨 ' : ''}${esc(t.name)}</button>`;
           })
           .join('')}
       </div>
       <div class="uxRow wrap">
         <button class="mi pri" data-a="ctStart" ${selSet.size === customTourDraft.count ? '' : 'disabled'}>🏆 Начать турнир</button>
         <button class="mi" data-a="featureClose">Отмена</button>
       </div>`,
    );
  }

  /* ---------- B4 Arcade Modes ---------- */
  function openArcadeModal() {
    const core = getCore();
    if (!core) return;
    const s = core.getSettings();
    const best = (s.arcadeBest && typeof s.arcadeBest === 'object' ? s.arcadeBest : { gkSurvival: 0, footTennisWins: 0 }) as Record<string, number>;

    core.openFeatureModal(
      'arcade',
      'Аркадные мини-режимы',
      `<div class="cbModeGrid">
        <div class="cbModeCard">
          <div class="cbModeHead"><span class="cbModeBadge">🎾 2 × 2</span><b>Побед: ${Number(best.footTennisWins) || 0}</b></div>
          <h3>Коровий футтеннис 2×2</h3>
          <p class="help sm">Центральная 3D-сетка делит поле пополам. Максимум 1 отскок на своей половине и переброс выше сетки!</p>
          <div class="cbRulePills">
            <span class="cbRulePill">До 7 очков</span>
            <span class="cbRulePill">1 отскок</span>
            <span class="cbRulePill">🪙 +280 за победу</span>
          </div>
          <button class="mi pri" data-a="launchFootTennis">▶ Играть в футтеннис</button>
        </div>
        <div class="cbModeCard">
          <div class="cbModeHead"><span class="cbModeBadge">🧤 Вратарь</span><b>Рекорд: ${Number(best.gkSurvival) || 0}</b></div>
          <h3>Выживание вратаря</h3>
          <p class="help sm">Управляй вратарём, читай траекторию и отбивай волны ударов: кручёные, низовые и парашюты.</p>
          <div class="cbRulePills">
            <span class="cbRulePill">A / D + Пробел</span>
            <span class="cbRulePill">3 жизни</span>
            <span class="cbRulePill">Волны ударов</span>
          </div>
          <button class="mi pri" data-a="launchGkSurvival">▶ Выйти в ворота</button>
        </div>
      </div>
      <div class="cbCreatorBanner">
        <div><b>🛠️ Конструкторы</b><p class="help sm">Создай свой клуб с уникальным гербом и PlayStyle или запусти свой турнир до 16 команд.</p></div>
        <div class="uxRow wrap">
          <button class="mi" data-a="openClubCreator">🎨 Создать клуб</button>
          <button class="mi" data-a="openCustomTour">🏆 Свой турнир</button>
        </div>
      </div>
      <button class="mi" data-a="featureClose">Закрыть</button>`,
    );
  }

  /* ---------- В2 Daily Match of the Day ---------- */
  async function openDailyMatchModal() {
    const core = getCore();
    if (!core) return;
    const today = new Date().toISOString().slice(0, 10);
    let challenge: ReturnType<typeof buildDeterministicDaily> & { teamA?: string; teamB?: string } = buildDeterministicDaily(today);
    let lb: any[] = [];
    try {
      const res = await fetch('/api/daily');
      if (res.ok) {
        const data = await res.json();
        if (data?.challenge) challenge = data.challenge;
        if (Array.isArray(data?.leaderboard)) lb = data.leaderboard;
      }
    } catch {
      // deterministic offline fallback
    }
    dailyCache = { challenge, leaderboard: lb };
    const tA = core.teamById(challenge.tAId || challenge.teamA || 'bur');
    const tB = core.teamById(challenge.tBId || challenge.teamB || 'rog');
    const sz = challenge.size || 5;
    const esc = core.esc;
    const ds = (core.getSettings().dailyStats || {}) as Record<string, any>;
    const weatherNames: Record<string, string> = {
      clear: 'Ясно',
      rain: 'Дождь',
      snow: 'Снег',
      fog: 'Туман',
    };
    const wLabel = weatherNames[String(challenge.weather || 'clear')] || String(challenge.weather || 'Ясно');

    core.openFeatureModal(
      'daily',
      'Матч дня',
      `<div class="cbDailyHero">
        <div>
          <span class="cbModeBadge">📅 ${esc(challenge.date || today)}</span>
          <h3>${esc(tA.name)} vs ${esc(tB.name)}</h3>
          <div class="cbRulePills" style="margin-top:6px">
            <span class="cbRulePill">${sz}×${sz}</span>
            <span class="cbRulePill">${esc(wLabel)}</span>
            <span class="cbRulePill">${challenge.diff === 2 ? 'Высокая' : 'Средняя'}</span>
            <span class="cbRulePill">Рекорд: ${ds.lastDate === today ? ds.bestPoints || 0 : 0} очк.</span>
          </div>
          <div class="cbRulePills" style="margin-top:6px">
            <span class="cbRulePill">Победа +300</span>
            <span class="cbRulePill">Разница ×40</span>
            <span class="cbRulePill">Гол +15</span>
            <span class="cbRulePill">xG ×10</span>
          </div>
        </div>
        <button class="mi pri" data-a="launchDailyMatch">▶ Сыграть матч дня</button>
      </div>
      <div class="nxPanel">
        <h3>Глобальная таблица дня</h3>
        ${lb.length ? lb.slice(0, 10).map((r, i) => `<div class="cbLbRow ${i === 0 ? 'top1' : i === 1 ? 'top2' : i === 2 ? 'top3' : ''}"><b>#${i + 1}</b><span>${esc(r.name)} (${r.scoreFor}:${r.scoreAgainst})</span><strong>${r.points} очк.</strong></div>`).join('') : '<p class="help sm">Пока нет результатов за сегодня — стань первым лидером!</p>'}
      </div>
      <button class="mi" data-a="featureClose">Закрыть</button>`,
    );
  }

  /* ---------- В3 Replay Share & Codec UI ---------- */
  function openReplayModal(initialCode?: string) {
    const core = getCore();
    if (!core) return;
    const esc = core.esc;
    const code = initialCode || core.getLastReplayCode() || '';
    const saved = Array.isArray(core.getSettings().savedReplays) ? (core.getSettings().savedReplays as Array<{ id?: string; title: string; code: string; date: string }>) : [];

    core.openFeatureModal(
      'replays',
      'Повторы и экспорт (CBREP1)',
      `<div class="cbFeatureStat">Скопируй код последнего гола/матча, загрузи короткий код на сервер для друзей или воспроизведи чужой повтор прямо в 3D.</div>
       <label>Код текущего повтора<textarea id="cbRepOut" class="uxIn nxTa" readonly placeholder="Сыграй или дождись гола, чтобы получить код CBREP1:...">${esc(code)}</textarea></label>
       <div class="uxRow wrap">
         <button class="mi" data-a="replayCopyCode" ${code ? '' : 'disabled'}>📋 Скопировать код</button>
         <button class="mi pri" data-a="replayUploadShort" ${code ? '' : 'disabled'}>☁️ Получить короткий ID</button>
       </div>
       <div id="cbRepShortBox" class="cbFeatureStat hide"></div>
       <hr style="border-color:rgba(255,255,255,.1);margin:12px 0">
       <label>Вставь код <code>CBREP1:...</code> или 6-значный ID с сервера<textarea id="cbRepIn" class="uxIn nxTa" placeholder="Например: CBREP1:... или A4F91C"></textarea></label>
       <div class="uxRow wrap">
         <button class="mi pri" data-a="replayPlayFromInput">▶ Смотреть повтор в 3D</button>
         <button class="mi" data-a="featureClose">Закрыть</button>
       </div>
       ${saved.length ? `<h4>Сохранённые повторы</h4><div class="cbClubList">${saved.slice(0, 6).map((r, i) => `<div class="cbClubRow"><div><b>${esc(r.title)}</b> <small>${esc(r.id || '')} · ${esc(r.date)}</small></div><button class="uxb sm pri" data-a="replayPlaySaved" data-i="${i}">▶</button></div>`).join('')}</div>` : ''}`,
    );
  }

  /* ---------- Match End Evaluation ---------- */
  async function onMatchEnd(payload: MatchResultPayload) {
    const core = getCore();
    if (!core) return;
    const cfg = payload.cfg;
    const s = core.getSettings();

    if (cfg?.challengeId) {
      const def = CHALLENGES.find((c) => c.id === cfg.challengeId);
      if (def) {
        const stars = evaluateChallengeStars(def, payload);
        if (!s.challengeStars || typeof s.challengeStars !== 'object') s.challengeStars = {};
        const map = s.challengeStars as Record<string, number>;
        const prev = Number(map[def.id]) || 0;
        if (stars > prev) {
          map[def.id] = stars;
          const deltaCoins = (stars - prev) * def.coinPerStar;
          onAwardCoins(deltaCoins, `Испытание «${def.title}» (${stars}★)`);
        }
        core.saveSettings();
      }
    }

    if (cfg?.dailyDate) {
      const [ga, gb] = payload.score;
      const xgFor = Number(payload.stats?.xg?.[0] || 0);
      const winPts = ga > gb ? 300 : ga === gb ? 100 : 25;
      const points = winPts + (ga - gb) * 40 + ga * 15 + Math.round(xgFor * 10);
      const ds = (s.dailyStats && typeof s.dailyStats === 'object' ? s.dailyStats : { played: 0, bestPoints: 0, lastDate: '' }) as Record<string, any>;
      ds.played = (Number(ds.played) || 0) + 1;
      if (ds.lastDate !== cfg.dailyDate || points > (Number(ds.bestPoints) || 0)) {
        ds.bestPoints = points;
        ds.lastDate = cfg.dailyDate;
      }
      s.dailyStats = ds;
      core.saveSettings();
      const np = (s.netProfileV41 && typeof s.netProfileV41 === 'object' ? s.netProfileV41 : {}) as Record<string, any>;
      const playerId = String(np.id || 'local-' + (s.netNick || 'cow'));
      const playerName = String(s.netNick || 'Игрок').slice(0, 20);
      try {
        await fetch('/api/daily/score', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: playerId, name: playerName, scoreFor: ga, scoreAgainst: gb, xgFor }),
        });
      } catch {
        // offline
      }
      onAwardCoins(ga > gb ? 400 : 160, 'Матч дня');
    }

    if (cfg?.customMode === 'foottennis' && payload.score[0] > payload.score[1]) {
      const ab = (s.arcadeBest && typeof s.arcadeBest === 'object' ? s.arcadeBest : { gkSurvival: 0, footTennisWins: 0 }) as Record<string, number>;
      ab.footTennisWins = (Number(ab.footTennisWins) || 0) + 1;
      s.arcadeBest = ab;
      core.saveSettings();
      onAwardCoins(280, 'Победа в футтеннисе');
    }
  }

  const actions: Record<string, (d?: Record<string, any>) => any> = {
    challenges: () => openChallengesModal(),
    toggleChallengeFilter: (d = {}) => {
      challengeFilter = d.v === 'todo' ? 'todo' : 'all';
      openChallengesModal();
    },
    launchChallenge: (d = {}) => launchChallenge(String(d.id || '')),
    openClubCreator: () => openClubCreatorModal(),
    ccStat(d = {}) {
      syncDraftFromDom();
      const k = String(d.k || '') as 'spd' | 'pow' | 'def';
      const delta = Number(d.v || 0);
      if (!['spd', 'pow', 'def'].includes(k)) return;
      const next = Math.max(1, Math.min(5, clubDraft[k] + delta));
      const sum = clubDraft.spd + clubDraft.pow + clubDraft.def - clubDraft[k] + next;
      if (sum > 12) {
        getCore()?.toast('Максимум 12 очков на три характеристики');
        return;
      }
      clubDraft[k] = next;
      openClubCreatorModal();
    },
    clubSaveCustom() {
      const core = getCore();
      if (!core) return;
      syncDraftFromDom();
      const name = clubDraft.name.trim() || 'Мой Клуб';
      const code = (clubDraft.code.trim() || name.slice(0, 3)).toUpperCase();
      const club: CustomClubDef = {
        ...clubDraft,
        id: 'cc_' + Date.now().toString(36),
        name,
        code,
      };
      const s = core.getSettings();
      if (!Array.isArray(s.customClubs)) s.customClubs = [];
      (s.customClubs as CustomClubDef[]).push(club);
      core.registerCustomClubInTeams(club);
      core.saveSettings();
      core.renderHome();
      core.toast(`Клуб «${name}» добавлен!`);
      openClubCreatorModal();
    },
    clubUseCustom(d = {}) {
      const core = getCore();
      if (!core) return;
      const id = String(d.id || '');
      const s = core.getSettings();
      const clubs = Array.isArray(s.customClubs) ? (s.customClubs as CustomClubDef[]) : [];
      const cl = clubs.find((x) => x.id === id);
      if (!cl) return;
      core.registerCustomClubInTeams(cl);
      s.myTeam = cl.id;
      core.saveSettings();
      core.renderHome();
      core.toast(`Клуб «${cl.name}» выбран основным!`);
      openClubCreatorModal();
    },
    clubDeleteCustom(d = {}) {
      const core = getCore();
      if (!core) return;
      const id = String(d.id || '');
      const s = core.getSettings();
      if (Array.isArray(s.customClubs)) {
        s.customClubs = (s.customClubs as CustomClubDef[]).filter((x) => x.id !== id);
        core.unregisterCustomClubFromTeams(id);
        core.saveSettings();
      }
      core.renderHome();
      openClubCreatorModal();
    },
    openCustomTour: () => openCustomTourModal(),
    ctAutoFill() {
      const core = getCore();
      if (!core) return;
      syncTourDraftFromDom();
      const teams = core.getTeams();
      const favId = String(core.getSettings().myTeam || teams[0]?.id || 'bur');
      const ordered = [favId, ...teams.filter((t) => t.id !== favId).map((t) => t.id)];
      customTourDraft.teamIds = ordered.slice(0, customTourDraft.count);
      customTourDraft.myTeam = favId;
      openCustomTourModal();
    },
    ctToggleTeam(d = {}) {
      syncTourDraftFromDom();
      const id = String(d.id || '');
      if (!id) return;
      if (customTourDraft.teamIds.includes(id)) {
        customTourDraft.teamIds = customTourDraft.teamIds.filter((x) => x !== id);
        if (customTourDraft.myTeam === id) customTourDraft.myTeam = customTourDraft.teamIds[0] || '';
      } else if (customTourDraft.teamIds.length < customTourDraft.count) {
        customTourDraft.teamIds.push(id);
      } else {
        getCore()?.toast(`Лимит участников: ${customTourDraft.count}`);
      }
      openCustomTourModal();
    },
    ctStart() {
      const core = getCore();
      if (!core) return;
      syncTourDraftFromDom();
      const name = customTourDraft.name.trim() || 'Свой турнир';
      const fmt = customTourDraft.format;
      const twoLeg = customTourDraft.twoLeg;
      if (customTourDraft.teamIds.length !== customTourDraft.count) {
        core.toast(`Выбери ровно ${customTourDraft.count} команд`);
        return;
      }
      const myTeam = customTourDraft.teamIds.includes(customTourDraft.myTeam)
        ? customTourDraft.myTeam
        : customTourDraft.teamIds[0];
      const s = core.getSettings();
      const c = core.newComp('custom', myTeam, {
        name,
        format: fmt,
        teams: customTourDraft.teamIds.slice(),
        twoLeg,
      });
      s.comp = c;
      core.setComp(c);
      core.saveSettings();
      core.closeFeatureModal();
      core.enterHub();
    },
    arcade: () => openArcadeModal(),
    launchFootTennis() {
      const core = getCore();
      if (!core) return;
      core.closeFeatureModal();
      const teams = core.getTeams();
      const s = core.getSettings();
      const tA = core.teamById(String(s.myTeam || '')) || teams[0];
      const tB = teams.find((t) => t.id !== tA.id) || teams[1] || teams[0];
      core.launchMatch({
        tA,
        tB,
        size: 2,
        customMode: 'foottennis',
        timeOverride: 180,
        versus: false,
        ko: false,
        comp: false,
      });
    },
    launchGkSurvival() {
      const core = getCore();
      if (!core) return;
      core.closeFeatureModal();
      const teams = core.getTeams();
      const s = core.getSettings();
      const tA = core.teamById(String(s.myTeam || '')) || teams[0];
      const tB = teams.find((t) => t.id !== tA.id) || teams[1] || teams[0];
      core.launchMatch({
        tA,
        tB,
        size: 5,
        customMode: 'gkSurvival',
        timeOverride: 300,
        versus: false,
        ko: false,
        comp: false,
      });
    },
    dailyMatch: () => void openDailyMatchModal(),
    launchDailyMatch() {
      const core = getCore();
      if (!core) return;
      const ch = dailyCache?.challenge || buildDeterministicDaily(new Date().toISOString().slice(0, 10));
      core.closeFeatureModal();
      core.launchMatch({
        tA: core.teamById(ch.tAId || ch.teamA),
        tB: core.teamById(ch.tBId || ch.teamB),
        size: ch.size || 5,
        weatherOverride: ch.weather || 'clear',
        todOverride: ch.tod || 'day',
        diffOverride: ch.diff ?? 1,
        dailyDate: ch.date || new Date().toISOString().slice(0, 10),
        versus: false,
        ko: false,
        comp: false,
      });
    },
    replayShareGoal: () => openReplayModal(),
    replayCopyCode() {
      const core = getCore();
      const el = document.getElementById('cbRepOut') as HTMLTextAreaElement | null;
      if (!el || !el.value) return;
      navigator.clipboard?.writeText(el.value).catch(() => {});
      core?.toast('Код повтора скопирован');
    },
    async replayUploadShort() {
      const core = getCore();
      if (!core) return;
      const el = document.getElementById('cbRepOut') as HTMLTextAreaElement | null;
      const code = el?.value?.trim() || '';
      if (!code.startsWith('CBREP1:')) {
        core.toast('Сначала запиши повтор');
        return;
      }
      try {
        const res = await fetch('/api/replays', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: 'Гол Cowball',
            author: String(core.getSettings().netNick || 'Игрок').slice(0, 20),
            code,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.id) throw new Error(data.error || 'Ошибка загрузки');
        const box = document.getElementById('cbRepShortBox');
        if (box) {
          box.classList.remove('hide');
          box.innerHTML = `Короткий код загружен: <b style="font-size:16px;color:#b8ff3d">${core.esc(data.id)}</b>`;
        }
        const s = core.getSettings();
        if (!Array.isArray(s.savedReplays)) s.savedReplays = [];
        (s.savedReplays as any[]).unshift({ id: data.id, title: 'Повтор ' + data.id, code, date: new Date().toLocaleDateString('ru-RU') });
        s.savedReplays = (s.savedReplays as any[]).slice(0, 12);
        core.saveSettings();
        core.toast(`Загружено: код ${data.id}`);
      } catch (e: any) {
        core.toast('Не удалось загрузить: ' + (e?.message || e));
      }
    },
    async replayPlayFromInput() {
      const core = getCore();
      if (!core) return;
      const inp = document.getElementById('cbRepIn') as HTMLTextAreaElement | null;
      let val = inp?.value?.trim() || '';
      if (!val) {
        core.toast('Вставь код повтора или 6-значный ID');
        return;
      }
      if (!val.startsWith('CBREP1:')) {
        try {
          const res = await fetch(`/api/replays/${encodeURIComponent(val.toUpperCase())}`);
          const data = await res.json();
          if (!res.ok || !data?.replay?.code) throw new Error('Не найдено');
          val = data.replay.code;
        } catch {
          core.toast('Код повтора не найден');
          return;
        }
      }
      core.closeFeatureModal();
      if (!core.playReplayCode(val)) {
        core.toast('Повреждённый код повтора');
      }
    },
    replayPlaySaved(d = {}) {
      const core = getCore();
      if (!core) return;
      const saved = Array.isArray(core.getSettings().savedReplays) ? (core.getSettings().savedReplays as any[]) : [];
      const item = saved[Number(d.i || 0)];
      if (!item?.code) return;
      core.closeFeatureModal();
      core.playReplayCode(item.code);
    },
  };

  function onDocumentInput(e: Event) {
    const t = e.target as HTMLInputElement | HTMLSelectElement | null;
    if (!t) return;
    if (t.id?.startsWith('cc')) {
      syncDraftFromDom();
    } else if (t.id === 'ctName') {
      customTourDraft.name = t.value.slice(0, 26);
    }
  }

  function onDocumentChange(e: Event) {
    const t = e.target as HTMLInputElement | HTMLSelectElement | null;
    if (!t) return;
    if (t.id === 'ctCount') {
      syncTourDraftFromDom();
      customTourDraft.count = Number(t.value) === 16 ? 16 : Number(t.value) === 4 ? 4 : 8;
      const core = getCore();
      if (core) {
        const teams = core.getTeams();
        const favId = String(core.getSettings().myTeam || teams[0]?.id || 'bur');
        const ordered = [favId, ...teams.filter((x) => x.id !== favId).map((x) => x.id)];
        customTourDraft.teamIds = ordered.slice(0, customTourDraft.count);
      }
      openCustomTourModal();
    } else if (t.id === 'ctFmt' || t.id === 'ctTwoLeg' || t.id === 'ctName' || t.id === 'ctMyTeam') {
      syncTourDraftFromDom();
    } else if (t.id?.startsWith('cc')) {
      syncDraftFromDom();
    }
  }

  return {
    actions,
    onMatchEnd,
    onDocumentInput,
    onDocumentChange,
    openChallengesModal,
    openClubCreatorModal,
    openCustomTourModal,
    openArcadeModal,
    openDailyMatchModal,
    openReplayModal,
  };
}

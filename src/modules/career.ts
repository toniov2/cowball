import type { CoreBridgeApi, CoreTeamRef, MatchResultPayload } from './bridge';
import type { Rng } from '../core/rng';
import { clamp, byId } from './shared';

export interface CareerPlayer {
  id: string; name: string; pos: string; rating: number; fee: number; spd: number; pow: number; def: number;
  wage?: number; kind?: string; signedSeason?: number; potential?: number; created?: number;
}
export interface CareerState {
  clubId: string; leagueId: string; division: 1 | 2; season: number; titles: number; points: number;
  budget: number; wageCap: number; squadFatigue: number; autoRotate: boolean; formBoost: number;
  roster: CareerPlayer[]; academy: CareerPlayer[];
  transfers: Array<{ id: string; name: string; kind: string; fee: number; date: string }>;
  history: Array<{ season: number; club: string; league: string; division: number; place: number; points: number; champion: boolean; cupWinner?: boolean }>;
  recordedSeason: number; seasonMatches: number; seasonWins: number; seasonDraws: number;
  seasonGoals: number; seasonConceded: number; seasonPoints: number; boardClaimedSeason: number;
  negLocks: Record<string, number>; tactic: 'balanced' | 'press' | 'counter' | 'possession' | 'defensive';
  trainingSessions: number; trainingLog: Array<{ name: string; focus: string; cost: number; date: string; season: number }>;
  sponsor: { id: string; name: string; matchesLeft: number; pay: number; perMatch: number; bonus: number; completed: boolean; started: number; completedAt?: number } | null;
  sponsorHistoryV42: Array<{ id: string; name: string; season: number; started: number }>;
  facilitiesV42: { training: boolean; scouting: boolean };
  financeHistoryV42: Array<{ title: string; delta: number; date: string }>;
  financeTotalsV42: { earned: number; spent: number; sponsor: number };
  financeProcessedV42: string[];
  cupProgress?: { round: number; roundName: string; opponentId: string; eliminated: boolean; won: boolean; playedInMatchdays: number } | null;
  jobOffers?: Array<{ clubId: string; clubName: string; leagueName: string; budgetBonus: number; roleNote: string }>;
}

const MARKET_PLAYERS: CareerPlayer[] = [
  { id: 'mk_1', name: 'Буян Скоростной', pos: 'НАП', rating: 74, fee: 820, spd: 4, pow: 4, def: 2 },
  { id: 'mk_2', name: 'Гранит Рогов', pos: 'ЗЩ', rating: 75, fee: 860, spd: 3, pow: 2, def: 5 },
  { id: 'mk_3', name: 'Милка Дирижёр', pos: 'ПЗ', rating: 76, fee: 920, spd: 4, pow: 3, def: 3 },
  { id: 'mk_4', name: 'Кайрат Сейвов', pos: 'ВРТ', rating: 77, fee: 950, spd: 2, pow: 3, def: 5 },
  { id: 'mk_5', name: 'Марко Бодрый', pos: 'НАП', rating: 81, fee: 1450, spd: 5, pow: 4, def: 2 },
  { id: 'mk_6', name: 'Титан Копыт', pos: 'ЗЩ', rating: 80, fee: 1380, spd: 3, pow: 3, def: 5 },
  { id: 'mk_7', name: 'Лео Пастбище', pos: 'ПЗ', rating: 83, fee: 1680, spd: 4, pow: 4, def: 4 },
  { id: 'mk_8', name: 'Шторм Арены', pos: 'НАП', rating: 85, fee: 2100, spd: 5, pow: 5, def: 3 },
];
const YOUTH_NAMES = ['Мурзик Луговой', 'Тёма Рогатый', 'Сэм Полевой', 'Борис Копытцев', 'Данило Манежный', 'Алан Быстрый', 'Иван Северко'];
const SPONSORS = [
  { id: 'milk', name: 'Ферма «Молочный Путь»', matches: 3, pay: 180, bonus: 320, desc: '180 монет за матч · бонус 320' },
  { id: 'hay', name: 'Сено и Зерно Плюс', matches: 4, pay: 160, bonus: 440, desc: '160 монет за матч · бонус 440' },
  { id: 'arena', name: 'Молочная Арена ТВ', matches: 5, pay: 210, bonus: 650, desc: '210 монет за матч · бонус 650' },
];
const TACTICS: Array<{ id: CareerState['tactic']; name: string; icon: string; desc: string }> = [
  { id: 'balanced', name: 'Баланс', icon: '⚖️', desc: 'Ровная игра без перекосов' },
  { id: 'press', name: 'Высокий прессинг', icon: '⚡', desc: '+1 скорость, давление у чужой штрафной' },
  { id: 'counter', name: 'Контратака', icon: '🏹', desc: '+1 скорость и удар, резкие выходы вперёд' },
  { id: 'possession', name: 'Контроль мяча', icon: '🎯', desc: '+1 защита, спокойный розыгрыш пасом' },
  { id: 'defensive', name: 'Плотный блок', icon: '🛡️', desc: '+1 защита, ставка на надёжность сзади' },
];
const CAREER_TABS: Array<[string, string]> = [
  ['overview', 'Обзор'], ['market', 'Трансферы'], ['academy', 'Академия'],
  ['training', 'Тренировка'], ['tactics', 'Тактика'], ['finance', 'Финансы'], ['board', 'Цели совета'],
];
const LEAGUE_LABELS: Record<string, string> = {
  fictional: 'Коровья лига (Вымышленная)', premier: 'Английская Премьер-лига', laliga: 'Ла Лига',
  bundesliga: 'Бундеслига', seriea: 'Серия A', ligue1: 'Лига 1',
};
const CUP_ROUNDS = ['1/8 финала Кубка', 'Четвертьфинал Кубка', 'Полуфинал Кубка', 'Финал Еврокубка Cowball'];
const NUM_DEFAULTS: Array<[keyof CareerState, number]> = [
  ['budget', 5500], ['wageCap', 420], ['seasonMatches', 0], ['seasonWins', 0], ['seasonDraws', 0],
  ['seasonGoals', 0], ['seasonConceded', 0], ['seasonPoints', 0], ['formBoost', 0], ['trainingSessions', 0],
];
const ARR_FIELDS: Array<keyof CareerState> = ['roster', 'academy', 'transfers', 'history', 'trainingLog', 'sponsorHistoryV42', 'financeHistoryV42', 'financeProcessedV42'];

export function createCareerModule(getCore: () => CoreBridgeApi | null, rng: Rng) {
  let negState: { id: string; round: number; askedFee: number; offer: number; note: string } | null = null;
  let activeTab = 'overview';
  let selectedLeagueFilter = 'all';

  const esc = (s: unknown) => getCore()?.esc(s) ?? String(s ?? '');
  const tr = (s: string) => getCore()?.translate(s) ?? s;
  const locale = () => getCore()?.locale() ?? 'ru-RU';
  const todayStr = () => new Date().toLocaleDateString(locale());
  const money = (v: number) => '🪙 ' + Math.round(Number(v) || 0).toLocaleString(locale());
  const wageOf = (p: Partial<CareerPlayer>) => Number(p?.wage) || Math.round((Number(p?.rating) || 65) * 0.45);
  const wageSum = (ca: CareerState | null) => 180 + (ca && Array.isArray(ca.roster) ? ca.roster.reduce((s, p) => s + wageOf(p), 0) : 0);

  function pushFinance(ca: CareerState, title: string, delta: number, trackTotals = true): void {
    if (trackTotals) {
      if (delta >= 0) ca.financeTotalsV42.earned += delta;
      else ca.financeTotalsV42.spent += -delta;
    }
    ca.financeHistoryV42.unshift({ title, delta, date: todayStr() });
    if (ca.financeHistoryV42.length > 50) ca.financeHistoryV42.length = 50;
  }

  function pushTransfer(ca: CareerState, id: string, name: string, kind: string, fee: number): void {
    ca.transfers.unshift({ id, name, kind, fee, date: todayStr() });
    if (ca.transfers.length > 60) ca.transfers.length = 60;
  }

  function signMarketPlayer(ca: CareerState, p: CareerPlayer, fee: number, kind: string): void {
    ca.budget -= fee;
    ca.roster.push({ ...p, wage: wageOf(p), kind: 'transfer', signedSeason: ca.season });
    pushTransfer(ca, p.id, p.name, kind, fee);
    pushFinance(ca, `${kind}: ${p.name}`, -fee);
  }

  function clubPool(leagueFilter = 'all'): CoreTeamRef[] {
    const teams = getCore()?.getTeams().filter((t) => !t.nation) || [];
    if (leagueFilter === 'all') return teams;
    return leagueFilter === 'fictional' ? teams.filter((t) => !t.league) : teams.filter((t) => t.league === leagueFilter);
  }

  function makeCupStage(clubId: string, roundIdx: number): CareerState['cupProgress'] {
    const teams = getCore()?.getTeams().filter((t) => !t.nation && t.id !== clubId) || [];
    const opp = teams.length ? rng.pick(teams) : null;
    return { round: roundIdx, roundName: CUP_ROUNDS[roundIdx] || CUP_ROUNDS[0], opponentId: opp ? opp.id : clubId, eliminated: false, won: false, playedInMatchdays: 0 };
  }

  function ensureCareer(): CareerState | null {
    const core = getCore();
    const ca = (core?.getSettings().career as CareerState | null);
    if (!core || !ca || !ca.clubId) return null;
    if (!ca.leagueId) ca.leagueId = core.teamById(ca.clubId).league || 'fictional';
    if (ca.division !== 1 && ca.division !== 2) ca.division = 1;
    for (const [k, d] of NUM_DEFAULTS) if (!Number.isFinite(Number(ca[k]))) (ca as any)[k] = d;
    for (const k of ARR_FIELDS) if (!Array.isArray(ca[k])) (ca as any)[k] = [];
    ca.squadFatigue = clamp(Number(ca.squadFatigue) || 0, 0, 45);
    if (typeof ca.autoRotate !== 'boolean') ca.autoRotate = false;
    if (!ca.negLocks || typeof ca.negLocks !== 'object') ca.negLocks = {};
    if (!['balanced', 'press', 'counter', 'possession', 'defensive'].includes(ca.tactic)) ca.tactic = 'balanced';
    if (!ca.facilitiesV42 || typeof ca.facilitiesV42 !== 'object') ca.facilitiesV42 = { training: false, scouting: false };
    if (!ca.financeTotalsV42 || typeof ca.financeTotalsV42 !== 'object') ca.financeTotalsV42 = { earned: 0, spent: 0, sponsor: 0 };
    if (!ca.cupProgress) ca.cupProgress = makeCupStage(ca.clubId, 0);
    return ca;
  }

  function generateJobOffers(ca: CareerState, finalPlace: number): CareerState['jobOffers'] {
    const pool = getCore()?.getTeams().filter((t) => !t.nation && t.id !== ca.clubId) || [];
    const q = finalPlace <= 2 ? pool.filter((t) => (t.spd + t.pow + t.def) / 3 >= 3.6) : pool;
    return rng.shuffle(q.length >= 3 ? q : pool).slice(0, 3).map((t) => ({
      clubId: t.id, clubName: t.name, leagueName: LEAGUE_LABELS[t.league || 'fictional'] || 'Коровья лига',
      budgetBonus: Math.round(600 + ((t.spd + t.pow + t.def) / 3) * 280),
      roleNote: finalPlace <= 2 ? 'Предложение от топ-клуба после сильного сезона' : 'Новый вызов и перестройка состава',
    }));
  }

  const renderNav = (tab: string) => `<div class="cbCareerGrid c42CareerNav">${CAREER_TABS.map(([id, l]) => `<button class="mi ${tab === id ? 'pri' : ''}" data-a="careerViewV29" data-v="${id}">${tr(l)}</button>`).join('')}</div>`;

  function render(tab = activeTab): void {
    const core = getCore();
    if (!core) return;
    activeTab = tab;
    const settings = core.getSettings(), ca = ensureCareer(), pool = clubPool(selectedLeagueFilter);
    const chosen = pool.some((t) => t.id === ca?.clubId) ? ca!.clubId : pool.some((t) => t.id === settings.myTeam) ? String(settings.myTeam) : pool[0]?.id || '';
    const leagueSel = `<label for="careerLeagueFilter">Лига карьеры</label><select id="careerLeagueFilter" data-career-league="1"><option value="all" ${selectedLeagueFilter === 'all' ? 'selected' : ''}>Все клубы (топ-5 лиг + вымышленные + свои)</option>${Object.entries(LEAGUE_LABELS).map(([id, lbl]) => `<option value="${id}" ${selectedLeagueFilter === id ? 'selected' : ''}>${lbl}</option>`).join('')}</select>`;
    const clubSel = `<label for="careerClubV29">${tr('Клуб карьеры')}</label><select id="careerClubV29">${pool.map((t) => `<option value="${esc(t.id)}" ${t.id === chosen ? 'selected' : ''}>${esc(t.name)} (${LEAGUE_LABELS[t.league || 'fictional'] || 'Клуб'})</option>`).join('')}</select>`;
    let body = '';

    if (!ca) {
      body = `<div class="cbFeatureStat">Выбери любой клуб — из топ-5 лиг (АПЛ, Ла Лига, Бундеслига, Серия A, Лига 1), вымышленных команд или созданных вручную. Тебя ждут дивизионы, кубок страны, трансферы и предложения от других клубов.</div>${leagueSel}${clubSel}<button class="mi pri cbCareerMainAction" data-a="careerStartV29">${tr('Старт карьеры')}</button><button class="mi cbCareerMainAction" data-a="careerHistory">${tr('История сезонов')}</button>`;
    } else if (tab === 'overview') {
      const comp = core.getComp() as { done?: boolean } | null, active = Boolean(comp && !comp.done), club = core.teamById(ca.clubId), wages = wageSum(ca), fat = Math.round(ca.squadFatigue || 0), cup = ca.cupProgress;
      const stats = [['МАТЧИ', ca.seasonMatches], ['ПОБЕДЫ', ca.seasonWins], ['НИЧЬИ', ca.seasonDraws], ['ЗАБИТО', ca.seasonGoals], ['ПРОПУЩЕНО', ca.seasonConceded], ['ОЧКИ', ca.seasonPoints]];
      const summaryHtml = `<section class="cb47CareerSummary" aria-label="Статистика текущего сезона"><div class="cb47CareerSummaryTitle">ТЕКУЩИЙ СЕЗОН <span>№ ${Math.max(1, ca.season)} · ДИВИЗИОН ${ca.division}</span></div><div class="cb47CareerStats">${stats.map(([l, v]) => `<div><small>${l}</small><b>${v}</b></div>`).join('')}</div></section>`;
      const cupHtml = cup && !cup.eliminated && !cup.won
        ? `<div class="cbFeatureCard"><b>🏆 ${esc(cup.roundName)}</b><div class="cbFeatureStat">Соперник: ${esc(core.teamById(cup.opponentId).name)} (${core.teamById(cup.opponentId).code}) · параллельно лиге</div><button class="mi pri" style="margin-top:8px" data-a="careerPlayCup">Сыграть кубковый матч</button></div>`
        : cup?.won ? `<div class="cbFeatureCard"><b>🏆 Обладатель Кубка этого сезона!</b><div class="cbFeatureStat">Трофей добавлен в Зал трофеев.</div></div>` : '';
      const offersHtml = Array.isArray(ca.jobOffers) && ca.jobOffers.length > 0 && !active
        ? `<div class="c42Panel"><h3>📩 Предложения от других клубов</h3><div class="cbCareerGrid">${ca.jobOffers.map((o) => `<div class="cbCareerTile"><small>${esc(o.leagueName)}</small><b>${esc(o.clubName)}</b><p class="cbFeatureStat">${esc(o.roleNote)} · бонус +${money(o.budgetBonus)}</p><button class="mi pri" data-a="careerAcceptOffer" data-id="${esc(o.clubId)}">Перейти в клуб</button></div>`).join('')}</div></div>` : '';
      body = `${summaryHtml}<div class="cbCareerGrid"><div class="cbCareerTile"><small>${tr('Сезон')}</small><b>${ca.season}</b><small>${esc(club.name)} · Дивизион ${ca.division}</small></div><div class="cbCareerTile"><small>${tr('Бюджет')}</small><b>${money(ca.budget)}</b><small>Зарплаты: ${wages} / ${ca.wageCap}</small></div><div class="cbCareerTile"><small>Лига</small><b>${esc(LEAGUE_LABELS[ca.leagueId] || 'Лига')}</b><small>Титулы: ${ca.titles || 0}</small></div><div class="cbCareerTile"><small>${tr('Состав и тонус')}</small><b>${ca.roster.length} · Уст. ${fat}%</b><small>${ca.formBoost > 0 ? 'Тонус: +1 на сл. матч' : 'Тонус: обычный'}</small></div></div>${cupHtml}${offersHtml}<div class="cbCareerTile" style="margin:6px 0"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap"><div><b>🔄 Авто-ротация состава</b><div class="cbFeatureStat">Снижает усталость после матчей (+7% вместо +15%)</div></div><button class="mi ${ca.autoRotate ? 'pri' : ''}" style="width:auto" data-a="careerToggleRotateV71">${ca.autoRotate ? 'Вкл ✓' : 'Выкл'}</button></div></div>${active ? `<button class="mi pri cbCareerMainAction" data-a="careerContinueV29">${tr('Продолжить сезон')}</button>` : `<button class="mi pri cbCareerMainAction" data-a="careerStartV29">${tr(ca.season ? 'Начать следующий сезон' : 'Старт карьеры')}</button>`}<div class="cbCareerQuickActions"><button class="mi" data-a="careerHistory">${tr('История сезонов')}</button><button class="mi" data-a="careerNewClub">Выбрать другой клуб</button></div>`;
    } else if (tab === 'market') {
      const wages = wageSum(ca);
      let negHtml = '';
      if (negState) {
        const np = MARKET_PLAYERS.find((x) => x.id === negState!.id);
        if (np) {
          const mn = Math.round(np.fee * 0.85), mx = Math.round(np.fee * 1.1);
          negHtml = `<div class="cbNegPanel"><div class="cbNegHead"><b>🤝 Переговоры: ${esc(np.name)} (${esc(np.pos)} · ${np.rating})</b><span>Раунд ${negState.round}/3 · Запрос: 🪙 ${negState.askedFee}</span></div><div class="cbFeatureStat">${esc(negState.note)} Зарплата: 🪙 ${wageOf(np)}/матч (остаток лимита: ${ca.wageCap - wages})</div><div class="cbNegRow"><input type="range" id="cbNegSliderV71" min="${mn}" max="${mx}" step="10" value="${negState.offer}"><span class="cbNegOfferVal" id="cbNegOfferValV71">🪙 ${negState.offer}</span></div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button class="mi" style="width:auto" data-a="careerNegPresetV71" data-v="${mn}">-15% (🪙 ${mn})</button><button class="mi" style="width:auto" data-a="careerNegPresetV71" data-v="${Math.round(np.fee * 0.92)}">-8% (🪙 ${Math.round(np.fee * 0.92)})</button><button class="mi" style="width:auto" data-a="careerNegPresetV71" data-v="${np.fee}">Базовая (🪙 ${np.fee})</button><button class="mi pri" style="width:auto" data-a="careerSubmitOfferV71">Отправить предложение</button><button class="mi" style="width:auto" data-a="careerCancelNegV71">Отмена</button></div></div>`;
        }
      }
      body = `<div class="cbFeatureStat">Подписывай игроков за бюджет клуба или сбивай цену через переговоры. Зарплаты: <b>${wages} / ${ca.wageCap}</b></div>${negHtml}<div class="cbCareerGrid">${MARKET_PLAYERS.map((p) => {
        const signed = ca.roster.some((x) => x.id === p.id), pw = wageOf(p), over = wages + pw > ca.wageCap, lock = Number(ca.negLocks[p.id] || 0) > ca.seasonMatches;
        return `<div class="cbCareerTile"><small>${esc(p.pos)} · рейтинг</small><b>${p.rating}</b><strong>${esc(p.name)}</strong><p class="cbFeatureStat">⚡ ${p.spd} · ⚽ ${p.pow} · 🛡 ${p.def} · 💵 ${pw}/м</p><p>🪙 ${p.fee}</p><button class="mi ${signed ? '' : 'pri'}" data-a="careerBuyPlayerV29" data-id="${p.id}" ${signed || ca.budget < p.fee || over ? 'disabled' : ''}>${signed ? tr('Уже в клубе') : over ? 'Лимит зарплат' : tr('Купить игрока')}</button>${!signed ? `<button class="mi" data-a="careerOpenNegotiateV71" data-id="${p.id}" ${lock || over ? 'disabled' : ''}>${lock ? 'Ждёт 1 матч' : '🤝 Переговоры'}</button>` : ''}</div>`;
      }).join('')}</div><h3>${tr('История трансферов')}</h3>${ca.transfers.slice(0, 12).map((t) => `<div class="cbFeatureCard"><b>${esc(t.name)}</b><div class="cbFeatureStat">${esc(t.kind)} · ${esc(t.date)} · ${t.fee ? '-' + t.fee : 'академия'}</div></div>`).join('') || `<p class="cbFeatureStat">${tr('Пока нет трансферов.')}</p>`}`;
    } else if (tab === 'academy') {
      body = `<div class="cbFeatureStat">${tr('Найди молодого игрока в академию, тренируй его и переведи в основной состав. Максимум в академии: 5 игроков.')}</div><button class="mi pri" data-a="careerYouthCreateV29" ${ca.academy.length >= 5 ? 'disabled' : ''}>${tr('Пригласить юниора в академию')}</button><div class="cbCareerGrid">${ca.academy.map((p) => `<div class="cbCareerTile"><small>${esc(p.pos)} · потенциал ${p.potential}</small><b>${p.rating}</b><strong>${esc(p.name)}</strong><div class="cbFeatureGrid"><button class="mi" data-a="careerYouthTrainV29" data-id="${p.id}" ${ca.budget < 220 || p.rating >= (p.potential || 90) ? 'disabled' : ''}>${tr('Тренировать')} (220)</button><button class="mi pri" data-a="careerYouthSignV29" data-id="${p.id}" ${ca.budget < Math.round(p.rating * 8) ? 'disabled' : ''}>${tr('В основу')} (${Math.round(p.rating * 8)})</button></div></div>`).join('')}</div>`;
    } else if (tab === 'training') {
      const maxS = ca.facilitiesV42.training ? 4 : 3, cost = ca.facilitiesV42.training ? 220 : 280, left = Math.max(0, maxS - ca.trainingSessions);
      const items = [...ca.roster.map((p) => ({ kind: 'roster', p })), ...ca.academy.map((p) => ({ kind: 'academy', p }))];
      body = `<div class="c42Hero"><div><small>ТРЕНИРОВОЧНЫЙ ЦЕНТР</small><h2>Развитие состава</h2><p>Доступно ${left} из ${maxS} сессий. Стоимость: ${money(cost)}.</p></div><div class="c42HeroIcon">⚽</div></div><div class="c42Panel"><div class="c42TaskHead"><b>⚡ Предматчевый сбор (Тонус)</b><button class="mi ${ca.formBoost >= 1 ? '' : 'pri'}" style="width:auto" data-a="careerMatchCampV71" ${ca.budget < 180 || ca.formBoost >= 1 ? 'disabled' : ''}>${ca.formBoost >= 1 ? 'Сбор проведён ✓' : 'Провести (' + money(180) + ')'}</button></div><p class="help sm">Даёт +1 к скорости и удару команды на следующий матч и снимает 8% усталости.</p></div>${items.length ? `<div class="c42List">${items.map(({ kind, p }) => {
        const dis = left <= 0 || ca.budget < cost || p.rating >= (kind === 'academy' ? Number(p.potential || 90) : 99);
        return `<div class="c42Item"><div><b>${esc(p.name)}</b> <small>${esc(p.pos)} · ${kind === 'academy' ? 'Академия' : 'Основа'} · Рейтинг ${p.rating}</small><div class="c42Meta"><span>⚡ ${p.spd || 3}</span><span>⚽ ${p.pow || 3}</span><span>🛡 ${p.def || 3}</span></div></div><div class="c42Btns">${[['spd', '+⚡ Скорость'], ['pow', '+⚽ Удар'], ['def', '+🛡 Защита']].map(([fk, lbl]) => `<button class="mi" data-a="careerTrainV42" data-kind="${kind}" data-id="${esc(p.id)}" data-focus="${fk}" ${dis ? 'disabled' : ''}>${lbl}</button>`).join('')}</div></div>`;
      }).join('')}</div>` : '<div class="c42Empty">Подпиши игрока на рынке или пригласи юниора в академию, чтобы тренировать состав.</div>'}`;
    } else if (tab === 'tactics') {
      body = `<div class="c42Hero"><div><small>ТАКТИЧЕСКАЯ ДОСКА</small><h2>План на матч</h2><p>Выбери тактику, которая действует в матчах лиги и кубка карьеры.</p></div><div class="c42HeroIcon">📋</div></div><div class="c42TacticGrid">${TACTICS.map((o) => `<button class="c42Tactic ${ca.tactic === o.id ? 'selected' : ''}" data-a="careerTacticV42" data-v="${o.id}"><span>${o.icon}</span><b>${o.name}</b><small>${o.desc}</small><em>${ca.tactic === o.id ? '✓ Выбрано' : 'Выбрать тактику'}</em></button>`).join('')}</div>`;
    } else if (tab === 'finance') {
      const sp = ca.sponsor, act = Boolean(sp && sp.matchesLeft > 0), ft = ca.financeTotalsV42;
      body = `<div class="c42Hero"><div><small>УПРАВЛЕНИЕ КЛУБОМ</small><h2>Финансы и партнёры</h2><p>Зарабатывай за матчи лиги, контролируй расходы и подписывай спонсорские договоры.</p></div><div class="c42HeroIcon">💼</div></div><div class="c42StatGrid">${[['Бюджет', ca.budget], ['Заработано', ft.earned], ['Расходы', ft.spent], ['Спонсорские выплаты', ft.sponsor]].map(([l, v]) => `<div class="c42Stat"><small>${l}</small><b>${money(Number(v))}</b></div>`).join('')}</div><div class="c42Panel"><h3>Активный контракт</h3>${act && sp ? `<div class="c42Sponsor"><b>🤝 ${esc(sp.name)}</b><p>Осталось матчей: ${sp.matchesLeft}</p><p>${money(sp.perMatch)} за матч + ${money(sp.bonus)} бонус</p></div>` : '<p class="help">Активного контракта нет. Выбери партнёра ниже.</p>'}</div><div class="c42Panel"><h3>Спонсорские предложения</h3><div class="c42SponsorGrid">${SPONSORS.map((o) => `<div class="c42Sponsor"><b>${esc(o.name)}</b><p>${esc(o.desc)}</p><button class="mi ${!act ? 'pri' : ''}" data-a="careerSponsorV42" data-id="${o.id}" ${act ? 'disabled' : ''}>${act ? 'Сначала заверши контракт' : 'Подписать договор'}</button></div>`).join('')}</div></div><div class="c42Panel"><h3>Инфраструктура</h3><div class="c42SponsorGrid"><div class="c42Sponsor"><b>🏋️ Тренировочный центр</b><p>Снижает стоимость тренировок до 220 монет и открывает 4 сессии.</p><p>${ca.facilitiesV42.training ? '✓ Построен' : money(1800)}</p><button class="mi ${!ca.facilitiesV42.training ? 'pri' : ''}" data-a="careerFacilityV42" data-v="training" ${ca.facilitiesV42.training || ca.budget < 1800 ? 'disabled' : ''}>${ca.facilitiesV42.training ? 'Куплено' : 'Построить'}</button></div><div class="c42Sponsor"><b>🔎 Сеть скаутинга</b><p>Юниоры академии получают +2 к стартовому рейтингу и +3 к потенциалу.</p><p>${ca.facilitiesV42.scouting ? '✓ Активна' : money(2400)}</p><button class="mi ${!ca.facilitiesV42.scouting ? 'pri' : ''}" data-a="careerFacilityV42" data-v="scouting" ${ca.facilitiesV42.scouting || ca.budget < 2400 ? 'disabled' : ''}>${ca.facilitiesV42.scouting ? 'Куплено' : 'Открыть сеть'}</button></div></div></div>`;
    } else {
      const ready = ca.seasonWins >= 6 && ca.seasonGoals >= 18 && ca.boardClaimedSeason !== ca.season;
      body = `<div class="cbFeatureCard"><b>${tr('Задача на сезон')}</b><div class="cbFeatureStat">${tr('Побед')}: ${ca.seasonWins}/6 · ${tr('Забитых голов')}: ${ca.seasonGoals}/18</div><div class="cbFeatureStat">${tr('Награда за выполнение')}: +1 500 🪙</div><button class="mi pri" data-a="careerClaimBoardV29" ${ready ? '' : 'disabled'}>${ca.boardClaimedSeason === ca.season ? tr('Бонус уже получен') : ready ? tr('Получить бонус бюджета') : tr('Выполни цели в матчах лиги')}</button></div>`;
    }

    const meta = ca ? core.teamById(ca.clubId) : null;
    const hdr = ca && meta
      ? `<div class="c42ClubHeader"><div class="c42ClubBrand"><span class="c42ClubBadge" style="background:linear-gradient(135deg,${core.hex(meta.c1)},${core.hex(meta.c2)})">${esc(meta.code)}</span><div><strong>${esc(meta.name)}</strong><small>${esc(LEAGUE_LABELS[ca.leagueId] || 'Лига')} · Сезон ${Math.max(1, ca.season)} · Дивизион ${ca.division}</small></div></div><div class="c42ClubPills"><span class="c42StatPill coin">${money(ca.budget)}</span><span class="c42StatPill">💵 ${wageSum(ca)}/${ca.wageCap}</span><span class="c42StatPill">⚡ Уст. ${Math.round(ca.squadFatigue || 0)}%</span></div></div>`
      : `<div class="c42ClubHeader"><div class="c42ClubBrand"><span class="c42ClubBadge">🏆</span><div><strong>Новая карьера</strong><small>Выбери клуб и начни сезон</small></div></div></div>`;
    core.openFeatureModal('career', 'Карьера клуба', `<div id="cbCareerV29">${hdr}${ca ? renderNav(tab) : ''}<div class="cbCareerBody">${body}</div><div class="cbCareerFooter"><button class="mi" data-a="featureClose">Закрыть</button></div></div>`);
  }

  function startSeasonForClub(clubId: string, preserveCareer = true): void {
    const core = getCore();
    if (!core) return;
    const settings = core.getSettings(), prev = preserveCareer ? ensureCareer() : null, leagueId = core.teamById(clubId).league || 'fictional';
    const next: CareerState = {
      clubId, leagueId, division: prev?.division || 1, season: (prev?.season || 0) + 1, titles: prev?.titles || 0, points: prev?.points || 0,
      budget: prev ? prev.budget + 1200 : 5500, wageCap: prev?.wageCap || 420, squadFatigue: 0, autoRotate: prev?.autoRotate || false, formBoost: 0,
      roster: prev?.roster || [], academy: prev?.academy || [], transfers: prev?.transfers || [], history: prev?.history || [],
      recordedSeason: prev?.recordedSeason || 0, seasonMatches: 0, seasonWins: 0, seasonDraws: 0, seasonGoals: 0, seasonConceded: 0,
      seasonPoints: 0, boardClaimedSeason: 0, negLocks: {}, tactic: prev?.tactic || 'balanced', trainingSessions: 0, trainingLog: prev?.trainingLog || [],
      sponsor: prev?.sponsor || null, sponsorHistoryV42: prev?.sponsorHistoryV42 || [],
      facilitiesV42: prev?.facilitiesV42 || { training: false, scouting: false },
      financeHistoryV42: prev?.financeHistoryV42 || [], financeTotalsV42: prev?.financeTotalsV42 || { earned: 0, spent: 0, sponsor: 0 },
      financeProcessedV42: [], cupProgress: makeCupStage(clubId, 0), jobOffers: [],
    };
    settings.career = next; settings.myTeam = clubId;
    const comp = core.newComp(leagueId === 'fictional' ? 'league' : `league_${leagueId}`, clubId);
    core.setComp(comp); settings.comp = comp; core.saveSettings(); core.closeFeatureModal(); core.enterHub();
  }

  function decorateMatchConfig(cfg: Record<string, unknown>): Record<string, unknown> {
    const ca = ensureCareer(), tA = cfg?.tA as CoreTeamRef | undefined;
    if (!ca || !cfg || (!cfg.comp && !cfg.careerCup) || !tA || tA.id !== ca.clubId) return cfg;
    const avg = ca.roster.length ? ca.roster.reduce((s, p) => s + (Number(p.rating) || 60), 0) / ca.roster.length : 65;
    const rb = ca.roster.length ? clamp(Math.round((avg - 65) / 11), 0, 2) : 0;
    const td = ({ balanced: [0, 0, 0], press: [1, 0, -1], counter: [1, 1, -1], possession: [0, -1, 1], defensive: [-1, 0, 1] }[ca.tactic] || [0, 0, 0]);
    const fb = Number(ca.formBoost) || 0, stam = clamp(1 - (Number(ca.squadFatigue) || 0) * 0.004 + fb * 0.08, 0.78, 1.08);
    return { ...cfg, careerStartStamV71: stam, tA: { ...tA, spd: clamp((Number(tA.spd) || 3) + rb + td[0] + fb, 1, 5), pow: clamp((Number(tA.pow) || 3) + rb + td[1] + fb, 1, 5), def: clamp((Number(tA.def) || 3) + Math.max(0, rb - 1) + td[2], 1, 5) } };
  }

  function onMatchFinished(res: MatchResultPayload): void {
    const core = getCore(), ca = ensureCareer(), cfg = res?.cfg, sc = res?.score;
    if (!core || !ca || !cfg || !Array.isArray(sc) || sc.length < 2) return;
    if (cfg.careerCup && ca.cupProgress && cfg.tA?.id === ca.clubId) {
      if (sc[0] > sc[1]) {
        if (ca.cupProgress.round >= CUP_ROUNDS.length - 1) {
          ca.cupProgress.won = true; ca.titles = (ca.titles || 0) + 1; ca.budget += 2200;
          const s = core.getSettings(), trp = Array.isArray(s.trophies) ? (s.trophies as string[]) : [];
          trp.push('career_cup'); s.trophies = trp;
          core.toast('🏆 Вы выиграли Еврокубок в Карьере! +2200 🪙');
        } else {
          ca.cupProgress = makeCupStage(ca.clubId, ca.cupProgress.round + 1); ca.budget += 650;
          if (ca.cupProgress) core.toast(`✅ Выход в ${ca.cupProgress.roundName}! +650 🪙`);
        }
      } else { ca.cupProgress.eliminated = true; core.toast('Вылет из кубка в этом сезоне.'); }
      core.saveSettings(); return;
    }
    if (!cfg.comp || cfg.tA?.id !== ca.clubId) return;
    const own = Math.max(0, Number(sc[0]) || 0), opp = Math.max(0, Number(sc[1]) || 0), key = `${ca.season}|${ca.seasonMatches}|${own}|${opp}|${ca.clubId}`;
    if (ca.financeProcessedV42.includes(key)) return;
    ca.financeProcessedV42 = ca.financeProcessedV42.concat(key).slice(-80);
    ca.seasonMatches += 1; ca.seasonGoals += own; ca.seasonConceded += opp;
    if (own > opp) { ca.seasonWins += 1; ca.seasonPoints += 3; } else if (own === opp) { ca.seasonDraws += 1; ca.seasonPoints += 1; }
    const gate = 260 + (own > opp ? 200 : own === opp ? 80 : 0) + (opp === 0 ? 80 : 0);
    const wages = Math.min(Math.max(0, ca.budget), Math.max(0, ca.roster.length) * 20);
    let spPay = 0;
    if (ca.sponsor && ca.sponsor.matchesLeft > 0) {
      spPay = Math.max(0, ca.sponsor.perMatch); ca.sponsor.matchesLeft = Math.max(0, ca.sponsor.matchesLeft - 1);
      if (ca.sponsor.matchesLeft === 0 && !ca.sponsor.completed) { spPay += Math.max(0, ca.sponsor.bonus); ca.sponsor.completed = true; ca.sponsor.completedAt = Date.now(); }
    }
    const delta = gate + spPay - wages;
    ca.budget = Math.max(0, ca.budget + delta); ca.financeTotalsV42.earned += gate; ca.financeTotalsV42.spent += wages; ca.financeTotalsV42.sponsor += spPay;
    pushFinance(ca, `Матч лиги: ${own} : ${opp}`, delta, false);
    ca.squadFatigue = clamp(ca.squadFatigue + (ca.autoRotate ? 7 : 15), 0, 45); ca.formBoost = 0;
    core.saveSettings();
  }

  function recordSeasonComplete(comp: Record<string, unknown> | null): void {
    const core = getCore(), ca = ensureCareer();
    if (!core || !comp || !comp.done || !ca || ca.recordedSeason === ca.season) return;
    const tbl = (comp.table || {}) as Record<string, { pts: number; gf: number; ga: number }>;
    const rows = Object.entries(tbl).map(([id, r]) => ({ id, pts: r.pts || 0, gd: (r.gf || 0) - (r.ga || 0) })).sort((a, b) => b.pts - a.pts || b.gd - a.gd);
    const place = Math.max(1, rows.findIndex((r) => r.id === ca.clubId) + 1), pts = tbl[ca.clubId]?.pts || ca.seasonPoints || 0, champion = comp.champion === ca.clubId;
    if (champion) ca.titles += 1;
    ca.points += pts;
    if (ca.division === 2 && place <= 2) { ca.division = 1; ca.wageCap += 80; }
    else if (ca.division === 1 && rows.length >= 6 && place >= rows.length - 1) ca.division = 2;
    ca.history.unshift({ season: ca.season, club: core.teamById(ca.clubId).name, league: LEAGUE_LABELS[ca.leagueId] || 'Лига', division: ca.division, place, points: pts, champion, cupWinner: Boolean(ca.cupProgress?.won) });
    if (ca.history.length > 60) ca.history.length = 60;
    ca.recordedSeason = ca.season; ca.jobOffers = generateJobOffers(ca, place); core.saveSettings();
  }

  function onDocumentChange(eOrTarget: Event | HTMLElement): void {
    const target = (eOrTarget instanceof Event ? eOrTarget.target : eOrTarget) as HTMLElement | null;
    if (!target) return;
    if (target.id === 'careerLeagueFilter') { selectedLeagueFilter = (target as HTMLSelectElement).value || 'all'; render(activeTab); }
    else if (target.id === 'cbNegSliderV71' && negState) {
      negState.offer = Math.round(Number((target as HTMLInputElement).value) || negState.offer);
      const lbl = byId('cbNegOfferValV71'); if (lbl) lbl.textContent = '🪙 ' + negState.offer;
    }
  }

  const actions = {
    career: () => render('overview'),
    careerViewV29(d?: Record<string, unknown>) { const t = String(d?.v || 'overview'); render(CAREER_TABS.some((x) => x[0] === t) ? t : 'overview'); },
    careerStartV29() { const id = (byId('careerClubV29') as HTMLSelectElement | null)?.value || ensureCareer()?.clubId || clubPool(selectedLeagueFilter)[0]?.id; if (id) startSeasonForClub(id, true); },
    careerNewClub() { const c = getCore(); if (!c) return; c.getSettings().career = null; c.saveSettings(); render('overview'); },
    careerContinueV29() { const c = getCore(); if (!c) return; c.closeFeatureModal(); c.enterHub(); },
    careerPlayCup() {
      const c = getCore(), ca = ensureCareer();
      if (!c || !ca || !ca.cupProgress || ca.cupProgress.eliminated || ca.cupProgress.won) return;
      c.closeFeatureModal(); c.launchMatch({ tA: c.teamById(ca.clubId), tB: c.teamById(ca.cupProgress.opponentId), size: Number(c.getSettings().size) || 5, versus: false, ko: true, comp: false, careerCup: true });
    },
    careerAcceptOffer(d?: Record<string, unknown>) {
      const c = getCore(), ca = ensureCareer(), offer = ca?.jobOffers?.find((o) => o.clubId === String(d?.id || ''));
      if (!c || !ca || !offer) return;
      ca.budget += offer.budgetBonus; ca.clubId = offer.clubId; ca.leagueId = c.teamById(offer.clubId).league || 'fictional';
      c.saveSettings(); startSeasonForClub(offer.clubId, true); c.toast(`🤝 Добро пожаловать в ${offer.clubName}!`);
    },
    careerHistory() {
      const c = getCore(), ca = ensureCareer() || (c?.getSettings().career as CareerState | null);
      if (!c) return;
      const hist = (ca?.history || []).map((h) => `<div class="cbFeatureCard"><b>Сезон ${h.season} · ${esc(h.club)} (Див. ${h.division || 1})</b><div class="cbFeatureStat">${h.champion ? '🏆 Чемпион' : `Место: ${h.place}`} · ${h.points} очк.${h.cupWinner ? ' · 🏆 Кубок' : ''}</div></div>`).join('');
      c.openFeatureModal('careerHistory', 'История карьеры', (hist || '<p>Сезоны ещё не завершены.</p>') + '<button class="mi" data-a="careerViewV29" data-v="overview">Назад</button>');
    },
    careerToggleRotateV71() { const c = getCore(), ca = ensureCareer(); if (c && ca) { ca.autoRotate = !ca.autoRotate; c.saveSettings(); render(activeTab); } },
    careerBuyPlayerV29(d?: Record<string, unknown>) {
      const c = getCore(), ca = ensureCareer(), p = MARKET_PLAYERS.find((x) => x.id === d?.id);
      if (!c || !ca || !p || ca.roster.some((x) => x.id === p.id)) return;
      const pw = wageOf(p);
      if (wageSum(ca) + pw > ca.wageCap) return c.alertDialog('Превышен лимит зарплат клуба');
      if (ca.budget < p.fee) return c.alertDialog('Не хватает бюджета');
      signMarketPlayer(ca, p, p.fee, 'Трансфер');
      c.saveSettings(); render('market');
    },
    careerOpenNegotiateV71(d?: Record<string, unknown>) {
      const ca = ensureCareer(), p = MARKET_PLAYERS.find((x) => x.id === d?.id);
      if (!ca || !p || ca.roster.some((x) => x.id === p.id) || Number(ca.negLocks[p.id] || 0) > ca.seasonMatches) return;
      negState = { id: p.id, round: 1, askedFee: p.fee, offer: Math.round(p.fee * 0.92), note: 'Предложите цену — агент открыт к торгу.' }; render('market');
    },
    careerNegPresetV71(d?: Record<string, unknown>) {
      const v = Math.round(Number(d?.v) || 0); if (!negState || !v) return;
      negState.offer = v;
      const sl = byId('cbNegSliderV71') as HTMLInputElement | null, lbl = byId('cbNegOfferValV71');
      if (sl) sl.value = String(v); if (lbl) lbl.textContent = '🪙 ' + v;
    },
    careerCancelNegV71() { negState = null; render('market'); },
    careerSubmitOfferV71() {
      const c = getCore(), ca = ensureCareer(); if (!c || !ca || !negState) return;
      const p = MARKET_PLAYERS.find((x) => x.id === negState!.id);
      if (!p) { negState = null; return render('market'); }
      const offer = Math.round(negState.offer || p.fee), pw = wageOf(p);
      if (ca.budget < offer) return c.alertDialog('Не хватает бюджета');
      if (wageSum(ca) + pw > ca.wageCap) return c.alertDialog('Превышен лимит зарплат клуба');
      if (offer >= negState.askedFee * 0.96) {
        signMarketPlayer(ca, p, offer, 'Переговоры');
        negState = null; c.saveSettings(); c.toast(`Сделка согласована: ${p.name} за 🪙 ${offer}`); return render('market');
      }
      if (negState.round >= 3 || offer < p.fee * 0.86) {
        ca.negLocks[p.id] = ca.seasonMatches + 1; negState = null; c.saveSettings(); c.toast('Агент прервал переговоры на 1 матч'); return render('market');
      }
      negState.round += 1; negState.askedFee = Math.max(Math.round(p.fee * 0.9), Math.round((negState.askedFee + offer) * 0.52));
      negState.note = `Агент снизил запрос и ждёт ответа (раунд ${negState.round}/3).`; render('market');
    },
    careerYouthCreateV29() {
      const c = getCore(), ca = ensureCareer(); if (!c || !ca) return;
      if (ca.academy.length >= 5) return c.alertDialog('Академия уже заполнена: максимум пять игроков.');
      ca.academy.push({
        id: 'youth_' + Date.now().toString(36) + '_' + rng.int(999), name: rng.pick(YOUTH_NAMES), pos: rng.pick(['ВРТ', 'ЗЩ', 'ПЗ', 'ЦП', 'НАП']),
        rating: 54 + rng.int(9) + (ca.facilitiesV42.scouting ? 2 : 0), potential: Math.min(95, 72 + rng.int(9) + (ca.facilitiesV42.scouting ? 3 : 0)),
        fee: 0, spd: 3, pow: 3, def: 3, created: Date.now(),
      });
      c.saveSettings(); render('academy');
    },
    careerYouthTrainV29(d?: Record<string, unknown>) {
      const c = getCore(), ca = ensureCareer(), p = ca?.academy.find((x) => x.id === d?.id);
      if (!c || !ca || !p || ca.budget < 220 || p.rating >= (p.potential || 90)) return;
      ca.budget -= 220; p.rating = Math.min(p.potential || 90, p.rating + 1); c.saveSettings(); render('academy');
    },
    careerYouthSignV29(d?: Record<string, unknown>) {
      const c = getCore(), ca = ensureCareer(); if (!c || !ca) return;
      const i = ca.academy.findIndex((x) => x.id === d?.id); if (i < 0) return;
      const p = ca.academy[i], fee = Math.round(p.rating * 8);
      if (ca.budget < fee) return c.alertDialog('Не хватает бюджета');
      ca.budget -= fee;
      ca.roster.push({ id: p.id, name: p.name, pos: p.pos, rating: p.rating, fee, kind: 'academy', spd: Math.min(5, Math.round(p.rating / 17)), pow: Math.min(5, Math.round(p.rating / 18)), def: Math.min(5, Math.round(p.rating / 17)), signedSeason: ca.season });
      pushTransfer(ca, p.id, p.name, 'Академия', fee);
      ca.academy.splice(i, 1); c.saveSettings(); render('academy');
    },
    careerTrainV42(d?: Record<string, unknown>) {
      const c = getCore(), ca = ensureCareer(); if (!c || !ca) return;
      const kind = String(d?.kind || ''), id = String(d?.id || ''), focus = String(d?.focus || '') as 'spd' | 'pow' | 'def';
      const maxS = ca.facilitiesV42.training ? 4 : 3, cost = ca.facilitiesV42.training ? 220 : 280;
      if (!['roster', 'academy'].includes(kind) || !['spd', 'pow', 'def'].includes(focus) || !id || ca.trainingSessions >= maxS || ca.budget < cost) return;
      const p = (kind === 'academy' ? ca.academy : ca.roster).find((x) => x.id === id);
      const cap = kind === 'academy' ? Number(p?.potential || 90) : 99;
      if (!p || p.rating >= cap) return;
      ca.budget -= cost; p.rating = Math.min(cap, p.rating + 1); p[focus] = Math.min(5, Math.max(1, (p[focus] || 1) + 1)); ca.trainingSessions += 1;
      ca.trainingLog.unshift({ name: p.name, focus: { spd: 'Скорость', pow: 'Удар', def: 'Защита' }[focus], cost, date: todayStr(), season: ca.season });
      if (ca.trainingLog.length > 40) ca.trainingLog.length = 40;
      pushFinance(ca, `Тренировка: ${p.name}`, -cost);
      c.saveSettings(); render('training');
    },
    careerMatchCampV71() {
      const c = getCore(), ca = ensureCareer(); if (!c || !ca || ca.budget < 180 || ca.formBoost >= 1) return;
      ca.budget -= 180; ca.formBoost = 1; ca.squadFatigue = Math.max(0, ca.squadFatigue - 8);
      pushFinance(ca, 'Предматчевый сбор', -180);
      c.saveSettings(); render('training');
    },
    careerTacticV42(d?: Record<string, unknown>) {
      const c = getCore(), ca = ensureCareer(), v = String(d?.v || '') as CareerState['tactic'];
      if (c && ca && ['balanced', 'press', 'counter', 'possession', 'defensive'].includes(v)) { ca.tactic = v; c.saveSettings(); render('tactics'); }
    },
    careerSponsorV42(d?: Record<string, unknown>) {
      const c = getCore(), ca = ensureCareer(), o = SPONSORS.find((x) => x.id === String(d?.id || ''));
      if (!c || !ca || !o) return;
      if (ca.sponsor && ca.sponsor.matchesLeft > 0) return c.toast('Сначала заверши активный договор');
      ca.sponsor = { id: o.id, name: o.name, matchesLeft: o.matches, pay: o.pay, perMatch: o.pay, bonus: o.bonus, completed: false, started: Date.now() };
      ca.sponsorHistoryV42.unshift({ id: o.id, name: o.name, season: ca.season, started: Date.now() });
      if (ca.sponsorHistoryV42.length > 30) ca.sponsorHistoryV42.length = 30;
      c.saveSettings(); render('finance');
    },
    careerFacilityV42(d?: Record<string, unknown>) {
      const c = getCore(), ca = ensureCareer(), id = String(d?.v || '') as 'training' | 'scouting';
      const cost = id === 'training' ? 1800 : id === 'scouting' ? 2400 : 0;
      if (!c || !ca || !cost || ca.facilitiesV42[id] || ca.budget < cost) return;
      ca.budget -= cost; ca.facilitiesV42[id] = true;
      pushFinance(ca, id === 'training' ? 'Построен тренировочный центр' : 'Открыта сеть скаутинга', -cost);
      c.saveSettings(); render('finance');
    },
    careerClaimBoardV29() {
      const c = getCore(), ca = ensureCareer();
      if (!c || !ca || ca.seasonWins < 6 || ca.seasonGoals < 18 || ca.boardClaimedSeason === ca.season) return;
      ca.boardClaimedSeason = ca.season; ca.budget += 1500; ca.points += 1500; c.saveSettings(); render('board');
    },
  };

  return { ensureCareer, render, decorateMatchConfig, onMatchFinished, recordSeasonComplete, onDocumentChange, actions };
}

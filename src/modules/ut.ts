import type { Rng } from '../core/rng';
import type { CoreBridgeApi, CoreTeamRef, MatchResultPayload, TraitId } from './bridge';
import { assignCardTrait, COW_TRAITS, traitBadgeHtml } from './traits';

export interface UtCard {
  uid: string;
  tid: number;
  pid?: number;
  name: string;
  pp: string;
  pos: string;
  rating: number;
  nation: string;
  club: string;
  rarity: 'bronze' | 'silver' | 'gold' | 'special';
  coat: number;
  face: string;
  num: number;
  gk: number;
  pac: number;
  sho: number;
  pas: number;
  dri: number;
  def: number;
  phy: number;
  trait: TraitId;
  career?: boolean;
  legend?: boolean;
  chemBonus?: number;
  evolved?: boolean;
  evoTitle?: string;
}

export interface EvoPlanDef {
  id: string;
  title: string;
  desc: string;
  minOvr: number;
  maxOvr: number;
  allowedPps?: string[];
  excludeGk?: boolean;
  cost: number;
  ovrBoost: number;
  statBoosts: Partial<Record<'pac' | 'sho' | 'pas' | 'dri' | 'def' | 'phy' | 'gk', number>>;
  gkStatBoosts?: Partial<Record<'pac' | 'sho' | 'pas' | 'dri' | 'def' | 'phy' | 'gk', number>>;
  newTrait: TraitId;
}

interface SbcChallengeDef {
  id: string;
  title: string;
  desc: string;
  count: number;
  reqRarity?: 'bronze' | 'silver' | 'gold';
  minAvgOvr?: number;
  sameClubOrNation?: boolean;
  rewardText: string;
  coins: number;
  pack?: 'silver' | 'gold';
  guaranteedMin?: number;
  guaranteedRarity?: 'gold' | 'special';
}

const UXV = 2;
const UX_PP: Record<string, [string, string]> = {
  GK: ['ВРТ', 'ВРТ'],
  LB: ['ЛЗ', 'ЗЩ'],
  CB: ['ЦЗ', 'ЗЩ'],
  RB: ['ПрЗ', 'ЗЩ'],
  CDM: ['ОП', 'ПЗ'],
  CM: ['ЦП', 'ПЗ'],
  CAM: ['АП', 'ПЗ'],
  LM: ['ЛП', 'ПЗ'],
  RM: ['ПП', 'ПЗ'],
  LW: ['ЛН', 'НАП'],
  RW: ['ПН', 'НАП'],
  ST: ['ЦН', 'НАП'],
};

const UX_NEAR: Record<string, string[]> = {
  GK: [],
  CB: [],
  LB: ['LM'],
  RB: ['RM'],
  CDM: ['CM'],
  CM: ['CDM', 'CAM'],
  CAM: ['CM', 'ST'],
  LM: ['LW'],
  RM: ['RW'],
  LW: ['LM', 'ST'],
  RW: ['RM', 'ST'],
  ST: ['CAM', 'LW', 'RW'],
};

export const UX_FORM: Record<string, Array<[string, number, number]>> = {
  '4-3-3': [['GK', 50, 90], ['LB', 13, 68], ['CB', 38, 74], ['CB', 62, 74], ['RB', 87, 68], ['CM', 26, 50], ['CDM', 50, 56], ['CM', 74, 50], ['LW', 16, 22], ['ST', 50, 15], ['RW', 84, 22]],
  '4-4-2': [['GK', 50, 90], ['LB', 13, 68], ['CB', 38, 74], ['CB', 62, 74], ['RB', 87, 68], ['LM', 12, 46], ['CM', 37, 53], ['CM', 63, 53], ['RM', 88, 46], ['ST', 36, 19], ['ST', 64, 19]],
  '3-5-2': [['GK', 50, 90], ['CB', 25, 72], ['CB', 50, 76], ['CB', 75, 72], ['LM', 10, 46], ['CM', 30, 54], ['CDM', 50, 60], ['CM', 70, 54], ['RM', 90, 46], ['ST', 36, 19], ['ST', 64, 19]],
  '4-2-3-1': [['GK', 50, 90], ['LB', 13, 68], ['CB', 38, 74], ['CB', 62, 74], ['RB', 87, 68], ['CDM', 36, 58], ['CDM', 64, 58], ['LM', 16, 36], ['CAM', 50, 38], ['RM', 84, 36], ['ST', 50, 15]],
  '5-3-2': [['GK', 50, 90], ['LB', 9, 64], ['CB', 30, 73], ['CB', 50, 77], ['CB', 70, 73], ['RB', 91, 64], ['CM', 27, 50], ['CM', 50, 54], ['CM', 73, 50], ['ST', 36, 19], ['ST', 64, 19]],
  '4-5-1': [['GK', 50, 90], ['LB', 13, 68], ['CB', 38, 74], ['CB', 62, 74], ['RB', 87, 68], ['LM', 11, 44], ['CM', 31, 52], ['CDM', 50, 58], ['CM', 69, 52], ['RM', 89, 44], ['ST', 50, 16]],
};

const UX_CLUBS: Array<[string, string]> = [
  ['Ясные Холмы', '☀️'], ['Клеверный Союз', '🍀'], ['Северный Рог', '🐂'], ['Зелёный Пастух', '🌿'],
  ['Золотая Нива', '🌾'], ['Молочный Берег', '🥛'], ['Красный Луг', '🌹'], ['Речные Быки', '🌊'],
];

const UX_NAT: Array<[string, string]> = [
  ['Испания', '🇪🇸'], ['Франция', '🇫🇷'], ['Германия', '🇩🇪'], ['Италия', '🇮🇹'], ['Бразилия', '🇧🇷'], ['Аргентина', '🇦🇷'],
  ['Англия', '🇬🇧'], ['Португалия', '🇵🇹'], ['Нидерланды', '🇳🇱'], ['Польша', '🇵🇱'], ['Украина', '🇺🇦'], ['Азербайджан', '🇦🇿'],
  ['Япония', '🇯🇵'], ['Норвегия', '🇳🇴'], ['Хорватия', '🇭🇷'], ['Сербия', '🇷🇸'], ['Грузия', '🇬🇪'], ['Россия', '🇷🇺'],
];
const UX_FLAG: Record<string, string> = Object.fromEntries(UX_NAT);
const UX_FN = ['Нико', 'Тимур', 'Марек', 'Роман', 'Ильяс', 'Бруно', 'Лев', 'Сэм', 'Дарио', 'Кай', 'Эмир', 'Тоби', 'Саша', 'Милан', 'Лука', 'Реми', 'Ясень', 'Мило', 'Рори', 'Тео', 'Вито', 'Арно', 'Фабиан', 'Оскар', 'Маркос', 'Ренат', 'Кир', 'Джино', 'Алан', 'Борис', 'Влад', 'Гас', 'Дэн', 'Ян', 'Эрик', 'Фёдор', 'Хьюго', 'Иван', 'Леон', 'Пабло'];
const UX_LN = ['Травин', 'Лисов', 'Копытов', 'Буров', 'Молотов', 'Лужин', 'Орлов', 'Уитли', 'Велин', 'Норд', 'Сафин', 'Фенн', 'Мирен', 'Кораль', 'Мелвин', 'Солер', 'Рокко', 'Кастен', 'Вейл', 'Марек', 'Луар', 'Дюваль', 'Ривер', 'Бельт', 'Неро', 'Клим', 'Ору', 'Пастель', 'Рогов', 'Быков', 'Телков', 'Коровин', 'Рогалев', 'Пастухов', 'Мычко', 'Бодров', 'Хлебов', 'Сенников', 'Лугов', 'Молочков'];

const UX_RAR: Record<string, string> = { bronze: 'Бронза', silver: 'Серебро', gold: 'Золото', special: 'Герой' };
const UX_RORD: Array<'bronze' | 'silver' | 'gold' | 'special'> = ['bronze', 'silver', 'gold', 'special'];
const UX_W: Record<string, number[]> = {
  ST: [0.2, 0.32, 0.1, 0.2, 0.03, 0.15],
  W: [0.25, 0.15, 0.2, 0.25, 0.05, 0.1],
  CAM: [0.12, 0.2, 0.28, 0.28, 0.04, 0.08],
  CM: [0.1, 0.12, 0.28, 0.2, 0.15, 0.15],
  CDM: [0.1, 0.05, 0.22, 0.12, 0.3, 0.21],
  FB: [0.2, 0.04, 0.15, 0.15, 0.28, 0.18],
  CB: [0.1, 0.03, 0.07, 0.05, 0.45, 0.3],
  GK: [0.17, 0.17, 0.1, 0.25, 0.1, 0.21],
};
const UX_AK = ['pac', 'sho', 'pas', 'dri', 'def', 'phy'] as const;
const UX_AL = ['СКР', 'УД', 'ПАС', 'ДРБ', 'ЗАЩ', 'ФИЗ'];
const UX_GL = ['ПРЫ', 'РУК', 'ВЫБ', 'РЕА', 'СКР', 'ПОЗ'];

const UX_PACKS: Record<string, { n: string; cost: number; k: number; w: Record<string, number>; ic: string; d: string; min?: string }> = {
  bronze: { n: 'Бронзовый пак', cost: 600, k: 3, w: { bronze: 78, silver: 20, gold: 2 }, ic: '🥉', d: '3 игрока · в основном бронза' },
  silver: { n: 'Серебряный пак', cost: 1800, k: 4, w: { bronze: 25, silver: 60, gold: 14, special: 1 }, ic: '🥈', d: '4 игрока · шанс на золото' },
  gold: { n: 'Золотой пак', cost: 5000, k: 5, w: { silver: 35, gold: 56, special: 9 }, ic: '🥇', d: '5 игроков · минимум 1 золото', min: 'gold' },
  premium: { n: 'Премиум пак', cost: 12000, k: 5, w: { gold: 80, special: 20 }, ic: '💎', d: '5 игроков · золото и герои', min: 'gold' },
};

const UX_TIERS: Array<[string, number, number]> = [
  ['Молодёжка', 58, 60],
  ['Лига Лугов', 64, 140],
  ['Высшая лига', 70, 300],
  ['Элита', 76, 650],
  ['Топ-клуб', 82, 1400],
];
const UX_CL: Array<[number, string]> = [
  [0, 'Звёздочки'], [0, 'Телята Юг'], [1, 'Бычки Запад'], [1, 'Рыжие Рога'],
  [2, 'Золотые Луга'], [2, 'Северный Ветер'], [3, 'Клеверная Армия'], [3, 'Молочные Гиганты'],
  [4, 'Ясные Холмы'], [4, 'Королевские Быки'],
];
const UX_ROLES = ['Запасной', 'Ротация', 'Основа', 'Ключевой', 'Звезда'];
const UX_OBJ: Array<[string, string, string, number, number]> = [
  ['play', 'Сыграй 1 матч', 'played', 1, 200],
  ['win', 'Выиграй 2 матча', 'wins', 2, 400],
  ['goal', 'Забей 5 голов', 'goals', 5, 350],
  ['pack', 'Открой пак', 'packs', 1, 300],
  ['buy', 'Купи игрока на рынке', 'bought', 1, 250],
  ['sell', 'Продай игрока на рынке', 'sold', 1, 250],
];

const UX_GS: Record<string, number> = { ST: 0.38, LW: 0.22, RW: 0.22, CAM: 0.2, LM: 0.15, RM: 0.15, CM: 0.1, CDM: 0.05, LB: 0.04, RB: 0.04, CB: 0.03, GK: 0 };
const UX_AS: Record<string, number> = { CAM: 0.3, LW: 0.25, RW: 0.25, LM: 0.22, RM: 0.22, CM: 0.18, ST: 0.15, LB: 0.12, RB: 0.12, CDM: 0.08, CB: 0.03, GK: 0.01 };

export const SBC_CHALLENGES: SbcChallengeDef[] = [
  {
    id: 'starter_bronze',
    title: 'Стартовый обмен',
    desc: 'Отдай 3 бронзовые карточки вне основы — получи монеты и серебряного игрока.',
    count: 3,
    reqRarity: 'bronze',
    rewardText: '+450 🪙 и Серебряная карта',
    coins: 450,
    pack: 'silver',
  },
  {
    id: 'silver_upgrade',
    title: 'Улучшение серебра',
    desc: 'Обменяй 4 серебряные карточки на гарантированное золото 77+.',
    count: 4,
    reqRarity: 'silver',
    rewardText: 'Золотая карта 77+',
    coins: 0,
    guaranteedMin: 77,
    guaranteedRarity: 'gold',
  },
  {
    id: 'gold_exchange',
    title: 'Золотой обмен',
    desc: 'Сдай 4 золотые карточки со средним рейтингом от 74.',
    count: 4,
    reqRarity: 'gold',
    minAvgOvr: 74,
    rewardText: '+2 200 🪙 и шанс на Героя',
    coins: 2200,
    guaranteedMin: 78,
    guaranteedRarity: 'gold',
  },
  {
    id: 'club_harmony',
    title: 'Клубная химия',
    desc: 'Собери 3 карточки из одного клуба ИЛИ одной страны (ср. рейтинг 66+).',
    count: 3,
    minAvgOvr: 66,
    sameClubOrNation: true,
    rewardText: '+1 500 🪙 и Золотая карта',
    coins: 1500,
    pack: 'gold',
  },
  {
    id: 'hero_sbc',
    title: 'Легенда пастбища',
    desc: 'Собери элитный состав из 5 карточек со средним рейтингом 78+ ради Героя 85+.',
    count: 5,
    minAvgOvr: 78,
    rewardText: 'Особая карта Героя 85+',
    coins: 500,
    guaranteedMin: 85,
    guaranteedRarity: 'special',
  },
];

export function evaluateSbcEligibility(def: SbcChallengeDef, selected: UtCard[], totalCollectionCount: number): {
  ok: boolean;
  reasons: string[];
  avgOvr: number;
  harmonyOk: boolean;
} {
  const reasons: string[] = [];
  if (totalCollectionCount - selected.length < 11) {
    reasons.push('В клубе должно остаться минимум 11 игроков');
  }
  if (selected.length !== def.count) {
    reasons.push(`Нужно выбрать карт: ${selected.length}/${def.count}`);
  }
  if (def.reqRarity && selected.some((c) => c.rarity !== def.reqRarity)) {
    reasons.push(`Все карты должны быть редкости «${UX_RAR[def.reqRarity]}»`);
  }
  const avgOvr = selected.length ? selected.reduce((s, c) => s + c.rating, 0) / selected.length : 0;
  if (def.minAvgOvr && (selected.length === 0 || avgOvr < def.minAvgOvr)) {
    reasons.push(`Средний рейтинг ≥ ${def.minAvgOvr} (сейчас ${avgOvr.toFixed(1)})`);
  }
  let harmonyOk = true;
  if (def.sameClubOrNation) {
    if (selected.length < def.count) {
      harmonyOk = false;
    } else {
      const sameClub = selected.every((c) => c.club === selected[0].club);
      const sameNat = selected.every((c) => c.nation === selected[0].nation);
      harmonyOk = sameClub || sameNat;
    }
    if (!harmonyOk) {
      reasons.push('Все карты должны быть из одного клуба или одной страны');
    }
  }
  return { ok: reasons.length === 0, reasons, avgOvr, harmonyOk };
}

export const EVO_PLANS: EvoPlanDef[] = [
  {
    id: 'pace_wing',
    title: 'Взлёт таланта',
    desc: 'Полевой игрок 50–78 ОБЩ: мощный буст скорости, дриблинга и паса + талант Неутомимый.',
    minOvr: 50,
    maxOvr: 78,
    excludeGk: true,
    cost: 800,
    ovrBoost: 3,
    statBoosts: { pac: 4, dri: 4, pas: 2 },
    newTrait: 'engine',
  },
  {
    id: 'finisher_evo',
    title: 'Снайпер штрафной',
    desc: 'Атакующий игрок (ST/LW/RW/CAM/LM/RM) 55–82 ОБЩ: удар +5, дриблинг +3, физика +2 + талант Акробат.',
    minOvr: 55,
    maxOvr: 82,
    allowedPps: ['ST', 'LW', 'RW', 'CAM', 'LM', 'RM'],
    excludeGk: true,
    cost: 1400,
    ovrBoost: 3,
    statBoosts: { sho: 5, dri: 3, phy: 2 },
    newTrait: 'acrobat',
  },
  {
    id: 'iron_wall',
    title: 'Железный щит',
    desc: 'Защитник, опорник, ЦП или ВРТ 52–83 ОБЩ: +4 к обороне/физике (или перчаткам ВРТ) + талант Чистильщик.',
    minOvr: 52,
    maxOvr: 83,
    allowedPps: ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM'],
    cost: 1100,
    ovrBoost: 3,
    statBoosts: { def: 4, phy: 4 },
    gkStatBoosts: { gk: 4, def: 4, phy: 3 },
    newTrait: 'sweeper',
  },
];

export function evaluateEvoEligibility(
  plan: EvoPlanDef,
  card: UtCard | null | undefined,
  coins: number,
): { ok: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if (!card) {
    reasons.push('Выбери карточку для эволюции');
    return { ok: false, reasons };
  }
  if (card.evolved) {
    reasons.push('Эта карточка уже прошла эволюцию');
  }
  if (plan.excludeGk && card.pp === 'GK') {
    reasons.push('Вратари не подходят для этой эволюции');
  }
  if (plan.allowedPps && !plan.allowedPps.includes(card.pp)) {
    reasons.push(`Нужна позиция: ${plan.allowedPps.join(', ')}`);
  }
  if (card.rating < plan.minOvr || card.rating > plan.maxOvr) {
    reasons.push(`Нужен рейтинг ${plan.minOvr}–${plan.maxOvr} (сейчас ${card.rating})`);
  }
  if (coins < plan.cost) {
    reasons.push(`Не хватает монет (${coins}/${plan.cost} 🪙)`);
  }
  return { ok: reasons.length === 0, reasons };
}

export function applyCardEvolution(card: UtCard, plan: EvoPlanDef): UtCard {
  const boosts = card.pp === 'GK' && plan.gkStatBoosts ? plan.gkStatBoosts : plan.statBoosts;
  const nextRating = clamp(card.rating + plan.ovrBoost, 25, 99);
  const next: UtCard = {
    ...card,
    rating: nextRating,
    pac: clamp(card.pac + (boosts.pac || 0), 25, 99),
    sho: clamp(card.sho + (boosts.sho || 0), 25, 99),
    pas: clamp(card.pas + (boosts.pas || 0), 25, 99),
    dri: clamp(card.dri + (boosts.dri || 0), 25, 99),
    def: clamp(card.def + (boosts.def || 0), 25, 99),
    phy: clamp(card.phy + (boosts.phy || 0), 25, 99),
    gk: card.pp === 'GK' ? clamp((card.gk || card.rating) + (boosts.gk || plan.ovrBoost), 25, 99) : card.gk,
    trait: plan.newTrait,
    rarity: UX_RORD[Math.max(UX_RORD.indexOf(card.rarity), UX_RORD.indexOf(uxRar(nextRating)))] || card.rarity,
    evolved: true,
    evoTitle: plan.title,
  };
  return next;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const uxWOf = (pp: string) => UX_W[pp === 'ST' ? 'ST' : ['LW', 'RW', 'LM', 'RM'].includes(pp) ? 'W' : ['LB', 'RB'].includes(pp) ? 'FB' : pp] || UX_W.CM;
const uxCoarse = (pp: string) => (UX_PP[pp] ? UX_PP[pp][1] : 'ПЗ');
const uxR10 = (n: number) => Math.max(10, Math.round(n / 10) * 10);
const uxRar = (r: number): 'bronze' | 'silver' | 'gold' | 'special' => (r >= 85 ? 'special' : r >= 75 ? 'gold' : r >= 65 ? 'silver' : 'bronze');
const uxE = (s: unknown) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c));
const uxN = (n: number) => Math.round(n).toLocaleString('ru-RU');

function uxSeed(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function uxAttrs(pp: string, R: number, rfn: () => number) {
  const w = uxWOf(pp);
  const a = w.map((x) => R + (x - 1 / 6) * 60 + (rfn() - 0.5) * 6);
  const diff = R - a.reduce((s, v, i) => s + v * w[i], 0);
  return a.map((v) => clamp(Math.round(v + diff), 25, 99));
}

interface PoolEntry {
  id: number;
  name: string;
  pp: string;
  rating: number;
  nation: string;
  club: string;
  at: number[];
  coat: number;
  face: string;
  num: number;
}

const UX_POOL: PoolEntry[] = (() => {
  const rfn = uxSeed(20271);
  const W: Array<[string, number]> = [['GK', 8], ['LB', 7], ['CB', 14], ['RB', 7], ['CDM', 9], ['CM', 13], ['CAM', 8], ['LM', 5], ['RM', 5], ['LW', 6], ['RW', 6], ['ST', 12]];
  const tot = W.reduce((s, x) => s + x[1], 0);
  const out: PoolEntry[] = [];
  const names = new Set<string>();
  for (let i = 0; out.length < 420 && i < 2000; i++) {
    let r = rfn() * tot;
    let pp = 'ST';
    for (const [k, v] of W) {
      if ((r -= v) < 0) {
        pp = k;
        break;
      }
    }
    const name = UX_FN[Math.floor(rfn() * UX_FN.length)] + ' ' + UX_LN[Math.floor(rfn() * UX_LN.length)];
    if (names.has(name)) continue;
    names.add(name);
    const rating = clamp(Math.round(48 + 44 * Math.pow(rfn(), 2.4)), 48, 93);
    const at = uxAttrs(pp, rating, rfn);
    out.push({
      id: out.length,
      name,
      pp,
      rating,
      nation: UX_NAT[Math.floor(rfn() * UX_NAT.length)][0],
      club: UX_CLUBS[Math.floor(rfn() * UX_CLUBS.length)][0],
      at,
      coat: Math.floor(rfn() * 360),
      face: ['🐮', '🐄', '🐂'][Math.floor(rfn() * 3)],
      num: 1 + Math.floor(rfn() * 98),
    });
  }
  return out;
})();

const UX_BYR: Record<string, PoolEntry[]> = { bronze: [], silver: [], gold: [], special: [] };
UX_POOL.forEach((p) => UX_BYR[uxRar(p.rating)].push(p));

export function createUtModule(getCore: () => CoreBridgeApi | null, rng: Rng) {
  const uxR = (a: number, b: number) => a + rng.next() * (b - a);
  const uxI = (a: number, b: number) => Math.floor(uxR(a, b + 1));
  const uxPick = <T>(a: T[]): T => a[Math.floor(rng.next() * a.length)];

  let uxIdc = 0;
  const uxUid = () => 'u2_' + Date.now().toString(36) + '_' + (++uxIdc).toString(36) + Math.floor(rng.next() * 1e4).toString(36);

  function uxCard(p: PoolEntry): UtCard {
    const c: UtCard = {
      uid: uxUid(),
      tid: p.id,
      pid: p.id,
      name: p.name,
      pp: p.pp,
      pos: uxCoarse(p.pp),
      rating: p.rating,
      nation: p.nation,
      club: p.club,
      rarity: uxRar(p.rating),
      coat: p.coat,
      face: p.face,
      num: p.num,
      gk: p.pp === 'GK' ? p.rating : 0,
      pac: p.at[0],
      sho: p.at[1],
      pas: p.at[2],
      dri: p.at[3],
      def: p.at[4],
      phy: p.at[5],
      trait: 'playmaker',
    };
    c.trait = assignCardTrait(c);
    return c;
  }

  let utTab = 'home';
  let ut: Record<string, any> | null = null;
  let uxCoinShown: number | null = null;
  let uxAnim = true;
  let uxModalOn = false;
  let uxSel: number | null = null;
  const uxTmF = { q: '', pp: '', rar: '', max: '', sort: 'price', page: 1 };
  let uxTmTab = 'search';
  const uxClubF = { q: '', pp: '', rar: '', sort: 'rating' };
  let uxToastT = 0;
  let uxPackQ: { cards: UtCard[]; i: number; fl: boolean } | null = null;
  let sbcSelectedId = SBC_CHALLENGES[0].id;
  let sbcSlotUids: string[] = [];
  let evoSelectedId = EVO_PLANS[0].id;
  let evoTargetUid: string | null = null;

  const $ = (id: string) => document.getElementById(id);

  function uxCreate(old?: any) {
    const U: Record<string, any> = {
      v: UXV,
      name: (old && old.name) || 'Молочный клуб',
      badge: (old && old.badge) || '🐮',
      color: old && /^#[0-9a-f]{6}$/i.test(old.color || '') ? old.color : '#3a86ff',
      coins: 10000,
      xp: 0,
      level: 1,
      division: 10,
      formation: '4-3-3',
      collection: [] as UtCard[],
      lineup: [] as string[],
      bench: [] as string[],
      market: [],
      stats: { played: 0, wins: 0, draws: 0, losses: 0, goals: 0, conceded: 0, packs: 0, bought: 0, sold: 0, cupWins: 0, divPlayed: 0, divWins: 0, divLosses: 0, cupRun: 0, best: 0, purchases: [], sales: [], earned: 0, sbcDone: 0, evoDone: 0 },
      tm: { list: [], mine: [], trend: 1, trendAt: Date.now(), last: Date.now(), log: [], seq: 0 },
      obj: { day: '', c: {}, claimed: {} },
      daily: { date: '', streak: 0 },
      pc: null,
      legends: [],
      claims: {},
    };
    const used = new Set<number>();
    const pick = (pp: string, max: number) => {
      const l = UX_POOL.filter((p) => p.pp === pp && p.rating >= 50 && p.rating <= max && !used.has(p.id));
      const p = l.length ? uxPick(l) : uxPick(UX_POOL.filter((x) => x.pp === pp && !used.has(x.id)));
      used.add(p.id);
      return uxCard(p);
    };
    UX_FORM[U.formation].forEach((s) => {
      const c = pick(s[0], 66);
      U.collection.push(c);
      U.lineup.push(c.uid);
    });
    ['GK', 'CB', 'LB', 'CM', 'CAM', 'LW', 'ST'].forEach((pp) => {
      const c = pick(pp, 64);
      U.collection.push(c);
      U.bench.push(c.uid);
    });
    return U;
  }

  function ensureUt() {
    if (ut) return ut;
    const core = getCore();
    const settings = core ? core.getSettings() : {};
    const d = settings.utData as Record<string, any> | undefined;
    if (d && d.v === UXV && Array.isArray(d.collection) && d.collection.length >= 11) {
      d.tm = Object.assign({ list: [], mine: [], trend: 1, trendAt: Date.now(), last: Date.now(), log: [], seq: 0 }, d.tm || {});
      d.obj = Object.assign({ day: '', c: {}, claimed: {} }, d.obj || {});
      d.daily = Object.assign({ date: '', streak: 0 }, d.daily || {});
      d.claims = d.claims || {};
      d.legends = d.legends || [];
      d.market = d.market || [];
      if (!UX_FORM[d.formation]) d.formation = '4-3-3';
      d.collection.forEach((c: UtCard) => {
        if (!c.trait) c.trait = assignCardTrait(c);
      });
      ut = d;
    } else {
      ut = uxCreate(d);
    }
    if (!ut.lineup || ut.lineup.length !== 11 || ut.lineup.some((id: string) => !utById(id))) uxFill([]);
    else uxRebench();
    if (ut.pc) uxPcCard();
    if (core) settings.utData = ut;
    return ut;
  }

  function saveUT() {
    const core = getCore();
    const U = ensureUt();
    if (core) {
      const s = core.getSettings();
      s.utData = U;
      core.saveSettings();
    }
  }

  function utById(id: string): UtCard | undefined {
    const U = ensureUt();
    return U.collection.find((c: UtCard) => c.uid === id);
  }

  function uxBase(c: UtCard) {
    let v = 120 * Math.pow(10, (c.rating - 50) / 17);
    v *= ({ GK: 0.85, CB: 0.92, LB: 0.9, RB: 0.9, CDM: 0.98, CM: 1, CAM: 1.1, LM: 1, RM: 1, LW: 1.1, RW: 1.1, ST: 1.15 } as Record<string, number>)[c.pp] || 1;
    if (c.rarity === 'special') v *= 1.5;
    return uxR10(v);
  }
  const uxValue = (c: UtCard) => uxR10(uxBase(c) * ((ut && ut.tm && ut.tm.trend) || 1));
  const uxQuick = (c: UtCard) => Math.max(25, Math.round((uxBase(c) * 0.35) / 5) * 5);

  const uxSl = () => UX_FORM[ensureUt().formation] || UX_FORM['4-3-3'];
  const uxFit = (c: UtCard, slot: string) => (c.pp === slot ? 2 : (UX_NEAR[slot] || []).includes(c.pp) ? 1 : 0);
  const getFormationRoles = (f: string) => (UX_FORM[f] || UX_FORM['4-3-3']).map((s) => UX_PP[s[0]][1]);

  function uxSquadRating() {
    const U = ensureUt();
    const cs = U.lineup.map(utById).filter(Boolean) as UtCard[];
    return cs.length ? Math.round(cs.reduce((s, c) => s + c.rating, 0) / cs.length) : 55;
  }

  function utRefreshLevel() {
    const U = ensureUt();
    U.level = Math.max(1, Math.floor((U.xp || 0) / 150) + 1);
  }

  function uxRebench() {
    const U = ensureUt();
    const st = new Set(U.lineup);
    const old = (U.bench || []).filter((id: string) => utById(id) && !st.has(id));
    const have = new Set(old);
    U.bench = old.concat(
      U.collection
        .filter((c: UtCard) => !st.has(c.uid) && !have.has(c.uid))
        .sort((a: UtCard, b: UtCard) => b.rating - a.rating)
        .map((c: UtCard) => c.uid),
    );
  }

  function uxFill(prefer?: string[]) {
    const U = ensureUt();
    const sl = uxSl();
    const used = new Set<string>();
    const res: string[] = [];
    const pref = new Set(prefer || []);
    const order = sl.map((_, i) => i).sort((a, b) => (sl[a][0] === 'GK' ? -1 : 0) - (sl[b][0] === 'GK' ? -1 : 0));
    order.forEach((i) => {
      const s = sl[i][0];
      let best: UtCard | null = null;
      let bs = -1e9;
      U.collection.forEach((c: UtCard) => {
        if (used.has(c.uid)) return;
        if (s === 'GK' && c.pp !== 'GK') return;
        if (s !== 'GK' && c.pp === 'GK') return;
        const sc = c.rating + (uxFit(c, s) === 2 ? 0 : uxFit(c, s) === 1 ? -6 : -30) + (pref.has(c.uid) ? 3 : 0);
        if (sc > bs) {
          bs = sc;
          best = c;
        }
      });
      if (!best) best = U.collection.find((c: UtCard) => !used.has(c.uid)) || U.collection[0];
      if (best) {
        used.add(best.uid);
        res[i] = best.uid;
      }
    });
    U.lineup = res;
    uxRebench();
  }

  function uxChem() {
    const U = ensureUt();
    const sl = uxSl();
    const cs = (U.lineup as string[]).map((id: string) => utById(id));
    const cn: Record<string, number> = {};
    const nn: Record<string, number> = {};
    cs.forEach((c: UtCard | undefined) => {
      if (!c) return;
      cn[c.club] = (cn[c.club] || 0) + 1;
      nn[c.nation] = (nn[c.nation] || 0) + 1;
    });
    const per = cs.map((c: UtCard | undefined, i: number) => {
      if (!c) return 0;
      const f = uxFit(c, sl[i][0]);
      if (!f) return 0;
      const k = cn[c.club];
      const n = nn[c.nation];
      const p = (k >= 7 ? 3 : k >= 4 ? 2 : k >= 2 ? 1 : 0) + (n >= 8 ? 3 : n >= 5 ? 2 : n >= 2 ? 1 : 0);
      return f === 2 ? Math.min(3, p) : Math.min(1, p);
    });
    return { per, total: per.reduce((a: number, b: number) => a + b, 0), max: 33 };
  }
  const uxChemPct = () => Math.round((uxChem().total / 33) * 100);

  function uxToast(t: string) {
    const el = $('uxToast');
    if (!el) return;
    el.textContent = t;
    el.classList.add('on');
    clearTimeout(uxToastT);
    uxToastT = window.setTimeout(() => el.classList.remove('on'), 2600);
  }

  function uxCardHtml(c: UtCard, o: { big?: number; w?: number; sel?: boolean; a?: string; attrs?: string } = {}) {
    const L = c.pp === 'GK' ? UX_GL : UX_AL;
    const big = o.big;
    const w = o.w !== undefined ? o.w : 64;
    const tr = COW_TRAITS[c.trait || assignCardTrait(c)];
    return `<div class="fc r-${c.rarity}${big ? ' big' : ''}${w === 0 ? ' mini' : ''}${o.sel ? ' sel' : ''}${c.career ? ' cr' : ''}${c.evolved ? ' evo' : ''}" style="--w:${w}px;--hue:${c.coat || 0}deg"${o.a ? ` data-a="${o.a}" ${o.attrs || ''}` : ''}>
 <div class="fc-l"><b class="fc-r">${c.rating}</b><i class="fc-p">${UX_PP[c.pp][0]}</i><span class="fc-f">${UX_FLAG[c.nation] || '🏳️'}</span><span class="fc-b">${(UX_CLUBS.find((x) => x[0] === c.club) || ['', '🐮'])[1]}</span></div>
 <span class="fc-tr" title="${uxE(tr.name)}: ${uxE(tr.shortDesc)}">${tr.icon}</span>
 <div class="fc-face"><span>${c.face || '🐮'}</span></div><div class="fc-n">${uxE(c.name.split(' ').pop())}</div>
 ${big ? `<div class="fc-s">${UX_AK.map((k, i) => `<span><b>${c[k]}</b>${L[i]}</span>`).join('')}</div>` : ''}${c.career ? '<div class="fc-tag">★</div>' : ''}${c.evolved ? '<div class="fc-evo" title="Эволюция">✨</div>' : ''}</div>`;
  }

  function uxModal(html: string) {
    uxModalOn = true;
    const m = $('uxModal');
    if (!m) return;
    m.classList.add('on');
    m.innerHTML = `<div class="uxMBox">${html}</div>`;
  }
  function uxClose() {
    uxModalOn = false;
    const m = $('uxModal');
    if (m) {
      m.classList.remove('on');
      m.innerHTML = '';
    }
  }

  const UX_TABS: Array<[string, string]> = [
    ['home', 'Главная'],
    ['squad', 'Состав'],
    ['sbc', 'ИПК'],
    ['evo', 'Эволюция'],
    ['trade', 'Трансферы'],
    ['store', 'Магазин'],
    ['club', 'Клуб'],
    ['career', 'Карьера'],
    ['obj', 'Цели'],
  ];

  function uxTop() {
    const U = ensureUt();
    const ch = uxChem();
    return `<div class="uxTop"><div class="uxClub"><span class="uxBadge" style="background:${uxE(U.color)}">${U.badge}</span><div><b>${uxE(U.name)}</b><small>Дивизион ${U.division} · Ур. ${U.level}</small></div></div>
 <div class="uxPills"><span class="pill coin">🪙 <b id="uxCoinN">${uxN(U.coins)}</b></span><span class="pill">⭐ ${uxSquadRating()}</span><span class="pill">🔗 ${ch.total}/33</span></div><button class="uxb" data-a="home">✕ Меню</button></div>`;
  }

  function uxHome() {
    const U = ensureUt();
    const s = U.stats;
    return `<div class="uxGrid">
 <div class="uxHero"><h2>Матчи</h2><p class="help">Играй составом на движке Cowball. Победа — до 450 🪙, плюс опыт клуба.</p>
 <div class="uxRow wrap"><button class="uxb pri" data-a="utPlay" data-v="friendly">Товарищеский</button><button class="uxb" data-a="utPlay" data-v="division">Дивизион ${U.division}</button><button class="uxb" data-a="utPlay" data-v="cup">Кубок ${(s.cupRun || 0) + 1}/3</button></div></div>
 <div class="uxTile" data-a="uxTab" data-v="squad"><i>⚽</i><b>Состав</b><small>${U.formation} · химия ${uxChem().total}/33</small></div>
 <div class="uxTile" data-a="uxTab" data-v="sbc"><i>🧩</i><b>ИПК (SBC)</b><small>Обменяй лишние карты на паки и Героев</small></div>
 <div class="uxTile" data-a="uxTab" data-v="evo"><i>🧬</i><b>Эволюция</b><small>Прокачай рейтинг и талант игрока (${s.evoDone || 0})</small></div>
 <div class="uxTile" data-a="uxTab" data-v="trade"><i>🔄</i><b>Трансфер-маркет</b><small>Покупай, торгуй, зарабатывай</small></div>
 <div class="uxTile" data-a="uxTab" data-v="store"><i>🎁</i><b>Магазин паков</b><small>От 600 🪙</small></div>
 <div class="uxTile" data-a="uxTab" data-v="career"><i>🧑‍🎓</i><b>Карьера игрока</b><small>${U.pc ? uxE(U.pc.name) + ' · ' + U.pc.ovr : 'Создай своего игрока'}</small></div>
 <div class="uxTile" data-a="uxTab" data-v="obj"><i>🎯</i><b>Цели и награды</b><small>${uxObjReady() ? 'Есть награды!' : 'Ежедневные задания'}</small></div>
 <div class="uxPanel"><h3>Статистика клуба</h3><div class="uxStats"><span><b>${s.played}</b>матчей</span><span><b>${s.wins}</b>побед</span><span><b>${s.goals}</b>голов</span><span><b>${s.bought}/${s.sold}</b>куплено/продано</span><span><b>${s.cupWins}</b>кубков</span><span><b>${s.best || uxSquadRating()}</b>рекорд</span></div></div></div>`;
  }

  function uxSquad() {
    const U = ensureUt();
    const sl = uxSl();
    const ch = uxChem();
    const slots = sl
      .map((s, i) => {
        const c = utById(U.lineup[i]);
        const f = c ? uxFit(c, s[0]) : 0;
        return `<div class="uxSlot${uxSel === i ? ' sel' : ''}" style="left:${s[1]}%;top:${s[2]}%" data-a="uxSlot" data-i="${i}">${c ? uxCardHtml(c, { w: 0 }) : '<div class="fc empty">+</div>'}<div class="uxChem f${f}">${[0, 1, 2].map((k) => `<i class="${k < ch.per[i] ? 'on' : ''}"></i>`).join('')}</div><em>${UX_PP[s[0]][0]}</em></div>`;
      })
      .join('');
    const bench = U.bench.map(utById).filter(Boolean) as UtCard[];
    return `<div class="uxSquad"><div class="uxPitchWrap"><div class="uxPitchHud"><div class="uxPitchClub"><span class="uxBadge" style="background:${uxE(U.color)}">${U.badge}</span><div><b>${uxE(U.name)}</b><small>${U.formation} · Химия ${ch.total}/33</small></div></div><div class="uxPitchRight"><span class="pill coin">🪙 ${uxN(U.coins)}</span><div class="uxOvrShield"><small>ОБЩ</small><b>${uxSquadRating()}</b></div></div></div><div class="uxPitch"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><g fill="none" stroke="rgba(255,255,255,.35)" stroke-width=".5"><rect x="2" y="2" width="96" height="96"/><line x1="2" y1="50" x2="98" y2="50"/><circle cx="50" cy="50" r="10"/><rect x="26" y="2" width="48" height="16"/><rect x="26" y="82" width="48" height="16"/><rect x="38" y="2" width="24" height="7"/><rect x="38" y="91" width="24" height="7"/></g></svg>${slots}<div class="uxFormTag">${U.formation}</div></div></div>
 <div class="uxSide"><div class="uxPanel"><h3>Схема</h3><div class="uxRow wrap">${Object.keys(UX_FORM).map((f) => `<button class="uxb sm ${U.formation === f ? 'pri' : ''}" data-a="uxForm" data-v="${f}">${f}</button>`).join('')}</div><div class="uxRow"><button class="uxb sm" data-a="uxAuto">Авто-состав</button></div></div>
 <div class="uxPanel"><div class="uxStats"><span><b>${uxSquadRating()}</b>рейтинг</span><span><b>${ch.total}/33</b>химия</span><span><b>+${((ch.total / 33) * 3.5).toFixed(1)}%</b>бонус</span></div><p class="help sm">Нажми на позицию, чтобы заменить игрока. Иконки талантов (PlayStyles) работают прямо в матче.</p></div>
 <div class="uxPanel"><h3>Скамейка</h3><div class="uxBenchRow">${bench.slice(0, 7).map((c) => `<div class="uxBc" data-a="uxCard" data-id="${c.uid}">${uxCardHtml(c, { w: 50 })}</div>`).join('') || '<small>Пусто</small>'}</div></div></div></div>`;
  }

  function uxPick_(i: number) {
    const U = ensureUt();
    uxSel = i;
    const sl = uxSl()[i][0];
    const cur = U.lineup[i];
    const list = U.collection
      .filter((c: UtCard) => c.uid !== cur && (sl === 'GK') === (c.pp === 'GK'))
      .sort((a: UtCard, b: UtCard) => uxFit(b, sl) - uxFit(a, sl) || b.rating - a.rating)
      .slice(0, 60);
    uxModal(`<h3>Позиция ${UX_PP[sl][0]}</h3><div class="uxPick">${list.map((c: UtCard) => {
      const f = uxFit(c, sl);
      const tr = COW_TRAITS[c.trait || assignCardTrait(c)];
      return `<div class="uxPr" data-a="uxSet" data-i="${i}" data-id="${c.uid}">${uxCardHtml(c, { w: 48 })}<div><b>${uxE(c.name)}</b><small>${c.club} · ${c.nation} · ${tr.icon} ${tr.name}</small><span class="tag f${f}">${f === 2 ? 'на месте' : f === 1 ? 'близко' : 'не на месте'}</span></div><strong>${c.rating}</strong></div>`;
    }).join('') || '<p class="help">Нет подходящих игроков.</p>'}</div><button class="uxb" data-a="uxClose">Отмена</button>`);
  }

  function uxSbcEligiblePool(def: SbcChallengeDef): UtCard[] {
    const U = ensureUt();
    const lineupSet = new Set<string>(U.lineup);
    return U.collection
      .filter((c: UtCard) => !lineupSet.has(c.uid) && !c.career)
      .filter((c: UtCard) => !def.reqRarity || c.rarity === def.reqRarity)
      .sort((a: UtCard, b: UtCard) => a.rating - b.rating);
  }

  function uxSbc() {
    const U = ensureUt();
    const def = SBC_CHALLENGES.find((x) => x.id === sbcSelectedId) || SBC_CHALLENGES[0];
    sbcSelectedId = def.id;
    const eligible = uxSbcEligiblePool(def);
    const eligibleSet = new Set(eligible.map((c) => c.uid));
    sbcSlotUids = sbcSlotUids.filter((id) => eligibleSet.has(id)).slice(0, def.count);
    const chosen = sbcSlotUids.map(utById).filter(Boolean) as UtCard[];
    const ev = evaluateSbcEligibility(def, chosen, U.collection.length);

    return `<div class="sbcWrap">
      <div class="sbcSidebar">
        ${SBC_CHALLENGES.map((s) => `<button class="sbcTabBtn ${s.id === def.id ? 'on' : ''}" data-a="uxSbcSelect" data-v="${s.id}"><b>${uxE(s.title)}</b><small>${uxE(s.rewardText)}</small></button>`).join('')}
      </div>
      <div class="sbcMain">
        <div class="uxPanel">
          <div class="sbcHeader"><div><h3>${uxE(def.title)}</h3><p class="help sm">${uxE(def.desc)}</p></div><span class="pill">Награда: ${uxE(def.rewardText)}</span></div>
          <div class="sbcSlotsRow">
            ${Array.from({ length: def.count }, (_, idx) => {
              const card = chosen[idx];
              return card
                ? `<div class="sbcSlot filled" data-a="uxSbcToggle" data-id="${card.uid}">${uxCardHtml(card, { w: 66 })}<small>✕ Убрать</small></div>`
                : `<div class="sbcSlot empty"><span>+</span><small>Слот ${idx + 1}</small></div>`;
            }).join('')}
          </div>
          <div class="sbcChecks">
            <span class="${chosen.length === def.count ? 'ok' : ''}">Карт: ${chosen.length}/${def.count}</span>
            ${def.reqRarity ? `<span class="${chosen.length > 0 && chosen.every((c) => c.rarity === def.reqRarity) ? 'ok' : ''}">Редкость: ${UX_RAR[def.reqRarity]}</span>` : ''}
            ${def.minAvgOvr ? `<span class="${chosen.length > 0 && ev.avgOvr >= def.minAvgOvr ? 'ok' : ''}">Ср. рейтинг: ${ev.avgOvr.toFixed(1)}/${def.minAvgOvr}</span>` : ''}
            ${def.sameClubOrNation ? `<span class="${ev.harmonyOk ? 'ok' : ''}">Один клуб или страна</span>` : ''}
          </div>
          ${ev.reasons.length ? `<p class="help sm sbcWarn">${uxE(ev.reasons[0])}</p>` : '<p class="help sm sbcReady">✓ Условия выполнены — можно отправлять!</p>'}
          <div class="uxRow wrap">
            <button class="uxb sm" data-a="uxSbcAuto">⚡ Авто-подбор</button>
            <button class="uxb sm" data-a="uxSbcClear">Очистить</button>
            <button class="uxb pri" data-a="uxSbcSubmit" ${ev.ok ? '' : 'disabled'}>Обменять карты</button>
          </div>
        </div>
        <div class="uxPanel">
          <h3>Доступные карты вне основы (${eligible.length})</h3>
          <div class="uxCards sbcPool">
            ${eligible.map((c) => {
              const isSel = sbcSlotUids.includes(c.uid);
              return `<div class="uxCw ${isSel ? 'sbcSel' : ''}" data-a="uxSbcToggle" data-id="${c.uid}">${uxCardHtml(c, { w: 72, sel: isSel })}<small>${UX_RAR[c.rarity]} · ${c.rating}</small></div>`;
            }).join('') || '<p class="help sm">Нет подходящих карт вне основного состава. Открой паки или купи игроков на рынке.</p>'}
          </div>
        </div>
      </div>
    </div>`;
  }

  function uxSbcAutoFill() {
    const def = SBC_CHALLENGES.find((x) => x.id === sbcSelectedId) || SBC_CHALLENGES[0];
    const U = ensureUt();
    const pool = uxSbcEligiblePool(def);
    if (U.collection.length - def.count < 11 || pool.length < def.count) {
      uxToast('Недостаточно свободных карт для автоподбора');
      return;
    }
    if (def.sameClubOrNation) {
      const byGroup = new Map<string, UtCard[]>();
      for (const c of pool) {
        for (const key of [`c:${c.club}`, `n:${c.nation}`]) {
          const arr = byGroup.get(key) || [];
          arr.push(c);
          byGroup.set(key, arr);
        }
      }
      let picked: UtCard[] | null = null;
      for (const arr of byGroup.values()) {
        if (arr.length < def.count) continue;
        const asc = [...arr].sort((a, b) => a.rating - b.rating);
        const cand = asc.slice(-def.count);
        if (!def.minAvgOvr || cand.reduce((s, c) => s + c.rating, 0) / def.count >= def.minAvgOvr) {
          picked = cand;
          break;
        }
      }
      if (!picked) {
        uxToast('Не найдено 3 карт из одного клуба или страны');
        return;
      }
      sbcSlotUids = picked.map((c) => c.uid);
    } else if (def.minAvgOvr) {
      const desc = [...pool].sort((a, b) => b.rating - a.rating);
      const top = desc.slice(0, def.count);
      const avg = top.reduce((s, c) => s + c.rating, 0) / def.count;
      if (avg < def.minAvgOvr) {
        uxToast(`Не хватает рейтинга (макс. средний ${avg.toFixed(1)} < ${def.minAvgOvr})`);
        return;
      }
      sbcSlotUids = top.map((c) => c.uid);
    } else {
      sbcSlotUids = pool.slice(0, def.count).map((c) => c.uid);
    }
    renderUT();
  }

  function uxSbcSubmit() {
    const U = ensureUt();
    const def = SBC_CHALLENGES.find((x) => x.id === sbcSelectedId) || SBC_CHALLENGES[0];
    const chosen = sbcSlotUids.map(utById).filter(Boolean) as UtCard[];
    const ev = evaluateSbcEligibility(def, chosen, U.collection.length);
    if (!ev.ok) {
      uxToast(ev.reasons[0] || 'Условия ИПК не выполнены');
      return;
    }
    const rmSet = new Set(chosen.map((c) => c.uid));
    U.collection = U.collection.filter((c: UtCard) => !rmSet.has(c.uid));
    U.bench = U.bench.filter((id: string) => !rmSet.has(id));
    sbcSlotUids = [];

    if (def.coins > 0) {
      U.coins += def.coins;
      U.stats.earned = (U.stats.earned || 0) + def.coins;
    }
    U.stats.sbcDone = (U.stats.sbcDone || 0) + 1;
    U.xp += 60;
    utRefreshLevel();

    const spawned: UtCard[] = [];
    if (def.guaranteedRarity || def.guaranteedMin) {
      const targetRar = def.guaranteedRarity || 'gold';
      const minR = def.guaranteedMin || 75;
      const pool = UX_POOL.filter((p) => uxRar(p.rating) === targetRar && p.rating >= minR);
      const picked = uxPick(pool.length ? pool : UX_BYR[targetRar]);
      const card = uxCard(picked);
      U.collection.push(card);
      U.bench.push(card.uid);
      spawned.push(card);
    } else if (def.pack) {
      const pool = UX_BYR[def.pack] || UX_BYR.silver;
      const card = uxCard(uxPick(pool));
      U.collection.push(card);
      U.bench.push(card.uid);
      spawned.push(card);
    }

    saveUT();
    uxToast(`ИПК «${def.title}» выполнен!`);
    renderUT();
    if (spawned.length) uxReveal(spawned, 0);
  }

  function uxEvoEligiblePool(plan: EvoPlanDef): UtCard[] {
    const U = ensureUt();
    return U.collection
      .filter((c: UtCard) => !c.evolved)
      .filter((c: UtCard) => !(plan.excludeGk && c.pp === 'GK'))
      .filter((c: UtCard) => !plan.allowedPps || plan.allowedPps.includes(c.pp))
      .filter((c: UtCard) => c.rating >= plan.minOvr && c.rating <= plan.maxOvr)
      .sort((a: UtCard, b: UtCard) => b.rating - a.rating);
  }

  function uxEvo() {
    const U = ensureUt();
    const plan = EVO_PLANS.find((p) => p.id === evoSelectedId) || EVO_PLANS[0];
    evoSelectedId = plan.id;
    const eligible = uxEvoEligiblePool(plan);
    if (evoTargetUid && !eligible.some((c) => c.uid === evoTargetUid)) {
      evoTargetUid = null;
    }
    const target = evoTargetUid ? utById(evoTargetUid) : null;
    const preview = target ? applyCardEvolution(target, plan) : null;
    const ev = evaluateEvoEligibility(plan, target, U.coins);
    const newTr = COW_TRAITS[plan.newTrait];

    return `<div class="sbcWrap">
      <div class="sbcSidebar">
        ${EVO_PLANS.map((p) => `<button class="sbcTabBtn ${p.id === plan.id ? 'on' : ''}" data-a="uxEvoSelect" data-v="${p.id}"><b>${uxE(p.title)}</b><small>🪙 ${uxN(p.cost)} · +${p.ovrBoost} ОБЩ · ${COW_TRAITS[p.newTrait].icon}</small></button>`).join('')}
      </div>
      <div class="sbcMain">
        <div class="uxPanel">
          <div class="sbcHeader"><div><h3>🧬 ${uxE(plan.title)}</h3><p class="help sm">${uxE(plan.desc)}</p></div><span class="pill">Стоимость: 🪙 ${uxN(plan.cost)}</span></div>
          <div class="evoPreviewRow">
            <div class="evoSlotCard">${target ? uxCardHtml(target, { big: 1, w: 120 }) : '<div class="sbcSlot empty"><span>+</span><small>Выбери карту ниже</small></div>'}</div>
            <div class="evoArrow">→<span>+${plan.ovrBoost} ОБЩ</span><small>${newTr.icon} ${uxE(newTr.name)}</small></div>
            <div class="evoSlotCard">${preview ? uxCardHtml(preview, { big: 1, w: 120 }) : '<div class="sbcSlot empty"><span>✨</span><small>Итог эволюции</small></div>'}</div>
          </div>
          ${ev.reasons.length ? `<p class="help sm sbcWarn">${uxE(ev.reasons[0])}</p>` : '<p class="help sm sbcReady">✓ Карта готова к эволюции!</p>'}
          <div class="uxRow wrap">
            <button class="uxb pri" data-a="uxEvoSubmit" ${ev.ok ? '' : 'disabled'}>Активировать эволюцию · 🪙 ${uxN(plan.cost)}</button>
          </div>
        </div>
        <div class="uxPanel">
          <h3>Подходящие игроки (${eligible.length})</h3>
          <div class="uxCards sbcPool">
            ${eligible.map((c) => {
              const isSel = evoTargetUid === c.uid;
              return `<div class="uxCw ${isSel ? 'sbcSel' : ''}" data-a="uxEvoPick" data-id="${c.uid}">${uxCardHtml(c, { w: 72, sel: isSel })}<small>${UX_PP[c.pp][0]} · ${c.rating}→${Math.min(99, c.rating + plan.ovrBoost)}</small></div>`;
            }).join('') || '<p class="help sm">В клубе пока нет подходящих карточек (проверь позицию и рейтинг).</p>'}
          </div>
        </div>
      </div>
    </div>`;
  }

  function uxEvoSubmit() {
    const U = ensureUt();
    const plan = EVO_PLANS.find((p) => p.id === evoSelectedId) || EVO_PLANS[0];
    const idx = evoTargetUid ? U.collection.findIndex((c: UtCard) => c.uid === evoTargetUid) : -1;
    const card = idx >= 0 ? U.collection[idx] : null;
    const ev = evaluateEvoEligibility(plan, card, U.coins);
    if (!ev.ok || !card) {
      uxToast(ev.reasons[0] || 'Условия эволюции не выполнены');
      return;
    }
    U.coins -= plan.cost;
    const evolved = applyCardEvolution(card, plan);
    U.collection[idx] = evolved;
    U.stats.evoDone = (U.stats.evoDone || 0) + 1;
    U.xp += 80;
    utRefreshLevel();
    evoTargetUid = null;
    saveUT();
    uxToast(`✨ ${evolved.name} прошёл эволюцию (+${plan.ovrBoost} ОБЩ)!`);
    renderUT();
    uxReveal([evolved], 0);
  }

  function uxStore() {
    const U = ensureUt();
    return `<div class="uxGrid">${Object.keys(UX_PACKS).map((k) => {
      const p = UX_PACKS[k];
      return `<div class="uxPack p-${k}"><i>${p.ic}</i><b>${p.n}</b><small>${p.d}</small><button class="uxb ${U.coins >= p.cost ? 'pri' : ''}" data-a="uxPack" data-v="${k}">🪙 ${uxN(p.cost)}</button></div>`;
    }).join('')}
 <div class="uxPanel wide"><h3>Быстрая продажа</h3><p class="help sm">Ненужные игроки продаются в клуб за 35% базовой цены. Выгоднее сдавать их в ИПК или на трансфер-маркет.</p><button class="uxb sm" data-a="uxSellExtras">Продать бронзу вне состава</button></div></div>`;
  }

  function uxRoll(w: Record<string, number>) {
    const t = Object.values(w).reduce((a, b) => a + b, 0);
    let r = rng.next() * t;
    for (const k in w) {
      if ((r -= w[k]) < 0) return k;
    }
    return 'bronze';
  }

  function uxOpenPack(k: string) {
    const U = ensureUt();
    const p = UX_PACKS[k];
    if (!p || U.coins < p.cost) {
      uxToast('Не хватает монет');
      return;
    }
    U.coins -= p.cost;
    const cards: UtCard[] = [];
    for (let i = 0; i < p.k; i++) {
      let r = uxRoll(p.w);
      if (p.min && i === p.k - 1 && !cards.some((c) => UX_RORD.indexOf(c.rarity) >= UX_RORD.indexOf(p.min as 'gold'))) {
        r = r === 'special' ? 'special' : p.min;
      }
      const pl = uxPick(UX_BYR[r]);
      cards.push(uxCard(pl));
    }
    cards.sort((a, b) => a.rating - b.rating);
    cards.forEach((c) => {
      U.collection.push(c);
      U.bench.push(c.uid);
    });
    U.stats.packs++;
    uxObjAdd('packs', 1);
    U.xp += 25;
    utRefreshLevel();
    saveUT();
    uxReveal(cards, 0);
    renderUT();
  }

  function uxReveal(cards: UtCard[], i: number) {
    uxPackQ = { cards, i, fl: false };
    const c = cards[i];
    uxModal(`<div class="uxRev r-${c.rarity}"><h3>${i + 1} / ${cards.length}</h3><div class="uxFlip" id="uxFlip"><div class="bk">🐮</div><div class="ft">${uxCardHtml(c, { big: 1, w: 170 })}</div></div><p class="help" id="uxRevInfo">Нажми, чтобы открыть</p><button class="uxb pri" id="uxRevBtn" data-a="uxRevNext">Открыть</button></div>`);
  }

  function uxClubList(l: UtCard[]) {
    const U = ensureUt();
    const st = new Set(U.lineup);
    return l.map((c) => `<div class="uxCw">${uxCardHtml(c, { w: 78, a: 'uxCard', attrs: `data-id="${c.uid}"` })}<small>${st.has(c.uid) ? 'в составе' : '🪙 ' + uxN(uxValue(c))}</small></div>`).join('') || '<p class="help">Ничего не найдено.</p>';
  }

  function uxFilt(k: 'c' | 't') {
    const f: any = k === 'c' ? uxClubF : uxTmF;
    return `<input class="uxIn" data-f="${k}.q" placeholder="Имя" value="${uxE(f.q)}"><select class="uxIn" data-f="${k}.pp"><option value="">Позиция</option>${Object.keys(UX_PP).map((p) => `<option value="${p}" ${f.pp === p ? 'selected' : ''}>${UX_PP[p][0]}</option>`).join('')}</select><select class="uxIn" data-f="${k}.rar"><option value="">Редкость</option>${UX_RORD.map((r) => `<option value="${r}" ${f.rar === r ? 'selected' : ''}>${UX_RAR[r]}</option>`).join('')}</select>${k === 't' ? `<input class="uxIn" type="number" data-f="t.max" placeholder="Макс. цена" value="${uxE(f.max)}"><select class="uxIn" data-f="t.sort">${[['price', 'Цена ↑'], ['rating', 'Рейтинг ↓'], ['time', 'Время ↑']].map((o) => `<option value="${o[0]}" ${f.sort === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>` : `<select class="uxIn" data-f="c.sort">${[['rating', 'Рейтинг'], ['price', 'Цена'], ['pos', 'Позиция']].map((o) => `<option value="${o[0]}" ${f.sort === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>`}`;
  }

  function uxClubFiltered() {
    const U = ensureUt();
    const f = uxClubF;
    const l = U.collection.filter((c: UtCard) => (!f.q || c.name.toLowerCase().includes(f.q.toLowerCase())) && (!f.pp || c.pp === f.pp) && (!f.rar || c.rarity === f.rar));
    l.sort((a: UtCard, b: UtCard) => (f.sort === 'price' ? uxValue(b) - uxValue(a) : f.sort === 'pos' ? a.pp.localeCompare(b.pp) : b.rating - a.rating));
    return l;
  }

  function uxClubTab() {
    const U = ensureUt();
    const l = uxClubFiltered();
    return `<div class="uxPanel"><div class="uxFilters">${uxFilt('c')}</div></div><div class="uxCards" id="uxClubList">${uxClubList(l)}</div>
 <div class="uxPanel"><h3>Оформление клуба</h3><div class="uxRow wrap"><input class="uxIn" id="uxName" maxlength="20" value="${uxE(U.name)}"><button class="uxb sm" data-a="uxRename">Сохранить</button><button class="uxb sm" data-a="uxBadge">${U.badge} Эмблема</button>${['#3a86ff', '#ff7a1a', '#b8ff3d', '#b266ff', '#29d3b0', '#f15b75', '#f2d36b', '#edf2f7'].map((c) => `<button class="uxDot" style="background:${c}" data-a="uxColor" data-v="${c}"></button>`).join('')}</div><button class="uxb sm danger" data-a="utReset">Сбросить Ultimate Team…</button></div>`;
  }

  function uxCardModal(id: string) {
    const U = ensureUt();
    const c = utById(id);
    if (!c) return;
    const st = U.lineup.includes(id);
    const L = c.pp === 'GK' ? UX_GL : UX_AL;
    const tr = c.trait || assignCardTrait(c);
    uxModal(`<div class="uxDet">${uxCardHtml(c, { big: 1, w: 150 })}<div><h3>${uxE(c.name)}</h3><p class="help sm">${UX_RAR[c.rarity]} · ${UX_PP[c.pp][0]} · ${c.nation} · ${c.club}</p><p class="help sm">${traitBadgeHtml(tr)} <small>${uxE(COW_TRAITS[tr].shortDesc)}</small>${c.evolved ? ` · <span class="tag">✨ ${uxE(c.evoTitle || 'Эволюция')}</span>` : ''}</p>${UX_AK.map((k, i) => `<div class="uxBar"><span>${L[i]}</span><i><u style="width:${c[k]}%"></u></i><b>${c[k]}</b></div>`).join('')}<p class="help">Цена на рынке ≈ <b>🪙 ${uxN(uxValue(c))}</b></p>
 ${c.career ? '<p class="help sm">Карточка твоего игрока из карьеры. Продать нельзя.</p>' : `<div class="uxRow wrap"><button class="uxb pri sm ${st ? 'dis' : ''}" data-a="uxSellDlg" data-id="${id}">Выставить на рынок</button><button class="uxb sm ${st ? 'dis' : ''}" data-a="uxQuick" data-id="${id}">Быстро · 🪙 ${uxN(uxQuick(c))}</button></div>`}${st ? '<p class="help sm">Игрок в основе — сначала замени его.</p>' : ''}<button class="uxb sm" data-a="uxClose">Закрыть</button></div></div>`);
  }

  /* ---------- Market ---------- */
  const UX_MINP = 50;
  const uxInc = (p: number) => Math.max(10, Math.round((p * 0.05) / 10) * 10);
  const uxNext = (l: any) => (l.bid > 0 ? l.bid + uxInc(l.bid) : l.start);
  function uxTmGen(n: number) {
    const T = ensureUt().tm;
    const now = Date.now();
    for (let i = 0; i < n; i++) {
      const c = uxCard(uxPick(UX_POOL));
      const v = uxValue(c);
      const mult = rng.next() < 0.12 ? uxR(0.7, 0.9) : uxR(0.98, 1.35);
      T.list.push({ id: 'l' + ++T.seq, card: c, seller: 'npc', start: uxR10(v * uxR(0.55, 0.85)), buy: uxR10(v * mult), bid: 0, bidder: null, ends: now + uxI(2, 45) * 60000, value: v });
    }
  }
  function uxLog(t: string) {
    const T = ensureUt().tm;
    T.log.unshift({ t: Date.now(), m: t });
    T.log = T.log.slice(0, 40);
  }
  function uxSold(l: any, price: number) {
    const U = ensureUt();
    const net = Math.floor(price * 0.95);
    l.status = 'sold';
    l.price = net;
    U.coins += net;
    U.stats.sold++;
    U.stats.sales.unshift({ name: l.card.name, price: net, date: new Date().toLocaleDateString('ru-RU'), tax: price - net });
    U.stats.sales = U.stats.sales.slice(0, 20);
    uxObjAdd('sold', 1);
    uxLog(`Продан: ${l.card.name} за ${net} (налог 5%)`);
  }
  function uxMarketTick(_silent?: boolean) {
    const U = ensureUt();
    const T = U.tm;
    const now = Date.now();
    const el = Math.min(now - T.last, 6 * 3600000);
    let ch = false;
    T.last = now;
    if (now - T.trendAt > 3600000) {
      T.trend = clamp(T.trend * uxR(0.96, 1.05), 0.8, 1.25);
      T.trendAt = now;
    }
    const ticks = el / 2000;
    T.list = T.list.filter((l: any) => {
      const rem = l.ends - now;
      if (l.bidder === 'me' && rem > 0 && rem <= 90000) {
        const p = l.bid < l.value * 0.97 ? 0.05 : 0.002;
        const pr = 1 - Math.pow(1 - p, Math.min(ticks, 45));
        if (rng.next() < pr) {
          U.coins += l.bid;
          l.bid = l.bid + uxInc(l.bid);
          l.bidder = 'npc';
          uxLog(`Тебя перебили: ${l.card.name}`);
          ch = true;
        }
      } else if (l.bidder !== 'me' && rem > 0 && rem < 120000 && (l.bid || l.start) < l.value * 0.95) {
        if (rng.next() < 1 - Math.pow(1 - 0.015, Math.min(ticks, 60))) {
          l.bid = l.bid > 0 ? l.bid + uxInc(l.bid) : l.start;
          l.bidder = 'npc';
        }
      }
      if (rem > 0) return true;
      if (l.bidder === 'me') {
        U.collection.push(l.card);
        U.bench.push(l.card.uid);
        U.stats.bought++;
        uxObjAdd('bought', 1);
        U.stats.purchases.unshift({ name: l.card.name, price: l.bid, date: new Date().toLocaleDateString('ru-RU') });
        U.stats.purchases = U.stats.purchases.slice(0, 20);
        uxLog(`Выигран аукцион: ${l.card.name} за ${l.bid}`);
        ch = true;
      }
      return false;
    });
    const keep: any[] = [];
    T.mine.forEach((l: any) => {
      if (l.status !== 'active') {
        keep.push(l);
        return;
      }
      const v = uxValue(l.card);
      const ratio = l.buy / v;
      const p = ratio <= 0.9 ? 0.08 : ratio <= 1 ? 0.03 : ratio <= 1.15 ? 0.008 : ratio <= 1.3 ? 0.002 : 0;
      const win = Math.max(0, Math.min(now, l.ends) - (l.t0 || T.last - el));
      if (l.t0 < now && p > 0 && rng.next() < 1 - Math.pow(1 - p, Math.min(win / 2000, 3000))) {
        uxSold(l, l.buy);
        ch = true;
      } else if (now >= l.ends) {
        if (l.start <= v * 1.1 && rng.next() < 0.6) uxSold(l, l.start);
        else {
          l.status = 'expired';
          U.collection.push(l.card);
          U.bench.push(l.card.uid);
          uxLog(`Не продан: ${l.card.name}`);
        }
        ch = true;
      }
      l.t0 = now;
      keep.push(l);
    });
    T.mine = keep.slice(-30);
    const act = T.list.length;
    if (act < 26) uxTmGen(30 - act);
    if (ch) saveUT();
    return ch;
  }

  function uxTmFiltered() {
    const T = ensureUt().tm;
    const f = uxTmF;
    const now = Date.now();
    const l = T.list.filter((x: any) => x.ends > now && (!f.q || x.card.name.toLowerCase().includes(f.q.toLowerCase())) && (!f.pp || x.card.pp === f.pp) && (!f.rar || x.card.rarity === f.rar) && (!f.max || (x.bid > 0 ? x.bid : x.start) <= +f.max));
    l.sort((a: any, b: any) => (f.sort === 'rating' ? b.card.rating - a.card.rating : f.sort === 'time' ? a.ends - b.ends : a.buy - b.buy));
    return l;
  }
  const uxLeft = (ts: number) => {
    const s = Math.max(0, Math.floor((ts - Date.now()) / 1000));
    return s >= 3600 ? `${Math.floor(s / 3600)}ч ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}м` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
  function uxTmRow(l: any) {
    const mine = l.bidder === 'me';
    const nb = uxNext(l);
    const c: UtCard = l.card;
    return `<div class="uxLot${mine ? ' mine' : ''}">${uxCardHtml(c, { w: 58, a: 'uxLotInfo', attrs: `data-id="${l.id}"` })}<div class="uxLotI"><b>${uxE(c.name)}</b><small>${UX_PP[c.pp][0]} · ${uxE(c.club)} · ≈🪙${uxN(l.value)}</small><small>Ставка: <b>${l.bid ? uxN(l.bid) : '—'}</b>${mine ? ' ★ твоя' : ''} · ⏱ <span data-uxend="${l.ends}">${uxLeft(l.ends)}</span></small></div><div class="uxLotB"><button class="uxb sm" data-a="uxBid" data-id="${l.id}" ${mine ? 'disabled' : ''}>Ставка ${uxN(nb)}</button><button class="uxb sm pri" data-a="uxBuy" data-id="${l.id}">Купить ${uxN(l.buy)}</button></div></div>`;
  }
  function uxTmListHtml() {
    const all = uxTmFiltered();
    const per = 12;
    const pg = clamp(uxTmF.page, 1, Math.max(1, Math.ceil(all.length / per)));
    uxTmF.page = pg;
    return all.slice((pg - 1) * per, pg * per).map(uxTmRow).join('') + (all.length ? `<div class="uxRow"><button class="uxb sm" data-a="uxPage" data-v="-1">‹</button><span class="pill">${pg} / ${Math.ceil(all.length / per)}</span><button class="uxb sm" data-a="uxPage" data-v="1">›</button></div>` : '<p class="help">Ничего не найдено. Измени фильтры.</p>');
  }
  function uxMarket() {
    const T = ensureUt().tm;
    const tabs: Array<[string, string]> = [['search', 'Поиск'], ['mine', 'Мои продажи'], ['bids', 'Мои ставки'], ['log', 'Журнал']];
    const tr = Math.round((T.trend - 1) * 100);
    let h = `<div class="uxRow wrap">${tabs.map((t) => `<button class="uxb sm ${uxTmTab === t[0] ? 'pri' : ''}" data-a="uxTmTab" data-v="${t[0]}">${t[1]}</button>`).join('')}<span class="pill">Рынок ${tr >= 0 ? '↑ +' : '↓ '}${tr}%</span></div>`;
    if (uxTmTab === 'search') h += `<div class="uxPanel"><div class="uxFilters">${uxFilt('t')}</div></div><div id="uxTmList">${uxTmListHtml()}</div>`;
    else if (uxTmTab === 'mine') {
      const rows = T.mine.slice().reverse().map((l: any) => `<div class="uxLot">${uxCardHtml(l.card, { w: 50 })}<div class="uxLotI"><b>${uxE(l.card.name)}</b><small>Старт ${uxN(l.start)} · Купить ${uxN(l.buy)}</small><small>${l.status === 'active' ? '⏱ <span data-uxend="' + l.ends + '">' + uxLeft(l.ends) + '</span>' : l.status === 'sold' ? '✅ Продан: 🪙 ' + uxN(l.price) : '⌛ Не продан (карта в клубе)'}</small></div><div class="uxLotB">${l.status === 'active' ? `<button class="uxb sm" data-a="uxCancel" data-id="${l.id}">Снять</button>` : `<button class="uxb sm" data-a="uxClearL" data-id="${l.id}">Убрать</button>`}</div></div>`).join('');
      h += rows || '<p class="help">Ты ничего не продаёшь. Открой карточку в «Клубе» и нажми «Выставить на рынок».</p>';
    } else if (uxTmTab === 'bids') {
      const l = T.list.filter((x: any) => x.bidder === 'me');
      h += l.map(uxTmRow).join('') || '<p class="help">Активных ставок нет.</p>';
    } else h += `<div class="uxPanel">${T.log.map((x: any) => `<div class="uxLg"><small>${new Date(x.t).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</small> ${uxE(x.m)}</div>`).join('') || '<p class="help">Пока пусто.</p>'}</div>`;
    return h;
  }

  function uxBuy(id: string) {
    const U = ensureUt();
    const l = U.tm.list.find((x: any) => x.id === id);
    if (!l || l.ends <= Date.now()) {
      uxToast('Лот закрыт');
      return;
    }
    let cost = l.buy;
    if (l.bidder === 'me') cost -= l.bid;
    if (U.coins < cost) {
      uxToast('Не хватает монет');
      return;
    }
    U.coins -= cost;
    U.collection.push(l.card);
    U.bench.push(l.card.uid);
    U.stats.bought++;
    uxObjAdd('bought', 1);
    U.stats.purchases.unshift({ name: l.card.name, price: l.buy, date: new Date().toLocaleDateString('ru-RU') });
    U.stats.purchases = U.stats.purchases.slice(0, 20);
    U.tm.list = U.tm.list.filter((x: any) => x !== l);
    uxLog(`Куплен: ${l.card.name} за ${l.buy}`);
    U.xp += 10;
    utRefreshLevel();
    saveUT();
    uxToast(`Куплен ${l.card.name}`);
    renderUT();
  }

  function uxBid(id: string) {
    const U = ensureUt();
    const l = U.tm.list.find((x: any) => x.id === id);
    if (!l || l.ends <= Date.now()) {
      uxToast('Лот закрыт');
      return;
    }
    if (l.bidder === 'me') return;
    const p = uxNext(l);
    if (U.coins < p) {
      uxToast('Не хватает монет');
      return;
    }
    if (p >= l.buy) {
      uxBuy(id);
      return;
    }
    U.coins -= p;
    l.bid = p;
    l.bidder = 'me';
    saveUT();
    uxToast(`Ставка ${uxN(p)} принята`);
    renderUT();
  }

  function uxSellDlg(id: string) {
    const U = ensureUt();
    const c = utById(id);
    if (!c || U.lineup.includes(id) || c.career) return;
    const v = uxValue(c);
    uxModal(`<h3>Выставить: ${uxE(c.name)}</h3><p class="help sm">Рыночная цена ≈ 🪙 ${uxN(v)}. Налог при продаже 5%.</p><label class="uxF">Стартовая цена<input class="uxIn" id="uxS" type="number" value="${uxR10(v * 0.8)}"></label><label class="uxF">Купить сейчас<input class="uxIn" id="uxB" type="number" value="${uxR10(v * 1.1)}"></label><label class="uxF">Время<select class="uxIn" id="uxD"><option value="15">15 мин</option><option value="60" selected>1 час</option><option value="180">3 часа</option></select></label><div class="uxRow"><button class="uxb pri" data-a="uxList" data-id="${id}">Выставить</button><button class="uxb" data-a="uxClose">Отмена</button></div>`);
  }

  function uxList(id: string) {
    const U = ensureUt();
    const c = utById(id);
    if (!c || U.lineup.includes(id)) return;
    const s = Math.round(Number(($('uxS') as HTMLInputElement)?.value || 0));
    const b = Math.round(Number(($('uxB') as HTMLInputElement)?.value || 0));
    const d = Number(($('uxD') as HTMLSelectElement)?.value || 60);
    if (!(s >= UX_MINP) || !(b >= s)) {
      uxToast('Проверь цены: купить ≥ старта ≥ 50');
      return;
    }
    if (U.tm.mine.filter((x: any) => x.status === 'active').length >= 15) {
      uxToast('Максимум 15 лотов');
      return;
    }
    U.collection = U.collection.filter((x: UtCard) => x !== c);
    U.bench = U.bench.filter((x: string) => x !== id);
    U.tm.mine.push({ id: 'm' + ++U.tm.seq, card: c, start: s, buy: b, ends: Date.now() + d * 60000, t0: Date.now(), status: 'active' });
    saveUT();
    uxClose();
    uxToast('Выставлен на рынок');
    uxTmTab = 'mine';
    utTab = 'trade';
    renderUT();
  }

  async function uxQuickSell(id: string) {
    const U = ensureUt();
    const c = utById(id);
    if (!c || U.lineup.includes(id) || c.career || U.collection.length <= 18) {
      uxToast(U.collection.length <= 18 ? 'Нужно хранить минимум 18 карточек' : 'Нельзя продать');
      return;
    }
    const v = uxQuick(c);
    const core = getCore();
    const ok = core ? await confirmDialog(core, `Быстро продать ${c.name} за ${v} монет?`) : false;
    if (!ok) return;
    U.collection = U.collection.filter((x: UtCard) => x !== c);
    U.bench = U.bench.filter((x: string) => x !== id);
    U.coins += v;
    U.stats.sold++;
    saveUT();
    uxClose();
    renderUT();
  }

  /* ---------- Objectives ---------- */
  const uxDayKey = () => new Date().toISOString().slice(0, 10);
  function uxObjInit() {
    const U = ensureUt();
    if (U.obj.day !== uxDayKey()) U.obj = { day: uxDayKey(), c: {}, claimed: {} };
  }
  function uxObjAdd(k: string, n: number) {
    uxObjInit();
    const U = ensureUt();
    U.obj.c[k] = (U.obj.c[k] || 0) + n;
  }
  function uxObjReady() {
    uxObjInit();
    const U = ensureUt();
    return UX_OBJ.some((o) => (U.obj.c[o[2]] || 0) >= o[3] && !U.obj.claimed[o[0]]) || U.daily.date !== uxDayKey();
  }
  function uxObj() {
    uxObjInit();
    const U = ensureUt();
    const today = uxDayKey();
    const got = U.daily.date === today;
    return `<div class="uxPanel"><h3>Ежедневная награда</h3><p class="help sm">Серия: ${U.daily.streak || 0} дн. Каждый 7-й день — серебряный пак.</p><button class="uxb ${got ? 'dis' : 'pri'}" data-a="uxDaily">${got ? 'Получено сегодня' : 'Забрать'}</button></div>
 <div class="uxPanel"><h3>Задания дня</h3>${UX_OBJ.map((o) => {
   const p = Math.min(o[3], U.obj.c[o[2]] || 0);
   const done = p >= o[3];
   const cl = U.obj.claimed[o[0]];
   return `<div class="uxObj"><div><b>${o[1]}</b><div class="uxProg"><u style="width:${(p / o[3]) * 100}%"></u></div><small>${p}/${o[3]} · 🪙 ${o[4]}</small></div><button class="uxb sm ${done && !cl ? 'pri' : 'dis'}" data-a="uxClaim" data-id="${o[0]}">${cl ? '✓' : 'Забрать'}</button></div>`;
 }).join('')}</div>`;
  }

  /* ---------- Player Career ---------- */
  const uxPcOvr = (pp: string, at: number[]) => Math.round(uxWOf(pp).reduce((s, w, i) => s + w * at[i], 0));
  const pcNeed = (a: number) => Math.round(30 + (a - 50) * 1.2);
  function uxPcRoleFor(ovr: number, t: number) {
    const d = ovr - UX_TIERS[t][1];
    return d >= 8 ? 4 : d >= 4 ? 3 : d >= 0 ? 2 : d >= -4 ? 1 : 0;
  }
  function uxPcCard() {
    const U = ensureUt();
    const p = U.pc;
    if (!p) return;
    let c = U.collection.find((x: UtCard) => x.career);
    const base = {
      name: p.name,
      pp: p.pp,
      pos: uxCoarse(p.pp),
      rating: p.ovr,
      nation: p.nation,
      club: p.club.n,
      rarity: uxRar(p.ovr),
      coat: p.coat || 40,
      face: '🐮',
      career: true,
      num: p.num || 10,
      gk: p.pp === 'GK' ? p.ovr : 0,
      trait: assignCardTrait({ pos: uxCoarse(p.pp), pac: p.at[0], sho: p.at[1], pas: p.at[2], name: p.name }),
    };
    if (!c) {
      c = Object.assign({ uid: uxUid(), tid: -1 }, base) as UtCard;
      U.collection.push(c);
      U.bench.push(c.uid);
    }
    Object.assign(c, base);
    UX_AK.forEach((k, i) => {
      c[k] = p.at[i];
    });
  }
  function renderUTkeepModal() {
    const m = $('uxModal');
    const h = m && m.innerHTML;
    const on = uxModalOn;
    renderUT();
    if (on && h) {
      const m2 = $('uxModal');
      if (m2) {
        m2.classList.add('on');
        m2.innerHTML = h;
      }
    }
  }
  function uxCareer() {
    const U = ensureUt();
    const p = U.pc;
    if (!p) {
      return `<div class="uxPanel"><h3>Карьера игрока</h3><p class="help">Создай игрока и пройди путь от молодёжки до топ-клуба: тренируйся, играй матчи, получай контракты. Зарплата и бонусы идут в твой кошелёк 🪙, а карточка игрока появляется в Ultimate Team.</p>
 <label class="uxF">Имя<input class="uxIn" id="pcName" maxlength="20" placeholder="Например, Рогер Быков"></label><label class="uxF">Позиция<select class="uxIn" id="pcPos">${Object.keys(UX_PP).map((k) => `<option value="${k}" ${k === 'ST' ? 'selected' : ''}>${UX_PP[k][0]} (${k})</option>`).join('')}</select></label><label class="uxF">Страна<select class="uxIn" id="pcNat">${UX_NAT.map((n) => `<option>${n[0]}</option>`).join('')}</select></label><button class="uxb pri" data-a="pcCreate">Начать карьеру</button>${U.legends.length ? `<h3>Легенды</h3>${U.legends.map((l: any) => `<div class="uxLg">🏆 ${uxE(l.name)} · пик ${l.peak} · ${l.g} голов · ${l.a} матчей</div>`).join('')}` : ''}</div>`;
    }
    const L = p.pp === 'GK' ? UX_GL : UX_AL;
    const c = U.collection.find((x: UtCard) => x.career);
    const tier = UX_TIERS[p.club.t];
    const ss = p.ss;
    const avg = ss.r.length ? (ss.r.reduce((a: number, b: number) => a + b, 0) / ss.r.length).toFixed(1) : '—';
    return `<div class="uxCareer"><div class="uxPanel pcL">${c ? uxCardHtml(c, { big: 1, w: 140 }) : ''}<div class="uxBar"><span>Энергия</span><i><u style="width:${p.energy}%"></u></i><b>${p.energy}</b></div><div class="uxBar"><span>Форма</span><i><u class="g" style="width:${p.form}%"></u></i><b>${Math.round(p.form)}</b></div>${p.inj ? `<p class="help sm">🤕 Травма: ещё ${p.inj} матч.</p>` : ''}</div>
 <div class="uxPanel pcR"><h3>${uxE(p.name)} · ${p.age} лет</h3><p class="help sm">${uxE(p.club.n)} (${tier[0]}) · ${UX_ROLES[p.role]} · зарплата 🪙${p.wage}/матч · контракт ${p.contract} сез.<br>Сезон ${p.season} · матчдень ${p.md}/14 · потенциал ${'★'.repeat(Math.round((p.pot - 70) / 5) + 1)}</p>
 <div class="uxStats"><span><b>${ss.a}</b>матчи</span><span><b>${ss.g}</b>голы</span><span><b>${ss.as}</b>пасы</span><span><b>${avg}</b>рейтинг</span></div>
 <div class="uxRow wrap"><button class="uxb pri" data-a="pcPlay">⚽ Сыграть матчдень</button><button class="uxb sm" data-a="pcRest" ${p.slots < 1 ? 'disabled' : ''}>😴 Отдых (${p.slots})</button></div>
 <h3>Тренировка (слотов: ${p.slots})</h3>${UX_AK.map((_, i) => `<div class="uxTr"><span>${L[i]}</span><div class="uxProg"><u style="width:${Math.min(100, (p.prog[i] / pcNeed(p.at[i])) * 100)}%"></u></div><b>${p.at[i]}</b><button class="uxb sm" data-a="pcTrain" data-i="${i}" ${p.slots < 1 || p.energy < 20 ? 'disabled' : ''}>+</button><button class="uxb sm" data-a="pcTrain" data-i="${i}" data-pro="1" ${p.slots < 1 || p.energy < 20 || U.coins < 250 ? 'disabled' : ''} title="Личный тренер">🪙250</button></div>`).join('')}
 <p class="help sm">«+» — обычная тренировка (−20 энергии). «🪙250» — личный тренер, прогресс ×1.5.</p><div class="uxRow wrap"><button class="uxb sm" data-a="pcLog">Журнал матчей</button><button class="uxb sm" data-a="pcHist">История</button><button class="uxb sm danger" data-a="pcRetire">Завершить карьеру</button></div></div></div>`;
  }

  function uxPois(l: number) {
    const L = Math.exp(-Math.max(0.05, l));
    let k = 0;
    let p = 1;
    do {
      k++;
      p *= rng.next();
    } while (p > L && k < 9);
    return k - 1;
  }

  function renderUT() {
    const root = $('uxRoot');
    if (!root) return;
    ensureUt();
    uxMarketTick(true);
    const bodyFn = ({ home: uxHome, squad: uxSquad, sbc: uxSbc, evo: uxEvo, trade: uxMarket, store: uxStore, club: uxClubTab, career: uxCareer, obj: uxObj } as Record<string, () => string>)[utTab] || uxHome;
    const old = $('uxBody');
    const sc = old ? old.scrollTop : 0;
    const om = $('uxModal');
    const mh = uxModalOn && om ? om.innerHTML : '';
    const U = ensureUt();
    root.innerHTML = uxTop() + `<div class="uxTabs">${UX_TABS.map((t) => `<button class="${utTab === t[0] ? 'on' : ''}" data-a="uxTab" data-v="${t[0]}">${t[1]}</button>`).join('')}</div><div class="uxBody" id="uxBody">${bodyFn()}</div><div id="uxModal" class="uxModal ${uxModalOn ? 'on' : ''}"></div><div id="uxToast" class="uxToast"></div>`;
    const nb = $('uxBody');
    if (nb) {
      nb.scrollTop = sc;
      if (uxAnim) {
        nb.classList.add('ani');
        uxAnim = false;
      }
      nb.querySelectorAll('.uxTile,.uxPanel,.uxPack,.uxObj,.uxCw,.uxLot,.uxSlot,.uxHero').forEach((el, i) => (el as HTMLElement).style.setProperty('--i', String(Math.min(i, 16))));
    }
    if (mh) {
      const m2 = $('uxModal');
      if (m2) {
        m2.classList.add('on');
        m2.innerHTML = mh;
      }
    }
    const cn = $('uxCoinN');
    if (cn) {
      const from = uxCoinShown == null ? U.coins : uxCoinShown;
      const to = U.coins;
      uxCoinShown = to;
      if (from !== to && cn.parentElement) {
        cn.parentElement.classList.add(to > from ? 'up' : 'dn');
        const t0 = performance.now();
        const st = (t: number) => {
          const k = Math.min(1, (t - t0) / 700);
          cn.textContent = uxN(from + (to - from) * (1 - Math.pow(1 - k, 3)));
          if (k < 1 && cn.isConnected) requestAnimationFrame(st);
        };
        requestAnimationFrame(st);
      }
    }
  }

  function uxStartMatch(mode: string) {
    const core = getCore();
    if (!core) return;
    const U = ensureUt();
    const teams = core.getTeams();
    const s = core.getSettings();
    const base = core.teamById(String(s.myTeam || '')) || teams[0];
    const opps = teams.filter((t: CoreTeamRef) => t.id !== base.id && !t.nation);
    const opp = uxPick(opps.length ? opps : teams.filter((t: CoreTeamRef) => t.id !== base.id));
    const club = Object.assign({}, base, {
      id: 'ut_local_' + Date.now(),
      name: String(U.name || 'Молочный клуб').slice(0, 20),
      code: 'КЛБ',
      c1: parseInt(String(U.color || '#3a86ff').slice(1), 16) || 0x3a86ff,
      tag: 'Ultimate Team',
    });
    core.launchMatch({
      tA: club,
      tB: opp,
      size: 11,
      form: U.formation,
      formB: uxPick(['4-4-2', '4-3-3', '3-5-2']),
      versus: false,
      ko: false,
      comp: false,
      utManaged: true,
      utMode: mode,
      style: 'bal',
      noTactics: false,
    });
  }

  function applyLineupToMatch(cowsNow: Array<Record<string, any>>) {
    const U = ensureUt();
    const roles: Record<string, UtCard[]> = { gk: [], df: [], mf: [], fw: [] };
    const map: Record<string, string> = { ВРТ: 'gk', ЗЩ: 'df', ПЗ: 'mf', НАП: 'fw' };
    uxSl().forEach((s, i) => {
      const c = utById(U.lineup[i]);
      if (c) roles[map[UX_PP[s[0]][1]]].push(c);
    });
    const used: Record<string, number> = { gk: 0, df: 0, mf: 0, fw: 0 };
    cowsNow.filter((c) => c.team === 0).forEach((c) => {
      const r = c.role;
      const a = roles[r] || [];
      const card = a[used[r]++] || a[a.length - 1];
      if (!card) return;
      c.utCard = Object.assign({}, card, { trait: card.trait || assignCardTrait(card) });
      c.pname = card.name;
      c.num = card.num || used[r];
    });
    const bonus = (uxChemPct() / 100) * 0.035;
    cowsNow.filter((c) => c.team === 0 && c.utCard).forEach((c) => {
      c.utCard.chemBonus = bonus;
    });
  }

  function onMatchFinished(payload: MatchResultPayload) {
    const cfg = payload.cfg;
    if (!cfg || !cfg.utManaged) return;
    const U = ensureUt();
    const sc = payload.score;
    const win = sc[0] > sc[1];
    const draw = sc[0] === sc[1];
    const S = U.stats;
    const mode = cfg.utMode || 'friendly';
    const reward = (win ? 450 : draw ? 250 : 150) + sc[0] * 30 + (mode === 'cup' ? 120 : mode === 'division' ? 60 : 0);
    S.played++;
    if (win) S.wins++;
    else if (draw) S.draws++;
    else S.losses++;
    S.goals += sc[0];
    S.conceded += sc[1];
    U.coins += reward;
    S.earned = (S.earned || 0) + reward;
    U.xp += 60 + sc[0] * 12 + (win ? 45 : 0);
    uxObjInit();
    uxObjAdd('played', 1);
    if (win) uxObjAdd('wins', 1);
    uxObjAdd('goals', sc[0]);
    utRefreshLevel();
    if (mode === 'division') {
      S.divPlayed++;
      if (win) S.divWins++;
      else if (!draw) S.divLosses++;
      if (S.divPlayed >= 3) {
        if (S.divWins >= 2) {
          U.division = Math.max(1, U.division - 1);
          U.coins += 400;
        } else if (S.divLosses >= 2) U.division = Math.min(10, U.division + 1);
        S.divPlayed = S.divWins = S.divLosses = 0;
      }
    }
    if (mode === 'cup') {
      if (win) {
        S.cupRun++;
        if (S.cupRun >= 3) {
          S.cupWins++;
          U.coins += 2000;
          S.cupRun = 0;
        }
      } else if (!draw) S.cupRun = 0;
    }
    saveUT();
  }

  function addRewardCoins(amount: number, reason?: string) {
    const n = Math.max(0, Math.round(Number(amount) || 0));
    if (!n) return;
    const U = ensureUt();
    U.coins += n;
    U.stats.earned = (U.stats.earned || 0) + n;
    saveUT();
    if (reason) uxToast(`${reason}: +${n} 🪙`);
  }

  const actions: Record<string, (d?: Record<string, any>) => any> = {
    ut() {
      const core = getCore();
      if (!core) return;
      utTab = 'home';
      uxModalOn = false;
      uxAnim = true;
      renderUT();
      core.showScreen('ut');
    },
    uxTab(d = {}) {
      utTab = String(d.v || 'home');
      uxAnim = true;
      uxClose();
      renderUT();
    },
    uxClose() {
      uxClose();
    },
    uxSlot(d = {}) {
      uxPick_(Number(d.i || 0));
    },
    uxSet(d = {}) {
      const U = ensureUt();
      const i = Number(d.i || 0);
      const id = String(d.id || '');
      const j = U.lineup.indexOf(id);
      if (j >= 0) {
        U.lineup[j] = U.lineup[i];
        U.lineup[i] = id;
      } else {
        const old = U.lineup[i];
        U.lineup[i] = id;
        U.bench = U.bench.filter((x: string) => x !== id);
        U.bench.unshift(old);
      }
      uxRebench();
      saveUT();
      uxClose();
      renderUT();
    },
    uxForm(d = {}) {
      const U = ensureUt();
      const v = String(d.v || '');
      if (!UX_FORM[v]) return;
      U.formation = v;
      uxFill(U.lineup);
      saveUT();
      renderUT();
    },
    uxAuto() {
      uxFill([]);
      saveUT();
      renderUT();
    },
    uxCard(d = {}) {
      uxCardModal(String(d.id || ''));
    },
    uxPack(d = {}) {
      uxOpenPack(String(d.v || 'bronze'));
    },
    uxRevNext() {
      const q = uxPackQ;
      if (!q) return;
      if (!q.fl) {
        q.fl = true;
        const f = $('uxFlip');
        if (f) f.classList.add('fl');
        const c = q.cards[q.i];
        const inf = $('uxRevInfo');
        if (inf) inf.innerHTML = `<b>${uxE(c.name)}</b> · ${UX_RAR[c.rarity]} · ${traitBadgeHtml(c.trait)} · ≈ 🪙 ${uxN(uxValue(c))}`;
        const bt = $('uxRevBtn');
        if (bt) bt.textContent = q.i + 1 < q.cards.length ? 'Дальше' : 'В клуб';
        return;
      }
      if (q.i + 1 < q.cards.length) uxReveal(q.cards, q.i + 1);
      else {
        uxClose();
        utTab = 'club';
        uxAnim = true;
        renderUT();
      }
    },
    async uxSellExtras() {
      const U = ensureUt();
      const st = new Set(U.lineup);
      const bn = new Set(U.bench.slice(0, 7));
      const l = U.collection.filter((c: UtCard) => c.rarity === 'bronze' && !st.has(c.uid) && !bn.has(c.uid) && !c.career);
      if (!l.length) return uxToast('Нет лишней бронзы');
      const sum = l.reduce((a: number, c: UtCard) => a + uxQuick(c), 0);
      const core = getCore();
      const ok = core ? await confirmDialog(core, `Продать ${l.length} карточек за ${sum} монет?`) : false;
      if (!ok) return;
      const rm = new Set(l.map((c: UtCard) => c.uid));
      U.collection = U.collection.filter((c: UtCard) => !rm.has(c.uid));
      U.bench = U.bench.filter((x: string) => !rm.has(x));
      U.coins += sum;
      U.stats.sold += l.length;
      saveUT();
      renderUT();
    },
    uxRename() {
      const U = ensureUt();
      const v = $('uxName') as HTMLInputElement | null;
      if (v) {
        U.name = (v.value.trim() || 'Молочный клуб').slice(0, 20);
        saveUT();
        renderUT();
      }
    },
    uxBadge() {
      const U = ensureUt();
      const B = ['🐮', '🥛', '🌾', '⚡', '🏆', '🐂', '🌙', '🔥'];
      U.badge = B[(B.indexOf(U.badge) + 1) % B.length];
      saveUT();
      renderUT();
    },
    uxColor(d = {}) {
      const U = ensureUt();
      const v = String(d.v || '');
      if (/^#[0-9a-f]{6}$/i.test(v)) {
        U.color = v;
        saveUT();
        renderUT();
      }
    },
    uxSellDlg(d = {}) {
      uxSellDlg(String(d.id || ''));
    },
    uxList(d = {}) {
      uxList(String(d.id || ''));
    },
    uxQuick(d = {}) {
      void uxQuickSell(String(d.id || ''));
    },
    uxTmTab(d = {}) {
      uxTmTab = String(d.v || 'search');
      renderUT();
    },
    uxPage(d = {}) {
      uxTmF.page += Number(d.v || 0);
      const e = $('uxTmList');
      if (e) e.innerHTML = uxTmListHtml();
    },
    uxBid(d = {}) {
      uxBid(String(d.id || ''));
    },
    uxBuy(d = {}) {
      uxBuy(String(d.id || ''));
    },
    uxLotInfo(d = {}) {
      const U = ensureUt();
      const l = U.tm.list.find((x: any) => x.id === d.id);
      if (!l) return;
      uxModal(`<div class="uxDet">${uxCardHtml(l.card, { big: 1, w: 150 })}<div><h3>${uxE(l.card.name)}</h3><p class="help sm">${UX_RAR[l.card.rarity]} · ${l.card.nation} · ${l.card.club}<br>${traitBadgeHtml(l.card.trait)}<br>Рыночная цена ≈ <b>🪙 ${uxN(l.value)}</b></p><button class="uxb sm" data-a="uxClose">Закрыть</button></div></div>`);
    },
    uxCancel(d = {}) {
      const U = ensureUt();
      const l = U.tm.mine.find((x: any) => x.id === d.id);
      if (!l || l.status !== 'active') return;
      l.status = 'expired';
      U.collection.push(l.card);
      U.bench.push(l.card.uid);
      saveUT();
      renderUT();
    },
    uxClearL(d = {}) {
      const U = ensureUt();
      U.tm.mine = U.tm.mine.filter((x: any) => x.id !== d.id);
      saveUT();
      renderUT();
    },
    uxDaily() {
      const U = ensureUt();
      const t = uxDayKey();
      if (U.daily.date === t) return;
      const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      U.daily.streak = U.daily.date === y ? (U.daily.streak || 0) + 1 : 1;
      U.daily.date = t;
      const r = 250 + Math.min(U.daily.streak, 7) * 50;
      U.coins += r;
      uxToast(`+${r} 🪙`);
      if (U.daily.streak % 7 === 0) {
        const c = uxCard(uxPick(UX_BYR.silver));
        U.collection.push(c);
        U.bench.push(c.uid);
      }
      saveUT();
      renderUT();
    },
    uxClaim(d = {}) {
      uxObjInit();
      const U = ensureUt();
      const id = String(d.id || '');
      const o = UX_OBJ.find((x) => x[0] === id);
      if (!o || (U.obj.c[o[2]] || 0) < o[3] || U.obj.claimed[id]) return;
      U.obj.claimed[id] = 1;
      U.coins += o[4];
      U.xp += 40;
      utRefreshLevel();
      saveUT();
      renderUT();
    },
    uxSbcSelect(d = {}) {
      sbcSelectedId = String(d.v || SBC_CHALLENGES[0].id);
      sbcSlotUids = [];
      renderUT();
    },
    uxSbcToggle(d = {}) {
      const id = String(d.id || '');
      if (!id) return;
      const def = SBC_CHALLENGES.find((x) => x.id === sbcSelectedId) || SBC_CHALLENGES[0];
      if (sbcSlotUids.includes(id)) sbcSlotUids = sbcSlotUids.filter((x) => x !== id);
      else if (sbcSlotUids.length < def.count) sbcSlotUids.push(id);
      else uxToast(`Максимум ${def.count} карт для этого ИПК`);
      renderUT();
    },
    uxSbcAuto() {
      uxSbcAutoFill();
    },
    uxSbcClear() {
      sbcSlotUids = [];
      renderUT();
    },
    uxSbcSubmit() {
      uxSbcSubmit();
    },
    uxEvoSelect(d = {}) {
      evoSelectedId = String(d.v || EVO_PLANS[0].id);
      evoTargetUid = null;
      renderUT();
    },
    uxEvoPick(d = {}) {
      const id = String(d.id || '');
      evoTargetUid = evoTargetUid === id ? null : id;
      renderUT();
    },
    uxEvoSubmit() {
      uxEvoSubmit();
    },
    utPlay(d = {}) {
      const U = ensureUt();
      if (U.lineup.length !== 11 || U.lineup.some((id: string) => !utById(id))) uxFill([]);
      uxStartMatch(String(d.v || 'friendly'));
    },
    utReturn() {
      const core = getCore();
      if (!core) return;
      core.setScreen(null);
      utTab = 'home';
      renderUT();
      core.showScreen('ut');
    },
    utReplay(d = {}) {
      const core = getCore();
      if (!core) return;
      core.setScreen(null);
      uxStartMatch(String(d.v || 'friendly'));
    },
    async utReset() {
      const core = getCore();
      const ok = core ? await confirmDialog(core, 'Удалить весь прогресс Ultimate Team — клуб, карточки, монеты, карьеру? Это необратимо.') : false;
      if (!ok) return;
      ut = uxCreate(ut);
      saveUT();
      renderUT();
    },
    utCloseReveal() {
      uxClose();
    },
    pcCreate() {
      const U = ensureUt();
      const name = (($('pcName') as HTMLInputElement) || {}).value || '';
      const pp = (($('pcPos') as HTMLSelectElement) || {}).value;
      const nat = (($('pcNat') as HTMLSelectElement) || {}).value;
      if (!name.trim() || !UX_PP[pp]) {
        uxToast('Введи имя игрока');
        return;
      }
      const at = uxAttrs(pp, uxI(54, 60), () => rng.next());
      U.pc = {
        name: name.trim().slice(0, 20),
        pp,
        nation: nat,
        age: 17,
        pot: uxI(80, 93),
        at,
        prog: [0, 0, 0, 0, 0, 0],
        ovr: 0,
        club: { n: UX_CL[0][1], t: 0 },
        role: 0,
        wage: 60,
        contract: 2,
        season: 1,
        md: 0,
        energy: 100,
        form: 50,
        inj: 0,
        slots: 2,
        xp: 0,
        coat: uxI(0, 359),
        num: uxI(7, 30),
        ss: { a: 0, g: 0, as: 0, r: [], m: 0 },
        tot: { a: 0, g: 0, as: 0, m: 0, w: 0 },
        hist: [],
        log: [],
        awards: 0,
        peak: 0,
        offers: null,
        done: false,
        recent: [],
      };
      U.pc.ovr = uxPcOvr(pp, at);
      U.pc.peak = U.pc.ovr;
      uxPcCard();
      saveUT();
      renderUT();
    },
    pcTrain(d = {}) {
      const U = ensureUt();
      const p = U.pc;
      const i = Number(d.i || 0);
      const pro = !!d.pro;
      if (!p || p.slots < 1 || p.energy < 20) return;
      if (pro) {
        if (U.coins < 250) return uxToast('Не хватает монет');
        U.coins -= 250;
      }
      const af = p.age <= 21 ? 1.25 : p.age <= 25 ? 1 : p.age <= 29 ? 0.75 : p.age <= 33 ? 0.45 : 0.25;
      const gap = Math.max(0.3, Math.min(1.3, (p.pot - p.ovr + 6) / 10));
      p.prog[i] += uxR(8, 14) * af * gap * (pro ? 1.5 : 1);
      p.energy = Math.max(0, p.energy - 20);
      p.slots--;
      let up = 0;
      while (p.prog[i] >= pcNeed(p.at[i]) && p.at[i] < 99) {
        p.prog[i] -= pcNeed(p.at[i]);
        p.at[i]++;
        up++;
      }
      if (up) {
        p.ovr = uxPcOvr(p.pp, p.at);
        p.peak = Math.max(p.peak, p.ovr);
        uxToast(`${(p.pp === 'GK' ? UX_GL : UX_AL)[i]} +${up}`);
      }
      uxPcCard();
      saveUT();
      renderUT();
    },
    pcRest() {
      const p = ensureUt().pc;
      if (!p || p.slots < 1) return;
      p.slots--;
      p.energy = Math.min(100, p.energy + 45);
      saveUT();
      renderUT();
    },
    pcPlay() {
      const U = ensureUt();
      const p = U.pc;
      if (!p) return;
      if (p.offers || p.md >= 14) {
        actions.pcSeasonEnd();
        return;
      }
      const t = p.club.t;
      const own = UX_TIERS[t][1] + uxR(-3, 3);
      const ot = clamp(t + uxI(-1, 1), 0, 4);
      const opp = UX_TIERS[ot][1] + uxR(-3, 3);
      const home = rng.next() < 0.5;
      const oppN = UX_CL.filter((x) => x[0] === ot && x[1] !== p.club.n);
      const on = (oppN.length ? uxPick(oppN) : uxPick(UX_CL))[1];
      let min = 0;
      if (!p.inj) {
        const rm = [[0, 0.35, 10, 30], [1, 0.8, 45, 85], [2, 1, 80, 90], [3, 1, 90, 90], [4, 1, 90, 90]][p.role];
        if (rng.next() < rm[1]) min = Math.round(uxR(rm[2], rm[3]));
        if (p.energy < 30) min = Math.round(min * 0.7);
      }
      const skill = uxPcOvr(p.pp, p.at);
      const diff = own + (skill - UX_TIERS[t][1]) * 0.15 - opp;
      const gf = uxPois(1.35 + diff / 20 + (home ? 0.15 : 0));
      const ga = uxPois(1.15 - diff / 22);
      let g = 0;
      let as = 0;
      for (let i = 0; i < gf; i++) {
        const pr = (UX_GS[p.pp] || 0) * (min / 90) * (1 + (skill - 65) / 80);
        if (rng.next() < pr) g++;
        else if (rng.next() < (UX_AS[p.pp] || 0) * (min / 90) * (1 + (skill - 65) / 90)) as++;
      }
      const win = gf > ga;
      const loss = gf < ga;
      const cs = ga === 0 && ['GK', 'CB', 'LB', 'RB', 'CDM'].includes(p.pp) && min >= 60;
      let r = 6.1 + (skill - UX_TIERS[t][1]) / 16 + (p.form - 50) / 60 + (p.energy < 40 ? -0.4 : 0) + uxR(-0.8, 0.8) + (win ? 0.35 : loss ? -0.25 : 0) + g * 0.9 + as * 0.5 + (cs ? 0.6 : 0);
      r = min <= 0 ? 0 : min < 30 ? 6 + (r - 6) * 0.4 : r;
      r = Math.round(clamp(r, 4.5, 10) * 10) / 10;
      const wage = p.wage;
      let bonus = g * 80 + (win ? 50 : 0) + (r >= 8.5 ? 150 : 0) + (cs ? 60 : 0);
      if (min === 0 && p.inj) bonus = 0;
      U.coins += wage + bonus;
      p.tot.w += wage + bonus;
      p.md++;
      if (min > 0) {
        p.ss.a++;
        p.tot.a++;
        p.ss.g += g;
        p.tot.g += g;
        p.ss.as += as;
        p.tot.as += as;
        p.ss.r.push(r);
        p.recent.push(r);
        p.recent = p.recent.slice(-4);
        p.form = clamp(p.form + (r - 6.5) * 8, 10, 95);
        if (r >= 8.5) {
          p.ss.m++;
          p.tot.m++;
        }
        p.energy = Math.max(0, p.energy - Math.round((min / 90) * 28));
      } else {
        p.energy = Math.min(100, p.energy + 20);
        p.form += (50 - p.form) * 0.1;
      }
      if (p.inj > 0) p.inj--;
      else if (min > 0 && rng.next() < (p.energy < 40 ? 0.06 : 0.015)) p.inj = uxI(1, 3);
      p.slots = 2;
      let msg = '';
      const avg3 = p.recent.length >= 3 ? p.recent.slice(-3).reduce((a: number, b: number) => a + b, 0) / 3 : 6.5;
      if (p.recent.length >= 3 && avg3 >= 7.4 && p.role < uxPcRoleFor(skill, t) + 1 && p.role < 4) {
        p.role++;
        p.recent = [];
        msg = `Тренер повысил твою роль: ${UX_ROLES[p.role]}!`;
      } else if (p.recent.length >= 4 && avg3 <= 5.8 && p.role > 0) {
        p.role--;
        p.recent = [];
        msg = `Роль понижена: ${UX_ROLES[p.role]}.`;
      }
      const rep = { on, home, gf, ga, min, g, as, r, wage, bonus, msg, inj: p.inj };
      p.log.unshift(rep);
      p.log = p.log.slice(0, 12);
      U.xp += 15 + g * 10;
      utRefreshLevel();
      uxPcCard();
      const done = p.md >= 14;
      saveUT();
      uxModal(`<h3>${home ? uxE(p.club.n) + ' vs ' + uxE(on) : uxE(on) + ' vs ' + uxE(p.club.n)}</h3><div class="uxScore">${gf} : ${ga}</div><p class="help">${min ? `Минут: ${min} · Оценка: <b>${r}</b> · Голы ${g} · Пасы ${as}` : p.inj ? 'Ты пропускаешь матч из-за травмы.' : 'Ты остался на скамейке.'}</p><p class="help sm">Зарплата +${wage}${bonus ? `, бонусы +${bonus}` : ''} 🪙 ${msg ? '<br>' + uxE(msg) : ''}${rep.inj ? '<br>🤕 Травма: ' + rep.inj + ' матч.' : ''}</p><button class="uxb pri" data-a="${done ? 'pcSeasonEnd' : 'uxClose'}">${done ? 'Итоги сезона' : 'Продолжить'}</button>`);
      renderUTkeepModal();
    },
    pcSeasonEnd() {
      const U = ensureUt();
      const p = U.pc;
      if (!p) return;
      uxClose();
      if (!p.offers) {
        const ss = p.ss;
        const avg = ss.r.length ? ss.r.reduce((a: number, b: number) => a + b, 0) / ss.r.length : 0;
        const aw: string[] = [];
        if (ss.g >= 12 && ['ST', 'LW', 'RW', 'CAM'].includes(p.pp)) aw.push('Бутса сезона');
        if (avg >= 7.6 && ss.a >= 10) aw.push('Игрок сезона');
        if (ss.a >= 12 && ss.m >= 3) aw.push('MVP матчей');
        p.awards += aw.length;
        U.coins += aw.length * 500;
        p.hist.push({ s: p.season, age: p.age, club: p.club.n, a: ss.a, g: ss.g, as: ss.as, avg: avg ? avg.toFixed(1) : '—', ovr: p.ovr, aw: aw.join(', ') });
        p.age++;
        const gr = p.age <= 23 ? uxI(2, 5) : p.age <= 28 ? uxI(0, 2) : p.age <= 32 ? -uxI(0, 2) : -uxI(1, 3);
        for (let n = 0; n < Math.abs(gr) * 2; n++) {
          let i = uxI(0, 5);
          if (gr < 0 && p.age > 29 && rng.next() < 0.6) i = rng.next() < 0.5 ? 0 : 5;
          p.at[i] = clamp(p.at[i] + Math.sign(gr), 25, 99);
        }
        p.ovr = uxPcOvr(p.pp, p.at);
        if (p.age <= 27) {
          while (p.ovr > p.pot + 2) {
            p.at[uxI(0, 5)]--;
            p.ovr = uxPcOvr(p.pp, p.at);
          }
        }
        p.peak = Math.max(p.peak, p.ovr);
        p.contract--;
        p.season++;
        p.md = 0;
        p.ss = { a: 0, g: 0, as: 0, r: [], m: 0 };
        p.energy = 100;
        p.form = 50;
        p.inj = 0;
        p.slots = 2;
        p.recent = [];
        const offers: any[] = [];
        const mk = (t: number, len: number) => {
          const club = uxPick(UX_CL.filter((x) => x[0] === t));
          const role = uxPcRoleFor(p.ovr, t);
          const wage = Math.round((UX_TIERS[t][2] * (0.7 + role * 0.25)) / 10) * 10;
          return { club: { n: club[1], t }, role, wage, len, bonus: wage * 6 };
        };
        if (p.contract > 0) offers.push({ stay: true, club: p.club, role: p.role, wage: p.wage, len: p.contract, bonus: 0 });
        else offers.push(Object.assign(mk(p.club.t, uxI(1, 3)), { renew: true, club: p.club }));
        const tm = clamp(Math.round((p.ovr - 58) / 6), 0, 4);
        [tm - 1, tm, tm + 1].forEach((t) => {
          if (t >= 0 && t <= 4 && t !== p.club.t && offers.length < 4) offers.push(mk(t, uxI(1, 4)));
        });
        p.offers = offers;
        uxPcCard();
        if (p.age >= 36) {
          p.offers = null;
          void actions.pcRetire({ auto: true });
          return;
        }
        saveUT();
      }
      const fine = p.wage * 6;
      uxModal(`<h3>Конец сезона ${p.season - 1}</h3><p class="help sm">${p.hist[p.hist.length - 1].aw ? '🏆 ' + uxE(p.hist[p.hist.length - 1].aw) + ' (+500 🪙 за награду)' : 'Наград нет'}<br>Возраст ${p.age} · ОБЩ ${p.ovr}. Выбери клуб на следующий сезон:</p>${p.offers.map((o: any, i: number) => {
        const leave = !o.stay && !o.renew && p.contract > 0;
        const cost = leave ? fine : 0;
        return `<div class="uxOffer"><div><b>${uxE(o.club.n)}</b><small>${UX_TIERS[o.club.t][0]} · ${UX_ROLES[o.role]} · 🪙${o.wage}/матч · ${o.len} сез.${o.bonus ? ' · бонус 🪙' + o.bonus : ''}${cost ? ' · штраф 🪙' + cost : ''}${o.stay ? ' · остаться' : ''}</small></div><button class="uxb sm ${U.coins < cost ? 'dis' : 'pri'}" data-a="pcOffer" data-i="${i}">Выбрать</button></div>`;
      }).join('')}`);
    },
    pcOffer(d = {}) {
      const U = ensureUt();
      const p = U.pc;
      const o = p && p.offers && p.offers[Number(d.i || 0)];
      if (!o) return;
      const leave = !o.stay && !o.renew && p.contract > 0;
      const fine = leave ? p.wage * 6 : 0;
      if (U.coins < fine) return uxToast('Не хватает монет на штраф');
      U.coins += o.bonus - fine;
      p.club = o.club;
      p.role = o.role;
      p.wage = o.wage;
      p.contract = o.len;
      p.offers = null;
      uxPcCard();
      saveUT();
      uxClose();
      renderUT();
      uxToast('Контракт подписан');
    },
    async pcRetire(d = {}) {
      const U = ensureUt();
      const p = U.pc;
      if (!p) return;
      if (!d.auto) {
        const core = getCore();
        const ok = core ? await confirmDialog(core, 'Завершить карьеру? Игрок станет легендой, а карточка-легенда попадёт в твой клуб.') : false;
        if (!ok) return;
      }
      const pts = p.tot.g * 3 + p.tot.as * 2 + Math.round(p.tot.a * 0.2) + p.awards * 50 + p.peak;
      const reward = Math.min(20000, pts * 10);
      U.coins += reward;
      U.legends.push({ name: p.name, peak: p.peak, g: p.tot.g, a: p.tot.a, pts });
      U.collection = U.collection.filter((c: UtCard) => !c.career);
      U.bench = U.bench.filter((id: string) => utById(id));
      U.lineup = U.lineup.map((id: string) => (utById(id) ? id : null));
      const lp = Math.max(p.peak, 82);
      const c = uxCard({
        id: -2,
        name: p.name,
        pp: p.pp,
        rating: lp,
        nation: p.nation,
        club: 'Легенды',
        at: p.at.map((a: number) => clamp(a + Math.max(0, lp - p.ovr), 25, 99)),
        coat: p.coat,
        face: '🐮',
        num: p.num,
      });
      c.rarity = 'special';
      c.legend = true;
      U.collection.push(c);
      U.bench.push(c.uid);
      U.pc = null;
      if (U.lineup.some((x: string | null) => !x)) uxFill([]);
      saveUT();
      uxClose();
      uxModal(`<h3>Карьера завершена</h3><p class="help">${uxE(p.name)} · пик ${p.peak}<br>Голов: ${p.tot.g}, передач: ${p.tot.as}, матчей: ${p.tot.a}, наград: ${p.awards}<br>Награда: <b>🪙 ${uxN(reward)}</b> и карточка-Легенда в клубе.</p><button class="uxb pri" data-a="uxClose">Отлично</button>`);
      renderUTkeepModal();
    },
    pcLog() {
      const p = ensureUt().pc;
      if (!p) return;
      uxModal(`<h3>Последние матчи</h3>${p.log.map((l: any) => `<div class="uxLg">${l.gf}:${l.ga} vs ${uxE(l.on)} · ${l.min ? l.min + "' · оценка " + l.r + (l.g ? ' · ⚽' + l.g : '') + (l.as ? ' · 🅰' + l.as : '') : 'не играл'}</div>`).join('') || '<p class="help">Матчей ещё не было.</p>'}<button class="uxb" data-a="uxClose">Закрыть</button>`);
    },
    pcHist() {
      const p = ensureUt().pc;
      if (!p) return;
      uxModal(`<h3>История</h3>${p.hist.map((h: any) => `<div class="uxLg">Сезон ${h.s} · ${uxE(h.club)} · ${h.a} м · ${h.g} г · ${h.as} п · ${h.avg} · ОБЩ ${h.ovr}${h.aw ? ' · 🏆 ' + uxE(h.aw) : ''}</div>`).join('') || '<p class="help">История появится после первого сезона.</p>'}<button class="uxb" data-a="uxClose">Закрыть</button>`);
    },
  };

  function onDocumentInput(e: Event) {
    const t = e.target as HTMLElement | null;
    const f = t?.dataset?.f;
    if (!f) return;
    const [k, n] = f.split('.');
    if (k === 't') {
      (uxTmF as any)[n] = (t as HTMLInputElement).value;
      uxTmF.page = 1;
      const l = $('uxTmList');
      if (l) l.innerHTML = uxTmListHtml();
    } else {
      (uxClubF as any)[n] = (t as HTMLInputElement).value;
      const el = $('uxClubList');
      if (el) el.innerHTML = uxClubList(uxClubFiltered());
    }
  }

  function onDocumentChange(e: Event) {
    const t = e.target as HTMLElement | null;
    if (t?.dataset?.f) {
      t.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  function tickBackground() {
    document.querySelectorAll('[data-uxend]').forEach((el) => {
      el.textContent = uxLeft(Number((el as HTMLElement).dataset.uxend || 0));
    });
    if (utTab === 'trade' && !uxModalOn && uxMarketTick(false)) {
      const sc = $('uxBody');
      if (sc && !(document.activeElement && document.activeElement.tagName === 'INPUT')) {
        renderUT();
      }
    }
  }

  return {
    ensureUt,
    getState: ensureUt,
    byId: utById,
    saveUT,
    render: renderUT,
    actions,
    applyLineupToMatch,
    onMatchFinished,
    addRewardCoins,
    getFormationRoles,
    utChemistry: uxChemPct,
    utAutoLineup: () => uxFill(ensureUt().lineup),
    onDocumentInput,
    onDocumentChange,
    tickBackground,
  };
}

async function confirmDialog(core: CoreBridgeApi, msg: string): Promise<boolean> {
  const fn = (window as unknown as { cbConfirm?: (m: string) => Promise<boolean> }).cbConfirm;
  if (typeof fn === 'function') return fn(msg);
  core.alertDialog(msg);
  return true;
}

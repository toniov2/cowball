import type { CoreTeamRef, TraitId } from './bridge';

export interface CowTraitDef {
  id: TraitId; icon: string; name: string; shortDesc: string;
  tackleResist: number; longShotMul: number; longShotSpreadMul: number; throughSpeedMul: number;
  volleyPowerMul: number; cleanFirstTouch: boolean; staminaDrainMul: number; stealRadiusMul: number;
}

const mk = (id: TraitId, icon: string, name: string, shortDesc: string, extra: Partial<CowTraitDef>): CowTraitDef => ({
  id, icon, name, shortDesc, tackleResist: 1, longShotMul: 1, longShotSpreadMul: 1, throughSpeedMul: 1,
  volleyPowerMul: 1, cleanFirstTouch: false, staminaDrainMul: 1, stealRadiusMul: 1, ...extra,
});

export const COW_TRAITS: Record<TraitId, CowTraitDef> = {
  bulldozer: mk('bulldozer', '🐂', 'Таран', 'Устойчив к подкатам и силовым стыкам', { tackleResist: 0.45 }),
  longshot: mk('longshot', '🎯', 'Дальнобойщик', 'Мощные и точные дальние удары', { longShotMul: 1.16, longShotSpreadMul: 0.55 }),
  playmaker: mk('playmaker', '🧠', 'Плеймейкер', 'Быстрые и точные пасы вразрез', { throughSpeedMul: 1.18 }),
  acrobat: mk('acrobat', '🤸', 'Акробат', 'Смертельные удары с лёта по верховому мячу', { volleyPowerMul: 1.32 }),
  firsttouch: mk('firsttouch', '🧲', 'Липучка', 'Идеальный приём мяча даже на полном спринте', { cleanFirstTouch: true }),
  engine: mk('engine', '⚡', 'Неутомимый', 'На 35% меньше расход сил на рывке', { staminaDrainMul: 0.65 }),
  sweeper: mk('sweeper', '🛡️', 'Чистильщик', 'Увеличенный радиус перехвата и подката', { tackleResist: 0.85, stealRadiusMul: 1.24 }),
};

const TRAIT_LIST: TraitId[] = ['bulldozer', 'longshot', 'playmaker', 'acrobat', 'firsttouch', 'engine', 'sweeper'];
const FEAT_DEFAULT_TRAIT: Record<string, TraitId> = { horns: 'bulldozer', ring: 'playmaker', shades: 'firsttouch', bell: 'engine', helmet: 'sweeper' };

export function traitForTeam(team: Partial<CoreTeamRef> | null | undefined): TraitId {
  if (team?.trait && COW_TRAITS[team.trait]) return team.trait;
  if (team?.feat && FEAT_DEFAULT_TRAIT[team.feat]) return FEAT_DEFAULT_TRAIT[team.feat];
  const spd = Number(team?.spd) || 3, pow = Number(team?.pow) || 3, def = Number(team?.def) || 3;
  if (pow >= spd && pow >= def) return 'longshot';
  if (def >= spd && def >= pow) return 'sweeper';
  return spd >= 4 ? 'engine' : 'playmaker';
}

export function traitForCow(cow: { role?: string; utCard?: { trait?: TraitId; pos?: string; pac?: number; sho?: number; pas?: number } | null; tdef?: Partial<CoreTeamRef>; num?: number } | null | undefined): CowTraitDef {
  if (!cow) return COW_TRAITS.playmaker;
  if (cow.utCard?.trait && COW_TRAITS[cow.utCard.trait]) return COW_TRAITS[cow.utCard.trait];
  if (cow.utCard) {
    const pos = String(cow.utCard.pos || '');
    if (pos === 'НАП' || (cow.utCard.sho ?? 0) >= 82) return COW_TRAITS.acrobat;
    if (pos === 'ЗЩ') return COW_TRAITS.sweeper;
    if ((cow.utCard.pas ?? 0) >= 80) return COW_TRAITS.playmaker;
    if ((cow.utCard.pac ?? 0) >= 82) return COW_TRAITS.engine;
  }
  if (cow.role === 'fw') return (Number(cow.num) || 9) % 2 === 0 ? COW_TRAITS.acrobat : COW_TRAITS.longshot;
  if (cow.role === 'df') return (Number(cow.num) || 4) % 2 === 0 ? COW_TRAITS.sweeper : COW_TRAITS.bulldozer;
  if (cow.role === 'mf') return (Number(cow.num) || 8) % 2 === 0 ? COW_TRAITS.playmaker : COW_TRAITS.firsttouch;
  return COW_TRAITS[traitForTeam(cow.tdef)];
}

export function assignCardTrait(card: { pos?: string; pac?: number; sho?: number; pas?: number; rating?: number; name?: string }): TraitId {
  const pos = String(card.pos || '');
  if (pos === 'ВРТ') return 'sweeper';
  if (pos === 'ЗЩ') return (card.pac ?? 70) > 76 ? 'engine' : 'bulldozer';
  if (pos === 'НАП') return (card.sho ?? 70) >= 80 ? 'acrobat' : 'longshot';
  if ((card.pas ?? 70) >= 78) return 'playmaker';
  let h = 0;
  for (const ch of String(card.name || 'cow')) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return TRAIT_LIST[Math.abs(h) % TRAIT_LIST.length];
}

export function traitBadgeHtml(trait: CowTraitDef | TraitId): string {
  const def = typeof trait === 'string' ? COW_TRAITS[trait] || COW_TRAITS.playmaker : trait;
  return `<span class="cbTraitBadge" title="${def.shortDesc}">${def.icon} ${def.name}</span>`;
}

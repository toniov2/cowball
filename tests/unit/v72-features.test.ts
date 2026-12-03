import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { Rng } from '../../src/core/rng';
import { FixedStepLoop } from '../../src/core/loop';
import { COW_TRAITS, traitForTeam, traitForCow, assignCardTrait } from '../../src/modules/traits';
import {
  SBC_CHALLENGES,
  EVO_PLANS,
  evaluateSbcEligibility,
  evaluateEvoEligibility,
  applyCardEvolution,
  type UtCard,
} from '../../src/modules/ut';
import {
  CHALLENGES,
  evaluateChallengeStars,
  generateClubCrestSvg,
  buildDeterministicDaily,
} from '../../src/modules/modes';

function makeCard(overrides: Partial<UtCard> = {}): UtCard {
  return {
    uid: 'c_' + Math.random().toString(36).slice(2, 8),
    tid: 1,
    name: 'Тест Корова',
    pp: 'ST',
    pos: 'НАП',
    rating: 72,
    nation: 'Испания',
    club: 'Ясные Холмы',
    rarity: 'silver',
    coat: 120,
    face: '🐮',
    num: 9,
    gk: 40,
    pac: 75,
    sho: 76,
    pas: 68,
    dri: 74,
    def: 45,
    phy: 70,
    trait: 'longshot',
    ...overrides,
  };
}

describe('v72 core determinism, modules, and new features', () => {
  it('Rng generates repeatable sequences, supports fork, shuffle, pick, and int bounds', () => {
    const a = new Rng(123456);
    const b = new Rng(123456);
    for (let i = 0; i < 20; i++) {
      expect(a.next()).toBe(b.next());
    }
    const fa = a.fork('weather');
    const fb = b.fork('weather');
    expect(fa.next()).toBe(fb.next());

    const arr = ['real', 'barca', 'bav', 'mc', 'ars'];
    const sa = new Rng(42).shuffle(arr);
    const sb = new Rng(42).shuffle(arr);
    expect(sa).toEqual(sb);
    expect(sa.sort()).toEqual(arr.slice().sort());

    const rInt = new Rng(999);
    for (let i = 0; i < 50; i++) {
      const n = rInt.int(5);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(5);
    }
    expect(arr).toContain(rInt.pick(arr));
  });

  it('FixedStepLoop advances fixed steps, clamps huge frames, and resets cleanly', () => {
    const loop = new FixedStepLoop({ step: 1 / 60, maxFrame: 0.25, maxSteps: 8 });
    let steps = 0;
    loop.advance(1 / 60, () => { steps++; });
    expect(steps).toBe(1);
    expect(loop.ticks).toBe(1);

    steps = 0;
    loop.advance(5, () => { steps++; });
    expect(steps).toBe(8); // capped at maxSteps
    expect(loop.ticks).toBe(9);

    loop.reset();
    expect(loop.ticks).toBe(0);
  });

  it('Traits system covers all 7 cow traits cleanly', () => {
    expect(Object.keys(COW_TRAITS)).toHaveLength(7);
    expect(traitForTeam({ feat: 'horns', spd: 3, pow: 3, def: 3 })).toBe('bulldozer');
    expect(traitForTeam({ spd: 2, pow: 5, def: 2 })).toBe('longshot');
    expect(traitForCow({ role: 'fw', num: 10 }).id).toBe('acrobat');
    expect(assignCardTrait({ pos: 'ВРТ' })).toBe('sweeper');
    expect(assignCardTrait({ pos: 'НАП', sho: 85 })).toBe('acrobat');
  });

  it('UT SBC and Evolutions validate requirements and upgrade cards accurately', () => {
    const bronze = SBC_CHALLENGES.find((s) => s.id === 'starter_bronze')!;
    const cards3 = [
      makeCard({ uid: 'b1', rarity: 'bronze', rating: 60 }),
      makeCard({ uid: 'b2', rarity: 'bronze', rating: 61 }),
      makeCard({ uid: 'b3', rarity: 'bronze', rating: 62 }),
    ];
    // Fails when club drops below 11 players
    expect(evaluateSbcEligibility(bronze, cards3, 12).ok).toBe(false);
    // Passes with 14+ cards in club
    expect(evaluateSbcEligibility(bronze, cards3, 15).ok).toBe(true);

    const harmony = SBC_CHALLENGES.find((s) => s.id === 'club_harmony')!;
    const sameClub = [
      makeCard({ uid: 'h1', club: 'Клевер', nation: 'Испания', rating: 68 }),
      makeCard({ uid: 'h2', club: 'Клевер', nation: 'Франция', rating: 67 }),
      makeCard({ uid: 'h3', club: 'Клевер', nation: 'Германия', rating: 66 }),
    ];
    expect(evaluateSbcEligibility(harmony, sameClub, 20).ok).toBe(true);

    const evoPlan = EVO_PLANS.find((p) => p.id === 'finisher_evo')!;
    const stCard = makeCard({ pp: 'ST', rating: 74, sho: 76, dri: 74, phy: 70 });
    expect(evaluateEvoEligibility(evoPlan, stCard, 500).ok).toBe(false);
    expect(evaluateEvoEligibility(evoPlan, stCard, 2000).ok).toBe(true);

    const upgraded = applyCardEvolution(stCard, evoPlan);
    expect(upgraded.rating).toBe(77);
    expect(upgraded.sho).toBe(81);
    expect(upgraded.trait).toBe('acrobat');
    expect(upgraded.evolved).toBe(true);
    expect(evaluateEvoEligibility(evoPlan, upgraded, 5000).ok).toBe(false);
  });

  it('Challenges, Club Crest SVG, and Daily Match generator work deterministically', () => {
    const comeback = CHALLENGES.find((c) => c.id === 'comeback_02')!;
    const basePayload = {
      cfg: { challengeId: comeback.id },
      score: [4, 2] as [number, number],
      stats: {
        shots: [8, 4] as [number, number],
        on: [5, 2] as [number, number],
        saves: [2, 1] as [number, number],
        pass: [20, 15] as [number, number],
        cross: [2, 1] as [number, number],
        poss: [55, 45] as [number, number],
        pick: [6, 4] as [number, number],
      },
    };
    expect(evaluateChallengeStars(comeback, basePayload)).toBe(3);

    const svg = generateClubCrestSvg({ c1: '#22c55e', c2: '#111827', shield: 2, emblem: 1, code: 'mkv' });
    expect(svg).toContain('<svg');
    expect(svg).toContain('MKV');

    const d1a = buildDeterministicDaily('2026-12-02');
    const d1b = buildDeterministicDaily('2026-12-02');
    const d2 = buildDeterministicDaily('2026-12-03');
    expect(d1a).toEqual(d1b);
    expect(d1a.tAId).not.toBe(d1a.tBId);
    expect(`${d1a.tAId}:${d1a.tBId}:${d1a.weather}`).not.toBe(`${d2.tAId}:${d2.tBId}:${d2.weather}`);
  });

  it('cowball-core.js and index.html pass determinism, bugfix, FC 27 audio, and hub checks', () => {
    const root = process.cwd();
    const core = fs.readFileSync(path.join(root, 'js', 'cowball-core.js'), 'utf8');
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const matches = core.match(/Math\.random\s*\(/g) || [];
    expect(matches).toHaveLength(0);
    expect(core).toContain('CowballModules');
    expect(core).toContain('createFixedLoop');
    expect(core).toContain("COMPS.custom");
    expect(core).toContain('gkRush');
    expect(core).toContain('bGkRush');
    expect(core).toContain('fc27_kickoff');
    expect(core).toContain('unregisterCustomClubFromTeams');
    expect(core).toContain('updateMusicBarV72');
    expect(core).not.toContain('careerStartStamV71:1;c.dismissed=false;');
    expect(core).toContain('getStadiumEnvPackV73');
    expect(core).toContain('uEnvEquirect');
    expect(core).toContain('uActorPos[16]');
    expect(core).toContain('1.0 / 1024.0');
    expect(core).toContain('isWorldFrozenV73');
    expect(core).toContain('bloomDownRT1');
    expect(core).toContain('bloomDownRT2');
    expect(core).toContain('applyPitchShadowBoundsV61');
    expect(core).toContain('simElapsedSec');
    expect(html).toContain('id="fc27Hero"');
    expect(html).toContain('id="fc27Tabs"');
    expect(html).toContain('id="fc27MusicBar"');

    const gfx = fs.readFileSync(path.join(root, 'js', 'cowball-v68-gfx.js'), 'utf8');
    expect(gfx).toContain('W = 1024, H = 512');
    expect(gfx).toContain('MAX_ACTORS = 16');
    expect(gfx).toContain('uActorPos[16]');
  });
});

export interface CollisionSample {
  /** Normal relative velocity along the collision axis (negative means approaching). */
  vn: number;
  /** Total relative speed magnitude between the two actors. */
  relSpeed: number;
}

export interface CollisionGateEntry {
  key: string;
  atMs: number;
}

/**
 * Computes normalized body-to-body impact strength in [0, 1].
 * Returns 0 when players are merely brushing or separating so gentle jostling stays silent.
 */
export function computeBodyCollisionStrength(vn: number, relSpeed: number): number {
  if (!Number.isFinite(vn) || !Number.isFinite(relSpeed)) return 0;
  const approach = -vn;
  if (approach > 1.15) {
    return Math.max(0.16, Math.min(0.92, (approach - 1.15) / 3.4));
  }
  if (relSpeed > 2.55 && approach > 0.35) {
    return Math.max(0.12, Math.min(0.32, (relSpeed - 2.3) / 6.0));
  }
  return 0;
}

/**
 * Rate-limits collision audio per pair and globally so scrum overlaps never machine-gun audio clips.
 */
export class CollisionAudioGate {
  private readonly pairLastAt = new Map<string, number>();
  private recentHits: number[] = [];
  private lastGlobalAt = -Infinity;

  constructor(
    private readonly pairCooldownMs = 260,
    private readonly globalCooldownMs = 95,
    private readonly windowMs = 240,
    private readonly maxPerWindow = 2,
  ) {}

  canTrigger(pairKey: string, nowMs: number, strength: number): boolean {
    if (!(strength > 0) || !Number.isFinite(nowMs)) return false;
    if (nowMs - this.lastGlobalAt < this.globalCooldownMs) return false;
    const prevPair = this.pairLastAt.get(pairKey);
    if (prevPair !== undefined && nowMs - prevPair < this.pairCooldownMs) return false;

    const cutoff = nowMs - this.windowMs;
    this.recentHits = this.recentHits.filter((t) => t > cutoff);
    if (this.recentHits.length >= this.maxPerWindow) return false;

    this.lastGlobalAt = nowMs;
    this.pairLastAt.set(pairKey, nowMs);
    this.recentHits.push(nowMs);
    if (this.pairLastAt.size > 160) {
      for (const [k, t] of this.pairLastAt) {
        if (nowMs - t > this.pairCooldownMs * 4) this.pairLastAt.delete(k);
      }
    }
    return true;
  }

  reset(): void {
    this.pairLastAt.clear();
    this.recentHits = [];
    this.lastGlobalAt = -Infinity;
  }
}

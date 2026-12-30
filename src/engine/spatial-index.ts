import Flatbush from 'flatbush';
import type { GridEntity } from './ballistics';

export interface SectorBoundsItem {
  id: number; minX: number; minZ: number; maxX: number; maxZ: number; minY: number; maxY: number; nx?: number; nz?: number;
}
export interface SectorVisibilityResult { visible: boolean; lod: number; distSq: number; }
export interface FrustumLike { intersectsBox?: (box: unknown) => boolean; }
export interface SectorBatchResult { vis: Uint8Array; lod: Uint8Array; culledCount: number; visibleCount: number; }

export class FlatbushSectorIndex {
  readonly items: readonly SectorBoundsItem[];
  readonly count: number;
  private readonly tree: Flatbush | null;
  private readonly resultBuf: number[] = [];

  constructor(items: readonly SectorBoundsItem[]) {
    this.items = items;
    this.count = items.length;
    if (items.length > 0) {
      const tree = new Flatbush(items.length);
      for (let i = 0; i < items.length; i++) { const s = items[i]!; tree.add(s.minX, s.minZ, s.maxX, s.maxZ); }
      tree.finish();
      this.tree = tree;
    } else this.tree = null;
  }

  searchBox(minX: number, minZ: number, maxX: number, maxZ: number, out: number[] = this.resultBuf): number[] {
    out.length = 0;
    if (!this.tree) return out;
    const hits = this.tree.search(minX, minZ, maxX, maxZ);
    for (let i = 0; i < hits.length; i++) out.push(hits[i]!);
    return out;
  }
}

export function evaluateSectorVisibility(
  camX: number, camZ: number, dirX: number, dirZ: number, cosHalfFov: number,
  sector: SectorBoundsItem, maxDist: number, frustum?: FrustumLike | null, box?: unknown,
): SectorVisibilityResult {
  const nearDx = Math.max(sector.minX, Math.min(camX, sector.maxX)) - camX;
  const nearDz = Math.max(sector.minZ, Math.min(camZ, sector.maxZ)) - camZ;
  const nearDistSq = nearDx * nearDx + nearDz * nearDz;
  const maxD = maxDist > 0 ? maxDist : 145;
  if (nearDistSq > maxD * maxD) return { visible: false, lod: 3, distSq: nearDistSq };

  if (frustum && typeof frustum.intersectsBox === 'function' && box) {
    if (!frustum.intersectsBox(box)) return { visible: false, lod: 3, distSq: nearDistSq };
  } else {
    const cx = (sector.minX + sector.maxX) * 0.5;
    const cz = (sector.minZ + sector.maxZ) * 0.5;
    const halfX = (sector.maxX - sector.minX) * 0.5;
    const halfZ = (sector.maxZ - sector.minZ) * 0.5;
    const radiusSq = halfX * halfX + halfZ * halfZ;
    const dx = cx - camX, dz = cz - camZ, distSq = dx * dx + dz * dz;
    if (distSq > radiusSq + 1e-4) {
      const dist = Math.sqrt(distSq);
      const radius = Math.sqrt(radiusSq);
      const minCos = cosHalfFov - Math.min(0.95, radius / Math.max(1, dist)) * (1 - cosHalfFov * 0.5);
      if ((dx * dirX + dz * dirZ) / dist < minCos) return { visible: false, lod: 3, distSq };
    }
  }
  const ratio = Math.sqrt(nearDistSq) / Math.max(1, maxD);
  return { visible: true, lod: ratio > 0.78 ? 2 : ratio > 0.45 ? 1 : 0, distSq: nearDistSq };
}

const _batchCandidateBuf: number[] = [];

export function evaluateSectorsBatch(
  index: FlatbushSectorIndex, camX: number, camZ: number, dirX: number, dirZ: number,
  cosHalfFov: number, maxDist: number, sectorBoxes: readonly unknown[] | null,
  frustum: FrustumLike | null, outVis: Uint8Array, outLod: Uint8Array,
): SectorBatchResult {
  const n = index.count, maxD = maxDist > 0 ? maxDist : 145;
  outVis.fill(0, 0, n); outLod.fill(3, 0, n);
  const candidates = index.searchBox(camX - maxD, camZ - maxD, camX + maxD, camZ + maxD, _batchCandidateBuf);
  let visibleCount = 0;
  for (let i = 0; i < candidates.length; i++) {
    const idx = candidates[i]!, sector = index.items[idx];
    if (idx < 0 || idx >= n || !sector) continue;
    const res = evaluateSectorVisibility(camX, camZ, dirX, dirZ, cosHalfFov, sector, maxD, frustum, sectorBoxes?.[idx]);
    if (res.visible) { outVis[idx] = 1; outLod[idx] = res.lod; visibleCount++; }
  }
  return { vis: outVis, lod: outLod, visibleCount, culledCount: Math.max(0, n - visibleCount) };
}

export class SpatialHashGrid2D {
  private readonly left: number; private readonly top: number; private readonly invCell: number;
  private readonly cols: number; private readonly rows: number; private readonly cellHead: Int32Array;
  private nextNode: Int32Array; private entX: Float32Array; private entY: Float32Array; private entDismissed: Uint8Array;
  private entityCount = 0; private readonly queryScratch: number[] = [];

  constructor(left: number, top: number, right: number, bottom: number, cellSize = 52, maxEntities = 64) {
    this.left = left; this.top = top; this.invCell = 1 / Math.max(8, cellSize);
    this.cols = Math.max(1, Math.ceil((right - left) * this.invCell));
    this.rows = Math.max(1, Math.ceil((bottom - top) * this.invCell));
    this.cellHead = new Int32Array(this.cols * this.rows);
    const cap = Math.max(16, maxEntities);
    this.nextNode = new Int32Array(cap); this.entX = new Float32Array(cap);
    this.entY = new Float32Array(cap); this.entDismissed = new Uint8Array(cap);
  }

  rebuild(entities: readonly Pick<GridEntity, 'x' | 'y' | 'dismissed'>[]): void {
    const n = entities.length;
    this.entityCount = n;
    if (n > this.nextNode.length) {
      const cap = Math.max(n + 16, this.nextNode.length * 2);
      this.nextNode = new Int32Array(cap); this.entX = new Float32Array(cap);
      this.entY = new Float32Array(cap); this.entDismissed = new Uint8Array(cap);
    }
    this.cellHead.fill(-1);
    const maxC = this.cols - 1, maxR = this.rows - 1;
    for (let i = 0; i < n; i++) {
      const e = entities[i];
      if (!e || e.dismissed) { this.entDismissed[i] = 1; this.nextNode[i] = -1; continue; }
      this.entDismissed[i] = 0; this.entX[i] = e.x; this.entY[i] = e.y;
      const cx = Math.max(0, Math.min(maxC, ((e.x - this.left) * this.invCell) | 0));
      const cy = Math.max(0, Math.min(maxR, ((e.y - this.top) * this.invCell) | 0));
      const cellIdx = cy * this.cols + cx;
      this.nextNode[i] = this.cellHead[cellIdx]!; this.cellHead[cellIdx] = i;
    }
  }

  queryRadius(x: number, y: number, radius: number, out: number[] = this.queryScratch): number[] {
    out.length = 0;
    if (!this.entityCount) return out;
    const r = Math.max(0, radius), rSq = r * r;
    const minC = Math.max(0, Math.floor((x - r - this.left) * this.invCell));
    const maxC = Math.min(this.cols - 1, Math.floor((x + r - this.left) * this.invCell));
    const minR = Math.max(0, Math.floor((y - r - this.top) * this.invCell));
    const maxR = Math.min(this.rows - 1, Math.floor((y + r - this.top) * this.invCell));
    for (let cy = minR; cy <= maxR; cy++) {
      const rowOffset = cy * this.cols;
      for (let cx = minC; cx <= maxC; cx++) {
        for (let idx = this.cellHead[rowOffset + cx]!; idx !== -1; idx = this.nextNode[idx]!) {
          if (!this.entDismissed[idx]) {
            const dx = this.entX[idx]! - x, dy = this.entY[idx]! - y;
            if (dx * dx + dy * dy <= rSq) out.push(idx);
          }
        }
      }
    }
    return out;
  }
}

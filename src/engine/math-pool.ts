export interface SegmentDistResult { distSq: number; t: number; closestX: number; closestY: number; }
export interface ScratchMathPool {
  norm2(dx: number, dy: number, out?: Float64Array): Float64Array;
  pointSegmentDistSq2(px: number, py: number, ax: number, ay: number, bx: number, by: number, out?: SegmentDistResult): SegmentDistResult;
}

export function createScratchMathPool(): ScratchMathPool {
  const normBuf = new Float64Array(2);
  const segRes: SegmentDistResult = { distSq: 0, t: 0, closestX: 0, closestY: 0 };
  return {
    norm2(dx, dy, out = normBuf) {
      const lenSq = dx * dx + dy * dy;
      if (lenSq <= 1e-12) { out[0] = out[1] = 0; return out; }
      const inv = 1 / Math.sqrt(lenSq);
      out[0] = dx * inv; out[1] = dy * inv;
      return out;
    },
    pointSegmentDistSq2(px, py, ax, ay, bx, by, out = segRes) {
      const abx = bx - ax, aby = by - ay, lenSq = abx * abx + aby * aby;
      const t = lenSq > 1e-12 ? Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq)) : 0;
      const cx = ax + abx * t, cy = ay + aby * t, dx = px - cx, dy = py - cy;
      out.distSq = dx * dx + dy * dy; out.t = t; out.closestX = cx; out.closestY = cy;
      return out;
    },
  };
}

export class RingBufferPool<T> {
  private readonly items: T[];
  private cursor = 0;
  readonly capacity: number;
  constructor(cap: number, factory: (index: number) => T) {
    this.capacity = Math.max(1, cap | 0);
    this.items = Array.from({ length: this.capacity }, (_, i) => factory(i));
  }
  acquire(): T { const item = this.items[this.cursor] as T; this.cursor = (this.cursor + 1) % this.capacity; return item; }
  reset(): void { this.cursor = 0; }
}

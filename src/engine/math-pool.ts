/**
 * Zero-allocation scratch math helpers and fixed-capacity ring buffer pool.
 */
export interface SegmentDistResult {
  distSq: number;
  t: number;
  closestX: number;
  closestY: number;
}

export interface ScratchMathPool {
  norm2(dx: number, dy: number, out?: Float64Array): Float64Array;
  pointSegmentDistSq2(
    px: number,
    py: number,
    ax: number,
    ay: number,
    bx: number,
    by: number,
    out?: SegmentDistResult,
  ): SegmentDistResult;
}

export function createScratchMathPool(): ScratchMathPool {
  const normBuf = new Float64Array(2);
  const segRes: SegmentDistResult = { distSq: 0, t: 0, closestX: 0, closestY: 0 };

  function norm2(dx: number, dy: number, out: Float64Array = normBuf): Float64Array {
    const lenSq = dx * dx + dy * dy;
    if (lenSq <= 1e-12) {
      out[0] = 0;
      out[1] = 0;
      return out;
    }
    const inv = 1 / Math.sqrt(lenSq);
    out[0] = dx * inv;
    out[1] = dy * inv;
    return out;
  }

  function pointSegmentDistSq2(
    px: number,
    py: number,
    ax: number,
    ay: number,
    bx: number,
    by: number,
    out: SegmentDistResult = segRes,
  ): SegmentDistResult {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    let t = 0;
    if (lenSq > 1e-12) {
      t = ((px - ax) * abx + (py - ay) * aby) / lenSq;
      if (t < 0) t = 0;
      else if (t > 1) t = 1;
    }
    const cx = ax + abx * t;
    const cy = ay + aby * t;
    const dx = px - cx;
    const dy = py - cy;
    out.distSq = dx * dx + dy * dy;
    out.t = t;
    out.closestX = cx;
    out.closestY = cy;
    return out;
  }

  return { norm2, pointSegmentDistSq2 };
}

export class RingBufferPool<T> {
  private readonly items: T[];
  private cursor = 0;
  readonly capacity: number;

  constructor(cap: number, factory: (index: number) => T) {
    this.capacity = Math.max(1, cap | 0);
    this.items = new Array<T>(this.capacity);
    for (let i = 0; i < this.capacity; i++) {
      this.items[i] = factory(i);
    }
  }

  acquire(): T {
    const item = this.items[this.cursor] as T;
    this.cursor = (this.cursor + 1) % this.capacity;
    return item;
  }

  reset(): void {
    this.cursor = 0;
  }
}

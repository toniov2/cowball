export interface DecodedReplay {
  n: number;
  frames: Float32Array[];
}

export function encodeReplayCode(frames: ArrayLike<number>[] | null | undefined): string {
  if (!Array.isArray(frames) || frames.length < 4 || !frames[0]) return '';
  const nCows = Math.max(0, Math.floor((frames[0].length - 5) / 5));
  const step = frames.length > 60 ? 2 : 1;
  const packed: number[][] = [];
  for (let fi = 0; fi < frames.length; fi += step) {
    const f = frames[fi];
    if (!f || f.length < nCows * 5 + 5) continue;
    const row = new Array<number>(nCows * 3 + 3);
    let o = 0;
    for (let ci = 0; ci < nCows; ci++) {
      const base = ci * 5;
      row[o++] = Math.round(f[base] * 10);
      row[o++] = Math.round(f[base + 1] * 10);
      row[o++] = Math.round(f[base + 4] * 100);
    }
    const bk = nCows * 5;
    row[o++] = Math.round(f[bk] * 10);
    row[o++] = Math.round(f[bk + 1] * 10);
    row[o++] = Math.round((f[bk + 4] || 0) * 100);
    packed.push(row);
  }
  if (packed.length < 2) return '';
  try {
    const json = JSON.stringify({ v: 1, n: nCows, f: packed });
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return 'CBREP1:' + btoa(bin);
  } catch {
    return '';
  }
}

export function decodeReplayCode(code: unknown): DecodedReplay | null {
  if (typeof code !== 'string') return null;
  const trimmed = code.trim();
  if (!trimmed.startsWith('CBREP1:')) return null;
  try {
    const bin = atob(trimmed.slice(7));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const data = JSON.parse(new TextDecoder().decode(bytes)) as { v?: number; n?: number; f?: unknown[] };
    if (!data || data.v !== 1 || !Array.isArray(data.f) || data.f.length < 2) return null;
    const nCows = Math.max(2, Math.min(22, Number(data.n) || 10));
    const frames: Float32Array[] = [];
    for (let fi = 0; fi < data.f.length; fi++) {
      const row = data.f[fi] as number[];
      if (!Array.isArray(row) || row.length < nCows * 3 + 3) continue;
      const prev = (fi > 0 ? data.f[fi - 1] : row) as number[];
      const arr = new Float32Array(nCows * 5 + 5);
      let k = 0;
      let o = 0;
      for (let ci = 0; ci < nCows; ci++) {
        const x = row[o] / 10;
        const y = row[o + 1] / 10;
        const ang = row[o + 2] / 100;
        const px = prev[o] / 10;
        const py = prev[o + 1] / 10;
        arr[k++] = x;
        arr[k++] = y;
        arr[k++] = x - px;
        arr[k++] = y - py;
        arr[k++] = ang;
        o += 3;
      }
      const bx = row[o] / 10;
      const by = row[o + 1] / 10;
      const bh = row[o + 2] / 100;
      arr[k++] = bx;
      arr[k++] = by;
      arr[k++] = bx - prev[o] / 10;
      arr[k++] = by - prev[o + 1] / 10;
      arr[k++] = bh;
      frames.push(arr);
    }
    return frames.length >= 2 ? { n: nCows, frames } : null;
  } catch {
    return null;
  }
}

export function createReplayModule() {
  return {
    encodeReplayCode,
    decodeReplayCode,
  };
}

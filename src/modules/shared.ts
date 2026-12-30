export const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
export const esc = (s: unknown): string =>
  String(s == null ? '' : s).replace(/[&<>"'`]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c] || c));
export const byId = (id: string): HTMLElement | null => document.getElementById(id);
export const clampInt = (v: unknown, lo: number, hi: number, fb: number): number => {
  const n = Number(v);
  return Number.isFinite(n) ? clamp(n, lo, hi) : fb;
};

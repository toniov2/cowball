import confetti from 'canvas-confetti';

export type CelebrationKind = 'goal' | 'pack' | 'trophy' | string;

export function fireCelebrationConfetti(kind: CelebrationKind, primaryHex?: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  try {
    const baseColor = primaryHex && /^#?[0-9a-f]{6}$/i.test(primaryHex)
      ? (primaryHex.startsWith('#') ? primaryHex : `#${primaryHex}`)
      : '#b8ff3d';
    const colors = [baseColor, '#ffffff', '#facc15'];

    if (kind === 'trophy') {
      void confetti({
        particleCount: 70,
        spread: 85,
        origin: { y: 0.62 },
        colors,
        disableForReducedMotion: true,
      });
    } else if (kind === 'pack') {
      void confetti({
        particleCount: 42,
        spread: 62,
        origin: { y: 0.56 },
        colors,
        disableForReducedMotion: true,
      });
    } else {
      void confetti({
        particleCount: 36,
        spread: 58,
        origin: { y: 0.28 },
        colors,
        disableForReducedMotion: true,
      });
    }
  } catch {
    // Ignore confetti errors in headless or restricted canvas contexts
  }
}

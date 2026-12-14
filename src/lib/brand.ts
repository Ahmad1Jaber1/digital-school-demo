/** Branding helpers: derive a full brand palette from one primary hex colour. */
export const DEFAULT_BRAND = '#DA9A2B';

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return hexToRgb(DEFAULT_BRAND);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mix(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  return [0, 1, 2].map((i) => Math.round(a[i] * (1 - t) + b[i] * t)) as [number, number, number];
}
const ch = (c: [number, number, number]) => c.join(' ');

export function applyBrand(hex: string) {
  const base = hexToRgb(hex);
  const white: [number, number, number] = [255, 255, 255];
  const black: [number, number, number] = [20, 28, 46];
  const root = document.documentElement.style;
  root.setProperty('--brand-primary', ch(base));
  root.setProperty('--brand-dark', ch(mix(base, black, 0.15)));
  root.setProperty('--brand-darker', ch(mix(base, black, 0.35)));
  root.setProperty('--brand-light', ch(mix(base, white, 0.45)));
  root.setProperty('--brand-soft', ch(mix(base, white, 0.85)));
  root.setProperty('--brand-soft-2', ch(mix(base, white, 0.93)));
}

/** Readable text colour (navy or white) on top of a brand colour. */
export function onBrandText(hex: string) {
  const [r, g, b] = hexToRgb(hex);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.55 ? '#141C2E' : '#FFFFFF';
}

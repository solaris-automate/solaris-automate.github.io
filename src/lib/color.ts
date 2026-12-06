// Derive a project's tint so it passes WCAG AA in light and dark mode,
// whatever colours its project.json brings.

type RGB = [number, number, number];

const hexToRgb = (h: string): RGB => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const rgbToHex = (c: RGB) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const lum = (c: RGB) => {
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [x, y] = [lum(hexToRgb(a)), lum(hexToRgb(b))].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
export const mix = (a: string, b: string, t: number) => {
  const [p, q] = [hexToRgb(a), hexToRgb(b)];
  return rgbToHex([0, 1, 2].map((i) => p[i] + (q[i] - p[i]) * t) as RGB);
};

/** Move `c` toward `toward` until it reaches `min` contrast against every colour in `against`. */
function push(c: string, toward: string, against: string[], min: number) {
  for (let t = 0; t <= 1; t += 0.02) {
    const v = mix(c, toward, t);
    if (against.every((bg) => contrast(v, bg) >= min)) return v;
  }
  return toward;
}

// Site neutrals (keep in sync with src/styles/global.css)
export const NEUTRAL = {
  light: { bg: '#f4f5f7', surface: '#ffffff', ink: '#1b2636' },
  dark: { bg: '#111925', surface: '#192331', ink: '#edf0f4' },
};

export interface Tint {
  ink: string; // project colour used as text or lines on the light page
  inkDark: string; // same, on the dark page
  wash: string; // light hero ground
  washDark: string; // dark hero ground
  fill: string; // drenched demo section ground (both modes)
  onFill: string; // text on fill
  onFillMuted: string;
  accent: string; // decorative only, never text
}

export function tint(colors: { primary: string; accent: string; background: string }): Tint {
  const { light, dark } = NEUTRAL;
  // A light ground tinted by the project's primary (the export's own background is often near-white).
  const wash = mix(colors.primary, '#ffffff', 0.87);
  const washDark = mix(dark.bg, colors.primary, 0.14);
  const ink = push(colors.primary, '#000000', [light.bg, light.surface, wash], 4.6);
  const inkDark = push(colors.primary, '#ffffff', [dark.bg, dark.surface, washDark], 4.6);

  // Fill: the project's primary as a full field. Pick whichever text colour reads; if neither
  // reaches 4.5:1, darken the field until white does.
  let fill = colors.primary;
  let onFill = contrast(fill, '#ffffff') >= contrast(fill, light.ink) ? '#ffffff' : light.ink;
  if (contrast(fill, onFill) < 4.6) {
    fill = push(fill, '#000000', ['#ffffff'], 4.6);
    onFill = '#ffffff';
  }
  const onFillMuted = push(mix(onFill, fill, 0.22), onFill, [fill], 4.6);
  return { ink, inkDark, wash, washDark, fill, onFill, onFillMuted, accent: colors.accent };
}

export const tintStyle = (t: Tint) =>
  `--p-ink-l:${t.ink};--p-ink-d:${t.inkDark};--p-wash-l:${t.wash};--p-wash-d:${t.washDark};--p-fill:${t.fill};--p-on:${t.onFill};--p-on-2:${t.onFillMuted};--p-accent:${t.accent}`;

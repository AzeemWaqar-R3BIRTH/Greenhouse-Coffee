export type CursorContrastMode = 'obsidian' | 'gold';

export const CURSOR_COLORS: Record<CursorContrastMode, string> = {
  obsidian: '#121212',
  gold: '#FFCA28',
};

export interface ParsedRgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

/**
 * Parses CSS rgb(...) or rgba(...) color strings into numeric channels.
 * Returns null if the color is invalid or fully transparent.
 */
export function parseCssColor(colorStr: string | null | undefined): ParsedRgba | null {
  if (!colorStr) return null;
  const trimmed = colorStr.trim().toLowerCase();
  if (trimmed === 'transparent' || trimmed === 'none') return null;

  // Match rgb(r, g, b), rgba(r, g, b, a), or CSS Color 4 space syntax rgb(r g b / a)
  const match = trimmed.match(
    /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/
  );
  if (!match) return null;

  const r = Math.min(255, Math.max(0, Number(match[1])));
  const g = Math.min(255, Math.max(0, Number(match[2])));
  const b = Math.min(255, Math.max(0, Number(match[3])));
  let a = 1;
  if (match[4] !== undefined) {
    a = match[4].endsWith('%') ? Number(match[4].slice(0, -1)) / 100 : Number(match[4]);
  }
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) || Number.isNaN(a) || a <= 0.04) {
    return null;
  }
  return { r, g, b, a };
}

/**
 * Computes WCAG 2.1 relative luminance in range [0, 1].
 */
export function getRelativeLuminance(r: number, g: number, b: number): number {
  const linearize = (channel: number) => {
    const srgb = channel / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

/**
 * Resolves the high contrast cursor mode for a given RGB background.
 * Light, ivory, white, or yellow backgrounds (> 0.40 luminance) return 'obsidian' (#121212).
 * Dark backgrounds (<= 0.40 luminance) return 'gold' (#FFCA28).
 */
export function resolveCursorModeForRgb(r: number, g: number, b: number): CursorContrastMode {
  const luminance = getRelativeLuminance(r, g, b);
  return luminance > 0.4 ? 'obsidian' : 'gold';
}

/**
 * Resolves cursor mode from an ordered stack of CSS backgroundColor strings
 * (topmost element first down to document body), alpha compositing translucent layers.
 */
export function resolveCursorModeFromBackgroundStack(
  bgStack: Array<string | null | undefined>,
  fallbackRgb: [number, number, number] = [242, 239, 233]
): CursorContrastMode {
  const validLayers: ParsedRgba[] = [];
  for (const bg of bgStack) {
    const parsed = parseCssColor(bg);
    if (!parsed) continue;
    validLayers.push(parsed);
    if (parsed.a >= 0.96) break;
  }

  let r = fallbackRgb[0];
  let g = fallbackRgb[1];
  let b = fallbackRgb[2];

  // Composite bottom to top over fallback canvas
  for (let i = validLayers.length - 1; i >= 0; i--) {
    const layer = validLayers[i];
    const alpha = Math.min(1, Math.max(0, layer.a));
    r = layer.r * alpha + r * (1 - alpha);
    g = layer.g * alpha + g * (1 - alpha);
    b = layer.b * alpha + b * (1 - alpha);
  }

  return resolveCursorModeForRgb(r, g, b);
}

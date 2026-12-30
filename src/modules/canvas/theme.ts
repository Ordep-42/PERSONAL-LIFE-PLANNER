import type { CanvasThemeMode } from "./types";

export type CanvasTheme = {
  isDark: boolean;
  backdrop: string;
  pageBg: string;
  pageBorder: string;
  pageShadow: string;
  paperLine: string;
  paperMargin: string;
  paperDot: string;
  pageNumber: string;
  selection: string;
  selectionFill: string;
};

export const LIGHT_CANVAS_THEME: CanvasTheme = {
  isDark: false,
  backdrop: "#e6e9e4",
  pageBg: "#fffdf9",
  pageBorder: "rgba(0, 0, 0, 0)",
  pageShadow: "rgba(0, 0, 0, 0.12)",
  paperLine: "#e2ddd3",
  paperMargin: "#e8c8c8",
  paperDot: "#cbc5b8",
  pageNumber: "#9ca3af",
  selection: "#31563c",
  selectionFill: "rgba(49, 86, 60, 0.14)",
};

export const DARK_CANVAS_THEME: CanvasTheme = {
  isDark: true,
  backdrop: "#252725",
  pageBg: "#141614",
  pageBorder: "rgba(255, 255, 255, 0.14)",
  pageShadow: "rgba(0, 0, 0, 0.45)",
  paperLine: "rgba(255, 255, 255, 0.12)",
  paperMargin: "rgba(248, 113, 113, 0.3)",
  paperDot: "rgba(255, 255, 255, 0.24)",
  pageNumber: "#a6a6a6",
  selection: "#a3b8aa",
  selectionFill: "rgba(163, 184, 170, 0.14)",
};

export function resolveIsDarkMode(
  mode: CanvasThemeMode | undefined,
  systemIsDark: boolean,
): boolean {
  if (mode === "dark") {
    return true;
  }
  if (mode === "light") {
    return false;
  }
  return systemIsDark;
}

type Rgb = { r: number; g: number; b: number };
type Hsl = { h: number; s: number; l: number };

const HEX_SHORT_RE = /^#([0-9a-fA-F]{3})$/;
const HEX_FULL_RE = /^#([0-9a-fA-F]{6})$/;
const NEUTRAL_CHROMA_THRESHOLD = 0.14;
const DARK_INK_LIGHTNESS_THRESHOLD = 0.28;
const DARK_LIGHTEN_TARGET_LUMINANCE = 0.3;
const DARK_LIGHTEN_MAX_MIX = 0.55;
const DARK_HIGHLIGHTER_MIN_LUMINANCE = 0.12;

function parseHex(color: string): Rgb | null {
  const trimmed = color.trim();
  const shortMatch = HEX_SHORT_RE.exec(trimmed);
  if (shortMatch?.[1]) {
    const [r, g, b] = shortMatch[1].split("");
    return {
      r: Number.parseInt(`${r}${r}`, 16),
      g: Number.parseInt(`${g}${g}`, 16),
      b: Number.parseInt(`${b}${b}`, 16),
    };
  }
  const fullMatch = HEX_FULL_RE.exec(trimmed);
  if (fullMatch?.[1]) {
    const hex = fullMatch[1];
    return {
      r: Number.parseInt(hex.slice(0, 2), 16),
      g: Number.parseInt(hex.slice(2, 4), 16),
      b: Number.parseInt(hex.slice(4, 6), 16),
    };
  }
  return null;
}

function clampByte(value: number): number {
  return Math.min(255, Math.max(0, Math.round(value)));
}

function toHex({ r, g, b }: Rgb): string {
  return `#${clampByte(r).toString(16).padStart(2, "0")}${clampByte(g).toString(16).padStart(2, "0")}${clampByte(b).toString(16).padStart(2, "0")}`;
}

function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;

  if (delta === 0) {
    return { h: 0, s: 0, l };
  }

  const s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  let h = 0;
  if (max === rn) {
    h = (gn - bn) / delta + (gn < bn ? 6 : 0);
  } else if (max === gn) {
    h = (bn - rn) / delta + 2;
  } else {
    h = (rn - gn) / delta + 4;
  }
  return { h: h / 6, s, l };
}

function hueToChannel(p: number, q: number, t: number): number {
  let tn = t;
  if (tn < 0) {
    tn += 1;
  }
  if (tn > 1) {
    tn -= 1;
  }
  if (tn < 1 / 6) {
    return p + (q - p) * 6 * tn;
  }
  if (tn < 1 / 2) {
    return q;
  }
  if (tn < 2 / 3) {
    return p + (q - p) * (2 / 3 - tn) * 6;
  }
  return p;
}

function hslToRgb({ h, s, l }: Hsl): Rgb {
  if (s === 0) {
    const v = l * 255;
    return { r: v, g: v, b: v };
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return {
    r: hueToChannel(p, q, h + 1 / 3) * 255,
    g: hueToChannel(p, q, h) * 255,
    b: hueToChannel(p, q, h - 1 / 3) * 255,
  };
}

function linearizeSrgb(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(rgb: Rgb): number {
  return (
    0.2126 * linearizeSrgb(rgb.r) +
    0.7152 * linearizeSrgb(rgb.g) +
    0.0722 * linearizeSrgb(rgb.b)
  );
}

/**
 * Matches CSS `color-mix(in srgb, hexA (1 - weightB), hexB weightB)`.
 */
export function mixHexSrgb(
  hexA: string,
  hexB: string,
  weightB: number,
): string {
  const a = parseHex(hexA);
  const b = parseHex(hexB);
  if (!a || !b) {
    return hexA;
  }
  const w = Math.min(1, Math.max(0, weightB));
  const inv = 1 - w;
  return toHex({
    r: a.r * inv + b.r * w,
    g: a.g * inv + b.g * w,
    b: a.b * inv + b.b * w,
  });
}

function getChroma(rgb: Rgb): number {
  return (Math.max(rgb.r, rgb.g, rgb.b) - Math.min(rgb.r, rgb.g, rgb.b)) / 255;
}

export function adaptInkColor(
  color: string,
  isDark: boolean,
  options?: { isHighlighter?: boolean },
): string {
  if (!isDark) {
    return color;
  }
  const rgb = parseHex(color);
  if (!rgb) {
    return color;
  }
  const normalized = toHex(rgb);
  const luminance = relativeLuminance(rgb);

  if (options?.isHighlighter) {
    if (luminance >= DARK_HIGHLIGHTER_MIN_LUMINANCE) {
      return normalized;
    }
    return mixHexSrgb(normalized, "#f2f2f2", 0.45);
  }

  const chroma = getChroma(rgb);
  if (chroma <= NEUTRAL_CHROMA_THRESHOLD) {
    const { h, s, l } = rgbToHsl(rgb);
    const inverted = toHex(hslToRgb({ h, s, l: 1 - l }));
    if (l < DARK_INK_LIGHTNESS_THRESHOLD) {
      return mixHexSrgb(inverted, "#ffffff", 0.45);
    }
    return inverted;
  }

  if (luminance < DARK_LIGHTEN_TARGET_LUMINANCE) {
    const mixAmount = Math.min(
      DARK_LIGHTEN_MAX_MIX,
      ((DARK_LIGHTEN_TARGET_LUMINANCE - luminance) /
        DARK_LIGHTEN_TARGET_LUMINANCE) *
        DARK_LIGHTEN_MAX_MIX,
    );
    return mixHexSrgb(normalized, "#f2f2f2", mixAmount);
  }

  return normalized;
}

export function unadaptInkColor(displayColor: string, isDark: boolean): string {
  if (!isDark) {
    return displayColor;
  }
  const rgb = parseHex(displayColor);
  if (!rgb) {
    return displayColor;
  }
  const normalized = toHex(rgb);
  if (getChroma(rgb) <= NEUTRAL_CHROMA_THRESHOLD) {
    const { h, s, l } = rgbToHsl(rgb);
    return toHex(hslToRgb({ h, s, l: 1 - l }));
  }
  return normalized;
}

export function resolveCanvasPageBackground(
  storedBg: string,
  theme: CanvasTheme,
): string {
  const normalized = storedBg.trim().toLowerCase();
  if (!normalized || normalized === "#fffdf9" || normalized === "#ffffff") {
    return theme.pageBg;
  }
  if (theme.isDark && parseHex(normalized)) {
    return mixHexSrgb(normalized, "#121212", 0.78);
  }
  return storedBg;
}

import { describe, expect, it } from "bun:test";

import {
  adaptInkColor,
  DARK_CANVAS_THEME,
  LIGHT_CANVAS_THEME,
  mixHexSrgb,
  resolveCanvasPageBackground,
  resolveIsDarkMode,
  unadaptInkColor,
} from "./theme";

function luminanceOf(hex: string): number {
  const clean = hex.replace("#", "");
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;
  const lin = (c: number) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

describe("canvas theme helpers", () => {
  it("keeps colors unchanged in light mode", () => {
    expect(adaptInkColor("#000000", false)).toBe("#000000");
    expect(adaptInkColor("#1e293b", false)).toBe("#1e293b");
    expect(adaptInkColor("#31563c", false)).toBe("#31563c");
    expect(adaptInkColor("#ffffff", false)).toBe("#ffffff");
    expect(adaptInkColor("transparent", false)).toBe("transparent");
  });

  it("inverts neutral dark and light strokes in dark mode", () => {
    expect(adaptInkColor("#000000", true)).toBe("#ffffff");
    expect(adaptInkColor("#000", true)).toBe("#ffffff");
    expect(adaptInkColor("#ffffff", true)).toBe("#000000");

    for (const darkNeutral of ["#1e293b", "#0f172a", "#111827"]) {
      const adapted = adaptInkColor(darkNeutral, true);
      expect(luminanceOf(adapted)).toBeGreaterThan(0.75);
    }
  });

  it("lightens low-luminance chromatic colors in dark mode via sRGB mix", () => {
    for (const color of ["#31563c", "#2563eb", "#7c3aed", "#dc2626"]) {
      const adapted = adaptInkColor(color, true);
      expect(luminanceOf(adapted)).toBeGreaterThan(luminanceOf(color));
    }
    expect(mixHexSrgb("#000000", "#ffffff", 0.5)).toBe("#808080");
  });

  it("keeps bright pastel highlighters unchanged in dark mode", () => {
    for (const hl of ["#facc15", "#86efac", "#7dd3fc"]) {
      expect(adaptInkColor(hl, true, { isHighlighter: true })).toBe(hl);
    }
  });

  it("round-trips neutral colors with unadaptInkColor for dark mode storage", () => {
    expect(unadaptInkColor("#ffffff", true)).toBe("#000000");
    expect(adaptInkColor(unadaptInkColor("#ffffff", true), true)).toBe(
      "#ffffff",
    );
    expect(unadaptInkColor("#000000", true)).toBe("#ffffff");
    expect(adaptInkColor(unadaptInkColor("#000000", true), true)).toBe(
      "#000000",
    );
    expect(unadaptInkColor("#31563c", true)).toBe("#31563c");
    expect(unadaptInkColor("#ffffff", false)).toBe("#ffffff");
  });

  it("resolves default and custom page backgrounds according to theme", () => {
    expect(resolveCanvasPageBackground("#fffdf9", LIGHT_CANVAS_THEME)).toBe(
      LIGHT_CANVAS_THEME.pageBg,
    );
    expect(resolveCanvasPageBackground("#ffffff", DARK_CANVAS_THEME)).toBe(
      DARK_CANVAS_THEME.pageBg,
    );
    expect(resolveCanvasPageBackground("#fffdf9", DARK_CANVAS_THEME)).toBe(
      DARK_CANVAS_THEME.pageBg,
    );

    const customLight = resolveCanvasPageBackground(
      "#fef3c7",
      LIGHT_CANVAS_THEME,
    );
    const customDark = resolveCanvasPageBackground(
      "#fef3c7",
      DARK_CANVAS_THEME,
    );
    expect(customLight).toBe("#fef3c7");
    expect(luminanceOf(customDark)).toBeLessThan(0.15);
  });

  it("resolves per-note theme mode override against system preference", () => {
    expect(resolveIsDarkMode("dark", false)).toBe(true);
    expect(resolveIsDarkMode("dark", true)).toBe(true);
    expect(resolveIsDarkMode("light", false)).toBe(false);
    expect(resolveIsDarkMode("light", true)).toBe(false);
    expect(resolveIsDarkMode("system", false)).toBe(false);
    expect(resolveIsDarkMode("system", true)).toBe(true);
    expect(resolveIsDarkMode(undefined, false)).toBe(false);
    expect(resolveIsDarkMode(undefined, true)).toBe(true);
  });
});

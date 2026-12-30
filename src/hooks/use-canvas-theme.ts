"use client";

import { useEffect, useState } from "react";

import {
  type CanvasTheme,
  DARK_CANVAS_THEME,
  LIGHT_CANVAS_THEME,
  resolveIsDarkMode,
} from "@/modules/canvas/theme";
import type { CanvasThemeMode } from "@/modules/canvas/types";

function detectIsDarkMode(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  const root = document.documentElement;
  if (root.classList.contains("dark")) {
    return true;
  }
  const theme = root.getAttribute("data-theme");
  if (theme === "dark") {
    return true;
  }
  if (theme === "light") {
    return false;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function resolveCssColor(
  probe: HTMLSpanElement,
  cssVar: string,
  fallback: string,
): string {
  probe.style.color = `var(${cssVar})`;
  const resolved = window.getComputedStyle(probe).color.trim();
  return resolved || fallback;
}

function readCanvasThemeFromDom(
  themeMode: CanvasThemeMode = "system",
): CanvasTheme {
  const isDark = resolveIsDarkMode(themeMode, detectIsDarkMode());
  const fallback = isDark ? DARK_CANVAS_THEME : LIGHT_CANVAS_THEME;

  if (typeof document === "undefined" || !document.body) {
    return fallback;
  }

  const probe = document.createElement("span");
  probe.setAttribute("aria-hidden", "true");
  probe.style.position = "fixed";
  probe.style.width = "0";
  probe.style.height = "0";
  probe.style.overflow = "hidden";
  probe.style.pointerEvents = "none";
  probe.style.visibility = "hidden";
  probe.style.colorScheme = isDark ? "dark" : "light";

  try {
    document.body.appendChild(probe);
    return {
      isDark,
      backdrop: resolveCssColor(probe, "--canvas-backdrop", fallback.backdrop),
      pageBg: resolveCssColor(probe, "--canvas-page-bg", fallback.pageBg),
      pageBorder: resolveCssColor(
        probe,
        "--canvas-page-border",
        fallback.pageBorder,
      ),
      pageShadow: resolveCssColor(
        probe,
        "--canvas-page-shadow",
        fallback.pageShadow,
      ),
      paperLine: resolveCssColor(
        probe,
        "--canvas-paper-line",
        fallback.paperLine,
      ),
      paperMargin: resolveCssColor(
        probe,
        "--canvas-paper-margin",
        fallback.paperMargin,
      ),
      paperDot: resolveCssColor(probe, "--canvas-paper-dot", fallback.paperDot),
      pageNumber: resolveCssColor(
        probe,
        "--canvas-page-number",
        fallback.pageNumber,
      ),
      selection: resolveCssColor(
        probe,
        "--canvas-selection",
        fallback.selection,
      ),
      selectionFill: resolveCssColor(
        probe,
        "--canvas-selection-fill",
        fallback.selectionFill,
      ),
    };
  } finally {
    probe.remove();
  }
}

export function useCanvasTheme(
  themeMode: CanvasThemeMode = "system",
): CanvasTheme {
  const [theme, setTheme] = useState<CanvasTheme>(LIGHT_CANVAS_THEME);

  useEffect(() => {
    const sync = () => {
      setTheme(readCanvasThemeFromDom(themeMode));
    };

    sync();

    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-palette", "style", "class"],
    });

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", sync);

    return () => {
      observer.disconnect();
      media.removeEventListener("change", sync);
    };
  }, [themeMode]);

  return theme;
}

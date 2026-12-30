"use client";

import { useEffect } from "react";

import {
  appearanceCookieString,
  toAppearance,
} from "@/modules/core/appearance";
import type { Preference } from "@/modules/core/types";

export function AppearanceSync({ preferences }: { preferences: Preference }) {
  useEffect(() => {
    const appearance = toAppearance(preferences);
    const root = document.documentElement;
    const isCustomPalette = appearance.palette === "custom";

    root.dataset["theme"] = appearance.theme;
    root.dataset["palette"] = appearance.palette;
    root.dataset["density"] = appearance.density;
    if (isCustomPalette) {
      root.style.setProperty("--app-palette-primary", appearance.customPrimary);
      root.style.setProperty("--app-palette-accent", appearance.customAccent);
    } else {
      root.style.removeProperty("--app-palette-primary");
      root.style.removeProperty("--app-palette-accent");
    }
    root.style.fontFamily = appearance.font;
    root.style.fontSize = `${appearance.fontSize}px`;
    root.style.colorScheme =
      appearance.theme === "dark"
        ? "dark"
        : appearance.theme === "system"
          ? "light dark"
          : "light";

    document.cookie = appearanceCookieString(appearance);
  }, [preferences]);

  return null;
}

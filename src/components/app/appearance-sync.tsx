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

    root.dataset["theme"] = appearance.theme;
    root.dataset["density"] = appearance.density;
    root.style.setProperty("--app-primary", appearance.customPrimary);
    root.style.setProperty("--app-accent", appearance.customAccent);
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

import type { Preference } from "./types";

export type Appearance = {
  theme: "light" | "dark" | "system";
  density: "comfortable" | "compact";
  font: string;
  fontSize: number;
  palette: string;
  customPrimary: string;
  customAccent: string;
};

export const APPEARANCE_COOKIE = "plp-appearance";

export function toAppearance(preference: Preference): Appearance {
  return {
    theme:
      preference.theme === "dark" || preference.theme === "system"
        ? preference.theme
        : "light",
    density: preference.density === "compact" ? "compact" : "comfortable",
    font: preference.font?.trim() || "Inter",
    fontSize:
      typeof preference.fontSize === "number" &&
      Number.isFinite(preference.fontSize)
        ? preference.fontSize
        : 14,
    palette: preference.palette?.trim() || "forest",
    customPrimary: preference.customPrimary?.trim() || "#31563c",
    customAccent: preference.customAccent?.trim() || "#e9f1e9",
  };
}

export function encodeAppearance(appearance: Appearance): string {
  return encodeURIComponent(JSON.stringify(appearance));
}

export function parseAppearance(raw: string | undefined): Appearance | null {
  if (!raw) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(decodeURIComponent(raw));
    if (typeof parsed !== "object" || parsed === null) {
      return null;
    }
    const data = parsed as Record<string, unknown>;
    const theme = data["theme"];
    const density = data["density"];
    const font = data["font"];
    const fontSize = data["fontSize"];
    const palette = data["palette"];
    const customPrimary = data["customPrimary"];
    const customAccent = data["customAccent"];

    if (
      (theme !== "light" && theme !== "dark" && theme !== "system") ||
      (density !== "comfortable" && density !== "compact") ||
      typeof font !== "string" ||
      !font.trim() ||
      typeof fontSize !== "number" ||
      !Number.isFinite(fontSize) ||
      typeof palette !== "string" ||
      !palette.trim() ||
      typeof customPrimary !== "string" ||
      typeof customAccent !== "string"
    ) {
      return null;
    }

    return {
      theme,
      density,
      font,
      fontSize,
      palette,
      customPrimary,
      customAccent,
    };
  } catch {
    return null;
  }
}

export function appearanceCookieString(appearance: Appearance): string {
  return `${APPEARANCE_COOKIE}=${encodeAppearance(appearance)}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

import { pickOnColor } from "@/lib/color";
import {
  MODE_MOTION,
  isHexColor,
  type Density,
  type DisplayMode,
  type FontChoice,
  type Palette,
  type Scheme,
} from "@/lib/display-modes";

export type DisplayChoice = {
  mode: DisplayMode;
  palette: Palette;
  scheme: Scheme;
  customPrimary: string;
  customPale: string;
  textScale: number;
  density: Density;
  font: FontChoice;
};

/** Variáveis CSS que a paleta "Personalizada" define direto no <html>. */
const CUSTOM_VARS = ["--g-primary", "--g-pale", "--g-on-primary"] as const;

/**
 * Copia a escolha de aparência para o <html>. É o tokens.css que lê estes atributos
 * (data-mode, data-palette, data-scheme, data-density, data-font) e troca as cores.
 *
 * @param systemPrefersDark resultado de `prefers-color-scheme: dark` (usado no tema Automático).
 */
export function applyDisplayChoice(
  root: HTMLElement,
  choice: DisplayChoice,
  systemPrefersDark: boolean,
): void {
  root.dataset.mode = choice.mode;
  root.dataset.palette = choice.palette;
  root.dataset.motion = MODE_MOTION[choice.mode] === "nenhum" ? "none" : "on";
  root.dataset.scheme =
    choice.scheme === "auto" ? (systemPrefersDark ? "escuro" : "claro") : choice.scheme;
  root.dataset.density = choice.density;
  root.dataset.font = choice.font;
  root.style.setProperty("--ui-zoom", String(choice.textScale / 100));

  const custom =
    choice.palette === "personalizada" &&
    isHexColor(choice.customPrimary) &&
    isHexColor(choice.customPale);
  if (custom) {
    // As versões para o tema escuro são calculadas no tokens.css a partir de --g-primary.
    root.style.setProperty("--g-primary", choice.customPrimary);
    root.style.setProperty("--g-pale", choice.customPale);
    root.style.setProperty("--g-on-primary", pickOnColor(choice.customPrimary));
  } else {
    for (const name of CUSTOM_VARS) root.style.removeProperty(name);
  }
}

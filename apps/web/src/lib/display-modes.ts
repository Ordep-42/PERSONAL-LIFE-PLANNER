/**
 * Modos de tela e paletas (DESIGN.md, seções 4 e 4.1).
 * Aqui ficam só os nomes e as regras. As cores ficam em styles/tokens.css.
 */

export const DISPLAY_MODES = ["calmo", "foco", "sobrecarga", "tdah", "baixo"] as const;
export type DisplayMode = (typeof DISPLAY_MODES)[number];

export const PALETTES = ["padrao", "noturno", "marinho", "grafite"] as const;
export type Palette = (typeof PALETTES)[number];

export const MODE_LABEL: Record<DisplayMode, string> = {
  calmo: "Calmo",
  foco: "Foco",
  sobrecarga: "Sobrecarga",
  tdah: "TDAH",
  baixo: "Baixo estímulo",
};

export const PALETTE_LABEL: Record<Palette, string> = {
  padrao: "Padrão",
  noturno: "Noturno",
  marinho: "Marinho",
  grafite: "Grafite",
};

/**
 * Opção "Movimento" de cada modo:
 * - "menu": só o menu lateral anima (Calmo);
 * - "progresso": só a barra de progresso anima (TDAH);
 * - "nenhum": nada anima.
 */
export type MotionRule = "menu" | "progresso" | "nenhum";

export const MODE_MOTION: Record<DisplayMode, MotionRule> = {
  calmo: "menu",
  foco: "nenhum",
  sobrecarga: "nenhum",
  tdah: "progresso",
  baixo: "nenhum",
};

export const DEFAULT_MODE: DisplayMode = "calmo";
export const DEFAULT_PALETTE: Palette = "padrao";

/** Chave usada no localStorage do navegador para lembrar a escolha. */
export const DISPLAY_STORAGE_KEY = "planner:tela";

export function isDisplayMode(value: unknown): value is DisplayMode {
  return typeof value === "string" && (DISPLAY_MODES as readonly string[]).includes(value);
}

export function isPalette(value: unknown): value is Palette {
  return typeof value === "string" && (PALETTES as readonly string[]).includes(value);
}

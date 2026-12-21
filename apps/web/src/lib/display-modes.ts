/**
 * Modos de tela e paletas (DESIGN.md, seções 4 e 4.1).
 * Aqui ficam só os nomes e as regras. As cores ficam em styles/tokens.css.
 */

export const DISPLAY_MODES = ["calmo", "foco", "sobrecarga", "tdah", "baixo"] as const;
export type DisplayMode = (typeof DISPLAY_MODES)[number];

/** Paletas do protótipo (regra 60-30-10). */
export const PALETTES = ["padrao", "noturno", "marinho", "grafite"] as const;

/**
 * Paletas que vieram do app do grupo (V3). "floresta" é o tema original de lá.
 * "personalizada" usa as duas cores que a pessoa escolher.
 */
export const GROUP_PALETTES = [
  "floresta",
  "salvia",
  "sereno",
  "terracota",
  "personalizada",
] as const;

export const ALL_PALETTES = [...PALETTES, ...GROUP_PALETTES] as const;
export type Palette = (typeof ALL_PALETTES)[number];
export type GroupPalette = (typeof GROUP_PALETTES)[number];

export function isGroupPalette(palette: Palette): palette is GroupPalette {
  return (GROUP_PALETTES as readonly string[]).includes(palette);
}

/** Tema das paletas do grupo: claro, escuro ou igual ao do sistema. */
export const SCHEMES = ["claro", "escuro", "auto"] as const;
export type Scheme = (typeof SCHEMES)[number];
export const SCHEME_LABEL: Record<Scheme, string> = {
  claro: "Claro",
  escuro: "Escuro",
  auto: "Automático",
};
export const DEFAULT_SCHEME: Scheme = "claro";

/** Espaço entre as coisas na tela. */
export const DENSITIES = ["confortavel", "compacta"] as const;
export type Density = (typeof DENSITIES)[number];
export const DENSITY_LABEL: Record<Density, string> = {
  confortavel: "Confortável",
  compacta: "Compacta",
};
export const DEFAULT_DENSITY: Density = "confortavel";

/** Fonte do texto. "padrao" = a fonte do modo de tela (Geist ou Atkinson). */
export const FONT_CHOICES = ["padrao", "inter", "atkinson", "arial", "georgia", "sistema"] as const;
export type FontChoice = (typeof FONT_CHOICES)[number];
export const FONT_LABEL: Record<FontChoice, string> = {
  padrao: "Padrão do modo de tela",
  inter: "Inter (fonte do app do grupo)",
  atkinson: "Atkinson Hyperlegible",
  arial: "Arial",
  georgia: "Georgia",
  sistema: "Fonte do sistema",
};
export const DEFAULT_FONT: FontChoice = "padrao";

/** Tamanho do conteúdo, em porcentagem. 100 = tamanho normal. */
export const TEXT_SCALE_MIN = 90;
export const TEXT_SCALE_MAX = 140;
export const TEXT_SCALE_STEP = 10;
export const DEFAULT_TEXT_SCALE = 100;

/** Cores iniciais da paleta personalizada: as do tema verde-floresta do grupo. */
export const DEFAULT_CUSTOM_PRIMARY = "#31563c";
export const DEFAULT_CUSTOM_PALE = "#e9f1e9";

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
  floresta: "Verde-floresta",
  salvia: "Sálvia",
  sereno: "Azul sereno",
  terracota: "Terracota suave",
  personalizada: "Personalizada",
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
  return typeof value === "string" && (ALL_PALETTES as readonly string[]).includes(value);
}

export function isScheme(value: unknown): value is Scheme {
  return typeof value === "string" && (SCHEMES as readonly string[]).includes(value);
}

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
}

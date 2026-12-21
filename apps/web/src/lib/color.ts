/**
 * Contas de cor usadas pela paleta personalizada.
 * Fórmulas do WCAG 2.x (luminância relativa e razão de contraste).
 */

/** Luminância relativa de uma cor "#rrggbb": 0 = preto, 1 = branco. */
export function luminance(hex: string): number {
  const channel = (start: number) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

/** Razão de contraste entre duas cores. Vai de 1 (iguais) a 21 (preto e branco). */
export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

/** Mínimo do projeto para texto (CLAUDE.md, seção 7). */
export const MIN_TEXT_CONTRAST = 4.5;

const ON_LIGHT = "#141b17";
const ON_DARK = "#ffffff";

/** Cor do texto que fica mais legível em cima de `background`: branco ou quase preto. */
export function pickOnColor(background: string): string {
  return contrastRatio(background, ON_DARK) >= contrastRatio(background, ON_LIGHT)
    ? ON_DARK
    : ON_LIGHT;
}

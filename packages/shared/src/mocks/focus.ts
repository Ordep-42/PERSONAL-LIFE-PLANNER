import type { FocusBlock } from "../schemas/focus";

/** Durações que a pessoa pode escolher, em minutos (DESIGN.md 5.11). */
export const FOCUS_PRESET_MINUTES = [15, 25, 45] as const;

/** Bloco de exemplo (protótipo, Foco.dc.html): 25 min, pausado em 18:42, pomodoro 2 de 3. */
export const focusBlock: FocusBlock = {
  taskTitle: "Revisar capítulo 2",
  step: "ler a seção 2.3",
  round: 2,
  totalRounds: 3,
  totalSeconds: 25 * 60,
  remainingSeconds: 18 * 60 + 42,
};

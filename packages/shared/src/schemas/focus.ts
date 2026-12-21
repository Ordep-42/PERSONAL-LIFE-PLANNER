import { z } from "zod";

/**
 * Bloco de foco (pomodoro) da tela Foco.
 * No banco (Fase 2) cada bloco concluído vira uma linha de `FocusSession`.
 */
export const focusBlockSchema = z.object({
  /** Tarefa em que a pessoa está trabalhando. */
  taskTitle: z.string().min(1),
  /** O próximo passo: um só. */
  step: z.string().min(1),
  /** Em qual pomodoro está. Ex.: 2 (de 3). */
  round: z.number().int().min(1),
  totalRounds: z.number().int().min(1),
  /** Duração do bloco, em segundos. */
  totalSeconds: z.number().int().positive(),
  /** Quanto falta, em segundos (o bloco do exemplo começa pausado em 18:42). */
  remainingSeconds: z.number().int().min(0),
});
export type FocusBlock = z.infer<typeof focusBlockSchema>;

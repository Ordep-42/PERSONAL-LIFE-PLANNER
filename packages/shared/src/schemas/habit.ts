import { z } from "zod";

/**
 * Hábito. Regra do produto: sem punição. Não existe sequência (streak) que zera;
 * o app conta o total da semana.
 */
export const habitSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  /** Quando acontece, em texto. Ex.: "todo dia · 08h". */
  when: z.string(),
  /** Um valor por dia da semana, de segunda (posição 0) a domingo (posição 6). */
  checks: z.array(z.boolean()).length(7),
});
export type Habit = z.infer<typeof habitSchema>;

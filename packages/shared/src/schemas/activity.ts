import { z } from "zod";

/**
 * Atividade: uma linha do Histórico ("quem fez o quê, quando e em que área").
 * No banco (Fase 2) vira a tabela `Activity`.
 */
export const activityKindSchema = z.enum(["tarefa", "estudo", "foco", "habito", "arquivo"]);
export type ActivityKind = z.infer<typeof activityKindSchema>;

export const activitySchema = z.object({
  id: z.string(),
  /** Dia no formato AAAA-MM-DD. Serve para agrupar a linha do tempo. */
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** Título do grupo do dia, do jeito que aparece na tela. Ex.: "Hoje · domingo, 20". */
  dayLabel: z.string(),
  /** Hora no formato 24h. Ex.: "14:00". */
  time: z.string().regex(/^\d{2}:\d{2}$/),
  kind: activityKindSchema,
  /** O que aconteceu, em uma frase literal. */
  text: z.string().min(1),
  /** Área do app onde aconteceu. Ex.: "Acadêmico", "Foco". */
  area: z.string().min(1),
});
export type Activity = z.infer<typeof activitySchema>;

/** Número do resumo no topo do Histórico. */
export const historyStatSchema = z.object({
  label: z.string(),
  value: z.string(),
  note: z.string(),
});
export type HistoryStat = z.infer<typeof historyStatSchema>;

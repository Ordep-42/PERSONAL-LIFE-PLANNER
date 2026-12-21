import { z } from "zod";

/** Objetivo de longo prazo, com o próximo marco. */
export const goalSchema = z.object({
  id: z.string(),
  /** Área do objetivo. Ex.: "Mestrado". */
  area: z.string(),
  name: z.string().min(1),
  /** Prazo escrito. Ex.: "ago/2027". */
  until: z.string(),
  /** Número grande do cartão. Ex.: "42%" ou "1/12". */
  progressLabel: z.string(),
  /** Progresso de 0 a 100, para a barra. */
  progressPercent: z.number().min(0).max(100),
  nextMilestone: z.string(),
  /** Ligações com outras áreas. Ex.: "12 tarefas ligadas em Projetos". */
  linksText: z.string(),
});
export type Goal = z.infer<typeof goalSchema>;

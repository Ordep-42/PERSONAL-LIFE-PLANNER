import { z } from "zod";

/** Coluna do quadro (A fazer, Fazendo, Esperando alguém, Feito). */
export const columnSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  /** `true` na coluna que conta como "concluído" para o ciclo. */
  isDone: z.boolean(),
});
export type Column = z.infer<typeof columnSchema>;

/** Ciclo de 2 semanas (no lugar do ciclo do Plane). */
export const cycleSchema = z.object({
  id: z.string(),
  /** Período escrito. Ex.: "15 a 28 de dezembro". */
  label: z.string(),
  /** Datas no formato AAAA-MM-DD. */
  startDate: z.string(),
  endDate: z.string(),
  /** Texto de sincronização mostrado na barra do ciclo. */
  syncText: z.string(),
});
export type Cycle = z.infer<typeof cycleSchema>;

export const projectSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  /** Onde o projeto se encaixa. Ex.: "Mestrado em Educação". */
  program: z.string(),
  columns: z.array(columnSchema),
  cycle: cycleSchema,
});
export type Project = z.infer<typeof projectSchema>;

/**
 * O quadro: para cada coluna, a lista ordenada dos ids das tarefas.
 * Ex.: { "a-fazer": ["t1", "t2"], "fazendo": ["t3"] }
 */
export const boardSchema = z.record(z.string(), z.array(z.string()));
export type Board = z.infer<typeof boardSchema>;

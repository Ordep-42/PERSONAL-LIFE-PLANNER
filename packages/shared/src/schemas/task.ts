import { z } from "zod";

/** De onde a tarefa veio (apps antigos do grupo ou o próprio Planner). */
export const taskSourceSchema = z.enum(["Planner", "Plane", "Trello", "Notion", "ClickUp"]);
export type TaskSource = z.infer<typeof taskSourceSchema>;

/**
 * Tarefa de um projeto (cartão do quadro).
 * Regra do produto: cada tarefa mostra "o próximo passo", não a lista inteira.
 */
export const taskSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  title: z.string().min(1),
  /** O próximo passo, em uma frase curta. */
  nextStep: z.string(),
  /** Tipo da tarefa (Escrita, Revisão, Pesquisa...). */
  tag: z.string(),
  /** Estimativa em pomodoros. `null` quando não se aplica (ex.: esperando alguém). */
  estimatePomodoros: z.number().int().positive().nullable(),
  source: taskSourceSchema,
});
export type Task = z.infer<typeof taskSchema>;

/** Prazo que aparece em "Próximos prazos" (tela Hoje) e "Prazos deste mês" (Calendário). */
export const deadlineSchema = z.object({
  id: z.string(),
  title: z.string(),
  /** Contexto do prazo. Ex.: "Mestrado". Pode ficar vazio. */
  context: z.string(),
  /** Quantos dias faltam. */
  daysLeft: z.number().int().nonnegative(),
  /** Data no formato brasileiro curto. Ex.: "29/12". */
  dateLabel: z.string(),
});
export type Deadline = z.infer<typeof deadlineSchema>;

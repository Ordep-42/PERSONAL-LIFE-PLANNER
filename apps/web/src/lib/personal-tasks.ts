import {
  personalTaskSchema,
  type PersonalTask,
  type Priority,
} from "@planner/shared/schemas/workspace";
import { TIME_ZONE } from "@/lib/dates";

/**
 * Contas e textos das tarefas pessoais (telas Tarefas, Caixa de entrada e Visão geral).
 * Funções puras: recebem a data, não leem o relógio.
 */

/** A data no fuso de São Paulo, no formato AAAA-MM-DD. Ex.: "2026-12-21". */
export function isoDateInSaoPaulo(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: TIME_ZONE,
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** "2026-12-21" vira "21/12/2026". Se o texto não for uma data, devolve o próprio texto. */
export function formatIsoDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export type TaskView = "todas" | "pendentes" | "concluidas";

/** Filtro da tela Tarefas. */
export function filterTasks(tasks: readonly PersonalTask[], view: TaskView): PersonalTask[] {
  if (view === "pendentes") return tasks.filter((task) => !task.done);
  if (view === "concluidas") return tasks.filter((task) => task.done);
  return [...tasks];
}

const PRIORITY_ORDER: Record<Priority, number> = { alta: 0, media: 1, baixa: 2 };

/**
 * As tarefas pendentes que aparecem em "Prioridades": primeiro a prioridade mais alta,
 * depois a data mais próxima.
 */
export function topPriorities(tasks: readonly PersonalTask[], limit = 5): PersonalTask[] {
  return tasks
    .filter((task) => !task.done)
    .sort(
      (a, b) =>
        PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || a.date.localeCompare(b.date),
    )
    .slice(0, limit);
}

/** Quantos por cento das tarefas estão concluídas (0 a 100, sem casas). Lista vazia = 0. */
export function completionPercent(tasks: readonly Pick<PersonalTask, "done">[]): number {
  if (tasks.length === 0) return 0;
  return Math.round((tasks.filter((task) => task.done).length / tasks.length) * 100);
}

/** "escrita, revisão ,, " vira ["escrita", "revisão"]. Tira o "#" do começo e os repetidos. */
export function parseTags(text: string): string[] {
  const tags = text
    .split(",")
    .map((tag) => tag.trim().replace(/^#+/, ""))
    .filter((tag) => tag.length > 0);
  return [...new Set(tags)];
}

/** Nome da categoria que a tela mostra. Captura rápida não tem categoria própria. */
export function taskCategoryLabel(task: Pick<PersonalTask, "inbox" | "category">): string {
  if (task.inbox) return "Caixa de entrada";
  return task.category.trim() || "Sem categoria";
}

/** O que a pessoa digita na janela "Nova tarefa". Tudo é texto, como nos campos. */
export type TaskFormValues = {
  title: string;
  description: string;
  date: string;
  category: string;
  priority: Priority;
  project: string;
  estimate: string;
  tags: string;
};

export type TaskFormField = keyof TaskFormValues;

export type TaskFormResult =
  { ok: true; task: PersonalTask } | { ok: false; errors: Partial<Record<TaskFormField, string>> };

/** Campo do schema → campo do formulário (só muda o nome da estimativa). */
const FIELD_OF: Record<string, TaskFormField> = {
  title: "title",
  description: "description",
  date: "date",
  category: "category",
  priority: "priority",
  project: "project",
  estimateMinutes: "estimate",
  tags: "tags",
};

/**
 * Monta a tarefa a partir do formulário e valida com o schema Zod.
 * `inbox: true` = captura rápida (Caixa de entrada).
 */
export function buildTask(values: TaskFormValues, id: string, inbox: boolean): TaskFormResult {
  const estimateText = values.estimate.trim();
  const estimate = estimateText === "" ? null : Number(estimateText);
  if (estimate !== null && (!Number.isInteger(estimate) || estimate <= 0)) {
    return { ok: false, errors: { estimate: "Use um número inteiro de minutos, maior que zero." } };
  }

  const result = personalTaskSchema.safeParse({
    id,
    title: values.title.trim(),
    description: values.description.trim(),
    inbox,
    category: inbox ? "" : values.category.trim(),
    priority: values.priority,
    date: values.date,
    done: false,
    estimateMinutes: estimate,
    project: values.project.trim(),
    tags: parseTags(values.tags),
  });

  if (result.success) return { ok: true, task: result.data };

  const errors: Partial<Record<TaskFormField, string>> = {};
  for (const issue of result.error.issues) {
    const field = FIELD_OF[String(issue.path[0])];
    if (field && !(field in errors)) errors[field] = issue.message;
  }
  return { ok: false, errors };
}

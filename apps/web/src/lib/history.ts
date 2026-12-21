import type { Activity, ActivityKind } from "@planner/shared/schemas/activity";
import type {
  PersonalTask,
  StudySession,
  UserEvent,
  UserNote,
} from "@planner/shared/schemas/workspace";
import { formatClockBR, formatDayLabelBR } from "@/lib/calendar";

/**
 * Tipo de uma linha do Histórico. Além dos tipos de atividade que já existiam,
 * há "evento": os eventos que a pessoa criou no Calendário.
 */
export type HistoryKind = ActivityKind | "evento";

/**
 * Uma linha do Histórico. É igual a uma atividade, com duas diferenças:
 * o tipo pode ser "evento" e a hora pode ficar vazia (registros que só têm o dia).
 */
export type HistoryItem = Omit<Activity, "kind" | "time"> & { kind: HistoryKind; time: string };

/** Filtros do Histórico. "tudo" mostra todos os tipos. */
export type HistoryFilter = "tudo" | HistoryKind;

export const HISTORY_FILTERS: readonly { id: HistoryFilter; label: string }[] = [
  { id: "tudo", label: "Tudo" },
  { id: "tarefa", label: "Tarefas" },
  { id: "estudo", label: "Estudo" },
  { id: "foco", label: "Foco" },
  { id: "habito", label: "Hábitos" },
  { id: "arquivo", label: "Arquivos" },
  { id: "evento", label: "Eventos" },
];

export type ActivityGroup = { day: string; dayLabel: string; items: HistoryItem[] };

/** Deixa só as atividades do tipo escolhido. */
export function filterActivities(
  activities: readonly HistoryItem[],
  filter: HistoryFilter,
): HistoryItem[] {
  return activities.filter((activity) => filter === "tudo" || activity.kind === filter);
}

/**
 * Agrupa por dia, mantendo a ordem em que as atividades chegaram
 * (a lista já vem do mais novo para o mais antigo). Dias sem atividade não aparecem.
 */
export function groupActivitiesByDay(activities: readonly HistoryItem[]): ActivityGroup[] {
  const groups: ActivityGroup[] = [];
  for (const activity of activities) {
    const last = groups[groups.length - 1];
    if (last && last.day === activity.day) {
      last.items.push(activity);
    } else {
      groups.push({ day: activity.day, dayLabel: activity.dayLabel, items: [activity] });
    }
  }
  return groups;
}

/** O que o Histórico lê do espaço pessoal (os registros que a pessoa criou). */
export type WorkspaceHistorySource = {
  tasks: readonly PersonalTask[];
  studySessions: readonly StudySession[];
  events: readonly UserEvent[];
  notes: readonly UserNote[];
};

/**
 * Transforma os registros do espaço pessoal em linhas do Histórico
 * (a "Linha do tempo" do app do grupo): tarefas concluídas, sessões de estudo,
 * eventos criados e notas. Só os eventos têm hora; os outros ficam com a hora vazia.
 */
export function workspaceHistoryItems(source: WorkspaceHistorySource): HistoryItem[] {
  const tasks: HistoryItem[] = source.tasks
    .filter((task) => task.done)
    .map((task) => ({
      id: `ws-tarefa-${task.id}`,
      day: task.date,
      dayLabel: formatDayLabelBR(task.date),
      time: "",
      kind: "tarefa",
      text: `Concluiu a tarefa "${task.title}"`,
      area: "Tarefas",
    }));
  const sessions: HistoryItem[] = source.studySessions.map((session) => ({
    id: `ws-sessao-${session.id}`,
    day: session.date,
    dayLabel: formatDayLabelBR(session.date),
    time: "",
    kind: "estudo",
    text: `${session.done ? "Concluiu a sessão de estudo" : "Sessão de estudo planejada"} "${session.title}" · ${session.minutes} min`,
    area: session.subject || "Sessões de estudo",
  }));
  const events: HistoryItem[] = source.events.map((event) => ({
    id: `ws-evento-${event.id}`,
    day: event.date,
    dayLabel: formatDayLabelBR(event.date),
    time: event.start,
    kind: "evento",
    text: `Evento "${event.title}", até as ${formatClockBR(event.end)}`,
    area: event.kind || "Calendário",
  }));
  const notes: HistoryItem[] = source.notes.map((note) => ({
    id: `ws-nota-${note.id}`,
    day: note.updatedAt,
    dayLabel: formatDayLabelBR(note.updatedAt),
    time: "",
    kind: "estudo",
    text: `Atualizou a nota "${note.title}"`,
    area: note.notebook || "Estudo e notas",
  }));
  return [...tasks, ...sessions, ...events, ...notes];
}

/**
 * Junta as atividades que já existiam com as linhas do espaço pessoal, do dia mais novo
 * para o mais antigo. Dentro de um dia, as que têm hora vêm primeiro (da mais tarde para
 * a mais cedo) e as sem hora vêm depois. Quando um dia já tem título nas atividades
 * antigas (ex.: "Hoje · domingo, 20"), esse título vale para o dia inteiro.
 */
export function mergeHistory(
  activities: readonly HistoryItem[],
  extra: readonly HistoryItem[],
): HistoryItem[] {
  const labels = new Map<string, string>();
  for (const activity of activities) {
    if (!labels.has(activity.day)) labels.set(activity.day, activity.dayLabel);
  }
  return [...activities, ...extra]
    .map((item, index) => ({ item, index }))
    .sort(
      (a, b) =>
        b.item.day.localeCompare(a.item.day) ||
        b.item.time.localeCompare(a.item.time) ||
        a.index - b.index,
    )
    .map(({ item }) => ({ ...item, dayLabel: labels.get(item.day) ?? item.dayLabel }));
}

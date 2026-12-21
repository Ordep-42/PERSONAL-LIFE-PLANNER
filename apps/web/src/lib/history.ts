import type { Activity, ActivityKind } from "@planner/shared/schemas/activity";

/** Filtros do Histórico. "tudo" mostra todos os tipos. */
export type HistoryFilter = "tudo" | ActivityKind;

export const HISTORY_FILTERS: readonly { id: HistoryFilter; label: string }[] = [
  { id: "tudo", label: "Tudo" },
  { id: "tarefa", label: "Tarefas" },
  { id: "estudo", label: "Estudo" },
  { id: "foco", label: "Foco" },
  { id: "habito", label: "Hábitos" },
  { id: "arquivo", label: "Arquivos" },
];

export type ActivityGroup = { day: string; dayLabel: string; items: Activity[] };

/** Deixa só as atividades do tipo escolhido. */
export function filterActivities(
  activities: readonly Activity[],
  filter: HistoryFilter,
): Activity[] {
  return activities.filter((activity) => filter === "tudo" || activity.kind === filter);
}

/**
 * Agrupa por dia, mantendo a ordem em que as atividades chegaram
 * (a lista já vem do mais novo para o mais antigo). Dias sem atividade não aparecem.
 */
export function groupActivitiesByDay(activities: readonly Activity[]): ActivityGroup[] {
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

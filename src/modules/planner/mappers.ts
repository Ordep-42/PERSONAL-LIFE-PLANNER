export type TaskPriority = "low" | "medium" | "high";
export type TaskStatus = "todo" | "in_progress" | "done";
export type ProjectStatus = "planned" | "in_progress" | "paused" | "done";
export type HabitFrequency = "daily" | "weekdays" | "weekly" | "custom";
export type AssessmentKind =
  "exam" | "assignment" | "seminar" | "list" | "project" | "makeup";
export type AutomationTrigger = "task_due" | "task_complete" | "habit_check";
export type AutomationAction = "notify" | "create_task";
export type ReminderChannel = "app" | "browser";
export type AnnotationKind = "comment" | "highlight";
export type DocSource = "file" | "link";
export type Theme = "light" | "dark" | "system";
export type Density = "comfortable" | "compact";
export type Palette =
  "forest" | "sage" | "ocean" | "clay" | "ametyst" | "custom";
export type WeekStart = "monday" | "sunday";

const priorityLabels: Record<TaskPriority, string> = {
  high: "Alta",
  medium: "Média",
  low: "Baixa",
};

const taskStatusLabels: Record<TaskStatus, string> = {
  todo: "Não iniciada",
  in_progress: "Em andamento",
  done: "Concluída",
};

const projectStatusLabels: Record<ProjectStatus, string> = {
  planned: "Planejado",
  in_progress: "Em andamento",
  paused: "Pausado",
  done: "Concluído",
};

const habitFrequencyLabels: Record<HabitFrequency, string> = {
  daily: "Diário",
  weekdays: "Dias úteis",
  weekly: "Semanal",
  custom: "Personalizada",
};

const assessmentKindLabels: Record<AssessmentKind, string> = {
  exam: "Prova",
  assignment: "Trabalho",
  seminar: "Seminário",
  list: "Lista",
  project: "Projeto",
  makeup: "Recuperação",
};

const automationTriggerLabels: Record<
  AutomationTrigger,
  "task-due" | "task-complete" | "habit-check"
> = {
  task_due: "task-due",
  task_complete: "task-complete",
  habit_check: "habit-check",
};

const automationActionLabels: Record<
  AutomationAction,
  "notify" | "create-task"
> = {
  notify: "notify",
  create_task: "create-task",
};

function reverseMap<T extends string>(
  map: Record<string, T>,
): (label: string) => T {
  return (label: string) => {
    const value = map[label];
    if (!value) {
      throw new Error(`Valor inválido: ${label}`);
    }
    return value;
  };
}

export const labelForPriority = (value: TaskPriority) => priorityLabels[value];
export const priorityFromLabel = reverseMap<TaskPriority>({
  Alta: "high",
  Média: "medium",
  Baixa: "low",
});

export const labelForTaskStatus = (value: TaskStatus) =>
  taskStatusLabels[value];
export const taskStatusFromLabel = reverseMap<TaskStatus>({
  "Não iniciada": "todo",
  "Em andamento": "in_progress",
  Concluída: "done",
});

export const labelForProjectStatus = (value: ProjectStatus) =>
  projectStatusLabels[value];
export const projectStatusFromLabel = reverseMap<ProjectStatus>({
  Planejado: "planned",
  "Em andamento": "in_progress",
  Pausado: "paused",
  Concluído: "done",
});

export const labelForHabitFrequency = (value: HabitFrequency) =>
  habitFrequencyLabels[value];
export const habitFrequencyFromLabel = reverseMap<HabitFrequency>({
  Diário: "daily",
  "Dias úteis": "weekdays",
  Semanal: "weekly",
  Personalizada: "custom",
});

export const labelForAssessmentKind = (value: AssessmentKind) =>
  assessmentKindLabels[value];
export const assessmentKindFromLabel = reverseMap<AssessmentKind>({
  Prova: "exam",
  Trabalho: "assignment",
  Seminário: "seminar",
  Lista: "list",
  Projeto: "project",
  Recuperação: "makeup",
});

export const labelForAutomationTrigger = (value: AutomationTrigger) =>
  automationTriggerLabels[value];
export const automationTriggerFromLabel = reverseMap<AutomationTrigger>({
  "task-due": "task_due",
  "task-complete": "task_complete",
  "habit-check": "habit_check",
});

export const labelForAutomationAction = (value: AutomationAction) =>
  automationActionLabels[value];
export const automationActionFromLabel = reverseMap<AutomationAction>({
  notify: "notify",
  "create-task": "create_task",
});

export const formatDateTime = (value: Date) =>
  new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(value);

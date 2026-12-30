import { z } from "zod";

import { canvasDocumentSchema } from "@/modules/canvas/schema";

export type ActionResult<T = void> =
  { ok: true; data: T } | { ok: false; error: string };

const title = z.string().trim().min(1, "Informe um título.").max(200);
const optionalText = z.string().max(5000);
const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Data deve estar no formato YYYY-MM-DD.");
const timeString = z.string().regex(/^\d{2}:\d{2}$/, "Horário inválido.");
const tags = z.array(z.string().trim().min(1).max(50)).max(20);
const priority = z.enum(["Alta", "Média", "Baixa"]);
const taskStatus = z.enum(["Não iniciada", "Em andamento", "Concluída"]);
const projectStatus = z.enum([
  "Planejado",
  "Em andamento",
  "Pausado",
  "Concluído",
]);
const habitFrequency = z.enum([
  "Diário",
  "Dias úteis",
  "Semanal",
  "Personalizada",
]);
const assessmentKind = z.enum([
  "Prova",
  "Trabalho",
  "Seminário",
  "Lista",
  "Projeto",
  "Recuperação",
]);
const automationTrigger = z.enum(["task-due", "task-complete", "habit-check"]);
const automationAction = z.enum(["notify", "create-task"]);
const reminderChannel = z.enum(["app", "browser"]);
const annotationKind = z.enum(["comment", "highlight"]);
const docSource = z.enum(["file", "link"]);

export const taskInputSchema = z.object({
  title,
  description: optionalText,
  category: z.string().trim().min(1).max(80),
  date: dateString,
  priority,
  project: z.string().max(200),
  tags,
  estimate: z.number().int().min(0).max(100_000),
});

export const eventInputSchema = z.object({
  title,
  date: dateString,
  time: timeString,
  endTime: timeString,
  kind: z.string().trim().min(1).max(80),
  description: optionalText,
  location: z.string().max(300),
  tags,
});

export const projectInputSchema = z.object({
  name: title,
  description: optionalText,
  deadline: z.union([dateString, z.literal("")]),
});

export const noteInputSchema = z.object({
  title,
  body: optionalText,
  tag: z.string().trim().min(1).max(80),
  notebook: z.string().trim().min(1).max(80),
  project: z.string().max(200).optional(),
  canvasData: canvasDocumentSchema.nullable().optional(),
});

export const updateNoteInputSchema = noteInputSchema.extend({
  id: z.uuid(),
});

export const saveCanvasNoteInputSchema = z.object({
  id: z.uuid().optional(),
  title: z.string().trim().min(1, "Informe um título.").max(200),
  tag: z.string().trim().min(1).max(80),
  notebook: z.string().trim().min(1).max(80),
  project: z.string().max(200).optional(),
  canvasData: canvasDocumentSchema,
});

export const goalInputSchema = z.object({
  title,
  why: optionalText,
  target: z.string().trim().min(1).max(120),
});

export const habitInputSchema = z.object({
  name: title,
  frequency: habitFrequency,
});

export const studyInputSchema = z.object({
  title,
  subject: z.string().trim().min(1).max(120),
  kind: z.string().trim().min(1).max(80),
  date: dateString,
  minutes: z.number().int().min(0).max(10_000),
});

export const reminderInputSchema = z.object({
  title,
  due: z.string().refine((value) => !Number.isNaN(Date.parse(value)), {
    message: "Data/hora inválida.",
  }),
});

export const linkDocInputSchema = z.object({
  title: z.string().trim().max(200),
  url: z
    .url("Informe uma URL válida.")
    .refine(
      (value) => value.startsWith("http://") || value.startsWith("https://"),
      "A URL deve começar com http:// ou https://.",
    ),
});

export const automationInputSchema = z.object({
  name: title,
});

export const folderNameSchema = z.string().trim().min(1).max(80);

export const preferencePatchSchema = z
  .object({
    theme: z.enum(["light", "dark", "system"]),
    density: z.enum(["comfortable", "compact"]),
    font: z.string().trim().min(1).max(100),
    weekStart: z.enum(["monday", "sunday"]),
    fontSize: z.number().int().min(10).max(32),
    palette: z.enum(["forest", "sage", "ocean", "clay", "ametyst", "custom"]),
    customPrimary: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    customAccent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  })
  .partial();

export const integrationSettingsSchema = z.object({
  apiBaseUrl: z.string().max(500),
  aiProvider: z.string().trim().min(1).max(100),
  model: z.string().trim().max(200),
  authMode: z.string().trim().min(1).max(50),
  syncEnabled: z.boolean(),
});

export const entityKeySchema = z.enum([
  "tasks",
  "projects",
  "notes",
  "goals",
  "habits",
  "studies",
  "events",
  "docs",
  "reminders",
  "annotations",
  "automations",
]);

export type TaskInput = z.infer<typeof taskInputSchema>;
export type EventInput = z.infer<typeof eventInputSchema>;
export type ProjectInput = z.infer<typeof projectInputSchema>;
export type NoteInput = z.infer<typeof noteInputSchema>;
export type UpdateNoteInput = z.infer<typeof updateNoteInputSchema>;
export type SaveCanvasNoteInput = z.infer<typeof saveCanvasNoteInputSchema>;
export type GoalInput = z.infer<typeof goalInputSchema>;
export type HabitInput = z.infer<typeof habitInputSchema>;
export type StudyInput = z.infer<typeof studyInputSchema>;
export type ReminderInput = z.infer<typeof reminderInputSchema>;
export type LinkDocInput = z.infer<typeof linkDocInputSchema>;
export type AutomationInput = z.infer<typeof automationInputSchema>;
export type PreferencePatch = z.infer<typeof preferencePatchSchema>;
export type IntegrationSettingsInput = z.infer<
  typeof integrationSettingsSchema
>;
export type EntityKeyInput = z.infer<typeof entityKeySchema>;

// ---------- Backup (v4) ----------

const taskBackupSchema = taskInputSchema.extend({
  id: z.string().min(1),
  done: z.boolean(),
  status: taskStatus,
  actual: z.number().int().min(0),
});

const projectBackupSchema = z.object({
  id: z.string().min(1),
  name: title,
  description: optionalText,
  color: z.string().max(50),
  progress: z.number().int().min(0).max(100),
  status: projectStatus,
  deadline: z.string(),
});

const noteBackupSchema = noteInputSchema.extend({
  id: z.string().min(1),
  updated: z.string(),
});

const goalBackupSchema = goalInputSchema.extend({
  id: z.string().min(1),
  progress: z.number().int().min(0).max(100),
});

const habitBackupSchema = z.object({
  id: z.string().min(1),
  name: title,
  frequency: habitFrequency,
  streak: z.number().int().min(0),
  checked: z.boolean(),
  target: z.number().int().min(1),
  unit: z.string().max(40),
});

const studyBackupSchema = studyInputSchema.extend({
  id: z.string().min(1),
  done: z.boolean(),
});

const eventBackupSchema = eventInputSchema.extend({
  id: z.string().min(1),
  allDay: z.boolean(),
});

const docBackupSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().max(300),
  type: z.string().max(120),
  size: z.number().int().min(0),
  added: z.string(),
  tags,
  folder: z.string().max(80),
  source: docSource,
  url: z.string().optional(),
});

const reminderBackupSchema = z.object({
  id: z.string().min(1),
  title,
  due: z.string(),
  done: z.boolean(),
  channel: reminderChannel,
});

const annotationBackupSchema = z.object({
  id: z.string().min(1),
  docId: z.string().min(1),
  page: z.number().int().min(1),
  text: z.string().max(10_000),
  created: z.string(),
  kind: annotationKind,
});

const automationBackupSchema = z.object({
  id: z.string().min(1),
  name: title,
  trigger: automationTrigger,
  action: automationAction,
  enabled: z.boolean(),
});

const courseBackupSchema = z.object({
  id: z.string().min(1),
  name: title,
  code: z.string().max(80),
  teacher: z.string().max(120),
  period: z.string().max(80),
});

const assessmentBackupSchema = z.object({
  id: z.string().min(1),
  title,
  courseId: z.string().min(1),
  date: dateString,
  kind: assessmentKind,
  weight: z.number().min(0),
  grade: z.number().nullable(),
});

export const backupSchema = z.object({
  format: z.literal("personal-life-planner-backup"),
  version: z.literal(4),
  exportedAt: z.string(),
  data: z.object({
    tasks: z.array(taskBackupSchema),
    projects: z.array(projectBackupSchema),
    notes: z.array(noteBackupSchema),
    goals: z.array(goalBackupSchema),
    habits: z.array(habitBackupSchema),
    studies: z.array(studyBackupSchema),
    events: z.array(eventBackupSchema),
    docs: z.array(docBackupSchema),
    reminders: z.array(reminderBackupSchema),
    annotations: z.array(annotationBackupSchema),
    automations: z.array(automationBackupSchema),
    folders: z.array(folderNameSchema),
    preferences: preferencePatchSchema,
    readingPositions: z.record(z.string(), z.number().int().min(1)),
  }),
  academic: z.object({
    courses: z.array(courseBackupSchema),
    assessments: z.array(assessmentBackupSchema),
  }),
  integration: integrationSettingsSchema,
  files: z.array(
    z.object({
      id: z.string().min(1),
      data: z.string(),
      type: z.string().max(120),
    }),
  ),
});

export type BackupData = z.infer<typeof backupSchema>;

export type SearchResult = {
  id: string;
  type: string;
  title: string;
  detail: string;
  href: string;
};

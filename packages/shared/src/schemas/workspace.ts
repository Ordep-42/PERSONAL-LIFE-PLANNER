import { z } from "zod";
import { clockTimeSchema } from "./event";

/**
 * Dados do "espaço pessoal": tudo o que a pessoa cria e que fica salvo no navegador.
 *
 * Origem: estes registros vieram do app do grupo (repositório PERSONAL-LIFE-PLANNER, versão V3),
 * que guardava tarefas, lembretes, metas, sessões de estudo e arquivos no navegador.
 * Aqui eles ganham um formato validado por Zod. Na Fase 2 cada lista vira uma tabela no banco.
 */

/** Data no formato AAAA-MM-DD. */
export const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use uma data válida.");

/** Data e hora local no formato AAAA-MM-DDTHH:MM. */
export const localDateTimeSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/, "Use uma data e uma hora válidas.");

export const prioritySchema = z.enum(["alta", "media", "baixa"]);
export type Priority = z.infer<typeof prioritySchema>;

export const PRIORITY_LABEL: Record<Priority, string> = {
  alta: "Alta",
  media: "Média",
  baixa: "Baixa",
};

/** Tarefa pessoal (tela Tarefas) ou captura rápida (Caixa de entrada). */
export const personalTaskSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Escreva o título."),
  description: z.string(),
  /** `true` = está na Caixa de entrada, ainda sem categoria. */
  inbox: z.boolean(),
  category: z.string(),
  priority: prioritySchema,
  date: isoDateSchema,
  done: z.boolean(),
  /** Estimativa em minutos. `null` = não informada. */
  estimateMinutes: z.number().int().positive().nullable(),
  /** Nome do projeto relacionado. Vazio = nenhum. */
  project: z.string(),
  tags: z.array(z.string()),
});
export type PersonalTask = z.infer<typeof personalTaskSchema>;

/** Lembrete da Central de notificações. */
export const reminderSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Escreva o título."),
  due: localDateTimeSchema,
  done: z.boolean(),
  /** `true` depois que o navegador já mostrou o aviso deste lembrete. */
  notified: z.boolean(),
});
export type Reminder = z.infer<typeof reminderSchema>;

/**
 * Regra de automação local. Só existe um modelo, igual ao do app do grupo:
 * "se houver tarefa com prazo hoje, criar um lembrete".
 */
export const automationSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Escreva o nome da regra."),
  trigger: z.literal("tarefa-vence-hoje"),
  action: z.literal("criar-lembrete"),
  enabled: z.boolean(),
});
export type Automation = z.infer<typeof automationSchema>;

/** Meta criada pela pessoa, com progresso ajustado à mão. */
export const personalGoalSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Escreva o título."),
  /** Motivo da meta. */
  why: z.string(),
  /** Indicador de sucesso. Ex.: "Qualificação aprovada". */
  target: z.string(),
  progress: z.number().int().min(0).max(100),
});
export type PersonalGoal = z.infer<typeof personalGoalSchema>;

/** Hábito criado pela pessoa. Sem sequência (streak): só as marcações da semana. */
export const habitFrequencySchema = z.enum(["diario", "dias-uteis", "semanal", "personalizada"]);
export type HabitFrequency = z.infer<typeof habitFrequencySchema>;

export const HABIT_FREQUENCY_LABEL: Record<HabitFrequency, string> = {
  diario: "Todo dia",
  "dias-uteis": "Dias úteis",
  semanal: "Uma vez por semana",
  personalizada: "Personalizada",
};

export const userHabitSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Escreva o nome do hábito."),
  frequency: habitFrequencySchema,
  /** Um valor por dia da semana, de segunda (posição 0) a domingo (posição 6). */
  checks: z.array(z.boolean()).length(7),
});
export type UserHabit = z.infer<typeof userHabitSchema>;

/** Sessão de estudo planejada ou feita. */
export const studySessionSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Escreva o título."),
  subject: z.string(),
  /** Tipo. Ex.: "Leitura", "Exercícios", "Revisão". */
  kind: z.string(),
  date: isoDateSchema,
  minutes: z.number().int().positive(),
  done: z.boolean(),
});
export type StudySession = z.infer<typeof studySessionSchema>;

/** Evento criado pela pessoa no Calendário. */
export const userEventSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Escreva o título."),
  description: z.string(),
  date: isoDateSchema,
  start: clockTimeSchema,
  end: clockTimeSchema,
  location: z.string(),
  /** Tipo em texto livre. Ex.: "Reunião", "Aula". */
  kind: z.string(),
});
export type UserEvent = z.infer<typeof userEventSchema>;

/** Projeto simples criado pela pessoa (cartão com progresso). */
export const userProjectSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Escreva o nome do projeto."),
  description: z.string(),
  status: z.string(),
  deadline: isoDateSchema,
  progress: z.number().int().min(0).max(100),
});
export type UserProject = z.infer<typeof userProjectSchema>;

/** Nota de texto simples, organizada por caderno e etiqueta. */
export const userNoteSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Escreva o título."),
  body: z.string(),
  notebook: z.string(),
  tag: z.string(),
  /** Data da última alteração, AAAA-MM-DD. */
  updatedAt: isoDateSchema,
});
export type UserNote = z.infer<typeof userNoteSchema>;

/**
 * Item que a pessoa colocou na Biblioteca: um arquivo (guardado no IndexedDB do navegador,
 * com o mesmo `id`) ou um link.
 */
export const libraryFileSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Escreva o nome."),
  /** Tipo do arquivo (ex.: "application/pdf") ou "LINK". */
  type: z.string(),
  /** Tamanho em bytes. 0 para link. */
  size: z.number().int().nonnegative(),
  /** Data em que entrou, AAAA-MM-DD. */
  addedAt: isoDateSchema,
  tags: z.array(z.string()),
  folder: z.string(),
  source: z.enum(["arquivo", "link"]),
  url: z.string().optional(),
});
export type LibraryFile = z.infer<typeof libraryFileSchema>;

/** Comentário escrito sobre uma página de um material. */
export const pageCommentSchema = z.object({
  id: z.string(),
  /** Id do material (da Biblioteca de exemplo ou de um arquivo enviado). */
  docId: z.string(),
  page: z.number().int().positive(),
  text: z.string().min(1, "Escreva o comentário."),
  createdAt: isoDateSchema,
});
export type PageComment = z.infer<typeof pageCommentSchema>;

/** Disciplina cadastrada pela pessoa. */
export const userCourseSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Escreva o nome da disciplina."),
  code: z.string(),
  teacher: z.string(),
  period: z.string(),
});
export type UserCourse = z.infer<typeof userCourseSchema>;

export const assessmentKindSchema = z.enum([
  "prova",
  "trabalho",
  "seminario",
  "lista",
  "projeto",
  "recuperacao",
]);
export type AssessmentKind = z.infer<typeof assessmentKindSchema>;

export const ASSESSMENT_KIND_LABEL: Record<AssessmentKind, string> = {
  prova: "Prova",
  trabalho: "Trabalho",
  seminario: "Seminário",
  lista: "Lista",
  projeto: "Projeto",
  recuperacao: "Recuperação",
};

/** Avaliação com peso e nota (de 0 a 10). */
export const userAssessmentSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Escreva o título."),
  courseId: z.string().min(1, "Escolha a disciplina."),
  kind: assessmentKindSchema,
  date: isoDateSchema,
  weight: z.number().positive("O peso precisa ser maior que zero."),
  /** `null` = nota ainda não lançada. */
  grade: z.number().min(0).max(10).nullable(),
});
export type UserAssessment = z.infer<typeof userAssessmentSchema>;

/**
 * Configuração da conexão com a IA e com o servidor.
 * A chave da API NÃO faz parte deste formato: ela nunca é salva.
 */
export const integrationSettingsSchema = z.object({
  /** Endereço base de uma API compatível com "chat completions" (ex.: o Ollama do grupo). */
  aiBaseUrl: z.string(),
  aiModel: z.string(),
  /** Preferência registrada: sincronizar quando o servidor existir. Não inicia nada sozinha. */
  syncEnabled: z.boolean(),
});
export type IntegrationSettings = z.infer<typeof integrationSettingsSchema>;

/** Tudo o que fica salvo no navegador e entra no backup. */
export const workspaceDataSchema = z.object({
  tasks: z.array(personalTaskSchema),
  reminders: z.array(reminderSchema),
  automations: z.array(automationSchema),
  goals: z.array(personalGoalSchema),
  habits: z.array(userHabitSchema),
  studySessions: z.array(studySessionSchema),
  events: z.array(userEventSchema),
  projects: z.array(userProjectSchema),
  notes: z.array(userNoteSchema),
  files: z.array(libraryFileSchema),
  comments: z.array(pageCommentSchema),
  courses: z.array(userCourseSchema),
  assessments: z.array(userAssessmentSchema),
  /** Pastas da Biblioteca. */
  folders: z.array(z.string()),
  /** Última página lida de cada material (id do material → número da página). */
  readingPositions: z.record(z.string(), z.number().int().positive()),
  integration: integrationSettingsSchema,
});
export type WorkspaceData = z.infer<typeof workspaceDataSchema>;

/** Arquivo de backup exportado em Configurações. */
export const backupFileSchema = z.object({
  format: z.literal("personal-life-planner-backup"),
  version: z.literal(4),
  exportedAt: z.string(),
  data: workspaceDataSchema,
  /** Arquivos da Biblioteca, em base64. */
  files: z.array(z.object({ id: z.string(), type: z.string(), data: z.string() })),
});
export type BackupFile = z.infer<typeof backupFileSchema>;

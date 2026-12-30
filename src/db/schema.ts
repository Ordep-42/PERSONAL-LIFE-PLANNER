import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  customType,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import type { AdapterAccountType } from "next-auth/adapters";

import type { CanvasDocument } from "@/modules/canvas/types";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});

function idColumn() {
  return uuid("id").primaryKey().defaultRandom();
}

function timestamps() {
  return {
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  };
}

const emptyTags = sql`'{}'::text[]`;

// ============================================================
// AUTH.JS (compatível com @auth/drizzle-adapter)
// ============================================================

export const users = pgTable("users", {
  id: idColumn(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: timestamp("email_verified", { mode: "date" }),
  image: text("image"),
  passwordHash: text("password_hash"),
  ...timestamps(),
});

export const accounts = pgTable(
  "accounts",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (t) => [
    primaryKey({ columns: [t.provider, t.providerAccountId] }),
    index("accounts_user_id_idx").on(t.userId),
  ],
);

export const sessions = pgTable(
  "sessions",
  {
    sessionToken: text("session_token").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (t) => [index("sessions_user_id_idx").on(t.userId)],
);

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.identifier, t.token] })],
);

// ============================================================
// ENUMS DE DOMÍNIO
// ============================================================

export const themeEnum = pgEnum("theme", ["light", "dark", "system"]);
export const densityEnum = pgEnum("density", ["comfortable", "compact"]);
export const paletteEnum = pgEnum("palette", [
  "forest",
  "sage",
  "ocean",
  "clay",
  "ametyst",
  "custom",
]);
export const weekStartEnum = pgEnum("week_start", ["monday", "sunday"]);

export const taskPriorityEnum = pgEnum("task_priority", [
  "low",
  "medium",
  "high",
]);
export const taskStatusEnum = pgEnum("task_status", [
  "todo",
  "in_progress",
  "done",
]);
export const projectStatusEnum = pgEnum("project_status", [
  "planned",
  "in_progress",
  "paused",
  "done",
]);
export const habitFrequencyEnum = pgEnum("habit_frequency", [
  "daily",
  "weekdays",
  "weekly",
  "custom",
]);
export const assessmentKindEnum = pgEnum("assessment_kind", [
  "exam",
  "assignment",
  "seminar",
  "list",
  "project",
  "makeup",
]);
export const docSourceEnum = pgEnum("doc_source", ["file", "link"]);
export const reminderChannelEnum = pgEnum("reminder_channel", [
  "app",
  "browser",
]);
export const annotationKindEnum = pgEnum("annotation_kind", [
  "comment",
  "highlight",
]);
export const automationTriggerEnum = pgEnum("automation_trigger", [
  "task_due",
  "task_complete",
  "habit_check",
]);
export const automationActionEnum = pgEnum("automation_action", [
  "notify",
  "create_task",
]);
export const inboxItemKindEnum = pgEnum("inbox_item_kind", [
  "note",
  "text",
  "link",
  "image",
  "file",
]);
export const inboxItemStatusEnum = pgEnum("inbox_item_status", [
  "pending",
  "organized",
  "discarded",
]);

// ============================================================
// PREFERÊNCIAS E CONFIGURAÇÕES (1:1 com usuário)
// ============================================================

export const preferences = pgTable("preferences", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  theme: themeEnum("theme").notNull().default("light"),
  density: densityEnum("density").notNull().default("comfortable"),
  font: text("font").notNull().default("Inter"),
  fontSize: integer("font_size").notNull().default(14),
  weekStart: weekStartEnum("week_start").notNull().default("monday"),
  palette: paletteEnum("palette").notNull().default("forest"),
  customPrimary: text("custom_primary").notNull().default("#31563c"),
  customAccent: text("custom_accent").notNull().default("#e9f1e9"),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const integrationSettings = pgTable("integration_settings", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  apiBaseUrl: text("api_base_url").notNull().default(""),
  aiProvider: text("ai_provider").notNull().default("openai-compatible"),
  model: text("model").notNull().default(""),
  authMode: text("auth_mode").notNull().default("backend"),
  syncEnabled: boolean("sync_enabled").notNull().default(false),
  ...timestamps(),
});

// ============================================================
// BIBLIOTECA E PASTAS
// ============================================================

export const folders = pgTable(
  "folders",
  {
    id: idColumn(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    ...timestamps(),
  },
  (t) => [unique("folders_user_id_name_unique").on(t.userId, t.name)],
);

export const docs = pgTable(
  "docs",
  {
    id: idColumn(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    type: text("type").notNull(),
    size: integer("size").notNull().default(0),
    tags: text("tags").array().notNull().default(emptyTags),
    folderId: uuid("folder_id").references(() => folders.id, {
      onDelete: "set null",
    }),
    source: docSourceEnum("source").notNull().default("file"),
    url: text("url"),
    ...timestamps(),
  },
  (t) => [
    index("docs_user_folder_idx").on(t.userId, t.folderId),
    index("docs_folder_id_idx").on(t.folderId),
    check("docs_size_check", sql`${t.size} >= 0`),
  ],
);

export const docBlobs = pgTable("doc_blobs", {
  docId: uuid("doc_id")
    .primaryKey()
    .references(() => docs.id, { onDelete: "cascade" }),
  data: bytea("data").notNull(),
});

// ============================================================
// PROJETOS
// ============================================================

export const projects = pgTable(
  "projects",
  {
    id: idColumn(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    color: text("color").notNull().default("#78977d"),
    progress: integer("progress").notNull().default(0),
    status: projectStatusEnum("status").notNull().default("in_progress"),
    deadline: date("deadline", { mode: "string" }),
    ...timestamps(),
  },
  (t) => [
    index("projects_user_id_idx").on(t.userId),
    check("projects_progress_check", sql`${t.progress} BETWEEN 0 AND 100`),
  ],
);

// ============================================================
// TAREFAS
// ============================================================

export const tasks = pgTable(
  "tasks",
  {
    id: idColumn(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    category: text("category").notNull().default("Pessoal"),
    date: date("date", { mode: "string" }).notNull(),
    priority: taskPriorityEnum("priority").notNull().default("medium"),
    done: boolean("done").notNull().default(false),
    projectId: uuid("project_id").references(() => projects.id, {
      onDelete: "set null",
    }),
    tags: text("tags").array().notNull().default(emptyTags),
    status: taskStatusEnum("status").notNull().default("todo"),
    estimate: integer("estimate").notNull().default(0),
    actual: integer("actual").notNull().default(0),
    ...timestamps(),
  },
  (t) => [
    index("tasks_user_date_idx").on(t.userId, t.date),
    index("tasks_user_done_idx").on(t.userId, t.done),
    index("tasks_project_id_idx").on(t.projectId),
  ],
);

// ============================================================
// NOTAS, METAS, HÁBITOS, ESTUDOS
// ============================================================

export const notes = pgTable(
  "notes",
  {
    id: idColumn(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    body: text("body").notNull().default(""),
    tag: text("tag").notNull().default("Geral"),
    notebook: text("notebook").notNull().default("Pessoal"),
    projectId: uuid("project_id").references(() => projects.id, {
      onDelete: "set null",
    }),
    canvasData: jsonb("canvas_data").$type<CanvasDocument | null>(),
    ...timestamps(),
  },
  (t) => [
    index("notes_user_id_idx").on(t.userId),
    index("notes_project_id_idx").on(t.projectId),
  ],
);

export const goals = pgTable(
  "goals",
  {
    id: idColumn(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    why: text("why").notNull().default(""),
    progress: integer("progress").notNull().default(0),
    target: text("target").notNull().default("A definir"),
    ...timestamps(),
  },
  (t) => [
    index("goals_user_id_idx").on(t.userId),
    check("goals_progress_check", sql`${t.progress} BETWEEN 0 AND 100`),
  ],
);

export const habits = pgTable(
  "habits",
  {
    id: idColumn(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    frequency: habitFrequencyEnum("frequency").notNull().default("daily"),
    streak: integer("streak").notNull().default(0),
    checked: boolean("checked").notNull().default(false),
    target: integer("target").notNull().default(1),
    unit: text("unit").notNull().default("vez"),
    ...timestamps(),
  },
  (t) => [
    index("habits_user_id_idx").on(t.userId),
    check("habits_target_check", sql`${t.target} > 0`),
  ],
);

export const studies = pgTable(
  "studies",
  {
    id: idColumn(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    subject: text("subject").notNull().default(""),
    kind: text("kind").notNull().default("Estudo"),
    date: date("date", { mode: "string" }).notNull(),
    minutes: integer("minutes").notNull().default(0),
    done: boolean("done").notNull().default(false),
    ...timestamps(),
  },
  (t) => [index("studies_user_date_idx").on(t.userId, t.date)],
);

// ============================================================
// CALENDÁRIO
// ============================================================

export const events = pgTable(
  "events",
  {
    id: idColumn(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    date: date("date", { mode: "string" }).notNull(),
    startTime: text("start_time").notNull().default("09:00"),
    endTime: text("end_time").notNull().default("10:00"),
    kind: text("kind").notNull().default("Estudo"),
    description: text("description").notNull().default(""),
    allDay: boolean("all_day").notNull().default(false),
    location: text("location").notNull().default(""),
    tags: text("tags").array().notNull().default(emptyTags),
    ...timestamps(),
  },
  (t) => [index("events_user_date_idx").on(t.userId, t.date)],
);

// ============================================================
// LEMBRETES, ANOTAÇÕES, AUTOMAÇÕES
// ============================================================

export const reminders = pgTable(
  "reminders",
  {
    id: idColumn(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    due: timestamp("due", { withTimezone: true, mode: "date" }).notNull(),
    done: boolean("done").notNull().default(false),
    channel: reminderChannelEnum("channel").notNull().default("app"),
    ...timestamps(),
  },
  (t) => [index("reminders_user_due_idx").on(t.userId, t.done, t.due)],
);

export const annotations = pgTable(
  "annotations",
  {
    id: idColumn(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    docId: uuid("doc_id")
      .notNull()
      .references(() => docs.id, { onDelete: "cascade" }),
    page: integer("page").notNull().default(1),
    text: text("text").notNull(),
    kind: annotationKindEnum("kind").notNull().default("comment"),
    ...timestamps(),
  },
  (t) => [
    index("annotations_user_doc_idx").on(t.userId, t.docId),
    index("annotations_doc_id_idx").on(t.docId),
  ],
);

export const automations = pgTable(
  "automations",
  {
    id: idColumn(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    trigger: automationTriggerEnum("trigger").notNull().default("task_due"),
    action: automationActionEnum("action").notNull().default("notify"),
    enabled: boolean("enabled").notNull().default(true),
    ...timestamps(),
  },
  (t) => [index("automations_user_id_idx").on(t.userId)],
);

// ============================================================
// POSIÇÃO DE LEITURA
// ============================================================

export const readingPositions = pgTable(
  "reading_positions",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    docId: uuid("doc_id")
      .notNull()
      .references(() => docs.id, { onDelete: "cascade" }),
    page: integer("page").notNull().default(1),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.docId] }),
    index("reading_positions_doc_id_idx").on(t.docId),
  ],
);

// ============================================================
// ACADÊMICO
// ============================================================

export const academicCourses = pgTable(
  "academic_courses",
  {
    id: idColumn(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    code: text("code").notNull().default(""),
    teacher: text("teacher").notNull().default(""),
    period: text("period").notNull().default(""),
    ...timestamps(),
  },
  (t) => [index("academic_courses_user_id_idx").on(t.userId)],
);

export const academicAssessments = pgTable(
  "academic_assessments",
  {
    id: idColumn(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    courseId: uuid("course_id")
      .notNull()
      .references(() => academicCourses.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    date: date("date", { mode: "string" }).notNull(),
    kind: assessmentKindEnum("kind").notNull().default("exam"),
    weight: numeric("weight", { precision: 5, scale: 2, mode: "number" })
      .notNull()
      .default(1),
    grade: numeric("grade", { precision: 5, scale: 2, mode: "number" }),
    ...timestamps(),
  },
  (t) => [
    index("academic_assessments_user_date_idx").on(t.userId, t.date),
    index("academic_assessments_course_id_idx").on(t.courseId),
    check("academic_assessments_weight_check", sql`${t.weight} > 0`),
  ],
);

// ============================================================
// CAIXA DE ENTRADA (CAPTURA UNIVERSAL / TRIAGEM)
// ============================================================

export const inboxItems = pgTable(
  "inbox_items",
  {
    id: idColumn(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: inboxItemKindEnum("kind").notNull(),
    status: inboxItemStatusEnum("status").notNull().default("pending"),
    title: text("title").notNull(),
    content: text("content").notNull().default(""),
    url: text("url"),
    noteId: uuid("note_id").references(() => notes.id, {
      onDelete: "set null",
    }),
    docId: uuid("doc_id").references(() => docs.id, {
      onDelete: "set null",
    }),
    destination: text("destination"),
    destinationId: uuid("destination_id"),
    organizedAt: timestamp("organized_at", {
      withTimezone: true,
      mode: "date",
    }),
    discardedAt: timestamp("discarded_at", {
      withTimezone: true,
      mode: "date",
    }),
    ...timestamps(),
  },
  (t) => [
    index("inbox_items_user_status_idx").on(t.userId, t.status),
    index("inbox_items_note_id_idx").on(t.noteId),
    index("inbox_items_doc_id_idx").on(t.docId),
  ],
);

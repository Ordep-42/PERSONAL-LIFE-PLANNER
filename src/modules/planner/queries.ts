import "server-only";

import { and, asc, count, desc, eq, gte, lte, ne, sql } from "drizzle-orm";

import { db } from "@/db";
import {
  academicAssessments,
  academicCourses,
  annotations,
  automations,
  docs,
  events,
  folders,
  goals,
  habits,
  integrationSettings,
  notes,
  preferences,
  projects,
  readingPositions,
  reminders,
  studies,
  tasks,
  users,
} from "@/db/schema";
import { INBOX_NOTEBOOK } from "@/modules/canvas/types";
import { defaultIntegration, defaultPreference } from "@/modules/core/defaults";
import type {
  AcademicState,
  IntegrationSettings,
  Preference,
  State,
} from "@/modules/core/types";
import { today } from "@/modules/core/utils";

import {
  formatDateTime,
  labelForAssessmentKind,
  labelForAutomationAction,
  labelForAutomationTrigger,
  labelForHabitFrequency,
  labelForPriority,
  labelForProjectStatus,
  labelForTaskStatus,
} from "./mappers";

export type PlannerSnapshot = {
  data: State;
  academic: AcademicState;
  integration: IntegrationSettings;
};

function toPreference(row: typeof preferences.$inferSelect): Preference {
  return {
    theme: row.theme,
    density: row.density,
    font: row.font,
    weekStart: row.weekStart,
    fontSize: row.fontSize,
    palette: row.palette,
    customPrimary: row.customPrimary,
    customAccent: row.customAccent,
  };
}

export async function getAccountName(userId: string): Promise<string> {
  const [user] = await db
    .select({ name: users.name, email: users.email })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return user?.name ?? user?.email ?? "Você";
}

export async function getPlannerSnapshot(
  userId: string,
): Promise<PlannerSnapshot> {
  const [
    taskRows,
    projectRows,
    noteRows,
    goalRows,
    habitRows,
    studyRows,
    eventRows,
    docRows,
    reminderRows,
    annotationRows,
    automationRows,
    folderRows,
    preferenceRows,
    integrationRows,
    readingPositionRows,
    courseRows,
    assessmentRows,
  ] = await Promise.all([
    db
      .select()
      .from(tasks)
      .where(eq(tasks.userId, userId))
      .orderBy(desc(tasks.createdAt)),
    db
      .select()
      .from(projects)
      .where(eq(projects.userId, userId))
      .orderBy(desc(projects.createdAt)),
    db
      .select()
      .from(notes)
      .where(eq(notes.userId, userId))
      .orderBy(desc(notes.updatedAt)),
    db
      .select()
      .from(goals)
      .where(eq(goals.userId, userId))
      .orderBy(desc(goals.createdAt)),
    db
      .select()
      .from(habits)
      .where(eq(habits.userId, userId))
      .orderBy(desc(habits.createdAt)),
    db
      .select()
      .from(studies)
      .where(eq(studies.userId, userId))
      .orderBy(desc(studies.createdAt)),
    db
      .select()
      .from(events)
      .where(eq(events.userId, userId))
      .orderBy(desc(events.createdAt)),
    db
      .select()
      .from(docs)
      .where(eq(docs.userId, userId))
      .orderBy(desc(docs.createdAt)),
    db
      .select()
      .from(reminders)
      .where(eq(reminders.userId, userId))
      .orderBy(desc(reminders.createdAt)),
    db
      .select()
      .from(annotations)
      .where(eq(annotations.userId, userId))
      .orderBy(desc(annotations.createdAt)),
    db
      .select()
      .from(automations)
      .where(eq(automations.userId, userId))
      .orderBy(desc(automations.createdAt)),
    db
      .select()
      .from(folders)
      .where(eq(folders.userId, userId))
      .orderBy(asc(folders.name)),
    db
      .select()
      .from(preferences)
      .where(eq(preferences.userId, userId))
      .limit(1),
    db
      .select()
      .from(integrationSettings)
      .where(eq(integrationSettings.userId, userId))
      .limit(1),
    db
      .select()
      .from(readingPositions)
      .where(eq(readingPositions.userId, userId)),
    db
      .select()
      .from(academicCourses)
      .where(eq(academicCourses.userId, userId))
      .orderBy(desc(academicCourses.createdAt)),
    db
      .select()
      .from(academicAssessments)
      .where(eq(academicAssessments.userId, userId))
      .orderBy(desc(academicAssessments.createdAt)),
  ]);

  const projectNames = new Map(projectRows.map((row) => [row.id, row.name]));
  const folderNames = new Map(folderRows.map((row) => [row.id, row.name]));
  const preferenceRow = preferenceRows[0];
  const integrationRow = integrationRows[0];

  const readingPositionsMap: Record<string, number> = {};
  for (const row of readingPositionRows) {
    readingPositionsMap[row.docId] = row.page;
  }

  const data: State = {
    tasks: taskRows.map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category,
      date: row.date,
      priority: labelForPriority(row.priority),
      done: row.done,
      project: row.projectId ? (projectNames.get(row.projectId) ?? "") : "",
      tags: row.tags,
      status: labelForTaskStatus(row.status),
      estimate: row.estimate,
      actual: row.actual,
    })),
    projects: projectRows.map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description,
      color: row.color,
      progress: row.progress,
      status: labelForProjectStatus(row.status),
      deadline: row.deadline ?? "",
    })),
    notes: noteRows.map((row) => ({
      id: row.id,
      title: row.title,
      body: row.body,
      tag: row.tag,
      updated: formatDateTime(row.updatedAt),
      notebook: row.notebook,
    })),
    goals: goalRows.map((row) => ({
      id: row.id,
      title: row.title,
      why: row.why,
      progress: row.progress,
      target: row.target,
    })),
    habits: habitRows.map((row) => ({
      id: row.id,
      name: row.name,
      frequency: labelForHabitFrequency(row.frequency),
      streak: row.streak,
      checked: row.checked,
      target: row.target,
      unit: row.unit,
    })),
    studies: studyRows.map((row) => ({
      id: row.id,
      title: row.title,
      subject: row.subject,
      kind: row.kind,
      date: row.date,
      minutes: row.minutes,
      done: row.done,
    })),
    events: eventRows.map((row) => ({
      id: row.id,
      title: row.title,
      date: row.date,
      time: row.startTime,
      endTime: row.endTime,
      kind: row.kind,
      description: row.description,
      allDay: row.allDay,
      location: row.location,
      tags: row.tags,
    })),
    docs: docRows.map((row) => ({
      id: row.id,
      name: row.name,
      type: row.type,
      size: row.size,
      added: row.createdAt.toISOString(),
      tags: row.tags,
      folder: row.folderId
        ? (folderNames.get(row.folderId) ?? "Geral")
        : "Geral",
      source: row.source,
      url: row.url ?? undefined,
    })),
    reminders: reminderRows.map((row) => ({
      id: row.id,
      title: row.title,
      due: row.due.toISOString(),
      done: row.done,
      channel: row.channel,
    })),
    annotations: annotationRows.map((row) => ({
      id: row.id,
      docId: row.docId,
      page: row.page,
      text: row.text,
      created: row.createdAt.toISOString(),
      kind: row.kind,
    })),
    automations: automationRows.map((row) => ({
      id: row.id,
      name: row.name,
      trigger: labelForAutomationTrigger(row.trigger),
      action: labelForAutomationAction(row.action),
      enabled: row.enabled,
    })),
    folders: folderRows.map((row) => row.name),
    preferences: preferenceRow
      ? toPreference(preferenceRow)
      : { ...defaultPreference },
    readingPositions: readingPositionsMap,
  };

  const academic: AcademicState = {
    courses: courseRows.map((row) => ({
      id: row.id,
      name: row.name,
      code: row.code,
      teacher: row.teacher,
      period: row.period,
    })),
    assessments: assessmentRows.map((row) => ({
      id: row.id,
      title: row.title,
      courseId: row.courseId,
      date: row.date,
      kind: labelForAssessmentKind(row.kind),
      weight: row.weight,
      grade: row.grade,
    })),
  };

  const integration: IntegrationSettings = integrationRow
    ? {
        apiBaseUrl: integrationRow.apiBaseUrl,
        aiProvider: integrationRow.aiProvider,
        model: integrationRow.model,
        authMode: integrationRow.authMode,
        syncEnabled: integrationRow.syncEnabled,
      }
    : { ...defaultIntegration };

  return { data, academic, integration };
}

// ============================================================
// Queries por página (Server Components)
// ============================================================

export async function getPreferencesForUser(
  userId: string,
): Promise<Preference> {
  const [row] = await db
    .select()
    .from(preferences)
    .where(eq(preferences.userId, userId))
    .limit(1);
  return row ? toPreference(row) : { ...defaultPreference };
}

export async function getIntegrationForUser(
  userId: string,
): Promise<IntegrationSettings> {
  const [row] = await db
    .select()
    .from(integrationSettings)
    .where(eq(integrationSettings.userId, userId))
    .limit(1);
  return row
    ? {
        apiBaseUrl: row.apiBaseUrl,
        aiProvider: row.aiProvider,
        model: row.model,
        authMode: row.authMode,
        syncEnabled: row.syncEnabled,
      }
    : { ...defaultIntegration };
}

export async function getShellData(userId: string) {
  const [prefRows, taskCountRows, reminderCountRows] = await Promise.all([
    db
      .select()
      .from(preferences)
      .where(eq(preferences.userId, userId))
      .limit(1),
    db
      .select({ value: count() })
      .from(tasks)
      .where(and(eq(tasks.userId, userId), eq(tasks.done, false))),
    db
      .select({ value: count() })
      .from(reminders)
      .where(and(eq(reminders.userId, userId), eq(reminders.done, false))),
  ]);
  const prefRow = prefRows[0];
  return {
    preferences: prefRow ? toPreference(prefRow) : { ...defaultPreference },
    openTasks: Number(taskCountRows[0]?.value ?? 0),
    pendingReminders: Number(reminderCountRows[0]?.value ?? 0),
  };
}

export async function getTasksForUser(userId: string) {
  const [taskRows, projectRows] = await Promise.all([
    db
      .select()
      .from(tasks)
      .where(eq(tasks.userId, userId))
      .orderBy(desc(tasks.createdAt)),
    db
      .select({ id: projects.id, name: projects.name })
      .from(projects)
      .where(eq(projects.userId, userId)),
  ]);
  const projectNames = new Map(projectRows.map((row) => [row.id, row.name]));
  return {
    tasks: taskRows.map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category,
      date: row.date,
      priority: labelForPriority(row.priority),
      done: row.done,
      project: row.projectId ? (projectNames.get(row.projectId) ?? "") : "",
      tags: row.tags,
      status: labelForTaskStatus(row.status),
      estimate: row.estimate,
      actual: row.actual,
    })),
    projects: projectRows,
  };
}

export async function getProjectsForUser(userId: string) {
  const rows = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, userId))
    .orderBy(desc(projects.createdAt));
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    color: row.color,
    progress: row.progress,
    status: labelForProjectStatus(row.status),
    deadline: row.deadline ?? "",
  }));
}

export async function getNotesForUser(userId: string) {
  const [rows, projectRows] = await Promise.all([
    db
      .select()
      .from(notes)
      .where(and(eq(notes.userId, userId), ne(notes.notebook, INBOX_NOTEBOOK)))
      .orderBy(desc(notes.updatedAt)),
    db
      .select({ id: projects.id, name: projects.name })
      .from(projects)
      .where(eq(projects.userId, userId)),
  ]);
  const projectNames = new Map(projectRows.map((row) => [row.id, row.name]));
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    body: row.body,
    tag: row.tag,
    updated: formatDateTime(row.updatedAt),
    notebook: row.notebook,
    project: row.projectId ? (projectNames.get(row.projectId) ?? "") : "",
    canvasData: row.canvasData ?? null,
  }));
}

export async function getInboxNotesForUser(userId: string) {
  const [noteRows, projectRows] = await Promise.all([
    db
      .select()
      .from(notes)
      .where(
        and(eq(notes.userId, userId), eq(notes.notebook, "Caixa de entrada")),
      )
      .orderBy(desc(notes.updatedAt)),
    db
      .select({ id: projects.id, name: projects.name })
      .from(projects)
      .where(eq(projects.userId, userId))
      .orderBy(asc(projects.name)),
  ]);
  const projectNames = new Map(projectRows.map((row) => [row.id, row.name]));
  return {
    notes: noteRows.map((row) => ({
      id: row.id,
      title: row.title,
      body: row.body,
      tag: row.tag,
      updated: formatDateTime(row.updatedAt),
      notebook: row.notebook,
      project: row.projectId ? (projectNames.get(row.projectId) ?? "") : "",
      canvasData: row.canvasData ?? null,
    })),
    projects: projectRows,
  };
}

export async function getNoteByIdForUser(userId: string, noteId: string) {
  const [row] = await db
    .select()
    .from(notes)
    .where(and(eq(notes.id, noteId), eq(notes.userId, userId)))
    .limit(1);
  if (!row) {
    return null;
  }
  const projectRows = await db
    .select({ id: projects.id, name: projects.name })
    .from(projects)
    .where(eq(projects.userId, userId))
    .orderBy(asc(projects.name));
  const projectNames = new Map(projectRows.map((p) => [p.id, p.name]));
  return {
    note: {
      id: row.id,
      title: row.title,
      body: row.body,
      tag: row.tag,
      updated: formatDateTime(row.updatedAt),
      notebook: row.notebook,
      project: row.projectId ? (projectNames.get(row.projectId) ?? "") : "",
      canvasData: row.canvasData ?? null,
    },
    projects: projectRows,
  };
}

export async function getProjectOptionsForUser(userId: string) {
  return db
    .select({ id: projects.id, name: projects.name })
    .from(projects)
    .where(eq(projects.userId, userId))
    .orderBy(asc(projects.name));
}

export async function getGoalsForUser(userId: string) {
  const rows = await db
    .select()
    .from(goals)
    .where(eq(goals.userId, userId))
    .orderBy(desc(goals.createdAt));
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    why: row.why,
    progress: row.progress,
    target: row.target,
  }));
}

export async function getHabitsForUser(userId: string) {
  const rows = await db
    .select()
    .from(habits)
    .where(eq(habits.userId, userId))
    .orderBy(desc(habits.createdAt));
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    frequency: labelForHabitFrequency(row.frequency),
    streak: row.streak,
    checked: row.checked,
    target: row.target,
    unit: row.unit,
  }));
}

export async function getStudiesForUser(userId: string) {
  const rows = await db
    .select()
    .from(studies)
    .where(eq(studies.userId, userId))
    .orderBy(desc(studies.createdAt));
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    subject: row.subject,
    kind: row.kind,
    date: row.date,
    minutes: row.minutes,
    done: row.done,
  }));
}

export async function getRemindersForUser(userId: string) {
  const rows = await db
    .select()
    .from(reminders)
    .where(eq(reminders.userId, userId))
    .orderBy(desc(reminders.createdAt));
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    due: row.due.toISOString(),
    done: row.done,
    channel: row.channel,
  }));
}

export async function getAutomationsForUser(userId: string) {
  const rows = await db
    .select()
    .from(automations)
    .where(eq(automations.userId, userId))
    .orderBy(desc(automations.createdAt));
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    trigger: labelForAutomationTrigger(row.trigger),
    action: labelForAutomationAction(row.action),
    enabled: row.enabled,
  }));
}

export async function getAcademicForUser(userId: string) {
  const [courseRows, assessmentRows] = await Promise.all([
    db
      .select()
      .from(academicCourses)
      .where(eq(academicCourses.userId, userId))
      .orderBy(desc(academicCourses.createdAt)),
    db
      .select()
      .from(academicAssessments)
      .where(eq(academicAssessments.userId, userId))
      .orderBy(desc(academicAssessments.createdAt)),
  ]);
  return {
    courses: courseRows.map((row) => ({
      id: row.id,
      name: row.name,
      code: row.code,
      teacher: row.teacher,
      period: row.period,
    })),
    assessments: assessmentRows.map((row) => ({
      id: row.id,
      title: row.title,
      courseId: row.courseId,
      date: row.date,
      kind: labelForAssessmentKind(row.kind),
      weight: row.weight,
      grade: row.grade,
    })),
  };
}

export async function getLibraryForUser(userId: string) {
  const [docRows, folderRows] = await Promise.all([
    db
      .select()
      .from(docs)
      .where(eq(docs.userId, userId))
      .orderBy(desc(docs.createdAt)),
    db
      .select()
      .from(folders)
      .where(eq(folders.userId, userId))
      .orderBy(asc(folders.name)),
  ]);
  const folderNames = new Map(folderRows.map((row) => [row.id, row.name]));
  return {
    docs: docRows.map((row) => ({
      id: row.id,
      name: row.name,
      type: row.type,
      size: row.size,
      added: row.createdAt.toISOString(),
      tags: row.tags,
      folder: row.folderId
        ? (folderNames.get(row.folderId) ?? "Geral")
        : "Geral",
      source: row.source,
      url: row.url ?? undefined,
    })),
    folders: folderRows.map((row) => row.name),
  };
}

export async function getReaderForUser(userId: string) {
  const [docRows, annotationRows, readingRows] = await Promise.all([
    db
      .select()
      .from(docs)
      .where(eq(docs.userId, userId))
      .orderBy(desc(docs.createdAt)),
    db
      .select()
      .from(annotations)
      .where(eq(annotations.userId, userId))
      .orderBy(desc(annotations.createdAt)),
    db
      .select()
      .from(readingPositions)
      .where(eq(readingPositions.userId, userId)),
  ]);
  const readingPositionsMap: Record<string, number> = {};
  for (const row of readingRows) {
    readingPositionsMap[row.docId] = row.page;
  }
  return {
    docs: docRows.map((row) => ({
      id: row.id,
      name: row.name,
      type: row.type,
      size: row.size,
      added: row.createdAt.toISOString(),
      tags: row.tags,
      folder: "Geral",
      source: row.source,
      url: row.url ?? undefined,
    })),
    annotations: annotationRows.map((row) => ({
      id: row.id,
      docId: row.docId,
      page: row.page,
      text: row.text,
      created: row.createdAt.toISOString(),
      kind: row.kind,
    })),
    readingPositions: readingPositionsMap,
  };
}

// ============================================================
// Visão geral (agregações e prévias enxutas)
// ============================================================

export async function getDashboardData(userId: string) {
  const [
    taskStatsRows,
    projectCountRows,
    goalCountRows,
    eventCountRows,
    openTaskRows,
    eventRows,
    reminderRows,
  ] = await Promise.all([
    db
      .select({
        total: count(),
        done: sql<number>`count(*) filter (where ${tasks.done})`.mapWith(
          Number,
        ),
      })
      .from(tasks)
      .where(eq(tasks.userId, userId)),
    db
      .select({ value: count() })
      .from(projects)
      .where(eq(projects.userId, userId)),
    db.select({ value: count() }).from(goals).where(eq(goals.userId, userId)),
    db.select({ value: count() }).from(events).where(eq(events.userId, userId)),
    db
      .select({
        id: tasks.id,
        title: tasks.title,
        category: tasks.category,
        date: tasks.date,
        priority: tasks.priority,
        done: tasks.done,
      })
      .from(tasks)
      .where(and(eq(tasks.userId, userId), eq(tasks.done, false)))
      .orderBy(asc(tasks.date), desc(tasks.priority))
      .limit(5),
    db
      .select({
        id: events.id,
        title: events.title,
        date: events.date,
        startTime: events.startTime,
        kind: events.kind,
      })
      .from(events)
      .where(and(eq(events.userId, userId), gte(events.date, today())))
      .orderBy(asc(events.date), asc(events.startTime))
      .limit(4),
    db
      .select({
        id: reminders.id,
        title: reminders.title,
        due: reminders.due,
      })
      .from(reminders)
      .where(and(eq(reminders.userId, userId), eq(reminders.done, false)))
      .orderBy(asc(reminders.due))
      .limit(4),
  ]);

  const taskStats = taskStatsRows[0];

  return {
    taskStats: {
      total: Number(taskStats?.total ?? 0),
      done: Number(taskStats?.done ?? 0),
    },
    projectCount: Number(projectCountRows[0]?.value ?? 0),
    goalCount: Number(goalCountRows[0]?.value ?? 0),
    eventCount: Number(eventCountRows[0]?.value ?? 0),
    openTasks: openTaskRows.map((row) => ({
      id: row.id,
      title: row.title,
      category: row.category,
      date: row.date,
      priority: labelForPriority(row.priority),
      done: row.done,
    })),
    upcomingEvents: eventRows.map((row) => ({
      id: row.id,
      title: row.title,
      date: row.date,
      time: row.startTime,
      kind: row.kind,
    })),
    pendingReminders: reminderRows.map((row) => ({
      id: row.id,
      title: row.title,
      due: row.due.toISOString(),
    })),
  };
}

// ============================================================
// Calendário (eventos + tarefas por intervalo de datas)
// ============================================================

export async function getCalendarData(
  userId: string,
  from: string,
  to: string,
) {
  const [eventRows, taskRows, kindRows] = await Promise.all([
    db
      .select({
        id: events.id,
        title: events.title,
        date: events.date,
        startTime: events.startTime,
        kind: events.kind,
      })
      .from(events)
      .where(
        and(
          eq(events.userId, userId),
          gte(events.date, from),
          lte(events.date, to),
        ),
      )
      .orderBy(asc(events.date), asc(events.startTime), asc(events.title)),
    db
      .select({
        id: tasks.id,
        title: tasks.title,
        date: tasks.date,
        done: tasks.done,
        category: tasks.category,
      })
      .from(tasks)
      .where(
        and(
          eq(tasks.userId, userId),
          gte(tasks.date, from),
          lte(tasks.date, to),
        ),
      )
      .orderBy(asc(tasks.date), asc(tasks.title)),
    db
      .selectDistinct({ kind: events.kind })
      .from(events)
      .where(eq(events.userId, userId))
      .orderBy(asc(events.kind)),
  ]);

  return {
    events: eventRows.map((row) => ({
      id: row.id,
      title: row.title,
      date: row.date,
      time: row.startTime,
      kind: row.kind,
    })),
    tasks: taskRows,
    kinds: kindRows.map((row) => row.kind),
  };
}

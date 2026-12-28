import "server-only";

import { asc, desc, eq } from "drizzle-orm";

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
import { defaultIntegration, defaultPreference } from "@/modules/core/defaults";
import type {
  AcademicState,
  IntegrationSettings,
  Preference,
  State,
} from "@/modules/core/types";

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

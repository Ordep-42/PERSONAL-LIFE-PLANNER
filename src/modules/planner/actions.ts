"use server";

import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";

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
  inboxItems,
  integrationSettings,
  notes,
  preferences,
  projects,
  readingPositions,
  reminders,
  studies,
  tasks,
} from "@/db/schema";
import { extractTextFromCanvas } from "@/modules/canvas/types";

import { resolveFolderId, resolveProjectId } from "./helpers";
import {
  assessmentKindFromLabel,
  habitFrequencyFromLabel,
  priorityFromLabel,
} from "./mappers";
import type { ActionResult } from "./schema";
import {
  type AutomationInput,
  automationInputSchema,
  entityKeySchema,
  type EventInput,
  eventInputSchema,
  folderNameSchema,
  type GoalInput,
  goalInputSchema,
  type HabitInput,
  habitInputSchema,
  type IntegrationSettingsInput,
  integrationSettingsSchema,
  type LinkDocInput,
  linkDocInputSchema,
  type NoteInput,
  noteInputSchema,
  type PreferencePatch,
  preferencePatchSchema,
  type ProjectInput,
  projectInputSchema,
  type ReminderInput,
  reminderInputSchema,
  type SaveCanvasNoteInput,
  saveCanvasNoteInputSchema,
  type StudyInput,
  studyInputSchema,
  type TaskInput,
  taskInputSchema,
  type UpdateNoteInput,
  updateNoteInputSchema,
} from "./schema";
import { withUser } from "./with-user";

const idSchema = z.uuid();
const progressSchema = z.number().int().min(0).max(100);
const pageSchema = z.number().int().min(1);
const textSchema = z.string().trim().min(1).max(10_000);

function todayString() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export async function createTaskAction(
  input: TaskInput,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const data = taskInputSchema.parse(input);
    const projectId = await resolveProjectId(userId, data.project);
    await db.insert(tasks).values({
      userId,
      title: data.title,
      description: data.description,
      category: data.category,
      date: data.date,
      priority: priorityFromLabel(data.priority),
      projectId,
      tags: data.tags,
      estimate: data.estimate,
    });
  });
}

export async function createEventAction(
  input: EventInput,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const data = eventInputSchema.parse(input);
    await db.insert(events).values({
      userId,
      title: data.title,
      date: data.date,
      startTime: data.time,
      endTime: data.endTime,
      kind: data.kind,
      description: data.description,
      location: data.location,
      tags: data.tags,
    });
  });
}

export async function createProjectAction(
  input: ProjectInput,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const data = projectInputSchema.parse(input);
    await db.insert(projects).values({
      userId,
      name: data.name,
      description: data.description,
      deadline: data.deadline || null,
      status: "in_progress",
    });
  });
}

export async function createNoteAction(
  input: NoteInput,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const data = noteInputSchema.parse(input);
    const projectId = data.project
      ? await resolveProjectId(userId, data.project)
      : null;
    await db.insert(notes).values({
      userId,
      title: data.title,
      body: data.body,
      tag: data.tag,
      notebook: data.notebook,
      projectId,
      canvasData: data.canvasData ?? null,
    });
  });
}

export async function saveCanvasNoteAction(
  input: SaveCanvasNoteInput,
): Promise<ActionResult<{ id: string }>> {
  return withUser(async (userId) => {
    const data = saveCanvasNoteInputSchema.parse(input);
    const projectId = data.project
      ? await resolveProjectId(userId, data.project)
      : null;
    const bodyText = extractTextFromCanvas(data.canvasData);

    if (data.id) {
      const [updated] = await db
        .update(notes)
        .set({
          title: data.title,
          body: bodyText,
          tag: data.tag,
          notebook: data.notebook,
          projectId,
          canvasData: data.canvasData,
          updatedAt: new Date(),
        })
        .where(and(eq(notes.id, data.id), eq(notes.userId, userId)))
        .returning({ id: notes.id });
      if (!updated) {
        throw new Error("Nota não encontrada.");
      }
      return { id: updated.id };
    }

    const [created] = await db
      .insert(notes)
      .values({
        userId,
        title: data.title,
        body: bodyText,
        tag: data.tag,
        notebook: data.notebook,
        projectId,
        canvasData: data.canvasData,
      })
      .returning({ id: notes.id });

    if (!created) {
      throw new Error("Não foi possível salvar a nota.");
    }

    if (data.notebook === "Caixa de entrada") {
      await db.insert(inboxItems).values({
        userId,
        kind: "note",
        status: "pending",
        title: data.title,
        content: bodyText,
        noteId: created.id,
      });
    }

    return { id: created.id };
  });
}

export async function createGoalAction(
  input: GoalInput,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const data = goalInputSchema.parse(input);
    await db.insert(goals).values({
      userId,
      title: data.title,
      why: data.why,
      target: data.target,
    });
  });
}

export async function createHabitAction(
  input: HabitInput,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const data = habitInputSchema.parse(input);
    await db.insert(habits).values({
      userId,
      name: data.name,
      frequency: habitFrequencyFromLabel(data.frequency),
    });
  });
}

export async function createStudyAction(
  input: StudyInput,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const data = studyInputSchema.parse(input);
    await db.insert(studies).values({
      userId,
      title: data.title,
      subject: data.subject,
      kind: data.kind,
      date: data.date,
      minutes: data.minutes,
    });
  });
}

export async function createReminderAction(
  input: ReminderInput,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const data = reminderInputSchema.parse(input);
    await db.insert(reminders).values({
      userId,
      title: data.title,
      due: new Date(data.due),
    });
  });
}

export async function createLinkDocAction(
  input: LinkDocInput,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const data = linkDocInputSchema.parse(input);
    const folderId = await resolveFolderId(userId, "Geral");
    await db.insert(docs).values({
      userId,
      name: data.title || data.url,
      type: "LINK",
      size: 0,
      folderId,
      source: "link",
      url: data.url,
    });
  });
}

export async function createAutomationAction(
  input: AutomationInput,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const data = automationInputSchema.parse(input);
    await db.insert(automations).values({ userId, name: data.name });
  });
}

export async function createFolderAction(name: string): Promise<ActionResult> {
  return withUser(async (userId) => {
    const folderName = folderNameSchema.parse(name);
    await db
      .insert(folders)
      .values({ userId, name: folderName })
      .onConflictDoNothing();
  });
}

export async function deleteRecordAction(
  key: string,
  id: string,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const entityKey = entityKeySchema.parse(key);
    const recordId = idSchema.parse(id);

    switch (entityKey) {
      case "tasks": {
        await db
          .delete(tasks)
          .where(and(eq(tasks.id, recordId), eq(tasks.userId, userId)));
        break;
      }
      case "projects": {
        await db
          .delete(projects)
          .where(and(eq(projects.id, recordId), eq(projects.userId, userId)));
        break;
      }
      case "notes": {
        await db
          .delete(notes)
          .where(and(eq(notes.id, recordId), eq(notes.userId, userId)));
        break;
      }
      case "goals": {
        await db
          .delete(goals)
          .where(and(eq(goals.id, recordId), eq(goals.userId, userId)));
        break;
      }
      case "habits": {
        await db
          .delete(habits)
          .where(and(eq(habits.id, recordId), eq(habits.userId, userId)));
        break;
      }
      case "studies": {
        await db
          .delete(studies)
          .where(and(eq(studies.id, recordId), eq(studies.userId, userId)));
        break;
      }
      case "events": {
        await db
          .delete(events)
          .where(and(eq(events.id, recordId), eq(events.userId, userId)));
        break;
      }
      case "docs": {
        await db
          .delete(docs)
          .where(and(eq(docs.id, recordId), eq(docs.userId, userId)));
        break;
      }
      case "reminders": {
        await db
          .delete(reminders)
          .where(and(eq(reminders.id, recordId), eq(reminders.userId, userId)));
        break;
      }
      case "annotations": {
        await db
          .delete(annotations)
          .where(
            and(eq(annotations.id, recordId), eq(annotations.userId, userId)),
          );
        break;
      }
      case "automations": {
        await db
          .delete(automations)
          .where(
            and(eq(automations.id, recordId), eq(automations.userId, userId)),
          );
        break;
      }
    }
  });
}

export async function setTaskDoneAction(
  taskId: string,
  done: boolean,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const id = idSchema.parse(taskId);
    const [updated] = await db
      .update(tasks)
      .set({ done, status: done ? "done" : "todo" })
      .where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
      .returning({ id: tasks.id });
    if (!updated) {
      throw new Error("Tarefa não encontrada.");
    }
  });
}

export async function toggleHabitAction(
  habitId: string,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const id = idSchema.parse(habitId);
    const [habit] = await db
      .select()
      .from(habits)
      .where(and(eq(habits.id, id), eq(habits.userId, userId)))
      .limit(1);
    if (!habit) {
      throw new Error("Hábito não encontrado.");
    }
    await db
      .update(habits)
      .set({
        checked: !habit.checked,
        streak: habit.checked
          ? Math.max(0, habit.streak - 1)
          : habit.streak + 1,
      })
      .where(and(eq(habits.id, id), eq(habits.userId, userId)));
  });
}

export async function incrementProjectAction(
  projectId: string,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const id = idSchema.parse(projectId);
    const [updated] = await db
      .update(projects)
      .set({ progress: sql`LEAST(100, ${projects.progress} + 5)` })
      .where(and(eq(projects.id, id), eq(projects.userId, userId)))
      .returning({ id: projects.id });
    if (!updated) {
      throw new Error("Projeto não encontrado.");
    }
  });
}

export async function updateGoalProgressAction(
  goalId: string,
  progress: number,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const id = idSchema.parse(goalId);
    const value = progressSchema.parse(progress);
    const [updated] = await db
      .update(goals)
      .set({ progress: value })
      .where(and(eq(goals.id, id), eq(goals.userId, userId)))
      .returning({ id: goals.id });
    if (!updated) {
      throw new Error("Meta não encontrada.");
    }
  });
}

export async function toggleStudyAction(
  studyId: string,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const id = idSchema.parse(studyId);
    const [study] = await db
      .select({ done: studies.done })
      .from(studies)
      .where(and(eq(studies.id, id), eq(studies.userId, userId)))
      .limit(1);
    if (!study) {
      throw new Error("Sessão de estudo não encontrada.");
    }
    await db
      .update(studies)
      .set({ done: !study.done })
      .where(and(eq(studies.id, id), eq(studies.userId, userId)));
  });
}

export async function toggleReminderAction(
  reminderId: string,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const id = idSchema.parse(reminderId);
    const [reminder] = await db
      .select({ done: reminders.done })
      .from(reminders)
      .where(and(eq(reminders.id, id), eq(reminders.userId, userId)))
      .limit(1);
    if (!reminder) {
      throw new Error("Lembrete não encontrado.");
    }
    await db
      .update(reminders)
      .set({ done: !reminder.done })
      .where(and(eq(reminders.id, id), eq(reminders.userId, userId)));
  });
}

export async function setAutomationEnabledAction(
  automationId: string,
  enabled: boolean,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const id = idSchema.parse(automationId);
    const [updated] = await db
      .update(automations)
      .set({ enabled })
      .where(and(eq(automations.id, id), eq(automations.userId, userId)))
      .returning({ id: automations.id });
    if (!updated) {
      throw new Error("Automação não encontrada.");
    }
  });
}

export async function updateNoteAction(
  input: UpdateNoteInput,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const data = updateNoteInputSchema.parse(input);
    const [updated] = await db
      .update(notes)
      .set({
        title: data.title,
        body: data.body,
        tag: data.tag,
        notebook: data.notebook,
      })
      .where(and(eq(notes.id, data.id), eq(notes.userId, userId)))
      .returning({ id: notes.id });
    if (!updated) {
      throw new Error("Nota não encontrada.");
    }
  });
}

export async function addTagToDocAction(
  docId: string,
  tag: string,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const id = idSchema.parse(docId);
    const value = folderNameSchema.parse(tag).slice(0, 50);
    const [doc] = await db
      .select({ tags: docs.tags })
      .from(docs)
      .where(and(eq(docs.id, id), eq(docs.userId, userId)))
      .limit(1);
    if (!doc) {
      throw new Error("Documento não encontrado.");
    }
    const tags = doc.tags.includes(value) ? doc.tags : [...doc.tags, value];
    await db
      .update(docs)
      .set({ tags })
      .where(and(eq(docs.id, id), eq(docs.userId, userId)));
  });
}

export async function moveDocAction(
  docId: string,
  folderName: string,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const id = idSchema.parse(docId);
    const folderId = await resolveFolderId(userId, folderName);
    const [updated] = await db
      .update(docs)
      .set({ folderId })
      .where(and(eq(docs.id, id), eq(docs.userId, userId)))
      .returning({ id: docs.id });
    if (!updated) {
      throw new Error("Documento não encontrado.");
    }
  });
}

export async function setReadingPositionAction(
  docId: string,
  page: number,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const id = idSchema.parse(docId);
    const value = pageSchema.parse(page);
    const [doc] = await db
      .select({ id: docs.id })
      .from(docs)
      .where(and(eq(docs.id, id), eq(docs.userId, userId)))
      .limit(1);
    if (!doc) {
      throw new Error("Documento não encontrado.");
    }
    await db
      .insert(readingPositions)
      .values({ userId, docId: id, page: value })
      .onConflictDoUpdate({
        target: [readingPositions.userId, readingPositions.docId],
        set: { page: value, updatedAt: new Date() },
      });
  });
}

export async function createAnnotationAction(
  docId: string,
  page: number,
  text: string,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const id = idSchema.parse(docId);
    const pageValue = pageSchema.parse(page);
    const content = textSchema.parse(text);
    const [doc] = await db
      .select({ id: docs.id })
      .from(docs)
      .where(and(eq(docs.id, id), eq(docs.userId, userId)))
      .limit(1);
    if (!doc) {
      throw new Error("Documento não encontrado.");
    }
    await db.insert(annotations).values({
      userId,
      docId: id,
      page: pageValue,
      text: content,
    });
  });
}

export async function updatePreferencesAction(
  patch: PreferencePatch,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const data = preferencePatchSchema.parse(patch);
    const [updated] = await db
      .update(preferences)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(preferences.userId, userId))
      .returning({ userId: preferences.userId });
    if (!updated) {
      await db.insert(preferences).values({ userId, ...data });
    }
  });
}

export async function updateIntegrationSettingsAction(
  input: IntegrationSettingsInput,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const data = integrationSettingsSchema.parse(input);
    await db
      .insert(integrationSettings)
      .values({ userId, ...data })
      .onConflictDoUpdate({
        target: integrationSettings.userId,
        set: { ...data, updatedAt: new Date() },
      });
  });
}

export async function runAutomationsAction(): Promise<ActionResult<number>> {
  return withUser(async (userId) => {
    const activeAutomations = await db
      .select()
      .from(automations)
      .where(
        and(
          eq(automations.userId, userId),
          eq(automations.enabled, true),
          eq(automations.trigger, "task_due"),
          eq(automations.action, "notify"),
        ),
      );

    const dueTasks = await db
      .select({ id: tasks.id })
      .from(tasks)
      .where(
        and(
          eq(tasks.userId, userId),
          eq(tasks.done, false),
          eq(tasks.date, todayString()),
        ),
      );

    let made = 0;
    for (const automation of activeAutomations) {
      if (dueTasks.length === 0) {
        continue;
      }
      await db.insert(reminders).values({
        userId,
        title: `${automation.name}: ${dueTasks.length} tarefa(s) vencem hoje`,
        due: new Date(),
        channel: "app",
      });
      made += 1;
    }
    return made;
  });
}

export async function createCourseAction(name: string): Promise<ActionResult> {
  return withUser(async (userId) => {
    const courseName = z.string().trim().min(1).max(200).parse(name);
    await db.insert(academicCourses).values({ userId, name: courseName });
  });
}

const assessmentInputSchema = z.object({
  title: z.string().trim().min(1, "Informe o título.").max(200),
  courseId: idSchema,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida."),
  kind: z.enum([
    "Prova",
    "Trabalho",
    "Seminário",
    "Lista",
    "Projeto",
    "Recuperação",
  ]),
  weight: z.number().min(0).max(10_000),
  grade: z.number().min(0).max(100).nullable(),
});

export type AssessmentInput = z.infer<typeof assessmentInputSchema>;

export async function createAssessmentAction(
  input: AssessmentInput,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const data = assessmentInputSchema.parse(input);
    const [course] = await db
      .select({ id: academicCourses.id })
      .from(academicCourses)
      .where(
        and(
          eq(academicCourses.id, data.courseId),
          eq(academicCourses.userId, userId),
        ),
      )
      .limit(1);
    if (!course) {
      throw new Error("Disciplina não encontrada.");
    }
    await db.insert(academicAssessments).values({
      userId,
      courseId: data.courseId,
      title: data.title,
      date: data.date,
      kind: assessmentKindFromLabel(data.kind),
      weight: data.weight,
      grade: data.grade,
    });
  });
}

export async function deleteAcademicAction(
  collection: "courses" | "assessments",
  id: string,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const recordId = idSchema.parse(id);
    if (collection === "courses") {
      await db
        .delete(academicCourses)
        .where(
          and(
            eq(academicCourses.id, recordId),
            eq(academicCourses.userId, userId),
          ),
        );
      return;
    }
    await db
      .delete(academicAssessments)
      .where(
        and(
          eq(academicAssessments.id, recordId),
          eq(academicAssessments.userId, userId),
        ),
      );
  });
}

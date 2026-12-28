import "server-only";

import { eq } from "drizzle-orm";

import { db } from "@/db";
import {
  academicAssessments,
  academicCourses,
  annotations,
  automations,
  docBlobs,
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
} from "@/db/schema";
import { DEFAULT_FOLDERS } from "@/modules/core/defaults";

import {
  assessmentKindFromLabel,
  automationActionFromLabel,
  automationTriggerFromLabel,
  habitFrequencyFromLabel,
  priorityFromLabel,
  projectStatusFromLabel,
  taskStatusFromLabel,
} from "./mappers";
import { backupSchema } from "./schema";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function clearUserData(tx: Tx, userId: string) {
  await tx.delete(tasks).where(eq(tasks.userId, userId));
  await tx.delete(projects).where(eq(projects.userId, userId));
  await tx.delete(notes).where(eq(notes.userId, userId));
  await tx.delete(goals).where(eq(goals.userId, userId));
  await tx.delete(habits).where(eq(habits.userId, userId));
  await tx.delete(studies).where(eq(studies.userId, userId));
  await tx.delete(events).where(eq(events.userId, userId));
  await tx.delete(reminders).where(eq(reminders.userId, userId));
  await tx.delete(annotations).where(eq(annotations.userId, userId));
  await tx.delete(automations).where(eq(automations.userId, userId));
  await tx.delete(readingPositions).where(eq(readingPositions.userId, userId));
  await tx.delete(docs).where(eq(docs.userId, userId));
  await tx
    .delete(academicAssessments)
    .where(eq(academicAssessments.userId, userId));
  await tx.delete(academicCourses).where(eq(academicCourses.userId, userId));
  await tx.delete(folders).where(eq(folders.userId, userId));
  await tx.delete(preferences).where(eq(preferences.userId, userId));
  await tx
    .delete(integrationSettings)
    .where(eq(integrationSettings.userId, userId));
}

export async function importBackupForUser(
  userId: string,
  payload: unknown,
): Promise<void> {
  let backup;
  try {
    backup = backupSchema.parse(payload);
  } catch {
    throw new Error(
      "Backup inválido ou de versão anterior. Use um backup exportado nesta versão.",
    );
  }

  await db.transaction(async (tx) => {
    await clearUserData(tx, userId);

    const pref = backup.data.preferences;
    await tx.insert(preferences).values({
      userId,
      theme: pref.theme ?? "light",
      density: pref.density ?? "comfortable",
      font: pref.font ?? "Inter",
      weekStart: pref.weekStart ?? "monday",
      fontSize: pref.fontSize ?? 14,
      palette: pref.palette ?? "forest",
      customPrimary: pref.customPrimary ?? "#31563c",
      customAccent: pref.customAccent ?? "#e9f1e9",
    });
    await tx
      .insert(integrationSettings)
      .values({ userId, ...backup.integration });

    const folderNames = new Set<string>([
      ...DEFAULT_FOLDERS,
      ...backup.data.folders,
      ...backup.data.docs.map((doc) => doc.folder || "Geral"),
    ]);
    const folderIds = new Map<string, string>();
    for (const name of folderNames) {
      const [folder] = await tx
        .insert(folders)
        .values({ userId, name })
        .returning({ id: folders.id });
      if (folder) {
        folderIds.set(name, folder.id);
      }
    }

    const projectIds = new Map<string, string>();
    for (const project of backup.data.projects) {
      const [row] = await tx
        .insert(projects)
        .values({
          userId,
          name: project.name,
          description: project.description,
          color: project.color,
          progress: project.progress,
          status: projectStatusFromLabel(project.status),
          deadline: project.deadline || null,
        })
        .returning({ id: projects.id });
      if (row) {
        projectIds.set(project.name, row.id);
      }
    }

    for (const task of backup.data.tasks) {
      await tx.insert(tasks).values({
        userId,
        title: task.title,
        description: task.description,
        category: task.category,
        date: task.date,
        priority: priorityFromLabel(task.priority),
        done: task.done,
        projectId: projectIds.get(task.project) ?? null,
        tags: task.tags,
        status: taskStatusFromLabel(task.status),
        estimate: task.estimate,
        actual: task.actual,
      });
    }

    for (const note of backup.data.notes) {
      await tx.insert(notes).values({
        userId,
        title: note.title,
        body: note.body,
        tag: note.tag,
        notebook: note.notebook,
      });
    }

    for (const goal of backup.data.goals) {
      await tx.insert(goals).values({
        userId,
        title: goal.title,
        why: goal.why,
        progress: goal.progress,
        target: goal.target,
      });
    }

    for (const habit of backup.data.habits) {
      await tx.insert(habits).values({
        userId,
        name: habit.name,
        frequency: habitFrequencyFromLabel(habit.frequency),
        streak: habit.streak,
        checked: habit.checked,
        target: habit.target,
        unit: habit.unit,
      });
    }

    for (const study of backup.data.studies) {
      await tx.insert(studies).values({
        userId,
        title: study.title,
        subject: study.subject,
        kind: study.kind,
        date: study.date,
        minutes: study.minutes,
        done: study.done,
      });
    }

    for (const event of backup.data.events) {
      await tx.insert(events).values({
        userId,
        title: event.title,
        date: event.date,
        startTime: event.time,
        endTime: event.endTime,
        kind: event.kind,
        description: event.description,
        allDay: event.allDay,
        location: event.location,
        tags: event.tags,
      });
    }

    for (const reminder of backup.data.reminders) {
      await tx.insert(reminders).values({
        userId,
        title: reminder.title,
        due: new Date(reminder.due),
        done: reminder.done,
        channel: reminder.channel,
      });
    }

    for (const automation of backup.data.automations) {
      await tx.insert(automations).values({
        userId,
        name: automation.name,
        trigger: automationTriggerFromLabel(automation.trigger),
        action: automationActionFromLabel(automation.action),
        enabled: automation.enabled,
      });
    }

    const docIds = new Map<string, string>();
    for (const doc of backup.data.docs) {
      const [row] = await tx
        .insert(docs)
        .values({
          userId,
          name: doc.name,
          type: doc.type,
          size: doc.size,
          tags: doc.tags,
          folderId: folderIds.get(doc.folder) ?? folderIds.get("Geral") ?? null,
          source: doc.source,
          url: doc.url ?? null,
        })
        .returning({ id: docs.id });
      if (row) {
        docIds.set(doc.id, row.id);
      }
    }

    for (const file of backup.files) {
      const docId = docIds.get(file.id);
      if (!docId) {
        continue;
      }
      await tx.insert(docBlobs).values({
        docId,
        data: Buffer.from(file.data, "base64"),
      });
    }

    for (const annotation of backup.data.annotations) {
      const docId = docIds.get(annotation.docId);
      if (!docId) {
        throw new Error("Backup inconsistente: anotação sem documento.");
      }
      await tx.insert(annotations).values({
        userId,
        docId,
        page: annotation.page,
        text: annotation.text,
        kind: annotation.kind,
      });
    }

    for (const [oldDocId, page] of Object.entries(
      backup.data.readingPositions,
    )) {
      const docId = docIds.get(oldDocId);
      if (!docId) {
        continue;
      }
      await tx.insert(readingPositions).values({ userId, docId, page });
    }

    const courseIds = new Map<string, string>();
    for (const course of backup.academic.courses) {
      const [row] = await tx
        .insert(academicCourses)
        .values({
          userId,
          name: course.name,
          code: course.code,
          teacher: course.teacher,
          period: course.period,
        })
        .returning({ id: academicCourses.id });
      if (row) {
        courseIds.set(course.id, row.id);
      }
    }

    for (const assessment of backup.academic.assessments) {
      const courseId = courseIds.get(assessment.courseId);
      if (!courseId) {
        throw new Error("Backup inconsistente: avaliação sem disciplina.");
      }
      await tx.insert(academicAssessments).values({
        userId,
        courseId,
        title: assessment.title,
        date: assessment.date,
        kind: assessmentKindFromLabel(assessment.kind),
        weight: assessment.weight,
        grade: assessment.grade,
      });
    }
  });
}

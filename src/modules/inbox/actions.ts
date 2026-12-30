"use server";

import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import {
  docs,
  events,
  inboxItems,
  notes,
  reminders,
  studies,
  tasks,
} from "@/db/schema";
import { resolveFolderId, resolveProjectId } from "@/modules/planner/helpers";
import { priorityFromLabel } from "@/modules/planner/mappers";
import type { ActionResult } from "@/modules/planner/schema";
import { withUser } from "@/modules/planner/with-user";

const idSchema = z.uuid();

const createTextCaptureSchema = z.object({
  title: z.string().trim().min(1, "Informe um título.").max(200),
  content: z.string().max(10_000),
});

const createLinkCaptureSchema = z.object({
  title: z.string().trim().max(200),
  url: z
    .url("Informe uma URL válida.")
    .refine(
      (v) => v.startsWith("http://") || v.startsWith("https://"),
      "A URL deve começar com http:// ou https://.",
    ),
  content: z.string().max(5_000),
});

const organizeSchema = z.discriminatedUnion("destination", [
  z.object({
    itemId: idSchema,
    destination: z.literal("task"),
    title: z.string().trim().min(1, "Informe o título.").max(200),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida."),
    priority: z.enum(["Alta", "Média", "Baixa"]),
    project: z.string().max(200).optional(),
  }),
  z.object({
    itemId: idSchema,
    destination: z.literal("event"),
    title: z.string().trim().min(1, "Informe o título.").max(200),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida."),
    startTime: z.string().regex(/^\d{2}:\d{2}$/, "Horário inválido."),
    endTime: z.string().regex(/^\d{2}:\d{2}$/, "Horário inválido."),
  }),
  z.object({
    itemId: idSchema,
    destination: z.literal("reminder"),
    title: z.string().trim().min(1, "Informe o título.").max(200),
    due: z.string().refine((v) => !Number.isNaN(Date.parse(v)), {
      message: "Data/hora inválida.",
    }),
  }),
  z.object({
    itemId: idSchema,
    destination: z.literal("note"),
    title: z.string().trim().min(1, "Informe o título.").max(200),
    notebook: z.string().trim().min(1, "Informe o caderno.").max(80),
    tag: z.string().trim().min(1).max(80),
  }),
  z.object({
    itemId: idSchema,
    destination: z.literal("academic"),
    title: z.string().trim().min(1, "Informe o título.").max(200),
    courseName: z.string().trim().min(1, "Selecione uma disciplina.").max(120),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida."),
    kind: z.string().trim().min(1).max(80),
  }),
  z.object({
    itemId: idSchema,
    destination: z.literal("library"),
    title: z.string().trim().min(1, "Informe o título.").max(200),
    folder: z.string().trim().min(1, "Informe a pasta.").max(80),
  }),
  z.object({
    itemId: idSchema,
    destination: z.literal("project"),
    title: z.string().trim().min(1, "Informe o título.").max(200),
    project: z.string().trim().min(1, "Selecione um projeto.").max(200),
  }),
]);

export type OrganizeInboxInput = z.infer<typeof organizeSchema>;

export async function createTextCaptureAction(input: {
  title: string;
  content: string;
}): Promise<ActionResult> {
  return withUser(async (userId) => {
    const data = createTextCaptureSchema.parse(input);
    await db.insert(inboxItems).values({
      userId,
      kind: "text",
      status: "pending",
      title: data.title,
      content: data.content,
    });
  });
}

export async function createLinkCaptureAction(input: {
  title: string;
  url: string;
  content: string;
}): Promise<ActionResult> {
  return withUser(async (userId) => {
    const data = createLinkCaptureSchema.parse(input);
    await db.insert(inboxItems).values({
      userId,
      kind: "link",
      status: "pending",
      title: data.title || data.url,
      url: data.url,
      content: data.content,
    });
  });
}

export async function discardInboxItemAction(
  itemId: string,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const id = idSchema.parse(itemId);
    const [updated] = await db
      .update(inboxItems)
      .set({ status: "discarded", discardedAt: new Date() })
      .where(and(eq(inboxItems.id, id), eq(inboxItems.userId, userId)))
      .returning({ id: inboxItems.id });
    if (!updated) {
      throw new Error("Item não encontrado.");
    }
  });
}

export async function restoreInboxItemAction(
  itemId: string,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const id = idSchema.parse(itemId);
    const [updated] = await db
      .update(inboxItems)
      .set({ status: "pending", discardedAt: null })
      .where(and(eq(inboxItems.id, id), eq(inboxItems.userId, userId)))
      .returning({ id: inboxItems.id });
    if (!updated) {
      throw new Error("Item não encontrado.");
    }
  });
}

export async function deleteInboxItemForeverAction(
  itemId: string,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const id = idSchema.parse(itemId);
    const [item] = await db
      .select()
      .from(inboxItems)
      .where(and(eq(inboxItems.id, id), eq(inboxItems.userId, userId)))
      .limit(1);
    if (!item) {
      throw new Error("Item não encontrado.");
    }
    await db.transaction(async (tx) => {
      await tx
        .delete(inboxItems)
        .where(and(eq(inboxItems.id, id), eq(inboxItems.userId, userId)));
      if (item.noteId) {
        await tx
          .delete(notes)
          .where(and(eq(notes.id, item.noteId), eq(notes.userId, userId)));
      }
      if (item.docId) {
        await tx
          .delete(docs)
          .where(and(eq(docs.id, item.docId), eq(docs.userId, userId)));
      }
    });
  });
}

export async function organizeInboxItemAction(
  input: OrganizeInboxInput,
): Promise<ActionResult> {
  return withUser(async (userId) => {
    const data = organizeSchema.parse(input);
    const [item] = await db
      .select()
      .from(inboxItems)
      .where(and(eq(inboxItems.id, data.itemId), eq(inboxItems.userId, userId)))
      .limit(1);
    if (!item) {
      throw new Error("Captura não encontrada.");
    }

    const descriptionParts = [item.content, item.url ? `Link: ${item.url}` : ""]
      .filter(Boolean)
      .join("\n\n");

    let destinationId: string | null = null;

    switch (data.destination) {
      case "task": {
        const projectId = data.project
          ? await resolveProjectId(userId, data.project)
          : null;
        const [created] = await db
          .insert(tasks)
          .values({
            userId,
            title: data.title,
            description: descriptionParts,
            category: "Pessoal",
            date: data.date,
            priority: priorityFromLabel(data.priority),
            projectId,
            tags: [],
          })
          .returning({ id: tasks.id });
        destinationId = created?.id ?? null;
        break;
      }

      case "event": {
        const [created] = await db
          .insert(events)
          .values({
            userId,
            title: data.title,
            date: data.date,
            startTime: data.startTime,
            endTime: data.endTime,
            kind: "Compromisso",
            description: descriptionParts,
          })
          .returning({ id: events.id });
        destinationId = created?.id ?? null;
        break;
      }

      case "reminder": {
        const [created] = await db
          .insert(reminders)
          .values({
            userId,
            title: data.title,
            due: new Date(data.due),
            channel: "app",
          })
          .returning({ id: reminders.id });
        destinationId = created?.id ?? null;
        break;
      }

      case "note": {
        if (item.noteId) {
          const [updated] = await db
            .update(notes)
            .set({
              title: data.title,
              notebook: data.notebook,
              tag: data.tag,
              updatedAt: new Date(),
            })
            .where(and(eq(notes.id, item.noteId), eq(notes.userId, userId)))
            .returning({ id: notes.id });
          destinationId = updated?.id ?? item.noteId;
        } else {
          const [created] = await db
            .insert(notes)
            .values({
              userId,
              title: data.title,
              body: descriptionParts,
              notebook: data.notebook,
              tag: data.tag,
            })
            .returning({ id: notes.id });
          destinationId = created?.id ?? null;
        }
        break;
      }

      case "academic": {
        const [created] = await db
          .insert(studies)
          .values({
            userId,
            title: data.title,
            subject: data.courseName,
            kind: data.kind,
            date: data.date,
            minutes: 0,
            done: false,
          })
          .returning({ id: studies.id });
        destinationId = created?.id ?? null;
        break;
      }

      case "library": {
        const folderId = await resolveFolderId(userId, data.folder);
        if (item.docId) {
          const [updated] = await db
            .update(docs)
            .set({ name: data.title, folderId })
            .where(and(eq(docs.id, item.docId), eq(docs.userId, userId)))
            .returning({ id: docs.id });
          destinationId = updated?.id ?? item.docId;
        } else if (item.kind === "link" && item.url) {
          const [created] = await db
            .insert(docs)
            .values({
              userId,
              name: data.title,
              type: "LINK",
              size: 0,
              folderId,
              source: "link",
              url: item.url,
            })
            .returning({ id: docs.id });
          destinationId = created?.id ?? null;
        } else {
          const [created] = await db
            .insert(docs)
            .values({
              userId,
              name: data.title,
              type: "TEXT",
              size: Buffer.byteLength(descriptionParts, "utf8"),
              folderId,
              source: "link",
              url: null,
            })
            .returning({ id: docs.id });
          destinationId = created?.id ?? null;
        }
        break;
      }

      case "project": {
        const projectId = await resolveProjectId(userId, data.project);
        if (item.noteId) {
          await db
            .update(notes)
            .set({
              title: data.title,
              notebook: data.project,
              projectId,
              updatedAt: new Date(),
            })
            .where(and(eq(notes.id, item.noteId), eq(notes.userId, userId)));
          destinationId = item.noteId;
        } else {
          const [created] = await db
            .insert(notes)
            .values({
              userId,
              title: data.title,
              body: descriptionParts,
              notebook: data.project,
              tag: "Projeto",
              projectId,
            })
            .returning({ id: notes.id });
          destinationId = created?.id ?? null;
        }
        break;
      }
    }

    await db
      .update(inboxItems)
      .set({
        status: "organized",
        destination: data.destination,
        destinationId,
        organizedAt: new Date(),
      })
      .where(
        and(
          eq(inboxItems.id, idSchema.parse(data.itemId)),
          eq(inboxItems.userId, userId),
        ),
      );
  });
}

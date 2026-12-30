import "server-only";

import { and, asc, desc, eq, ne } from "drizzle-orm";

import { db } from "@/db";
import {
  academicCourses,
  docs,
  folders,
  inboxItems,
  notes,
  projects,
} from "@/db/schema";
import { countCanvasElements } from "@/modules/canvas/types";
import { formatDateTime } from "@/modules/planner/mappers";

import type { InboxItemDTO, InboxPageContext } from "./types";

export async function getInboxContextForUser(
  userId: string,
): Promise<InboxPageContext> {
  const [itemRows, projectRows, folderRows, courseRows, notebookRows] =
    await Promise.all([
      db
        .select({
          item: inboxItems,
          noteTitle: notes.title,
          noteBody: notes.body,
          noteCanvasData: notes.canvasData,
          docName: docs.name,
          docType: docs.type,
          docSize: docs.size,
        })
        .from(inboxItems)
        .leftJoin(notes, eq(inboxItems.noteId, notes.id))
        .leftJoin(docs, eq(inboxItems.docId, docs.id))
        .where(
          and(
            eq(inboxItems.userId, userId),
            ne(inboxItems.status, "organized"),
          ),
        )
        .orderBy(desc(inboxItems.updatedAt)),
      db
        .select({ id: projects.id, name: projects.name })
        .from(projects)
        .where(eq(projects.userId, userId))
        .orderBy(asc(projects.name)),
      db
        .select({ id: folders.id, name: folders.name })
        .from(folders)
        .where(eq(folders.userId, userId))
        .orderBy(asc(folders.name)),
      db
        .select({ id: academicCourses.id, name: academicCourses.name })
        .from(academicCourses)
        .where(eq(academicCourses.userId, userId))
        .orderBy(asc(academicCourses.name)),
      db
        .selectDistinct({ notebook: notes.notebook })
        .from(notes)
        .where(eq(notes.userId, userId))
        .orderBy(asc(notes.notebook)),
    ]);

  const toDTO = (row: (typeof itemRows)[number]): InboxItemDTO => {
    const it = row.item;
    const isNote = it.kind === "note";
    return {
      id: it.id,
      kind: it.kind,
      status: it.status,
      title: isNote && row.noteTitle ? row.noteTitle : it.title,
      content: isNote && row.noteBody !== null ? row.noteBody : it.content,
      url: it.url,
      noteId: it.noteId,
      docId: it.docId,
      docName: row.docName,
      docType: row.docType,
      docSize: row.docSize,
      noteElementCount: isNote ? countCanvasElements(row.noteCanvasData) : 0,
      destination: it.destination,
      destinationId: it.destinationId,
      createdAt: formatDateTime(it.createdAt),
      updatedAt: formatDateTime(it.updatedAt),
    };
  };

  const pending: InboxItemDTO[] = [];
  const discarded: InboxItemDTO[] = [];
  for (const row of itemRows) {
    if (row.item.status === "discarded") {
      discarded.push(toDTO(row));
    } else {
      pending.push(toDTO(row));
    }
  }

  const notebookSet = new Set<string>(["Pessoal", "Estudos", "Trabalho"]);
  for (const row of notebookRows) {
    if (row.notebook && row.notebook !== "Caixa de entrada") {
      notebookSet.add(row.notebook);
    }
  }

  return {
    pending,
    discarded,
    projects: projectRows,
    folders: folderRows,
    courses: courseRows,
    notebooks: Array.from(notebookSet).sort(),
  };
}

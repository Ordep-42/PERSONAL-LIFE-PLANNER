"use server";

import { and, eq, ilike, or } from "drizzle-orm";

import { db } from "@/db";
import {
  docs,
  events,
  goals,
  notes,
  projects,
  studies,
  tasks,
} from "@/db/schema";
import { requireUserId } from "@/modules/auth/session";

import type { SearchResult } from "./schema";

export async function searchAction(query: string): Promise<SearchResult[]> {
  const q = query.trim();
  if (!q) {
    return [];
  }

  let userId: string;
  try {
    userId = await requireUserId();
  } catch {
    return [];
  }

  const pattern = `%${q}%`;
  const [
    taskRows,
    projectRows,
    noteRows,
    eventRows,
    studyRows,
    docRows,
    goalRows,
  ] = await Promise.all([
    db
      .select()
      .from(tasks)
      .where(
        and(
          eq(tasks.userId, userId),
          or(ilike(tasks.title, pattern), ilike(tasks.description, pattern)),
        ),
      )
      .limit(5),
    db
      .select()
      .from(projects)
      .where(
        and(
          eq(projects.userId, userId),
          or(
            ilike(projects.name, pattern),
            ilike(projects.description, pattern),
          ),
        ),
      )
      .limit(5),
    db
      .select()
      .from(notes)
      .where(
        and(
          eq(notes.userId, userId),
          or(ilike(notes.title, pattern), ilike(notes.body, pattern)),
        ),
      )
      .limit(5),
    db
      .select()
      .from(events)
      .where(
        and(
          eq(events.userId, userId),
          or(ilike(events.title, pattern), ilike(events.description, pattern)),
        ),
      )
      .limit(5),
    db
      .select()
      .from(studies)
      .where(
        and(
          eq(studies.userId, userId),
          or(ilike(studies.title, pattern), ilike(studies.subject, pattern)),
        ),
      )
      .limit(5),
    db
      .select()
      .from(docs)
      .where(and(eq(docs.userId, userId), ilike(docs.name, pattern)))
      .limit(5),
    db
      .select()
      .from(goals)
      .where(
        and(
          eq(goals.userId, userId),
          or(ilike(goals.title, pattern), ilike(goals.why, pattern)),
        ),
      )
      .limit(5),
  ]);

  return [
    ...taskRows.map((row) => ({
      id: `task-${row.id}`,
      type: "Tarefa",
      title: row.title,
      detail: row.description,
      href: "/tarefas",
    })),
    ...projectRows.map((row) => ({
      id: `project-${row.id}`,
      type: "Projeto",
      title: row.name,
      detail: row.description,
      href: "/projetos",
    })),
    ...noteRows.map((row) => ({
      id: `note-${row.id}`,
      type: "Nota",
      title: row.title,
      detail: row.body,
      href:
        row.notebook === "Caixa de entrada"
          ? `/caixa-de-entrada/${row.id}`
          : "/notas",
    })),
    ...eventRows.map((row) => ({
      id: `event-${row.id}`,
      type: "Evento",
      title: row.title,
      detail: `${row.date} · ${row.kind}`,
      href: "/calendario",
    })),
    ...studyRows.map((row) => ({
      id: `study-${row.id}`,
      type: "Estudo",
      title: row.title,
      detail: row.subject,
      href: "/estudos",
    })),
    ...docRows.map((row) => ({
      id: `doc-${row.id}`,
      type: "Arquivo",
      title: row.name,
      detail: row.tags.join(" "),
      href: "/biblioteca",
    })),
    ...goalRows.map((row) => ({
      id: `goal-${row.id}`,
      type: "Meta",
      title: row.title,
      detail: row.why,
      href: "/metas",
    })),
  ];
}

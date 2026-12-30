import "server-only";

import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { folders, projects } from "@/db/schema";

import { folderNameSchema } from "./schema";

export async function resolveProjectId(userId: string, projectName: string) {
  const name = projectName.trim();
  if (!name) {
    return null;
  }
  const [project] = await db
    .select({ id: projects.id })
    .from(projects)
    .where(and(eq(projects.userId, userId), eq(projects.name, name)))
    .limit(1);
  return project?.id ?? null;
}

export async function resolveFolderId(userId: string, folderName: string) {
  const name = folderNameSchema.parse(folderName);
  const [existing] = await db
    .select({ id: folders.id })
    .from(folders)
    .where(and(eq(folders.userId, userId), eq(folders.name, name)))
    .limit(1);
  if (existing) {
    return existing.id;
  }
  const [created] = await db
    .insert(folders)
    .values({ userId, name })
    .returning({ id: folders.id });
  if (!created) {
    throw new Error("Não foi possível criar a pasta.");
  }
  return created.id;
}

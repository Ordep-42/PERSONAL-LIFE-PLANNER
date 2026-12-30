import "server-only";

import { and, eq, inArray } from "drizzle-orm";

import { db } from "@/db";
import { docBlobs, docs } from "@/db/schema";

import { getPlannerSnapshot } from "./queries";
import { type BackupData, backupSchema } from "./schema";

export async function buildBackup(userId: string): Promise<BackupData> {
  const snapshot = await getPlannerSnapshot(userId);
  const fileDocs = snapshot.data.docs.filter((doc) => doc.source === "file");

  const fileRows =
    fileDocs.length === 0
      ? []
      : await db
          .select({ id: docBlobs.docId, data: docBlobs.data })
          .from(docBlobs)
          .innerJoin(docs, eq(docs.id, docBlobs.docId))
          .where(
            and(
              eq(docs.userId, userId),
              inArray(
                docs.id,
                fileDocs.map((doc) => doc.id),
              ),
            ),
          );

  const typeByDocId = new Map(fileDocs.map((doc) => [doc.id, doc.type]));

  return backupSchema.parse({
    format: "personal-life-planner-backup",
    version: 4,
    exportedAt: new Date().toISOString(),
    data: snapshot.data,
    academic: snapshot.academic,
    integration: snapshot.integration,
    files: fileRows.map((row) => ({
      id: row.id,
      data: row.data.toString("base64"),
      type: typeByDocId.get(row.id) ?? "application/octet-stream",
    })),
  });
}

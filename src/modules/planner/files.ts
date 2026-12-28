import "server-only";

import { db } from "@/db";
import { docBlobs, docs } from "@/db/schema";

import { resolveFolderId } from "./helpers";

export const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_TOTAL_SIZE = 100 * 1024 * 1024;

export async function uploadFilesForUser(userId: string, formData: FormData) {
  const files = formData
    .getAll("files")
    .filter((value): value is File => value instanceof File);
  if (files.length === 0) {
    throw new Error("Nenhum arquivo selecionado.");
  }

  let totalSize = 0;
  for (const file of files) {
    if (file.size > MAX_FILE_SIZE) {
      throw new Error(`O arquivo ${file.name} excede o limite de 25 MB.`);
    }
    totalSize += file.size;
  }
  if (totalSize > MAX_TOTAL_SIZE) {
    throw new Error("O envio excede o limite total de 100 MB.");
  }

  const folderId = await resolveFolderId(userId, "Geral");

  return db.transaction(async (tx) => {
    let count = 0;
    for (const file of files) {
      const type =
        file.type || file.name.split(".").pop()?.toUpperCase() || "Arquivo";
      const [doc] = await tx
        .insert(docs)
        .values({
          userId,
          name: file.name,
          type,
          size: file.size,
          folderId,
          source: "file",
        })
        .returning({ id: docs.id });
      if (!doc) {
        throw new Error("Falha ao registrar arquivo.");
      }
      await tx.insert(docBlobs).values({
        docId: doc.id,
        data: Buffer.from(await file.arrayBuffer()),
      });
      count += 1;
    }
    return count;
  });
}

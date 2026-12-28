import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { auth } from "@/auth";
import { db } from "@/db";
import { docBlobs, docs } from "@/db/schema";

const idSchema = z.uuid();

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response("Não autorizado.", { status: 401 });
  }

  const parsedId = idSchema.safeParse((await params).id);
  if (!parsedId.success) {
    return new Response("Arquivo não encontrado.", { status: 404 });
  }

  const [file] = await db
    .select({
      name: docs.name,
      type: docs.type,
      data: docBlobs.data,
    })
    .from(docBlobs)
    .innerJoin(docs, eq(docs.id, docBlobs.docId))
    .where(
      and(
        eq(docs.id, parsedId.data),
        eq(docs.userId, session.user.id),
        eq(docs.source, "file"),
      ),
    )
    .limit(1);

  if (!file) {
    return new Response("Arquivo não encontrado.", { status: 404 });
  }

  const body = new Uint8Array(file.data);
  return new Response(body, {
    headers: {
      "Content-Type": file.type || "application/octet-stream",
      "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(file.name)}`,
      "Cache-Control": "private, no-store",
    },
  });
}

import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { db } from "@/db";
import { docBlobs, docs, inboxItems } from "@/db/schema";
import { MAX_FILE_SIZE } from "@/modules/planner/files";

export async function POST(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Envio inválido." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Nenhum arquivo selecionado." },
      { status: 400 },
    );
  }
  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: `O arquivo excede o limite de 25 MB.` },
      { status: 400 },
    );
  }

  const isImage = file.type.startsWith("image/");
  const customTitle = String(formData.get("title") ?? "").trim();
  const type =
    file.type || file.name.split(".").pop()?.toUpperCase() || "Arquivo";

  const created = await db.transaction(async (tx) => {
    const [doc] = await tx
      .insert(docs)
      .values({
        userId,
        name: customTitle || file.name,
        type,
        size: file.size,
        folderId: null,
        source: "file",
      })
      .returning({ id: docs.id });
    if (!doc) {
      throw new Error("Falha ao salvar arquivo.");
    }
    await tx.insert(docBlobs).values({
      docId: doc.id,
      data: Buffer.from(await file.arrayBuffer()),
    });
    const [item] = await tx
      .insert(inboxItems)
      .values({
        userId,
        kind: isImage ? "image" : "file",
        status: "pending",
        title: customTitle || file.name,
        content: "",
        docId: doc.id,
      })
      .returning({ id: inboxItems.id });
    return item;
  });

  return NextResponse.json({ ok: true, id: created?.id ?? null });
}

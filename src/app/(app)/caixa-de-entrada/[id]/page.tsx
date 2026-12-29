import { notFound } from "next/navigation";
import { z } from "zod";

import { NoteEditor } from "@/components/canvas/note-editor";
import { requireUserId } from "@/modules/auth/session";
import { getNoteByIdForUser } from "@/modules/planner/queries";

export default async function InboxNoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) {
    notFound();
  }

  const userId = await requireUserId();
  const result = await getNoteByIdForUser(userId, id);
  if (!result) {
    notFound();
  }

  return <NoteEditor initialNote={result.note} projects={result.projects} />;
}

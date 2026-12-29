import { NoteEditor } from "@/components/canvas/note-editor";
import { requireUserId } from "@/modules/auth/session";

export default async function NewInboxNotePage() {
  await requireUserId();

  return <NoteEditor />;
}

import { NoteEditor } from "@/components/canvas/note-editor";
import { requireUserId } from "@/modules/auth/session";
import { getProjectOptionsForUser } from "@/modules/planner/queries";

export default async function NewInboxNotePage() {
  const userId = await requireUserId();
  const projects = await getProjectOptionsForUser(userId);

  return <NoteEditor projects={projects} />;
}

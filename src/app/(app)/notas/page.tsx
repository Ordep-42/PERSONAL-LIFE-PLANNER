import { BookMarked } from "lucide-react";

import { DeleteRecordButton } from "@/components/app/delete-record-button";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeading } from "@/components/app/page-heading";
import { Card, CardContent } from "@/components/ui/card";
import { requireUserId } from "@/modules/auth/session";
import { findNavItem } from "@/modules/core/navigation";
import { getNotesForUser } from "@/modules/planner/queries";

import {
  CreateNoteDialog,
  EditNoteDialog,
  NoteExportButton,
} from "./note-dialogs";

export default async function NotesPage() {
  const userId = await requireUserId();
  const notes = await getNotesForUser(userId);
  const item = findNavItem("/notas");

  return (
    <div>
      <PageHeading
        title={item.label}
        description={item.description}
        action={<CreateNoteDialog />}
      />
      <Card className="mb-6">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <b className="text-sm font-semibold text-foreground">
              Cadernos digitais
            </b>
            <p className="mt-1 text-sm text-muted-foreground">
              Notas independentes organizadas por caderno e etiqueta.
            </p>
          </div>
        </CardContent>
      </Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {notes.map((note) => (
          <Card key={note.id} className="flex flex-col">
            <CardContent className="flex flex-1 flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-accent-foreground">
                  <BookMarked className="size-4" /> {note.notebook} · {note.tag}
                </span>
                <DeleteRecordButton
                  entityKey="notes"
                  id={note.id}
                  ariaLabel="Excluir nota"
                  title="Excluir nota?"
                />
              </div>
              <h3 className="mt-3 text-base font-bold text-foreground">
                {note.title}
              </h3>
              <p className="mt-2 line-clamp-5 flex-1 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                {note.body || "Sem conteúdo."}
              </p>
              <footer className="mt-4 flex flex-wrap items-center gap-3 border-t border-border pt-3 text-xs text-muted-foreground">
                <span className="flex-1">Atualizada {note.updated}</span>
                <EditNoteDialog note={note} />
                <NoteExportButton note={note} />
              </footer>
            </CardContent>
          </Card>
        ))}
      </div>
      {notes.length === 0 ? <EmptyState text="Nenhuma nota criada." /> : null}
    </div>
  );
}

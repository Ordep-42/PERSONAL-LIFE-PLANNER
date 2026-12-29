import { FolderKanban, NotebookPen, Plus } from "lucide-react";
import Link from "next/link";

import { DeleteRecordButton } from "@/components/app/delete-record-button";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeading } from "@/components/app/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireUserId } from "@/modules/auth/session";
import { findNavItem } from "@/modules/core/navigation";
import { getInboxNotesForUser } from "@/modules/planner/queries";

export default async function InboxPage() {
  const userId = await requireUserId();
  const { notes } = await getInboxNotesForUser(userId);
  const item = findNavItem("/caixa-de-entrada");

  return (
    <div>
      <PageHeading
        title={item.label}
        description="Notas rápidas em quadro branco com desenho, formas e texto."
        action={
          <Button asChild>
            <Link href="/caixa-de-entrada/nova">
              <Plus className="size-4" /> Nova nota
            </Link>
          </Button>
        }
      />

      {notes.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {notes.map((note) => {
            const elementCount = note.canvasData?.elements.length ?? 0;
            return (
              <Card
                key={note.id}
                className="flex flex-col transition-colors hover:border-primary/40"
              >
                <CardContent className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-accent-foreground">
                      <NotebookPen className="size-4" /> {note.tag}
                    </span>
                    <DeleteRecordButton
                      entityKey="notes"
                      id={note.id}
                      ariaLabel="Excluir nota"
                      title="Excluir nota?"
                    />
                  </div>

                  <Link
                    href={`/caixa-de-entrada/${note.id}`}
                    className="mt-3 block flex-1"
                  >
                    <h3 className="text-base font-bold text-foreground hover:text-primary">
                      {note.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                      {note.body ||
                        (elementCount > 0
                          ? `${elementCount} elemento(s) no quadro.`
                          : "Quadro em branco.")}
                    </p>
                  </Link>

                  <footer className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
                    <span className="flex-1">Atualizada {note.updated}</span>
                    {note.project ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground">
                        <FolderKanban className="size-3" /> {note.project}
                      </span>
                    ) : null}
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/caixa-de-entrada/${note.id}`}>Abrir</Link>
                    </Button>
                  </footer>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="p-5 sm:p-6">
            <EmptyState text="Nenhuma nota na caixa de entrada. Clique em “Nova nota” para abrir o quadro branco." />
          </CardContent>
        </Card>
      )}
    </div>
  );
}

"use client";

import type { UserNote } from "@planner/shared/schemas/workspace";
import { useState } from "react";
import { Button, Card, ConfirmDialog, EmptyState, Label, StatusNotice } from "@/components/ui";
import { downloadBlob } from "@/lib/file-store";
import { safeFileName, todayIso } from "@/lib/library-files";
import {
  groupNotesByNotebook,
  notebookNames,
  notebooksSummary,
  noteToMarkdown,
} from "@/lib/notebooks";
import { newId, useWorkspaceStore } from "@/lib/store/workspace";
import { useRehydrateStore } from "@/lib/store/persist";
import { NotebookNoteCard } from "./NotebookNoteCard";
import { NoteDialog, type NoteFormValues } from "./NoteDialog";

/** Janela aberta: nota nova, edição de uma nota, ou nenhuma. */
type Editing = { kind: "nova" } | { kind: "editar"; note: UserNote } | null;

/**
 * Seção "Cadernos" da tela Estudo e notas (veio do app do grupo, V3).
 * São notas de texto simples, separadas por caderno e etiqueta, guardadas na lista `notes`
 * do espaço pessoal (neste navegador). O documento com o editor, acima, continua igual.
 */
export function NotebooksSection() {
  // Garante que o que estava salvo no navegador foi carregado antes de gravar algo novo.
  useRehydrateStore(useWorkspaceStore);
  const notes = useWorkspaceStore((s) => s.notes);
  const add = useWorkspaceStore((s) => s.add);
  const update = useWorkspaceStore((s) => s.update);
  const remove = useWorkspaceStore((s) => s.remove);

  const [editing, setEditing] = useState<Editing>(null);
  const [toDelete, setToDelete] = useState<UserNote | null>(null);
  const [notice, setNotice] = useState("");

  const groups = groupNotesByNotebook(notes);

  function save(values: NoteFormValues) {
    const updatedAt = todayIso(new Date());
    if (editing?.kind === "editar") {
      update("notes", editing.note.id, { ...values, updatedAt });
      setNotice(`Nota atualizada: ${values.title}.`);
    } else {
      add("notes", { id: newId("nota"), ...values, updatedAt });
      setNotice(`Nota salva no caderno ${values.notebook}: ${values.title}.`);
    }
  }

  function exportNote(note: UserNote) {
    downloadBlob(
      new Blob([noteToMarkdown(note)], { type: "text/markdown;charset=utf-8" }),
      `${safeFileName(note.title)}.md`,
    );
    setNotice(`Nota exportada em um arquivo .md: ${note.title}.`);
  }

  return (
    <Card
      as="section"
      aria-labelledby="cadernos-titulo"
      padding="none"
      className="flex flex-col gap-4 px-5 py-6 md:px-7"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <Label>{notebooksSummary(notes)}</Label>
          <h2 id="cadernos-titulo" className="mt-1 text-[22px] font-semibold">
            Cadernos
          </h2>
          <p className="text-muted mt-1.5 max-w-[720px] text-[15px] leading-normal">
            Notas de texto simples, separadas por caderno e etiqueta. Ficam guardadas neste
            navegador.
          </p>
        </div>
        <Button size="sm" onClick={() => setEditing({ kind: "nova" })}>
          Nova nota
        </Button>
      </div>

      <StatusNotice message={notice} />

      {groups.length > 0 ? (
        groups.map((group) => (
          <section
            key={group.notebook}
            aria-label={`Caderno ${group.notebook}`}
            className="flex flex-col gap-3"
          >
            <h3 className="text-[17px] font-semibold">
              {group.notebook}{" "}
              <span className="text-muted font-mono text-[12px] font-normal">
                {group.notes.length === 1 ? "1 nota" : `${group.notes.length} notas`}
              </span>
            </h3>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-4">
              {group.notes.map((note) => (
                <NotebookNoteCard
                  key={note.id}
                  note={note}
                  onEdit={() => setEditing({ kind: "editar", note })}
                  onExport={() => exportNote(note)}
                  onDelete={() => setToDelete(note)}
                />
              ))}
            </div>
          </section>
        ))
      ) : (
        <EmptyState text="Nenhuma nota criada." />
      )}

      {editing ? (
        <NoteDialog
          note={editing.kind === "editar" ? editing.note : null}
          notebooks={notebookNames(notes)}
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
          onSave={save}
        />
      ) : null}

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => {
          if (!open) setToDelete(null);
        }}
        title="Apagar esta nota?"
        description={
          toDelete
            ? `A nota ${toDelete.title} será apagada. Não dá para desfazer.`
            : "A nota será apagada."
        }
        confirmLabel="Apagar"
        onConfirm={() => {
          if (toDelete) {
            remove("notes", toDelete.id);
            setNotice(`Nota apagada: ${toDelete.title}.`);
          }
        }}
      />
    </Card>
  );
}

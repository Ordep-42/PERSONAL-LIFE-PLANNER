"use client";

import type { UserNote } from "@planner/shared/schemas/workspace";
import { Button, Chip } from "@/components/ui";
import { formatIsoDateBR } from "@/lib/library-files";

type NotebookNoteCardProps = {
  note: UserNote;
  onEdit: () => void;
  onExport: () => void;
  onDelete: () => void;
};

/** Cartão de uma nota simples: etiqueta, título, começo do texto, data e as ações. */
export function NotebookNoteCard({ note, onEdit, onExport, onDelete }: NotebookNoteCardProps) {
  return (
    <article className="border-line bg-surface-2 rounded-card-sm flex flex-col gap-2 border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-muted font-mono text-[12px]">
          Atualizada em {formatIsoDateBR(note.updatedAt)}
        </span>
        {note.tag ? <Chip variant="outline">{note.tag}</Chip> : null}
      </div>
      <h4 className="text-[16px] leading-[1.3] font-semibold break-words">{note.title}</h4>
      {note.body.trim() ? (
        <p className="text-ink-2 line-clamp-4 text-[14px] leading-normal break-words whitespace-pre-wrap">
          {note.body}
        </p>
      ) : (
        <p className="text-muted text-[14px]">Nota sem conteúdo.</p>
      )}
      <div className="mt-auto flex flex-wrap gap-2 pt-1">
        <Button
          variant="secondary"
          size="sm"
          onClick={onEdit}
          aria-label={`Editar a nota ${note.title}`}
        >
          Editar
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={onExport}
          aria-label={`Exportar a nota ${note.title}`}
        >
          Exportar
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={onDelete}
          aria-label={`Apagar a nota ${note.title}`}
        >
          Apagar
        </Button>
      </div>
    </article>
  );
}

"use client";

import type { PageComment } from "@planner/shared/schemas/workspace";
import { Trash2 } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import {
  Button,
  Card,
  ConfirmDialog,
  FIELD_CLASSES,
  FormField,
  Label,
  StatusNotice,
  describedBy,
} from "@/components/ui";
import { commentsOfDocument, commentsToMarkdown } from "@/lib/comments-export";
import { downloadBlob } from "@/lib/file-store";
import { formatIsoDateBR, safeFileName, todayIso } from "@/lib/library-files";
import { newId, useWorkspaceStore } from "@/lib/store/workspace";

type FileCommentsProps = {
  docId: string;
  docName: string;
  /** Página que está aberta agora: o comentário novo fica ligado a ela. */
  page: number;
};

/**
 * Comentários por página de um arquivo (veio do app do grupo, V3).
 * Ficam guardados no Planner (lista `comments`), não dentro do arquivo PDF.
 * "Exportar comentários" baixa todos num arquivo de texto (.md).
 */
export function FileComments({ docId, docName, page }: FileCommentsProps) {
  const allComments = useWorkspaceStore((s) => s.comments);
  const add = useWorkspaceStore((s) => s.add);
  const remove = useWorkspaceStore((s) => s.remove);

  const [text, setText] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);
  const [notice, setNotice] = useState("");
  const [toDelete, setToDelete] = useState<PageComment | null>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const comments = commentsOfDocument(allComments, docId);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = text.trim();
    if (!clean) {
      setError("Escreva o comentário.");
      textRef.current?.focus();
      return;
    }
    add("comments", {
      id: newId("com"),
      docId,
      page,
      text: clean,
      createdAt: todayIso(new Date()),
    });
    setText("");
    setError(undefined);
    setNotice(`Comentário salvo na página ${page}.`);
  }

  function exportComments() {
    if (comments.length === 0) {
      setNotice("Este arquivo ainda não tem comentários para exportar.");
      return;
    }
    downloadBlob(
      new Blob([commentsToMarkdown(docName, comments)], { type: "text/markdown;charset=utf-8" }),
      `${safeFileName(docName)}-comentarios.md`,
    );
    setNotice(
      comments.length === 1
        ? "1 comentário exportado em um arquivo .md."
        : `${comments.length} comentários exportados em um arquivo .md.`,
    );
  }

  return (
    <Card as="section" aria-label="Comentários" padding="none" className="px-[22px] py-5">
      <Label as="h3">Comentários deste arquivo</Label>

      <form onSubmit={save} noValidate className="mt-3 flex flex-col gap-3">
        <FormField
          htmlFor="comentario-pagina"
          label={`Comentário para a página ${page}`}
          error={error}
        >
          <textarea
            id="comentario-pagina"
            ref={textRef}
            rows={3}
            value={text}
            onChange={(event) => setText(event.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy("comentario-pagina", error)}
            className={`${FIELD_CLASSES} py-2.5 leading-normal`}
          />
        </FormField>
        <Button type="submit" size="sm" className="self-start">
          Salvar comentário
        </Button>
      </form>

      <StatusNotice message={notice} className="mt-3" />

      {comments.length > 0 ? (
        <ul className="m-0 mt-3 flex list-none flex-col p-0">
          {comments.map((comment) => (
            <li
              key={comment.id}
              className="border-line flex items-start gap-3 border-t py-1 text-[14px] leading-[1.4]"
            >
              <div className="min-w-0 flex-1 py-[9px]">
                <span className="text-muted font-mono text-[12px] uppercase">
                  Pág. {comment.page} · {formatIsoDateBR(comment.createdAt)}
                </span>
                <p className="mt-0.5 break-words whitespace-pre-wrap">{comment.text}</p>
              </div>
              <button
                type="button"
                aria-label={`Apagar comentário da página ${comment.page}: ${comment.text.slice(0, 40)}`}
                onClick={() => setToDelete(comment)}
                className="text-muted flex size-11 shrink-0 items-center justify-center rounded-full bg-transparent"
              >
                <Trash2 size={16} strokeWidth={2} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted border-line mt-3 border-t pt-3 text-[14px]">
          Nenhum comentário neste arquivo.
        </p>
      )}

      <Button variant="secondary" size="sm" className="mt-3 w-full" onClick={exportComments}>
        Exportar comentários
      </Button>
      <p className="text-muted mt-2 text-[13px] leading-normal">
        Os comentários ficam guardados no Planner, neste navegador. O arquivo PDF não é alterado.
      </p>

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => {
          if (!open) setToDelete(null);
        }}
        title="Apagar este comentário?"
        description={
          toDelete
            ? `O comentário da página ${toDelete.page} será apagado. Não dá para desfazer.`
            : "O comentário será apagado."
        }
        confirmLabel="Apagar"
        onConfirm={() => {
          if (toDelete) {
            remove("comments", toDelete.id);
            setNotice(`Comentário da página ${toDelete.page} apagado.`);
          }
        }}
      />
    </Card>
  );
}

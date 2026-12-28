"use client";

import { ChevronLeft, ChevronRight, Download, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { DeleteButton } from "@/components/app/delete-button";
import { EmptyState } from "@/components/app/empty-state";
import { SelectControl } from "@/components/app/select-control";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-action";
import type { Annotation, Doc } from "@/modules/core/types";
import { downloadBlob } from "@/modules/core/utils";
import {
  createAnnotationAction,
  deleteRecordAction,
  setReadingPositionAction,
} from "@/modules/planner/actions";

export function ReaderPanel({
  docs,
  annotations,
  readingPositions,
  initialDocId,
}: {
  docs: Doc[];
  annotations: Annotation[];
  readingPositions: Record<string, number>;
  initialDocId: string;
}) {
  const { run, pending } = useAction();
  const pdfDocs = docs.filter(
    (doc) =>
      doc.type.toLowerCase().includes("pdf") ||
      doc.name.toLowerCase().endsWith(".pdf"),
  );
  const initialExists = pdfDocs.some((doc) => doc.id === initialDocId);
  const [selectedDocId, setSelectedDocId] = useState(
    initialExists ? initialDocId : "",
  );
  const [docUrl, setDocUrl] = useState("");
  const [docPage, setDocPage] = useState(
    initialDocId ? (readingPositions[initialDocId] ?? 1) : 1,
  );
  const [comment, setComment] = useState("");

  const activeDoc = pdfDocs.find((doc) => doc.id === selectedDocId) ?? null;
  const docAnnotations = annotations.filter(
    (annotation) => annotation.docId === selectedDocId,
  );

  useEffect(() => {
    if (!selectedDocId) {
      setDocUrl("");
      return;
    }
    let ignore = false;
    let objectUrl = "";
    setDocPage(readingPositions[selectedDocId] ?? 1);
    void fetch(`/api/files/${selectedDocId}`)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Arquivo não disponível.");
        }
        const blob = await response.blob();
        if (ignore) {
          return;
        }
        objectUrl = URL.createObjectURL(blob);
        setDocUrl((old) => {
          if (old) {
            URL.revokeObjectURL(old);
          }
          return objectUrl;
        });
      })
      .catch(() => {
        if (!ignore) {
          toast.error("Não foi possível abrir o arquivo.");
        }
      });
    return () => {
      ignore = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [selectedDocId, readingPositions]);

  function goToPage(next: number) {
    const page = Math.max(1, next);
    setDocPage(page);
    if (selectedDocId) {
      void run(() => setReadingPositionAction(selectedDocId, page));
    }
  }

  function saveComment() {
    if (!selectedDocId || !comment.trim()) {
      return;
    }
    void run(() => createAnnotationAction(selectedDocId, docPage, comment), {
      success: "Comentário salvo no Planner.",
      onSuccess: () => setComment(""),
    });
  }

  return (
    <>
      <div className="mb-4">
        <h3 className="text-base font-bold tracking-tight text-foreground">
          Leitor de documentos
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Abra um PDF da biblioteca para visualizar e registrar comentários.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full max-w-md">
          <SelectControl
            value={selectedDocId || "none"}
            onValueChange={(value) =>
              setSelectedDocId(value === "none" ? "" : value)
            }
            placeholder="Selecione um arquivo da biblioteca"
            options={[
              {
                value: "none",
                label: "Selecione um arquivo da biblioteca",
              },
              ...pdfDocs.map((doc) => ({
                value: doc.id,
                label: doc.name,
              })),
            ]}
          />
        </div>
        {activeDoc ? (
          <span className="truncate text-sm text-muted-foreground">
            {activeDoc.name}
          </span>
        ) : null}
      </div>

      {activeDoc && docUrl ? (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => goToPage(docPage - 1)}
            >
              <ChevronLeft className="size-4" /> Página anterior
            </Button>
            <span className="text-xs text-muted-foreground">
              Use os controles do visualizador para navegar e ampliar. Página
              anotada: {docPage}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => goToPage(docPage + 1)}
            >
              Próxima página <ChevronRight className="size-4" />
            </Button>
          </div>

          <iframe
            className="h-[60vh] min-h-96 w-full rounded-2xl border border-border bg-white"
            src={`${docUrl}#page=${docPage}&toolbar=1&navpanes=0`}
            title={activeDoc.name}
          />

          <div className="rounded-2xl border border-border bg-muted p-4">
            <label
              className="flex flex-col gap-2 text-xs font-semibold text-muted-foreground"
              htmlFor="reader-comment"
            >
              Comentário / anotação para a página {docPage}
              <Textarea
                id="reader-comment"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Registre uma observação sobre esta página..."
              />
            </label>
            <Button
              type="button"
              className="mt-3"
              disabled={pending}
              onClick={saveComment}
            >
              <Save className="size-4" /> Salvar comentário
            </Button>
          </div>

          <div className="space-y-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                downloadBlob(
                  new Blob(
                    [
                      docAnnotations
                        .map(
                          (annotation) =>
                            `Página ${annotation.page}: ${annotation.text}`,
                        )
                        .join("\n\n"),
                    ],
                    { type: "text/markdown" },
                  ),
                  `${activeDoc.name}-anotacoes.md`,
                )
              }
            >
              <Download className="size-4" /> Exportar comentários
            </Button>
            {docAnnotations.map((annotation) => (
              <div
                key={annotation.id}
                className="flex items-start gap-3 rounded-2xl border border-border bg-card p-3"
              >
                <span className="shrink-0 rounded-full bg-accent px-2 py-1 text-[10px] font-semibold text-accent-foreground">
                  Pág. {annotation.page}
                </span>
                <p className="flex-1 text-sm text-foreground">
                  {annotation.text}
                </p>
                <DeleteButton
                  ariaLabel="Excluir anotação"
                  title="Excluir anotação?"
                  onConfirm={() =>
                    deleteRecordAction("annotations", annotation.id)
                  }
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-5">
          <EmptyState text="Selecione um PDF da biblioteca para abrir o leitor." />
        </div>
      )}

      <p className="mt-5 rounded-2xl bg-muted p-4 text-xs leading-relaxed text-muted-foreground">
        Limite desta implementação: o navegador oferece visualização, zoom e
        pesquisa nativos do PDF. Os comentários ficam guardados no Planner;
        ainda não são incorporados ao arquivo PDF exportado. OCR e destaque
        textual permanente exigem uma biblioteca específica.
      </p>
    </>
  );
}

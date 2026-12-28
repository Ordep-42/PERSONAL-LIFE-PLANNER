"use client";

import {
  ChevronLeft,
  ChevronRight,
  Download,
  Save,
  Trash2,
} from "lucide-react";

import {
  Empty,
  iconButtonClass,
  PageHeading,
  PanelTitle,
  primaryButtonClass,
  secondaryButtonClass,
  selectClass,
  surfaceClass,
  textareaClass,
} from "@/components/app/primitives";
import { findNavItem } from "@/modules/core/navigation";
import { usePlanner } from "@/modules/core/planner-context";
import { downloadBlob } from "@/modules/core/utils";

export default function ReaderPage() {
  const {
    docs,
    activeDoc,
    docUrl,
    docPage,
    setDocPage,
    docComment,
    setDocComment,
    annotations,
    openDocument,
    saveComment,
    setReadingPosition,
    remove,
  } = usePlanner();
  const item = findNavItem("/leitor");
  const pdfDocs = docs.filter(
    (d) =>
      d.type.toLowerCase().includes("pdf") ||
      d.name.toLowerCase().endsWith(".pdf"),
  );

  const goToPage = (next: number) => {
    const page = Math.max(1, next);
    setDocPage(page);
    if (activeDoc) {
      setReadingPosition(activeDoc.id, page);
    }
  };

  return (
    <div>
      <PageHeading title={item.label} description={item.description} />
      <section className={`${surfaceClass} p-5 sm:p-6`}>
        <PanelTitle
          title="Leitor de documentos"
          sub="Abra um PDF da biblioteca para visualizar e registrar comentários."
        />
        <div className="flex flex-wrap items-center gap-3">
          <select
            className={`${selectClass} max-w-md`}
            value={activeDoc?.id || ""}
            onChange={(e) => {
              const d = docs.find((x) => x.id === e.target.value);
              if (d) {
                void openDocument(d);
              }
            }}
          >
            <option value="">Selecione um arquivo da biblioteca</option>
            {pdfDocs.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          {activeDoc ? (
            <span className="truncate text-sm text-[var(--app-muted)]">
              {activeDoc.name}
            </span>
          ) : null}
        </div>

        {activeDoc && docUrl ? (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                className={secondaryButtonClass}
                onClick={() => goToPage(docPage - 1)}
              >
                <ChevronLeft size={15} /> Página anterior
              </button>
              <span className="text-xs text-[var(--app-muted)]">
                Use os controles do visualizador para navegar e ampliar. Página
                anotada: {docPage}
              </span>
              <button
                type="button"
                className={secondaryButtonClass}
                onClick={() => goToPage(docPage + 1)}
              >
                Próxima página <ChevronRight size={15} />
              </button>
            </div>

            <iframe
              className="h-[60vh] min-h-96 w-full rounded-2xl border border-[var(--app-border)] bg-white"
              src={`${docUrl}#page=${docPage}&toolbar=1&navpanes=0`}
              title={activeDoc.name}
            />

            <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-muted)] p-4">
              <label className="flex flex-col gap-2 text-xs font-semibold text-[var(--app-muted)]">
                Comentário / anotação para a página {docPage}
                <textarea
                  className={textareaClass}
                  value={docComment}
                  onChange={(e) => setDocComment(e.target.value)}
                  placeholder="Registre uma observação sobre esta página..."
                />
              </label>
              <button
                type="button"
                className={`${primaryButtonClass} mt-3`}
                onClick={saveComment}
              >
                <Save size={15} /> Salvar comentário
              </button>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                className={secondaryButtonClass}
                onClick={() =>
                  downloadBlob(
                    new Blob(
                      [
                        annotations
                          .filter((a) => a.docId === activeDoc.id)
                          .map((a) => `Página ${a.page}: ${a.text}`)
                          .join("\n\n"),
                      ],
                      { type: "text/markdown" },
                    ),
                    `${activeDoc.name}-anotacoes.md`,
                  )
                }
              >
                <Download size={14} /> Exportar comentários
              </button>
              {annotations
                .filter((a) => a.docId === activeDoc.id)
                .map((a) => (
                  <div
                    key={a.id}
                    className="flex items-start gap-3 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-3"
                  >
                    <span className="shrink-0 rounded-full bg-[var(--app-accent)] px-2 py-1 text-[10px] font-semibold text-[var(--app-primary)]">
                      Pág. {a.page}
                    </span>
                    <p className="flex-1 text-sm text-[var(--app-text)]">
                      {a.text}
                    </p>
                    <button
                      type="button"
                      className={iconButtonClass}
                      aria-label="Excluir anotação"
                      onClick={() => remove("annotations", a.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
            </div>
          </div>
        ) : (
          <div className="mt-5">
            <Empty text="Selecione um PDF da biblioteca para abrir o leitor." />
          </div>
        )}

        <p className="mt-5 rounded-2xl bg-[var(--app-surface-muted)] p-4 text-xs leading-relaxed text-[var(--app-muted)]">
          Limite desta implementação: o navegador oferece visualização, zoom e
          pesquisa nativos do PDF. Os comentários ficam guardados no Planner;
          ainda não são incorporados ao arquivo PDF exportado. OCR e destaque
          textual permanente exigem uma biblioteca específica.
        </p>
      </section>
    </div>
  );
}

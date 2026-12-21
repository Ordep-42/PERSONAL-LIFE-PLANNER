"use client";

import { NOTEBOOK_PAGE_COUNT } from "@planner/shared/mocks/library";
import type { AnnotationSurface } from "@planner/shared/schemas/annotation";
import type { LibraryDocument } from "@planner/shared/schemas/document";
import Link from "next/link";
import { useState } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { SegmentedControl } from "@/components/ui";
import { annotationKey } from "@/lib/annotations";
import { NO_ANNOTATIONS, useAnnotationsStore, type PageRef } from "@/lib/store/annotations";
import { useWorkspaceStore } from "@/lib/store/workspace";
import { useRehydrateStore } from "@/lib/store/persist";
import { AnnotationList } from "./AnnotationList";
import { ExportNotesButton } from "./ExportNotesButton";
import { PageNav } from "./PageNav";
import { PageSurface, type NoteDraft } from "./PageSurface";
import { ReaderToolbar } from "./ReaderToolbar";
import { UsePagePanel } from "./UsePagePanel";

const SURFACE_OPTIONS = [
  { value: "pdf", label: "PDF" },
  { value: "caderno", label: "Caderno em branco" },
] as const;

/** Nome curto do tutor de cada coleção, para o botão "Perguntar ao tutor de …". */
const TUTOR_BY_PROJECT: Record<string, string> = {
  redes: "Redes",
  ed: "Estrutura de Dados",
  dissertacao: "Metodologia",
};

type ReaderScreenProps = { document: LibraryDocument };

/**
 * Leitor e caderno (DESIGN.md 5.8).
 * - Modo PDF: mostra o arquivo com o pdf.js e a camada de anotações por cima.
 * - Modo Caderno em branco: a mesma camada sobre um papel pontilhado.
 * As anotações ficam no store, separadas por documento, modo e página.
 * A página do PDF em que a pessoa parou fica salva, e o material reabre nela.
 */
export function ReaderScreen({ document }: ReaderScreenProps) {
  // Nota à mão abre direto no caderno; os outros materiais abrem no PDF.
  const [surface, setSurface] = useState<AnnotationSurface>(
    document.kind === "mao" ? "caderno" : "pdf",
  );
  const [pdfPages, setPdfPages] = useState<number | null>(null);
  // A última página lida do PDF fica salva no navegador (lista `readingPositions`).
  // Se a página salva for maior que o total do arquivo, fica na última.
  useRehydrateStore(useWorkspaceStore);
  const savedPage = useWorkspaceStore((s) => s.readingPositions[document.id]);
  const setReadingPosition = useWorkspaceStore((s) => s.setReadingPosition);
  const pdfPage = Math.max(1, Math.min(savedPage ?? 1, pdfPages ?? Number.MAX_SAFE_INTEGER));
  const [notebookPage, setNotebookPage] = useState(1);
  const [draft, setDraft] = useState<NoteDraft>(null);

  const isNotebook = surface === "caderno";
  const page = isNotebook ? notebookPage : pdfPage;
  const total = isNotebook ? NOTEBOOK_PAGE_COUNT : document.fileUrl ? pdfPages : 1;
  const pageRef: PageRef = { documentId: document.id, surface, page };
  const canAnnotate = isNotebook || Boolean(document.fileUrl);

  const key = annotationKey(pageRef.documentId, pageRef.surface, pageRef.page);
  const annotations = useAnnotationsStore((s) => s.byPage[key]) ?? NO_ANNOTATIONS;

  function changeSurface(next: AnnotationSurface) {
    setDraft(null);
    setSurface(next);
  }

  function changePage(next: number) {
    setDraft(null);
    if (isNotebook) setNotebookPage(next);
    else setReadingPosition(document.id, next);
  }

  /** Botão "Adicionar nota": abre a caixa numa posição fixa, uma abaixo da outra. */
  function addNoteByButton() {
    const notes = annotations.filter((annotation) => annotation.kind === "texto").length;
    setDraft({ x: 0.08, y: 0.06 + (notes % 12) * 0.07 });
  }

  /** Ferramenta Texto: abre a caixa onde a pessoa clicou, sem deixar sair da folha. */
  function addNoteAt(position: NoteDraft) {
    if (!position) {
      setDraft(null);
      return;
    }
    setDraft({ x: Math.min(position.x, 0.62), y: Math.min(position.y, 0.95) });
  }

  const title = isNotebook
    ? (document.notebookTitle ?? `Caderno · ${document.title}`)
    : document.title;

  return (
    <PageShell className="md:gap-6">
      <header className="flex flex-wrap items-center gap-3.5">
        <Link
          href="/biblioteca"
          className="text-muted inline-flex min-h-11 items-center text-[14px] no-underline"
        >
          ‹ Biblioteca
        </Link>
        <h1 className="flex-[1_1_260px] text-[22px] font-semibold">{title}</h1>
        <SegmentedControl
          label="Tipo de página"
          options={SURFACE_OPTIONS}
          value={surface}
          onChange={changeSurface}
        />
        <PageNav page={page} total={total} onChange={changePage} />
      </header>

      <ReaderToolbar />

      <div className="flex flex-wrap items-start gap-6">
        <section aria-label="Página" className="flex min-w-0 flex-[3_1_560px] justify-center">
          <PageSurface
            documentId={document.id}
            surface={surface}
            page={page}
            fileUrl={document.fileUrl}
            draft={draft}
            onDraftChange={addNoteAt}
            onPdfLoad={setPdfPages}
          />
        </section>

        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-4">
          <AnnotationList pageRef={pageRef} canAnnotate={canAnnotate} onAddNote={addNoteByButton} />
          <ExportNotesButton documentId={document.id} title={document.title} />
          <UsePagePanel tutorName={TUTOR_BY_PROJECT[document.projectId]} />
          <p className="text-muted px-1 text-[13px] leading-normal">
            Salvo · aparece igual no celular. As anotações ficam numa camada separada, então o PDF
            original não é alterado.
          </p>
        </div>
      </div>
    </PageShell>
  );
}

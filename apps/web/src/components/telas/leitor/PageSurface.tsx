"use client";

import type { AnnotationSurface } from "@planner/shared/schemas/annotation";
import dynamic from "next/dynamic";
import { useState } from "react";
import { COLOR_VALUE, DEFAULT_NOTE_FONT_SIZE } from "@/lib/annotations";
import { useAnnotationsStore, type PageRef } from "@/lib/store/annotations";
import { AnnotationLayer } from "./AnnotationLayer";
import { NoteInput } from "./NoteInput";
import { PageMessage } from "./PageMessage";
import { usePageWidth } from "./usePageWidth";

/*
 * O pdf.js só funciona no navegador. `ssr: false` faz o Next carregar este pedaço
 * apenas lá, e mostrar o texto de "carregando" enquanto isso.
 */
const PdfCanvas = dynamic(() => import("./PdfCanvas"), {
  ssr: false,
  loading: () => <PageMessage>Carregando o leitor de PDF…</PageMessage>,
});

/** Proporção largura ÷ altura de uma folha A4. Usada no caderno e antes de o PDF abrir. */
const A4_RATIO = 595 / 842;

export type NoteDraft = { x: number; y: number } | null;

type PageSurfaceProps = {
  documentId: string;
  surface: AnnotationSurface;
  page: number;
  /** Endereço do PDF. Sem arquivo, o modo PDF mostra um aviso. */
  fileUrl?: string;
  /** Nota que está sendo escrita agora (ou `null`). */
  draft: NoteDraft;
  onDraftChange: (draft: NoteDraft) => void;
  onPdfLoad: (numPages: number) => void;
};

/**
 * A "folha": o PDF (ou o papel pontilhado do caderno) e, por cima, a camada de anotações.
 * A folha é sempre branca, em qualquer modo de tela, porque representa o papel.
 */
export function PageSurface({
  documentId,
  surface,
  page,
  fileUrl,
  draft,
  onDraftChange,
  onPdfLoad,
}: PageSurfaceProps) {
  const { ref, width } = usePageWidth();
  const [pdfRatio, setPdfRatio] = useState(A4_RATIO);
  const color = useAnnotationsStore((s) => s.color);
  const addText = useAnnotationsStore((s) => s.addText);

  const isNotebook = surface === "caderno";
  const ratio = isNotebook ? A4_RATIO : pdfRatio;
  const height = width > 0 ? Math.round(width / ratio) : 0;
  const pageRef: PageRef = { documentId, surface, page };
  const missingFile = !isNotebook && !fileUrl;

  return (
    <div
      ref={ref}
      className="relative w-full max-w-[700px] overflow-hidden rounded-md bg-white text-[#1C1C1C] shadow-[0_2px_4px_rgba(0,0,0,.06),0_20px_50px_rgba(0,0,0,.10)]"
      style={{
        aspectRatio: String(ratio),
        // Caderno em branco: fundo pontilhado, um ponto a cada 24px.
        backgroundImage: isNotebook
          ? "radial-gradient(circle, #CFCFCF 1px, transparent 1.2px)"
          : undefined,
        backgroundSize: isNotebook ? "24px 24px" : undefined,
      }}
    >
      {missingFile ? (
        <PageMessage>
          Este material ainda não tem arquivo no Planner. O envio de arquivos entra na Fase 4. Você
          pode usar o caderno em branco.
        </PageMessage>
      ) : null}

      {!isNotebook && fileUrl && width > 0 ? (
        <PdfCanvas
          fileUrl={fileUrl}
          pageNumber={page}
          width={width}
          onDocumentLoad={onPdfLoad}
          onPageLoad={setPdfRatio}
        />
      ) : null}

      {!missingFile && width > 0 ? (
        <>
          <AnnotationLayer
            pageRef={pageRef}
            width={width}
            height={height}
            onRequestNote={onDraftChange}
          />
          {draft ? (
            <NoteInput
              // A chave faz a caixa recomeçar vazia quando a posição muda.
              key={`${draft.x}-${draft.y}`}
              x={draft.x}
              y={draft.y}
              pageWidth={width}
              color={COLOR_VALUE[color]}
              onSave={(text) => {
                addText({
                  ...pageRef,
                  color,
                  x: draft.x,
                  y: draft.y,
                  text,
                  fontSize: DEFAULT_NOTE_FONT_SIZE,
                });
                onDraftChange(null);
              }}
              onCancel={() => onDraftChange(null)}
            />
          ) : null}
        </>
      ) : null}
    </div>
  );
}

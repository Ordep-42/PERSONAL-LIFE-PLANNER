"use client";

import { Document, Page, pdfjs } from "react-pdf";
import { PageMessage } from "./PageMessage";

/*
 * O "worker" é a parte do pdf.js que lê o PDF em segundo plano. Ele é um arquivo separado,
 * servido de public/pdfjs/ (copiado por scripts/copiar-worker-pdf.mjs).
 * O react-pdf pede que esta linha fique no MESMO arquivo que usa <Document> e <Page>.
 */
pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";

// Fica fora do componente para ser sempre o mesmo objeto (senão o PDF recarregaria a cada desenho).
const PDF_OPTIONS = { standardFontDataUrl: "/pdfjs/standard_fonts/" };

type PdfCanvasProps = {
  fileUrl: string;
  /** Número da página, começando em 1. */
  pageNumber: number;
  /** Largura disponível em pixels. O pdf.js desenha a página exatamente nessa largura. */
  width: number;
  /** Chamado quando o PDF abre, com o total de páginas. */
  onDocumentLoad: (numPages: number) => void;
  /** Chamado quando a página abre, com a proporção largura ÷ altura da página. */
  onPageLoad: (ratio: number) => void;
};

/**
 * Desenha UMA página do PDF com o pdf.js (via react-pdf).
 * Este arquivo só roda no navegador: é carregado com next/dynamic e `ssr: false`.
 * As camadas de texto e de links do react-pdf ficam desligadas; a nossa camada de
 * anotações (AnnotationLayer) fica por cima, separada. O arquivo PDF nunca é alterado.
 */
export default function PdfCanvas({
  fileUrl,
  pageNumber,
  width,
  onDocumentLoad,
  onPageLoad,
}: PdfCanvasProps) {
  return (
    <Document
      file={fileUrl}
      options={PDF_OPTIONS}
      suspense={false}
      loading={<PageMessage>Carregando o PDF…</PageMessage>}
      error={<PageMessage>Não foi possível abrir o PDF.</PageMessage>}
      noData={<PageMessage>Este material não tem arquivo PDF.</PageMessage>}
      onLoadSuccess={(pdf) => onDocumentLoad(pdf.numPages)}
    >
      <Page
        pageNumber={pageNumber}
        width={width}
        suspense={false}
        renderTextLayer={false}
        renderAnnotationLayer={false}
        loading={<PageMessage>Carregando a página…</PageMessage>}
        error={<PageMessage>Não foi possível mostrar esta página.</PageMessage>}
        onLoadSuccess={(page) => onPageLoad(page.originalWidth / page.originalHeight)}
      />
    </Document>
  );
}

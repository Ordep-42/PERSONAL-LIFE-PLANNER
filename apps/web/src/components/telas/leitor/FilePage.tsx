"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { PageMessage } from "./PageMessage";
import { usePageWidth } from "./usePageWidth";

/* O pdf.js só funciona no navegador (mesma regra do PageSurface). */
const PdfCanvas = dynamic(() => import("./PdfCanvas"), {
  ssr: false,
  loading: () => <PageMessage>Carregando o leitor de PDF…</PageMessage>,
});

/** Proporção largura ÷ altura de uma folha A4, usada antes de o PDF abrir. */
const A4_RATIO = 595 / 842;

type FilePageProps = {
  /** Endereço temporário do arquivo (criado com URL.createObjectURL). */
  fileUrl: string;
  /** Número da página, começando em 1. */
  page: number;
  /** Chamado quando o PDF abre, com o total de páginas. */
  onPdfLoad: (numPages: number) => void;
};

/**
 * A "folha" de um PDF enviado pela pessoa: só o desenho da página, sem camada de anotações.
 * A folha é sempre branca, em qualquer modo de tela, porque representa o papel
 * (mesma regra do PageSurface).
 */
export function FilePage({ fileUrl, page, onPdfLoad }: FilePageProps) {
  const { ref, width } = usePageWidth();
  const [ratio, setRatio] = useState(A4_RATIO);

  return (
    <div
      ref={ref}
      className="relative w-full max-w-[700px] overflow-hidden rounded-md bg-white text-[#1C1C1C] shadow-[0_2px_4px_rgba(0,0,0,.06),0_20px_50px_rgba(0,0,0,.10)]"
      style={{ aspectRatio: String(ratio) }}
    >
      {width > 0 ? (
        <PdfCanvas
          fileUrl={fileUrl}
          pageNumber={page}
          width={width}
          onDocumentLoad={onPdfLoad}
          onPageLoad={setRatio}
        />
      ) : null}
    </div>
  );
}

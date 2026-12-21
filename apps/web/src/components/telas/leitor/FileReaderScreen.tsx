import Link from "next/link";
import { Suspense } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { FileReader } from "./FileReader";

/**
 * Tela /biblioteca/arquivo: leitor dos PDFs que a pessoa enviou em "Seus arquivos".
 * (Os materiais de exemplo continuam abrindo em /biblioteca/[id], no Leitor e caderno.)
 *
 * O <Suspense> é pedido pelo Next.js 16: o FileReader lê o `?id=` do endereço
 * (useSearchParams), e isso só é conhecido no navegador.
 */
export function FileReaderScreen() {
  return (
    <PageShell className="md:gap-6">
      <header className="flex flex-wrap items-center gap-3.5">
        <Link
          href="/biblioteca"
          className="text-muted inline-flex min-h-11 items-center text-[14px] no-underline"
        >
          ‹ Biblioteca
        </Link>
        <h1 className="flex-[1_1_260px] text-[22px] font-semibold">Arquivo da biblioteca</h1>
      </header>
      <Suspense
        fallback={
          <p role="status" className="text-muted text-[15px]">
            Abrindo o arquivo…
          </p>
        }
      >
        <FileReader />
      </Suspense>
    </PageShell>
  );
}

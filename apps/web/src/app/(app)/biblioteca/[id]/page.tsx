import { libraryDocuments } from "@planner/shared/mocks/library";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { ReaderScreen } from "@/components/telas/leitor/ReaderScreen";

export const metadata: Metadata = { title: "Leitor e caderno" };

/**
 * Diz ao Next quais endereços /biblioteca/[id] existem (um por material de exemplo).
 * Com isso o Next já monta essas páginas antes. Na Fase 4 os ids virão do banco.
 */
export function generateStaticParams() {
  return libraryDocuments.map((document) => ({ id: document.id }));
}

type Params = PageProps<"/biblioteca/[id]">["params"];

/** Descobre qual material abrir a partir do endereço e mostra o leitor. */
async function ReaderLoader({ params }: { params: Params }) {
  // No Next 16 os parâmetros do endereço chegam como uma promessa: é preciso esperar (await).
  const { id } = await params;
  const document = libraryDocuments.find((item) => item.id === id);
  // Endereço com id que não existe mostra a página "não encontrado".
  if (!document) notFound();

  return <ReaderScreen document={document} />;
}

/**
 * O <Suspense> é pedido pelo Next 16: o id vem do endereço, que muda de um material para outro.
 * A parte fixa da página (menu, moldura) aparece na hora; o leitor entra logo em seguida.
 */
export default function ReaderPage({ params }: PageProps<"/biblioteca/[id]">) {
  return (
    <Suspense
      fallback={
        <PageShell>
          <p role="status" className="text-muted text-[15px]">
            Abrindo o material…
          </p>
        </PageShell>
      }
    >
      <ReaderLoader params={params} />
    </Suspense>
  );
}

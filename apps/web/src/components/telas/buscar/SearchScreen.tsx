import { Suspense } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { PageHeader } from "@/components/ui";
import { SearchPanel } from "./SearchPanel";

/**
 * Tela Buscar em tudo (veio do app do grupo, V3).
 * O campo "Buscar em tudo" do menu lateral traz a pessoa para cá, com o texto no endereço (?q=).
 *
 * O <Suspense> é pedido pelo Next.js 16: o painel lê o endereço da página (useSearchParams),
 * e isso só é conhecido no navegador.
 */
export function SearchScreen() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Busca"
        title="Buscar em tudo"
        description="Procura nas telas e no que você criou: tarefas, projetos, notas, eventos, sessões de estudo, arquivos, metas, hábitos, lembretes e disciplinas."
      />
      <Suspense fallback={<p className="text-muted text-[15px]">Abrindo a busca…</p>}>
        <SearchPanel />
      </Suspense>
    </PageShell>
  );
}

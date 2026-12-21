"use client";

import { libraryCollections, libraryDocuments } from "@planner/shared/mocks/library";
import { PageShell } from "@/components/layout/PageShell";
import { ButtonLink, PageHeader } from "@/components/ui";
import { filterDocuments, librarySummary } from "@/lib/library";
import { useLibraryStore } from "@/lib/store/library";
import { CollectionsPanel } from "./CollectionsPanel";
import { DocumentCard } from "./DocumentCard";
import { LibraryFilters } from "./LibraryFilters";
import { YourFilesSection } from "./YourFilesSection";

/**
 * Tela Biblioteca (DESIGN.md 5.7): busca, filtros por tipo, coleções e a grade de materiais.
 * A busca e os filtros funcionam juntos sobre os dados de exemplo.
 * No fim da tela fica "Seus arquivos": os arquivos e links que a pessoa adicionou de verdade.
 */
export function LibraryScreen() {
  const query = useLibraryStore((s) => s.query);
  const kind = useLibraryStore((s) => s.kind);
  const collection = useLibraryStore((s) => s.collection);
  const setQuery = useLibraryStore((s) => s.setQuery);
  const setKind = useLibraryStore((s) => s.setKind);
  const toggleCollection = useLibraryStore((s) => s.toggleCollection);

  const visible = filterDocuments(libraryDocuments, { query, kind, collection });

  return (
    <PageShell className="md:gap-6">
      <PageHeader
        eyebrow={librarySummary(libraryDocuments)}
        title="Biblioteca"
        actions={
          <>
            {/* O contorno de foco fica na pílula inteira, porque o campo não tem borda própria. */}
            <label className="bg-surface focus-within:outline-ink flex min-h-11 w-full items-center gap-2 rounded-full px-4 shadow-[0_1px_2px_rgba(0,0,0,.05)] focus-within:outline-2 focus-within:outline-offset-2 sm:w-auto">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
                className="text-muted shrink-0"
              >
                <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
              </svg>
              <span className="visually-hidden">Buscar na biblioteca</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar título, autor ou trecho…"
                className="text-ink placeholder:text-muted min-h-11 w-full min-w-0 border-0 bg-transparent text-[14px] outline-none sm:w-60"
              />
            </label>
            {/* Leva para a seção "Seus arquivos", no fim desta tela. */}
            <ButtonLink size="sm" href="#seus-arquivos">
              Ir para Seus arquivos
            </ButtonLink>
          </>
        }
      />

      <LibraryFilters documents={libraryDocuments} value={kind} onChange={setKind} />

      <div className="flex flex-wrap items-start gap-6">
        <CollectionsPanel
          documents={libraryDocuments}
          collections={libraryCollections}
          value={collection}
          onToggle={toggleCollection}
        />

        <section aria-label="Materiais" className="flex min-w-0 flex-[999_1_600px] flex-col gap-3">
          {/* Lido pelo leitor de tela quando a busca ou um filtro muda a lista. */}
          <p role="status" className="visually-hidden">
            {visible.length === 1
              ? "1 material encontrado."
              : `${visible.length} materiais encontrados.`}
          </p>
          {visible.length > 0 ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-[18px]">
              {visible.map((document) => (
                <DocumentCard key={document.id} document={document} />
              ))}
            </div>
          ) : (
            <p className="bg-surface-2 text-ink-2 rounded-inner px-4 py-3 text-[15px]">
              Nenhum material encontrado com esta busca e estes filtros.
            </p>
          )}
        </section>
      </div>

      <YourFilesSection />
    </PageShell>
  );
}

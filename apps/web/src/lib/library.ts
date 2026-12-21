/**
 * Regras da Biblioteca: busca, filtros e contagens.
 * Funções puras (recebem a lista e devolvem o resultado), fáceis de testar.
 */
import type {
  DocumentKind,
  LibraryDocument,
  ReadingStatus,
} from "@planner/shared/schemas/document";

/** Filtro por tipo: um tipo de material ou "tudo". */
export type KindFilter = DocumentKind | "tudo";

/** Filtro por coleção: um projeto, um status de leitura ou nenhum (`null`). */
export type CollectionFilter =
  { type: "projeto"; id: string } | { type: "status"; status: ReadingStatus } | null;

export type LibraryFilters = {
  query: string;
  kind: KindFilter;
  collection: CollectionFilter;
};

/** Filtros em pílula, na ordem do protótipo. */
export const KIND_FILTERS: readonly { id: KindFilter; label: string }[] = [
  { id: "tudo", label: "Tudo" },
  { id: "livro", label: "Livros" },
  { id: "artigo", label: "Artigos" },
  { id: "pdf", label: "PDFs" },
  { id: "mao", label: "Notas à mão" },
];

/** Nome do tipo que aparece na capa do material. */
export const KIND_LABEL: Record<DocumentKind, string> = {
  livro: "Livro",
  pdf: "PDF",
  artigo: "Artigo",
  mao: "Nota à mão",
};

/** Status de leitura, na ordem do protótipo. */
export const STATUS_OPTIONS: readonly { id: ReadingStatus; label: string }[] = [
  { id: "lendo", label: "Lendo agora" },
  { id: "para-ler", label: "Para ler" },
  { id: "lido", label: "Lidos" },
];

/** Deixa o texto em minúsculas e sem acentos, para a busca achar "autonomia" e "Autonomía". */
export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/** Aplica a busca (título ou autor), o tipo e a coleção. A ordem da lista não muda. */
export function filterDocuments(
  documents: readonly LibraryDocument[],
  filters: LibraryFilters,
): LibraryDocument[] {
  const query = normalizeText(filters.query);
  return documents.filter((doc) => {
    if (filters.kind !== "tudo" && doc.kind !== filters.kind) return false;
    if (filters.collection?.type === "projeto" && doc.projectId !== filters.collection.id) {
      return false;
    }
    if (filters.collection?.type === "status" && doc.status !== filters.collection.status) {
      return false;
    }
    if (query === "") return true;
    return normalizeText(doc.title).includes(query) || normalizeText(doc.author).includes(query);
  });
}

export function countByKind(documents: readonly LibraryDocument[], kind: KindFilter): number {
  if (kind === "tudo") return documents.length;
  return documents.filter((doc) => doc.kind === kind).length;
}

export function countByProject(documents: readonly LibraryDocument[], projectId: string): number {
  return documents.filter((doc) => doc.projectId === projectId).length;
}

export function countByStatus(
  documents: readonly LibraryDocument[],
  status: ReadingStatus,
): number {
  return documents.filter((doc) => doc.status === status).length;
}

/** Rótulo acima do título. Ex.: "8 materiais · 3 lendo agora". */
export function librarySummary(documents: readonly LibraryDocument[]): string {
  const total = documents.length;
  const reading = countByStatus(documents, "lendo");
  return `${total} ${total === 1 ? "material" : "materiais"} · ${reading} lendo agora`;
}

/** Compara dois filtros de coleção. */
export function sameCollection(a: CollectionFilter, b: CollectionFilter): boolean {
  if (a === null || b === null) return a === b;
  if (a.type === "projeto" && b.type === "projeto") return a.id === b.id;
  if (a.type === "status" && b.type === "status") return a.status === b.status;
  return false;
}

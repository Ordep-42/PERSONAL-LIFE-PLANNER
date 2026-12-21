import { libraryDocuments } from "@planner/shared/mocks/library";
import { describe, expect, it } from "vitest";
import {
  countByKind,
  countByProject,
  countByStatus,
  filterDocuments,
  librarySummary,
  normalizeText,
  sameCollection,
  type LibraryFilters,
} from "./library";

const none: LibraryFilters = { query: "", kind: "tudo", collection: null };

describe("filtros da biblioteca", () => {
  it("sem filtro devolve tudo, na mesma ordem", () => {
    const result = filterDocuments(libraryDocuments, none);
    expect(result.map((d) => d.id)).toEqual(libraryDocuments.map((d) => d.id));
  });

  it("filtra por tipo", () => {
    const result = filterDocuments(libraryDocuments, { ...none, kind: "livro" });
    expect(result).toHaveLength(3);
    expect(result.every((d) => d.kind === "livro")).toBe(true);
  });

  it("busca por título ou autor, sem diferenciar acentos e maiúsculas", () => {
    expect(filterDocuments(libraryDocuments, { ...none, query: "freire" })).toHaveLength(2);
    expect(filterDocuments(libraryDocuments, { ...none, query: "ANOTACOES" })).toHaveLength(1);
    expect(filterDocuments(libraryDocuments, { ...none, query: "não existe" })).toHaveLength(0);
  });

  it("filtra por projeto e por status", () => {
    const byProject = filterDocuments(libraryDocuments, {
      ...none,
      collection: { type: "projeto", id: "redes" },
    });
    expect(byProject.map((d) => d.id)).toEqual([
      "apostila-redes-cap3",
      "redes-de-computadores",
      "anotacoes-da-aula-12",
    ]);
    const byStatus = filterDocuments(libraryDocuments, {
      ...none,
      collection: { type: "status", status: "lido" },
    });
    expect(byStatus).toHaveLength(2);
  });

  it("combina os filtros", () => {
    const result = filterDocuments(libraryDocuments, {
      query: "redes",
      kind: "pdf",
      collection: { type: "status", status: "lendo" },
    });
    expect(result.map((d) => d.id)).toEqual(["apostila-redes-cap3"]);
  });
});

describe("contagens da biblioteca", () => {
  it("conta por tipo como no protótipo", () => {
    expect(countByKind(libraryDocuments, "tudo")).toBe(8);
    expect(countByKind(libraryDocuments, "livro")).toBe(3);
    expect(countByKind(libraryDocuments, "artigo")).toBe(2);
    expect(countByKind(libraryDocuments, "pdf")).toBe(2);
    expect(countByKind(libraryDocuments, "mao")).toBe(1);
  });

  it("conta por projeto e por status", () => {
    expect(countByProject(libraryDocuments, "dissertacao")).toBe(3);
    expect(countByStatus(libraryDocuments, "lendo")).toBe(3);
    expect(countByStatus(libraryDocuments, "para-ler")).toBe(3);
    expect(countByStatus(libraryDocuments, "lido")).toBe(2);
  });

  it("monta o rótulo do topo", () => {
    expect(librarySummary(libraryDocuments)).toBe("8 materiais · 3 lendo agora");
    expect(librarySummary([])).toBe("0 materiais · 0 lendo agora");
  });
});

describe("ajudas", () => {
  it("normaliza o texto", () => {
    expect(normalizeText("  Anotações ")).toBe("anotacoes");
  });

  it("compara filtros de coleção", () => {
    expect(sameCollection(null, null)).toBe(true);
    expect(sameCollection({ type: "projeto", id: "a" }, { type: "projeto", id: "a" })).toBe(true);
    expect(sameCollection({ type: "projeto", id: "a" }, { type: "status", status: "lido" })).toBe(
      false,
    );
    expect(sameCollection({ type: "status", status: "lido" }, null)).toBe(false);
  });
});

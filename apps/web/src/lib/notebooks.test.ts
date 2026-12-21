import type { UserNote } from "@planner/shared/schemas/workspace";
import { describe, expect, it } from "vitest";
import { groupNotesByNotebook, notebookNames, notebooksSummary, noteToMarkdown } from "./notebooks";

const note = (id: string, notebook: string, tag = ""): UserNote => ({
  id,
  title: `Nota ${id}`,
  body: "Linha 1\nLinha 2",
  notebook,
  tag,
  updatedAt: "2026-12-21",
});

describe("groupNotesByNotebook", () => {
  it("agrupa por caderno, em ordem alfabética, mantendo a ordem das notas", () => {
    const groups = groupNotesByNotebook([
      note("1", "Redes"),
      note("2", "Dissertação"),
      note("3", "Redes"),
    ]);
    expect(groups.map((group) => group.notebook)).toEqual(["Dissertação", "Redes"]);
    expect(groups[1]?.notes.map((item) => item.id)).toEqual(["1", "3"]);
  });
  it("usa o caderno Geral quando o nome está vazio", () => {
    expect(notebookNames([note("1", "  ")])).toEqual(["Geral"]);
  });
});

describe("noteToMarkdown", () => {
  it("escreve título, caderno, etiqueta e conteúdo", () => {
    expect(noteToMarkdown(note("1", "Redes", "prova"))).toBe(
      "# Nota 1\n\nCaderno: Redes · Etiqueta: prova\n\nLinha 1\nLinha 2\n",
    );
  });
  it("não escreve a etiqueta quando ela está vazia", () => {
    expect(noteToMarkdown(note("1", "Redes"))).toContain("Caderno: Redes\n");
  });
});

describe("notebooksSummary", () => {
  it("usa singular e plural", () => {
    expect(notebooksSummary([note("1", "Redes")])).toBe("1 nota em 1 caderno");
    expect(notebooksSummary([note("1", "Redes"), note("2", "Outro")])).toBe(
      "2 notas em 2 cadernos",
    );
  });
});

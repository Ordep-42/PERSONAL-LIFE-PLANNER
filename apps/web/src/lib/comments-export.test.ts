import type { Annotation } from "@planner/shared/schemas/annotation";
import type { PageComment } from "@planner/shared/schemas/workspace";
import { describe, expect, it } from "vitest";
import {
  commentsOfDocument,
  commentsToMarkdown,
  textNotesOfDocument,
  textNotesToMarkdown,
} from "./comments-export";

// A lista do store guarda o mais novo primeiro.
const comments: PageComment[] = [
  { id: "c3", docId: "a", page: 1, text: "Segundo da página 1", createdAt: "2026-12-21" },
  { id: "c2", docId: "b", page: 1, text: "De outro arquivo", createdAt: "2026-12-21" },
  { id: "c1", docId: "a", page: 3, text: "Da página 3", createdAt: "2026-12-20" },
  { id: "c0", docId: "a", page: 1, text: "Primeiro da página 1", createdAt: "2026-12-20" },
];

describe("commentsOfDocument", () => {
  it("separa por material e ordena por página, do mais antigo ao mais novo", () => {
    expect(commentsOfDocument(comments, "a").map((comment) => comment.id)).toEqual([
      "c0",
      "c3",
      "c1",
    ]);
  });
});

describe("commentsToMarkdown", () => {
  it("agrupa por página", () => {
    const markdown = commentsToMarkdown("apostila.pdf", commentsOfDocument(comments, "a"));
    expect(markdown).toBe(
      [
        "# Comentários de apostila.pdf",
        "",
        "## Página 1",
        "",
        "- Primeiro da página 1",
        "",
        "- Segundo da página 1",
        "",
        "## Página 3",
        "",
        "- Da página 3",
        "",
      ].join("\n"),
    );
  });
  it("avisa quando não há comentário", () => {
    expect(commentsToMarkdown("a.pdf", [])).toContain("Nenhum comentário.");
  });
});

const text = (id: string, surface: "pdf" | "caderno", page: number, y: number): Annotation => ({
  id,
  documentId: "doc",
  surface,
  page,
  kind: "texto",
  color: "preto",
  x: 0.1,
  y,
  text: `nota ${id}`,
  fontSize: 0.034,
});

describe("notas de texto", () => {
  const byPage: Record<string, Annotation[]> = {
    k1: [
      text("b", "pdf", 2, 0.5),
      {
        id: "traco",
        documentId: "doc",
        surface: "pdf",
        page: 2,
        kind: "caneta",
        color: "preto",
        points: [[0.1, 0.1, 0.5]],
      },
    ],
    k2: [text("c", "caderno", 1, 0.2), { ...text("x", "pdf", 1, 0.1), documentId: "outro" }],
    k3: [text("a", "pdf", 1, 0.9)],
  };

  it("pega só as notas de texto do material, em ordem", () => {
    expect(textNotesOfDocument(byPage, "doc").map((note) => note.id)).toEqual(["a", "b", "c"]);
  });

  it("monta o Markdown por PDF/caderno e página", () => {
    const markdown = textNotesToMarkdown("Apostila", textNotesOfDocument(byPage, "doc"));
    expect(markdown).toContain("# Anotações de Apostila");
    expect(markdown).toContain("## PDF · página 1\n\n- nota a");
    expect(markdown).toContain("## PDF · página 2\n\n- nota b");
    expect(markdown).toContain("## Caderno em branco · página 1\n\n- nota c");
  });

  it("avisa quando não há nota de texto", () => {
    expect(textNotesToMarkdown("Apostila", [])).toContain("Nenhuma nota de texto.");
  });
});

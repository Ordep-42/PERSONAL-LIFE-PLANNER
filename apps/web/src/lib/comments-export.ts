/**
 * Monta os arquivos de texto (Markdown) que a pessoa baixa no leitor:
 * os comentários por página e as notas de texto escritas sobre a folha.
 * Funções puras: só recebem os dados e devolvem o texto.
 */
import type { Annotation, AnnotationSurface } from "@planner/shared/schemas/annotation";
import type { PageComment } from "@planner/shared/schemas/workspace";

/** Comentários de um material, na ordem das páginas (e, na mesma página, do mais antigo ao mais novo). */
export function commentsOfDocument(comments: readonly PageComment[], docId: string): PageComment[] {
  return comments
    .filter((comment) => comment.docId === docId)
    .map((comment, index) => ({ comment, index }))
    .sort((a, b) => a.comment.page - b.comment.page || b.index - a.index)
    .map((item) => item.comment);
}

/**
 * Markdown dos comentários de um material.
 * Ex.:
 *   # Comentários de apostila.pdf
 *
 *   ## Página 2
 *
 *   - Rever esta figura.
 */
export function commentsToMarkdown(docName: string, comments: readonly PageComment[]): string {
  const lines: string[] = [`# Comentários de ${docName}`, ""];
  if (comments.length === 0) {
    lines.push("Nenhum comentário.", "");
    return lines.join("\n");
  }
  // Espera a lista já na ordem de `commentsOfDocument`; aqui só garante a ordem das páginas.
  const sorted = [...comments].sort((a, b) => a.page - b.page);
  let currentPage: number | null = null;
  for (const comment of sorted) {
    if (comment.page !== currentPage) {
      currentPage = comment.page;
      lines.push(`## Página ${comment.page}`, "");
    }
    lines.push(`- ${comment.text.trim().split("\n").join("\n  ")}`, "");
  }
  return lines.join("\n");
}

const SURFACE_LABEL: Record<AnnotationSurface, string> = {
  pdf: "PDF",
  caderno: "Caderno em branco",
};

const SURFACE_ORDER: Record<AnnotationSurface, number> = { pdf: 0, caderno: 1 };

/** Notas de TEXTO de um material (ficam de fora os traços de caneta e de marca-texto). */
export function textNotesOfDocument(
  byPage: Record<string, readonly Annotation[]>,
  documentId: string,
): Extract<Annotation, { kind: "texto" }>[] {
  const notes: Extract<Annotation, { kind: "texto" }>[] = [];
  for (const list of Object.values(byPage)) {
    for (const annotation of list) {
      if (annotation.documentId === documentId && annotation.kind === "texto") {
        notes.push(annotation);
      }
    }
  }
  return notes.sort(
    (a, b) => SURFACE_ORDER[a.surface] - SURFACE_ORDER[b.surface] || a.page - b.page || a.y - b.y,
  );
}

/** Markdown das notas de texto de um material, separadas por PDF/caderno e por página. */
export function textNotesToMarkdown(
  docTitle: string,
  notes: readonly Extract<Annotation, { kind: "texto" }>[],
): string {
  const lines: string[] = [`# Anotações de ${docTitle}`, ""];
  if (notes.length === 0) {
    lines.push("Nenhuma nota de texto.", "");
    return lines.join("\n");
  }
  let currentGroup = "";
  for (const note of notes) {
    const group = `${SURFACE_LABEL[note.surface]} · página ${note.page}`;
    if (group !== currentGroup) {
      currentGroup = group;
      lines.push(`## ${group}`, "");
    }
    lines.push(`- ${note.text.trim().split("\n").join("\n  ")}`, "");
  }
  return lines.join("\n");
}

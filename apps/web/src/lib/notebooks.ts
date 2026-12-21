/**
 * Regras da seção "Cadernos" (tela Estudo e notas): notas de texto simples,
 * organizadas por caderno e etiqueta. Funções puras.
 */
import type { UserNote } from "@planner/shared/schemas/workspace";

/** Caderno usado quando a pessoa deixa o campo vazio. */
export const DEFAULT_NOTEBOOK = "Geral";

export type NotebookGroup = { notebook: string; notes: UserNote[] };

/**
 * Agrupa as notas por caderno. Os cadernos ficam em ordem alfabética
 * (sempre a mesma ordem: nada muda de lugar sozinho); as notas mantêm a ordem recebida.
 */
export function groupNotesByNotebook(notes: readonly UserNote[]): NotebookGroup[] {
  const groups = new Map<string, UserNote[]>();
  for (const note of notes) {
    const notebook = note.notebook.trim() || DEFAULT_NOTEBOOK;
    const list = groups.get(notebook);
    if (list) list.push(note);
    else groups.set(notebook, [note]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b, "pt-BR"))
    .map(([notebook, list]) => ({ notebook, notes: list }));
}

/** Nomes dos cadernos que já existem, em ordem alfabética (para sugerir no formulário). */
export function notebookNames(notes: readonly UserNote[]): string[] {
  return groupNotesByNotebook(notes).map((group) => group.notebook);
}

/** Texto do arquivo .md de uma nota: título, caderno, etiqueta e o conteúdo. */
export function noteToMarkdown(note: UserNote): string {
  const meta = [`Caderno: ${note.notebook.trim() || DEFAULT_NOTEBOOK}`];
  if (note.tag.trim()) meta.push(`Etiqueta: ${note.tag.trim()}`);
  return [`# ${note.title}`, "", meta.join(" · "), "", note.body.trim(), ""].join("\n");
}

/** Resumo da seção. Ex.: "3 notas em 2 cadernos". */
export function notebooksSummary(notes: readonly UserNote[]): string {
  const groups = groupNotesByNotebook(notes).length;
  const noteText = notes.length === 1 ? "1 nota" : `${notes.length} notas`;
  const groupText = groups === 1 ? "1 caderno" : `${groups} cadernos`;
  return `${noteText} em ${groupText}`;
}

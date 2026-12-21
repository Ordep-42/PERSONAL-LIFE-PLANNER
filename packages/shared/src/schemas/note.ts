import { z } from "zod";

/**
 * Nota (documento do editor) e fontes do caderno.
 * O conteúdo da nota é guardado em JSON, no formato do editor Tiptap.
 * No banco (Fase 3) vira a tabela `Note`.
 */

/** Uma "marca" do Tiptap: negrito, itálico, marca-texto... */
export const noteMarkSchema = z.object({
  type: z.string(),
  attrs: z.record(z.string(), z.unknown()).optional(),
});
export type NoteMark = z.infer<typeof noteMarkSchema>;

/** Um "nó" do Tiptap: parágrafo, título, lista de tarefas, texto... Um nó pode ter filhos. */
export type NoteNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: NoteNode[];
  marks?: NoteMark[];
  text?: string;
};

export const noteNodeSchema: z.ZodType<NoteNode> = z.lazy(() =>
  z.object({
    type: z.string(),
    attrs: z.record(z.string(), z.unknown()).optional(),
    content: z.array(noteNodeSchema).optional(),
    marks: z.array(noteMarkSchema).optional(),
    text: z.string().optional(),
  }),
);

export const noteSchema = z.object({
  id: z.string(),
  /** Caminho da pasta. Ex.: ["Mestrado", "Dissertação"]. */
  folderPath: z.array(z.string()),
  /** Nome do documento. Ex.: "Capítulo 2". */
  title: z.string().min(1),
  /** Texto de estado, do jeito que aparece na tela. */
  savedText: z.string(),
  /** Documento do Tiptap (o nó raiz tem type "doc"). */
  content: noteNodeSchema,
});
export type Note = z.infer<typeof noteSchema>;

/** Fonte do caderno: arquivo ou página que a IA pode usar para responder. */
export const studySourceSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  /** Tipo e detalhe, do jeito que aparece na tela. Ex.: "PDF · 148 páginas". */
  kind: z.string(),
  /** Se está marcada para a IA usar. */
  selected: z.boolean(),
});
export type StudySource = z.infer<typeof studySourceSchema>;

/** Citação de uma resposta da IA: de qual fonte e página veio. */
export const citationSchema = z.object({
  id: z.string(),
  label: z.string(),
});
export type Citation = z.infer<typeof citationSchema>;

/** Uma pergunta feita às fontes e a resposta com citações. */
export const sourceAnswerSchema = z.object({
  question: z.string(),
  /** `true` quando a pergunta foi falada (aparece um ícone de microfone). */
  spoken: z.boolean(),
  answer: z.string(),
  citations: z.array(citationSchema),
});
export type SourceAnswer = z.infer<typeof sourceAnswerSchema>;

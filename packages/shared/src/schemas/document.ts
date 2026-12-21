import { z } from "zod";

/**
 * Material da Biblioteca (tabela `Document` do ARQUITETURA.md).
 * O nome do tipo é `LibraryDocument` para não confundir com o `Document` do navegador.
 */

/** Tipo do material. "mao" = nota escrita à mão. */
export const documentKindSchema = z.enum(["livro", "pdf", "artigo", "mao"]);
export type DocumentKind = z.infer<typeof documentKindSchema>;

/** Status de leitura (coleção "Status" da Biblioteca). */
export const readingStatusSchema = z.enum(["lendo", "para-ler", "lido"]);
export type ReadingStatus = z.infer<typeof readingStatusSchema>;

export const libraryDocumentSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  /** Autor ou origem. Ex.: "Paulo Freire", "importado do Samsung Notes". */
  author: z.string(),
  kind: documentKindSchema,
  /** Progresso de leitura, de 0 a 100. */
  progress: z.number().int().min(0).max(100),
  status: readingStatusSchema,
  /** Coleção "Por projeto". Ex.: "dissertacao". */
  projectId: z.string(),
  /** Endereço do arquivo PDF. Na Fase 1 só o material de exemplo tem arquivo. */
  fileUrl: z.string().optional(),
  /** Título mostrado no modo "Caderno em branco". Ex.: "Caderno · Redes". */
  notebookTitle: z.string().optional(),
});
export type LibraryDocument = z.infer<typeof libraryDocumentSchema>;

/** Coleção da coluna "Por projeto". */
export const libraryCollectionSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
});
export type LibraryCollection = z.infer<typeof libraryCollectionSchema>;

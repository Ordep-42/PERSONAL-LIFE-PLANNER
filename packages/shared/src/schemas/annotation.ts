import { z } from "zod";

/**
 * Anotação sobre uma página (tabela `Annotation` do ARQUITETURA.md).
 *
 * Regra importante: o PDF original nunca é alterado. As anotações ficam guardadas
 * separadas, por documento e por página, e são desenhadas numa camada por cima.
 *
 * As posições são guardadas como FRAÇÃO da página (0 = borda esquerda/topo, 1 = borda
 * direita/fundo). Assim o desenho fica no lugar certo em qualquer tamanho de tela.
 */

/** Onde a anotação foi feita: sobre o PDF ou no caderno em branco. */
export const annotationSurfaceSchema = z.enum(["pdf", "caderno"]);
export type AnnotationSurface = z.infer<typeof annotationSurfaceSchema>;

/** As 3 cores da barra de ferramentas. "destaque" é a cor de destaque do modo de tela. */
export const annotationColorSchema = z.enum(["preto", "cinza", "destaque"]);
export type AnnotationColor = z.infer<typeof annotationColorSchema>;

/** Um ponto do traço: [x, y, pressão], todos de 0 a 1. */
export const strokePointSchema = z.tuple([
  z.number().min(0).max(1),
  z.number().min(0).max(1),
  z.number().min(0).max(1),
]);
export type StrokePoint = z.infer<typeof strokePointSchema>;

const baseSchema = z.object({
  id: z.string(),
  documentId: z.string(),
  surface: annotationSurfaceSchema,
  /** Número da página, começando em 1. */
  page: z.number().int().min(1),
  color: annotationColorSchema,
});

/** Traço de caneta ou de marca-texto. */
export const strokeAnnotationSchema = baseSchema.extend({
  kind: z.enum(["caneta", "marca"]),
  points: z.array(strokePointSchema).min(1),
});
export type StrokeAnnotation = z.infer<typeof strokeAnnotationSchema>;

/** Nota de texto (aparece na fonte de escrita à mão). */
export const textAnnotationSchema = baseSchema.extend({
  kind: z.literal("texto"),
  /** Canto superior esquerdo da nota, em fração da página. */
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  /** Texto da nota. Pode ter quebras de linha (\n). */
  text: z.string().min(1),
  /** Tamanho da letra como fração da largura da página (0.034 ≈ 24px numa página de 700px). */
  fontSize: z.number().min(0.01).max(0.1),
});
export type TextAnnotation = z.infer<typeof textAnnotationSchema>;

export const annotationSchema = z.discriminatedUnion("kind", [
  strokeAnnotationSchema,
  textAnnotationSchema,
]);
export type Annotation = z.infer<typeof annotationSchema>;

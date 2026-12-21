/**
 * Regras da camada de anotações do leitor (caneta, marca-texto, texto e borracha).
 * Funções puras: não mexem na tela nem no store, só calculam.
 *
 * Lembrete: as anotações guardam posições como FRAÇÃO da página (0 a 1).
 * Para desenhar, multiplicamos pela largura e altura atuais da página, em pixels.
 */
import type {
  Annotation,
  AnnotationColor,
  AnnotationSurface,
  StrokeAnnotation,
  StrokePoint,
  TextAnnotation,
} from "@planner/shared/schemas/annotation";
import { getStroke } from "perfect-freehand";

/** Ferramentas da barra, na ordem do protótipo. */
export const ANNOTATION_TOOLS = ["ponteiro", "caneta", "marca", "texto", "borracha"] as const;
export type AnnotationTool = (typeof ANNOTATION_TOOLS)[number];

/** Nome no botão de cada ferramenta. */
export const TOOL_LABEL: Record<AnnotationTool, string> = {
  ponteiro: "Selecionar",
  caneta: "Caneta",
  marca: "Marca-texto",
  texto: "Texto",
  borracha: "Borracha",
};

/** Nome na dica ao lado das cores. */
const TOOL_HINT: Record<AnnotationTool, string> = {
  ponteiro: "Selecionando",
  caneta: "Caneta",
  marca: "Marca-texto",
  texto: "Caixa de texto",
  borracha: "Borracha",
};

export const ANNOTATION_COLORS: readonly AnnotationColor[] = ["preto", "cinza", "destaque"];

/** Cor usada no desenho. "destaque" segue a cor de destaque do modo de tela (limão no Calmo). */
export const COLOR_VALUE: Record<AnnotationColor, string> = {
  preto: "#141414",
  cinza: "#8C8C8C",
  destaque: "var(--hi)",
};

/** Opacidade do marca-texto (DESIGN.md 5.8 e PROMPT: 40%). */
export const HIGHLIGHTER_OPACITY = 0.4;

/** Tamanho padrão da letra das notas: 0.034 da largura ≈ 24px numa página de 700px. */
export const DEFAULT_NOTE_FONT_SIZE = 0.034;

/** Dica mono da barra. Ex.: "Caneta · preto". Borracha e Selecionar não usam cor. */
export function toolHint(tool: AnnotationTool, color: AnnotationColor): string {
  if (tool === "borracha" || tool === "ponteiro") return TOOL_HINT[tool];
  return `${TOOL_HINT[tool]} · ${color}`;
}

/** As ferramentas que precisam capturar o ponteiro sobre a página. */
export function toolUsesPointer(tool: AnnotationTool): boolean {
  return tool !== "ponteiro";
}

/** Chave do "escaninho" onde ficam as anotações de uma página de um documento. */
export function annotationKey(
  documentId: string,
  surface: AnnotationSurface,
  page: number,
): string {
  return `${documentId}:${surface}:${page}`;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/**
 * Converte a posição do ponteiro na tela em um ponto do traço (fração da página).
 * `rect` é a posição e o tamanho da página na tela.
 */
export function toStrokePoint(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  pressure: number,
): StrokePoint {
  const x = rect.width > 0 ? (clientX - rect.left) / rect.width : 0;
  const y = rect.height > 0 ? (clientY - rect.top) / rect.height : 0;
  // O mouse informa pressão 0 ou 0.5; usamos 0.5 quando não há pressão de verdade.
  const safePressure = pressure > 0 ? pressure : 0.5;
  return [clamp01(x), clamp01(y), clamp01(safePressure)];
}

/** Espessura do traço em pixels, proporcional à largura da página. */
export function strokeSize(kind: StrokeAnnotation["kind"], pageWidth: number): number {
  return kind === "marca" ? Math.max(10, pageWidth * 0.028) : Math.max(2, pageWidth * 0.0045);
}

/**
 * Transforma o contorno devolvido pelo perfect-freehand em um caminho SVG (atributo `d`).
 * O contorno é uma lista de pontos em volta do traço; ligamos com curvas suaves e fechamos.
 */
export function outlineToSvgPath(outline: readonly (readonly number[])[]): string {
  const first = outline[0];
  if (!first) return "";
  const round = (n: number) => Math.round(n * 100) / 100;
  let d = `M ${round(first[0] ?? 0)} ${round(first[1] ?? 0)} Q`;
  for (let i = 0; i < outline.length; i++) {
    const current = outline[i];
    const next = outline[(i + 1) % outline.length];
    if (!current || !next) continue;
    const [x0 = 0, y0 = 0] = current;
    const [x1 = 0, y1 = 0] = next;
    d += ` ${round(x0)} ${round(y0)} ${round((x0 + x1) / 2)} ${round((y0 + y1) / 2)}`;
  }
  return `${d} Z`;
}

/**
 * Traço (pontos em fração) → caminho SVG em pixels, para uma página de `width` x `height`.
 * A caneta afina nas pontas, como tinta; o marca-texto tem espessura constante.
 */
export function strokeToSvgPath(
  points: readonly StrokePoint[],
  kind: StrokeAnnotation["kind"],
  width: number,
  height: number,
): string {
  if (points.length === 0 || width <= 0 || height <= 0) return "";
  const pixels = points.map(([x, y, pressure]) => [x * width, y * height, pressure]);
  // Só confiamos na pressão quando a caneta de verdade informou valores diferentes de 0.5.
  const hasRealPressure = points.some(([, , pressure]) => pressure !== 0.5);
  const outline =
    kind === "marca"
      ? getStroke(pixels, {
          size: strokeSize(kind, width),
          thinning: 0,
          smoothing: 0.5,
          streamline: 0.5,
          simulatePressure: false,
        })
      : getStroke(pixels, {
          size: strokeSize(kind, width),
          thinning: 0.5,
          smoothing: 0.5,
          streamline: 0.5,
          simulatePressure: !hasRealPressure,
        });
  return outlineToSvgPath(outline);
}

type Pixel = { x: number; y: number };

/** Menor distância (em pixels) do ponto `p` até o segmento de reta `a`–`b`. */
export function distanceToSegment(p: Pixel, a: Pixel, b: Pixel): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  // t diz em que parte do segmento fica o ponto mais próximo (0 = em a, 1 = em b).
  const t = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSquared));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/** A borracha (em `target`, pixels) encosta neste traço? */
export function hitsStroke(
  stroke: StrokeAnnotation,
  target: Pixel,
  width: number,
  height: number,
  tolerance: number,
): boolean {
  const reach = tolerance + strokeSize(stroke.kind, width) / 2;
  const pixels = stroke.points.map(([x, y]) => ({ x: x * width, y: y * height }));
  const first = pixels[0];
  if (!first) return false;
  if (pixels.length === 1) return Math.hypot(target.x - first.x, target.y - first.y) <= reach;
  for (let i = 1; i < pixels.length; i++) {
    const a = pixels[i - 1];
    const b = pixels[i];
    if (a && b && distanceToSegment(target, a, b) <= reach) return true;
  }
  return false;
}

/** Caixa aproximada (em pixels) ocupada por uma nota de texto. */
export function textBox(
  note: TextAnnotation,
  width: number,
  height: number,
): { left: number; top: number; width: number; height: number } {
  const lines = note.text.split("\n");
  const fontPx = note.fontSize * width;
  const longest = lines.reduce((max, line) => Math.max(max, line.length), 0);
  return {
    left: note.x * width,
    top: note.y * height,
    // Na fonte de escrita à mão, cada letra ocupa perto de 0,42 do tamanho da fonte.
    width: Math.max(fontPx, longest * fontPx * 0.42),
    height: lines.length * fontPx * 1.1,
  };
}

/** A borracha encosta nesta nota de texto? */
export function hitsText(
  note: TextAnnotation,
  target: Pixel,
  width: number,
  height: number,
  tolerance: number,
): boolean {
  const box = textBox(note, width, height);
  return (
    target.x >= box.left - tolerance &&
    target.x <= box.left + box.width + tolerance &&
    target.y >= box.top - tolerance &&
    target.y <= box.top + box.height + tolerance
  );
}

/**
 * Qual anotação está no ponto tocado? Devolve o id da que foi desenhada por último
 * (a que está por cima), ou `null` se não tocou em nenhuma.
 * `point` vem em fração da página; `width`/`height` são o tamanho atual em pixels.
 */
export function findAnnotationAt(
  annotations: readonly Annotation[],
  point: { x: number; y: number },
  width: number,
  height: number,
  tolerance = 6,
): string | null {
  const target = { x: point.x * width, y: point.y * height };
  for (let i = annotations.length - 1; i >= 0; i--) {
    const annotation = annotations[i];
    if (!annotation) continue;
    const hit =
      annotation.kind === "texto"
        ? hitsText(annotation, target, width, height, tolerance)
        : hitsStroke(annotation, target, width, height, tolerance);
    if (hit) return annotation.id;
  }
  return null;
}

/** Texto da lista "Anotações desta página". Ex.: "Marca-texto", "Nota: cai na prova!". */
export function describeAnnotation(annotation: Annotation): string {
  if (annotation.kind !== "texto") {
    return annotation.kind === "marca" ? "Marca-texto" : "Caneta";
  }
  const firstLine = annotation.text.split("\n").join(" ");
  const short = firstLine.length > 40 ? `${firstLine.slice(0, 40)}…` : firstLine;
  return `Nota: ${short}`;
}

export type PaperStyle = "blank" | "lined" | "grid" | "dotted";

export type CanvasThemeMode = "system" | "light" | "dark";

export type PenTip = "ballpoint" | "fountain" | "brush" | "calligraphy";

export type HighlighterTip = "flat" | "round";

export type EraserMode = "stroke" | "area";

export type SelectionMode = "lasso" | "rect";

export type CanvasTool =
  | "hand"
  | "select"
  | "eyedropper"
  | "pen"
  | "highlighter"
  | "eraser"
  | "rect"
  | "ellipse"
  | "triangle"
  | "arrow"
  | "text";

export type StrokePoint = [number, number, number];

export type BaseElement = {
  id: string;
  x: number;
  y: number;
  rotation?: number;
  scaleX?: number;
  scaleY?: number;
};

export type FreehandElement = BaseElement & {
  type: "freehand";
  tool: "pen" | "highlighter";
  tip?: PenTip | HighlighterTip;
  points: StrokePoint[];
  color: string;
  size: number;
  opacity: number;
  streamline?: number;
};

export type EraserAreaElement = BaseElement & {
  type: "eraser_area";
  points: StrokePoint[];
  size: number;
  target?: "all" | "highlighter";
};

export type ShapeElement = BaseElement & {
  type:
    | "rect"
    | "ellipse"
    | "triangle"
    | "diamond"
    | "pentagon"
    | "hexagon"
    | "star";
  width: number;
  height: number;
  stroke: string;
  fill: string;
  strokeWidth: number;
  opacity?: number;
};

export type LinearElement = BaseElement & {
  type: "line" | "arrow";
  points: number[];
  stroke: string;
  strokeWidth: number;
};

export type TextElement = BaseElement & {
  type: "text";
  text: string;
  width: number;
  fontSize: number;
  fontFamily: string;
  fill: string;
  backgroundColor?: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  align: "left" | "center" | "right";
};

export type CanvasElement =
  | FreehandElement
  | EraserAreaElement
  | ShapeElement
  | LinearElement
  | TextElement;

export type CanvasPage = {
  id: string;
  elements: CanvasElement[];
};

export type CanvasDocument = {
  version: 1;
  paper: PaperStyle;
  backgroundColor: string;
  themeMode?: CanvasThemeMode;
  elements: CanvasElement[];
  pages?: CanvasPage[];
};

/**
 * Samsung Tab S9 FE aspect ratio (2304 x 1440 = 16:10).
 * In portrait notebook orientation that is 10:16 -> 800 x 1280 logical units.
 */
export const PAGE_WIDTH = 800;
export const PAGE_HEIGHT = 1280;
export const PAGE_GAP = 16;

export const INBOX_NOTEBOOK = "Caixa de entrada";

export function createDefaultPage(id = "page-1"): CanvasPage {
  return { id, elements: [] };
}

export const DEFAULT_CANVAS_DOCUMENT: CanvasDocument = {
  version: 1,
  paper: "lined",
  backgroundColor: "#fffdf9",
  themeMode: "system",
  elements: [],
  pages: [createDefaultPage()],
};

export function getDocumentPages(
  doc: CanvasDocument | null | undefined,
): CanvasPage[] {
  if (!doc) {
    return [createDefaultPage()];
  }
  if (doc.pages && doc.pages.length > 0) {
    return doc.pages;
  }
  return [{ id: "page-1", elements: doc.elements ?? [] }];
}

export function extractTextFromCanvas(
  doc: CanvasDocument | null | undefined,
): string {
  if (!doc) {
    return "";
  }
  const pages = getDocumentPages(doc);
  return pages
    .flatMap((page) => page.elements)
    .filter((el): el is TextElement => el.type === "text")
    .map((el) => el.text.trim())
    .filter(Boolean)
    .join("\n");
}

export function countCanvasElements(
  doc: CanvasDocument | null | undefined,
): number {
  if (!doc) {
    return 0;
  }
  return getDocumentPages(doc).reduce(
    (sum, page) =>
      sum + page.elements.filter((el) => el.type !== "eraser_area").length,
    0,
  );
}

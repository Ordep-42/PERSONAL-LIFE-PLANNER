export type PaperStyle = "blank" | "lined" | "grid" | "dotted";

export type CanvasTool =
  | "select"
  | "pen"
  | "highlighter"
  | "eraser"
  | "rect"
  | "ellipse"
  | "line"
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
  points: StrokePoint[];
  color: string;
  size: number;
  opacity: number;
};

export type ShapeElement = BaseElement & {
  type: "rect" | "ellipse";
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
  bold: boolean;
  italic: boolean;
  underline: boolean;
  align: "left" | "center" | "right";
};

export type CanvasElement =
  | FreehandElement
  | ShapeElement
  | LinearElement
  | TextElement;

export type CanvasDocument = {
  version: 1;
  paper: PaperStyle;
  backgroundColor: string;
  elements: CanvasElement[];
};

export const DEFAULT_CANVAS_DOCUMENT: CanvasDocument = {
  version: 1,
  paper: "lined",
  backgroundColor: "#fffdf9",
  elements: [],
};

export const INBOX_NOTEBOOK = "Caixa de entrada";

export function extractTextFromCanvas(
  doc: CanvasDocument | null | undefined,
): string {
  if (!doc) {
    return "";
  }
  return doc.elements
    .filter((el): el is TextElement => el.type === "text")
    .map((el) => el.text.trim())
    .filter(Boolean)
    .join("\n");
}

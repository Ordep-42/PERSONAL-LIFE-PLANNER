import { z } from "zod";

const baseElementSchema = z.object({
  id: z.string().min(1).max(120),
  x: z.number().finite(),
  y: z.number().finite(),
  rotation: z.number().finite().optional(),
  scaleX: z.number().finite().optional(),
  scaleY: z.number().finite().optional(),
});

const strokePointSchema = z.tuple([
  z.number().finite(),
  z.number().finite(),
  z.number().finite(),
]);

const freehandElementSchema = baseElementSchema.extend({
  type: z.literal("freehand"),
  tool: z.enum(["pen", "highlighter"]),
  tip: z
    .enum(["ballpoint", "fountain", "brush", "calligraphy", "flat", "round"])
    .optional(),
  points: z.array(strokePointSchema).max(20_000),
  color: z.string().max(40),
  size: z.number().finite().min(1).max(120),
  opacity: z.number().finite().min(0.05).max(1),
  streamline: z.number().finite().min(0).max(0.95).optional(),
});

const eraserAreaElementSchema = baseElementSchema.extend({
  type: z.literal("eraser_area"),
  points: z.array(strokePointSchema).max(20_000),
  size: z.number().finite().min(4).max(160),
  target: z.enum(["all", "highlighter"]).optional(),
});

const shapeElementSchema = baseElementSchema.extend({
  type: z.enum([
    "rect",
    "ellipse",
    "triangle",
    "diamond",
    "pentagon",
    "hexagon",
    "star",
  ]),
  width: z.number().finite().min(0),
  height: z.number().finite().min(0),
  stroke: z.string().max(40),
  fill: z.string().max(40),
  strokeWidth: z.number().finite().min(0).max(40),
  opacity: z.number().finite().min(0.05).max(1).optional(),
});

const linearElementSchema = baseElementSchema.extend({
  type: z.enum(["line", "arrow"]),
  points: z.array(z.number().finite()).min(4).max(200),
  stroke: z.string().max(40),
  strokeWidth: z.number().finite().min(1).max(40),
});

const textElementSchema = baseElementSchema.extend({
  type: z.literal("text"),
  text: z.string().max(10_000),
  width: z.number().finite().min(20).max(4000),
  fontSize: z.number().finite().min(8).max(160),
  fontFamily: z.string().max(80),
  fill: z.string().max(40),
  backgroundColor: z.string().max(40).optional(),
  bold: z.boolean(),
  italic: z.boolean(),
  underline: z.boolean(),
  align: z.enum(["left", "center", "right"]),
});

export const canvasElementSchema = z.discriminatedUnion("type", [
  freehandElementSchema,
  eraserAreaElementSchema,
  shapeElementSchema,
  linearElementSchema,
  textElementSchema,
]);

export const canvasPageSchema = z.object({
  id: z.string().min(1).max(120),
  elements: z.array(canvasElementSchema).max(5_000),
});

export const canvasDocumentSchema = z.object({
  version: z.literal(1),
  paper: z.enum(["blank", "lined", "grid", "dotted"]),
  backgroundColor: z.string().max(40),
  themeMode: z.enum(["system", "light", "dark"]).optional(),
  elements: z.array(canvasElementSchema).max(5_000),
  pages: z.array(canvasPageSchema).max(100).optional(),
});

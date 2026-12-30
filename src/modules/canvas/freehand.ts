import { getStroke, type StrokeOptions } from "perfect-freehand";

import type { HighlighterTip, PenTip, StrokePoint } from "./types";

const average = (a: number, b: number) => (a + b) / 2;

export function getSvgPathFromStroke(
  points: number[][],
  closed = true,
): string {
  const len = points.length;
  if (len < 2) {
    return "";
  }

  const [x0, y0] = points[0] ?? [];
  const [x1, y1] = points[1] ?? [];
  if (
    x0 === undefined ||
    y0 === undefined ||
    x1 === undefined ||
    y1 === undefined
  ) {
    return "";
  }

  const startX = closed ? average(x0, x1) : x0;
  const startY = closed ? average(y0, y1) : y0;
  let result = `M${startX.toFixed(2)},${startY.toFixed(2)}`;

  const count = closed ? len : len - 1;
  for (let i = 0; i < count; i++) {
    const [cx, cy] = points[i] ?? [];
    const [nx, ny] = points[(i + 1) % len] ?? [];
    if (
      cx === undefined ||
      cy === undefined ||
      nx === undefined ||
      ny === undefined
    ) {
      continue;
    }
    const mx = average(cx, nx);
    const my = average(cy, ny);
    result += ` Q${cx.toFixed(2)},${cy.toFixed(2)} ${mx.toFixed(2)},${my.toFixed(2)}`;
  }

  if (closed) {
    result += " Z";
  }

  return result;
}

export function buildStrokePath(
  points: StrokePoint[],
  tool: "pen" | "highlighter",
  size: number,
  tip?: PenTip | HighlighterTip,
  streamline?: number,
): string {
  if (points.length === 0) {
    return "";
  }

  const simulatePressure = points.every((p) => p[2] === 0.5);
  let options: StrokeOptions;

  if (tool === "highlighter") {
    const isRound = tip === "round";
    options = {
      size: size * 3.2,
      thinning: 0,
      smoothing: 0.55,
      streamline: 0.55,
      easing: (t) => t,
      simulatePressure: false,
      start: { cap: isRound, taper: 0 },
      end: { cap: isRound, taper: 0 },
    };
  } else {
    switch (tip) {
      case "ballpoint":
        options = {
          size,
          thinning: 0.12,
          smoothing: 0.45,
          streamline: 0.45,
          easing: (t) => t,
          simulatePressure: false,
          start: { cap: true, taper: 0 },
          end: { cap: true, taper: 0 },
        };
        break;
      case "brush":
        options = {
          size: size * 1.45,
          thinning: 0.85,
          smoothing: 0.65,
          streamline: 0.55,
          easing: (t) => Math.sin((t * Math.PI) / 2),
          simulatePressure,
          start: { cap: true, taper: size * 1.2 },
          end: { cap: true, taper: size * 2.2 },
        };
        break;
      case "calligraphy":
        options = {
          size: size * 1.2,
          thinning: 0.72,
          smoothing: 0.5,
          streamline: 0.4,
          easing: (t) => t * t,
          simulatePressure,
          start: { cap: false, taper: 0 },
          end: { cap: false, taper: size * 0.8 },
        };
        break;
      case "fountain":
      case "flat":
      case "round":
      case undefined:
        options = {
          size,
          thinning: 0.58,
          smoothing: 0.52,
          streamline: 0.48,
          easing: (t) => t,
          simulatePressure,
          start: { cap: true, taper: 0 },
          end: { cap: true, taper: size * 0.6 },
        };
        break;
    }
  }

  if (streamline !== undefined) {
    options.streamline = streamline;
    options.smoothing =
      streamline === 0 ? 0.1 : Math.min(0.75, 0.15 + streamline * 0.75);
  }

  const outline = getStroke(points, options);
  if (outline.length < 4) {
    const first = points[0];
    if (!first) {
      return "";
    }
    const [x, y] = first;
    const r = Math.max(1, size / 2);
    return `M${(x - r).toFixed(2)},${y.toFixed(2)} a${r.toFixed(2)},${r.toFixed(2)} 0 1,0 ${(r * 2).toFixed(2)},0 a${r.toFixed(2)},${r.toFixed(2)} 0 1,0 -${(r * 2).toFixed(2)},0`;
  }
  return getSvgPathFromStroke(outline, true);
}

export function createElementId(prefix: string): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

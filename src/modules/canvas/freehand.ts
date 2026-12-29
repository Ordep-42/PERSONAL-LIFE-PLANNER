import { getStroke, type StrokeOptions } from "perfect-freehand";

import type { StrokePoint } from "./types";

const average = (a: number, b: number) => (a + b) / 2;

export function getSvgPathFromStroke(points: number[][], closed = true): string {
  const len = points.length;
  if (len < 4) {
    return "";
  }

  let a = points[0];
  let b = points[1];
  const c = points[2];

  if (!a || !b || !c || a.length < 2 || b.length < 2 || c.length < 2) {
    return "";
  }

  let result = `M${a[0]!.toFixed(2)},${a[1]!.toFixed(2)} Q${b[0]!.toFixed(2)},${b[1]!.toFixed(2)} ${average(b[0]!, c[0]!).toFixed(2)},${average(b[1]!, c[1]!).toFixed(2)} T`;

  for (let i = 2, max = len - 1; i < max; i++) {
    a = points[i];
    b = points[i + 1];
    if (!a || !b || a.length < 2 || b.length < 2) {
      continue;
    }
    result += `${average(a[0]!, b[0]!).toFixed(2)},${average(a[1]!, b[1]!).toFixed(2)} `;
  }

  if (closed) {
    result += "Z";
  }

  return result;
}

export function buildStrokePath(
  points: StrokePoint[],
  tool: "pen" | "highlighter",
  size: number,
): string {
  if (points.length === 0) {
    return "";
  }

  const options: StrokeOptions =
    tool === "highlighter"
      ? {
          size: size * 3.2,
          thinning: 0,
          smoothing: 0.55,
          streamline: 0.55,
          easing: (t) => t,
          simulatePressure: false,
          start: { cap: false, taper: 0 },
          end: { cap: false, taper: 0 },
        }
      : {
          size,
          thinning: 0.55,
          smoothing: 0.5,
          streamline: 0.5,
          easing: (t) => t,
          simulatePressure: points.every((p) => p[2] === 0.5),
          start: { cap: true, taper: 0 },
          end: { cap: true, taper: 0 },
        };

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
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

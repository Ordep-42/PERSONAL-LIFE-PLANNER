import { createElementId } from "./freehand";
import type { LinearElement, ShapeElement, StrokePoint } from "./types";

function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(bx - ax, by - ay);
}

function pointToSegmentDist(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) {
    return dist(px, py, ax, ay);
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return dist(px, py, ax + t * dx, ay + t * dy);
}

function simplifyRDP(
  points: Array<[number, number]>,
  epsilon: number,
): Array<[number, number]> {
  if (points.length <= 2) {
    return points;
  }
  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last) {
    return points;
  }

  let maxDist = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i];
    if (!p) {
      continue;
    }
    const d = pointToSegmentDist(
      p[0],
      p[1],
      first[0],
      first[1],
      last[0],
      last[1],
    );
    if (d > maxDist) {
      maxDist = d;
      index = i;
    }
  }

  if (maxDist > epsilon) {
    const left = simplifyRDP(points.slice(0, index + 1), epsilon);
    const right = simplifyRDP(points.slice(index), epsilon);
    return [...left.slice(0, -1), ...right];
  }
  return [first, last];
}

function computeBBox(points: StrokePoint[]) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of points) {
    if (x < minX) {
      minX = x;
    }
    if (y < minY) {
      minY = y;
    }
    if (x > maxX) {
      maxX = x;
    }
    if (y > maxY) {
      maxY = y;
    }
  }
  return {
    minX,
    minY,
    maxX,
    maxY,
    width: Math.max(1, maxX - minX),
    height: Math.max(1, maxY - minY),
  };
}

/**
 * Recognizes simple hand-drawn shapes when the user holds the pen still at the end of a stroke:
 * - Straight line
 * - Circle / Ellipse
 * - Triangle
 * - Rectangle / Square
 */
export function recognizeHeldShape(
  points: StrokePoint[],
  stroke: string,
  strokeWidth: number,
): ShapeElement | LinearElement | null {
  if (points.length < 6) {
    return null;
  }

  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last) {
    return null;
  }

  const bbox = computeBBox(points);
  const diag = Math.hypot(bbox.width, bbox.height);
  if (diag < 28) {
    return null;
  }

  const startEndDist = dist(first[0], first[1], last[0], last[1]);

  // 1) Straight line check
  if (startEndDist > diag * 0.55) {
    let maxPerp = 0;
    let totalLen = 0;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      if (!prev || !curr) {
        continue;
      }
      totalLen += dist(prev[0], prev[1], curr[0], curr[1]);
      const d = pointToSegmentDist(
        curr[0],
        curr[1],
        first[0],
        first[1],
        last[0],
        last[1],
      );
      if (d > maxPerp) {
        maxPerp = d;
      }
    }
    const straightness = maxPerp / Math.max(1, startEndDist);
    const efficiency = startEndDist / Math.max(1, totalLen);
    if (straightness < 0.09 && efficiency > 0.85) {
      return {
        id: createElementId("line"),
        type: "line",
        x: 0,
        y: 0,
        points: [first[0], first[1], last[0], last[1]],
        stroke,
        strokeWidth,
      };
    }
  }

  // 2) Closed shape check
  const isClosed = startEndDist < diag * 0.35;
  if (!isClosed) {
    return null;
  }

  const cx = bbox.minX + bbox.width / 2;
  const cy = bbox.minY + bbox.height / 2;
  const rx = Math.max(1, bbox.width / 2);
  const ry = Math.max(1, bbox.height / 2);

  // Check how well points fit an ellipse perimeter
  let radialErrorSum = 0;
  for (const [x, y] of points) {
    const nx = (x - cx) / rx;
    const ny = (y - cy) / ry;
    const r = Math.hypot(nx, ny);
    radialErrorSum += Math.abs(r - 1);
  }
  const avgRadialError = radialErrorSum / points.length;

  // Simplify polyline for corner counting
  const pts2d: Array<[number, number]> = points.map(([x, y]) => [x, y]);
  const simplified = simplifyRDP(pts2d, diag * 0.075);
  // Drop closing duplicate vertex if close to first
  const vertices =
    simplified.length > 2 &&
    simplified[0] &&
    simplified[simplified.length - 1] &&
    dist(
      simplified[0][0],
      simplified[0][1],
      simplified[simplified.length - 1]?.[0] ?? 0,
      simplified[simplified.length - 1]?.[1] ?? 0,
    ) <
      diag * 0.2
      ? simplified.slice(0, -1)
      : simplified;

  // Measure bbox edge adherence (helps distinguish square/rect from circle)
  let edgeErrorSum = 0;
  for (const [x, y] of points) {
    const dLeft = Math.abs(x - bbox.minX) / bbox.width;
    const dRight = Math.abs(x - bbox.maxX) / bbox.width;
    const dTop = Math.abs(y - bbox.minY) / bbox.height;
    const dBottom = Math.abs(y - bbox.maxY) / bbox.height;
    edgeErrorSum += Math.min(dLeft, dRight, dTop, dBottom);
  }
  const avgEdgeError = edgeErrorSum / points.length;

  // 2a) Triangle (~3 corners)
  if (vertices.length === 3 && avgEdgeError > 0.08) {
    return {
      id: createElementId("tri"),
      type: "triangle",
      x: bbox.minX,
      y: bbox.minY,
      width: bbox.width,
      height: bbox.height,
      stroke,
      fill: "transparent",
      strokeWidth,
    };
  }

  // 2b) Ellipse / Circle
  if (avgRadialError < 0.145 && avgEdgeError > 0.07) {
    // Snap near-circular ellipses to perfect circle
    const ratio = bbox.width / bbox.height;
    if (ratio > 0.8 && ratio < 1.25) {
      const side = (bbox.width + bbox.height) / 2;
      return {
        id: createElementId("ellipse"),
        type: "ellipse",
        x: cx - side / 2,
        y: cy - side / 2,
        width: side,
        height: side,
        stroke,
        fill: "transparent",
        strokeWidth,
      };
    }
    return {
      id: createElementId("ellipse"),
      type: "ellipse",
      x: bbox.minX,
      y: bbox.minY,
      width: bbox.width,
      height: bbox.height,
      stroke,
      fill: "transparent",
      strokeWidth,
    };
  }

  // 2c) Triangle fallback (if not circular and 3-4 corners where top is narrow)
  if (vertices.length === 3) {
    return {
      id: createElementId("tri"),
      type: "triangle",
      x: bbox.minX,
      y: bbox.minY,
      width: bbox.width,
      height: bbox.height,
      stroke,
      fill: "transparent",
      strokeWidth,
    };
  }

  // 2d) Rectangle / Square
  if (avgEdgeError < 0.14 || (vertices.length >= 4 && vertices.length <= 5)) {
    const ratio = bbox.width / bbox.height;
    if (ratio > 0.82 && ratio < 1.22) {
      const side = (bbox.width + bbox.height) / 2;
      return {
        id: createElementId("rect"),
        type: "rect",
        x: cx - side / 2,
        y: cy - side / 2,
        width: side,
        height: side,
        stroke,
        fill: "transparent",
        strokeWidth,
      };
    }
    return {
      id: createElementId("rect"),
      type: "rect",
      x: bbox.minX,
      y: bbox.minY,
      width: bbox.width,
      height: bbox.height,
      stroke,
      fill: "transparent",
      strokeWidth,
    };
  }

  // Fallback for very clean closed loop -> ellipse
  if (avgRadialError < 0.22) {
    return {
      id: createElementId("ellipse"),
      type: "ellipse",
      x: bbox.minX,
      y: bbox.minY,
      width: bbox.width,
      height: bbox.height,
      stroke,
      fill: "transparent",
      strokeWidth,
    };
  }

  return null;
}

/**
 * Recognizes a straight line when holding a highlighter stroke still.
 * Returns interpolated points along the straight segment so the result stays
 * a highlighter FreehandElement (compatible with both area & highlighter-only eraser).
 */
export function recognizeStraightLinePoints(
  points: StrokePoint[],
): StrokePoint[] | null {
  if (points.length < 4) {
    return null;
  }
  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last) {
    return null;
  }
  const totalDist = dist(first[0], first[1], last[0], last[1]);
  if (totalDist < 24) {
    return null;
  }

  let maxPerp = 0;
  let pathLen = 0;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    if (!prev || !curr) {
      continue;
    }
    pathLen += dist(prev[0], prev[1], curr[0], curr[1]);
    const d = pointToSegmentDist(
      curr[0],
      curr[1],
      first[0],
      first[1],
      last[0],
      last[1],
    );
    if (d > maxPerp) {
      maxPerp = d;
    }
  }

  const straightness = maxPerp / Math.max(1, totalDist);
  const efficiency = totalDist / Math.max(1, pathLen);
  if (straightness > 0.14 || efficiency < 0.78) {
    return null;
  }

  const steps = Math.max(8, Math.min(40, Math.round(totalDist / 16)));
  const straightPoints: StrokePoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    straightPoints.push([
      first[0] + (last[0] - first[0]) * t,
      first[1] + (last[1] - first[1]) * t,
      0.5,
    ]);
  }
  return straightPoints;
}

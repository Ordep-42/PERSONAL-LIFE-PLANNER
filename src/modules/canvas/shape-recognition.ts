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

  // 1) Arrow check (open stroke with straight shaft + hooked reversal at tip)
  if (points.length >= 10) {
    let tipIdx = 0;
    let maxDistFromStart = 0;
    for (let i = 1; i < points.length; i++) {
      const p = points[i];
      if (!p) {
        continue;
      }
      const d = dist(first[0], first[1], p[0], p[1]);
      if (d > maxDistFromStart) {
        maxDistFromStart = d;
        tipIdx = i;
      }
    }
    const tip = points[tipIdx];
    const progress = tipIdx / Math.max(1, points.length - 1);
    if (tip && maxDistFromStart > 36 && progress >= 0.5 && progress <= 0.92) {
      let shaftMaxPerp = 0;
      for (let i = 1; i < tipIdx; i++) {
        const p = points[i];
        if (!p) {
          continue;
        }
        const d = pointToSegmentDist(
          p[0],
          p[1],
          first[0],
          first[1],
          tip[0],
          tip[1],
        );
        if (d > shaftMaxPerp) {
          shaftMaxPerp = d;
        }
      }
      const tailLen = dist(tip[0], tip[1], last[0], last[1]);
      const tailRatio = tailLen / maxDistFromStart;
      if (
        shaftMaxPerp / maxDistFromStart < 0.12 &&
        tailRatio >= 0.1 &&
        tailRatio <= 0.45
      ) {
        const vx1 = tip[0] - first[0];
        const vy1 = tip[1] - first[1];
        const vx2 = last[0] - tip[0];
        const vy2 = last[1] - tip[1];
        const dot = vx1 * vx2 + vy1 * vy2;
        const cosAngle = dot / Math.max(1e-6, maxDistFromStart * tailLen);
        // Reversal angle > 95 deg -> cos(95°) ≈ -0.087
        if (cosAngle < -0.087) {
          return {
            id: createElementId("arrow"),
            type: "arrow",
            x: 0,
            y: 0,
            points: [first[0], first[1], tip[0], tip[1]],
            stroke,
            strokeWidth,
          };
        }
      }
    }
  }

  // 2) Straight line check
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

  // 3) Closed shape check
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
  const simplified = simplifyRDP(pts2d, diag * 0.065);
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

  // 3a) Star (8..13 alternating peaks/valleys around center)
  if (vertices.length >= 8 && vertices.length <= 13) {
    const normRadii = vertices.map(([vx, vy]) =>
      Math.hypot((vx - cx) / rx, (vy - cy) / ry),
    );
    const meanR =
      normRadii.reduce((acc, val) => acc + val, 0) / normRadii.length;
    const variance =
      normRadii.reduce((acc, val) => acc + (val - meanR) ** 2, 0) /
      normRadii.length;
    if (Math.sqrt(variance) > 0.22) {
      return {
        id: createElementId("star"),
        type: "star",
        x: bbox.minX,
        y: bbox.minY,
        width: bbox.width,
        height: bbox.height,
        stroke,
        fill: "transparent",
        strokeWidth,
      };
    }
  }

  // 3b) Triangle (~3 corners)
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

  // 3c) Diamond (4 vertices closer to bbox edge midpoints than corners)
  if (vertices.length === 4) {
    const midpoints: Array<[number, number]> = [
      [cx, bbox.minY],
      [bbox.maxX, cy],
      [cx, bbox.maxY],
      [bbox.minX, cy],
    ];
    const corners: Array<[number, number]> = [
      [bbox.minX, bbox.minY],
      [bbox.maxX, bbox.minY],
      [bbox.maxX, bbox.maxY],
      [bbox.minX, bbox.maxY],
    ];
    const nearestSum = (targets: Array<[number, number]>) =>
      vertices.reduce((sum, [vx, vy]) => {
        let best = Infinity;
        for (const [tx, ty] of targets) {
          const d = dist(vx, vy, tx, ty);
          if (d < best) {
            best = d;
          }
        }
        return sum + best;
      }, 0);
    if (nearestSum(midpoints) < nearestSum(corners) * 0.72) {
      return {
        id: createElementId("diamond"),
        type: "diamond",
        x: bbox.minX,
        y: bbox.minY,
        width: bbox.width,
        height: bbox.height,
        stroke,
        fill: "transparent",
        strokeWidth,
      };
    }
  }

  // 3d) Pentagon (5 corners, non-circular)
  if (vertices.length === 5 && avgRadialError >= 0.08) {
    return {
      id: createElementId("pentagon"),
      type: "pentagon",
      x: bbox.minX,
      y: bbox.minY,
      width: bbox.width,
      height: bbox.height,
      stroke,
      fill: "transparent",
      strokeWidth,
    };
  }

  // 3e) Hexagon (6 corners, non-circular)
  if (vertices.length === 6 && avgRadialError >= 0.07) {
    return {
      id: createElementId("hexagon"),
      type: "hexagon",
      x: bbox.minX,
      y: bbox.minY,
      width: bbox.width,
      height: bbox.height,
      stroke,
      fill: "transparent",
      strokeWidth,
    };
  }

  // 3f) Ellipse / Circle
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

export function interpolateStraightPoints(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
): StrokePoint[] {
  const totalDist = dist(startX, startY, endX, endY);
  const steps = Math.max(8, Math.min(40, Math.round(totalDist / 16)));
  const out: StrokePoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    out.push([
      startX + (endX - startX) * t,
      startY + (endY - startY) * t,
      0.5,
    ]);
  }
  return out;
}

export function getPolygonShapePoints(
  type: "triangle" | "diamond" | "pentagon" | "hexagon" | "star",
  width: number,
  height: number,
): number[] {
  const cx = width / 2;
  const cy = height / 2;
  const rx = width / 2;
  const ry = height / 2;

  switch (type) {
    case "triangle":
      return [cx, 0, width, height, 0, height];
    case "diamond":
      return [cx, 0, width, cy, cx, height, 0, cy];
    case "pentagon": {
      const pts: number[] = [];
      for (let i = 0; i < 5; i++) {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        pts.push(cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry);
      }
      return pts;
    }
    case "hexagon": {
      const pts: number[] = [];
      for (let i = 0; i < 6; i++) {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 6;
        pts.push(cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry);
      }
      return pts;
    }
    case "star": {
      const pts: number[] = [];
      for (let i = 0; i < 10; i++) {
        const angle = -Math.PI / 2 + (i * Math.PI) / 5;
        const scale = i % 2 === 0 ? 1 : 0.42;
        pts.push(
          cx + Math.cos(angle) * rx * scale,
          cy + Math.sin(angle) * ry * scale,
        );
      }
      return pts;
    }
  }
}

export function pointInPolygon(
  px: number,
  py: number,
  polygon: Array<[number, number]>,
): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const pi = polygon[i];
    const pj = polygon[j];
    if (!pi || !pj) {
      continue;
    }
    const [xi, yi] = pi;
    const [xj, yj] = pj;
    const intersect =
      yi > py !== yj > py &&
      px < ((xj - xi) * (py - yi)) / (yj - yi || 1e-9) + xi;
    if (intersect) {
      inside = !inside;
    }
  }
  return inside;
}

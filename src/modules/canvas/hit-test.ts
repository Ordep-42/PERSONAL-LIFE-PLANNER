import Konva from "konva";

import { getPolygonShapePoints, pointInPolygon } from "./shape-recognition";
import type { CanvasElement } from "./types";

export type RectBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

function pointInRect(px: number, py: number, rect: RectBox): boolean {
  return (
    px >= rect.x &&
    px <= rect.x + rect.width &&
    py >= rect.y &&
    py <= rect.y + rect.height
  );
}

function orientation(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
): number {
  const val = (by - ay) * (cx - bx) - (bx - ax) * (cy - by);
  if (Math.abs(val) < 1e-9) {
    return 0;
  }
  return val > 0 ? 1 : 2;
}

function onSegment(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  px: number,
  py: number,
): boolean {
  return (
    px <= Math.max(ax, bx) + 1e-9 &&
    px >= Math.min(ax, bx) - 1e-9 &&
    py <= Math.max(ay, by) + 1e-9 &&
    py >= Math.min(ay, by) - 1e-9
  );
}

function segmentsIntersect(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  dx: number,
  dy: number,
): boolean {
  const o1 = orientation(ax, ay, bx, by, cx, cy);
  const o2 = orientation(ax, ay, bx, by, dx, dy);
  const o3 = orientation(cx, cy, dx, dy, ax, ay);
  const o4 = orientation(cx, cy, dx, dy, bx, by);

  if (o1 !== o2 && o3 !== o4) {
    return true;
  }
  if (o1 === 0 && onSegment(ax, ay, bx, by, cx, cy)) {
    return true;
  }
  if (o2 === 0 && onSegment(ax, ay, bx, by, dx, dy)) {
    return true;
  }
  if (o3 === 0 && onSegment(cx, cy, dx, dy, ax, ay)) {
    return true;
  }
  if (o4 === 0 && onSegment(cx, cy, dx, dy, bx, by)) {
    return true;
  }
  return false;
}

function segmentIntersectsRect(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  rect: RectBox,
): boolean {
  if (pointInRect(x1, y1, rect) || pointInRect(x2, y2, rect)) {
    return true;
  }
  const rx = rect.x;
  const ry = rect.y;
  const rx2 = rect.x + rect.width;
  const ry2 = rect.y + rect.height;

  return (
    segmentsIntersect(x1, y1, x2, y2, rx, ry, rx2, ry) ||
    segmentsIntersect(x1, y1, x2, y2, rx2, ry, rx2, ry2) ||
    segmentsIntersect(x1, y1, x2, y2, rx2, ry2, rx, ry2) ||
    segmentsIntersect(x1, y1, x2, y2, rx, ry2, rx, ry)
  );
}

function polylineIntersectsRect(
  pts: Array<[number, number]>,
  rect: RectBox,
  closed: boolean,
): boolean {
  const first = pts[0];
  if (!first) {
    return false;
  }
  if (pts.length === 1) {
    return pointInRect(first[0], first[1], rect);
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (!a || !b) {
      continue;
    }
    if (segmentIntersectsRect(a[0], a[1], b[0], b[1], rect)) {
      return true;
    }
  }
  if (closed && pts.length > 2) {
    const last = pts[pts.length - 1];
    if (
      last &&
      segmentIntersectsRect(last[0], last[1], first[0], first[1], rect)
    ) {
      return true;
    }
  }
  return false;
}

function polylineIntersectsLasso(
  pts: Array<[number, number]>,
  lasso: Array<[number, number]>,
  closed: boolean,
): boolean {
  if (pts.length === 0 || lasso.length < 3) {
    return false;
  }
  for (const [px, py] of pts) {
    if (pointInPolygon(px, py, lasso)) {
      return true;
    }
  }

  const edgeCount = closed && pts.length > 2 ? pts.length : pts.length - 1;
  for (let i = 0; i < edgeCount; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    if (!a || !b) {
      continue;
    }
    for (let j = 0; j < lasso.length; j++) {
      const c = lasso[j];
      const d = lasso[(j + 1) % lasso.length];
      if (!c || !d) {
        continue;
      }
      if (segmentsIntersect(a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1])) {
        return true;
      }
    }
  }

  return false;
}

function pairFlatPoints(flat: number[]): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (let i = 0; i < flat.length - 1; i += 2) {
    const x = flat[i];
    const y = flat[i + 1];
    if (x !== undefined && y !== undefined) {
      out.push([x, y]);
    }
  }
  return out;
}

function getElementLocalPolyline(
  el: CanvasElement,
): { points: Array<[number, number]>; closed: boolean } | null {
  if (el.type === "freehand") {
    return {
      points: el.points.map(([x, y]) => [x, y]),
      closed: false,
    };
  }
  if (el.type === "text" || el.type === "eraser_area") {
    return null;
  }
  if ("points" in el) {
    return {
      points: pairFlatPoints(el.points),
      closed: false,
    };
  }
  if (el.fill !== "transparent") {
    return null;
  }
  if (el.type === "rect") {
    return {
      points: [
        [0, 0],
        [el.width, 0],
        [el.width, el.height],
        [0, el.height],
      ],
      closed: true,
    };
  }
  if (el.type === "ellipse") {
    const rx = Math.max(1, el.width / 2);
    const ry = Math.max(1, el.height / 2);
    const segments = 24;
    const points: Array<[number, number]> = [];
    for (let i = 0; i < segments; i++) {
      const angle = (i * 2 * Math.PI) / segments;
      points.push([Math.cos(angle) * rx, Math.sin(angle) * ry]);
    }
    return { points, closed: true };
  }
  return {
    points: pairFlatPoints(getPolygonShapePoints(el.type, el.width, el.height)),
    closed: true,
  };
}

function computeLassoRect(lasso: Array<[number, number]>): RectBox {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of lasso) {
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
    x: minX,
    y: minY,
    width: Math.max(0, maxX - minX),
    height: Math.max(0, maxY - minY),
  };
}

export function elementIntersectsRect(
  el: CanvasElement,
  node: Konva.Node,
  stage: Konva.Stage,
  rect: RectBox,
): boolean {
  const box = node.getClientRect({ relativeTo: stage });
  if (!Konva.Util.haveIntersection(rect, box)) {
    return false;
  }

  const poly = getElementLocalPolyline(el);
  if (!poly) {
    return true;
  }

  const transform = node.getAbsoluteTransform(stage);
  const worldPoints: Array<[number, number]> = poly.points.map(([x, y]) => {
    const wp = transform.point({ x, y });
    return [wp.x, wp.y];
  });
  return polylineIntersectsRect(worldPoints, rect, poly.closed);
}

export function elementIntersectsLasso(
  el: CanvasElement,
  node: Konva.Node,
  stage: Konva.Stage,
  lasso: Array<[number, number]>,
): boolean {
  if (lasso.length < 3) {
    return false;
  }
  const box = node.getClientRect({ relativeTo: stage });
  const lassoRect = computeLassoRect(lasso);
  if (!Konva.Util.haveIntersection(lassoRect, box)) {
    return false;
  }

  const poly = getElementLocalPolyline(el);
  if (!poly) {
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    return (
      pointInPolygon(cx, cy, lasso) ||
      pointInPolygon(box.x, box.y, lasso) ||
      pointInPolygon(box.x + box.width, box.y, lasso) ||
      pointInPolygon(box.x, box.y + box.height, lasso) ||
      pointInPolygon(box.x + box.width, box.y + box.height, lasso) ||
      lasso.some(([px, py]) => pointInRect(px, py, box))
    );
  }

  const transform = node.getAbsoluteTransform(stage);
  const worldPoints: Array<[number, number]> = poly.points.map(([x, y]) => {
    const wp = transform.point({ x, y });
    return [wp.x, wp.y];
  });
  return polylineIntersectsLasso(worldPoints, lasso, poly.closed);
}

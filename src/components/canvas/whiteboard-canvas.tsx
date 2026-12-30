"use client";

import type Konva from "konva";
import type { KonvaEventObject } from "konva/lib/Node";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  ClipboardPaste,
  Copy,
  CopyPlus,
  Italic,
  List,
  ListChecks,
  Palette,
  Trash2,
  Underline,
  X,
} from "lucide-react";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Arrow,
  Circle,
  Ellipse,
  Group,
  Layer,
  Line,
  Path,
  Rect,
  Stage,
  Text,
  Transformer,
} from "react-konva";

import { buildStrokePath, createElementId } from "@/modules/canvas/freehand";
import {
  elementIntersectsLasso,
  elementIntersectsRect,
} from "@/modules/canvas/hit-test";
import {
  getPolygonShapePoints,
  interpolateStraightPoints,
  recognizeHeldShape,
  recognizeStraightLinePoints,
} from "@/modules/canvas/shape-recognition";
import {
  type CanvasElement,
  type CanvasPage,
  type CanvasTool,
  type EraserAreaElement,
  type EraserMode,
  type FreehandElement,
  type HighlighterTip,
  type LinearElement,
  PAGE_GAP,
  PAGE_HEIGHT,
  PAGE_WIDTH,
  type PaperStyle,
  type PenTip,
  type SelectionMode,
  type ShapeElement,
  type TextElement,
} from "@/modules/canvas/types";

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 3.5;

export type WhiteboardCanvasHandle = {
  exportPng: (fileName: string) => void;
  resetView: () => void;
};

type WhiteboardCanvasProps = {
  pages: CanvasPage[];
  paper: PaperStyle;
  backgroundColor: string;
  tool: CanvasTool;
  penTip: PenTip;
  penOpacity: number;
  highlighterTip: HighlighterTip;
  highlighterOpacity: number;
  eraserMode: EraserMode;
  eraserSize: number;
  eraseHighlighterOnly: boolean;
  color: string;
  fillColor: string;
  strokeWidth: number;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  selectedIds: string[];
  onSelectIds: (ids: string[]) => void;
  selectionMode: SelectionMode;
  onPickColor: (hex: string) => void;
  onCommitPages: (pages: CanvasPage[]) => void;
  onAutoSwitchSelect: () => void;
};

type ViewportSize = {
  width: number;
  height: number;
};

type DraftState =
  | {
      kind: "freehand";
      pageIndex: number;
      element: FreehandElement;
      snappedLine?: { startX: number; startY: number };
    }
  | { kind: "eraser_area"; pageIndex: number; element: EraserAreaElement }
  | {
      kind: "snapped";
      pageIndex: number;
      element: ShapeElement | LinearElement;
      anchorX: number;
      anchorY: number;
    }
  | {
      kind: "shape";
      pageIndex: number;
      element: ShapeElement;
      startX: number;
      startY: number;
    }
  | {
      kind: "linear";
      pageIndex: number;
      element: LinearElement;
      startX: number;
      startY: number;
    }
  | null;

type PinchState = {
  dist: number;
  centerX: number;
  centerY: number;
  startZoom: number;
  startPosX: number;
  startPosY: number;
};

const PAPER_LINE_COLOR = "#e2ddd3";
const PAPER_GRID_SPACING = 32;
const PAPER_LINE_SPACING = 36;
const HOLD_SNAP_DELAY_MS = 480;
const HOLD_MOVE_TOLERANCE = 10;

function getPageTop(pageIndex: number): number {
  return pageIndex * (PAGE_HEIGHT + PAGE_GAP);
}

function getTouchDistance(t1: Touch, t2: Touch): number {
  return Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
}

function getTouchCenter(
  t1: Touch,
  t2: Touch,
  rect: DOMRect,
): { x: number; y: number } {
  return {
    x: (t1.clientX + t2.clientX) / 2 - rect.left,
    y: (t1.clientY + t2.clientY) / 2 - rect.top,
  };
}

function PagePaperLines({ paper }: { paper: PaperStyle }) {
  const lines = useMemo(() => {
    const out: React.ReactNode[] = [];
    if (paper === "blank") {
      return out;
    }

    if (paper === "lined") {
      for (
        let y = PAPER_LINE_SPACING * 2;
        y < PAGE_HEIGHT;
        y += PAPER_LINE_SPACING
      ) {
        out.push(
          <Line
            key={`l-${y}`}
            points={[0, y, PAGE_WIDTH, y]}
            stroke={PAPER_LINE_COLOR}
            strokeWidth={1}
            listening={false}
          />,
        );
      }
      out.push(
        <Line
          key="margin"
          points={[72, 0, 72, PAGE_HEIGHT]}
          stroke="#e8c8c8"
          strokeWidth={1.25}
          listening={false}
        />,
      );
      return out;
    }

    if (paper === "grid") {
      for (
        let x = PAPER_GRID_SPACING;
        x < PAGE_WIDTH;
        x += PAPER_GRID_SPACING
      ) {
        out.push(
          <Line
            key={`vx-${x}`}
            points={[x, 0, x, PAGE_HEIGHT]}
            stroke={PAPER_LINE_COLOR}
            strokeWidth={1}
            listening={false}
          />,
        );
      }
      for (
        let y = PAPER_GRID_SPACING;
        y < PAGE_HEIGHT;
        y += PAPER_GRID_SPACING
      ) {
        out.push(
          <Line
            key={`hy-${y}`}
            points={[0, y, PAGE_WIDTH, y]}
            stroke={PAPER_LINE_COLOR}
            strokeWidth={1}
            listening={false}
          />,
        );
      }
      return out;
    }

    // Dotted paper
    for (let x = PAPER_GRID_SPACING; x < PAGE_WIDTH; x += PAPER_GRID_SPACING) {
      for (
        let y = PAPER_GRID_SPACING;
        y < PAGE_HEIGHT;
        y += PAPER_GRID_SPACING
      ) {
        out.push(
          <Circle
            key={`d-${x}-${y}`}
            x={x}
            y={y}
            radius={1.5}
            fill="#cbc5b8"
            listening={false}
          />,
        );
      }
    }
    return out;
  }, [paper]);

  return <>{lines}</>;
}

export const WhiteboardCanvas = forwardRef<
  WhiteboardCanvasHandle,
  WhiteboardCanvasProps
>(function WhiteboardCanvas(
  {
    pages,
    paper,
    backgroundColor,
    tool,
    penTip,
    penOpacity,
    highlighterTip,
    highlighterOpacity,
    eraserMode,
    eraserSize,
    eraseHighlighterOnly,
    color,
    fillColor,
    strokeWidth,
    zoom,
    onZoomChange,
    selectedIds,
    onSelectIds,
    selectionMode,
    onPickColor,
    onCommitPages,
    onAutoSwitchSelect,
  },
  ref,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const shapeRefs = useRef<Map<string, Konva.Node>>(new Map());
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const isDrawingRef = useRef(false);
  const isPanningRef = useRef(false);
  const pinchRef = useRef<PinchState | null>(null);
  const panStartRef = useRef<{
    x: number;
    y: number;
    sx: number;
    sy: number;
  } | null>(null);
  const erasedInDragRef = useRef<Set<string>>(new Set());

  // Hold-to-snap shape recognition refs
  const holdTimerRef = useRef<number | null>(null);
  const lastHoldPosRef = useRef<{ x: number; y: number } | null>(null);
  const draftRef = useRef<DraftState>(null);

  // Prevent immediate blur when opening text box on touch/click
  const textOpenedAtRef = useRef<number>(0);

  const [size, setSize] = useState<ViewportSize>({ width: 800, height: 600 });
  const [stagePos, setStagePos] = useState({ x: 0, y: 16 });
  const [draft, setDraft] = useState<DraftState>(null);
  const [editingText, setEditingText] = useState<{
    pageIndex: number;
    id: string;
  } | null>(null);
  const [editingValue, setEditingValue] = useState("");
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [selectionBox, setSelectionBox] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  } | null>(null);
  const selectionBoxRef = useRef<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  } | null>(null);
  selectionBoxRef.current = selectionBox;
  const [lassoPoints, setLassoPoints] = useState<Array<
    [number, number]
  > | null>(null);
  const lassoPointsRef = useRef<Array<[number, number]> | null>(null);
  lassoPointsRef.current = lassoPoints;
  const [clipboard, setClipboard] = useState<
    Array<{ pageIndex: number; element: CanvasElement }>
  >([]);
  const pasteCountRef = useRef(0);
  const [showStylePopover, setShowStylePopover] = useState(false);
  const [eraserCursor, setEraserCursor] = useState<{
    x: number;
    y: number;
  } | null>(null);

  draftRef.current = draft;

  const pagesRef = useRef(pages);
  pagesRef.current = pages;

  // Base fit scale so 100% zoom fills the container width cleanly (with subtle side padding)
  const horizontalPadding = size.width < 640 ? 16 : 48;
  const fitScale = Math.min(
    1.15,
    Math.max(0.35, (size.width - horizontalPadding) / PAGE_WIDTH),
  );
  const effectiveScale = fitScale * zoom;
  const totalCanvasHeight =
    pages.length * PAGE_HEIGHT + Math.max(0, pages.length - 1) * PAGE_GAP;

  const clampPos = useCallback(
    (x: number, y: number, scale: number) => {
      const scaledW = PAGE_WIDTH * scale;
      const scaledH = totalCanvasHeight * scale;
      const topPad = 16;
      const bottomPad = 120;

      // Center horizontally when page is narrower than viewport; otherwise clamp within edges
      let nextX: number;
      if (scaledW <= size.width) {
        nextX = (size.width - scaledW) / 2;
      } else {
        const minX = size.width - scaledW - 16;
        const maxX = 16;
        nextX = Math.min(maxX, Math.max(minX, x));
      }

      const minY = Math.min(topPad, size.height - scaledH - bottomPad);
      const maxY = topPad;
      const nextY = Math.min(maxY, Math.max(minY, y));

      return { x: nextX, y: nextY };
    },
    [size.width, size.height, totalCanvasHeight],
  );

  // Re-center horizontally when viewport or zoom changes
  useEffect(() => {
    setStagePos((prev) => clampPos(prev.x, prev.y, effectiveScale));
  }, [clampPos, effectiveScale]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) {
      return;
    }
    const update = () => {
      setSize({
        width: Math.max(280, el.clientWidth),
        height: Math.max(320, el.clientHeight),
      });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const clearHoldTimer = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearHoldTimer();
  }, [clearHoldTimer]);

  const scheduleHoldSnap = useCallback(
    (localX: number, localY: number) => {
      clearHoldTimer();
      lastHoldPosRef.current = { x: localX, y: localY };
      holdTimerRef.current = window.setTimeout(() => {
        const current = draftRef.current;
        if (!current || current.kind !== "freehand") {
          return;
        }
        if (current.element.tool === "highlighter") {
          const straightPoints = recognizeStraightLinePoints(
            current.element.points,
          );
          const first = straightPoints?.[0];
          if (straightPoints && first) {
            try {
              navigator.vibrate?.(15);
            } catch {
              // ignore unsupported vibration API
            }
            setDraft({
              kind: "freehand",
              pageIndex: current.pageIndex,
              element: {
                ...current.element,
                points: straightPoints,
              },
              snappedLine: { startX: first[0], startY: first[1] },
            });
          }
          return;
        }
        const snapped = recognizeHeldShape(
          current.element.points,
          current.element.color,
          current.element.size,
        );
        if (snapped) {
          try {
            navigator.vibrate?.(15);
          } catch {
            // ignore unsupported vibration API
          }
          let anchorX = 0;
          let anchorY = 0;
          if ("points" in snapped) {
            anchorX = snapped.points[0] ?? 0;
            anchorY = snapped.points[1] ?? 0;
          } else {
            anchorX = snapped.x + snapped.width / 2;
            anchorY = snapped.y + snapped.height / 2;
          }
          setDraft({
            kind: "snapped",
            pageIndex: current.pageIndex,
            element: snapped,
            anchorX,
            anchorY,
          });
        }
      }, HOLD_SNAP_DELAY_MS);
    },
    [clearHoldTimer],
  );

  const deleteElementsByIds = useCallback(
    (ids: string[]) => {
      if (ids.length === 0) {
        return;
      }
      const idSet = new Set(ids);
      const next = pagesRef.current.map((page) => ({
        ...page,
        elements: page.elements.filter((el) => !idSet.has(el.id)),
      }));
      onCommitPages(next);
    },
    [onCommitPages],
  );

  const recolorSelected = useCallback(
    (nextColor: string) => {
      if (selectedIds.length === 0) {
        return;
      }
      const idSet = new Set(selectedIds);
      const next = pagesRef.current.map((page) => ({
        ...page,
        elements: page.elements.map((el) => {
          if (!idSet.has(el.id)) {
            return el;
          }
          if (el.type === "freehand") {
            return { ...el, color: nextColor };
          }
          if (el.type === "text") {
            return { ...el, fill: nextColor };
          }
          if (el.type === "eraser_area") {
            return el;
          }
          return { ...el, stroke: nextColor };
        }),
      }));
      onCommitPages(next);
    },
    [selectedIds, onCommitPages],
  );

  const resizeStrokeSelected = useCallback(
    (delta: number) => {
      if (selectedIds.length === 0) {
        return;
      }
      const idSet = new Set(selectedIds);
      const next = pagesRef.current.map((page) => ({
        ...page,
        elements: page.elements.map((el) => {
          if (!idSet.has(el.id)) {
            return el;
          }
          if (el.type === "freehand") {
            return { ...el, size: Math.min(24, Math.max(1, el.size + delta)) };
          }
          if (
            el.type === "rect" ||
            el.type === "ellipse" ||
            el.type === "triangle" ||
            el.type === "diamond" ||
            el.type === "pentagon" ||
            el.type === "hexagon" ||
            el.type === "star" ||
            el.type === "line" ||
            el.type === "arrow"
          ) {
            return {
              ...el,
              strokeWidth: Math.min(24, Math.max(1, el.strokeWidth + delta)),
            };
          }
          return el;
        }),
      }));
      onCommitPages(next);
    },
    [selectedIds, onCommitPages],
  );

  const cloneElementWithOffset = (
    el: CanvasElement,
    offset: number,
  ): CanvasElement => {
    const newId = createElementId(el.type === "freehand" ? el.tool : el.type);
    if (el.type === "freehand") {
      return {
        ...el,
        id: newId,
        x: Math.min(PAGE_WIDTH - 20, el.x + offset),
        y: Math.min(PAGE_HEIGHT - 20, el.y + offset),
        points: el.points.map(([px, py, pr]) => [px, py, pr]),
      };
    }
    if (el.type === "line" || el.type === "arrow") {
      return {
        ...el,
        id: newId,
        x: Math.min(PAGE_WIDTH - 20, el.x + offset),
        y: Math.min(PAGE_HEIGHT - 20, el.y + offset),
        points: [...el.points],
      };
    }
    if (el.type === "eraser_area") {
      return {
        ...el,
        id: newId,
        points: el.points.map(([px, py, pr]) => [px, py, pr]),
      };
    }
    return {
      ...el,
      id: newId,
      x: Math.min(PAGE_WIDTH - 20, el.x + offset),
      y: Math.min(PAGE_HEIGHT - 20, el.y + offset),
    };
  };

  const duplicateSelected = useCallback(() => {
    if (selectedIds.length === 0) {
      return;
    }
    const idSet = new Set(selectedIds);
    const createdIds: string[] = [];
    const next = pagesRef.current.map((page) => {
      const additions: CanvasElement[] = [];
      for (const el of page.elements) {
        if (idSet.has(el.id) && el.type !== "eraser_area") {
          const clone = cloneElementWithOffset(el, 24);
          createdIds.push(clone.id);
          additions.push(clone);
        }
      }
      if (additions.length === 0) {
        return page;
      }
      return { ...page, elements: [...page.elements, ...additions] };
    });
    if (createdIds.length > 0) {
      onCommitPages(next);
      onSelectIds(createdIds);
    }
  }, [selectedIds, onCommitPages, onSelectIds]);

  const copySelected = useCallback(() => {
    if (selectedIds.length === 0) {
      return;
    }
    const idSet = new Set(selectedIds);
    const copied: Array<{ pageIndex: number; element: CanvasElement }> = [];
    pagesRef.current.forEach((page, pageIndex) => {
      for (const el of page.elements) {
        if (idSet.has(el.id) && el.type !== "eraser_area") {
          copied.push({ pageIndex, element: cloneElementWithOffset(el, 0) });
        }
      }
    });
    if (copied.length > 0) {
      setClipboard(copied);
      pasteCountRef.current = 0;
    }
  }, [selectedIds]);

  const pasteClipboard = useCallback(() => {
    if (clipboard.length === 0) {
      return;
    }
    pasteCountRef.current += 1;
    const offset = 24 * Math.min(6, pasteCountRef.current);
    const createdIds: string[] = [];
    const next = pagesRef.current.map((page, pageIndex) => {
      const additions = clipboard
        .filter((entry) => entry.pageIndex === pageIndex)
        .map((entry) => {
          const clone = cloneElementWithOffset(entry.element, offset);
          createdIds.push(clone.id);
          return clone;
        });
      if (additions.length === 0) {
        return page;
      }
      return { ...page, elements: [...page.elements, ...additions] };
    });
    if (createdIds.length === 0 && pagesRef.current[0]) {
      const additions = clipboard.map((entry) => {
        const clone = cloneElementWithOffset(entry.element, offset);
        createdIds.push(clone.id);
        return clone;
      });
      next[0] = {
        ...pagesRef.current[0],
        elements: [...pagesRef.current[0].elements, ...additions],
      };
    }
    if (createdIds.length > 0) {
      onCommitPages(next);
      onSelectIds(createdIds);
    }
  }, [clipboard, onCommitPages, onSelectIds]);

  const deleteElementById = useCallback(
    (id: string) => {
      deleteElementsByIds([id]);
    },
    [deleteElementsByIds],
  );

  const updateElement = useCallback(
    (pageIndex: number, id: string, patch: Partial<CanvasElement>) => {
      const next = pagesRef.current.map((page, idx) =>
        idx === pageIndex
          ? {
              ...page,
              elements: page.elements.map((el) =>
                el.id === id ? ({ ...el, ...patch } as CanvasElement) : el,
              ),
            }
          : page,
      );
      onCommitPages(next);
    },
    [onCommitPages],
  );

  const appendElementToPage = useCallback(
    (pageIndex: number, element: CanvasElement) => {
      const next = pagesRef.current.map((page, idx) =>
        idx === pageIndex
          ? { ...page, elements: [...page.elements, element] }
          : page,
      );
      onCommitPages(next);
    },
    [onCommitPages],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && !editingText) {
        setIsSpacePressed(true);
      }
      if (
        (e.key === "Delete" || e.key === "Backspace") &&
        selectedIds.length > 0 &&
        !editingText
      ) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
          return;
        }
        e.preventDefault();
        deleteElementsByIds(selectedIds);
        onSelectIds([]);
      }
      if (e.key === "Escape") {
        setEditingText(null);
        setSelectionBox(null);
        setLassoPoints(null);
        setShowStylePopover(false);
        onSelectIds([]);
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      const inInput =
        tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      const mod = e.metaKey || e.ctrlKey;
      if (mod && !editingText && !inInput) {
        const lower = e.key.toLowerCase();
        if (lower === "c" && selectedIds.length > 0) {
          e.preventDefault();
          copySelected();
        } else if (lower === "v" && clipboard.length > 0) {
          e.preventDefault();
          pasteClipboard();
        } else if (lower === "d" && selectedIds.length > 0) {
          e.preventDefault();
          duplicateSelected();
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        setIsSpacePressed(false);
        isPanningRef.current = false;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [
    selectedIds,
    editingText,
    clipboard.length,
    deleteElementsByIds,
    onSelectIds,
    copySelected,
    pasteClipboard,
    duplicateSelected,
  ]);

  useEffect(() => {
    const tr = transformerRef.current;
    if (!tr) {
      return;
    }
    if (selectedIds.length === 0 || tool !== "select" || editingText) {
      tr.nodes([]);
      tr.getLayer()?.batchDraw();
      return;
    }
    const nodes = selectedIds
      .map((id) => shapeRefs.current.get(id))
      .filter((n): n is Konva.Node => Boolean(n));
    tr.nodes(nodes);
    tr.getLayer()?.batchDraw();
  }, [selectedIds, tool, pages, editingText]);

  // Focus textarea reliably after React commits it
  useEffect(() => {
    if (!editingText) {
      return;
    }
    const raf = window.requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [editingText]);

  useImperativeHandle(ref, () => ({
    exportPng(fileName: string) {
      const stage = stageRef.current;
      if (!stage) {
        return;
      }
      transformerRef.current?.nodes([]);
      const uri = stage.toDataURL({
        x: stagePos.x,
        y: stagePos.y,
        width: PAGE_WIDTH * effectiveScale,
        height: totalCanvasHeight * effectiveScale,
        pixelRatio: Math.max(1.5, 2 / effectiveScale),
      });
      const link = document.createElement("a");
      link.download = `${fileName.replace(/[^a-z0-9-_]+/gi, "-").toLowerCase() || "nota"}.png`;
      link.href = uri;
      link.click();
      if (selectedIds.length > 0 && tool === "select") {
        const nodes = selectedIds
          .map((id) => shapeRefs.current.get(id))
          .filter((n): n is Konva.Node => Boolean(n));
        transformerRef.current?.nodes(nodes);
      }
    },
    resetView() {
      onZoomChange(MIN_ZOOM);
      setStagePos(clampPos(0, 16, fitScale));
    },
  }));

  const getWorldPointer = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) {
      return { x: 0, y: 0, rawX: 0, rawY: 0 };
    }
    const pointer = stage.getPointerPosition();
    if (!pointer) {
      return { x: 0, y: 0, rawX: 0, rawY: 0 };
    }
    return {
      x: (pointer.x - stagePos.x) / effectiveScale,
      y: (pointer.y - stagePos.y) / effectiveScale,
      rawX: pointer.x,
      rawY: pointer.y,
    };
  }, [stagePos, effectiveScale]);

  const getPageAtWorldY = useCallback(
    (worldY: number): { pageIndex: number; localY: number } => {
      const clampedIdx = Math.min(
        pagesRef.current.length - 1,
        Math.max(0, Math.floor(worldY / (PAGE_HEIGHT + PAGE_GAP))),
      );
      const localY = Math.min(
        PAGE_HEIGHT,
        Math.max(0, worldY - getPageTop(clampedIdx)),
      );
      return { pageIndex: clampedIdx, localY };
    },
    [],
  );

  const registerRef = useCallback((id: string) => {
    return (node: Konva.Node | null) => {
      if (node) {
        shapeRefs.current.set(id, node);
      } else {
        shapeRefs.current.delete(id);
      }
    };
  }, []);

  const eraseElementAtTarget = useCallback(
    (e: KonvaEventObject<PointerEvent | MouseEvent | TouchEvent>) => {
      const id = e.target.id();
      if (!id || erasedInDragRef.current.has(id)) {
        return;
      }
      const targetEl = pagesRef.current
        .flatMap((page) => page.elements)
        .find((el) => el.id === id && el.type !== "eraser_area");
      if (!targetEl) {
        return;
      }
      if (
        eraseHighlighterOnly &&
        !(targetEl.type === "freehand" && targetEl.tool === "highlighter")
      ) {
        return;
      }
      erasedInDragRef.current.add(id);
      deleteElementById(id);
      if (selectedIds.includes(id)) {
        onSelectIds(selectedIds.filter((sid) => sid !== id));
      }
    },
    [deleteElementById, eraseHighlighterOnly, selectedIds, onSelectIds],
  );

  // Touch handlers for two-finger pinch zoom & pan on mobile/tablet
  const handleTouchStart = (e: KonvaEventObject<TouchEvent>) => {
    const touches = e.evt.touches;
    if (touches.length === 2 && containerRef.current) {
      e.evt.preventDefault();
      clearHoldTimer();
      isDrawingRef.current = false;
      isPanningRef.current = false;
      panStartRef.current = null;
      setSelectionBox(null);
      setLassoPoints(null);
      setDraft(null);
      const t1 = touches[0];
      const t2 = touches[1];
      if (!t1 || !t2) {
        return;
      }
      const rect = containerRef.current.getBoundingClientRect();
      const center = getTouchCenter(t1, t2, rect);
      pinchRef.current = {
        dist: Math.max(10, getTouchDistance(t1, t2)),
        centerX: center.x,
        centerY: center.y,
        startZoom: zoom,
        startPosX: stagePos.x,
        startPosY: stagePos.y,
      };
    }
  };

  const handleTouchMove = (e: KonvaEventObject<TouchEvent>) => {
    const touches = e.evt.touches;
    if (touches.length === 2 && pinchRef.current && containerRef.current) {
      e.evt.preventDefault();
      const t1 = touches[0];
      const t2 = touches[1];
      if (!t1 || !t2) {
        return;
      }
      const rect = containerRef.current.getBoundingClientRect();
      const newDist = Math.max(10, getTouchDistance(t1, t2));
      const newCenter = getTouchCenter(t1, t2, rect);
      const pinch = pinchRef.current;

      const scaleFactor = newDist / pinch.dist;
      const nextZoom = Math.min(
        MAX_ZOOM,
        Math.max(MIN_ZOOM, pinch.startZoom * scaleFactor),
      );

      const startScale = fitScale * pinch.startZoom;
      const nextScale = fitScale * nextZoom;

      const worldX = (pinch.centerX - pinch.startPosX) / startScale;
      const worldY = (pinch.centerY - pinch.startPosY) / startScale;

      const rawX = newCenter.x - worldX * nextScale;
      const rawY = newCenter.y - worldY * nextScale;

      onZoomChange(nextZoom);
      setStagePos(clampPos(rawX, rawY, nextScale));
    }
  };

  const handleTouchEnd = (e: KonvaEventObject<TouchEvent>) => {
    if (e.evt.touches.length < 2) {
      pinchRef.current = null;
    }
  };

  const handlePointerDown = (e: KonvaEventObject<PointerEvent>) => {
    if (pinchRef.current) {
      return;
    }

    const evt = e.evt;

    // Hand tool, middle click, or Space+drag -> pan only (never mutate note)
    if (tool === "hand" || evt.button === 1 || isSpacePressed) {
      isPanningRef.current = true;
      panStartRef.current = {
        x: evt.clientX,
        y: evt.clientY,
        sx: stagePos.x,
        sy: stagePos.y,
      };
      return;
    }

    if (editingText) {
      return;
    }

    const clickedOnEmpty =
      e.target === e.target.getStage() || e.target.name() === "paper-bg";
    const clickedOnTransformer =
      e.target.getParent()?.className === "Transformer";
    const world = getWorldPointer();
    const { pageIndex, localY } = getPageAtWorldY(world.y);
    const localX = Math.min(PAGE_WIDTH, Math.max(0, world.x));

    if (tool === "eyedropper") {
      const stage = stageRef.current;
      if (stage) {
        try {
          const canvas = stage.toCanvas({ pixelRatio: 1 });
          const ctx = canvas.getContext("2d");
          if (ctx) {
            const px = Math.min(
              canvas.width - 1,
              Math.max(0, Math.round(world.rawX)),
            );
            const py = Math.min(
              canvas.height - 1,
              Math.max(0, Math.round(world.rawY)),
            );
            const data = ctx.getImageData(px, py, 1, 1).data;
            const r = data[0] ?? 0;
            const g = data[1] ?? 0;
            const b = data[2] ?? 0;
            const hex = `#${[r, g, b]
              .map((v) => v.toString(16).padStart(2, "0"))
              .join("")}`;
            onPickColor(hex);
          }
        } catch {
          // ignore read error
        }
      }
      return;
    }

    if (tool === "select") {
      if (clickedOnTransformer) {
        return;
      }
      if (clickedOnEmpty) {
        onSelectIds([]);
        setShowStylePopover(false);
        if (selectionMode === "lasso") {
          const pts: Array<[number, number]> = [[world.x, world.y]];
          lassoPointsRef.current = pts;
          setLassoPoints(pts);
        } else {
          const box = { x1: world.x, y1: world.y, x2: world.x, y2: world.y };
          selectionBoxRef.current = box;
          setSelectionBox(box);
        }
      }
      return;
    }

    if (tool === "eraser") {
      isDrawingRef.current = true;
      if (eraserMode === "stroke") {
        erasedInDragRef.current.clear();
        eraseElementAtTarget(e);
      } else {
        setEraserCursor({ x: world.rawX, y: world.rawY });
        const element: EraserAreaElement = {
          id: createElementId("era"),
          type: "eraser_area",
          x: 0,
          y: 0,
          points: [[localX, localY, 0.5]],
          size: eraserSize,
          target: eraseHighlighterOnly ? "highlighter" : "all",
        };
        setDraft({ kind: "eraser_area", pageIndex, element });
      }
      return;
    }

    if (tool === "text") {
      // Prevent default so the Stage doesn't steal focus away from the textarea we're about to open
      evt.preventDefault();
      const targetPage = pagesRef.current[pageIndex];
      const existingDocText = targetPage?.elements.find(
        (el): el is TextElement =>
          el.type === "text" && el.id.startsWith("doctxt-"),
      );
      if (existingDocText) {
        textOpenedAtRef.current = Date.now();
        onSelectIds([existingDocText.id]);
        setEditingText({ pageIndex, id: existingDocText.id });
        setEditingValue(
          existingDocText.text === "Texto" ? "" : existingDocText.text,
        );
        onAutoSwitchSelect();
        return;
      }

      const id = createElementId("doctxt");
      const docMarginX = paper === "lined" ? 84 : 48;
      const nextText: TextElement = {
        id,
        type: "text",
        x: docMarginX,
        y: 64,
        width: PAGE_WIDTH - docMarginX - 48,
        text: "Texto",
        fontSize: 20,
        fontFamily: "Inter, sans-serif",
        fill: color,
        bold: false,
        italic: false,
        underline: false,
        align: "left",
      };
      textOpenedAtRef.current = Date.now();
      appendElementToPage(pageIndex, nextText);
      onSelectIds([id]);
      setEditingText({ pageIndex, id });
      setEditingValue("");
      onAutoSwitchSelect();
      return;
    }

    if (tool === "pen" || tool === "highlighter") {
      isDrawingRef.current = true;
      const pressure =
        evt.pointerType === "pen" && evt.pressure > 0 ? evt.pressure : 0.5;
      const element: FreehandElement = {
        id: createElementId(tool === "highlighter" ? "hl" : "pen"),
        type: "freehand",
        tool,
        tip: tool === "pen" ? penTip : highlighterTip,
        x: 0,
        y: 0,
        points: [[localX, localY, pressure]],
        color,
        size: strokeWidth,
        opacity: tool === "highlighter" ? highlighterOpacity : penOpacity,
      };
      setDraft({ kind: "freehand", pageIndex, element });
      onSelectIds([]);
      scheduleHoldSnap(localX, localY);
      return;
    }

    if (tool === "rect" || tool === "ellipse" || tool === "triangle") {
      isDrawingRef.current = true;
      const element: ShapeElement = {
        id: createElementId(tool),
        type: tool,
        x: localX,
        y: localY,
        width: 0,
        height: 0,
        stroke: color,
        fill: fillColor,
        strokeWidth,
      };
      setDraft({
        kind: "shape",
        pageIndex,
        element,
        startX: localX,
        startY: localY,
      });
      onSelectIds([]);
      return;
    }

    if (tool === "arrow") {
      isDrawingRef.current = true;
      const element: LinearElement = {
        id: createElementId("arrow"),
        type: "arrow",
        x: 0,
        y: 0,
        points: [localX, localY, localX, localY],
        stroke: color,
        strokeWidth,
      };
      setDraft({
        kind: "linear",
        pageIndex,
        element,
        startX: localX,
        startY: localY,
      });
      onSelectIds([]);
    }
  };

  const handlePointerMove = (e: KonvaEventObject<PointerEvent>) => {
    if (pinchRef.current) {
      return;
    }

    const evt = e.evt;
    const world = getWorldPointer();

    if (tool === "eraser" && eraserMode === "area") {
      setEraserCursor({ x: world.rawX, y: world.rawY });
    } else if (eraserCursor) {
      setEraserCursor(null);
    }

    if (lassoPointsRef.current) {
      const last = lassoPointsRef.current[lassoPointsRef.current.length - 1];
      if (!last || Math.hypot(world.x - last[0], world.y - last[1]) >= 4) {
        const next: Array<[number, number]> = [
          ...lassoPointsRef.current,
          [world.x, world.y],
        ];
        lassoPointsRef.current = next;
        setLassoPoints(next);
      }
      return;
    }

    if (selectionBoxRef.current) {
      const next = {
        ...selectionBoxRef.current,
        x2: world.x,
        y2: world.y,
      };
      selectionBoxRef.current = next;
      setSelectionBox(next);
      return;
    }

    if (isPanningRef.current && panStartRef.current) {
      const dx = evt.clientX - panStartRef.current.x;
      const dy = evt.clientY - panStartRef.current.y;
      setStagePos(
        clampPos(
          panStartRef.current.sx + dx,
          panStartRef.current.sy + dy,
          effectiveScale,
        ),
      );
      return;
    }

    if (!isDrawingRef.current) {
      return;
    }

    if (tool === "eraser" && eraserMode === "stroke") {
      eraseElementAtTarget(e);
      return;
    }

    const current = draftRef.current;
    if (!current) {
      return;
    }

    const localX = Math.min(PAGE_WIDTH, Math.max(0, world.x));
    const localY = Math.min(
      PAGE_HEIGHT,
      Math.max(0, world.y - getPageTop(current.pageIndex)),
    );

    if (current.kind === "snapped") {
      if ("points" in current.element) {
        let tx = localX;
        let ty = localY;
        if (evt.shiftKey) {
          const dx = localX - current.anchorX;
          const dy = localY - current.anchorY;
          const len = Math.hypot(dx, dy);
          const angle =
            Math.round(Math.atan2(dy, dx) / (Math.PI / 12)) * (Math.PI / 12);
          tx = current.anchorX + Math.cos(angle) * len;
          ty = current.anchorY + Math.sin(angle) * len;
        }
        setDraft({
          ...current,
          element: {
            ...current.element,
            points: [current.anchorX, current.anchorY, tx, ty],
          },
        });
      } else {
        let halfW = Math.max(12, Math.abs(localX - current.anchorX));
        let halfH = Math.max(12, Math.abs(localY - current.anchorY));
        if (evt.shiftKey) {
          const s = Math.max(halfW, halfH);
          halfW = s;
          halfH = s;
        }
        setDraft({
          ...current,
          element: {
            ...current.element,
            x: current.anchorX - halfW,
            y: current.anchorY - halfH,
            width: halfW * 2,
            height: halfH * 2,
          },
        });
      }
      return;
    }

    if (current.kind === "eraser_area") {
      setDraft({
        ...current,
        element: {
          ...current.element,
          points: [...current.element.points, [localX, localY, 0.5]],
        },
      });
      return;
    }

    if (current.kind === "freehand") {
      if (current.snappedLine) {
        let tx = localX;
        let ty = localY;
        if (evt.shiftKey) {
          const dx = localX - current.snappedLine.startX;
          const dy = localY - current.snappedLine.startY;
          const len = Math.hypot(dx, dy);
          const angle =
            Math.round(Math.atan2(dy, dx) / (Math.PI / 12)) * (Math.PI / 12);
          tx = current.snappedLine.startX + Math.cos(angle) * len;
          ty = current.snappedLine.startY + Math.sin(angle) * len;
        }
        const straight = interpolateStraightPoints(
          current.snappedLine.startX,
          current.snappedLine.startY,
          tx,
          ty,
        );
        setDraft({
          ...current,
          element: {
            ...current.element,
            points: straight,
          },
        });
        return;
      }
      const pressure =
        evt.pointerType === "pen" && evt.pressure > 0 ? evt.pressure : 0.5;
      const lastHold = lastHoldPosRef.current;
      if (
        !lastHold ||
        Math.hypot(localX - lastHold.x, localY - lastHold.y) >
          HOLD_MOVE_TOLERANCE
      ) {
        scheduleHoldSnap(localX, localY);
      }
      setDraft({
        ...current,
        element: {
          ...current.element,
          points: [...current.element.points, [localX, localY, pressure]],
        },
      });
      return;
    }

    if (current.kind === "shape") {
      const x = Math.min(current.startX, localX);
      const y = Math.min(current.startY, localY);
      const width = Math.abs(localX - current.startX);
      const height = Math.abs(localY - current.startY);
      setDraft({
        ...current,
        element: { ...current.element, x, y, width, height },
      });
      return;
    }

    if (current.kind === "linear") {
      setDraft({
        ...current,
        element: {
          ...current.element,
          points: [current.startX, current.startY, localX, localY],
        },
      });
    }
  };

  const handlePointerUp = () => {
    clearHoldTimer();
    lastHoldPosRef.current = null;

    if (lassoPointsRef.current) {
      const pts = lassoPointsRef.current;
      lassoPointsRef.current = null;
      setLassoPoints(null);

      const stage = stageRef.current;
      if (!stage || pts.length < 3) {
        onSelectIds([]);
        return;
      }

      const elementById = new Map<string, CanvasElement>();
      for (const page of pagesRef.current) {
        for (const el of page.elements) {
          elementById.set(el.id, el);
        }
      }

      const matched: string[] = [];
      for (const [id, node] of shapeRefs.current.entries()) {
        const el = elementById.get(id);
        if (el && elementIntersectsLasso(el, node, stage, pts)) {
          matched.push(id);
        }
      }
      onSelectIds(matched);
      return;
    }

    if (selectionBoxRef.current) {
      const { x1, y1, x2, y2 } = selectionBoxRef.current;
      selectionBoxRef.current = null;
      setSelectionBox(null);

      const rect = {
        x: Math.min(x1, x2),
        y: Math.min(y1, y2),
        width: Math.abs(x2 - x1),
        height: Math.abs(y2 - y1),
      };

      const stage = stageRef.current;
      if (!stage || (rect.width < 4 && rect.height < 4)) {
        onSelectIds([]);
        return;
      }

      const elementById = new Map<string, CanvasElement>();
      for (const page of pagesRef.current) {
        for (const el of page.elements) {
          elementById.set(el.id, el);
        }
      }

      const matched: string[] = [];
      for (const [id, node] of shapeRefs.current.entries()) {
        const el = elementById.get(id);
        if (el && elementIntersectsRect(el, node, stage, rect)) {
          matched.push(id);
        }
      }
      onSelectIds(matched);
      return;
    }

    if (isPanningRef.current) {
      isPanningRef.current = false;
      panStartRef.current = null;
      return;
    }

    if (!isDrawingRef.current) {
      return;
    }

    isDrawingRef.current = false;
    erasedInDragRef.current.clear();

    const current = draftRef.current;
    if (!current) {
      return;
    }

    if (current.kind === "freehand" || current.kind === "eraser_area") {
      appendElementToPage(current.pageIndex, current.element);
    } else if (current.kind === "snapped") {
      appendElementToPage(current.pageIndex, current.element);
    } else if (current.kind === "shape") {
      if (current.element.width > 4 || current.element.height > 4) {
        appendElementToPage(current.pageIndex, current.element);
        onSelectIds([current.element.id]);
      }
    } else if (current.kind === "linear") {
      const [x1 = 0, y1 = 0, x2 = 0, y2 = 0] = current.element.points;
      if (Math.hypot(x2 - x1, y2 - y1) > 4) {
        appendElementToPage(current.pageIndex, current.element);
        onSelectIds([current.element.id]);
      }
    }

    setDraft(null);
  };

  const handleWheel = (e: KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    if (!stage) {
      return;
    }

    if (e.evt.ctrlKey || e.evt.metaKey) {
      const pointer = stage.getPointerPosition();
      if (!pointer) {
        return;
      }
      const oldZoom = zoom;
      const oldScale = fitScale * oldZoom;
      const scaleBy = 1.08;
      const direction = e.evt.deltaY > 0 ? -1 : 1;
      const nextZoom = Math.min(
        MAX_ZOOM,
        Math.max(
          MIN_ZOOM,
          direction > 0 ? oldZoom * scaleBy : oldZoom / scaleBy,
        ),
      );
      const nextScale = fitScale * nextZoom;
      const mousePointTo = {
        x: (pointer.x - stagePos.x) / oldScale,
        y: (pointer.y - stagePos.y) / oldScale,
      };
      onZoomChange(nextZoom);
      setStagePos(
        clampPos(
          pointer.x - mousePointTo.x * nextScale,
          pointer.y - mousePointTo.y * nextScale,
          nextScale,
        ),
      );
      return;
    }

    // Regular scroll pans vertically/horizontally inside page bounds
    setStagePos((prev) =>
      clampPos(prev.x - e.evt.deltaX, prev.y - e.evt.deltaY, effectiveScale),
    );
  };

  const syncNodesToPages = useCallback(
    (nodes: Konva.Node[]) => {
      if (nodes.length === 0) {
        return;
      }
      const elementById = new Map<
        string,
        { pageIndex: number; element: CanvasElement }
      >();
      pagesRef.current.forEach((page, pageIndex) => {
        for (const el of page.elements) {
          elementById.set(el.id, { pageIndex, element: el });
        }
      });

      const stage = stageRef.current;
      const updates = new Map<
        string,
        {
          sourcePageIndex: number;
          targetPageIndex: number;
          element: CanvasElement;
        }
      >();
      let anyPageChanged = false;

      for (const node of nodes) {
        const id = node.id();
        const entry = elementById.get(id);
        if (!entry) {
          continue;
        }
        const { pageIndex: sourcePageIndex, element: el } = entry;
        const scaleX = node.scaleX();
        const scaleY = node.scaleY();

        let nextEl: CanvasElement;

        if (el.type === "ellipse") {
          node.scaleX(1);
          node.scaleY(1);
          const w = Math.max(8, el.width * scaleX);
          const h = Math.max(8, el.height * scaleY);
          nextEl = {
            ...el,
            x: node.x() - w / 2,
            y: node.y() - h / 2,
            width: w,
            height: h,
            rotation: node.rotation(),
          };
        } else if (
          el.type === "rect" ||
          el.type === "triangle" ||
          el.type === "diamond" ||
          el.type === "pentagon" ||
          el.type === "hexagon" ||
          el.type === "star"
        ) {
          node.scaleX(1);
          node.scaleY(1);
          nextEl = {
            ...el,
            x: node.x(),
            y: node.y(),
            rotation: node.rotation(),
            width: Math.max(8, el.width * scaleX),
            height: Math.max(8, el.height * scaleY),
          };
        } else if (el.type === "text") {
          node.scaleX(1);
          node.scaleY(1);
          nextEl = {
            ...el,
            x: node.x(),
            y: node.y(),
            rotation: node.rotation(),
            width: Math.max(40, el.width * scaleX),
          };
        } else {
          nextEl = {
            ...el,
            x: node.x(),
            y: node.y(),
            rotation: node.rotation(),
            scaleX,
            scaleY,
          };
        }

        let worldCenterY = getPageTop(sourcePageIndex) + nextEl.y;
        if (stage) {
          const box = node.getClientRect({ relativeTo: stage });
          worldCenterY = box.y + box.height / 2;
        }
        const targetPageIndex = Math.min(
          pagesRef.current.length - 1,
          Math.max(0, Math.floor(worldCenterY / (PAGE_HEIGHT + PAGE_GAP))),
        );

        if (targetPageIndex !== sourcePageIndex) {
          anyPageChanged = true;
          nextEl = {
            ...nextEl,
            y:
              nextEl.y +
              (getPageTop(sourcePageIndex) - getPageTop(targetPageIndex)),
          };
        }

        updates.set(id, {
          sourcePageIndex,
          targetPageIndex,
          element: nextEl,
        });
      }

      if (updates.size === 0) {
        return;
      }

      if (anyPageChanged) {
        transformerRef.current?.nodes([]);
      }

      const incomingByPage = new Map<number, CanvasElement[]>();
      for (const update of updates.values()) {
        if (update.targetPageIndex !== update.sourcePageIndex) {
          const list = incomingByPage.get(update.targetPageIndex) ?? [];
          list.push(update.element);
          incomingByPage.set(update.targetPageIndex, list);
        }
      }

      const next = pagesRef.current.map((page, pageIndex) => {
        const filtered = page.elements.flatMap((el) => {
          const update = updates.get(el.id);
          if (!update) {
            return [el];
          }
          if (update.targetPageIndex !== update.sourcePageIndex) {
            return [];
          }
          return [update.element];
        });
        const incoming = incomingByPage.get(pageIndex) ?? [];
        return {
          ...page,
          elements: incoming.length > 0 ? [...filtered, ...incoming] : filtered,
        };
      });
      onCommitPages(next);
    },
    [onCommitPages],
  );

  const openTextEditor = (pageIndex: number, el: TextElement) => {
    if (tool !== "select") {
      return;
    }
    textOpenedAtRef.current = Date.now();
    onSelectIds([el.id]);
    setEditingText({ pageIndex, id: el.id });
    setEditingValue(el.text === "Texto" ? "" : el.text);
  };

  const commitTextEdit = useCallback(
    (force = false) => {
      if (!editingText) {
        return;
      }
      if (!force && Date.now() - textOpenedAtRef.current < 180) {
        return;
      }
      const trimmed = editingValue.trimEnd();
      if (!trimmed) {
        deleteElementById(editingText.id);
        onSelectIds([]);
      } else {
        updateElement(editingText.pageIndex, editingText.id, { text: trimmed });
      }
      setEditingText(null);
    },
    [editingText, editingValue, deleteElementById, updateElement, onSelectIds],
  );

  const renderElement = (
    pageIndex: number,
    el: CanvasElement,
    isDraft = false,
  ) => {
    if (el.type === "eraser_area") {
      const flatPoints = el.points.flatMap(([x, y]) => [x, y]);
      if (flatPoints.length < 2) {
        return null;
      }
      const linePoints =
        flatPoints.length === 2
          ? [
              flatPoints[0] ?? 0,
              flatPoints[1] ?? 0,
              (flatPoints[0] ?? 0) + 0.01,
              (flatPoints[1] ?? 0) + 0.01,
            ]
          : flatPoints;
      return (
        <Line
          key={el.id}
          points={linePoints}
          stroke="#000000"
          strokeWidth={el.size}
          lineCap="round"
          lineJoin="round"
          listening={false}
          perfectDrawEnabled={false}
          globalCompositeOperation="destination-out"
        />
      );
    }

    const handleSelectClick = (shiftKey: boolean) => {
      if (tool !== "select") {
        return;
      }
      if (shiftKey) {
        onSelectIds(
          selectedIds.includes(el.id)
            ? selectedIds.filter((sid) => sid !== el.id)
            : [...selectedIds, el.id],
        );
      } else if (!selectedIds.includes(el.id)) {
        onSelectIds([el.id]);
      }
    };

    const draggable =
      tool === "select" && !isDraft && editingText?.id !== el.id;
    const isSelected = selectedIds.includes(el.id);
    const commonProps = {
      id: el.id,
      x: el.x,
      y: el.y,
      rotation: el.rotation ?? 0,
      scaleX: el.scaleX ?? 1,
      scaleY: el.scaleY ?? 1,
      draggable,
      ref: isDraft ? undefined : registerRef(el.id),
      onClick: (e: KonvaEventObject<MouseEvent>) => {
        handleSelectClick(e.evt.shiftKey);
      },
      onTap: () => {
        handleSelectClick(false);
      },
      onDragEnd: isDraft
        ? undefined
        : isSelected
          ? () => {}
          : (e: KonvaEventObject<DragEvent>) => syncNodesToPages([e.target]),
      onTransformEnd:
        isDraft || isSelected
          ? undefined
          : (e: KonvaEventObject<Event>) => syncNodesToPages([e.target]),
    };

    if (el.type === "freehand") {
      const pathData = buildStrokePath(el.points, el.tool, el.size, el.tip);
      if (!pathData) {
        return null;
      }
      return (
        <Path
          key={el.id}
          {...commonProps}
          data={pathData}
          fill={el.color}
          opacity={el.opacity}
          hitStrokeWidth={4}
        />
      );
    }

    if (el.type === "rect") {
      return (
        <Rect
          key={el.id}
          {...commonProps}
          width={el.width}
          height={el.height}
          stroke={el.stroke}
          strokeWidth={el.strokeWidth}
          fill={el.fill === "transparent" ? undefined : el.fill}
          cornerRadius={6}
        />
      );
    }

    if (
      el.type === "triangle" ||
      el.type === "diamond" ||
      el.type === "pentagon" ||
      el.type === "hexagon" ||
      el.type === "star"
    ) {
      return (
        <Line
          key={el.id}
          {...commonProps}
          closed
          points={getPolygonShapePoints(el.type, el.width, el.height)}
          stroke={el.stroke}
          strokeWidth={el.strokeWidth}
          lineJoin="round"
          fill={el.fill === "transparent" ? undefined : el.fill}
        />
      );
    }

    if (el.type === "ellipse") {
      return (
        <Ellipse
          key={el.id}
          {...commonProps}
          x={el.x + el.width / 2}
          y={el.y + el.height / 2}
          radiusX={Math.max(1, el.width / 2)}
          radiusY={Math.max(1, el.height / 2)}
          stroke={el.stroke}
          strokeWidth={el.strokeWidth}
          fill={el.fill === "transparent" ? undefined : el.fill}
          onDragEnd={
            isDraft
              ? undefined
              : isSelected
                ? () => {}
                : (e: KonvaEventObject<DragEvent>) =>
                    syncNodesToPages([e.target])
          }
          onTransformEnd={
            isDraft || isSelected
              ? undefined
              : (e: KonvaEventObject<Event>) => syncNodesToPages([e.target])
          }
        />
      );
    }

    if (el.type === "line") {
      return (
        <Line
          key={el.id}
          {...commonProps}
          points={el.points}
          stroke={el.stroke}
          strokeWidth={el.strokeWidth}
          lineCap="round"
          lineJoin="round"
          hitStrokeWidth={12}
        />
      );
    }

    if (el.type === "arrow") {
      return (
        <Arrow
          key={el.id}
          {...commonProps}
          points={el.points}
          stroke={el.stroke}
          fill={el.stroke}
          strokeWidth={el.strokeWidth}
          pointerLength={12}
          pointerWidth={10}
          lineCap="round"
          lineJoin="round"
          hitStrokeWidth={12}
        />
      );
    }

    if (el.type !== "text") {
      return null;
    }

    const fontStyle = [el.italic ? "italic" : "", el.bold ? "bold" : ""]
      .filter(Boolean)
      .join(" ");

    const hasHighlight =
      Boolean(el.backgroundColor) && el.backgroundColor !== "transparent";

    if (hasHighlight) {
      const avgCharWidth = Math.max(6, el.fontSize * 0.56);
      const charsPerLine = Math.max(
        10,
        Math.floor((el.width - 12) / avgCharWidth),
      );
      const totalLines = el.text
        .split("\n")
        .reduce(
          (sum, line) =>
            sum + Math.max(1, Math.ceil(line.length / charsPerLine)),
          0,
        );
      const estimatedHeight = Math.max(
        el.fontSize * 1.7,
        totalLines * el.fontSize * 1.35 + 12,
      );

      return (
        <Group
          key={el.id}
          {...commonProps}
          visible={editingText?.id !== el.id}
          onDblClick={() => openTextEditor(pageIndex, el)}
          onDblTap={() => openTextEditor(pageIndex, el)}
        >
          <Rect
            x={0}
            y={0}
            width={el.width}
            height={estimatedHeight}
            fill={el.backgroundColor}
            cornerRadius={6}
          />
          <Text
            x={0}
            y={0}
            text={el.text}
            width={el.width}
            fontSize={el.fontSize}
            fontFamily={el.fontFamily}
            fontStyle={fontStyle || "normal"}
            textDecoration={el.underline ? "underline" : ""}
            align={el.align}
            fill={el.fill}
            padding={6}
            lineHeight={1.35}
          />
        </Group>
      );
    }

    return (
      <Text
        key={el.id}
        {...commonProps}
        visible={editingText?.id !== el.id}
        text={el.text}
        width={el.width}
        fontSize={el.fontSize}
        fontFamily={el.fontFamily}
        fontStyle={fontStyle || "normal"}
        textDecoration={el.underline ? "underline" : ""}
        align={el.align}
        fill={el.fill}
        padding={4}
        lineHeight={1.35}
        onDblClick={() => openTextEditor(pageIndex, el)}
        onDblTap={() => openTextEditor(pageIndex, el)}
      />
    );
  };

  const activeTextEl = useMemo(() => {
    if (!editingText) {
      return null;
    }
    const page = pages[editingText.pageIndex];
    if (!page) {
      return null;
    }
    return (
      page.elements.find(
        (el): el is TextElement =>
          el.id === editingText.id && el.type === "text",
      ) ?? null
    );
  }, [editingText, pages]);

  const cursorClass =
    isSpacePressed || tool === "hand"
      ? "cursor-grab active:cursor-grabbing"
      : tool === "select"
        ? "cursor-crosshair"
        : tool === "text"
          ? "cursor-text"
          : tool === "eraser"
            ? eraserMode === "area"
              ? "cursor-none"
              : "cursor-cell"
            : "cursor-crosshair";

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden bg-muted/60 select-none ${cursorClass}`}
      style={{ touchAction: "none" }}
      onPointerLeave={() => setEraserCursor(null)}
    >
      <Stage
        ref={stageRef}
        width={size.width}
        height={size.height}
        x={stagePos.x}
        y={stagePos.y}
        scaleX={effectiveScale}
        scaleY={effectiveScale}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
      >
        {/* Paper background layer (never erased by area eraser) */}
        <Layer listening={false}>
          {pages.map((page, pageIndex) => (
            <Group key={`paper-${page.id}`} y={getPageTop(pageIndex)}>
              <Rect
                name="paper-bg"
                width={PAGE_WIDTH}
                height={PAGE_HEIGHT}
                fill={backgroundColor}
                cornerRadius={6}
                shadowColor="rgba(0,0,0,0.12)"
                shadowBlur={14}
                shadowOffsetY={4}
                listening={false}
              />
              <Group
                clipX={0}
                clipY={0}
                clipWidth={PAGE_WIDTH}
                clipHeight={PAGE_HEIGHT}
              >
                <PagePaperLines paper={paper} />
              </Group>
              <Text
                text={`${pageIndex + 1} / ${pages.length}`}
                x={PAGE_WIDTH - 68}
                y={PAGE_HEIGHT - 28}
                fontSize={12}
                fill="#9ca3af"
                listening={false}
              />
            </Group>
          ))}
        </Layer>

        {/* Highlighter layer (allows highlighter-only area erasing) */}
        <Layer>
          {pages.map((page, pageIndex) => (
            <Group
              key={`hl-${page.id}`}
              y={getPageTop(pageIndex)}
              clipX={tool === "select" ? undefined : 0}
              clipY={tool === "select" ? undefined : 0}
              clipWidth={tool === "select" ? undefined : PAGE_WIDTH}
              clipHeight={tool === "select" ? undefined : PAGE_HEIGHT}
            >
              {page.elements
                .filter(
                  (el) =>
                    (el.type === "freehand" && el.tool === "highlighter") ||
                    el.type === "eraser_area",
                )
                .map((el) => renderElement(pageIndex, el))}
              {draft &&
              draft.pageIndex === pageIndex &&
              ((draft.kind === "freehand" &&
                draft.element.tool === "highlighter") ||
                draft.kind === "eraser_area")
                ? renderElement(pageIndex, draft.element, true)
                : null}
            </Group>
          ))}
        </Layer>

        {/* Pen & Shapes layer (destination-out applies only when target !== "highlighter") */}
        <Layer>
          {pages.map((page, pageIndex) => (
            <Group
              key={`ink-${page.id}`}
              y={getPageTop(pageIndex)}
              clipX={tool === "select" ? undefined : 0}
              clipY={tool === "select" ? undefined : 0}
              clipWidth={tool === "select" ? undefined : PAGE_WIDTH}
              clipHeight={tool === "select" ? undefined : PAGE_HEIGHT}
            >
              {page.elements
                .filter(
                  (el) =>
                    (el.type === "freehand" && el.tool === "pen") ||
                    el.type === "rect" ||
                    el.type === "ellipse" ||
                    el.type === "triangle" ||
                    el.type === "diamond" ||
                    el.type === "pentagon" ||
                    el.type === "hexagon" ||
                    el.type === "star" ||
                    el.type === "line" ||
                    el.type === "arrow" ||
                    (el.type === "eraser_area" && el.target !== "highlighter"),
                )
                .map((el) => renderElement(pageIndex, el))}
              {draft &&
              draft.pageIndex === pageIndex &&
              ((draft.kind === "freehand" && draft.element.tool === "pen") ||
                draft.kind === "shape" ||
                draft.kind === "linear" ||
                draft.kind === "snapped" ||
                (draft.kind === "eraser_area" &&
                  draft.element.target !== "highlighter"))
                ? renderElement(pageIndex, draft.element, true)
                : null}
            </Group>
          ))}
        </Layer>

        {/* Rich-Text layer */}
        <Layer>
          {pages.map((page, pageIndex) => (
            <Group
              key={`txt-${page.id}`}
              y={getPageTop(pageIndex)}
              clipX={tool === "select" ? undefined : 0}
              clipY={tool === "select" ? undefined : 0}
              clipWidth={tool === "select" ? undefined : PAGE_WIDTH}
              clipHeight={tool === "select" ? undefined : PAGE_HEIGHT}
            >
              {page.elements
                .filter((el) => el.type === "text")
                .map((el) => renderElement(pageIndex, el))}
            </Group>
          ))}
        </Layer>

        {/* Selection transformer layer */}
        <Layer>
          {lassoPoints && lassoPoints.length >= 2 ? (
            <Line
              points={lassoPoints.flat()}
              stroke="#31563c"
              strokeWidth={1.25 / effectiveScale}
              dash={[6 / effectiveScale, 4 / effectiveScale]}
              listening={false}
            />
          ) : null}
          {selectionBox ? (
            <Rect
              x={Math.min(selectionBox.x1, selectionBox.x2)}
              y={Math.min(selectionBox.y1, selectionBox.y2)}
              width={Math.abs(selectionBox.x2 - selectionBox.x1)}
              height={Math.abs(selectionBox.y2 - selectionBox.y1)}
              fill="rgba(49, 86, 60, 0.12)"
              stroke="#31563c"
              strokeWidth={1.25 / effectiveScale}
              dash={[6 / effectiveScale, 4 / effectiveScale]}
              listening={false}
            />
          ) : null}
          <Transformer
            ref={transformerRef}
            rotateEnabled
            keepRatio={false}
            padding={0}
            ignoreStroke
            shouldOverdrawWholeArea
            borderStroke="#31563c"
            anchorStroke="#31563c"
            anchorFill="#ffffff"
            anchorSize={10}
            anchorCornerRadius={2}
            onDragEnd={() => {
              const nodes = transformerRef.current?.nodes() ?? [];
              if (nodes.length > 0) {
                syncNodesToPages(nodes);
              }
            }}
            onTransformEnd={() => {
              const nodes = transformerRef.current?.nodes() ?? [];
              if (nodes.length > 0) {
                syncNodesToPages(nodes);
              }
            }}
            onDblClick={() => {
              if (selectedIds.length !== 1) {
                return;
              }
              const targetId = selectedIds[0];
              pagesRef.current.forEach((page, pageIndex) => {
                const found = page.elements.find(
                  (el): el is TextElement =>
                    el.id === targetId && el.type === "text",
                );
                if (found) {
                  openTextEditor(pageIndex, found);
                }
              });
            }}
            onDblTap={() => {
              if (selectedIds.length !== 1) {
                return;
              }
              const targetId = selectedIds[0];
              pagesRef.current.forEach((page, pageIndex) => {
                const found = page.elements.find(
                  (el): el is TextElement =>
                    el.id === targetId && el.type === "text",
                );
                if (found) {
                  openTextEditor(pageIndex, found);
                }
              });
            }}
            boundBoxFunc={(oldBox, newBox) => {
              if (newBox.width < 12 || newBox.height < 12) {
                return oldBox;
              }
              return newBox;
            }}
          />
        </Layer>
      </Stage>

      {/* Multi-selection action bar (mobile & desktop) */}
      {tool === "select" && selectedIds.length > 0 && !editingText ? (
        <div
          className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full border border-border bg-background/95 px-2.5 py-1.5 shadow-lg backdrop-blur"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <span className="px-1 text-xs font-semibold text-foreground">
            {selectedIds.length}
          </span>
          <span className="h-4 w-px bg-border" />

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowStylePopover((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium hover:bg-muted ${
                showStylePopover ? "bg-accent text-accent-foreground" : ""
              }`}
              title="Alterar cor e espessura"
            >
              <Palette className="size-3.5" />
            </button>

            {showStylePopover ? (
              <div className="absolute bottom-full left-1/2 z-30 mb-2 w-52 -translate-x-1/2 rounded-xl border border-border bg-popover p-2.5 shadow-xl">
                <p className="mb-1.5 text-[11px] font-semibold text-foreground">
                  Recolorir seleção
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    "#1e293b",
                    "#31563c",
                    "#2563eb",
                    "#dc2626",
                    "#d97706",
                    "#7c3aed",
                    "#facc15",
                    "#0d9488",
                  ].map((sw) => (
                    <button
                      key={sw}
                      type="button"
                      aria-label={`Cor ${sw}`}
                      onClick={() => recolorSelected(sw)}
                      className="size-6 rounded-full border border-border transition-transform hover:scale-110"
                      style={{ backgroundColor: sw }}
                    />
                  ))}
                </div>
                <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    Espessura
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => resizeStrokeSelected(-1)}
                      className="flex size-6 items-center justify-center rounded border border-border text-xs font-semibold hover:bg-muted"
                      title="Diminuir espessura"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() => resizeStrokeSelected(1)}
                      className="flex size-6 items-center justify-center rounded border border-border text-xs font-semibold hover:bg-muted"
                      title="Aumentar espessura"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={copySelected}
            className="rounded-full p-1.5 text-foreground hover:bg-muted"
            title="Copiar (Ctrl+C)"
            aria-label="Copiar"
          >
            <Copy className="size-3.5" />
          </button>

          {clipboard.length > 0 ? (
            <button
              type="button"
              onClick={pasteClipboard}
              className="rounded-full p-1.5 text-foreground hover:bg-muted"
              title="Colar (Ctrl+V)"
              aria-label="Colar"
            >
              <ClipboardPaste className="size-3.5" />
            </button>
          ) : null}

          <button
            type="button"
            onClick={duplicateSelected}
            className="rounded-full p-1.5 text-foreground hover:bg-muted"
            title="Duplicar (Ctrl+D)"
            aria-label="Duplicar"
          >
            <CopyPlus className="size-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              deleteElementsByIds(selectedIds);
              setShowStylePopover(false);
              onSelectIds([]);
            }}
            className="rounded-full p-1.5 text-destructive hover:bg-destructive/10"
            title="Excluir selecionados"
            aria-label="Excluir selecionados"
          >
            <Trash2 className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setShowStylePopover(false);
              onSelectIds([]);
            }}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Limpar seleção"
            title="Limpar seleção"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ) : null}

      {/* Paste pill when clipboard has items and nothing is selected */}
      {tool === "select" &&
      selectedIds.length === 0 &&
      clipboard.length > 0 &&
      !editingText ? (
        <div
          className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-border bg-background/95 px-3 py-1.5 shadow-lg backdrop-blur"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={pasteClipboard}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground hover:text-primary"
            title="Colar itens copiados (Ctrl+V)"
          >
            <ClipboardPaste className="size-3.5" />
            Colar ({clipboard.length})
          </button>
        </div>
      ) : null}

      {/* Area eraser circular cursor preview */}
      {tool === "eraser" && eraserMode === "area" && eraserCursor ? (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-foreground/70 bg-background/40"
          style={{
            left: eraserCursor.x,
            top: eraserCursor.y,
            width: eraserSize * effectiveScale,
            height: eraserSize * effectiveScale,
          }}
        />
      ) : null}

      {/* Floating Rich-Text Editor */}
      {activeTextEl && editingText ? (
        <div
          className="absolute z-30 flex flex-col gap-1.5"
          style={{
            left: Math.max(
              8,
              Math.min(
                size.width - 260,
                stagePos.x + activeTextEl.x * effectiveScale,
              ),
            ),
            top: Math.max(
              8,
              stagePos.y +
                (getPageTop(editingText.pageIndex) + activeTextEl.y) *
                  effectiveScale,
            ),
          }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div className="flex w-fit max-w-[calc(100vw-24px)] flex-wrap items-center gap-0.5 rounded-lg border border-border bg-background/95 p-1 shadow-lg backdrop-blur">
            {/* Block presets */}
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() =>
                updateElement(editingText.pageIndex, activeTextEl.id, {
                  fontSize: 30,
                  bold: true,
                })
              }
              className={`rounded px-1.5 py-1 text-[11px] font-bold hover:bg-muted ${
                activeTextEl.fontSize >= 28
                  ? "bg-accent text-accent-foreground"
                  : ""
              }`}
              title="Título H1"
            >
              H1
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() =>
                updateElement(editingText.pageIndex, activeTextEl.id, {
                  fontSize: 24,
                  bold: true,
                })
              }
              className={`rounded px-1.5 py-1 text-[11px] font-semibold hover:bg-muted ${
                activeTextEl.fontSize >= 22 && activeTextEl.fontSize < 28
                  ? "bg-accent text-accent-foreground"
                  : ""
              }`}
              title="Subtítulo H2"
            >
              H2
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() =>
                updateElement(editingText.pageIndex, activeTextEl.id, {
                  fontSize: 18,
                  bold: false,
                })
              }
              className={`rounded px-1.5 py-1 text-[11px] hover:bg-muted ${
                activeTextEl.fontSize < 22
                  ? "bg-accent text-accent-foreground"
                  : ""
              }`}
              title="Corpo"
            >
              P
            </button>
            <span className="mx-0.5 h-4 w-px bg-border" />
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() =>
                updateElement(editingText.pageIndex, activeTextEl.id, {
                  bold: !activeTextEl.bold,
                })
              }
              className={`rounded p-1.5 hover:bg-muted ${activeTextEl.bold ? "bg-accent text-accent-foreground" : ""}`}
              title="Negrito"
            >
              <Bold className="size-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() =>
                updateElement(editingText.pageIndex, activeTextEl.id, {
                  italic: !activeTextEl.italic,
                })
              }
              className={`rounded p-1.5 hover:bg-muted ${activeTextEl.italic ? "bg-accent text-accent-foreground" : ""}`}
              title="Itálico"
            >
              <Italic className="size-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() =>
                updateElement(editingText.pageIndex, activeTextEl.id, {
                  underline: !activeTextEl.underline,
                })
              }
              className={`rounded p-1.5 hover:bg-muted ${activeTextEl.underline ? "bg-accent text-accent-foreground" : ""}`}
              title="Sublinhado"
            >
              <Underline className="size-3.5" />
            </button>
            <span className="mx-0.5 h-4 w-px bg-border" />
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                const ta = textareaRef.current;
                const start = ta?.selectionStart ?? editingValue.length;
                const lineStart = editingValue.lastIndexOf("\n", start - 1) + 1;
                const nextLineEnd = editingValue.indexOf("\n", start);
                const end =
                  nextLineEnd === -1 ? editingValue.length : nextLineEnd;
                const line = editingValue.slice(lineStart, end);
                const nextLine = line.startsWith("• ")
                  ? line.slice(2)
                  : `• ${line.replace(/^(☐|☑)\s/, "")}`;
                setEditingValue(
                  `${editingValue.slice(0, lineStart)}${nextLine}${editingValue.slice(end)}`,
                );
              }}
              className="rounded p-1.5 hover:bg-muted"
              title="Lista com marcadores"
            >
              <List className="size-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                const ta = textareaRef.current;
                const start = ta?.selectionStart ?? editingValue.length;
                const lineStart = editingValue.lastIndexOf("\n", start - 1) + 1;
                const nextLineEnd = editingValue.indexOf("\n", start);
                const end =
                  nextLineEnd === -1 ? editingValue.length : nextLineEnd;
                const line = editingValue.slice(lineStart, end);
                let nextLine: string;
                if (line.startsWith("☐ ")) {
                  nextLine = `☑ ${line.slice(2)}`;
                } else if (line.startsWith("☑ ")) {
                  nextLine = line.slice(2);
                } else {
                  nextLine = `☐ ${line.replace(/^•\s/, "")}`;
                }
                setEditingValue(
                  `${editingValue.slice(0, lineStart)}${nextLine}${editingValue.slice(end)}`,
                );
              }}
              className="rounded p-1.5 hover:bg-muted"
              title="Checklist (clique para alternar ☐ / ☑)"
            >
              <ListChecks className="size-3.5" />
            </button>
            <span className="mx-0.5 h-4 w-px bg-border" />
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() =>
                updateElement(editingText.pageIndex, activeTextEl.id, {
                  align: "left",
                })
              }
              className={`rounded p-1.5 hover:bg-muted ${activeTextEl.align === "left" ? "bg-accent text-accent-foreground" : ""}`}
              title="Esquerda"
            >
              <AlignLeft className="size-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() =>
                updateElement(editingText.pageIndex, activeTextEl.id, {
                  align: "center",
                })
              }
              className={`rounded p-1.5 hover:bg-muted ${activeTextEl.align === "center" ? "bg-accent text-accent-foreground" : ""}`}
              title="Centralizar"
            >
              <AlignCenter className="size-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() =>
                updateElement(editingText.pageIndex, activeTextEl.id, {
                  align: "right",
                })
              }
              className={`rounded p-1.5 hover:bg-muted ${activeTextEl.align === "right" ? "bg-accent text-accent-foreground" : ""}`}
              title="Direita"
            >
              <AlignRight className="size-3.5" />
            </button>
            <span className="mx-0.5 h-4 w-px bg-border" />
            <div className="flex items-center gap-1 px-0.5">
              {[
                "#1e293b",
                "#31563c",
                "#2563eb",
                "#dc2626",
                "#d97706",
                "#7c3aed",
              ].map((sw) => (
                <button
                  key={sw}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() =>
                    updateElement(editingText.pageIndex, activeTextEl.id, {
                      fill: sw,
                    })
                  }
                  aria-label={`Cor do texto ${sw}`}
                  className={`size-4 rounded-full border ${
                    activeTextEl.fill.toLowerCase() === sw
                      ? "scale-110 border-foreground ring-1 ring-ring"
                      : "border-border"
                  }`}
                  style={{ backgroundColor: sw }}
                />
              ))}
            </div>
            <span className="mx-0.5 h-4 w-px bg-border" />
            <div className="flex items-center gap-1 px-0.5">
              {[
                { val: "transparent", label: "Sem fundo" },
                { val: "#fef08a", label: "Fundo amarelo" },
                { val: "#dcfce7", label: "Fundo verde" },
                { val: "#dbeafe", label: "Fundo azul" },
                { val: "#fce7f3", label: "Fundo rosa" },
              ].map((bg) => (
                <button
                  key={bg.val}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() =>
                    updateElement(editingText.pageIndex, activeTextEl.id, {
                      backgroundColor: bg.val,
                    })
                  }
                  title={bg.label}
                  aria-label={bg.label}
                  className={`size-4 rounded border ${
                    (activeTextEl.backgroundColor ?? "transparent") === bg.val
                      ? "scale-110 border-foreground ring-1 ring-ring"
                      : "border-border"
                  }`}
                  style={{
                    backgroundColor:
                      bg.val === "transparent" ? "#ffffff" : bg.val,
                  }}
                />
              ))}
            </div>
            <span className="mx-0.5 h-4 w-px bg-border" />
            <select
              aria-label="Tamanho da fonte"
              value={activeTextEl.fontSize}
              onChange={(e) =>
                updateElement(editingText.pageIndex, activeTextEl.id, {
                  fontSize: Number(e.target.value),
                })
              }
              className="h-7 rounded border border-border bg-background px-1 text-xs"
            >
              {[14, 16, 18, 20, 24, 28, 30, 36, 48].map((sz) => (
                <option key={sz} value={sz}>
                  {sz}
                </option>
              ))}
            </select>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => commitTextEdit(true)}
              className="ml-0.5 inline-flex h-7 items-center gap-1 rounded bg-primary px-2 text-xs font-medium text-primary-foreground hover:opacity-90"
              title="Concluir texto"
            >
              <Check className="size-3.5" />
              OK
            </button>
          </div>
          <textarea
            ref={textareaRef}
            rows={Math.max(3, editingValue.split("\n").length + 1)}
            value={editingValue}
            onChange={(e) => setEditingValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                const ta = e.currentTarget;
                const pos = ta.selectionStart;
                const lineStart = editingValue.lastIndexOf("\n", pos - 1) + 1;
                const line = editingValue.slice(lineStart, pos);
                const match = /^(• |☐ |☑ )/.exec(line);
                if (match?.[1]) {
                  e.preventDefault();
                  const prefix = match[1];
                  if (line === prefix) {
                    const next = `${editingValue.slice(0, lineStart)}${editingValue.slice(pos)}`;
                    setEditingValue(next);
                  } else {
                    const cont = prefix === "☑ " ? "☐ " : prefix;
                    const next = `${editingValue.slice(0, pos)}\n${cont}${editingValue.slice(pos)}`;
                    setEditingValue(next);
                    window.requestAnimationFrame(() => {
                      if (textareaRef.current) {
                        const nextPos = pos + 1 + cont.length;
                        textareaRef.current.selectionStart = nextPos;
                        textareaRef.current.selectionEnd = nextPos;
                      }
                    });
                  }
                }
              }
            }}
            onBlur={() => commitTextEdit(false)}
            placeholder="Digite seu texto..."
            style={{
              width: Math.max(220, activeTextEl.width * effectiveScale),
              minHeight: Math.max(76, 76 * effectiveScale),
              fontSize: Math.max(14, activeTextEl.fontSize * effectiveScale),
              fontFamily: activeTextEl.fontFamily,
              fontWeight: activeTextEl.bold ? 700 : 400,
              fontStyle: activeTextEl.italic ? "italic" : "normal",
              textDecoration: activeTextEl.underline ? "underline" : "none",
              textAlign: activeTextEl.align,
              color: activeTextEl.fill,
              backgroundColor:
                activeTextEl.backgroundColor &&
                activeTextEl.backgroundColor !== "transparent"
                  ? activeTextEl.backgroundColor
                  : undefined,
              lineHeight: 1.35,
            }}
            className="resize rounded-md border-2 border-primary bg-background/95 p-2 shadow-md outline-none"
          />
        </div>
      ) : null}
    </div>
  );
});

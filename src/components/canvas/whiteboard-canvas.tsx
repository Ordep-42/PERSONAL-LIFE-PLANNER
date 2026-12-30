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
  getPageTextHeight,
  paginateText,
  TEXT_LINE_HEIGHT,
  TEXT_TOP_MARGIN,
} from "@/modules/canvas/text-pagination";
import {
  adaptInkColor,
  type CanvasTheme,
  resolveCanvasPageBackground,
  unadaptInkColor,
} from "@/modules/canvas/theme";
import {
  type CanvasElement,
  type CanvasPage,
  type CanvasTool,
  createDefaultPage,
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

export const DEFAULT_ZOOM = 1;
export const MIN_ZOOM = 0.4;
export const MAX_ZOOM = 3.5;

export type WhiteboardCanvasHandle = {
  exportPng: (fileName: string) => void;
  resetView: () => void;
  scrollToPage: (pageIndex: number, expectedPageCount?: number) => void;
};

type WhiteboardCanvasProps = {
  pages: CanvasPage[];
  paper: PaperStyle;
  backgroundColor: string;
  canvasTheme: CanvasTheme;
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
  onExitTextMode: () => void;
  onActivePageChange?: (pageIndex: number) => void;
};

type TextStyle = {
  fontSize: number;
  fill: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  align: "left" | "center" | "right";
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

function PagePaperLines({
  paper,
  lineColor,
  marginColor,
  dotColor,
}: {
  paper: PaperStyle;
  lineColor: string;
  marginColor: string;
  dotColor: string;
}) {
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
            stroke={lineColor}
            strokeWidth={1}
            listening={false}
          />,
        );
      }
      out.push(
        <Line
          key="margin"
          points={[72, 0, 72, PAGE_HEIGHT]}
          stroke={marginColor}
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
            stroke={lineColor}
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
            stroke={lineColor}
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
            fill={dotColor}
            listening={false}
          />,
        );
      }
    }
    return out;
  }, [paper, lineColor, marginColor, dotColor]);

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
    canvasTheme,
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
    onExitTextMode,
    onActivePageChange,
  },
  ref,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const shapeRefs = useRef<Map<string, Konva.Node>>(new Map());
  const textareaRefs = useRef<Map<number, HTMLTextAreaElement>>(new Map());
  const activeTextSliceRef = useRef<number>(0);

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
  const lastPenActivityRef = useRef<number>(0);
  const activePenPointerIdRef = useRef<number | null>(null);

  // Hold-to-snap shape recognition refs
  const holdTimerRef = useRef<number | null>(null);
  const lastHoldPosRef = useRef<{ x: number; y: number } | null>(null);
  const draftRef = useRef<DraftState>(null);

  const [size, setSize] = useState<ViewportSize>({ width: 800, height: 600 });
  const [stagePos, setStagePos] = useState({ x: 0, y: 16 });
  const [draft, setDraft] = useState<DraftState>(null);
  const [isTextEditing, setIsTextEditing] = useState(false);
  const [editingValue, setEditingValue] = useState("");
  const [textStyle, setTextStyle] = useState<TextStyle>({
    fontSize: 20,
    fill: color,
    bold: false,
    italic: false,
    underline: false,
    align: "left",
  });
  const isTextEditingRef = useRef(false);
  isTextEditingRef.current = isTextEditing;
  const editingValueRef = useRef(editingValue);
  editingValueRef.current = editingValue;
  const textStyleRef = useRef(textStyle);
  textStyleRef.current = textStyle;
  const colorRef = useRef(color);
  colorRef.current = color;
  const paperRef = useRef(paper);
  paperRef.current = paper;
  const prevToolRef = useRef<CanvasTool>(tool);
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

  const lastActivePageRef = useRef<number>(0);

  useEffect(() => {
    if (!onActivePageChange) {
      return;
    }
    const anchorWorldY =
      (Math.min(size.height * 0.35, 220) - stagePos.y) / effectiveScale;
    const nextActive = Math.min(
      Math.max(0, pages.length - 1),
      Math.max(0, Math.floor(anchorWorldY / (PAGE_HEIGHT + PAGE_GAP))),
    );
    if (nextActive !== lastActivePageRef.current) {
      lastActivePageRef.current = nextActive;
      onActivePageChange(nextActive);
    }
  }, [
    stagePos.y,
    effectiveScale,
    size.height,
    pages.length,
    onActivePageChange,
  ]);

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
      const isTyping = isTextEditing;
      if (e.code === "Space" && !isTyping) {
        setIsSpacePressed(true);
      }
      if (
        (e.key === "Delete" || e.key === "Backspace") &&
        selectedIds.length > 0 &&
        !isTyping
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
        setSelectionBox(null);
        setLassoPoints(null);
        setShowStylePopover(false);
        onSelectIds([]);
        if (isTyping) {
          onExitTextMode();
        }
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      const inInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      const mod = e.metaKey || e.ctrlKey;
      if (mod && !isTyping && !inInput) {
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
    isTextEditing,
    clipboard.length,
    deleteElementsByIds,
    onSelectIds,
    onExitTextMode,
    copySelected,
    pasteClipboard,
    duplicateSelected,
  ]);

  useEffect(() => {
    const tr = transformerRef.current;
    if (!tr) {
      return;
    }
    if (selectedIds.length === 0 || tool !== "select" || isTextEditing) {
      tr.nodes([]);
      tr.getLayer()?.batchDraw();
      return;
    }
    const nodes = selectedIds
      .map((id) => shapeRefs.current.get(id))
      .filter((n): n is Konva.Node => Boolean(n));
    tr.nodes(nodes);
    tr.getLayer()?.batchDraw();
  }, [selectedIds, tool, pages, isTextEditing]);

  const findDocumentText = useCallback(() => {
    const allTexts: TextElement[] = [];
    for (const page of pagesRef.current) {
      for (const el of page.elements) {
        if (el.type === "text") {
          allTexts.push(el);
        }
      }
    }
    const primary = allTexts[0];
    if (!primary) {
      return null;
    }
    return {
      primary,
      combinedText: allTexts.map((t) => t.text).join("\n\n"),
    };
  }, []);

  const loadDocumentText = useCallback(() => {
    const existing = findDocumentText();
    if (existing) {
      setEditingValue(existing.combinedText);
      setTextStyle({
        fontSize: existing.primary.fontSize,
        fill: existing.primary.fill,
        bold: existing.primary.bold,
        italic: existing.primary.italic,
        underline: existing.primary.underline,
        align: existing.primary.align,
      });
    } else {
      setEditingValue("");
      setTextStyle({
        fontSize: 20,
        fill: colorRef.current,
        bold: false,
        italic: false,
        underline: false,
        align: "left",
      });
    }
    setIsTextEditing(true);
  }, [findDocumentText]);

  const saveDocumentText = useCallback(
    (rawText: string, style: TextStyle) => {
      const trimmed = rawText.trimEnd();
      const allTexts = pagesRef.current.flatMap((page, pageIndex) =>
        page.elements
          .filter((el): el is TextElement => el.type === "text")
          .map((el) => ({ pageIndex, el })),
      );
      const docMarginX = paperRef.current === "lined" ? 84 : 48;
      const docWidth = PAGE_WIDTH - docMarginX - 48;

      if (!trimmed) {
        if (allTexts.length === 0) {
          return;
        }
        const next = pagesRef.current.map((page) => ({
          ...page,
          elements: page.elements.filter((el) => el.type !== "text"),
        }));
        onCommitPages(next);
        return;
      }

      const firstEntry = allTexts[0];
      if (allTexts.length === 1 && firstEntry && firstEntry.pageIndex === 0) {
        const existing = firstEntry.el;
        const unchanged =
          existing.text === trimmed &&
          existing.x === docMarginX &&
          existing.y === 64 &&
          existing.width === docWidth &&
          existing.fontSize === style.fontSize &&
          existing.fill === style.fill &&
          existing.bold === style.bold &&
          existing.italic === style.italic &&
          existing.underline === style.underline &&
          existing.align === style.align &&
          !existing.backgroundColor;
        if (unchanged) {
          return;
        }
      }

      const nextText: TextElement = {
        id: firstEntry?.el.id ?? createElementId("doctxt"),
        type: "text",
        x: docMarginX,
        y: 64,
        width: docWidth,
        text: trimmed,
        fontSize: style.fontSize,
        fontFamily: "Inter, sans-serif",
        fill: style.fill,
        bold: style.bold,
        italic: style.italic,
        underline: style.underline,
        align: style.align,
      };

      const next = pagesRef.current.map((page, pageIndex) => {
        const withoutTexts = page.elements.filter((el) => el.type !== "text");
        if (pageIndex === 0) {
          return { ...page, elements: [...withoutTexts, nextText] };
        }
        return { ...page, elements: withoutTexts };
      });
      onCommitPages(next);
    },
    [onCommitPages],
  );

  // Enter/exit note-wide intrinsic document text mode when tool changes
  useEffect(() => {
    const prevTool = prevToolRef.current;
    prevToolRef.current = tool;

    if (tool === "text" && prevTool !== "text") {
      loadDocumentText();
    } else if (tool !== "text" && prevTool === "text") {
      if (isTextEditingRef.current) {
        saveDocumentText(editingValueRef.current, textStyleRef.current);
      }
      setIsTextEditing(false);
    }
  }, [tool, loadDocumentText, saveDocumentText]);

  const textTouchScrollRef = useRef<{
    y: number;
    sy: number;
    moved: boolean;
  } | null>(null);
  const stagePosRef = useRef(stagePos);
  stagePosRef.current = stagePos;

  const measureCaretOffsetY = (ta: HTMLTextAreaElement): number => {
    const style = window.getComputedStyle(ta);
    const mirror = document.createElement("div");
    mirror.style.position = "fixed";
    mirror.style.top = "-9999px";
    mirror.style.left = "-9999px";
    mirror.style.visibility = "hidden";
    mirror.style.pointerEvents = "none";
    mirror.style.whiteSpace = "pre-wrap";
    mirror.style.wordWrap = "break-word";
    mirror.style.overflowWrap = "break-word";
    mirror.style.width = style.width;
    mirror.style.fontFamily = style.fontFamily;
    mirror.style.fontSize = style.fontSize;
    mirror.style.fontWeight = style.fontWeight;
    mirror.style.fontStyle = style.fontStyle;
    mirror.style.lineHeight = style.lineHeight;
    mirror.style.letterSpacing = style.letterSpacing;
    mirror.style.textAlign = style.textAlign;
    mirror.style.padding = "0px";
    mirror.style.border = "0px";

    const before = ta.value.slice(0, ta.selectionStart ?? ta.value.length);
    mirror.textContent = before;
    const marker = document.createElement("span");
    marker.textContent = "\u200b";
    mirror.appendChild(marker);
    document.body.appendChild(mirror);
    try {
      return marker.offsetTop;
    } finally {
      document.body.removeChild(mirror);
    }
  };

  const ensureCaretVisible = useCallback(
    (pageIndex: number, ta: HTMLTextAreaElement | null) => {
      if (!ta) {
        return;
      }
      const caretInTextareaPx = measureCaretOffsetY(ta);
      const caretDocY =
        getPageTop(pageIndex) +
        TEXT_TOP_MARGIN +
        caretInTextareaPx / effectiveScale;
      const linePx =
        textStyleRef.current.fontSize * TEXT_LINE_HEIGHT * effectiveScale;
      const caretTopScreenY =
        stagePosRef.current.y + caretDocY * effectiveScale;
      const caretBottomScreenY = caretTopScreenY + linePx;

      const containerRect = containerRef.current?.getBoundingClientRect();
      const vvHeight = window.visualViewport
        ? window.visualViewport.height + window.visualViewport.offsetTop
        : window.innerHeight;
      const visibleHeight = containerRect
        ? Math.min(size.height, Math.max(120, vvHeight - containerRect.top))
        : size.height;

      const topEdge = 48;
      const bottomEdge = visibleHeight - 8;

      if (caretTopScreenY >= bottomEdge) {
        const dy = bottomEdge - caretBottomScreenY - 12;
        setStagePos((prev) => clampPos(prev.x, prev.y + dy, effectiveScale));
      } else if (caretBottomScreenY <= topEdge) {
        const dy = topEdge - caretTopScreenY + 12;
        setStagePos((prev) => clampPos(prev.x, prev.y + dy, effectiveScale));
      }
    },
    [effectiveScale, size.height, clampPos],
  );

  const focusGlobalOffset = useCallback(
    (fullText: string, globalOffset: number) => {
      const marginX = paperRef.current === "lined" ? 84 : 48;
      const textWidth = PAGE_WIDTH - marginX - 48;
      const nextSlices = paginateText(fullText, {
        width: textWidth,
        fontSize: textStyleRef.current.fontSize,
        fontFamily: "Inter, sans-serif",
        bold: textStyleRef.current.bold,
        italic: textStyleRef.current.italic,
      });

      if (nextSlices.length > pagesRef.current.length) {
        const needed = nextSlices.length - pagesRef.current.length;
        const extra = Array.from({ length: needed }, () =>
          createDefaultPage(createElementId("page")),
        );
        onCommitPages([...pagesRef.current, ...extra]);
      }

      let targetPageIndex = 0;
      for (let i = 0; i < nextSlices.length; i++) {
        const slice = nextSlices[i];
        if (slice && globalOffset >= slice.start) {
          targetPageIndex = i;
        }
      }
      targetPageIndex = Math.min(nextSlices.length - 1, targetPageIndex);
      const targetSlice = nextSlices[targetPageIndex];
      const localOffset = targetSlice
        ? Math.max(
            0,
            Math.min(targetSlice.text.length, globalOffset - targetSlice.start),
          )
        : 0;
      activeTextSliceRef.current = targetPageIndex;

      window.requestAnimationFrame(() => {
        const ta = textareaRefs.current.get(targetPageIndex) ?? null;
        if (!ta) {
          return;
        }
        ta.focus({ preventScroll: true });
        ta.selectionStart = localOffset;
        ta.selectionEnd = localOffset;
        ensureCaretVisible(targetPageIndex, ta);
      });
    },
    [onCommitPages, ensureCaretVisible],
  );

  // Focus textarea reliably when document text mode activates
  useEffect(() => {
    if (!isTextEditing) {
      return;
    }
    const raf = window.requestAnimationFrame(() => {
      const idx = Math.min(
        activeTextSliceRef.current,
        Math.max(0, pagesRef.current.length - 1),
      );
      const ta =
        textareaRefs.current.get(idx) ?? textareaRefs.current.get(0) ?? null;
      ta?.focus({ preventScroll: true });
      ensureCaretVisible(idx, ta);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isTextEditing, ensureCaretVisible]);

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
      onZoomChange(DEFAULT_ZOOM);
      setStagePos(clampPos(0, 16, fitScale));
    },
    scrollToPage(pageIndex: number, expectedPageCount?: number) {
      const pageCount = Math.max(
        pagesRef.current.length,
        expectedPageCount ?? pageIndex + 1,
      );
      const clampedIndex = Math.max(0, Math.min(pageCount - 1, pageIndex));
      const effectiveTotalH =
        pageCount * PAGE_HEIGHT + Math.max(0, pageCount - 1) * PAGE_GAP;
      const topPad = 16;
      const bottomPad = 120;
      const scaledH = effectiveTotalH * effectiveScale;
      const targetY = topPad - getPageTop(clampedIndex) * effectiveScale;
      const minY = Math.min(topPad, size.height - scaledH - bottomPad);
      const nextY = Math.min(topPad, Math.max(minY, targetY));

      lastActivePageRef.current = clampedIndex;
      onActivePageChange?.(clampedIndex);
      setStagePos((prev) => ({ x: prev.x, y: nextY }));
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
        .find(
          (el) =>
            el.id === id && el.type !== "eraser_area" && el.type !== "text",
        );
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

    // Track stylus activity for palm rejection
    if (evt.pointerType === "pen") {
      lastPenActivityRef.current = Date.now();
      activePenPointerIdRef.current = evt.pointerId;
    }

    // Touch handling: always reject palm contacts; finger pans/zooms only (pen-only default)
    if (evt.pointerType === "touch") {
      const isPalm =
        activePenPointerIdRef.current !== null ||
        evt.width > 42 ||
        evt.height > 42 ||
        Date.now() - lastPenActivityRef.current < 450;
      if (isPalm) {
        return;
      }
      if (tool !== "text") {
        isPanningRef.current = true;
        panStartRef.current = {
          x: evt.clientX,
          y: evt.clientY,
          sx: stagePos.x,
          sy: stagePos.y,
        };
        return;
      }
    }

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

    if (tool === "text") {
      evt.preventDefault();
      const world = getWorldPointer();
      const { pageIndex } = getPageAtWorldY(world.y);
      const targetIdx = Math.min(pageIndex, textareaRefs.current.size - 1);
      const ta =
        textareaRefs.current.get(Math.max(0, targetIdx)) ??
        textareaRefs.current.get(0) ??
        null;
      activeTextSliceRef.current = Math.max(0, targetIdx);
      ta?.focus({ preventScroll: true });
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
            onPickColor(unadaptInkColor(hex, canvasTheme.isDark));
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
        streamline: 0,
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
    if (evt.pointerType === "pen") {
      lastPenActivityRef.current = Date.now();
    }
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

  const handlePointerUp = (e: KonvaEventObject<PointerEvent>) => {
    if (e.evt.pointerType === "pen") {
      lastPenActivityRef.current = Date.now();
      if (activePenPointerIdRef.current === e.evt.pointerId) {
        activePenPointerIdRef.current = null;
      }
    }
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

  const renderElement = (
    _pageIndex: number,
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

    const draggable = tool === "select" && !isDraft && el.type !== "text";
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
      const pathData = buildStrokePath(
        el.points,
        el.tool,
        el.size,
        el.tip,
        el.streamline ?? 0,
      );
      if (!pathData) {
        return null;
      }
      return (
        <Path
          key={el.id}
          {...commonProps}
          data={pathData}
          fill={adaptInkColor(el.color, canvasTheme.isDark, {
            isHighlighter: el.tool === "highlighter",
          })}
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
          stroke={adaptInkColor(el.stroke, canvasTheme.isDark)}
          strokeWidth={el.strokeWidth}
          fill={
            el.fill === "transparent"
              ? undefined
              : adaptInkColor(el.fill, canvasTheme.isDark)
          }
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
          stroke={adaptInkColor(el.stroke, canvasTheme.isDark)}
          strokeWidth={el.strokeWidth}
          lineJoin="round"
          fill={
            el.fill === "transparent"
              ? undefined
              : adaptInkColor(el.fill, canvasTheme.isDark)
          }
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
          stroke={adaptInkColor(el.stroke, canvasTheme.isDark)}
          strokeWidth={el.strokeWidth}
          fill={
            el.fill === "transparent"
              ? undefined
              : adaptInkColor(el.fill, canvasTheme.isDark)
          }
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
          stroke={adaptInkColor(el.stroke, canvasTheme.isDark)}
          strokeWidth={el.strokeWidth}
          lineCap="round"
          lineJoin="round"
          hitStrokeWidth={12}
        />
      );
    }

    if (el.type === "arrow") {
      const adaptedStroke = adaptInkColor(el.stroke, canvasTheme.isDark);
      return (
        <Arrow
          key={el.id}
          {...commonProps}
          points={el.points}
          stroke={adaptedStroke}
          fill={adaptedStroke}
          strokeWidth={el.strokeWidth}
          pointerLength={12}
          pointerWidth={10}
          lineCap="round"
          lineJoin="round"
          hitStrokeWidth={12}
        />
      );
    }

    return null;
  };

  const docMarginX = paper === "lined" ? 84 : 48;
  const docTextWidth = PAGE_WIDTH - docMarginX - 48;

  const documentTextEl = useMemo(() => {
    const allTexts: TextElement[] = [];
    for (const page of pages) {
      for (const el of page.elements) {
        if (el.type === "text") {
          allTexts.push(el);
        }
      }
    }
    const primary = allTexts[0];
    if (!primary) {
      return null;
    }
    return {
      ...primary,
      text: allTexts.map((t) => t.text).join("\n\n"),
    };
  }, [pages]);

  const renderedTextSlices = useMemo(() => {
    if (!documentTextEl) {
      return [];
    }
    return paginateText(documentTextEl.text, {
      width: documentTextEl.width,
      fontSize: documentTextEl.fontSize,
      fontFamily: documentTextEl.fontFamily,
      bold: documentTextEl.bold,
      italic: documentTextEl.italic,
    });
  }, [documentTextEl]);

  const editingSlices = useMemo(() => {
    if (!isTextEditing) {
      return [];
    }
    return paginateText(editingValue, {
      width: docTextWidth,
      fontSize: textStyle.fontSize,
      fontFamily: "Inter, sans-serif",
      bold: textStyle.bold,
      italic: textStyle.italic,
    });
  }, [
    isTextEditing,
    editingValue,
    docTextWidth,
    textStyle.fontSize,
    textStyle.bold,
    textStyle.italic,
  ]);

  const effectivePageBg = resolveCanvasPageBackground(
    backgroundColor,
    canvasTheme,
  );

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
      className={`relative h-full w-full overflow-hidden select-none ${cursorClass}`}
      style={{
        touchAction: "none",
        backgroundColor: canvasTheme.backdrop,
        colorScheme: canvasTheme.isDark ? "dark" : "light",
      }}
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
        {/* Paper background layer (distinct sheets with gap, never erased) */}
        <Layer listening={false}>
          {pages.map((page, pageIndex) => (
            <Group key={`paper-${page.id}`} y={getPageTop(pageIndex)}>
              <Rect
                name="paper-bg"
                width={PAGE_WIDTH}
                height={PAGE_HEIGHT}
                fill={effectivePageBg}
                stroke={canvasTheme.pageBorder}
                strokeWidth={canvasTheme.isDark ? 1 : 0}
                cornerRadius={6}
                shadowColor={canvasTheme.pageShadow}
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
                <PagePaperLines
                  paper={paper}
                  lineColor={canvasTheme.paperLine}
                  marginColor={canvasTheme.paperMargin}
                  dotColor={canvasTheme.paperDot}
                />
              </Group>
              <Text
                text={`${pageIndex + 1} / ${pages.length}`}
                x={PAGE_WIDTH - 68}
                y={PAGE_HEIGHT - 28}
                fontSize={12}
                fill={canvasTheme.pageNumber}
                listening={false}
              />
            </Group>
          ))}
        </Layer>

        {/* Note-wide Document Text layer (paginated to skip page gaps, under ink, non-interactive) */}
        <Layer listening={false}>
          {documentTextEl
            ? renderedTextSlices.map((slice, sliceIndex) => (
                <Group
                  key={`${documentTextEl.id}-${pages[sliceIndex]?.id ?? `p-${slice.start}`}`}
                  y={getPageTop(sliceIndex) + TEXT_TOP_MARGIN}
                  clipX={0}
                  clipY={0}
                  clipWidth={PAGE_WIDTH}
                  clipHeight={getPageTextHeight(documentTextEl.fontSize)}
                >
                  <Text
                    x={documentTextEl.x}
                    y={0}
                    visible={!isTextEditing}
                    text={slice.text}
                    width={documentTextEl.width}
                    fontSize={documentTextEl.fontSize}
                    fontFamily={documentTextEl.fontFamily}
                    fontStyle={
                      [
                        documentTextEl.italic ? "italic" : "",
                        documentTextEl.bold ? "bold" : "",
                      ]
                        .filter(Boolean)
                        .join(" ") || "normal"
                    }
                    textDecoration={documentTextEl.underline ? "underline" : ""}
                    align={documentTextEl.align}
                    fill={adaptInkColor(
                      documentTextEl.fill,
                      canvasTheme.isDark,
                    )}
                    padding={0}
                    lineHeight={TEXT_LINE_HEIGHT}
                    listening={false}
                  />
                </Group>
              ))
            : null}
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

        {/* Selection transformer layer */}
        <Layer>
          {lassoPoints && lassoPoints.length >= 2 ? (
            <Line
              points={lassoPoints.flat()}
              stroke={canvasTheme.selection}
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
              fill={canvasTheme.selectionFill}
              stroke={canvasTheme.selection}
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
            borderStroke={canvasTheme.selection}
            anchorStroke={canvasTheme.selection}
            anchorFill={effectivePageBg}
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
      {tool === "select" && selectedIds.length > 0 && !isTextEditing ? (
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
                      style={{
                        backgroundColor: adaptInkColor(sw, canvasTheme.isDark, {
                          isHighlighter: sw === "#facc15",
                        }),
                      }}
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
      !isTextEditing ? (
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

      {/* Intrinsic Document Text Editor (transparent, borderless, directly on the page) */}
      {tool === "text" && isTextEditing ? (
        <>
          <div
            className="absolute top-3 left-1/2 z-30 flex w-fit max-w-[calc(100%-16px)] -translate-x-1/2 flex-wrap items-center gap-0.5 rounded-lg border border-border bg-background/95 p-1 shadow-lg backdrop-blur"
            onPointerDown={(e) => e.stopPropagation()}
          >
            {/* Block presets */}
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() =>
                setTextStyle((s) => ({ ...s, fontSize: 30, bold: true }))
              }
              className={`rounded px-1.5 py-1 text-[11px] font-bold hover:bg-muted ${
                textStyle.fontSize >= 28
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
                setTextStyle((s) => ({ ...s, fontSize: 24, bold: true }))
              }
              className={`rounded px-1.5 py-1 text-[11px] font-semibold hover:bg-muted ${
                textStyle.fontSize >= 22 && textStyle.fontSize < 28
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
                setTextStyle((s) => ({ ...s, fontSize: 18, bold: false }))
              }
              className={`rounded px-1.5 py-1 text-[11px] hover:bg-muted ${
                textStyle.fontSize < 22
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
              onClick={() => setTextStyle((s) => ({ ...s, bold: !s.bold }))}
              className={`rounded p-1.5 hover:bg-muted ${textStyle.bold ? "bg-accent text-accent-foreground" : ""}`}
              title="Negrito"
            >
              <Bold className="size-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setTextStyle((s) => ({ ...s, italic: !s.italic }))}
              className={`rounded p-1.5 hover:bg-muted ${textStyle.italic ? "bg-accent text-accent-foreground" : ""}`}
              title="Itálico"
            >
              <Italic className="size-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() =>
                setTextStyle((s) => ({ ...s, underline: !s.underline }))
              }
              className={`rounded p-1.5 hover:bg-muted ${textStyle.underline ? "bg-accent text-accent-foreground" : ""}`}
              title="Sublinhado"
            >
              <Underline className="size-3.5" />
            </button>
            <span className="mx-0.5 h-4 w-px bg-border" />
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                const idx = activeTextSliceRef.current;
                const slice = editingSlices[idx];
                const ta = textareaRefs.current.get(idx);
                const localStart =
                  ta?.selectionStart ?? slice?.text.length ?? 0;
                const start = (slice?.start ?? 0) + localStart;
                const lineStart = editingValue.lastIndexOf("\n", start - 1) + 1;
                const nextLineEnd = editingValue.indexOf("\n", start);
                const end =
                  nextLineEnd === -1 ? editingValue.length : nextLineEnd;
                const line = editingValue.slice(lineStart, end);
                const nextLine = line.startsWith("• ")
                  ? line.slice(2)
                  : `• ${line.replace(/^(☐|☑)\s/, "")}`;
                const nextFull = `${editingValue.slice(0, lineStart)}${nextLine}${editingValue.slice(end)}`;
                setEditingValue(nextFull);
                focusGlobalOffset(nextFull, lineStart + nextLine.length);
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
                const idx = activeTextSliceRef.current;
                const slice = editingSlices[idx];
                const ta = textareaRefs.current.get(idx);
                const localStart =
                  ta?.selectionStart ?? slice?.text.length ?? 0;
                const start = (slice?.start ?? 0) + localStart;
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
                const nextFull = `${editingValue.slice(0, lineStart)}${nextLine}${editingValue.slice(end)}`;
                setEditingValue(nextFull);
                focusGlobalOffset(nextFull, lineStart + nextLine.length);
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
              onClick={() => setTextStyle((s) => ({ ...s, align: "left" }))}
              className={`rounded p-1.5 hover:bg-muted ${textStyle.align === "left" ? "bg-accent text-accent-foreground" : ""}`}
              title="Esquerda"
            >
              <AlignLeft className="size-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setTextStyle((s) => ({ ...s, align: "center" }))}
              className={`rounded p-1.5 hover:bg-muted ${textStyle.align === "center" ? "bg-accent text-accent-foreground" : ""}`}
              title="Centralizar"
            >
              <AlignCenter className="size-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setTextStyle((s) => ({ ...s, align: "right" }))}
              className={`rounded p-1.5 hover:bg-muted ${textStyle.align === "right" ? "bg-accent text-accent-foreground" : ""}`}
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
                  onClick={() => setTextStyle((s) => ({ ...s, fill: sw }))}
                  aria-label={`Cor do texto ${sw}`}
                  className={`size-4 rounded-full border ${
                    textStyle.fill.toLowerCase() === sw
                      ? "scale-110 border-foreground ring-1 ring-ring"
                      : "border-border"
                  }`}
                  style={{
                    backgroundColor: adaptInkColor(sw, canvasTheme.isDark),
                  }}
                />
              ))}
            </div>
            <span className="mx-0.5 h-4 w-px bg-border" />
            <select
              aria-label="Tamanho da fonte"
              value={textStyle.fontSize}
              onChange={(e) =>
                setTextStyle((s) => ({
                  ...s,
                  fontSize: Number(e.target.value),
                }))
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
              onClick={() => {
                saveDocumentText(editingValue, textStyle);
                onExitTextMode();
              }}
              className="ml-0.5 inline-flex h-7 items-center gap-1 rounded bg-primary px-2 text-xs font-medium text-primary-foreground hover:opacity-90"
              title="Concluir texto"
            >
              <Check className="size-3.5" />
              OK
            </button>
          </div>

          {editingSlices.map((slice, sliceIndex) => (
            <textarea
              key={`doc-ta-${pages[sliceIndex]?.id ?? `p-${slice.start}`}`}
              ref={(node) => {
                if (node) {
                  textareaRefs.current.set(sliceIndex, node);
                } else {
                  textareaRefs.current.delete(sliceIndex);
                }
              }}
              value={slice.text}
              onFocus={() => {
                activeTextSliceRef.current = sliceIndex;
              }}
              onChange={(e) => {
                const ta = e.currentTarget;
                const nextFull = `${editingValue.slice(0, slice.start)}${e.target.value}${editingValue.slice(slice.end)}`;
                const globalCaret =
                  slice.start +
                  (e.target.selectionStart ?? e.target.value.length);
                setEditingValue(nextFull);

                const nextSlices = paginateText(nextFull, {
                  width: docTextWidth,
                  fontSize: textStyle.fontSize,
                  fontFamily: "Inter, sans-serif",
                  bold: textStyle.bold,
                  italic: textStyle.italic,
                });
                if (nextSlices.length > pagesRef.current.length) {
                  const needed = nextSlices.length - pagesRef.current.length;
                  const extra = Array.from({ length: needed }, () =>
                    createDefaultPage(createElementId("page")),
                  );
                  onCommitPages([...pagesRef.current, ...extra]);
                }

                let targetPageIndex = 0;
                for (let i = 0; i < nextSlices.length; i++) {
                  const s = nextSlices[i];
                  if (s && globalCaret >= s.start) {
                    targetPageIndex = i;
                  }
                }
                if (targetPageIndex !== sliceIndex) {
                  focusGlobalOffset(nextFull, globalCaret);
                } else {
                  window.requestAnimationFrame(() =>
                    ensureCaretVisible(sliceIndex, ta),
                  );
                }
              }}
              onKeyUp={(e) => {
                if (
                  e.key === "ArrowUp" ||
                  e.key === "ArrowDown" ||
                  e.key === "Enter" ||
                  e.key === "PageUp" ||
                  e.key === "PageDown"
                ) {
                  const ta = e.currentTarget;
                  window.requestAnimationFrame(() =>
                    ensureCaretVisible(sliceIndex, ta),
                  );
                }
              }}
              onPointerDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => {
                if (e.touches.length === 1 && e.touches[0]) {
                  textTouchScrollRef.current = {
                    y: e.touches[0].clientY,
                    sy: stagePos.y,
                    moved: false,
                  };
                } else {
                  textTouchScrollRef.current = null;
                }
              }}
              onTouchMove={(e) => {
                if (
                  e.touches.length === 1 &&
                  e.touches[0] &&
                  textTouchScrollRef.current
                ) {
                  const dy =
                    e.touches[0].clientY - textTouchScrollRef.current.y;
                  if (Math.abs(dy) > 8) {
                    textTouchScrollRef.current.moved = true;
                    e.preventDefault();
                    const nextY = textTouchScrollRef.current.sy + dy;
                    setStagePos((prev) =>
                      clampPos(prev.x, nextY, effectiveScale),
                    );
                  }
                }
              }}
              onTouchEnd={() => {
                textTouchScrollRef.current = null;
              }}
              onKeyDown={(e) => {
                const ta = e.currentTarget;
                const pos = ta.selectionStart ?? 0;
                const selEnd = ta.selectionEnd ?? 0;

                if (
                  e.key === "Backspace" &&
                  pos === 0 &&
                  selEnd === 0 &&
                  sliceIndex > 0
                ) {
                  e.preventDefault();
                  const delIdx = Math.max(0, slice.start - 1);
                  const nextFull = `${editingValue.slice(0, delIdx)}${editingValue.slice(slice.start)}`;
                  setEditingValue(nextFull);
                  focusGlobalOffset(nextFull, delIdx);
                  return;
                }

                if (
                  e.key === "Delete" &&
                  pos === slice.text.length &&
                  selEnd === slice.text.length &&
                  sliceIndex < editingSlices.length - 1
                ) {
                  e.preventDefault();
                  const nextFull = `${editingValue.slice(0, slice.end)}${editingValue.slice(slice.end + 1)}`;
                  setEditingValue(nextFull);
                  focusGlobalOffset(nextFull, slice.end);
                  return;
                }

                if (e.key === "ArrowUp" && pos === 0 && sliceIndex > 0) {
                  e.preventDefault();
                  focusGlobalOffset(editingValue, Math.max(0, slice.start - 1));
                  return;
                }

                if (
                  e.key === "ArrowDown" &&
                  pos === slice.text.length &&
                  sliceIndex < editingSlices.length - 1
                ) {
                  e.preventDefault();
                  focusGlobalOffset(editingValue, slice.end);
                  return;
                }

                if (e.key === "Enter" && !e.shiftKey) {
                  const globalPos = slice.start + pos;
                  const lineStart =
                    editingValue.lastIndexOf("\n", globalPos - 1) + 1;
                  const line = editingValue.slice(lineStart, globalPos);
                  const match = /^(• |☐ |☑ )/.exec(line);
                  if (match?.[1]) {
                    e.preventDefault();
                    const prefix = match[1];
                    if (line === prefix) {
                      const nextFull = `${editingValue.slice(0, lineStart)}${editingValue.slice(globalPos)}`;
                      setEditingValue(nextFull);
                      focusGlobalOffset(nextFull, lineStart);
                    } else {
                      const cont = prefix === "☑ " ? "☐ " : prefix;
                      const nextFull = `${editingValue.slice(0, globalPos)}\n${cont}${editingValue.slice(globalPos)}`;
                      setEditingValue(nextFull);
                      focusGlobalOffset(nextFull, globalPos + 1 + cont.length);
                    }
                  }
                }
              }}
              onWheel={(e) => {
                e.preventDefault();
                setStagePos((prev) =>
                  clampPos(
                    prev.x - e.deltaX,
                    prev.y - e.deltaY,
                    effectiveScale,
                  ),
                );
              }}
              onBlur={() => {
                saveDocumentText(editingValue, textStyle);
              }}
              placeholder={sliceIndex === 0 ? "Digite seu texto..." : ""}
              style={{
                left: stagePos.x + docMarginX * effectiveScale,
                top:
                  stagePos.y +
                  (getPageTop(sliceIndex) + TEXT_TOP_MARGIN) * effectiveScale,
                width: docTextWidth * effectiveScale,
                height: getPageTextHeight(textStyle.fontSize) * effectiveScale,
                fontSize: textStyle.fontSize * effectiveScale,
                fontFamily: "Inter, sans-serif",
                fontWeight: textStyle.bold ? 700 : 400,
                fontStyle: textStyle.italic ? "italic" : "normal",
                textDecoration: textStyle.underline ? "underline" : "none",
                textAlign: textStyle.align,
                color: adaptInkColor(textStyle.fill, canvasTheme.isDark),
                lineHeight: TEXT_LINE_HEIGHT,
                touchAction: "none",
              }}
              className="absolute z-20 resize-none overflow-hidden border-0 bg-transparent p-0 shadow-none outline-none focus:ring-0"
            />
          ))}
        </>
      ) : null}
    </div>
  );
});

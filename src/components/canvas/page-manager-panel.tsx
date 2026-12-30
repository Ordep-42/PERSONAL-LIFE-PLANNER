"use client";

import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Copy,
  FilePlus2,
  GripVertical,
  LayoutGrid,
  LayoutList,
  MoreVertical,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { memo, useEffect, useId, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { buildStrokePath } from "@/modules/canvas/freehand";
import { getDocumentTextFromPages } from "@/modules/canvas/pages";
import { getPolygonShapePoints } from "@/modules/canvas/shape-recognition";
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
} from "@/modules/canvas/theme";
import {
  type CanvasElement,
  type CanvasPage,
  type EraserAreaElement,
  PAGE_HEIGHT,
  PAGE_WIDTH,
  type PaperStyle,
  type TextElement,
} from "@/modules/canvas/types";

type PageManagerPanelProps = {
  open: boolean;
  pages: CanvasPage[];
  paper: PaperStyle;
  backgroundColor: string;
  canvasTheme: CanvasTheme;
  activePageIndex: number;
  onClose: () => void;
  onSelectPage: (index: number) => void;
  onInsertPageAt: (insertIndex: number) => void;
  onDuplicatePage: (index: number) => void;
  onDeletePage: (index: number) => void;
  onMovePage: (fromIndex: number, toIndex: number) => void;
};

type ViewMode = "list" | "grid";

type DocTextMeta = Pick<
  TextElement,
  | "width"
  | "fontSize"
  | "fontFamily"
  | "fill"
  | "bold"
  | "italic"
  | "underline"
  | "align"
>;

const PAPER_LINE_SPACING = 36;
const THUMB_GRID_SPACING = 64;

function buildTransform(el: CanvasElement): string | undefined {
  const tx = el.x;
  const ty = el.y;
  const rot = el.rotation ?? 0;
  const sx = el.scaleX ?? 1;
  const sy = el.scaleY ?? 1;
  if (tx === 0 && ty === 0 && rot === 0 && sx === 1 && sy === 1) {
    return undefined;
  }
  const parts: string[] = [];
  if (tx !== 0 || ty !== 0) {
    parts.push(`translate(${tx} ${ty})`);
  }
  if (rot !== 0) {
    parts.push(`rotate(${rot})`);
  }
  if (sx !== 1 || sy !== 1) {
    parts.push(`scale(${sx} ${sy})`);
  }
  return parts.join(" ");
}

function getArrowHeadPoints(points: number[]): string | null {
  if (points.length < 4) {
    return null;
  }
  const x2 = points[points.length - 2];
  const y2 = points[points.length - 1];
  const x1 = points[points.length - 4];
  const y1 = points[points.length - 3];
  if (
    x1 === undefined ||
    y1 === undefined ||
    x2 === undefined ||
    y2 === undefined
  ) {
    return null;
  }
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const headLen = 18;
  const spread = Math.PI / 6;
  const p1x = x2 - headLen * Math.cos(angle - spread);
  const p1y = y2 - headLen * Math.sin(angle - spread);
  const p2x = x2 - headLen * Math.cos(angle + spread);
  const p2y = y2 - headLen * Math.sin(angle + spread);
  return `${x2},${y2} ${p1x},${p1y} ${p2x},${p2y}`;
}

function toSvgPoints(points: number[]): string {
  const pairs: string[] = [];
  for (let i = 0; i < points.length - 1; i += 2) {
    const x = points[i];
    const y = points[i + 1];
    if (x !== undefined && y !== undefined) {
      pairs.push(`${x},${y}`);
    }
  }
  return pairs.join(" ");
}

function renderThumbnailElement(el: CanvasElement, isDark: boolean) {
  switch (el.type) {
    case "freehand": {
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
        <path
          key={el.id}
          d={pathData}
          fill={adaptInkColor(el.color, isDark, {
            isHighlighter: el.tool === "highlighter",
          })}
          fillOpacity={el.opacity}
          transform={buildTransform(el)}
        />
      );
    }
    case "rect":
      return (
        <rect
          key={el.id}
          width={el.width}
          height={el.height}
          rx={6}
          stroke={adaptInkColor(el.stroke, isDark)}
          strokeWidth={el.strokeWidth}
          fill={
            el.fill === "transparent" ? "none" : adaptInkColor(el.fill, isDark)
          }
          opacity={el.opacity}
          transform={buildTransform(el)}
        />
      );
    case "ellipse": {
      const cx = el.x + el.width / 2;
      const cy = el.y + el.height / 2;
      const rot = el.rotation ?? 0;
      const sx = el.scaleX ?? 1;
      const sy = el.scaleY ?? 1;
      return (
        <g
          key={el.id}
          transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${sx} ${sy})`}
        >
          <ellipse
            cx={0}
            cy={0}
            rx={Math.max(1, el.width / 2)}
            ry={Math.max(1, el.height / 2)}
            stroke={adaptInkColor(el.stroke, isDark)}
            strokeWidth={el.strokeWidth}
            fill={
              el.fill === "transparent"
                ? "none"
                : adaptInkColor(el.fill, isDark)
            }
            opacity={el.opacity}
          />
        </g>
      );
    }
    case "triangle":
    case "diamond":
    case "pentagon":
    case "hexagon":
    case "star":
      return (
        <polygon
          key={el.id}
          points={toSvgPoints(
            getPolygonShapePoints(el.type, el.width, el.height),
          )}
          stroke={adaptInkColor(el.stroke, isDark)}
          strokeWidth={el.strokeWidth}
          strokeLinejoin="round"
          fill={
            el.fill === "transparent" ? "none" : adaptInkColor(el.fill, isDark)
          }
          opacity={el.opacity}
          transform={buildTransform(el)}
        />
      );
    case "line":
      return (
        <polyline
          key={el.id}
          points={toSvgPoints(el.points)}
          stroke={adaptInkColor(el.stroke, isDark)}
          strokeWidth={el.strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          transform={buildTransform(el)}
        />
      );
    case "arrow": {
      const head = getArrowHeadPoints(el.points);
      const adaptedStroke = adaptInkColor(el.stroke, isDark);
      return (
        <g key={el.id} transform={buildTransform(el)}>
          <polyline
            points={toSvgPoints(el.points)}
            stroke={adaptedStroke}
            strokeWidth={el.strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {head ? <polygon points={head} fill={adaptedStroke} /> : null}
        </g>
      );
    }
    case "eraser_area":
    case "text":
      return null;
    default: {
      const _exhaustive: never = el;
      return _exhaustive;
    }
  }
}

type PageThumbnailProps = {
  page: CanvasPage;
  paper: PaperStyle;
  backgroundColor: string;
  canvasTheme: CanvasTheme;
  textSlice: string;
  docTextMeta: DocTextMeta | null;
};

const PageThumbnail = memo(function PageThumbnail({
  page,
  paper,
  backgroundColor,
  canvasTheme,
  textSlice,
  docTextMeta,
}: PageThumbnailProps) {
  const effectivePageBg = resolveCanvasPageBackground(
    backgroundColor,
    canvasTheme,
  );
  const rawId = useId();
  const uid = rawId.replace(/:/g, "");
  const dotPatternId = `dots-${uid}`;
  const allMaskId = `mask-all-${uid}`;
  const hlMaskId = `mask-hl-${uid}`;

  const { highlighters, inksAndShapes, allErasers, hlErasers } = useMemo(() => {
    const hl: CanvasElement[] = [];
    const ink: CanvasElement[] = [];
    const erAll: EraserAreaElement[] = [];
    const erHl: EraserAreaElement[] = [];

    for (const el of page.elements) {
      if (el.type === "eraser_area") {
        erHl.push(el);
        if (el.target !== "highlighter") {
          erAll.push(el);
        }
      } else if (el.type === "freehand" && el.tool === "highlighter") {
        hl.push(el);
      } else if (el.type !== "text") {
        ink.push(el);
      }
    }
    return {
      highlighters: hl,
      inksAndShapes: ink,
      allErasers: erAll,
      hlErasers: erHl,
    };
  }, [page.elements]);

  const paperLines = useMemo(() => {
    if (paper === "lined") {
      const ys: number[] = [];
      for (
        let y = PAPER_LINE_SPACING * 2;
        y < PAGE_HEIGHT;
        y += PAPER_LINE_SPACING
      ) {
        ys.push(y);
      }
      return { ys, xs: [] as number[] };
    }
    if (paper === "grid") {
      const ys: number[] = [];
      const xs: number[] = [];
      for (
        let x = THUMB_GRID_SPACING;
        x < PAGE_WIDTH;
        x += THUMB_GRID_SPACING
      ) {
        xs.push(x);
      }
      for (
        let y = THUMB_GRID_SPACING;
        y < PAGE_HEIGHT;
        y += THUMB_GRID_SPACING
      ) {
        ys.push(y);
      }
      return { ys, xs };
    }
    return { ys: [] as number[], xs: [] as number[] };
  }, [paper]);

  const docMarginX = paper === "lined" ? 84 : 48;
  const docTextWidth = PAGE_WIDTH - docMarginX - 48;

  return (
    <svg
      viewBox={`0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}`}
      className="block h-full w-full"
      aria-hidden="true"
    >
      <defs>
        {paper === "dotted" ? (
          <pattern
            id={dotPatternId}
            width={THUMB_GRID_SPACING}
            height={THUMB_GRID_SPACING}
            patternUnits="userSpaceOnUse"
          >
            <circle
              cx={THUMB_GRID_SPACING / 2}
              cy={THUMB_GRID_SPACING / 2}
              r={3}
              fill={canvasTheme.paperDot}
            />
          </pattern>
        ) : null}

        {hlErasers.length > 0 ? (
          <mask id={hlMaskId}>
            <rect width={PAGE_WIDTH} height={PAGE_HEIGHT} fill="white" />
            {hlErasers.map((er) => {
              const pathData = buildStrokePath(
                er.points,
                "pen",
                er.size,
                "ballpoint",
                0,
              );
              return pathData ? (
                <path key={er.id} d={pathData} fill="black" />
              ) : null;
            })}
          </mask>
        ) : null}

        {allErasers.length > 0 ? (
          <mask id={allMaskId}>
            <rect width={PAGE_WIDTH} height={PAGE_HEIGHT} fill="white" />
            {allErasers.map((er) => {
              const pathData = buildStrokePath(
                er.points,
                "pen",
                er.size,
                "ballpoint",
                0,
              );
              return pathData ? (
                <path key={er.id} d={pathData} fill="black" />
              ) : null;
            })}
          </mask>
        ) : null}
      </defs>

      <rect width={PAGE_WIDTH} height={PAGE_HEIGHT} fill={effectivePageBg} />

      {paper === "lined" ? (
        <g>
          {paperLines.ys.map((y) => (
            <line
              key={`h-${y}`}
              x1={0}
              y1={y}
              x2={PAGE_WIDTH}
              y2={y}
              stroke={canvasTheme.paperLine}
              strokeWidth={2}
            />
          ))}
          <line
            x1={72}
            y1={0}
            x2={72}
            y2={PAGE_HEIGHT}
            stroke={canvasTheme.paperMargin}
            strokeWidth={2.5}
          />
        </g>
      ) : null}

      {paper === "grid" ? (
        <g>
          {paperLines.xs.map((x) => (
            <line
              key={`v-${x}`}
              x1={x}
              y1={0}
              x2={x}
              y2={PAGE_HEIGHT}
              stroke={canvasTheme.paperLine}
              strokeWidth={2}
            />
          ))}
          {paperLines.ys.map((y) => (
            <line
              key={`h-${y}`}
              x1={0}
              y1={y}
              x2={PAGE_WIDTH}
              y2={y}
              stroke={canvasTheme.paperLine}
              strokeWidth={2}
            />
          ))}
        </g>
      ) : null}

      {paper === "dotted" ? (
        <rect
          width={PAGE_WIDTH}
          height={PAGE_HEIGHT}
          fill={`url(#${dotPatternId})`}
        />
      ) : null}

      {textSlice && docTextMeta ? (
        <foreignObject
          x={docMarginX}
          y={TEXT_TOP_MARGIN}
          width={docTextWidth}
          height={getPageTextHeight(docTextMeta.fontSize)}
          style={{ pointerEvents: "none" }}
        >
          <div
            style={{
              fontFamily: docTextMeta.fontFamily,
              fontSize: docTextMeta.fontSize,
              color: adaptInkColor(docTextMeta.fill, canvasTheme.isDark),
              fontWeight: docTextMeta.bold ? 700 : 400,
              fontStyle: docTextMeta.italic ? "italic" : "normal",
              textDecoration: docTextMeta.underline ? "underline" : "none",
              textAlign: docTextMeta.align,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              lineHeight: TEXT_LINE_HEIGHT,
            }}
          >
            {textSlice}
          </div>
        </foreignObject>
      ) : null}

      {highlighters.length > 0 ? (
        <g mask={hlErasers.length > 0 ? `url(#${hlMaskId})` : undefined}>
          {highlighters.map((el) =>
            renderThumbnailElement(el, canvasTheme.isDark),
          )}
        </g>
      ) : null}

      {inksAndShapes.length > 0 ? (
        <g mask={allErasers.length > 0 ? `url(#${allMaskId})` : undefined}>
          {inksAndShapes.map((el) =>
            renderThumbnailElement(el, canvasTheme.isDark),
          )}
        </g>
      ) : null}
    </svg>
  );
});

function formatPageSummary(itemCount: number, hasText: boolean): string {
  const itemLabel = itemCount === 1 ? "1 item" : `${itemCount} itens`;
  if (hasText && itemCount > 0) {
    return `Texto · ${itemLabel}`;
  }
  if (hasText) {
    return "Texto";
  }
  if (itemCount > 0) {
    return itemLabel;
  }
  return "Em branco";
}

export function PageManagerPanel({
  open,
  pages,
  paper,
  backgroundColor,
  canvasTheme,
  activePageIndex,
  onClose,
  onSelectPage,
  onInsertPageAt,
  onDuplicatePage,
  onDeletePage,
  onMovePage,
}: PageManagerPanelProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [openRowMenuId, setOpenRowMenuId] = useState<string | null>(null);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const dragPointerIdRef = useRef<number | null>(null);
  const draggingIndexRef = useRef<number | null>(null);
  const dropIndexRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      setOpenRowMenuId(null);
      setDraggingIndex(null);
      setDropIndex(null);
      draggingIndexRef.current = null;
      dropIndexRef.current = null;
      dragPointerIdRef.current = null;
    }
  }, [open]);

  useEffect(() => {
    if (!openRowMenuId) {
      return;
    }
    const onPointerDown = (e: PointerEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpenRowMenuId(null);
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target && !target.closest("[data-page-menu]")) {
        setOpenRowMenuId(null);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [openRowMenuId]);

  const { textSlices, docTextMeta } = useMemo(() => {
    const docText = getDocumentTextFromPages(pages);
    if (!docText || !docText.text) {
      return { textSlices: [] as string[], docTextMeta: null };
    }
    const slices = paginateText(docText.text, {
      width: docText.width,
      fontSize: docText.fontSize,
      fontFamily: docText.fontFamily,
      bold: docText.bold,
      italic: docText.italic,
    });
    return {
      textSlices: slices.map((s) => s.text),
      docTextMeta: {
        width: docText.width,
        fontSize: docText.fontSize,
        fontFamily: docText.fontFamily,
        fill: docText.fill,
        bold: docText.bold,
        italic: docText.italic,
        underline: docText.underline,
        align: docText.align,
      },
    };
  }, [pages]);

  if (!open) {
    return null;
  }

  const handleGripPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (pages.length <= 1) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    setOpenRowMenuId(null);
    dragPointerIdRef.current = e.pointerId;
    draggingIndexRef.current = index;
    dropIndexRef.current = index;
    setDraggingIndex(index);
    setDropIndex(index);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleGripPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (
      dragPointerIdRef.current !== e.pointerId ||
      draggingIndexRef.current === null
    ) {
      return;
    }
    const y = e.clientY;
    let nextDrop = pages.length - 1;
    for (let i = 0; i < pages.length; i += 1) {
      const el = rowRefs.current.get(i);
      if (!el) {
        continue;
      }
      const rect = el.getBoundingClientRect();
      const midY = rect.top + rect.height / 2;
      if (y < midY) {
        nextDrop = i;
        break;
      }
    }
    if (nextDrop !== dropIndexRef.current) {
      dropIndexRef.current = nextDrop;
      setDropIndex(nextDrop);
    }
  };

  const finishDrag = (
    e: React.PointerEvent<HTMLButtonElement>,
    commit: boolean,
  ) => {
    if (dragPointerIdRef.current !== e.pointerId) {
      return;
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const from = draggingIndexRef.current;
    const to = dropIndexRef.current;
    dragPointerIdRef.current = null;
    draggingIndexRef.current = null;
    dropIndexRef.current = null;
    setDraggingIndex(null);
    setDropIndex(null);
    if (commit && from !== null && to !== null && from !== to) {
      onMovePage(from, to);
    }
  };

  const renderRowMenu = (page: CanvasPage, index: number) => {
    if (openRowMenuId !== page.id) {
      return null;
    }
    return (
      <div
        data-page-menu
        className="absolute top-full right-0 z-40 mt-1 w-44 rounded-lg border border-border bg-popover p-1 shadow-xl"
      >
        <button
          type="button"
          onClick={() => {
            setOpenRowMenuId(null);
            onInsertPageAt(index);
          }}
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-muted"
        >
          <Plus className="size-3.5 text-muted-foreground" />
          Inserir antes
        </button>
        <button
          type="button"
          onClick={() => {
            setOpenRowMenuId(null);
            onInsertPageAt(index + 1);
          }}
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-muted"
        >
          <Plus className="size-3.5 text-muted-foreground" />
          Inserir depois
        </button>
        <button
          type="button"
          onClick={() => {
            setOpenRowMenuId(null);
            onDuplicatePage(index);
          }}
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-muted"
        >
          <Copy className="size-3.5 text-muted-foreground" />
          Duplicar
        </button>
        <div className="my-1 h-px bg-border" />
        <button
          type="button"
          disabled={index === 0}
          onClick={() => {
            setOpenRowMenuId(null);
            onMovePage(index, index - 1);
          }}
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-muted disabled:opacity-40 disabled:hover:bg-transparent"
        >
          <ArrowUp className="size-3.5 text-muted-foreground" />
          Mover para cima
        </button>
        <button
          type="button"
          disabled={index === pages.length - 1}
          onClick={() => {
            setOpenRowMenuId(null);
            onMovePage(index, index + 1);
          }}
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-muted disabled:opacity-40 disabled:hover:bg-transparent"
        >
          <ArrowDown className="size-3.5 text-muted-foreground" />
          Mover para baixo
        </button>
        <div className="my-1 h-px bg-border" />
        <button
          type="button"
          disabled={pages.length <= 1}
          onClick={() => {
            setOpenRowMenuId(null);
            onDeletePage(index);
          }}
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs text-destructive hover:bg-destructive/10 disabled:opacity-40 disabled:hover:bg-transparent"
        >
          <Trash2 className="size-3.5" />
          Excluir
        </button>
      </div>
    );
  };

  return (
    <>
      {/* Mobile backdrop */}
      <button
        type="button"
        aria-label="Fechar gerenciador de páginas"
        onClick={onClose}
        className="absolute inset-0 z-20 bg-black/25 sm:hidden"
      />

      <aside
        ref={panelRef}
        aria-label="Gerenciador de páginas"
        className="absolute inset-y-0 right-0 z-30 flex w-72 max-w-[85vw] flex-col border-l border-border bg-card/95 shadow-2xl backdrop-blur-sm sm:w-80"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2.5">
          <div className="flex items-center gap-1.5">
            <h2 className="text-sm font-semibold text-foreground">Páginas</h2>
            <span className="rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              {pages.length}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <div className="flex items-center rounded-md border border-border bg-muted/40 p-0.5">
              <button
                type="button"
                aria-label="Visualização em lista"
                title="Visualização em lista"
                onClick={() => {
                  setViewMode("list");
                  setOpenRowMenuId(null);
                }}
                className={`rounded p-1 transition-colors ${
                  viewMode === "list"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <LayoutList className="size-3.5" />
              </button>
              <button
                type="button"
                aria-label="Visualização em grade"
                title="Visualização em grade"
                onClick={() => {
                  setViewMode("grid");
                  setOpenRowMenuId(null);
                }}
                className={`rounded p-1 transition-colors ${
                  viewMode === "grid"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <LayoutGrid className="size-3.5" />
              </button>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7"
              aria-label="Fechar painel de páginas"
              onClick={onClose}
            >
              <X className="size-4" />
            </Button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-2.5 py-2.5">
          {viewMode === "list" ? (
            <div className="flex flex-col">
              {pages.map((page, index) => {
                const isActive = index === activePageIndex;
                const isDragging = draggingIndex === index;
                const isDropTarget =
                  draggingIndex !== null &&
                  dropIndex === index &&
                  draggingIndex !== index;
                const textSlice = textSlices[index] ?? "";
                const hasText = textSlice.trim().length > 0;
                const itemCount = page.elements.filter(
                  (el) => el.type !== "text" && el.type !== "eraser_area",
                ).length;

                return (
                  <div key={page.id}>
                    <div
                      ref={(node) => {
                        if (node) {
                          rowRefs.current.set(index, node);
                        } else {
                          rowRefs.current.delete(index);
                        }
                      }}
                      className={`group relative flex items-center gap-2 rounded-xl border p-2 transition-all ${
                        isDragging
                          ? "border-primary bg-accent/60 opacity-70 shadow-md"
                          : isDropTarget
                            ? "border-dashed border-primary bg-accent/40 ring-2 ring-primary/30"
                            : isActive
                              ? "border-primary bg-accent/35 shadow-xs"
                              : "border-border bg-background hover:border-border/80 hover:bg-muted/40"
                      }`}
                    >
                      {/* Drag handle */}
                      <button
                        type="button"
                        aria-label={`Arrastar página ${index + 1}`}
                        title={
                          pages.length > 1
                            ? "Arraste para reordenar"
                            : "Adicione mais páginas para reordenar"
                        }
                        disabled={pages.length <= 1}
                        onPointerDown={(e) => handleGripPointerDown(e, index)}
                        onPointerMove={handleGripPointerMove}
                        onPointerUp={(e) => finishDrag(e, true)}
                        onPointerCancel={(e) => finishDrag(e, false)}
                        className="flex h-12 w-5 shrink-0 cursor-grab touch-none items-center justify-center rounded text-muted-foreground/70 hover:bg-muted hover:text-foreground active:cursor-grabbing disabled:cursor-default disabled:opacity-30"
                      >
                        <GripVertical className="size-4" />
                      </button>

                      {/* Thumbnail */}
                      <button
                        type="button"
                        onClick={() => onSelectPage(index)}
                        className={`relative aspect-[5/8] w-14 shrink-0 overflow-hidden rounded-md border shadow-xs transition-transform hover:scale-[1.03] ${
                          isActive
                            ? "border-primary ring-1 ring-primary/40"
                            : "border-border"
                        }`}
                        title={`Ir para página ${index + 1}`}
                      >
                        <PageThumbnail
                          page={page}
                          paper={paper}
                          backgroundColor={backgroundColor}
                          canvasTheme={canvasTheme}
                          textSlice={textSlice}
                          docTextMeta={docTextMeta}
                        />
                        <span
                          className={`absolute right-0.5 bottom-0.5 rounded px-1 py-0.5 text-[9px] leading-none font-semibold shadow-xs ${
                            isActive
                              ? "bg-primary text-primary-foreground"
                              : "bg-foreground/75 text-background"
                          }`}
                        >
                          {index + 1}
                        </span>
                      </button>

                      {/* Info & Actions */}
                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectPage(index)}
                          className="min-w-0 text-left"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-xs font-semibold text-foreground">
                              Página {index + 1}
                            </span>
                            {isActive ? (
                              <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[9px] font-semibold text-primary">
                                Atual
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                            {formatPageSummary(itemCount, hasText)}
                          </p>
                        </button>

                        <div className="relative flex items-center gap-0.5">
                          <button
                            type="button"
                            aria-label={`Mover página ${index + 1} para cima`}
                            title="Mover para cima"
                            disabled={index === 0}
                            onClick={() => onMovePage(index, index - 1)}
                            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:hover:bg-transparent"
                          >
                            <ArrowUp className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Mover página ${index + 1} para baixo`}
                            title="Mover para baixo"
                            disabled={index === pages.length - 1}
                            onClick={() => onMovePage(index, index + 1)}
                            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:hover:bg-transparent"
                          >
                            <ArrowDown className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Duplicar página ${index + 1}`}
                            title="Duplicar página"
                            onClick={() => onDuplicatePage(index)}
                            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            <Copy className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Excluir página ${index + 1}`}
                            title="Excluir página"
                            disabled={pages.length <= 1}
                            onClick={() => onDeletePage(index)}
                            className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-30 disabled:hover:bg-transparent"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            data-page-menu
                            aria-label={`Mais opções da página ${index + 1}`}
                            title="Mais opções"
                            onClick={() =>
                              setOpenRowMenuId((prev) =>
                                prev === page.id ? null : page.id,
                              )
                            }
                            className="ml-auto rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            <MoreVertical className="size-3.5" />
                          </button>

                          {renderRowMenu(page, index)}
                        </div>
                      </div>
                    </div>

                    {/* Insert-between divider */}
                    {index < pages.length - 1 ? (
                      <div
                        key={`after-${page.id}`}
                        className="group/divider relative flex h-5 items-center justify-center"
                      >
                        <span className="h-px w-full bg-border/60 transition-colors group-hover/divider:bg-primary/50" />
                        <button
                          type="button"
                          onClick={() => onInsertPageAt(index + 1)}
                          title={`Inserir página entre ${index + 1} e ${index + 2}`}
                          className="absolute inline-flex items-center gap-0.5 rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-medium text-muted-foreground shadow-xs transition-all hover:border-primary hover:bg-accent hover:text-accent-foreground sm:opacity-75 sm:hover:opacity-100"
                        >
                          <Plus className="size-2.5" />
                          Inserir página
                        </button>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {pages.map((page, index) => {
                const isActive = index === activePageIndex;
                const textSlice = textSlices[index] ?? "";

                return (
                  <div
                    key={page.id}
                    className={`relative flex flex-col overflow-hidden rounded-xl border bg-background transition-all ${
                      isActive
                        ? "border-primary shadow-xs ring-2 ring-primary/30"
                        : "border-border hover:border-primary/40"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectPage(index)}
                      className="relative aspect-[5/8] w-full overflow-hidden border-b border-border/60"
                      title={`Ir para página ${index + 1}`}
                    >
                      <PageThumbnail
                        page={page}
                        paper={paper}
                        backgroundColor={backgroundColor}
                        canvasTheme={canvasTheme}
                        textSlice={textSlice}
                        docTextMeta={docTextMeta}
                      />
                      <span
                        className={`absolute top-1.5 left-1.5 rounded px-1.5 py-0.5 text-[10px] leading-none font-semibold shadow-xs ${
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "bg-foreground/75 text-background"
                        }`}
                      >
                        {index + 1}
                      </span>
                    </button>

                    <div className="relative flex items-center justify-between gap-0.5 px-1 py-1">
                      <div className="flex items-center">
                        <button
                          type="button"
                          aria-label={`Mover página ${index + 1} para antes`}
                          title="Mover para antes"
                          disabled={index === 0}
                          onClick={() => onMovePage(index, index - 1)}
                          className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
                        >
                          <ChevronLeft className="size-3" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Mover página ${index + 1} para depois`}
                          title="Mover para depois"
                          disabled={index === pages.length - 1}
                          onClick={() => onMovePage(index, index + 1)}
                          className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
                        >
                          <ChevronRight className="size-3" />
                        </button>
                      </div>

                      <div className="flex items-center">
                        <button
                          type="button"
                          aria-label={`Duplicar página ${index + 1}`}
                          title="Duplicar"
                          onClick={() => onDuplicatePage(index)}
                          className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          <Copy className="size-3" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Excluir página ${index + 1}`}
                          title="Excluir"
                          disabled={pages.length <= 1}
                          onClick={() => onDeletePage(index)}
                          className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-30"
                        >
                          <Trash2 className="size-3" />
                        </button>
                        <button
                          type="button"
                          data-page-menu
                          aria-label={`Mais opções da página ${index + 1}`}
                          title="Mais opções"
                          onClick={() =>
                            setOpenRowMenuId((prev) =>
                              prev === page.id ? null : page.id,
                            )
                          }
                          className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          <MoreVertical className="size-3" />
                        </button>
                      </div>

                      {renderRowMenu(page, index)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-border bg-card px-3 py-2.5">
          <Button
            type="button"
            className="w-full"
            size="sm"
            onClick={() => onInsertPageAt(pages.length)}
          >
            <FilePlus2 className="size-4" />
            Nova página
          </Button>
        </div>
      </aside>
    </>
  );
}

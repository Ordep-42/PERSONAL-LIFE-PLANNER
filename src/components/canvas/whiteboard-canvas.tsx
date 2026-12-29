"use client";

import type Konva from "konva";
import type { KonvaEventObject } from "konva/lib/Node";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Underline,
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
  Layer,
  Line,
  Path,
  Rect,
  Stage,
  Text,
  Transformer,
} from "react-konva";

import { buildStrokePath, createElementId } from "@/modules/canvas/freehand";
import type {
  CanvasDocument,
  CanvasElement,
  CanvasTool,
  FreehandElement,
  LinearElement,
  PaperStyle,
  ShapeElement,
  TextElement,
} from "@/modules/canvas/types";

export type WhiteboardCanvasHandle = {
  exportPng: (fileName: string) => void;
  resetView: () => void;
};

type WhiteboardCanvasProps = {
  doc: CanvasDocument;
  tool: CanvasTool;
  color: string;
  fillColor: string;
  strokeWidth: number;
  penOnly: boolean;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  selectedId: string | null;
  onSelectId: (id: string | null) => void;
  onCommitElements: (elements: CanvasElement[]) => void;
  onAutoSwitchSelect: () => void;
};

type ViewportSize = {
  width: number;
  height: number;
};

type DraftState =
  | { kind: "freehand"; element: FreehandElement }
  | { kind: "shape"; element: ShapeElement; startX: number; startY: number }
  | { kind: "linear"; element: LinearElement; startX: number; startY: number }
  | null;

const PAPER_LINE_COLOR = "#e2ddd3";
const PAPER_GRID_SPACING = 32;
const PAPER_LINE_SPACING = 36;

function PaperBackground({
  paper,
  backgroundColor,
  width,
  height,
  stagePos,
  zoom,
}: {
  paper: PaperStyle;
  backgroundColor: string;
  width: number;
  height: number;
  stagePos: { x: number; y: number };
  zoom: number;
}) {
  const startX = -stagePos.x / zoom;
  const startY = -stagePos.y / zoom;
  const endX = startX + width / zoom;
  const endY = startY + height / zoom;

  const nodes = useMemo(() => {
    const out: React.ReactNode[] = [];
    if (paper === "blank") {
      return out;
    }

    if (paper === "lined") {
      const firstY =
        Math.floor(startY / PAPER_LINE_SPACING) * PAPER_LINE_SPACING;
      for (let y = firstY; y <= endY; y += PAPER_LINE_SPACING) {
        out.push(
          <Line
            key={`l-${y}`}
            points={[startX, y, endX, y]}
            stroke={PAPER_LINE_COLOR}
            strokeWidth={1 / zoom}
            listening={false}
          />,
        );
      }
      // Subtle notebook margin line
      out.push(
        <Line
          key="margin"
          points={[72, startY, 72, endY]}
          stroke="#e8c8c8"
          strokeWidth={1.2 / zoom}
          listening={false}
        />,
      );
      return out;
    }

    if (paper === "grid") {
      const firstX =
        Math.floor(startX / PAPER_GRID_SPACING) * PAPER_GRID_SPACING;
      const firstY =
        Math.floor(startY / PAPER_GRID_SPACING) * PAPER_GRID_SPACING;
      for (let x = firstX; x <= endX; x += PAPER_GRID_SPACING) {
        out.push(
          <Line
            key={`vx-${x}`}
            points={[x, startY, x, endY]}
            stroke={PAPER_LINE_COLOR}
            strokeWidth={1 / zoom}
            listening={false}
          />,
        );
      }
      for (let y = firstY; y <= endY; y += PAPER_GRID_SPACING) {
        out.push(
          <Line
            key={`hy-${y}`}
            points={[startX, y, endX, y]}
            stroke={PAPER_LINE_COLOR}
            strokeWidth={1 / zoom}
            listening={false}
          />,
        );
      }
      return out;
    }

    // Dotted paper (cap count to avoid excessive nodes on extreme zoom-out)
    const step = zoom < 0.45 ? PAPER_GRID_SPACING * 2 : PAPER_GRID_SPACING;
    const firstX = Math.floor(startX / step) * step;
    const firstY = Math.floor(startY / step) * step;
    let count = 0;
    for (let x = firstX; x <= endX && count < 4000; x += step) {
      for (let y = firstY; y <= endY && count < 4000; y += step) {
        out.push(
          <Circle
            key={`d-${x}-${y}`}
            x={x}
            y={y}
            radius={1.4 / zoom}
            fill="#cbc5b8"
            listening={false}
          />,
        );
        count++;
      }
    }
    return out;
  }, [paper, startX, startY, endX, endY, zoom]);

  return (
    <Layer listening={false}>
      <Rect
        x={startX}
        y={startY}
        width={endX - startX}
        height={endY - startY}
        fill={backgroundColor}
        listening={false}
      />
      {nodes}
    </Layer>
  );
}

export const WhiteboardCanvas = forwardRef<
  WhiteboardCanvasHandle,
  WhiteboardCanvasProps
>(function WhiteboardCanvas(
  {
    doc,
    tool,
    color,
    fillColor,
    strokeWidth,
    penOnly,
    zoom,
    onZoomChange,
    selectedId,
    onSelectId,
    onCommitElements,
    onAutoSwitchSelect,
  },
  ref,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const shapeRefs = useRef<Map<string, Konva.Node>>(new Map());
  const isDrawingRef = useRef(false);
  const isPanningRef = useRef(false);
  const panStartRef = useRef<{
    x: number;
    y: number;
    sx: number;
    sy: number;
  } | null>(null);
  const erasedInDragRef = useRef<Set<string>>(new Set());

  const [size, setSize] = useState<ViewportSize>({ width: 800, height: 600 });
  const [stagePos, setStagePos] = useState({ x: 0, y: 0 });
  const [draft, setDraft] = useState<DraftState>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState("");
  const [isSpacePressed, setIsSpacePressed] = useState(false);

  const elementsRef = useRef(doc.elements);
  elementsRef.current = doc.elements;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) {
      return;
    }
    const update = () => {
      setSize({
        width: Math.max(320, el.clientWidth),
        height: Math.max(320, el.clientHeight),
      });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && !editingTextId) {
        setIsSpacePressed(true);
      }
      if (
        (e.key === "Delete" || e.key === "Backspace") &&
        selectedId &&
        !editingTextId
      ) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
          return;
        }
        e.preventDefault();
        onCommitElements(
          elementsRef.current.filter((item) => item.id !== selectedId),
        );
        onSelectId(null);
      }
      if (e.key === "Escape") {
        setEditingTextId(null);
        onSelectId(null);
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
  }, [selectedId, editingTextId, onCommitElements, onSelectId]);

  useEffect(() => {
    const tr = transformerRef.current;
    if (!tr) {
      return;
    }
    if (!selectedId || tool !== "select" || editingTextId) {
      tr.nodes([]);
      tr.getLayer()?.batchDraw();
      return;
    }
    const node = shapeRefs.current.get(selectedId);
    if (node) {
      tr.nodes([node]);
      tr.getLayer()?.batchDraw();
    } else {
      tr.nodes([]);
    }
  }, [selectedId, tool, doc.elements, editingTextId]);

  useImperativeHandle(ref, () => ({
    exportPng(fileName: string) {
      const stage = stageRef.current;
      if (!stage) {
        return;
      }
      const prevSelected = selectedId;
      transformerRef.current?.nodes([]);
      const uri = stage.toDataURL({ pixelRatio: 2 });
      const link = document.createElement("a");
      link.download = `${fileName.replace(/[^a-z0-9-_]+/gi, "-").toLowerCase() || "nota"}.png`;
      link.href = uri;
      link.click();
      if (prevSelected) {
        const node = shapeRefs.current.get(prevSelected);
        if (node) {
          transformerRef.current?.nodes([node]);
        }
      }
    },
    resetView() {
      setStagePos({ x: 0, y: 0 });
      onZoomChange(1);
    },
  }));

  const getWorldPointer = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) {
      return { x: 0, y: 0 };
    }
    const pointer = stage.getPointerPosition();
    if (!pointer) {
      return { x: 0, y: 0 };
    }
    return {
      x: (pointer.x - stagePos.x) / zoom,
      y: (pointer.y - stagePos.y) / zoom,
    };
  }, [stagePos, zoom]);

  const registerRef = useCallback((id: string) => {
    return (node: Konva.Node | null) => {
      if (node) {
        shapeRefs.current.set(id, node);
      } else {
        shapeRefs.current.delete(id);
      }
    };
  }, []);

  const eraseAtTarget = useCallback(
    (e: KonvaEventObject<PointerEvent | MouseEvent | TouchEvent>) => {
      const id = e.target.id();
      if (!id || erasedInDragRef.current.has(id)) {
        return;
      }
      const exists = elementsRef.current.some((el) => el.id === id);
      if (!exists) {
        return;
      }
      erasedInDragRef.current.add(id);
      onCommitElements(elementsRef.current.filter((el) => el.id !== id));
      if (selectedId === id) {
        onSelectId(null);
      }
    },
    [onCommitElements, selectedId, onSelectId],
  );

  const handlePointerDown = (e: KonvaEventObject<PointerEvent>) => {
    const evt = e.evt;

    // Middle click or Space+click -> pan canvas
    if (evt.button === 1 || isSpacePressed) {
      isPanningRef.current = true;
      panStartRef.current = {
        x: evt.clientX,
        y: evt.clientY,
        sx: stagePos.x,
        sy: stagePos.y,
      };
      return;
    }

    // Palm rejection / S-Pen only mode: touch pans instead of drawing
    if (penOnly && evt.pointerType === "touch" && tool !== "select") {
      isPanningRef.current = true;
      panStartRef.current = {
        x: evt.clientX,
        y: evt.clientY,
        sx: stagePos.x,
        sy: stagePos.y,
      };
      return;
    }

    if (editingTextId) {
      return;
    }

    const clickedOnEmpty = e.target === e.target.getStage();
    const pos = getWorldPointer();

    if (tool === "select") {
      if (clickedOnEmpty) {
        onSelectId(null);
      }
      return;
    }

    if (tool === "eraser") {
      isDrawingRef.current = true;
      erasedInDragRef.current.clear();
      eraseAtTarget(e);
      return;
    }

    if (tool === "text") {
      const id = createElementId("txt");
      const nextText: TextElement = {
        id,
        type: "text",
        x: pos.x,
        y: pos.y,
        width: 240,
        text: "Digite aqui...",
        fontSize: 18,
        fontFamily: "Inter, sans-serif",
        fill: color,
        bold: false,
        italic: false,
        underline: false,
        align: "left",
      };
      onCommitElements([...elementsRef.current, nextText]);
      onSelectId(id);
      setEditingTextId(id);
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
        x: 0,
        y: 0,
        points: [[pos.x, pos.y, pressure]],
        color,
        size: strokeWidth,
        opacity: tool === "highlighter" ? 0.35 : 1,
      };
      setDraft({ kind: "freehand", element });
      onSelectId(null);
      return;
    }

    if (tool === "rect" || tool === "ellipse") {
      isDrawingRef.current = true;
      const element: ShapeElement = {
        id: createElementId(tool),
        type: tool,
        x: pos.x,
        y: pos.y,
        width: 0,
        height: 0,
        stroke: color,
        fill: fillColor,
        strokeWidth,
      };
      setDraft({ kind: "shape", element, startX: pos.x, startY: pos.y });
      onSelectId(null);
      return;
    }

    if (tool === "line" || tool === "arrow") {
      isDrawingRef.current = true;
      const element: LinearElement = {
        id: createElementId(tool),
        type: tool,
        x: 0,
        y: 0,
        points: [pos.x, pos.y, pos.x, pos.y],
        stroke: color,
        strokeWidth,
      };
      setDraft({ kind: "linear", element, startX: pos.x, startY: pos.y });
      onSelectId(null);
    }
  };

  const handlePointerMove = (e: KonvaEventObject<PointerEvent>) => {
    const evt = e.evt;

    if (isPanningRef.current && panStartRef.current) {
      const dx = evt.clientX - panStartRef.current.x;
      const dy = evt.clientY - panStartRef.current.y;
      setStagePos({
        x: panStartRef.current.sx + dx,
        y: panStartRef.current.sy + dy,
      });
      return;
    }

    if (!isDrawingRef.current) {
      return;
    }

    if (tool === "eraser") {
      eraseAtTarget(e);
      return;
    }

    if (!draft) {
      return;
    }

    const pos = getWorldPointer();

    if (draft.kind === "freehand") {
      const pressure =
        evt.pointerType === "pen" && evt.pressure > 0 ? evt.pressure : 0.5;
      setDraft({
        kind: "freehand",
        element: {
          ...draft.element,
          points: [...draft.element.points, [pos.x, pos.y, pressure]],
        },
      });
      return;
    }

    if (draft.kind === "shape") {
      const x = Math.min(draft.startX, pos.x);
      const y = Math.min(draft.startY, pos.y);
      const width = Math.abs(pos.x - draft.startX);
      const height = Math.abs(pos.y - draft.startY);
      setDraft({
        ...draft,
        element: {
          ...draft.element,
          x,
          y,
          width,
          height,
        },
      });
      return;
    }

    if (draft.kind === "linear") {
      setDraft({
        ...draft,
        element: {
          ...draft.element,
          points: [draft.startX, draft.startY, pos.x, pos.y],
        },
      });
    }
  };

  const handlePointerUp = () => {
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

    if (!draft) {
      return;
    }

    if (draft.kind === "freehand") {
      onCommitElements([...elementsRef.current, draft.element]);
    } else if (draft.kind === "shape") {
      if (draft.element.width > 4 || draft.element.height > 4) {
        onCommitElements([...elementsRef.current, draft.element]);
        onSelectId(draft.element.id);
      }
    } else if (draft.kind === "linear") {
      const [x1 = 0, y1 = 0, x2 = 0, y2 = 0] = draft.element.points;
      if (Math.hypot(x2 - x1, y2 - y1) > 4) {
        onCommitElements([...elementsRef.current, draft.element]);
        onSelectId(draft.element.id);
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
      const oldScale = zoom;
      const pointer = stage.getPointerPosition();
      if (!pointer) {
        return;
      }
      const scaleBy = 1.08;
      const direction = e.evt.deltaY > 0 ? -1 : 1;
      const nextScale = Math.min(
        3,
        Math.max(0.35, direction > 0 ? oldScale * scaleBy : oldScale / scaleBy),
      );
      const mousePointTo = {
        x: (pointer.x - stagePos.x) / oldScale,
        y: (pointer.y - stagePos.y) / oldScale,
      };
      onZoomChange(nextScale);
      setStagePos({
        x: pointer.x - mousePointTo.x * nextScale,
        y: pointer.y - mousePointTo.y * nextScale,
      });
      return;
    }

    // Regular wheel pans like a notebook page
    setStagePos((prev) => ({
      x: prev.x - e.evt.deltaX,
      y: prev.y - e.evt.deltaY,
    }));
  };

  const updateElement = (id: string, patch: Partial<CanvasElement>) => {
    onCommitElements(
      elementsRef.current.map((el) =>
        el.id === id ? ({ ...el, ...patch } as CanvasElement) : el,
      ),
    );
  };

  const handleDragEnd = (id: string, e: KonvaEventObject<DragEvent>) => {
    updateElement(id, { x: e.target.x(), y: e.target.y() });
  };

  const handleTransformEnd = (
    el: CanvasElement,
    e: KonvaEventObject<Event>,
  ) => {
    const node = e.target;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();

    if (el.type === "rect" || el.type === "ellipse") {
      node.scaleX(1);
      node.scaleY(1);
      updateElement(el.id, {
        x: node.x(),
        y: node.y(),
        rotation: node.rotation(),
        width: Math.max(8, el.width * scaleX),
        height: Math.max(8, el.height * scaleY),
      });
      return;
    }

    if (el.type === "text") {
      node.scaleX(1);
      node.scaleY(1);
      updateElement(el.id, {
        x: node.x(),
        y: node.y(),
        rotation: node.rotation(),
        width: Math.max(40, el.width * scaleX),
      });
      return;
    }

    updateElement(el.id, {
      x: node.x(),
      y: node.y(),
      rotation: node.rotation(),
      scaleX,
      scaleY,
    });
  };

  const openTextEditor = (el: TextElement) => {
    onSelectId(el.id);
    setEditingTextId(el.id);
    setEditingValue(el.text === "Digite aqui..." ? "" : el.text);
  };

  const commitTextEdit = () => {
    if (!editingTextId) {
      return;
    }
    const trimmed = editingValue.trimEnd();
    if (!trimmed) {
      onCommitElements(
        elementsRef.current.filter((el) => el.id !== editingTextId),
      );
      onSelectId(null);
    } else {
      updateElement(editingTextId, { text: trimmed });
    }
    setEditingTextId(null);
  };

  const renderElement = (el: CanvasElement, isDraft = false) => {
    const draggable = tool === "select" && !isDraft && editingTextId !== el.id;
    const commonProps = {
      id: el.id,
      x: el.x,
      y: el.y,
      rotation: el.rotation ?? 0,
      scaleX: el.scaleX ?? 1,
      scaleY: el.scaleY ?? 1,
      draggable,
      ref: isDraft ? undefined : registerRef(el.id),
      onClick: () => {
        if (tool === "select") {
          onSelectId(el.id);
        }
      },
      onTap: () => {
        if (tool === "select") {
          onSelectId(el.id);
        }
      },
      onDragEnd: isDraft
        ? undefined
        : (e: KonvaEventObject<DragEvent>) => handleDragEnd(el.id, e),
      onTransformEnd: isDraft
        ? undefined
        : (e: KonvaEventObject<Event>) => handleTransformEnd(el, e),
    };

    if (el.type === "freehand") {
      const pathData = buildStrokePath(el.points, el.tool, el.size);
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
          hitStrokeWidth={12}
          globalCompositeOperation={
            el.tool === "highlighter" ? "multiply" : "source-over"
          }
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
              : (e: KonvaEventObject<DragEvent>) =>
                  updateElement(el.id, {
                    x: e.target.x() - el.width / 2,
                    y: e.target.y() - el.height / 2,
                  })
          }
          onTransformEnd={
            isDraft
              ? undefined
              : (e: KonvaEventObject<Event>) => {
                  const node = e.target;
                  const sx = node.scaleX();
                  const sy = node.scaleY();
                  node.scaleX(1);
                  node.scaleY(1);
                  const w = Math.max(8, el.width * sx);
                  const h = Math.max(8, el.height * sy);
                  updateElement(el.id, {
                    x: node.x() - w / 2,
                    y: node.y() - h / 2,
                    width: w,
                    height: h,
                    rotation: node.rotation(),
                  });
                }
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

    return (
      <Text
        key={el.id}
        {...commonProps}
        visible={editingTextId !== el.id}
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
        onDblClick={() => openTextEditor(el)}
        onDblTap={() => openTextEditor(el)}
      />
    );
  };

  const editingText = useMemo(
    () =>
      editingTextId
        ? (doc.elements.find(
            (el): el is TextElement =>
              el.id === editingTextId && el.type === "text",
          ) ?? null)
        : null,
    [editingTextId, doc.elements],
  );

  const cursorClass = isSpacePressed
    ? "cursor-grab active:cursor-grabbing"
    : tool === "select"
      ? "cursor-default"
      : tool === "text"
        ? "cursor-text"
        : tool === "eraser"
          ? "cursor-cell"
          : "cursor-crosshair";

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden select-none ${cursorClass}`}
      style={{ touchAction: "none" }}
    >
      <Stage
        ref={stageRef}
        width={size.width}
        height={size.height}
        x={stagePos.x}
        y={stagePos.y}
        scaleX={zoom}
        scaleY={zoom}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
      >
        <PaperBackground
          paper={doc.paper}
          backgroundColor={doc.backgroundColor}
          width={size.width}
          height={size.height}
          stagePos={stagePos}
          zoom={zoom}
        />

        <Layer>
          {doc.elements.map((el) => renderElement(el))}
          {draft ? renderElement(draft.element, true) : null}
        </Layer>

        <Layer>
          <Transformer
            ref={transformerRef}
            rotateEnabled
            keepRatio={false}
            borderStroke="#31563c"
            anchorStroke="#31563c"
            anchorFill="#ffffff"
            anchorSize={8}
            anchorCornerRadius={2}
            boundBoxFunc={(oldBox, newBox) => {
              if (newBox.width < 12 || newBox.height < 12) {
                return oldBox;
              }
              return newBox;
            }}
          />
        </Layer>
      </Stage>

      {editingText ? (
        <div
          className="absolute z-20 flex flex-col gap-1"
          style={{
            left: stagePos.x + editingText.x * zoom,
            top: stagePos.y + editingText.y * zoom,
          }}
        >
          <div className="flex w-fit items-center gap-0.5 rounded-lg border border-border bg-background/95 p-1 shadow-md backdrop-blur">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() =>
                updateElement(editingText.id, { bold: !editingText.bold })
              }
              className={`rounded p-1.5 text-xs hover:bg-muted ${editingText.bold ? "bg-accent text-accent-foreground" : ""}`}
              title="Negrito"
            >
              <Bold className="size-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() =>
                updateElement(editingText.id, { italic: !editingText.italic })
              }
              className={`rounded p-1.5 text-xs hover:bg-muted ${editingText.italic ? "bg-accent text-accent-foreground" : ""}`}
              title="Itálico"
            >
              <Italic className="size-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() =>
                updateElement(editingText.id, {
                  underline: !editingText.underline,
                })
              }
              className={`rounded p-1.5 text-xs hover:bg-muted ${editingText.underline ? "bg-accent text-accent-foreground" : ""}`}
              title="Sublinhado"
            >
              <Underline className="size-3.5" />
            </button>
            <span className="mx-1 h-4 w-px bg-border" />
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => updateElement(editingText.id, { align: "left" })}
              className={`rounded p-1.5 hover:bg-muted ${editingText.align === "left" ? "bg-accent text-accent-foreground" : ""}`}
              title="Alinhar à esquerda"
            >
              <AlignLeft className="size-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => updateElement(editingText.id, { align: "center" })}
              className={`rounded p-1.5 hover:bg-muted ${editingText.align === "center" ? "bg-accent text-accent-foreground" : ""}`}
              title="Centralizar"
            >
              <AlignCenter className="size-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => updateElement(editingText.id, { align: "right" })}
              className={`rounded p-1.5 hover:bg-muted ${editingText.align === "right" ? "bg-accent text-accent-foreground" : ""}`}
              title="Alinhar à direita"
            >
              <AlignRight className="size-3.5" />
            </button>
            <span className="mx-1 h-4 w-px bg-border" />
            <select
              aria-label="Tamanho da fonte"
              value={editingText.fontSize}
              onMouseDown={(e) => e.stopPropagation()}
              onChange={(e) =>
                updateElement(editingText.id, {
                  fontSize: Number(e.target.value),
                })
              }
              className="h-7 rounded border border-border bg-background px-1.5 text-xs"
            >
              {[12, 14, 16, 18, 22, 28, 36, 48].map((sz) => (
                <option key={sz} value={sz}>
                  {sz}px
                </option>
              ))}
            </select>
            <input
              type="color"
              aria-label="Cor do texto"
              value={editingText.fill}
              onChange={(e) =>
                updateElement(editingText.id, { fill: e.target.value })
              }
              className="h-6 w-6 cursor-pointer rounded border border-border bg-transparent p-0"
            />
          </div>
          <textarea
            autoFocus
            value={editingValue}
            onChange={(e) => setEditingValue(e.target.value)}
            onBlur={commitTextEdit}
            placeholder="Digite seu texto..."
            style={{
              width: Math.max(180, editingText.width * zoom),
              minHeight: 72 * zoom,
              fontSize: editingText.fontSize * zoom,
              fontFamily: editingText.fontFamily,
              fontWeight: editingText.bold ? 700 : 400,
              fontStyle: editingText.italic ? "italic" : "normal",
              textDecoration: editingText.underline ? "underline" : "none",
              textAlign: editingText.align,
              color: editingText.fill,
              lineHeight: 1.35,
            }}
            className="resize rounded border border-primary/60 bg-background/85 p-1 outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
      ) : null}
    </div>
  );
});

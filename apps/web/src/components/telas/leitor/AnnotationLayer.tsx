"use client";

import type { Annotation, StrokePoint } from "@planner/shared/schemas/annotation";
import { useRef, useState, type PointerEvent } from "react";
import {
  COLOR_VALUE,
  HIGHLIGHTER_OPACITY,
  annotationKey,
  findAnnotationAt,
  strokeToSvgPath,
  toStrokePoint,
  toolUsesPointer,
} from "@/lib/annotations";
import { NO_ANNOTATIONS, useAnnotationsStore, type PageRef } from "@/lib/store/annotations";

type AnnotationLayerProps = {
  /** De qual página são as anotações. */
  pageRef: PageRef;
  /** Tamanho atual da página na tela, em pixels. */
  width: number;
  height: number;
  /** Ferramenta Texto: avisa onde a pessoa clicou, para abrir a caixa de escrever. */
  onRequestNote: (position: { x: number; y: number }) => void;
};

/** Desenha uma anotação já salva. */
function AnnotationShape({
  annotation,
  width,
  height,
}: {
  annotation: Annotation;
  width: number;
  height: number;
}) {
  const fill = COLOR_VALUE[annotation.color];

  if (annotation.kind === "texto") {
    const fontPx = annotation.fontSize * width;
    const x = annotation.x * width;
    const y = annotation.y * height;
    return (
      <text
        x={x}
        y={y + fontPx * 0.85}
        fontSize={fontPx}
        fill={fill}
        style={{ fontFamily: "var(--font-caveat), cursive", fontWeight: 500 }}
      >
        {annotation.text.split("\n").map((line, index) => (
          <tspan key={index} x={x} dy={index === 0 ? 0 : fontPx * 1.1}>
            {line}
          </tspan>
        ))}
      </text>
    );
  }

  const d = strokeToSvgPath(annotation.points, annotation.kind, width, height);
  if (annotation.kind === "marca") {
    // "multiply" deixa o texto de baixo aparecer, como um marca-texto de verdade.
    return (
      <path d={d} fill={fill} opacity={HIGHLIGHTER_OPACITY} style={{ mixBlendMode: "multiply" }} />
    );
  }
  return <path d={d} fill={fill} />;
}

/**
 * Camada de anotações: um SVG transparente por cima da página (PDF ou caderno).
 *
 * - Caneta e Marca-texto: desenham enquanto o ponteiro está apertado (mouse, caneta ou dedo).
 * - Borracha: apaga a anotação tocada.
 * - Texto: avisa o ponto clicado, e a tela abre a caixa de escrever.
 * - Selecionar: a camada não reage (os cliques passam para a página de baixo).
 *
 * Usamos "Pointer Events", que funcionam igual para mouse, caneta e toque.
 */
export function AnnotationLayer({ pageRef, width, height, onRequestNote }: AnnotationLayerProps) {
  const key = annotationKey(pageRef.documentId, pageRef.surface, pageRef.page);
  const annotations = useAnnotationsStore((s) => s.byPage[key]) ?? NO_ANNOTATIONS;
  const tool = useAnnotationsStore((s) => s.tool);
  const color = useAnnotationsStore((s) => s.color);
  const addStroke = useAnnotationsStore((s) => s.addStroke);
  const remove = useAnnotationsStore((s) => s.remove);

  // Traço que está sendo desenhado agora (ainda não foi salvo).
  const [draft, setDraft] = useState<StrokePoint[] | null>(null);
  const draftRef = useRef<StrokePoint[] | null>(null);
  const erasing = useRef(false);

  function eraseAt(point: StrokePoint) {
    // Lê a lista direto do store para enxergar o que acabou de ser apagado neste mesmo gesto.
    const current = useAnnotationsStore.getState().byPage[key] ?? NO_ANNOTATIONS;
    const id = findAnnotationAt(current, { x: point[0], y: point[1] }, width, height, 8);
    if (id) remove(pageRef, id);
  }

  function onPointerDown(event: PointerEvent<SVGSVGElement>) {
    if (!toolUsesPointer(tool)) return;
    // Só o botão principal do mouse desenha.
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    const point = toStrokePoint(event.clientX, event.clientY, rect, event.pressure);

    if (tool === "texto") {
      // Se já havia uma nota sendo escrita, tirar o foco dela faz com que seja salva antes.
      const focused = window.document.activeElement;
      if (focused instanceof HTMLElement) focused.blur();
      onRequestNote({ x: point[0], y: point[1] });
      return;
    }
    // "Captura" o ponteiro: o traço continua mesmo se ele sair de cima da página.
    event.currentTarget.setPointerCapture(event.pointerId);
    if (tool === "borracha") {
      erasing.current = true;
      eraseAt(point);
      return;
    }
    draftRef.current = [point];
    setDraft([point]);
  }

  function onPointerMove(event: PointerEvent<SVGSVGElement>) {
    if (!draftRef.current && !erasing.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const point = toStrokePoint(event.clientX, event.clientY, rect, event.pressure);
    if (erasing.current) {
      eraseAt(point);
      return;
    }
    if (draftRef.current) {
      const next = [...draftRef.current, point];
      draftRef.current = next;
      setDraft(next);
    }
  }

  function finish() {
    erasing.current = false;
    const points = draftRef.current;
    draftRef.current = null;
    setDraft(null);
    if (points && (tool === "caneta" || tool === "marca")) {
      addStroke({ ...pageRef, kind: tool, color, points });
    }
  }

  const active = toolUsesPointer(tool);
  const cursor =
    tool === "texto" ? "text" : tool === "borracha" ? "cell" : active ? "crosshair" : "default";

  return (
    <svg
      role="img"
      aria-label={
        annotations.length === 1
          ? "Camada de anotações: 1 anotação nesta página."
          : `Camada de anotações: ${annotations.length} anotações nesta página.`
      }
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finish}
      onPointerCancel={finish}
      className="absolute inset-0 block select-none"
      style={{
        // touch-action: none impede a página de rolar enquanto o dedo desenha.
        touchAction: active ? "none" : "auto",
        pointerEvents: active ? "auto" : "none",
        cursor,
      }}
    >
      {annotations.map((annotation) => (
        <AnnotationShape
          key={annotation.id}
          annotation={annotation}
          width={width}
          height={height}
        />
      ))}
      {draft && (tool === "caneta" || tool === "marca") ? (
        <path
          d={strokeToSvgPath(draft, tool, width, height)}
          fill={COLOR_VALUE[color]}
          opacity={tool === "marca" ? HIGHLIGHTER_OPACITY : 1}
          style={tool === "marca" ? { mixBlendMode: "multiply" } : undefined}
        />
      ) : null}
    </svg>
  );
}

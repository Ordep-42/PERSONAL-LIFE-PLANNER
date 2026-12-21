"use client";

import { NavIcon } from "@/components/layout/NavIcon";
import {
  ANNOTATION_COLORS,
  ANNOTATION_TOOLS,
  COLOR_VALUE,
  TOOL_LABEL,
  toolHint,
  type AnnotationTool,
} from "@/lib/annotations";
import { cn } from "@/lib/cn";
import { useAnnotationsStore } from "@/lib/store/annotations";

/** Desenhos dos ícones: os mesmos caminhos SVG do protótipo (Leitor.dc.html). */
const TOOL_ICON: Record<AnnotationTool, string> = {
  ponteiro: "M4 3l7 17 2-7 7-2z",
  caneta: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",
  marca: "M9 11l-6 6v3h9l3-3M22 12l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4",
  texto: "M4 7V4h16v3M9 20h6M12 4v16",
  borracha: "M20 20H7L3 16a2 2 0 0 1 0-2.8L13 3.2a2 2 0 0 1 2.8 0l5 5a2 2 0 0 1 0 2.8L11 20",
};

/**
 * Barra de ferramentas do leitor: 5 ferramentas, 3 cores e a dica da ferramenta atual.
 * Cada botão diz se está ligado com `aria-pressed`.
 */
export function ReaderToolbar() {
  const tool = useAnnotationsStore((s) => s.tool);
  const color = useAnnotationsStore((s) => s.color);
  const setTool = useAnnotationsStore((s) => s.setTool);
  const setColor = useAnnotationsStore((s) => s.setColor);

  return (
    <div
      role="toolbar"
      aria-label="Ferramentas de anotação"
      className="bg-surface flex max-w-full flex-wrap items-center gap-1.5 self-start rounded-[28px] p-2 shadow-[0_1px_2px_rgba(0,0,0,.05),0_8px_24px_rgba(0,0,0,.05)]"
    >
      {ANNOTATION_TOOLS.map((id) => {
        const active = id === tool;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => setTool(id)}
            className={cn(
              "flex min-h-11 items-center gap-2 rounded-full px-3.5 text-[13px] whitespace-nowrap",
              active ? "bg-accent text-on-accent" : "text-ink bg-transparent",
            )}
          >
            <NavIcon d={TOOL_ICON[id]} size={16} />
            {TOOL_LABEL[id]}
          </button>
        );
      })}

      <span aria-hidden="true" className="bg-seg mx-1 h-6 w-px" />

      {ANNOTATION_COLORS.map((id) => {
        const active = id === color;
        return (
          // O botão tem 44px de área de toque; a bolinha visível tem 32px.
          <button
            key={id}
            type="button"
            aria-pressed={active}
            aria-label={`Cor ${id}`}
            onClick={() => setColor(id)}
            className="flex size-11 items-center justify-center rounded-full bg-transparent"
          >
            <span
              className={cn(
                "bg-surface box-border block size-8 rounded-full p-[3px]",
                active ? "border-ink border-2" : "border-border border",
              )}
            >
              <span
                className="box-border block size-full rounded-full border border-black/10"
                style={{ background: COLOR_VALUE[id] }}
              />
            </span>
          </button>
        );
      })}

      <span className="text-muted px-2.5 font-mono text-[11px]">{toolHint(tool, color)}</span>
    </div>
  );
}

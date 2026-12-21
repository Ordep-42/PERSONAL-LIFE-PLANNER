import { cn } from "@/lib/cn";
import type { HistoryKind } from "@/lib/history";

/**
 * Bolinha do tipo de atividade. Cada tipo difere também na claridade e no contorno
 * (não só no tom), para quem não distingue cores.
 */
const styles: Record<HistoryKind, string> = {
  tarefa: "bg-accent",
  estudo: "bg-hi border border-ink",
  foco: "bg-transparent border-2 border-ink",
  habito: "bg-type-2",
  arquivo: "bg-surface border-[1.5px] border-type-2",
  // Evento: quadrado (os outros são redondos), para diferir também na forma.
  evento: "bg-surface border-2 border-ink",
};

export function ActivityDot({ kind }: { kind: HistoryKind }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "box-border size-2.5 shrink-0",
        kind === "evento" ? "rounded-[3px]" : "rounded-full",
        styles[kind],
      )}
    />
  );
}

import type { ActivityKind } from "@planner/shared/schemas/activity";
import { cn } from "@/lib/cn";

/**
 * Bolinha do tipo de atividade. Cada tipo difere também na claridade e no contorno
 * (não só no tom), para quem não distingue cores.
 */
const styles: Record<ActivityKind, string> = {
  tarefa: "bg-accent",
  estudo: "bg-hi border border-ink",
  foco: "bg-transparent border-2 border-ink",
  habito: "bg-type-2",
  arquivo: "bg-surface border-[1.5px] border-type-2",
};

export function ActivityDot({ kind }: { kind: ActivityKind }) {
  return (
    <span
      aria-hidden="true"
      className={cn("box-border size-2.5 shrink-0 rounded-full", styles[kind])}
    />
  );
}

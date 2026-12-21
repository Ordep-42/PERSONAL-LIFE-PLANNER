import type { Cycle } from "@planner/shared/schemas/project";
import { ProgressBar } from "@/components/ui";

type CycleBarProps = {
  cycle: Cycle;
  done: number;
  total: number;
  percent: number;
};

/** Barra do ciclo atual (no lugar do ciclo do Plane): período, progresso e sincronização. */
export function CycleBar({ cycle, done, total, percent }: CycleBarProps) {
  return (
    <section
      aria-label="Ciclo atual"
      className="border-card-border bg-surface shadow-card flex flex-wrap items-center gap-3 rounded-[14px] border px-[18px] py-3.5 text-[15px]"
    >
      <strong>Ciclo atual: {cycle.label}</strong>
      {/* aria-live: quando um cartão muda de coluna, o leitor de tela lê o novo total. */}
      <span className="text-muted" aria-live="polite">
        · {done} de {total} tarefas concluídas
      </span>
      <div className="flex-[1_1_200px]">
        <ProgressBar value={percent} height={8} label="Progresso do ciclo atual" />
      </div>
      <span className="text-muted">{cycle.syncText}</span>
    </section>
  );
}

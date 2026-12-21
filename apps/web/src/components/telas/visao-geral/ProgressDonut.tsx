type ProgressDonutProps = {
  /** De 0 a 100. */
  percent: number;
  done: number;
  open: number;
};

const RADIUS = 47;
const LENGTH = 2 * Math.PI * RADIUS;

/**
 * Gráfico de rosca com a parte concluída das tarefas.
 * O desenho tem `role="img"` e um texto que diz o dado; a legenda repete os números em texto.
 */
export function ProgressDonut({ percent, done, open }: ProgressDonutProps) {
  const filled = (Math.min(100, Math.max(0, percent)) / 100) * LENGTH;
  return (
    <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
      <div className="relative size-[150px] shrink-0">
        <svg
          viewBox="0 0 120 120"
          role="img"
          aria-label={`${percent}% das tarefas concluídas: ${done} concluídas e ${open} em aberto.`}
          className="size-full -rotate-90"
        >
          <circle cx="60" cy="60" r={RADIUS} fill="none" stroke="var(--track)" strokeWidth="12" />
          <circle
            cx="60"
            cy="60"
            r={RADIUS}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="12"
            strokeDasharray={`${filled} ${LENGTH}`}
          />
        </svg>
        <div
          aria-hidden="true"
          className="absolute inset-0 flex flex-col items-center justify-center"
        >
          <span className="big-number text-[34px]">{percent}%</span>
          <span className="text-muted mt-1 font-mono text-[11px]">concluído</span>
        </div>
      </div>
      <dl className="m-0 flex min-w-[150px] flex-1 flex-col gap-2 text-[14px]">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="bg-accent size-3 rounded-full" />
          <dt className="text-ink-2 flex-1">Concluídas</dt>
          <dd className="m-0 font-mono font-semibold">{done}</dd>
        </div>
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="bg-track border-border size-3 rounded-full border" />
          <dt className="text-ink-2 flex-1">Em aberto</dt>
          <dd className="m-0 font-mono font-semibold">{open}</dd>
        </div>
      </dl>
    </div>
  );
}

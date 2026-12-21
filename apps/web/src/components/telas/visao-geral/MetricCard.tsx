import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui";

type MetricCardProps = {
  label: string;
  value: number;
  /** Frase curta embaixo do número. */
  hint: string;
  icon: LucideIcon;
};

/** Um indicador da Visão geral: rótulo, número grande e fino, e uma frase de apoio. */
export function MetricCard({ label, value, hint, icon: Icon }: MetricCardProps) {
  return (
    <Card as="li" size="sm" padding="sm" className="flex min-w-0 flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <span className="label-mono">{label}</span>
        {/* data-decor: o ícone é só enfeite e some no modo Baixo estímulo. */}
        <span
          data-decor
          aria-hidden="true"
          className="bg-chip text-ink-2 grid size-8 shrink-0 place-items-center rounded-full"
        >
          <Icon size={16} strokeWidth={2} />
        </span>
      </div>
      <div className="big-number text-[48px]">{value}</div>
      <p className="text-ink-2 text-[13px] leading-normal">{hint}</p>
    </Card>
  );
}

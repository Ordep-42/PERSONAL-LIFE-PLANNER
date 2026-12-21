"use client";

import { cn } from "@/lib/cn";
import { HISTORY_FILTERS, type HistoryFilter } from "@/lib/history";

type HistoryFiltersProps = {
  value: HistoryFilter;
  onChange: (filter: HistoryFilter) => void;
};

/** Filtros em pílula. O filtro ligado fica preto (aria-pressed diz qual é para o leitor de tela). */
export function HistoryFilters({ value, onChange }: HistoryFiltersProps) {
  return (
    <div role="group" aria-label="Filtrar" className="flex flex-wrap gap-2">
      {HISTORY_FILTERS.map((filter) => {
        const active = filter.id === value;
        return (
          <button
            key={filter.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(filter.id)}
            className={cn(
              "min-h-11 rounded-full border px-4 text-[14px]",
              active
                ? "bg-accent text-on-accent border-transparent font-semibold"
                : "bg-surface text-ink border-border",
            )}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}

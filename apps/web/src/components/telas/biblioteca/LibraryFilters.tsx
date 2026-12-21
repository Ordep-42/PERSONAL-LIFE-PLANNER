"use client";

import type { LibraryDocument } from "@planner/shared/schemas/document";
import { cn } from "@/lib/cn";
import { KIND_FILTERS, countByKind, type KindFilter } from "@/lib/library";

type LibraryFiltersProps = {
  documents: readonly LibraryDocument[];
  value: KindFilter;
  onChange: (kind: KindFilter) => void;
};

/** Filtros em pílula por tipo de material, com a contagem de cada um. */
export function LibraryFilters({ documents, value, onChange }: LibraryFiltersProps) {
  return (
    <div role="group" aria-label="Filtrar por tipo" className="flex flex-wrap gap-2">
      {KIND_FILTERS.map((filter) => {
        const active = filter.id === value;
        const count = countByKind(documents, filter.id);
        return (
          <button
            key={filter.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(filter.id)}
            className={cn(
              "min-h-11 rounded-full border px-4 text-[14px] whitespace-nowrap",
              active
                ? "bg-accent text-on-accent border-transparent"
                : "border-border bg-surface text-ink",
            )}
          >
            {filter.label}{" "}
            <span className="font-mono text-[11px]">
              {count}
              <span className="visually-hidden"> materiais</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

"use client";

import { NavIcon } from "@/components/layout/NavIcon";

type PageNavProps = {
  page: number;
  /** Total de páginas. `null` enquanto o PDF ainda está abrindo. */
  total: number | null;
  onChange: (page: number) => void;
};

/** "página N de M" com botões de página anterior e próxima. */
export function PageNav({ page, total, onChange }: PageNavProps) {
  const buttonClass =
    "text-ink border-border bg-surface flex size-11 items-center justify-center rounded-full border disabled:opacity-40";
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label="Página anterior"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className={buttonClass}
      >
        <NavIcon d="M15 6l-6 6 6 6" size={16} strokeWidth={2.4} />
      </button>
      <span aria-live="polite" className="text-muted font-mono text-[12px] whitespace-nowrap">
        página {page}
        {total ? ` de ${total}` : ""}
      </span>
      <button
        type="button"
        aria-label="Próxima página"
        disabled={total === null || page >= total}
        onClick={() => onChange(page + 1)}
        className={buttonClass}
      >
        <NavIcon d="M9 6l6 6-6 6" size={16} strokeWidth={2.4} />
      </button>
    </div>
  );
}

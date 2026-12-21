"use client";

import { cn } from "@/lib/cn";
import {
  DISPLAY_MODES,
  MODE_LABEL,
  PALETTES,
  PALETTE_LABEL,
  type DisplayMode,
  type Palette,
} from "@/lib/display-modes";
import { useDisplayStore } from "@/lib/store/display";

function Option({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={cn(
        "min-h-11 rounded-full border px-4 text-[14px] whitespace-nowrap",
        active
          ? "bg-accent text-on-accent border-transparent font-semibold"
          : "bg-surface text-ink border-border",
      )}
    >
      {label}
    </button>
  );
}

/** Seletor simples de modo de tela e paleta. Usado na vitrine /dev/componentes. */
export function DisplayPicker() {
  const mode = useDisplayStore((s) => s.mode);
  const palette = useDisplayStore((s) => s.palette);
  const setMode = useDisplayStore((s) => s.setMode);
  const setPalette = useDisplayStore((s) => s.setPalette);

  return (
    <div className="flex flex-col gap-3">
      <div
        role="radiogroup"
        aria-label="Modo de tela"
        className="flex flex-wrap items-center gap-2"
      >
        <span className="label-mono w-20">Modo</span>
        {DISPLAY_MODES.map((id: DisplayMode) => (
          <Option
            key={id}
            active={mode === id}
            label={MODE_LABEL[id]}
            onClick={() => setMode(id)}
          />
        ))}
      </div>
      <div
        role="radiogroup"
        aria-label="Paleta de cores"
        className="flex flex-wrap items-center gap-2"
      >
        <span className="label-mono w-20">Paleta</span>
        {PALETTES.map((id: Palette) => (
          <Option
            key={id}
            active={mode === "calmo" && palette === id}
            label={PALETTE_LABEL[id]}
            onClick={() => setPalette(id)}
          />
        ))}
      </div>
      <p className="text-muted text-[13px]">
        A paleta só vale no modo Calmo. Escolher uma paleta volta para o modo Calmo.
      </p>
    </div>
  );
}

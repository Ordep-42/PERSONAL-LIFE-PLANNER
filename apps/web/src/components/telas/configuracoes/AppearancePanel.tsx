"use client";

import { FIELD_CLASSES, FormField, SegmentedControl, type SegmentOption } from "@/components/ui";
import {
  DENSITIES,
  DENSITY_LABEL,
  FONT_CHOICES,
  FONT_LABEL,
  TEXT_SCALE_MAX,
  TEXT_SCALE_MIN,
  TEXT_SCALE_STEP,
  type Density,
  type FontChoice,
} from "@/lib/display-modes";
import { useDisplayStore } from "@/lib/store/display";

const DENSITY_OPTIONS: readonly SegmentOption<Density>[] = DENSITIES.map((value) => ({
  value,
  label: DENSITY_LABEL[value],
}));

/**
 * Painel "Aparência" da tela Configurações: tamanho do texto, densidade e fonte.
 * Vieram do app do grupo (lá ficavam em Configurações → Aparência).
 * As cores (modo de tela e paleta) ficam na tela Modos de tela.
 *
 * A escolha é gravada no `useDisplayStore`; o StoreHydration copia para o <html>
 * e o tokens.css aplica no app inteiro, na hora.
 */
export function AppearancePanel() {
  const textScale = useDisplayStore((s) => s.textScale);
  const density = useDisplayStore((s) => s.density);
  const font = useDisplayStore((s) => s.font);
  const setTextScale = useDisplayStore((s) => s.setTextScale);
  const setDensity = useDisplayStore((s) => s.setDensity);
  const setFont = useDisplayStore((s) => s.setFont);

  return (
    <div className="flex flex-col gap-5">
      <FormField
        htmlFor="aparencia-tamanho"
        label={`Tamanho do texto: ${textScale}%`}
        hint="Aumenta ou diminui o conteúdo da tela inteiro. O menu e as janelas não mudam."
      >
        <input
          id="aparencia-tamanho"
          type="range"
          min={TEXT_SCALE_MIN}
          max={TEXT_SCALE_MAX}
          step={TEXT_SCALE_STEP}
          value={textScale}
          onChange={(event) => setTextScale(Number(event.target.value))}
          aria-describedby="aparencia-tamanho-dica"
          aria-valuetext={`${textScale} por cento`}
          className="accent-cta h-11 w-full max-w-[360px]"
        />
      </FormField>

      <div className="flex flex-col gap-1.5">
        <span className="text-ink-2 text-[14px]">Densidade</span>
        <SegmentedControl
          label="Densidade"
          options={DENSITY_OPTIONS}
          value={density}
          onChange={setDensity}
          className="self-start"
        />
        <p className="text-muted text-[13px]">
          Compacta diminui o espaço dentro dos cartões. Os botões continuam do mesmo tamanho.
        </p>
      </div>

      <FormField
        htmlFor="aparencia-fonte"
        label="Fonte"
        hint="A fonte escolhida vale em todos os modos de tela."
      >
        <select
          id="aparencia-fonte"
          value={font}
          onChange={(event) => setFont(event.target.value as FontChoice)}
          aria-describedby="aparencia-fonte-dica"
          className={`${FIELD_CLASSES} max-w-[360px]`}
        >
          {FONT_CHOICES.map((value) => (
            <option key={value} value={value}>
              {FONT_LABEL[value]}
            </option>
          ))}
        </select>
      </FormField>
    </div>
  );
}

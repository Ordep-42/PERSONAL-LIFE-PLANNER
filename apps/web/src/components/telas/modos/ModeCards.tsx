"use client";

import { MODE_CATALOG, getModeSwatch } from "@/lib/display-catalog";
import { DISPLAY_MODES, type DisplayMode, type Palette } from "@/lib/display-modes";

type ModeCardsProps = {
  mode: DisplayMode;
  palette: Palette;
  /** `true` quando uma paleta do grupo está no tema escuro (muda a amostra do cartão Calmo). */
  dark: boolean;
  onPick: (mode: DisplayMode) => void;
};

/**
 * Os 5 cartões de modo. Cada cartão é desenhado com as cores DO SEU modo (cores fixas),
 * para a pessoa ver como fica antes de escolher. São rádios de verdade: setas trocam a opção.
 */
export function ModeCards({ mode, palette, dark, onPick }: ModeCardsProps) {
  return (
    <fieldset className="m-0 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3 border-0 p-0">
      <legend className="visually-hidden">Escolha o modo</legend>
      {DISPLAY_MODES.map((id) => {
        const info = MODE_CATALOG[id];
        const swatch = getModeSwatch(id, palette, dark);
        const checked = id === mode;
        return (
          <label
            key={id}
            className="has-[:focus-visible]:outline-ink flex min-h-24 cursor-pointer flex-col gap-2 rounded-[14px] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2"
            style={{
              background: swatch.surface,
              color: swatch.text,
              // A borda engrossa quando escolhido; o padding diminui junto para o cartão não mudar de tamanho.
              border: checked ? `3px solid ${swatch.accent}` : `1px solid ${swatch.line}`,
              padding: checked ? 14 : 16,
            }}
          >
            <input
              type="radio"
              name="modo-de-tela"
              value={id}
              checked={checked}
              onChange={() => onPick(id)}
              className="visually-hidden"
            />
            <span aria-hidden="true" className="flex gap-1.5">
              {[swatch.bg, swatch.accent, swatch.third].map((color, index) => (
                <span
                  key={index}
                  className="size-[18px] rounded-full"
                  style={{ background: color, border: "1px solid rgba(0,0,0,.15)" }}
                />
              ))}
            </span>
            <span className="text-[17px] font-semibold">{info.name}</span>
            <span className="text-[14px] leading-[1.4] opacity-85">{info.who}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

"use client";

import { PALETTE_CATALOG, paletteHexText } from "@/lib/display-catalog";
import type { Palette } from "@/lib/display-modes";

type PaletteCardsProps = {
  /** Quais paletas mostrar, na ordem. */
  palettes: readonly Palette[];
  /** Nome do grupo de opções para o leitor de tela. */
  legend: string;
  /** Texto escrito nas duas primeiras faixas da amostra. Ex.: ["60", "30"]. */
  stripLabels: readonly [string, string];
  /** Paleta ativa. */
  palette: Palette;
  onPick: (palette: Palette) => void;
  /** Cores da paleta "Personalizada" (trocam a amostra daquele cartão). */
  custom?: { primary: string; pale: string; onPrimary: string };
};

/**
 * Cartões de paleta, com a amostra em 3 faixas.
 * O cartão é sempre branco com texto preto (é uma amostra), em qualquer modo.
 * Todos os cartões de paleta da tela formam UM grupo de rádios (mesmo `name`),
 * porque só uma paleta fica ativa por vez.
 */
export function PaletteCards({
  palettes,
  legend,
  stripLabels,
  palette,
  onPick,
  custom,
}: PaletteCardsProps) {
  return (
    <fieldset className="m-0 grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-4 border-0 p-0">
      <legend className="visually-hidden">{legend}</legend>
      {palettes.map((id) => {
        const base = PALETTE_CATALOG[id];
        const info =
          id === "personalizada" && custom
            ? { ...base, c30: custom.primary, c10: custom.pale, t30: custom.onPrimary }
            : base;
        const checked = id === palette;
        const hexText =
          info === base
            ? paletteHexText(id)
            : [info.c60, info.c30, info.c10].map((hex) => hex.slice(1).toUpperCase()).join(" · ");
        return (
          <label
            key={id}
            className="has-[:focus-visible]:outline-ink flex cursor-pointer flex-col gap-2.5 rounded-[18px] bg-white text-[#141414] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2"
            style={{
              border: checked ? "3px solid #141414" : "1px solid #FFFFFF",
              padding: checked ? 8 : 10,
              boxShadow: "0 1px 2px rgba(0,0,0,.05), 0 10px 28px rgba(0,0,0,.08)",
            }}
          >
            {/*
              onClick além do onChange: clicar na paleta já marcada também precisa funcionar,
              porque escolher uma paleta volta para o modo Calmo (DESIGN.md 4.1).
            */}
            <input
              type="radio"
              name="paleta-de-cores"
              value={id}
              checked={checked}
              onChange={() => onPick(id)}
              onClick={() => onPick(id)}
              className="visually-hidden"
            />
            <span
              aria-hidden="true"
              className="flex h-[150px] w-full flex-col overflow-hidden rounded-xl"
            >
              <span
                className="flex-[6] px-2.5 py-2 font-mono text-[12px] font-semibold"
                style={{ background: info.c60, color: info.t60 }}
              >
                {stripLabels[0]}
              </span>
              <span
                className="flex-[3] px-2.5 py-1.5 font-mono text-[12px] font-semibold"
                style={{ background: info.c30, color: info.t30 }}
              >
                {stripLabels[1]}
              </span>
              <span className="flex-1" style={{ background: info.c10 }} />
            </span>
            <span className="px-1 text-[18px] font-semibold tracking-[-0.01em]">{info.name}</span>
            <span className="px-1 pb-1 font-mono text-[11px] text-[#5E5E5E]">
              <span className="visually-hidden">Cores: </span>
              {hexText}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

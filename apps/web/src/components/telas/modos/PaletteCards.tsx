"use client";

import { PALETTE_CATALOG, paletteHexText } from "@/lib/display-catalog";
import { PALETTES, type Palette } from "@/lib/display-modes";

type PaletteCardsProps = {
  palette: Palette;
  onPick: (palette: Palette) => void;
};

/**
 * Os 4 cartões de paleta, com a amostra em faixas 60 / 30 / 10.
 * O cartão é sempre branco com texto preto (é uma amostra), em qualquer modo.
 */
export function PaletteCards({ palette, onPick }: PaletteCardsProps) {
  return (
    <fieldset className="m-0 grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-4 border-0 p-0">
      <legend className="visually-hidden">Escolha a paleta</legend>
      {PALETTES.map((id) => {
        const info = PALETTE_CATALOG[id];
        const checked = id === palette;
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
                60
              </span>
              <span
                className="flex-[3] px-2.5 py-1.5 font-mono text-[12px] font-semibold"
                style={{ background: info.c30, color: info.t30 }}
              >
                30
              </span>
              <span className="flex-1" style={{ background: info.c10 }} />
            </span>
            <span className="px-1 text-[18px] font-semibold tracking-[-0.01em]">{info.name}</span>
            <span className="px-1 pb-1 font-mono text-[11px] text-[#5E5E5E]">
              <span className="visually-hidden">Cores: </span>
              {paletteHexText(id)}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

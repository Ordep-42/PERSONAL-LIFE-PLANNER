"use client";

import { SegmentedControl, type SegmentOption } from "@/components/ui";
import { MIN_TEXT_CONTRAST, contrastRatio, pickOnColor } from "@/lib/color";
import {
  GROUP_PALETTES,
  SCHEMES,
  SCHEME_LABEL,
  isGroupPalette,
  isHexColor,
  type DisplayMode,
  type Palette,
  type Scheme,
} from "@/lib/display-modes";
import { PaletteCards } from "./PaletteCards";

type GroupPalettesProps = {
  mode: DisplayMode;
  palette: Palette;
  scheme: Scheme;
  customPrimary: string;
  customPale: string;
  onPickPalette: (palette: Palette) => void;
  onPickScheme: (scheme: Scheme) => void;
  onPickCustom: (colors: { primary?: string; pale?: string }) => void;
};

const SCHEME_OPTIONS: readonly SegmentOption<Scheme>[] = SCHEMES.map((value) => ({
  value,
  label: SCHEME_LABEL[value],
}));

/**
 * Paletas que vieram do app do grupo: Verde-floresta (o tema original de lá), Sálvia,
 * Azul sereno, Terracota suave e Personalizada. Têm tema claro, escuro e automático.
 * Como as outras paletas, valem dentro do modo Calmo.
 */
export function GroupPalettes({
  mode,
  palette,
  scheme,
  customPrimary,
  customPale,
  onPickPalette,
  onPickScheme,
  onPickCustom,
}: GroupPalettesProps) {
  const active = mode === "calmo" && isGroupPalette(palette);
  // A cor principal também aparece como texto em cima do cartão branco. Se o contraste for
  // baixo, a pessoa é avisada (a regra do projeto é 4,5:1), mas a escolha continua sendo dela.
  const lowContrast =
    isHexColor(customPrimary) && contrastRatio(customPrimary, "#ffffff") < MIN_TEXT_CONTRAST;

  return (
    <section aria-label="Paletas do grupo" className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[22px] font-semibold">Paletas do grupo</h2>
          <p className="text-muted mt-1.5 max-w-[760px] text-[15px] leading-normal">
            Vieram do app do grupo. <strong>Verde-floresta</strong> é o tema original de lá. O fundo
            é verde bem claro, a cor principal fica nos botões e no que é agora, e a cor suave fica
            nos selos. Estas paletas também mudam só o modo Calmo.
          </p>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="label-mono" aria-hidden="true">
            Tema destas paletas
          </span>
          <SegmentedControl
            label="Tema das paletas do grupo"
            options={SCHEME_OPTIONS}
            value={scheme}
            onChange={onPickScheme}
          />
        </div>
      </div>

      <PaletteCards
        palettes={GROUP_PALETTES}
        legend="Escolha uma paleta do grupo"
        stripLabels={["Fundo", "Principal"]}
        palette={palette}
        onPick={onPickPalette}
        custom={{
          primary: customPrimary,
          pale: customPale,
          onPrimary: isHexColor(customPrimary) ? pickOnColor(customPrimary) : "#FFFFFF",
        }}
      />

      <div className="border-line bg-surface rounded-inner flex flex-wrap items-center gap-x-6 gap-y-3 border px-4 py-3">
        <span className="text-[15px] font-semibold">Cores da paleta Personalizada</span>
        <label className="text-ink-2 flex min-h-11 items-center gap-2.5 text-[15px]">
          Cor principal
          <input
            type="color"
            value={customPrimary}
            onChange={(event) => onPickCustom({ primary: event.target.value })}
            className="border-border h-11 w-14 rounded-[10px] border bg-transparent p-1"
          />
        </label>
        <label className="text-ink-2 flex min-h-11 items-center gap-2.5 text-[15px]">
          Cor suave
          <input
            type="color"
            value={customPale}
            onChange={(event) => onPickCustom({ pale: event.target.value })}
            className="border-border h-11 w-14 rounded-[10px] border bg-transparent p-1"
          />
        </label>
        <p className="text-muted text-[14px]">
          Mudar uma cor já liga a paleta Personalizada.
          {scheme !== "claro" && active
            ? " No tema escuro a cor principal aparece mais clara, para dar leitura."
            : ""}
        </p>
        <p
          role="status"
          className={lowContrast ? "text-ink text-[14px] font-semibold" : "visually-hidden"}
        >
          {lowContrast
            ? "Aviso: esta cor principal é clara demais. Textos nessa cor ficam difíceis de ler no fundo branco."
            : ""}
        </p>
      </div>
    </section>
  );
}

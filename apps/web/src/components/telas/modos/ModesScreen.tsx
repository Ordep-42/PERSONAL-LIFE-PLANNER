"use client";

import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { PageHeader } from "@/components/ui";
import { MODE_CATALOG, getModeChanges, getPaletteNote } from "@/lib/display-catalog";
import { PALETTES, isGroupPalette } from "@/lib/display-modes";
import { useSystemDark } from "@/lib/hooks/useSystemDark";
import { useDisplayStore } from "@/lib/store/display";
import { GroupPalettes } from "./GroupPalettes";
import { ModeCards } from "./ModeCards";
import { ModeChanges } from "./ModeChanges";
import { PaletteCards } from "./PaletteCards";
import { TodayPreview } from "./TodayPreview";

/**
 * Tela Modos de tela (DESIGN.md 4, 4.1 e 5.13; protótipo Modos.dc.html).
 * Escolher um modo ou uma paleta grava no store `useDisplayStore`. O componente
 * StoreHydration (no layout raiz) copia a escolha para o <html>, e o tokens.css troca
 * as cores do APP INTEIRO na hora. A escolha fica salva no navegador (localStorage).
 */
export function ModesScreen() {
  const mode = useDisplayStore((s) => s.mode);
  const palette = useDisplayStore((s) => s.palette);
  const setMode = useDisplayStore((s) => s.setMode);
  const setPalette = useDisplayStore((s) => s.setPalette);
  const scheme = useDisplayStore((s) => s.scheme);
  const setScheme = useDisplayStore((s) => s.setScheme);
  const customPrimary = useDisplayStore((s) => s.customPrimary);
  const customPale = useDisplayStore((s) => s.customPale);
  const setCustomColors = useDisplayStore((s) => s.setCustomColors);
  const systemDark = useSystemDark();
  // Só as paletas do grupo têm tema escuro. No "Automático", vale o tema do sistema.
  const dark =
    isGroupPalette(palette) && (scheme === "escuro" || (scheme === "auto" && systemDark));
  const info = MODE_CATALOG[mode];

  return (
    <PageShell>
      <PageHeader
        eyebrowStyle="text"
        eyebrow={
          <Link href="/hoje" className="text-muted inline-flex min-h-11 items-center no-underline">
            ‹ Voltar para Hoje
          </Link>
        }
        title="Modos de tela"
        description="Cada pessoa escolhe o seu modo padrão e pode trocar a qualquer hora. A troca muda cores, quantidade de coisas na tela, sons e avisos."
      />

      <ModeCards mode={mode} palette={palette} dark={dark} onPick={setMode} />

      <section aria-label="Paleta de cores" className="flex flex-col gap-3.5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[22px] font-semibold">Paleta de cores</h2>
            <p className="text-muted mt-1.5 max-w-[760px] text-[15px] leading-normal">
              Regra 60-30-10: <strong>60%</strong> é o fundo e os cartões, <strong>30%</strong> são
              os blocos e textos de apoio, <strong>10%</strong> fica só para a ação principal e o
              que é agora. As paletas mudam o modo Calmo; os outros modos mantêm as cores próprias.
            </p>
          </div>
          {/* role="status": o leitor de tela avisa quando a paleta ou o modo muda. */}
          <span
            role="status"
            className="border-line bg-surface text-ink rounded-full border px-2.5 py-1 font-mono text-[12px]"
          >
            {getPaletteNote(mode, palette)}
          </span>
        </div>
        <PaletteCards
          palettes={PALETTES}
          legend="Escolha a paleta"
          stripLabels={["60", "30"]}
          palette={palette}
          onPick={setPalette}
        />
      </section>

      <GroupPalettes
        mode={mode}
        palette={palette}
        scheme={scheme}
        customPrimary={customPrimary}
        customPale={customPale}
        onPickPalette={setPalette}
        onPickScheme={setScheme}
        onPickCustom={setCustomColors}
      />

      <p className="text-muted text-[15px]">
        Tamanho do texto, densidade e fonte ficam em{" "}
        <Link
          href="/configuracoes"
          className="text-ink inline-flex min-h-11 items-center underline"
        >
          Configurações
        </Link>
        .
      </p>

      <div className="flex flex-wrap items-start gap-6">
        <TodayPreview preview={info.preview} />
        <ModeChanges modeName={info.name} changes={getModeChanges(mode, palette)} tip={info.tip} />
      </div>
    </PageShell>
  );
}

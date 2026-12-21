"use client";

import Link from "next/link";
import { focusBlock } from "@planner/shared/mocks/focus";
import { Timer } from "@/components/ui";
import { FOCUS_STATUS_TEXT } from "@/lib/focus-timer";
import { useFocusTimer } from "@/lib/hooks/useFocusTimer";
import { FocusPresets } from "./FocusPresets";
import { ReadAloudPanel } from "./ReadAloudPanel";

/**
 * Tela Foco (DESIGN.md 5.11; protótipo Foco.dc.html).
 * Pensada para o celular (390px). O fundo é sempre preto (#141414): esta tela não muda com o
 * modo de tela, porque foi desenhada para ter pouca luz e uma coisa só.
 * O painel "Leitura em voz alta" (veio do app do grupo) fica numa coluna separada.
 */
export function FocusScreen() {
  const { status, secondsLeft, totalSeconds, toggle, reset, setMinutes } = useFocusTimer();
  const running = status === "em-foco";

  return (
    <main
      id="conteudo"
      className="focus-light flex min-h-dvh flex-wrap content-start justify-center gap-x-10 bg-[#141414] text-[#EDEDED]"
      style={{ colorScheme: "dark" }}
    >
      <div className="flex min-h-dvh w-full max-w-[390px] flex-col gap-5 px-6 pt-7 pb-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/hoje"
            className="inline-flex min-h-11 items-center pr-3 text-[15px] text-[#BDBDBD] no-underline"
          >
            ‹ Hoje
          </Link>
          <span className="text-[14px] text-[#BDBDBD]">Notificações pausadas</span>
        </div>

        <div>
          <div className="font-mono text-[14px] font-semibold tracking-[.04em] text-[#BDBDBD] uppercase">
            {FOCUS_STATUS_TEXT[status]}
          </div>
          <h1 className="mt-1.5 text-[24px] leading-[1.3] font-semibold">{focusBlock.taskTitle}</h1>
          <p className="mt-1.5 text-[15px] text-[#D4D4D4]">Passo: {focusBlock.step}</p>
        </div>

        <Timer
          className="self-center"
          secondsLeft={secondsLeft}
          totalSeconds={totalSeconds}
          size={260}
          tone="dark"
          caption={`Pomodoro ${focusBlock.round} de ${focusBlock.totalRounds}`}
        />

        <FocusPresets totalSeconds={totalSeconds} onPick={setMinutes} />

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={toggle}
            className="min-h-14 flex-1 rounded-full border-0 bg-[#EDEDED] text-[17px] font-semibold text-[#141414]"
          >
            {running ? "Pausar" : "Começar"}
          </button>
          <button
            type="button"
            onClick={reset}
            className="min-h-14 min-w-24 rounded-full border border-[#4A4A4A] bg-transparent px-4 text-[15px] text-[#EDEDED]"
          >
            Recomeçar
          </button>
        </div>

        {/* Avisa o leitor de tela só quando o estado muda (não a cada segundo). */}
        <p role="status" aria-live="polite" className="visually-hidden">
          {FOCUS_STATUS_TEXT[status]}
        </p>

        <p className="mt-auto rounded-[14px] bg-[#222222] px-4 py-3.5 text-[14px] leading-normal text-[#D4D4D4]">
          Aviso suave 2 min antes do fim. Se estiver em hiperfoco, você pode emendar mais um bloco
          sem perder o registro.
        </p>
      </div>

      {/* Coluna ao lado no computador; embaixo do cronômetro no celular. */}
      <div className="w-full max-w-[390px] px-6 pt-7 pb-6">
        <ReadAloudPanel />
      </div>
    </main>
  );
}

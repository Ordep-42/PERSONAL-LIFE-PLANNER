"use client";

import { useEffect, useState } from "react";
import { formatCountdown } from "@/lib/dates";
import { getSecondsLeft, type FocusStatus } from "@/lib/focus-timer";
import { useFocusStore } from "@/lib/store/focus";
import { useRehydrateStore } from "@/lib/store/persist";

/** Título normal da aba na tela Foco (o mesmo que o Next monta com o metadata). */
const BASE_TITLE = "Foco · Planner";

type FocusTimer = {
  status: FocusStatus;
  secondsLeft: number;
  totalSeconds: number;
  /** Começa se estiver parado; pausa se estiver rodando. */
  toggle: () => void;
  reset: () => void;
  setMinutes: (minutes: number) => void;
};

/**
 * Liga a tela ao cronômetro de foco.
 * - Enquanto roda, atualiza a tela 4 vezes por segundo (só para o número trocar no instante certo).
 * - Enquanto roda, o título da aba mostra o tempo que falta.
 * - Ao sair da tela, os effects são desligados, mas o store guarda a hora do fim (`endsAt`);
 *   ao voltar, o tempo é recalculado e continua certo.
 */
export function useFocusTimer(): FocusTimer {
  // Carrega o cronômetro salvo no navegador (se a página foi recarregada no meio de um bloco).
  useRehydrateStore(useFocusStore);
  const timer = useFocusStore((s) => s.timer);
  const start = useFocusStore((s) => s.start);
  const pause = useFocusStore((s) => s.pause);
  const reset = useFocusStore((s) => s.reset);
  const setMinutes = useFocusStore((s) => s.setMinutes);
  // Hora atual em ms. `null` até a tela aparecer no navegador (regra do projeto: sem relógio no render).
  const [now, setNow] = useState<number | null>(null);

  const running = timer.status === "em-foco";

  useEffect(() => {
    if (!running) return;
    const update = () => {
      const current = Date.now();
      useFocusStore.getState().tick(current);
      setNow(current);
    };
    update();
    const id = window.setInterval(update, 250);
    // Ao voltar para a aba, corrige na hora (o navegador atrasa temporizadores em segundo plano).
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", update);
    };
  }, [running]);

  const secondsLeft = running && now !== null ? getSecondsLeft(timer, now) : timer.remainingSeconds;

  useEffect(() => {
    if (!running) return;
    const title = `${formatCountdown(secondsLeft)} · ${BASE_TITLE}`;
    document.title = title;
    return () => {
      // Só devolve o título normal se ninguém trocou depois (ex.: o Next ao mudar de tela).
      if (document.title === title) document.title = BASE_TITLE;
    };
  }, [running, secondsLeft]);

  return {
    status: timer.status,
    secondsLeft,
    totalSeconds: timer.totalSeconds,
    toggle: () => {
      const current = Date.now();
      if (running) pause(current);
      else start(current);
    },
    reset,
    setMinutes,
  };
}

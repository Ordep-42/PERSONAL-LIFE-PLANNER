"use client";

import type { CSSProperties } from "react";
import { audioSummary } from "@planner/shared/mocks/study";
import { cn } from "@/lib/cn";
import { useStudyStore } from "@/lib/store/study";

/**
 * Dentro de um bloco escuro (bg-accent), o contorno de foco precisa usar a cor
 * "sobre o escuro" (--on-accent). Trocar a variável --text só aqui dentro resolve.
 */
const onDark = { "--text": "var(--on-accent)" } as CSSProperties;

/**
 * Cartão escuro "Resumo em áudio". Na Fase 1 o botão só troca o desenho (tocar ↔ pausar):
 * não existe áudio ainda. O resumo de verdade entra na Fase 5.
 */
export function AudioSummaryCard() {
  const playing = useStudyStore((s) => s.audioPlaying);
  const toggleAudio = useStudyStore((s) => s.toggleAudio);
  const speed = useStudyStore((s) => s.audioSpeed);
  const setSpeed = useStudyStore((s) => s.setAudioSpeed);
  const state = playing ? audioSummary.playing : audioSummary.paused;

  return (
    <div
      className="bg-accent text-on-accent rounded-card-sm flex flex-col gap-3.5 p-[22px]"
      style={onDark}
    >
      <h2 className="text-on-accent/75 font-mono text-[14px] font-semibold tracking-[.04em] uppercase">
        Resumo em áudio
      </h2>
      <p className="text-[18px] leading-[1.35] font-semibold">{audioSummary.title}</p>
      <div className="flex items-center gap-3.5">
        <button
          type="button"
          onClick={toggleAudio}
          aria-label={playing ? "Pausar resumo" : "Tocar resumo"}
          className="bg-on-accent text-accent flex size-[52px] shrink-0 items-center justify-center rounded-full border-0"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            {playing ? (
              <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
            ) : (
              <path d="M8 5l11 7-11 7z" />
            )}
          </svg>
        </button>
        <div className="flex-1">
          <div
            role="progressbar"
            aria-label="Posição no resumo em áudio"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={state.progress}
            aria-valuetext={`${state.elapsedText} de ${audioSummary.totalText}`}
            className="bg-on-accent/25 h-1.5 overflow-hidden rounded-full"
          >
            <div className="bg-on-accent h-full" style={{ width: `${state.progress}%` }} />
          </div>
          <div className="text-on-accent/75 mt-1.5 flex justify-between text-[13px]">
            <span>{state.elapsedText}</span>
            <span>{audioSummary.totalText}</span>
          </div>
        </div>
      </div>
      <div role="group" aria-label="Velocidade do áudio" className="flex flex-wrap gap-2">
        {audioSummary.speeds.map((option) => {
          const active = option === speed;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() => setSpeed(option)}
              className={cn(
                "min-h-11 rounded-full border px-3.5 text-[14px]",
                active
                  ? "bg-on-accent text-accent border-transparent font-semibold"
                  : "border-on-accent/40 text-on-accent bg-transparent",
              )}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

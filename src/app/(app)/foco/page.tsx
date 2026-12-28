"use client";

import { Pause, Play, Timer, Volume2, VolumeX } from "lucide-react";

import {
  cx,
  inputClass,
  PageHeading,
  primaryButtonClass,
  secondaryButtonClass,
  selectClass,
  surfaceClass,
  textareaClass,
} from "@/components/app/primitives";
import {
  findNavItem,
  focusMinutes,
  focusModes,
} from "@/modules/core/navigation";
import { usePlanner } from "@/modules/core/planner-context";

export default function FocusPage() {
  const {
    focus,
    running,
    setRunning,
    focusMode,
    changeFocusMode,
    resetFocus,
    focusIntent,
    setFocusIntent,
    time,
    ttsText,
    setTtsText,
    ttsRate,
    setTtsRate,
    ttsVoices,
    voiceName,
    setVoiceName,
    startSpeech,
    pauseSpeech,
    resumeSpeech,
    stopSpeech,
  } = usePlanner();
  const item = findNavItem("/foco");
  const total = focusMinutes(focusMode) * 60;
  const progress = total ? Math.min(1, focus / total) : 1;

  return (
    <div>
      <PageHeading title={item.label} description={item.description} />
      <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <section className={`${surfaceClass} p-5 sm:p-6`}>
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[var(--app-primary)] uppercase">
            <Timer size={16} /> SESSÃO DE CONCENTRAÇÃO
          </div>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-[var(--app-text)]">
            Um espaço para uma coisa de cada vez.
          </h2>
          <p className="mt-2 text-sm text-[var(--app-muted)]">
            Escolha uma intenção, reduza as distrações e comece no seu ritmo.
          </p>
          <input
            className={`${inputClass} mt-4`}
            value={focusIntent}
            onChange={(e) => setFocusIntent(e.target.value)}
            placeholder="Intenção desta sessão"
          />

          <div className="mt-4 inline-flex w-full flex-wrap gap-1 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-muted)] p-1">
            {focusModes.map((mode) => (
              <button
                key={mode.label}
                type="button"
                className={cx(
                  "flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition",
                  focusMode === mode.label
                    ? "bg-[var(--app-surface)] text-[var(--app-primary)] shadow-sm"
                    : "text-[var(--app-muted)] hover:text-[var(--app-text)]",
                )}
                onClick={() => changeFocusMode(mode.label)}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center">
            <div className="relative h-56 w-56">
              <svg viewBox="0 0 220 220" className="h-full w-full -rotate-90">
                <circle
                  cx="110"
                  cy="110"
                  r="96"
                  fill="none"
                  strokeWidth="10"
                  className="stroke-[var(--app-border)]"
                />
                <circle
                  cx="110"
                  cy="110"
                  r="96"
                  fill="none"
                  strokeWidth="10"
                  strokeLinecap="round"
                  className="stroke-[var(--app-primary)] transition-all"
                  style={{ strokeDasharray: `${progress * 603} 603` }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <strong className="text-4xl font-bold tracking-tight text-[var(--app-text)]">
                  {time}
                </strong>
                <span className="mt-1 text-[10px] font-semibold tracking-[0.12em] text-[var(--app-muted)]">
                  {running ? "EM ANDAMENTO" : "PRONTO PARA COMEÇAR"}
                </span>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                className={primaryButtonClass}
                onClick={() => setRunning(!running)}
              >
                {running ? "Pausar" : "Iniciar sessão"}
              </button>
              <button
                type="button"
                className={secondaryButtonClass}
                onClick={resetFocus}
              >
                Reiniciar
              </button>
            </div>
          </div>
        </section>

        <section className={`${surfaceClass} p-5 sm:p-6`}>
          <h3 className="text-base font-bold text-[var(--app-text)]">
            Leitura em voz alta
          </h3>
          <p className="mt-1 text-sm text-[var(--app-muted)]">
            Leia textos e anotações com as vozes disponíveis no navegador.
          </p>
          <textarea
            className={`${textareaClass} mt-4 min-h-32`}
            value={ttsText}
            onChange={(e) => setTtsText(e.target.value)}
            placeholder="Cole aqui um texto para ouvir..."
          />
          <label className="mt-4 block text-xs font-semibold text-[var(--app-muted)]">
            Velocidade <strong>{ttsRate.toFixed(2)}x</strong>
            <input
              type="range"
              min="0.75"
              max="2"
              step="0.25"
              value={ttsRate}
              className="mt-2 w-full"
              onChange={(e) => setTtsRate(Number(e.target.value))}
            />
          </label>
          <select
            className={`${selectClass} mt-3`}
            value={voiceName}
            onChange={(e) => setVoiceName(e.target.value)}
          >
            <option value="">Voz padrão do sistema</option>
            {ttsVoices.map((v) => (
              <option key={v.voiceURI} value={v.name}>
                {v.name} · {v.lang}
              </option>
            ))}
          </select>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className={primaryButtonClass}
              onClick={() => startSpeech(ttsText)}
            >
              <Volume2 size={15} /> Ler
            </button>
            <button
              type="button"
              className={secondaryButtonClass}
              onClick={pauseSpeech}
            >
              <Pause size={15} /> Pausar
            </button>
            <button
              type="button"
              className={secondaryButtonClass}
              onClick={resumeSpeech}
            >
              <Play size={15} /> Retomar
            </button>
            <button
              type="button"
              className={secondaryButtonClass}
              onClick={stopSpeech}
            >
              <VolumeX size={15} /> Parar
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

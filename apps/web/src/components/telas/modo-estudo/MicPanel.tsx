"use client";

import { micTexts } from "@planner/shared/mocks/study-mode";
import { useStudyStore } from "@/lib/store/study";
import { MicIcon } from "./MicIcon";

/**
 * Painel do microfone: um botão grande (80px) que liga e desliga.
 * Na Fase 1 ele só troca o estado e o texto; a voz de verdade entra na Fase 5.
 */
export function MicPanel() {
  const micOn = useStudyStore((s) => s.micOn);
  const toggleMic = useStudyStore((s) => s.toggleMic);
  const texts = micOn ? micTexts.on : micTexts.off;

  return (
    <div
      className="flex flex-col items-center gap-2.5 rounded-[14px] p-[18px]"
      style={{
        // Ligado: um fundo levemente tingido com a cor de destaque (limão claro no modo Calmo).
        background: micOn ? "color-mix(in srgb, var(--hi) 30%, var(--surface))" : "var(--bg)",
      }}
    >
      <button
        type="button"
        onClick={toggleMic}
        aria-pressed={micOn}
        aria-label={texts.label}
        className="text-on-accent flex size-20 items-center justify-center rounded-full border-0"
        style={{
          background: micOn
            ? "color-mix(in srgb, var(--accent) 80%, var(--surface))"
            : "var(--accent)",
        }}
      >
        <MicIcon size={30} />
      </button>
      {/* role="status": o leitor de tela diz o novo estado quando o botão é tocado. */}
      <p role="status" className="text-[15px] font-semibold">
        {texts.text}
      </p>
      <p className="text-muted text-center text-[13px]">{texts.hint}</p>
    </div>
  );
}

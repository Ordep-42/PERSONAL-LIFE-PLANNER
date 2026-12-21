import Link from "next/link";
import type { CSSProperties } from "react";
import { studySession } from "@planner/shared/mocks/study-mode";

/**
 * Dentro de um bloco escuro (bg-accent), o texto e o contorno de foco precisam usar a cor
 * "sobre o escuro" (--on-accent). Trocar a variável --text só aqui dentro resolve os dois.
 */
const onDark = { "--text": "var(--on-accent)" } as CSSProperties;

/** Barra superior escura do Modo estudo: sair, sessão, bloco e tempo. */
export function StudyModeHeader() {
  return (
    <header
      className="bg-accent text-on-accent flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-4 md:px-10"
      style={onDark}
    >
      <Link
        href="/hoje"
        className="text-on-accent/75 inline-flex min-h-11 items-center pr-2 text-[15px] no-underline"
      >
        ‹ Sair do modo estudo
      </Link>
      <p className="flex-[1_1_300px] text-[17px]">
        <strong>Sessão de estudo</strong> · {studySession.course} · {studySession.topic}
      </p>
      <div className="flex items-center gap-3">
        <span className="text-on-accent/75 text-[14px]">{studySession.blockText}</span>
        <span className="text-[28px] leading-none font-light tracking-[-0.03em] tabular-nums">
          <span className="visually-hidden">Tempo restante do bloco: </span>
          {studySession.timeText}
        </span>
      </div>
    </header>
  );
}

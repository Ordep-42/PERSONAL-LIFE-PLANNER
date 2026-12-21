"use client";

import { useState } from "react";
import { useSpeech } from "@/lib/hooks/useSpeech";
import { SPEECH_RATE, SPEECH_STATUS_TEXT, clampRate, formatRate } from "@/lib/speech";

/*
 * As cores são fixas (e não as variáveis do modo de tela) de propósito: a tela Foco é sempre
 * escura (#141414), em qualquer modo. Os tons são os mesmos que o resto da tela Foco usa.
 */
const FIELD =
  "min-h-11 w-full rounded-[10px] border border-[#4A4A4A] bg-[#141414] px-3 text-[15px] text-[#EDEDED]";
const BUTTON = "min-h-11 rounded-full px-4 text-[15px]";
const BUTTON_PRIMARY = `${BUTTON} border-0 bg-[#EDEDED] font-semibold text-[#141414]`;
const BUTTON_SECONDARY = `${BUTTON} border border-[#4A4A4A] bg-transparent text-[#EDEDED]`;

/**
 * Painel "Leitura em voz alta" da tela Foco (veio do app do grupo).
 * A pessoa cola um texto e o navegador lê com uma das vozes instaladas no computador.
 * O som só começa quando a pessoa clica em "Ler" e para ao sair da tela.
 */
export function ReadAloudPanel() {
  const { supported, voices, status, speak, pause, resume, stop } = useSpeech();
  const [text, setText] = useState("");
  const [rate, setRate] = useState<number>(SPEECH_RATE.initial);
  const [voiceName, setVoiceName] = useState("");
  /** Aviso de campo vazio (aparece só depois de clicar em "Ler" sem texto). */
  const [emptyWarning, setEmptyWarning] = useState(false);

  function onRead() {
    if (text.trim() === "") {
      setEmptyWarning(true);
      return;
    }
    setEmptyWarning(false);
    speak(text, { rate, voiceName });
  }

  return (
    <section
      aria-labelledby="leitura-titulo"
      className="flex flex-col gap-3.5 rounded-[18px] bg-[#222222] p-5"
    >
      <div>
        <h2 id="leitura-titulo" className="text-[18px] font-semibold">
          Leitura em voz alta
        </h2>
        <p className="mt-1 text-[14px] leading-normal text-[#D4D4D4]">
          Cole um texto e clique em Ler. O navegador lê com uma voz do seu computador. O som só
          começa quando você clica.
        </p>
      </div>

      {supported ? (
        <>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="leitura-texto" className="text-[14px] text-[#D4D4D4]">
              Texto para ouvir
            </label>
            <textarea
              id="leitura-texto"
              rows={5}
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                if (emptyWarning) setEmptyWarning(false);
              }}
              aria-describedby={emptyWarning ? "leitura-texto-erro" : undefined}
              aria-invalid={emptyWarning ? true : undefined}
              className={`${FIELD} resize-y py-2.5 leading-normal`}
            />
            {emptyWarning ? (
              <p id="leitura-texto-erro" className="text-[13px] font-semibold text-[#EDEDED]">
                Erro: escreva ou cole um texto antes de clicar em Ler.
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="leitura-velocidade"
              className="flex items-baseline justify-between gap-3 text-[14px] text-[#D4D4D4]"
            >
              Velocidade
              <span className="font-mono text-[14px] font-semibold text-[#EDEDED]">
                {formatRate(rate)}
              </span>
            </label>
            <input
              id="leitura-velocidade"
              type="range"
              min={SPEECH_RATE.min}
              max={SPEECH_RATE.max}
              step={SPEECH_RATE.step}
              value={rate}
              onChange={(event) => setRate(clampRate(Number(event.target.value)))}
              aria-valuetext={formatRate(rate)}
              className="h-11 w-full accent-[#EDEDED]"
            />
            <p className="text-[13px] text-[#BDBDBD]">
              De 0,75x a 2x. A velocidade nova vale na próxima vez que você clicar em Ler.
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="leitura-voz" className="text-[14px] text-[#D4D4D4]">
              Voz
            </label>
            <select
              id="leitura-voz"
              value={voiceName}
              onChange={(event) => setVoiceName(event.target.value)}
              className={FIELD}
            >
              <option value="">Voz padrão do sistema</option>
              {voices.map((voice) => (
                <option key={`${voice.name}-${voice.lang}`} value={voice.name}>
                  {voice.name} · {voice.lang}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onRead} className={BUTTON_PRIMARY}>
              Ler
            </button>
            <button type="button" onClick={pause} className={BUTTON_SECONDARY}>
              Pausar
            </button>
            <button type="button" onClick={resume} className={BUTTON_SECONDARY}>
              Retomar
            </button>
            <button type="button" onClick={stop} className={BUTTON_SECONDARY}>
              Parar
            </button>
          </div>

          <p role="status" className="font-mono text-[13px] text-[#D4D4D4]">
            {SPEECH_STATUS_TEXT[status]}
          </p>
        </>
      ) : (
        <p
          role="status"
          className="rounded-[12px] bg-[#141414] px-4 py-3 text-[14px] leading-normal"
        >
          Este navegador não tem leitura em voz alta. Use o Chrome, o Edge, o Firefox ou o Safari
          atualizados.
        </p>
      )}
    </section>
  );
}

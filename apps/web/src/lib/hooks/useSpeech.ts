"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import {
  SPEECH_LANG,
  clampRate,
  sameVoices,
  sortVoices,
  type SpeechStatus,
  type SpeechVoice,
} from "@/lib/speech";

const NO_VOICES: readonly SpeechVoice[] = [];

/** Última lista de vozes lida. Fica guardada para o React não redesenhar sem necessidade. */
let cachedVoices: readonly SpeechVoice[] = NO_VOICES;

function hasSpeech(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function subscribeVoices(onChange: () => void): () => void {
  if (!hasSpeech()) return () => {};
  // Alguns navegadores só entregam as vozes depois, e avisam com o evento "voiceschanged".
  window.speechSynthesis.addEventListener("voiceschanged", onChange);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", onChange);
}

function readVoices(): readonly SpeechVoice[] {
  if (!hasSpeech()) return NO_VOICES;
  const list = sortVoices(
    window.speechSynthesis.getVoices().map((voice) => ({ name: voice.name, lang: voice.lang })),
  );
  if (!sameVoices(list, cachedVoices)) cachedVoices = list;
  return cachedVoices;
}

function subscribeNothing(): () => void {
  return () => {};
}

type SpeakOptions = {
  /** Velocidade, de 0,75 a 2. */
  rate: number;
  /** Nome da voz escolhida. Vazio = voz padrão do sistema. */
  voiceName: string;
};

type Speech = {
  /** `false` quando o navegador não tem leitura em voz alta. */
  supported: boolean;
  voices: readonly SpeechVoice[];
  status: SpeechStatus;
  /** Começa a ler o texto do início. Só deve ser chamado por um clique da pessoa. */
  speak: (text: string, options: SpeakOptions) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
};

/**
 * Leitura em voz alta com as vozes do próprio navegador (SpeechSynthesis).
 * Não baixa nada e não envia o texto para nenhum servidor.
 *
 * Regras do projeto que este hook garante:
 * - o som só começa quando a pessoa clica (nunca sozinho);
 * - ao sair da tela, a leitura para.
 */
export function useSpeech(): Speech {
  // No servidor não dá para saber: começa como "tem" e o navegador corrige logo depois.
  const supported = useSyncExternalStore(subscribeNothing, hasSpeech, () => true);
  const voices = useSyncExternalStore(subscribeVoices, readVoices, () => NO_VOICES);
  const [status, setStatus] = useState<SpeechStatus>("parado");

  // Ao sair da tela, para a leitura.
  useEffect(() => {
    return () => {
      if (hasSpeech()) window.speechSynthesis.cancel();
    };
  }, []);

  const speak = useCallback((text: string, options: SpeakOptions) => {
    if (!hasSpeech()) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LANG;
    utterance.rate = clampRate(options.rate);
    const voice = synth.getVoices().find((item) => item.name === options.voiceName);
    if (voice) utterance.voice = voice;
    // Fim da leitura (ou erro, ou "Parar"): volta para parado.
    utterance.onend = () => setStatus("parado");
    utterance.onerror = () => setStatus("parado");
    synth.speak(utterance);
    setStatus("lendo");
  }, []);

  const pause = useCallback(() => {
    if (!hasSpeech() || !window.speechSynthesis.speaking) return;
    window.speechSynthesis.pause();
    setStatus("pausado");
  }, []);

  const resume = useCallback(() => {
    if (!hasSpeech() || !window.speechSynthesis.paused) return;
    window.speechSynthesis.resume();
    setStatus("lendo");
  }, []);

  const stop = useCallback(() => {
    if (!hasSpeech()) return;
    window.speechSynthesis.cancel();
    setStatus("parado");
  }, []);

  return { supported, voices, status, speak, pause, resume, stop };
}

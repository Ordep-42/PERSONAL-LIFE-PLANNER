/**
 * Regras da leitura em voz alta (tela Foco). Funções puras, sem tocar no navegador.
 * Origem: app do grupo (V3), que lia textos com as vozes do próprio navegador.
 */

/** Velocidade da leitura: de 0,75x a 2x, de 0,25 em 0,25. */
export const SPEECH_RATE = { min: 0.75, max: 2, step: 0.25, initial: 1 } as const;

/** Idioma usado na leitura. */
export const SPEECH_LANG = "pt-BR";

/** Uma voz do navegador, só com o que a tela precisa. */
export type SpeechVoice = { name: string; lang: string };

/** Estado da leitura. */
export type SpeechStatus = "parado" | "lendo" | "pausado";

/** Frase lida pelo leitor de tela quando o estado muda. */
export const SPEECH_STATUS_TEXT: Record<SpeechStatus, string> = {
  parado: "Leitura parada.",
  lendo: "Lendo o texto em voz alta.",
  pausado: "Leitura pausada.",
};

/** Mantém a velocidade dentro do limite. Valor inválido volta para 1x. */
export function clampRate(rate: number): number {
  if (!Number.isFinite(rate)) return SPEECH_RATE.initial;
  return Math.min(SPEECH_RATE.max, Math.max(SPEECH_RATE.min, rate));
}

/** Velocidade escrita para a pessoa ler. Ex.: 1.25 → "1,25x"; 1 → "1x". */
export function formatRate(rate: number): string {
  return `${rate.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}x`;
}

function isPortuguese(voice: SpeechVoice): boolean {
  return voice.lang.toLowerCase().startsWith("pt");
}

/** Vozes em português primeiro; dentro de cada grupo, em ordem alfabética. */
export function sortVoices(voices: readonly SpeechVoice[]): SpeechVoice[] {
  return [...voices].sort((a, b) => {
    const byLanguage = Number(isPortuguese(b)) - Number(isPortuguese(a));
    return byLanguage !== 0 ? byLanguage : a.name.localeCompare(b.name, "pt-BR");
  });
}

/** Diz se as duas listas têm as mesmas vozes, na mesma ordem. */
export function sameVoices(a: readonly SpeechVoice[], b: readonly SpeechVoice[]): boolean {
  return (
    a.length === b.length &&
    a.every((voice, index) => voice.name === b[index]?.name && voice.lang === b[index]?.lang)
  );
}

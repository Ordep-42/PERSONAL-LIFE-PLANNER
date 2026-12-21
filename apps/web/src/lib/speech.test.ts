import { describe, expect, it } from "vitest";
import { clampRate, formatRate, sameVoices, sortVoices, type SpeechVoice } from "./speech";

describe("velocidade da leitura", () => {
  it("fica entre 0,75x e 2x", () => {
    expect(clampRate(0.1)).toBe(0.75);
    expect(clampRate(3)).toBe(2);
    expect(clampRate(1.25)).toBe(1.25);
  });

  it("volta para 1x quando o valor não é um número", () => {
    expect(clampRate(Number.NaN)).toBe(1);
  });

  it("é escrita com vírgula", () => {
    expect(formatRate(1.25)).toBe("1,25x");
    expect(formatRate(1)).toBe("1x");
    expect(formatRate(0.75)).toBe("0,75x");
  });
});

describe("vozes", () => {
  const voices: SpeechVoice[] = [
    { name: "Samantha", lang: "en-US" },
    { name: "Luciana", lang: "pt-BR" },
    { name: "Alice", lang: "it-IT" },
    { name: "Joana", lang: "pt-PT" },
  ];

  it("coloca as vozes em português primeiro", () => {
    expect(sortVoices(voices).map((voice) => voice.name)).toEqual([
      "Joana",
      "Luciana",
      "Alice",
      "Samantha",
    ]);
  });

  it("compara duas listas de vozes", () => {
    expect(sameVoices(voices, [...voices])).toBe(true);
    expect(sameVoices(voices, voices.slice(1))).toBe(false);
    expect(sameVoices([], [])).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { contrastRatio, luminance, pickOnColor } from "./color";

describe("contas de cor", () => {
  it("calcula a luminância do preto e do branco", () => {
    expect(luminance("#000000")).toBe(0);
    expect(luminance("#ffffff")).toBeCloseTo(1, 5);
  });

  it("preto e branco têm contraste 21", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 1);
    expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 1);
  });

  it("o verde-floresta do grupo aceita texto branco", () => {
    expect(contrastRatio("#31563c", "#ffffff")).toBeGreaterThan(4.5);
    expect(pickOnColor("#31563c")).toBe("#ffffff");
  });

  it("uma cor clara pede texto escuro", () => {
    expect(pickOnColor("#e9f1e9")).toBe("#141b17");
  });
});

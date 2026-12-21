import { describe, expect, it } from "vitest";
import { ALL_PALETTES, DISPLAY_MODES, GROUP_PALETTES, PALETTES } from "./display-modes";
import {
  MODE_CATALOG,
  PALETTE_CATALOG,
  getModeChanges,
  getModeSwatch,
  getPaletteNote,
  paletteHexText,
} from "./display-catalog";

describe("catálogo de modos e paletas", () => {
  it("tem os 5 modos, as 4 paletas do protótipo e as 5 do grupo", () => {
    for (const mode of DISPLAY_MODES) expect(MODE_CATALOG[mode].id).toBe(mode);
    expect(PALETTES).toHaveLength(4);
    expect(GROUP_PALETTES).toHaveLength(5);
    for (const palette of ALL_PALETTES) expect(PALETTE_CATALOG[palette].id).toBe(palette);
  });

  it("as paletas do grupo têm amostra clara e escura", () => {
    expect(getModeSwatch("calmo", "floresta").accent).toBe("#31563C");
    expect(getModeSwatch("calmo", "floresta", true).bg).toBe("#141B17");
    expect(getModeSwatch("calmo", "padrao", true).bg).toBe("#EDEDED");
    expect(getModeChanges("calmo", "floresta")[0]?.text).toContain("app do grupo");
  });

  it("cada modo explica 5 coisas que mudam", () => {
    for (const mode of DISPLAY_MODES) expect(MODE_CATALOG[mode].changes).toHaveLength(5);
  });

  it("mostra os códigos da paleta sem o #", () => {
    expect(paletteHexText("padrao")).toBe("EDEDED · 141414 · DCF56E");
    expect(paletteHexText("marinho")).toBe("F1F2EE · 173A5E · D62839");
  });

  it("o chip diz a paleta ativa só no modo Calmo", () => {
    expect(getPaletteNote("calmo", "noturno")).toBe("Paleta ativa: Noturno");
    expect(getPaletteNote("tdah", "noturno")).toBe("Modo TDAH: cores próprias");
  });

  it("o cartão do Calmo acompanha a paleta; os outros modos não", () => {
    expect(getModeSwatch("calmo", "noturno").bg).toBe("#141A17");
    expect(getModeSwatch("foco", "noturno").bg).toBe("#161E20");
  });

  it("no Calmo com outra paleta, a linha Cores descreve a paleta", () => {
    const changes = getModeChanges("calmo", "grafite");
    expect(changes[0]?.text).toContain("Paleta Grafite");
    expect(changes).toHaveLength(5);
    expect(getModeChanges("calmo", "padrao")[0]?.text).toContain("Cinza claro");
    expect(getModeChanges("foco", "grafite")[0]?.text).toContain("Fundo escuro");
  });
});

import { describe, expect, it } from "vitest";
import {
  addTag,
  fileExtension,
  fileTypeLabel,
  filesSummary,
  filterFilesByFolder,
  formatIsoDateBR,
  isPdfFile,
  isValidLinkUrl,
  normalizeTag,
  safeFileName,
  storedFileType,
  todayIso,
} from "./library-files";

describe("todayIso", () => {
  it("usa o fuso de São Paulo, não o UTC", () => {
    // 02h00 em UTC do dia 22 ainda é 23h00 do dia 21 em São Paulo.
    expect(todayIso(new Date("2026-12-22T02:00:00Z"))).toBe("2026-12-21");
    expect(todayIso(new Date("2026-12-22T15:00:00Z"))).toBe("2026-12-22");
  });
});

describe("formatIsoDateBR", () => {
  it("escreve a data no formato brasileiro", () => {
    expect(formatIsoDateBR("2026-12-21")).toBe("21/12/2026");
  });
  it("devolve o texto quando não é uma data", () => {
    expect(formatIsoDateBR("ontem")).toBe("ontem");
  });
});

describe("isValidLinkUrl", () => {
  it("aceita http e https", () => {
    expect(isValidLinkUrl("https://exemplo.org/artigo.pdf")).toBe(true);
    expect(isValidLinkUrl("  http://exemplo.org  ")).toBe(true);
  });
  it("recusa o que não começa com http:// ou https://", () => {
    expect(isValidLinkUrl("exemplo.org")).toBe(false);
    expect(isValidLinkUrl("javascript:alert(1)")).toBe(false);
    expect(isValidLinkUrl("ftp://exemplo.org")).toBe(false);
    expect(isValidLinkUrl("https://")).toBe(false);
    expect(isValidLinkUrl("")).toBe(false);
  });
});

describe("tipo do arquivo", () => {
  it("lê a extensão", () => {
    expect(fileExtension("Aula 1.PDF")).toBe("pdf");
    expect(fileExtension("sem-extensao")).toBe("");
    expect(fileExtension(".oculto")).toBe("");
  });
  it("reconhece PDF pelo tipo ou pelo nome", () => {
    expect(isPdfFile({ name: "a.bin", type: "application/pdf", source: "arquivo" })).toBe(true);
    expect(isPdfFile({ name: "a.pdf", type: "", source: "arquivo" })).toBe(true);
    expect(isPdfFile({ name: "a.docx", type: "application/msword", source: "arquivo" })).toBe(
      false,
    );
    expect(isPdfFile({ name: "artigo.pdf", type: "LINK", source: "link" })).toBe(false);
  });
  it("escreve o tipo para a pessoa ler", () => {
    expect(fileTypeLabel({ name: "a.pdf", type: "application/pdf", source: "arquivo" })).toBe(
      "PDF",
    );
    expect(fileTypeLabel({ name: "notas.docx", type: "x", source: "arquivo" })).toBe("DOCX");
    expect(fileTypeLabel({ name: "sem", type: "", source: "arquivo" })).toBe("Arquivo");
    expect(fileTypeLabel({ name: "Site", type: "LINK", source: "link" })).toBe("Link");
  });
  it("guarda o tipo do navegador ou a extensão", () => {
    expect(storedFileType("a.pdf", "application/pdf")).toBe("application/pdf");
    expect(storedFileType("a.md", "")).toBe("MD");
    expect(storedFileType("a", "")).toBe("Arquivo");
  });
});

describe("pastas e etiquetas", () => {
  const files = [
    { id: "1", folder: "Geral" },
    { id: "2", folder: "Redes" },
  ];
  it("filtra por pasta", () => {
    expect(filterFilesByFolder(files, "Redes").map((file) => file.id)).toEqual(["2"]);
    expect(filterFilesByFolder(files, "")).toHaveLength(2);
  });
  it("limpa a etiqueta", () => {
    expect(normalizeTag("  #prova ")).toBe("prova");
  });
  it("não repete etiqueta", () => {
    expect(addTag(["prova"], "Prova")).toEqual(["prova"]);
    expect(addTag(["prova"], "#tcp")).toEqual(["prova", "tcp"]);
    expect(addTag(["prova"], "   ")).toEqual(["prova"]);
  });
});

describe("filesSummary", () => {
  it("conta itens e arquivos guardados", () => {
    expect(filesSummary([])).toBe("0 itens · 0 arquivos neste navegador");
    expect(filesSummary([{ source: "arquivo" }])).toBe("1 item · 1 arquivo neste navegador");
    expect(filesSummary([{ source: "arquivo" }, { source: "link" }, { source: "arquivo" }])).toBe(
      "3 itens · 2 arquivos neste navegador",
    );
  });
});

describe("safeFileName", () => {
  it("tira acentos, símbolos e a extensão", () => {
    expect(safeFileName("Relatório final (v2).pdf")).toBe("relatorio-final-v2");
  });
  it("não confunde um ponto no meio do título com extensão", () => {
    expect(safeFileName("Apostila de Redes · cap. 3")).toBe("apostila-de-redes-cap-3");
    expect(safeFileName("Resumo de TCP e UDP")).toBe("resumo-de-tcp-e-udp");
  });
  it("nunca devolve um nome vazio", () => {
    expect(safeFileName("???")).toBe("arquivo");
  });
});

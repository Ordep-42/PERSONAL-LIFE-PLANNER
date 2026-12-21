import { describe, expect, it } from "vitest";
import { initialWorkspace } from "@planner/shared/mocks/workspace";
import {
  backupFileName,
  base64ToBlob,
  blobToBase64,
  buildBackup,
  countRecords,
  isoDateInSaoPaulo,
  parseBackup,
} from "./backup";

describe("isoDateInSaoPaulo", () => {
  it("usa o dia de São Paulo, não o de UTC", () => {
    // 01h00 em UTC do dia 22 ainda é dia 21 em São Paulo (UTC-3).
    expect(isoDateInSaoPaulo(new Date("2026-12-22T01:00:00Z"))).toBe("2026-12-21");
    expect(isoDateInSaoPaulo(new Date("2026-12-22T12:00:00Z"))).toBe("2026-12-22");
  });
});

describe("backupFileName", () => {
  it("coloca a data no nome", () => {
    expect(backupFileName("2026-12-21")).toBe("personal-life-planner-backup-2026-12-21.json");
  });
});

describe("base64", () => {
  it("vai e volta sem mudar o conteúdo nem o tipo", async () => {
    const original = new Blob(["Olá, ação! çãé"], { type: "text/plain" });
    const encoded = await blobToBase64(original);
    const back = base64ToBlob(encoded, "text/plain");
    expect(back.type).toBe("text/plain");
    expect(await back.text()).toBe("Olá, ação! çãé");
  });

  it("aguenta arquivo maior que um pedaço", async () => {
    const bytes = new Uint8Array(100_000).map((_, index) => index % 256);
    const back = base64ToBlob(await blobToBase64(new Blob([bytes])), "");
    expect(new Uint8Array(await back.arrayBuffer())).toEqual(bytes);
  });

  it("escreve 'oi' como b2k=", async () => {
    expect(await blobToBase64(new Blob(["oi"]))).toBe("b2k=");
  });
});

describe("buildBackup e parseBackup", () => {
  const backup = buildBackup(
    initialWorkspace,
    [{ id: "f1", type: "text/plain", data: "b2k=" }],
    "2026-12-21T10:00:00.000Z",
  );

  it("o que é exportado é aceito na importação", () => {
    const parsed = parseBackup(JSON.stringify(backup));
    expect(parsed).toEqual({ ok: true, backup });
  });

  it("recusa texto que não é JSON", () => {
    const parsed = parseBackup("isto não é json");
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.message).toContain("não é um JSON válido");
  });

  it("recusa JSON de outro formato, como o backup da versão 3 do grupo", () => {
    const old = { format: "personal-life-planner-backup", version: 3, state: {}, files: [] };
    const parsed = parseBackup(JSON.stringify(old));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.message).toContain("Nada foi alterado");
  });

  it("recusa backup com dado fora do formato", () => {
    const broken = { ...backup, data: { ...backup.data, tasks: [{ id: 1 }] } };
    expect(parseBackup(JSON.stringify(broken)).ok).toBe(false);
  });
});

describe("countRecords", () => {
  it("soma os registros de todas as listas", () => {
    // 5 tarefas + 2 lembretes + 1 automação + 1 meta + 2 sessões. A pasta "Geral" não conta.
    expect(countRecords(initialWorkspace)).toBe(11);
  });
});

import { describe, expect, it } from "vitest";
import { initialWorkspace } from "@planner/shared/mocks/workspace";
import type { WorkspaceData } from "@planner/shared/schemas/workspace";
import { normalizeText, resultCountText, searchWorkspace } from "./search";

const pages = [
  { label: "Calendário", href: "/calendario" },
  { label: "Hábitos e objetivos", href: "/habitos" },
];

const data: WorkspaceData = {
  ...initialWorkspace,
  events: [
    {
      id: "e1",
      title: "Reunião de orientação",
      description: "Levar o capítulo impresso",
      date: "2026-12-22",
      start: "14:00",
      end: "15:00",
      location: "Sala 12",
      kind: "Reunião",
    },
  ],
  projects: [
    {
      id: "p1",
      name: "Artigo do congresso",
      description: "",
      status: "Em andamento",
      deadline: "2027-01-10",
      progress: 15,
    },
  ],
  notes: [
    {
      id: "n1",
      title: "Fichamento",
      body: "Camada de transporte",
      notebook: "Redes",
      tag: "",
      updatedAt: "2026-12-19",
    },
  ],
  files: [
    {
      id: "f1",
      name: "Apostila.pdf",
      type: "application/pdf",
      size: 1024,
      addedAt: "2026-12-19",
      tags: ["redes"],
      folder: "Geral",
      source: "arquivo",
    },
  ],
};

describe("busca em tudo", () => {
  it("tira acentos e maiúsculas", () => {
    expect(normalizeText("  Dissertação ")).toBe("dissertacao");
  });

  it("texto vazio não devolve nada", () => {
    expect(searchWorkspace(data, "   ", pages)).toEqual([]);
  });

  it("acha sem acento e sem maiúscula", () => {
    const results = searchWorkspace(data, "ORIENTACAO", pages);
    expect(results.map((r) => r.id)).toEqual(["evento-e1", "lembrete-rm-1"]);
    expect(results[0]).toMatchObject({
      type: "Evento",
      href: "/calendario",
      detail: "22/12, 14h00 · Sala 12 · Reunião",
    });
    expect(results[1]?.detail).toBe("22/12 às 14h00");
  });

  it("acha telas pelo nome, e elas vêm primeiro", () => {
    const results = searchWorkspace(data, "habitos", pages);
    expect(results[0]).toEqual({
      id: "tela-/habitos",
      type: "Tela",
      title: "Hábitos e objetivos",
      detail: "",
      href: "/habitos",
    });
  });

  it("procura também na descrição, nas etiquetas, no corpo da nota e na pasta", () => {
    expect(searchWorkspace(data, "capitulo impresso").map((r) => r.id)).toEqual(["evento-e1"]);
    expect(searchWorkspace(data, "exercicios").map((r) => r.id)).toEqual(["tarefa-pt-2"]);
    expect(searchWorkspace(data, "camada de transporte").map((r) => r.id)).toEqual([
      "nota-n1",
      "sessao-ss-1",
    ]);
    expect(searchWorkspace(data, "apostila").map((r) => r.href)).toEqual(["/biblioteca"]);
  });

  it("com várias palavras, o registro precisa ter todas", () => {
    expect(searchWorkspace(data, "lista redes").map((r) => r.id)).toEqual(["tarefa-pt-2"]);
    expect(searchWorkspace(data, "lista congresso")).toEqual([]);
  });

  it("captura da caixa de entrada leva para a Caixa de entrada", () => {
    const [result] = searchWorkspace(data, "edital");
    expect(result).toMatchObject({ type: "Caixa de entrada", href: "/tarefas/caixa-de-entrada" });
  });

  it("cada tipo leva para a tela onde o registro mora", () => {
    expect(searchWorkspace(data, "artigo do congresso")[0]?.href).toBe("/projetos");
    expect(searchWorkspace(data, "12 artigos")[0]).toMatchObject({
      type: "Meta",
      href: "/habitos",
    });
    expect(searchWorkspace(data, "seção 2.3").map((r) => r.href)).toContain("/academico/sessoes");
  });

  it("respeita o limite de resultados", () => {
    const many: WorkspaceData = {
      ...data,
      reminders: Array.from({ length: 40 }, (_, index) => ({
        id: `r${index}`,
        title: `Tomar remédio ${index}`,
        due: "2026-12-22T08:00",
        done: false,
        notified: false,
      })),
    };
    expect(searchWorkspace(many, "remedio")).toHaveLength(30);
    expect(searchWorkspace(many, "remedio", [], 5)).toHaveLength(5);
  });

  it("escreve a contagem", () => {
    expect(resultCountText(0)).toBe("Nenhum resultado");
    expect(resultCountText(1)).toBe("1 resultado");
    expect(resultCountText(12)).toBe("12 resultados");
  });
});

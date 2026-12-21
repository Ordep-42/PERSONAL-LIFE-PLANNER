import { describe, expect, it } from "vitest";
import { initialWorkspace } from "@planner/shared/mocks/workspace";
import type { WorkspaceData } from "@planner/shared/schemas/workspace";
import { LOCAL_ASSISTANT_HELP, answerLocally, weekdayIndex } from "./local-assistant";

const TODAY = "2026-12-21"; // segunda-feira

function withData(patch: Partial<WorkspaceData>): WorkspaceData {
  return { ...initialWorkspace, ...patch };
}

describe("weekdayIndex", () => {
  it("conta a semana de segunda (0) a domingo (6)", () => {
    expect(weekdayIndex("2026-12-21")).toBe(0);
    expect(weekdayIndex("2026-12-20")).toBe(6);
    expect(weekdayIndex("2026-12-23")).toBe(2);
  });
});

describe("answerLocally", () => {
  it("lista as tarefas pendentes com prioridade e data", () => {
    const answer = answerLocally(initialWorkspace, "Quais tarefas estão pendentes?", TODAY);
    expect(answer).toContain("Você tem 4 tarefas pendentes");
    expect(answer).toContain("Enviar o capítulo 2 para a orientadora (prioridade alta, 21/12)");
    // A tarefa já concluída não entra.
    expect(answer).not.toContain("Renovar o livro na biblioteca");
  });

  it("usa o singular quando há uma tarefa só", () => {
    const one = withData({ tasks: initialWorkspace.tasks.slice(0, 1) });
    expect(answerLocally(one, "tarefa", TODAY)).toContain("Você tem 1 tarefa pendente:");
  });

  it("diz quando não há tarefa pendente", () => {
    expect(answerLocally(withData({ tasks: [] }), "minhas prioridades", TODAY)).toBe(
      "Você não tem tarefa pendente.",
    );
  });

  it("mostra só os compromissos de hoje em diante, em ordem", () => {
    const data = withData({
      events: [
        {
          id: "e2",
          title: "Banca",
          description: "",
          date: "2026-12-23",
          start: "09:00",
          end: "10:00",
          location: "",
          kind: "Reunião",
        },
        {
          id: "e1",
          title: "Orientação",
          description: "",
          date: "2026-12-22",
          start: "14:00",
          end: "15:00",
          location: "",
          kind: "Reunião",
        },
        {
          id: "e0",
          title: "Evento antigo",
          description: "",
          date: "2026-12-01",
          start: "08:00",
          end: "09:00",
          location: "",
          kind: "Aula",
        },
      ],
    });
    expect(answerLocally(data, "Qual é a minha agenda?", TODAY)).toBe(
      "Próximos compromissos: Orientação, 22/12 às 14h00; Banca, 23/12 às 09h00.",
    );
  });

  it("diz quando não há compromisso", () => {
    expect(answerLocally(initialWorkspace, "compromissos", TODAY)).toBe(
      "Você não tem compromisso futuro cadastrado no Calendário.",
    );
  });

  it("mostra o progresso dos projetos", () => {
    const data = withData({
      projects: [
        {
          id: "p1",
          name: "Artigo",
          description: "",
          status: "Em andamento",
          deadline: "2027-01-10",
          progress: 35,
        },
      ],
    });
    expect(answerLocally(data, "Como estão os projetos?", TODAY)).toBe("Projetos: Artigo: 35%.");
  });

  it("soma os minutos das sessões de estudo", () => {
    expect(answerLocally(initialWorkspace, "Quanto estudo eu registrei?", TODAY)).toBe(
      "Você registrou 2 sessões de estudo, com 95 minutos no total. 1 ainda está planejada.",
    );
  });

  it("olha a marcação do dia de hoje nos hábitos, com ou sem acento na pergunta", () => {
    const data = withData({
      habits: [
        {
          id: "h1",
          name: "Beber água",
          frequency: "diario",
          checks: [true, false, false, false, false, false, false],
        },
        {
          id: "h2",
          name: "Alongar",
          frequency: "diario",
          checks: [false, true, false, false, false, false, false],
        },
      ],
    });
    const expected = "Hábitos de hoje: Beber água: feito hoje; Alongar: ainda não feito hoje.";
    expect(answerLocally(data, "Como estão meus hábitos?", TODAY)).toBe(expected);
    expect(answerLocally(data, "habitos", TODAY)).toBe(expected);
  });

  it("explica o que sabe responder quando não reconhece o assunto", () => {
    expect(answerLocally(initialWorkspace, "Qual é a capital da França?", TODAY)).toBe(
      LOCAL_ASSISTANT_HELP,
    );
  });
});

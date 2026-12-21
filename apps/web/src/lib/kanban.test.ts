import { describe, expect, it } from "vitest";
import { dissertationBoard, dissertationProject } from "@planner/shared/mocks/kanban";
import { cycleProgress, findColumnId, formatEstimate, moveTask } from "./kanban";

const board = { a: ["t1", "t2"], b: ["t3"], c: [] as string[] };

describe("quadro de projetos", () => {
  it("acha a coluna de uma tarefa ou da própria coluna", () => {
    expect(findColumnId(board, "t3")).toBe("b");
    expect(findColumnId(board, "c")).toBe("c");
    expect(findColumnId(board, "nao-existe")).toBeNull();
  });

  it("move para outra coluna, na posição do cartão de destino", () => {
    expect(moveTask(board, "t1", "t3")).toEqual({ a: ["t2"], b: ["t1", "t3"], c: [] });
  });

  it("move para o fim de uma coluna vazia", () => {
    expect(moveTask(board, "t3", "c")).toEqual({ a: ["t1", "t2"], b: [], c: ["t3"] });
  });

  it("reordena dentro da mesma coluna", () => {
    expect(moveTask(board, "t1", "t2")).toEqual({ a: ["t2", "t1"], b: ["t3"], c: [] });
  });

  it("não muda nada quando solta no mesmo lugar", () => {
    expect(moveTask(board, "t1", "t1")).toBe(board);
    expect(moveTask(board, "t1", "a")).toBe(board);
  });

  it("não altera o quadro original", () => {
    moveTask(board, "t1", "t3");
    expect(board.a).toEqual(["t1", "t2"]);
  });
});

describe("progresso do ciclo", () => {
  it("os dados de exemplo dão 6 de 11 (55%), como no protótipo", () => {
    expect(cycleProgress(dissertationBoard, dissertationProject.columns)).toEqual({
      done: 6,
      total: 11,
      percent: 55,
    });
  });

  it("mover um cartão para Feito aumenta o total concluído", () => {
    const next = moveTask(dissertationBoard, "t03", "feito");
    expect(cycleProgress(next, dissertationProject.columns).done).toBe(7);
  });
});

describe("estimativa", () => {
  it("escreve no singular e no plural", () => {
    expect(formatEstimate(1)).toBe("1 pomodoro");
    expect(formatEstimate(3)).toBe("3 pomodoros");
    expect(formatEstimate(null)).toBe("—");
  });
});

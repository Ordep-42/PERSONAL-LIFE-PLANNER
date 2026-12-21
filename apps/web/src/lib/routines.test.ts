import { describe, expect, it } from "vitest";
import { routines } from "@planner/shared/mocks/routines";
import {
  describeRecurrence,
  formatOccurrence,
  localNowInSaoPaulo,
  nextOccurrence,
  type LocalNow,
} from "./routines";

// Domingo, 20/12/2026, 14h39 (o momento do protótipo).
const now: LocalNow = { year: 2026, month: 12, day: 20, weekday: 6, minutes: 14 * 60 + 39 };

describe("frase da repetição", () => {
  it("escreve como no protótipo", () => {
    expect(routines.map(describeRecurrence)).toEqual([
      "Toda quarta, 19h00",
      "Todo domingo, 18h00",
      "Todo mês, dia 5, 09h00",
      "Toda sexta, 17h00",
    ]);
  });

  it("dia útil", () => {
    expect(describeRecurrence({ repeat: "dia-util", weekday: null, time: "08:30" })).toBe(
      "Todo dia útil, 08h30",
    );
  });
});

describe("próxima vez", () => {
  it("dá as mesmas datas do protótipo", () => {
    const texts = routines.map((routine) => formatOccurrence(nextOccurrence(routine, now)));
    expect(texts).toEqual(["quarta, 23/12", "domingo, 20/12", "terça, 05/01", "sexta, 25/12"]);
  });

  it("semanal no mesmo dia, com a hora já passada, vai para a outra semana", () => {
    const next = nextOccurrence({ repeat: "semanal", weekday: 6, time: "09:00" }, now);
    expect(formatOccurrence(next)).toBe("domingo, 27/12");
  });

  it("dia útil pula o fim de semana", () => {
    const next = nextOccurrence({ repeat: "dia-util", weekday: null, time: "09:00" }, now);
    expect(formatOccurrence(next)).toBe("segunda, 21/12");
  });

  it("mensal antes do dia 5 fica no mesmo mês", () => {
    const early: LocalNow = { year: 2027, month: 1, day: 2, weekday: 5, minutes: 600 };
    const next = nextOccurrence({ repeat: "mensal-dia-5", weekday: null, time: "09:00" }, early);
    expect(formatOccurrence(next)).toBe("terça, 05/01");
  });
});

describe("agora no fuso de São Paulo", () => {
  it("usa o dia e a hora de São Paulo, não os do servidor", () => {
    // 01h00 UTC de segunda, 21/12 = 22h00 de domingo, 20/12 em São Paulo.
    expect(localNowInSaoPaulo(new Date("2026-12-21T01:00:00Z"))).toEqual({
      year: 2026,
      month: 12,
      day: 20,
      weekday: 6,
      minutes: 22 * 60,
    });
  });
});

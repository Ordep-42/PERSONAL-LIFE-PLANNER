import { describe, expect, it } from "vitest";
import {
  GRID_HEIGHT,
  buildMonthCells,
  eventBox,
  formatClockBR,
  hourMarks,
  isHappeningNow,
  isShortEvent,
  nowLineTop,
  timeToMinutes,
} from "./calendar";

describe("posição dos eventos na grade da semana", () => {
  it("converte hora em minutos", () => {
    expect(timeToMinutes("07:00")).toBe(420);
    expect(timeToMinutes("14:39")).toBe(879);
  });

  it("a grade tem 616px (14 horas de 44px)", () => {
    expect(GRID_HEIGHT).toBe(616);
  });

  it("um evento às 07h começa no topo", () => {
    expect(eventBox("07:00", "08:00")).toEqual({ top: 0, height: 40 });
  });

  it("Trabalho, das 08h às 17h: começa em 44px e tem 392px", () => {
    expect(eventBox("08:00", "17:00")).toEqual({ top: 44, height: 392 });
  });

  it("meia hora vale 22px", () => {
    expect(eventBox("19:00", "20:30")).toEqual({ top: 528, height: 62 });
  });

  it("eventos com menos de 1h24 são curtos", () => {
    expect(isShortEvent("19:00", "20:00")).toBe(true);
    expect(isShortEvent("19:00", "20:23")).toBe(true);
    expect(isShortEvent("19:00", "20:24")).toBe(false);
    expect(isShortEvent("10:00", "11:30")).toBe(false);
  });

  it("mostra 14 linhas de hora, de 07h a 20h", () => {
    const marks = hourMarks();
    expect(marks).toHaveLength(14);
    expect(marks[0]).toEqual({ label: "07h", top: 0 });
    expect(marks[13]).toEqual({ label: "20h", top: 572 });
  });
});

describe("linha do agora", () => {
  it("14h39 fica a 336,6px do topo", () => {
    expect(nowLineTop("14:39")).toBeCloseTo(336.6, 5);
  });

  it("some quando a hora está fora da grade", () => {
    expect(nowLineTop("06:59")).toBeNull();
    expect(nowLineTop("21:01")).toBeNull();
  });

  it("sabe se um evento está acontecendo agora", () => {
    const event = { date: "2026-12-20", start: "14:00", end: "16:00" };
    expect(isHappeningNow(event, { date: "2026-12-20", time: "14:39" })).toBe(true);
    expect(isHappeningNow(event, { date: "2026-12-20", time: "16:00" })).toBe(false);
    expect(isHappeningNow(event, { date: "2026-12-19", time: "14:39" })).toBe(false);
  });

  it("escreve a hora no formato brasileiro", () => {
    expect(formatClockBR("14:39")).toBe("14h39");
  });
});

describe("visão Mês", () => {
  it("dezembro de 2026 começa na terça: 1 espaço vazio antes do dia 1", () => {
    const cells = buildMonthCells(2026, 12);
    expect(cells[0]).toBeNull();
    expect(cells[1]).toBe(1);
    expect(cells).toHaveLength(35);
    expect(cells.filter((cell) => cell !== null)).toHaveLength(31);
  });

  it("fevereiro de 2027 começa na segunda e tem 28 dias: 4 semanas exatas", () => {
    const cells = buildMonthCells(2027, 2);
    expect(cells[0]).toBe(1);
    expect(cells).toHaveLength(28);
  });
});

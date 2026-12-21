import { describe, expect, it } from "vitest";
import {
  GRID_HEIGHT,
  buildAgendaDays,
  countEventsByMonth,
  eventCountText,
  formatDayLabelBR,
  formatShortDateBR,
  isInMonth,
  layoutDayEvents,
  monthName,
  shiftMonth,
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

describe("calendário · mês, ano e agenda", () => {
  it("evento fora da grade é cortado na borda (antes das 07h e depois das 21h)", () => {
    expect(eventBox("05:00", "08:00")).toEqual({ top: 0, height: 40 });
    expect(eventBox("20:00", "23:00")).toEqual({ top: 572, height: 40 });
    // Todo fora da grade: ocupa a última meia hora.
    expect(eventBox("22:00", "23:00")).toEqual({ top: 594, height: 18 });
  });

  it("escreve o nome do mês", () => {
    expect(monthName({ year: 2026, month: 12 })).toBe("Dezembro de 2026");
    expect(monthName({ year: 2027, month: 3 })).toBe("Março de 2027");
  });

  it("anda de um mês para o outro, trocando de ano quando precisa", () => {
    expect(shiftMonth({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftMonth({ year: 2027, month: 1 }, -1)).toEqual({ year: 2026, month: 12 });
    expect(shiftMonth({ year: 2026, month: 6 }, -18)).toEqual({ year: 2024, month: 12 });
  });

  it("escreve datas no formato brasileiro", () => {
    expect(formatShortDateBR("2026-12-05")).toBe("05/12");
    expect(formatDayLabelBR("2026-12-21")).toBe("Segunda-feira, 21 de dezembro");
    expect(formatDayLabelBR("2026-12-20")).toBe("Domingo, 20 de dezembro");
  });

  it("sabe se uma data cai no mês", () => {
    expect(isInMonth("2026-12-31", { year: 2026, month: 12 })).toBe(true);
    expect(isInMonth("2027-12-31", { year: 2026, month: 12 })).toBe(false);
  });

  it("conta os eventos de cada mês do ano", () => {
    const counts = countEventsByMonth(
      ["2026-12-14", "2026-12-20", "2026-01-03", "2027-01-03"],
      2026,
    );
    expect(counts).toHaveLength(12);
    expect(counts[0]).toBe(1);
    expect(counts[11]).toBe(2);
    expect(counts[5]).toBe(0);
  });

  it("escreve a contagem de eventos", () => {
    expect(eventCountText(0)).toBe("Nenhum evento");
    expect(eventCountText(1)).toBe("1 evento");
    expect(eventCountText(4)).toBe("4 eventos");
  });

  it("evento que começa durante outro ganha recuo", () => {
    const layout = layoutDayEvents([
      { id: "b", start: "10:00", end: "11:00" },
      { id: "a", start: "08:00", end: "17:00" },
      { id: "c", start: "17:00", end: "18:00" },
    ]);
    expect(layout.map((item) => [item.event.id, item.indent])).toEqual([
      ["a", 0],
      ["b", 1],
      ["c", 0],
    ]);
  });

  it("monta a agenda do mês só com os dias que têm algo, em ordem", () => {
    const days = buildAgendaDays(
      { year: 2026, month: 12 },
      [
        {
          id: "e2",
          date: "2026-12-22",
          title: "Orientação",
          start: "14:00",
          end: "15:00",
          detail: "",
          userCreated: true,
        },
        {
          id: "e1",
          date: "2026-12-22",
          title: "Trabalho",
          start: "08:00",
          end: "17:00",
          detail: "",
          userCreated: false,
        },
        {
          id: "e3",
          date: "2027-01-05",
          title: "Outro mês",
          start: "08:00",
          end: "09:00",
          detail: "",
          userCreated: true,
        },
      ],
      [{ id: "t1", title: "Lista 4", date: "2026-12-10" }],
    );
    expect(days.map((day) => day.date)).toEqual(["2026-12-10", "2026-12-22"]);
    expect(days[0]?.tasks).toEqual([{ id: "t1", title: "Lista 4" }]);
    expect(days[1]?.events.map((event) => event.id)).toEqual(["e1", "e2"]);
    expect(days[1]?.label).toBe("Terça-feira, 22 de dezembro");
  });
});

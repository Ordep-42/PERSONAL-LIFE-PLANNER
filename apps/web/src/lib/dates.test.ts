import { describe, expect, it } from "vitest";
import { formatClock, formatCountdown, formatLongDate, formatShortDate, formatTime } from "./dates";

describe("datas no fuso de São Paulo", () => {
  // 19/12/2026 13:05 UTC = 10:05 em São Paulo (UTC-3)
  const date = new Date("2026-12-19T13:05:00Z");

  it("formata a data por extenso", () => {
    expect(formatLongDate(date)).toBe("Sábado, 19 de dezembro");
  });

  it("formata a data curta", () => {
    expect(formatShortDate(date)).toBe("19/12");
  });

  it("formata a hora no padrão brasileiro", () => {
    expect(formatTime(date)).toBe("10h05");
    expect(formatClock(date)).toBe("10:05");
  });

  it("usa o dia de São Paulo, não o do servidor", () => {
    // 01h00 UTC do dia 20 ainda é dia 19 (22h00) em São Paulo.
    expect(formatShortDate(new Date("2026-12-20T01:00:00Z"))).toBe("19/12");
  });
});

describe("formatCountdown", () => {
  it("mostra minutos e segundos com dois dígitos", () => {
    expect(formatCountdown(18 * 60 + 42)).toBe("18:42");
    expect(formatCountdown(5)).toBe("00:05");
  });

  it("nunca mostra tempo negativo", () => {
    expect(formatCountdown(-10)).toBe("00:00");
  });
});

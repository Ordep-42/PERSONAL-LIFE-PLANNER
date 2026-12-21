import { describe, expect, it } from "vitest";
import type { Reminder } from "@planner/shared/schemas/workspace";
import {
  buildReminder,
  formatDue,
  localDateTimeInSaoPaulo,
  pendingReminders,
  remindersToNotify,
} from "./reminders";

function reminder(patch: Partial<Reminder>): Reminder {
  return {
    id: "r",
    title: "Lembrete",
    due: "2026-12-22T14:00",
    done: false,
    notified: false,
    ...patch,
  };
}

describe("localDateTimeInSaoPaulo", () => {
  it("escreve data e hora no fuso de São Paulo", () => {
    expect(localDateTimeInSaoPaulo(new Date("2026-12-22T02:05:00Z"))).toBe("2026-12-21T23:05");
  });
});

describe("formatDue", () => {
  it("usa o formato brasileiro", () => {
    expect(formatDue("2026-12-22T14:00")).toBe("22/12/2026 · 14h00");
  });
});

describe("pendingReminders", () => {
  it("tira os feitos e ordena pelo mais próximo", () => {
    const list = [
      reminder({ id: "b", due: "2026-12-28T09:00" }),
      reminder({ id: "feito", done: true }),
      reminder({ id: "a", due: "2026-12-22T14:00" }),
    ];
    expect(pendingReminders(list).map((r) => r.id)).toEqual(["a", "b"]);
  });
});

describe("remindersToNotify", () => {
  const list = [
    reminder({ id: "venceu", due: "2026-12-21T09:00" }),
    reminder({ id: "agora", due: "2026-12-21T10:00" }),
    reminder({ id: "futuro", due: "2026-12-21T10:01" }),
    reminder({ id: "ja-avisado", due: "2026-12-20T09:00", notified: true }),
    reminder({ id: "feito", due: "2026-12-20T09:00", done: true }),
  ];
  it("pega só os vencidos, pendentes e ainda não avisados", () => {
    expect(remindersToNotify(list, "2026-12-21T10:00").map((r) => r.id)).toEqual([
      "venceu",
      "agora",
    ]);
  });
});

describe("buildReminder", () => {
  it("monta o lembrete", () => {
    expect(
      buildReminder({ title: " Reunião ", date: "2026-12-22", time: "14:00" }, "rm-9"),
    ).toEqual({
      ok: true,
      reminder: reminder({ id: "rm-9", title: "Reunião" }),
    });
  });
  it("mostra o erro de cada campo", () => {
    const result = buildReminder({ title: "", date: "", time: "" }, "rm-9");
    expect(result).toEqual({
      ok: false,
      errors: { title: "Escreva o título.", date: "Escolha a data.", time: "Escolha o horário." },
    });
  });
});

import { describe, expect, it } from "vitest";
import {
  createFocusTimer,
  getFocusProgress,
  getSecondsLeft,
  pauseFocus,
  resetFocus,
  setFocusDuration,
  startFocus,
  tickFocus,
} from "./focus-timer";

const T0 = 1_000_000; // uma "hora de agora" qualquer, em milissegundos

describe("cronômetro de foco", () => {
  it("começa pausado, com o tempo cheio", () => {
    const timer = createFocusTimer(25 * 60);
    expect(timer.status).toBe("pausado");
    expect(getSecondsLeft(timer, T0)).toBe(1500);
  });

  it("pode começar no meio do bloco (18:42 de 25:00)", () => {
    const timer = createFocusTimer(1500, 1122);
    expect(getSecondsLeft(timer, T0)).toBe(1122);
    expect(getFocusProgress(timer, T0)).toBeCloseTo(1 - 1122 / 1500);
  });

  it("conta o tempo pela hora do fim, não por segundos somados", () => {
    const running = startFocus(createFocusTimer(1500), T0);
    expect(running.status).toBe("em-foco");
    expect(getSecondsLeft(running, T0 + 10_000)).toBe(1490);
    // A aba ficou 10 minutos em segundo plano: o tempo continua certo.
    expect(getSecondsLeft(running, T0 + 600_000)).toBe(900);
  });

  it("pausa guardando quanto faltava e continua de onde parou", () => {
    const running = startFocus(createFocusTimer(1500), T0);
    const paused = pauseFocus(running, T0 + 60_000);
    expect(paused.status).toBe("pausado");
    expect(paused.remainingSeconds).toBe(1440);
    // Uma hora depois, pausado, o tempo não mudou.
    expect(getSecondsLeft(paused, T0 + 3_600_000)).toBe(1440);
    const again = startFocus(paused, T0 + 3_600_000);
    expect(getSecondsLeft(again, T0 + 3_600_000 + 40_000)).toBe(1400);
  });

  it("termina o bloco quando a hora do fim passa", () => {
    const running = startFocus(createFocusTimer(15 * 60), T0);
    expect(tickFocus(running, T0 + 899_000)).toBe(running); // ainda não terminou: mesmo objeto
    const done = tickFocus(running, T0 + 900_000);
    expect(done.status).toBe("concluido");
    expect(getSecondsLeft(done, T0 + 999_999)).toBe(0);
    expect(getFocusProgress(done, T0)).toBe(1);
  });

  it("nunca mostra tempo negativo", () => {
    const running = startFocus(createFocusTimer(60), T0);
    expect(getSecondsLeft(running, T0 + 500_000)).toBe(0);
  });

  it("recomeçar volta para o tempo cheio e para o cronômetro", () => {
    const running = startFocus(createFocusTimer(1500, 1122), T0);
    const reset = resetFocus(running);
    expect(reset.status).toBe("pausado");
    expect(getSecondsLeft(reset, T0)).toBe(1500);
  });

  it("começar depois de concluído inicia um bloco novo", () => {
    const done = tickFocus(startFocus(createFocusTimer(60), T0), T0 + 60_000);
    const again = startFocus(done, T0 + 70_000);
    expect(again.status).toBe("em-foco");
    expect(getSecondsLeft(again, T0 + 70_000)).toBe(60);
  });

  it("trocar a duração para o cronômetro", () => {
    const timer = setFocusDuration(45);
    expect(timer.status).toBe("pausado");
    expect(timer.totalSeconds).toBe(2700);
    expect(getSecondsLeft(timer, T0)).toBe(2700);
  });
});

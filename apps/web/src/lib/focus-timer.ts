/**
 * Lógica do cronômetro de foco. Funções puras: recebem o estado e a hora atual
 * (`now`, em milissegundos) e devolvem um estado novo. Nada aqui lê o relógio sozinho.
 *
 * Por que guardar `endsAt` (a hora em que o bloco termina) em vez de "descontar 1 por segundo":
 * quando a aba fica em segundo plano, o navegador atrasa os temporizadores. Com `endsAt`,
 * o tempo que falta é sempre "hora do fim menos hora de agora", então nunca atrasa.
 */

export type FocusStatus = "pausado" | "em-foco" | "concluido";

export type FocusTimerState = {
  status: FocusStatus;
  /** Duração total do bloco, em segundos. */
  totalSeconds: number;
  /** Quanto faltava da última vez que o cronômetro parou, em segundos. */
  remainingSeconds: number;
  /** Hora (em ms) em que o bloco termina. Só existe enquanto está rodando. */
  endsAt: number | null;
};

/** Cria um cronômetro pausado. `remainingSeconds` permite começar no meio (ex.: 18:42 de 25:00). */
export function createFocusTimer(
  totalSeconds: number,
  remainingSeconds = totalSeconds,
): FocusTimerState {
  const total = Math.max(1, Math.floor(totalSeconds));
  const remaining = Math.min(total, Math.max(0, Math.floor(remainingSeconds)));
  return {
    status: remaining === 0 ? "concluido" : "pausado",
    totalSeconds: total,
    remainingSeconds: remaining,
    endsAt: null,
  };
}

/** Quantos segundos faltam agora. Arredonda para cima: 0,4 s ainda mostra "00:01". */
export function getSecondsLeft(state: FocusTimerState, now: number): number {
  if (state.status !== "em-foco" || state.endsAt === null) return state.remainingSeconds;
  return Math.max(0, Math.ceil((state.endsAt - now) / 1000));
}

/** Começa (ou continua) o bloco. Se o bloco já tinha terminado, começa um novo do início. */
export function startFocus(state: FocusTimerState, now: number): FocusTimerState {
  if (state.status === "em-foco") return state;
  const remaining = state.remainingSeconds > 0 ? state.remainingSeconds : state.totalSeconds;
  return {
    ...state,
    status: "em-foco",
    remainingSeconds: remaining,
    endsAt: now + remaining * 1000,
  };
}

/** Pausa e guarda quanto faltava. */
export function pauseFocus(state: FocusTimerState, now: number): FocusTimerState {
  if (state.status !== "em-foco") return state;
  const left = getSecondsLeft(state, now);
  return {
    ...state,
    status: left === 0 ? "concluido" : "pausado",
    remainingSeconds: left,
    endsAt: null,
  };
}

/** "Recomeçar": para e volta para o tempo cheio. */
export function resetFocus(state: FocusTimerState): FocusTimerState {
  return { ...state, status: "pausado", remainingSeconds: state.totalSeconds, endsAt: null };
}

/** Troca a duração (15, 25 ou 45 min). Para o cronômetro, como no protótipo. */
export function setFocusDuration(minutes: number): FocusTimerState {
  return createFocusTimer(minutes * 60);
}

/**
 * Confere se o bloco terminou. É chamada de tempos em tempos enquanto a tela está aberta
 * e também quando a pessoa volta para a tela. Se nada mudou, devolve o MESMO objeto.
 */
export function tickFocus(state: FocusTimerState, now: number): FocusTimerState {
  if (state.status !== "em-foco" || state.endsAt === null) return state;
  if (now < state.endsAt) return state;
  return { ...state, status: "concluido", remainingSeconds: 0, endsAt: null };
}

/** Fração do bloco já feita, de 0 a 1 (para o anel de progresso). */
export function getFocusProgress(state: FocusTimerState, now: number): number {
  const left = getSecondsLeft(state, now);
  return Math.min(1, Math.max(0, 1 - left / state.totalSeconds));
}

/** Texto do estado, igual ao protótipo. */
export const FOCUS_STATUS_TEXT: Record<FocusStatus, string> = {
  pausado: "Pausado",
  "em-foco": "Em foco",
  concluido: "Bloco concluído · hora da pausa",
};

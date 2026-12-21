import { z } from "zod";

/**
 * Conversa com uma IA por uma API no formato "chat completions".
 *
 * Esse formato é aceito pelo Ollama (a IA que roda no servidor do grupo), no endereço
 * http://localhost:11434/v1, e por outros serviços compatíveis.
 *
 * Regra de segurança: a chave da API só existe na memória da tela enquanto ela está aberta.
 * Este arquivo não grava a chave em lugar nenhum e não a escreve em mensagens de erro.
 *
 * Origem: função `sendConfiguredAI` do app do grupo (V3).
 */

export const AI_SYSTEM_PROMPT =
  "Você é o assistente do Personal Life Planner. Responda em português do Brasil, com frases curtas e literais. Você não altera dados do aplicativo e não deve dizer que alterou.";

export type AiConfig = {
  /** Endereço base da API. Ex.: "http://localhost:11434/v1". */
  baseUrl: string;
  model: string;
  /** Chave digitada na sessão. Vazia = a chamada vai sem chave. */
  apiKey: string;
};

export type AiResult = { ok: true; text: string } | { ok: false; message: string };

/** `true` quando o texto é um endereço http ou https válido. */
export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Confere se dá para chamar a IA. Devolve a mensagem do que falta, ou `null` se está tudo certo.
 */
export function missingConfigMessage(config: Pick<AiConfig, "baseUrl" | "model">): string | null {
  const hasUrl = config.baseUrl.trim() !== "";
  const hasModel = config.model.trim() !== "";
  if (!hasUrl && !hasModel) {
    return "Falta configurar o endereço da API e o modelo em Conta e sincronização. Nenhuma resposta foi simulada.";
  }
  if (!hasUrl) {
    return "Falta configurar o endereço da API em Conta e sincronização. Nenhuma resposta foi simulada.";
  }
  if (!hasModel) {
    return "Falta configurar o modelo em Conta e sincronização. Nenhuma resposta foi simulada.";
  }
  if (!isHttpUrl(config.baseUrl)) {
    return "O endereço da API precisa começar com http:// ou https://. Corrija em Conta e sincronização.";
  }
  return null;
}

/** Monta o endereço e o pedido. O cabeçalho Authorization só existe quando há chave. */
export function buildChatRequest(
  config: AiConfig,
  prompt: string,
): { url: string; init: RequestInit & { headers: Record<string, string> } } {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const key = config.apiKey.trim();
  if (key) headers.Authorization = `Bearer ${key}`;
  return {
    url: `${config.baseUrl.trim().replace(/\/+$/, "")}/chat/completions`,
    init: {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: config.model.trim(),
        messages: [
          { role: "system", content: AI_SYSTEM_PROMPT },
          { role: "user", content: prompt },
        ],
      }),
    },
  };
}

const chatReplySchema = z.object({
  choices: z.array(z.object({ message: z.object({ content: z.string() }) })).min(1),
});

/** Tira o texto da resposta da API. `null` quando a resposta não está no formato esperado. */
export function readChatReply(payload: unknown): string | null {
  const parsed = chatReplySchema.safeParse(payload);
  if (!parsed.success) return null;
  const text = parsed.data.choices[0]?.message.content.trim() ?? "";
  return text === "" ? null : text;
}

type FetchLike = (url: string, init: RequestInit) => Promise<Response>;

/**
 * Envia a pergunta e devolve a resposta ou uma mensagem de erro literal.
 * Nunca lança erro: quem chama só precisa olhar `ok`.
 */
export async function sendChat(
  config: AiConfig,
  prompt: string,
  fetchImpl: FetchLike = (url, init) => fetch(url, init),
): Promise<AiResult> {
  const missing = missingConfigMessage(config);
  if (missing) return { ok: false, message: missing };

  const { url, init } = buildChatRequest(config, prompt);
  let response: Response;
  try {
    response = await fetchImpl(url, init);
  } catch {
    return {
      ok: false,
      message:
        "Não foi possível conectar à API. Confira o endereço, se o serviço está ligado e se ele aceita chamadas deste site (CORS).",
    };
  }

  if (!response.ok) {
    const detail =
      response.status === 401 || response.status === 403
        ? " A API recusou a chave. Confira a chave digitada."
        : response.status === 404
          ? " O endereço ou o modelo não foi encontrado."
          : "";
    return { ok: false, message: `A API respondeu com o erro HTTP ${response.status}.${detail}` };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return { ok: false, message: "A API respondeu, mas a resposta não é um JSON válido." };
  }

  const text = readChatReply(payload);
  if (text === null) {
    return { ok: false, message: "A API respondeu, mas sem um texto no formato esperado." };
  }
  return { ok: true, text };
}

import { describe, expect, it } from "vitest";
import {
  buildChatRequest,
  isHttpUrl,
  missingConfigMessage,
  readChatReply,
  sendChat,
  type AiConfig,
} from "./ai-client";

const CONFIG: AiConfig = { baseUrl: "http://localhost:11434/v1/", model: "llama3", apiKey: "" };

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("isHttpUrl", () => {
  it("aceita http e https e recusa o resto", () => {
    expect(isHttpUrl("http://localhost:11434/v1")).toBe(true);
    expect(isHttpUrl("https://api.exemplo.com/v1")).toBe(true);
    expect(isHttpUrl("localhost:11434")).toBe(false);
    expect(isHttpUrl("ftp://exemplo.com")).toBe(false);
    expect(isHttpUrl("")).toBe(false);
  });
});

describe("missingConfigMessage", () => {
  it("diz o que falta", () => {
    expect(missingConfigMessage({ baseUrl: "", model: "" })).toContain(
      "endereço da API e o modelo",
    );
    expect(missingConfigMessage({ baseUrl: "", model: "llama3" })).toContain("endereço da API");
    expect(missingConfigMessage({ baseUrl: "http://a.b/v1", model: " " })).toContain("o modelo");
    expect(missingConfigMessage({ baseUrl: "a.b/v1", model: "llama3" })).toContain("http://");
  });

  it("devolve null quando está tudo configurado", () => {
    expect(missingConfigMessage(CONFIG)).toBeNull();
  });
});

describe("buildChatRequest", () => {
  it("monta o endereço sem barra repetida e manda o modelo e a pergunta", () => {
    const { url, init } = buildChatRequest(CONFIG, "Oi");
    expect(url).toBe("http://localhost:11434/v1/chat/completions");
    expect(init.method).toBe("POST");
    const body = JSON.parse(String(init.body)) as {
      model: string;
      messages: { role: string; content: string }[];
    };
    expect(body.model).toBe("llama3");
    expect(body.messages.map((message) => message.role)).toEqual(["system", "user"]);
    expect(body.messages[1]?.content).toBe("Oi");
  });

  it("sem chave, não manda o cabeçalho Authorization", () => {
    expect(buildChatRequest(CONFIG, "Oi").init.headers).not.toHaveProperty("Authorization");
    expect(buildChatRequest({ ...CONFIG, apiKey: "   " }, "Oi").init.headers).not.toHaveProperty(
      "Authorization",
    );
  });

  it("com chave, manda Authorization: Bearer e a chave não entra no corpo nem no endereço", () => {
    const { url, init } = buildChatRequest({ ...CONFIG, apiKey: "chave-de-teste" }, "Oi");
    expect(init.headers.Authorization).toBe("Bearer chave-de-teste");
    expect(url).not.toContain("chave-de-teste");
    expect(String(init.body)).not.toContain("chave-de-teste");
  });
});

describe("readChatReply", () => {
  it("lê o texto da primeira resposta", () => {
    expect(readChatReply({ choices: [{ message: { content: " Olá. " } }] })).toBe("Olá.");
  });

  it("devolve null quando o formato não é o esperado ou o texto é vazio", () => {
    expect(readChatReply({})).toBeNull();
    expect(readChatReply({ choices: [] })).toBeNull();
    expect(readChatReply({ choices: [{ message: { content: "  " } }] })).toBeNull();
    expect(readChatReply("texto")).toBeNull();
  });
});

describe("sendChat", () => {
  it("não chama a rede quando falta configuração", async () => {
    let called = false;
    const result = await sendChat({ baseUrl: "", model: "", apiKey: "" }, "Oi", async () => {
      called = true;
      return jsonResponse({});
    });
    expect(called).toBe(false);
    expect(result.ok).toBe(false);
  });

  it("devolve o texto quando dá certo", async () => {
    const result = await sendChat(CONFIG, "Oi", async () =>
      jsonResponse({ choices: [{ message: { content: "Resposta de teste." } }] }),
    );
    expect(result).toEqual({ ok: true, text: "Resposta de teste." });
  });

  it("explica o erro HTTP sem mostrar a chave", async () => {
    const result = await sendChat({ ...CONFIG, apiKey: "chave-de-teste" }, "Oi", async () =>
      jsonResponse({ error: "no" }, 401),
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toContain("HTTP 401");
      expect(result.message).not.toContain("chave-de-teste");
    }
  });

  it("explica a falha de rede", async () => {
    const result = await sendChat(CONFIG, "Oi", async () => {
      throw new TypeError("Failed to fetch");
    });
    expect(result).toEqual({
      ok: false,
      message:
        "Não foi possível conectar à API. Confira o endereço, se o serviço está ligado e se ele aceita chamadas deste site (CORS).",
    });
  });

  it("explica quando a resposta não tem texto", async () => {
    const result = await sendChat(CONFIG, "Oi", async () => jsonResponse({ choices: [] }));
    expect(result).toEqual({
      ok: false,
      message: "A API respondeu, mas sem um texto no formato esperado.",
    });
  });
});

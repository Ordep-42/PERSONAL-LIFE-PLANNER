"use client";

import { ChevronRight } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { IntegrationSettings } from "@/modules/core/types";

export function AiConversation({
  integration,
}: {
  integration: IntegrationSettings;
}) {
  const [aiPrompt, setAiPrompt] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [aiReply, setAiReply] = useState("");
  const [aiBusy, setAiBusy] = useState(false);

  async function sendConfiguredAI() {
    if (!aiPrompt.trim()) {
      return;
    }
    if (!integration.apiBaseUrl || !integration.model) {
      setAiReply(
        "A interface está pronta, mas falta configurar URL da API e modelo em Conta e sincronização. Nenhuma resposta foi simulada.",
      );
      return;
    }
    if (!apiKey.trim()) {
      setAiReply(
        "Informe uma chave de API válida nesta sessão. Por segurança, ela não será salva no banco nem no navegador.",
      );
      return;
    }
    setAiBusy(true);
    setAiReply("");
    try {
      const response = await fetch(
        `${integration.apiBaseUrl.replace(/\/$/, "")}/chat/completions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: integration.model,
            messages: [
              {
                role: "system",
                content:
                  "Você é o assistente do Personal Life Planner. Responda em português brasileiro. Não afirme ter alterado dados.",
              },
              { role: "user", content: aiPrompt },
            ],
          }),
        },
      );
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const payload = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      setAiReply(
        payload.choices?.[0]?.message?.content ||
          "A API respondeu sem conteúdo reconhecível.",
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setAiReply(
        `Não foi possível concluir: ${message}. Verifique endpoint, CORS, modelo e disponibilidade.`,
      );
    } finally {
      setAiBusy(false);
    }
  }

  return (
    <>
      <Textarea
        className="mt-4 min-h-32"
        value={aiPrompt}
        onChange={(event) => setAiPrompt(event.target.value)}
        placeholder="Escreva sua pergunta ou solicitação..."
      />
      <input
        type="password"
        value={apiKey}
        onChange={(event) => setApiKey(event.target.value)}
        placeholder="Chave de API (somente nesta sessão)"
        className="mt-3 h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button
          type="button"
          disabled={aiBusy}
          onClick={() => {
            void sendConfiguredAI();
          }}
        >
          {aiBusy ? "Consultando..." : "Enviar para IA"}
          <ChevronRight className="size-4" />
        </Button>
        <span className="text-xs text-muted-foreground">
          Esta tela não executa alterações nos seus dados.
        </span>
      </div>
      {aiReply ? (
        <div className="mt-4 rounded-xl border border-border bg-muted p-4">
          <b className="text-sm font-semibold text-foreground">
            Resposta / estado da integração
          </b>
          <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
            {aiReply}
          </p>
        </div>
      ) : null}
    </>
  );
}

"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button, Card, FIELD_CLASSES, FormField, describedBy } from "@/components/ui";
import { missingConfigMessage, sendChat } from "@/lib/ai-client";
import { useRehydrateStore } from "@/lib/store/persist";
import { useWorkspaceStore } from "@/lib/store/workspace";

type Reply = { kind: "resposta" | "aviso"; text: string };

/**
 * Seção "Conversa com IA".
 *
 * A pergunta só sai do navegador quando existem endereço e modelo configurados
 * (em Conta e sincronização). A chave da API fica só na memória desta tela:
 * ela não é salva e some quando a pessoa sai da página.
 */
export function AiChat() {
  // Garante que os dados salvos no navegador foram carregados antes de ler ou gravar.
  useRehydrateStore(useWorkspaceStore);
  const baseUrl = useWorkspaceStore((s) => s.integration.aiBaseUrl);
  const model = useWorkspaceStore((s) => s.integration.aiModel);
  const [prompt, setPrompt] = useState("");
  // Só na memória. Não colocar em store, localStorage, endereço da página ou console.
  const [apiKey, setApiKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [reply, setReply] = useState<Reply | null>(null);
  const [promptError, setPromptError] = useState<string | undefined>(undefined);

  const missing = missingConfigMessage({ baseUrl, model });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = prompt.trim();
    if (!question) {
      setPromptError("Escreva a pergunta antes de enviar.");
      return;
    }
    setPromptError(undefined);
    if (missing) {
      setReply({ kind: "aviso", text: missing });
      return;
    }
    setBusy(true);
    setReply(null);
    const result = await sendChat({ baseUrl, model, apiKey }, question);
    setReply(
      result.ok ? { kind: "resposta", text: result.text } : { kind: "aviso", text: result.message },
    );
    setBusy(false);
  }

  return (
    <Card as="section" aria-labelledby="conversa-ia-titulo" className="flex flex-col gap-4">
      <div>
        <h2 id="conversa-ia-titulo" className="text-[22px] font-semibold">
          Conversa com IA
        </h2>
        <p className="text-muted mt-1.5 max-w-[720px] text-[15px] leading-normal">
          A pergunta só é enviada quando o endereço da API e o modelo estão configurados. Esta tela
          não altera os seus dados.
        </p>
      </div>

      <dl className="bg-surface-2 rounded-inner m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 px-4 py-3 text-[14px]">
        <dt className="text-muted">Endereço da API</dt>
        <dd className="text-ink m-0 min-w-0 break-all">{baseUrl.trim() || "Não configurado"}</dd>
        <dt className="text-muted">Modelo</dt>
        <dd className="text-ink m-0 min-w-0 break-all">{model.trim() || "Não configurado"}</dd>
      </dl>
      <p className="text-ink-2 text-[14px] leading-normal">
        Para mudar o endereço ou o modelo, abra{" "}
        <Link href="/configuracoes/conta" className="text-ink font-semibold underline">
          Conta e sincronização
        </Link>
        . O Ollama do grupo usa o endereço http://localhost:11434/v1 e não exige chave.
      </p>

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <FormField
          htmlFor="ia-chave"
          label="Chave da API (opcional)"
          hint="A chave vale só enquanto esta tela está aberta. Ela não é salva no navegador."
        >
          <input
            id="ia-chave"
            type="password"
            autoComplete="off"
            value={apiKey}
            onChange={(event) => setApiKey(event.target.value)}
            aria-describedby={describedBy("ia-chave", undefined, "A chave não é salva.")}
            className={FIELD_CLASSES}
          />
        </FormField>

        <FormField htmlFor="ia-pergunta" label="Pergunta" error={promptError}>
          <textarea
            id="ia-pergunta"
            rows={4}
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            aria-invalid={promptError ? true : undefined}
            aria-describedby={describedBy("ia-pergunta", promptError)}
            className={`${FIELD_CLASSES} py-2.5 leading-normal`}
          />
        </FormField>

        <div>
          <Button type="submit" disabled={busy}>
            {busy ? "Consultando a IA" : "Enviar para a IA"}
          </Button>
        </div>
      </form>

      {/* aria-live: o leitor de tela lê a resposta quando ela chega, sem tirar o foco do campo. */}
      <div aria-live="polite" aria-busy={busy}>
        {reply ? (
          <div className="border-border rounded-inner border px-4 py-3">
            <h3 className="label-mono">{reply.kind === "resposta" ? "Resposta da IA" : "Aviso"}</h3>
            <p className="text-ink mt-1.5 text-[15px] leading-normal whitespace-pre-wrap">
              {reply.text}
            </p>
          </div>
        ) : null}
      </div>
    </Card>
  );
}

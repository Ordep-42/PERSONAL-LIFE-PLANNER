"use client";

import { useRef, useState, type FormEvent } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { Button, Card, Chip, FIELD_CLASSES, PageHeader, PageTabs } from "@/components/ui";
import { isoDateInSaoPaulo } from "@/lib/backup";
import { answerLocally } from "@/lib/local-assistant";
import { useRehydrateStore } from "@/lib/store/persist";
import { pickWorkspaceData, useWorkspaceStore } from "@/lib/store/workspace";
import { AI_TABS } from "./tabs";

type Message = { id: number; from: "voce" | "assistente"; text: string };

const FIRST_MESSAGE: Message = {
  id: 0,
  from: "assistente",
  text: "Pergunte sobre tarefas pendentes, compromissos, projetos, estudos ou hábitos.",
};

/**
 * Tela Assistente local. Veio do app do grupo (V3, página "Assistente").
 * As respostas são montadas pela função `answerLocally` com os dados deste navegador.
 * Não há IA nem chamada de rede aqui.
 */
export function AssistantScreen() {
  // Garante que os dados salvos no navegador foram carregados antes de ler ou gravar.
  useRehydrateStore(useWorkspaceStore);
  const [messages, setMessages] = useState<Message[]>([FIRST_MESSAGE]);
  const [question, setQuestion] = useState("");
  const nextId = useRef(1);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim();
    if (!text) return;
    // Lê os dados e o relógio só na hora do clique (regra do projeto).
    const data = pickWorkspaceData(useWorkspaceStore.getState());
    const answer = answerLocally(data, text, isoDateInSaoPaulo(new Date()));
    const id = nextId.current;
    nextId.current += 2;
    setMessages((current) => [
      ...current,
      { id, from: "voce", text },
      { id: id + 1, from: "assistente", text: answer },
    ]);
    setQuestion("");
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow="Estudos"
        title="Assistente local"
        description="Consultas sobre os dados deste navegador. A mesma pergunta dá sempre a mesma resposta."
      />
      <PageTabs label="Partes da Central de IA" tabs={AI_TABS} />

      <Card as="section" aria-labelledby="assistente-titulo" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 id="assistente-titulo" className="text-[22px] font-semibold">
            Conversa
          </h2>
          <Chip variant="outline" mono>
            SEM IA · SEM REDE
          </Chip>
        </div>

        {/* role="log": o leitor de tela lê cada mensagem nova, na ordem em que chega. */}
        <ol
          role="log"
          aria-label="Mensagens da conversa"
          className="m-0 flex list-none flex-col gap-3 p-0"
        >
          {messages.map((message) => (
            <li
              key={message.id}
              className={
                message.from === "voce"
                  ? "bg-surface-2 rounded-inner ml-auto max-w-[min(100%,640px)] px-4 py-3"
                  : "border-border rounded-inner mr-auto max-w-[min(100%,640px)] border px-4 py-3"
              }
            >
              <div className="label-mono">{message.from === "voce" ? "Você" : "Assistente"}</div>
              <p className="text-ink mt-1 text-[15px] leading-normal">{message.text}</p>
            </li>
          ))}
        </ol>

        <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-2.5">
          <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-1.5">
            <label htmlFor="assistente-pergunta" className="text-ink-2 text-[14px]">
              Sua pergunta
            </label>
            <input
              id="assistente-pergunta"
              type="text"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Ex.: quais tarefas estão pendentes?"
              autoComplete="off"
              className={FIELD_CLASSES}
            />
          </div>
          <Button type="submit">Perguntar</Button>
        </form>

        <p className="text-muted text-[14px] leading-normal">
          Este assistente não usa IA, não lê arquivos e não altera os seus dados. As respostas são
          montadas com os registros salvos neste navegador.
        </p>
      </Card>
    </PageShell>
  );
}

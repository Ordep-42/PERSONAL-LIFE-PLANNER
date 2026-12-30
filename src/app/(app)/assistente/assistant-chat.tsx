"use client";

import { ChevronRight, Sparkles } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { askAssistantAction } from "@/modules/planner/assistant";

type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
};

export function AssistantChat({ userName }: { userName: string }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: crypto.randomUUID(),
      role: "assistant",
      text: "Sou o assistente do Planner. Posso resumir os dados cadastrados, listar prioridades e ajudar a estruturar um plano com regras determinísticas.",
    },
  ]);
  const [chat, setChat] = useState("");
  const [sending, setSending] = useState(false);

  async function send() {
    const question = chat.trim();
    if (!question || sending) {
      return;
    }
    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", text: question },
    ]);
    setChat("");
    setSending(true);
    const result = await askAssistantAction(question);
    setMessages((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        role: "assistant",
        text: result.ok
          ? result.data
          : "Não foi possível responder agora. Tente novamente.",
      },
    ]);
    setSending(false);
  }

  return (
    <Card className="flex min-h-[65vh] flex-col overflow-hidden p-0">
      <div className="flex flex-wrap items-center gap-3 border-b border-border p-5">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          <Sparkles className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-bold text-foreground">
            Assistente local do Planner
          </h3>
          <p className="text-xs text-muted-foreground">
            Consultas determinísticas sobre os dados da sua conta.
          </p>
        </div>
        <span className="rounded-full bg-muted px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-muted-foreground">
          SEM API EXTERNA
        </span>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto bg-muted/40 p-5">
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn(
              "flex items-start gap-3",
              message.role === "user" && "flex-row-reverse",
            )}
          >
            <div
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                message.role === "assistant"
                  ? "bg-accent text-accent-foreground"
                  : "bg-primary text-primary-foreground",
              )}
            >
              {message.role === "assistant" ? (
                <Sparkles className="size-4" />
              ) : (
                userName.slice(0, 1).toUpperCase()
              )}
            </div>
            <p
              className={cn(
                "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                message.role === "assistant"
                  ? "border border-border bg-card text-foreground"
                  : "bg-primary text-primary-foreground",
              )}
            >
              {message.text}
            </p>
          </div>
        ))}
      </div>

      <div className="border-t border-border p-4">
        <div className="flex gap-2">
          <Input
            className="flex-1 rounded-full"
            value={chat}
            onChange={(event) => setChat(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void send();
              }
            }}
            placeholder="Ex.: quais tarefas estão pendentes?"
          />
          <Button
            type="button"
            size="icon"
            className="size-10 rounded-full"
            aria-label="Enviar mensagem"
            disabled={sending}
            onClick={() => {
              void send();
            }}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Este assistente não usa modelo generativo, não lê arquivos e não
          executa alterações. As respostas são montadas a partir dos registros
          da sua conta.
        </p>
      </div>
    </Card>
  );
}

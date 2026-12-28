"use client";

import { ChevronRight, Sparkles } from "lucide-react";

import {
  cx,
  inputClass,
  PageHeading,
  primaryButtonClass,
  surfaceClass,
} from "@/components/app/primitives";
import { findNavItem } from "@/modules/core/navigation";
import { usePlanner } from "@/modules/core/planner-context";

export default function AssistantPage() {
  const { messages, chat, setChat, sendLocalAssistant, user } = usePlanner();
  const item = findNavItem("/assistente");

  return (
    <div>
      <PageHeading title={item.label} description={item.description} />
      <section
        className={`${surfaceClass} flex min-h-[65vh] flex-col overflow-hidden`}
      >
        <div className="flex flex-wrap items-center gap-3 border-b border-[var(--app-border)] p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--app-accent)] text-[var(--app-primary)]">
            <Sparkles size={21} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold text-[var(--app-text)]">
              Assistente local do Planner
            </h3>
            <p className="text-xs text-[var(--app-muted)]">
              Consultas determinísticas sobre os dados deste perfil.
            </p>
          </div>
          <span className="rounded-full bg-[var(--app-surface-muted)] px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-[var(--app-muted)]">
            SEM API EXTERNA
          </span>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto bg-[var(--app-surface-muted)]/40 p-5">
          {messages.map((m) => (
            <div
              key={m.id}
              className={cx(
                "flex items-start gap-3",
                m.role === "user" && "flex-row-reverse",
              )}
            >
              <div
                className={cx(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                  m.role === "assistant"
                    ? "bg-[var(--app-accent)] text-[var(--app-primary)]"
                    : "bg-[var(--app-primary)] text-white",
                )}
              >
                {m.role === "assistant" ? <Sparkles size={15} /> : user[0]}
              </div>
              <p
                className={cx(
                  "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                  m.role === "assistant"
                    ? "border border-[var(--app-border)] bg-[var(--app-surface)] text-[var(--app-text)]"
                    : "bg-[var(--app-primary)] text-white",
                )}
              >
                {m.text}
              </p>
            </div>
          ))}
        </div>

        <div className="border-t border-[var(--app-border)] p-4">
          <div className="flex gap-2">
            <input
              className={`${inputClass} flex-1 rounded-full`}
              value={chat}
              onChange={(e) => setChat(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  sendLocalAssistant();
                }
              }}
              placeholder="Ex.: quais tarefas estão pendentes?"
            />
            <button
              type="button"
              className={`${primaryButtonClass} h-11 w-11 rounded-full p-0`}
              aria-label="Enviar mensagem"
              onClick={sendLocalAssistant}
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[var(--app-muted)]">
            Este assistente não usa modelo generativo, não lê arquivos e não
            executa alterações. As respostas são montadas a partir dos registros
            locais.
          </p>
        </div>
      </section>
    </div>
  );
}

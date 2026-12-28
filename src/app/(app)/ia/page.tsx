"use client";

import {
  BookOpen,
  CalendarDays,
  ChevronRight,
  FileText,
  GraduationCap,
  Sparkles,
} from "lucide-react";

import {
  PageHeading,
  PanelTitle,
  primaryButtonClass,
  surfaceClass,
  textareaClass,
} from "@/components/app/primitives";
import { findNavItem } from "@/modules/core/navigation";
import { usePlanner } from "@/modules/core/planner-context";

const assistants = [
  {
    icon: BookOpen,
    title: "Tutor de disciplinas",
    text: "Contexto de disciplinas e materiais selecionados — integração contextual pendente.",
  },
  {
    icon: CalendarDays,
    title: "Planejador pessoal",
    text: "Análise de agenda, conflitos e distribuição de tarefas — ações sempre sujeitas à confirmação.",
  },
  {
    icon: FileText,
    title: "Leitor inteligente",
    text: "Resumos, explicações e perguntas sobre documentos — requer extração e indexação.",
  },
  {
    icon: GraduationCap,
    title: "Treinador acadêmico",
    text: "Simulados, flashcards, correção e revisão espaçada — estrutura preparada.",
  },
] as const;

export default function AiPage() {
  const { aiPrompt, setAiPrompt, aiReply, aiBusy, sendConfiguredAI } =
    usePlanner();
  const item = findNavItem("/ia");

  return (
    <div>
      <PageHeading title={item.label} description={item.description} />
      <div className="space-y-6">
        <section className={`${surfaceClass} p-5 sm:p-6`}>
          <PanelTitle
            title="Central de inteligência artificial"
            sub="Ponto central para assistentes pessoais, acadêmicos e tutores."
          />
          <div className="flex items-start gap-3 rounded-2xl bg-[var(--app-accent)] p-4 text-[var(--app-primary)]">
            <Sparkles size={20} className="mt-0.5 shrink-0" />
            <div>
              <b className="text-sm font-semibold">Integração preparada</b>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--app-muted)]">
                Configure um endpoint compatível com chat completions para
                habilitar respostas generativas. A chave fica somente nesta
                sessão.
              </p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {assistants.map((assistant) => {
              const Icon = assistant.icon;
              return (
                <div
                  key={assistant.title}
                  className="rounded-2xl border border-[var(--app-border)] p-4"
                >
                  <Icon size={19} className="text-[var(--app-primary)]" />
                  <b className="mt-2 block text-sm font-semibold text-[var(--app-text)]">
                    {assistant.title}
                  </b>
                  <span className="mt-1 block text-xs leading-relaxed text-[var(--app-muted)]">
                    {assistant.text}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className={`${surfaceClass} p-5 sm:p-6`}>
          <PanelTitle
            title="Conversa com IA"
            sub="A conversa só será enviada com endpoint, modelo e chave configurados."
          />
          <textarea
            className={`${textareaClass} min-h-32`}
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="Escreva sua pergunta ou solicitação..."
          />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className={primaryButtonClass}
              disabled={aiBusy}
              onClick={() => {
                void sendConfiguredAI();
              }}
            >
              {aiBusy ? "Consultando..." : "Enviar para IA"}
              <ChevronRight size={15} />
            </button>
            <span className="text-xs text-[var(--app-muted)]">
              Esta tela não executa alterações nos seus dados.
            </span>
          </div>
          {aiReply ? (
            <div className="mt-4 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-muted)] p-4">
              <b className="text-sm font-semibold text-[var(--app-text)]">
                Resposta / estado da integração
              </b>
              <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-[var(--app-muted)]">
                {aiReply}
              </p>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}

import {
  BookOpen,
  CalendarDays,
  FileText,
  GraduationCap,
  Sparkles,
} from "lucide-react";

import { PageHeading } from "@/components/app/page-heading";
import { Card, CardContent } from "@/components/ui/card";
import { requireUserId } from "@/modules/auth/session";
import { findNavItem } from "@/modules/core/navigation";
import { getIntegrationForUser } from "@/modules/planner/queries";

import { AiConversation } from "./ai-client";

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

export default async function AiPage() {
  const userId = await requireUserId();
  const integration = await getIntegrationForUser(userId);
  const item = findNavItem("/ia");

  return (
    <div>
      <PageHeading title={item.label} description={item.description} />
      <div className="space-y-6">
        <Card>
          <CardContent className="p-5 sm:p-6">
            <h3 className="text-base font-bold tracking-tight text-foreground">
              Central de inteligência artificial
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Ponto central para assistentes pessoais, acadêmicos e tutores.
            </p>
            <div className="mt-4 flex items-start gap-3 rounded-xl bg-accent p-4 text-accent-foreground">
              <Sparkles className="mt-0.5 size-5 shrink-0" />
              <div>
                <b className="text-sm font-semibold">Integração preparada</b>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  Configure um endpoint compatível com chat completions em Conta
                  e sincronização para habilitar respostas generativas. A chave
                  fica somente nesta sessão.
                </p>
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {assistants.map((assistant) => {
                const Icon = assistant.icon;
                return (
                  <div
                    key={assistant.title}
                    className="rounded-xl border border-border p-4"
                  >
                    <Icon className="size-5 text-accent-foreground" />
                    <b className="mt-2 block text-sm font-semibold text-foreground">
                      {assistant.title}
                    </b>
                    <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                      {assistant.text}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 sm:p-6">
            <h3 className="text-base font-bold tracking-tight text-foreground">
              Conversa com IA
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              A conversa só será enviada com endpoint, modelo e chave
              configurados.
            </p>
            <AiConversation integration={integration} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

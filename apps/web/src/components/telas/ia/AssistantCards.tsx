import { BookOpen, CalendarDays, FileText, GraduationCap, type LucideIcon } from "lucide-react";
import { Card, Chip } from "@/components/ui";

type AssistantInfo = {
  id: string;
  name: string;
  /** O que o assistente vai fazer. */
  does: string;
  /** O que ainda falta para ele funcionar. */
  missing: string;
  icon: LucideIcon;
};

/** Os 4 assistentes planejados. Nenhum está ligado na Fase 1. */
const ASSISTANTS: readonly AssistantInfo[] = [
  {
    id: "tutor",
    name: "Tutor de disciplinas",
    does: "Responde perguntas usando as suas disciplinas e os materiais que você escolher.",
    missing: "precisa da busca nos materiais, que entra na Fase 4.",
    icon: BookOpen,
  },
  {
    id: "planejador",
    name: "Planejador pessoal",
    does: "Analisa a agenda, aponta conflitos de horário e sugere como distribuir as tarefas. Toda mudança pede a sua confirmação.",
    missing: "precisa dos dados no servidor, que entram na Fase 2.",
    icon: CalendarDays,
  },
  {
    id: "leitor",
    name: "Leitor inteligente",
    does: "Resume, explica e responde perguntas sobre um documento da Biblioteca.",
    missing: "precisa extrair o texto dos arquivos e indexar, o que entra na Fase 4.",
    icon: FileText,
  },
  {
    id: "treinador",
    name: "Treinador acadêmico",
    does: "Monta simulados e cartões de revisão e corrige as respostas.",
    missing: "precisa dos materiais indexados e do banco de questões, que entram na Fase 4.",
    icon: GraduationCap,
  },
];

/** Cartões que descrevem os assistentes e dizem, de forma literal, o que falta em cada um. */
export function AssistantCards() {
  return (
    <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-4 p-0">
      {ASSISTANTS.map((assistant) => (
        <Card as="li" key={assistant.id} size="sm" padding="sm" className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <assistant.icon size={20} strokeWidth={2} aria-hidden="true" className="text-ink-2" />
            <Chip variant="outline">Ainda não ligado</Chip>
          </div>
          <h3 className="text-[17px] leading-snug font-semibold">{assistant.name}</h3>
          <p className="text-ink-2 text-[15px] leading-normal">{assistant.does}</p>
          <p className="text-muted text-[14px] leading-normal">
            Ainda não ligado: {assistant.missing}
          </p>
        </Card>
      ))}
    </ul>
  );
}

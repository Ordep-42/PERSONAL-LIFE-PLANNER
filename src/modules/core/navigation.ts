import {
  Activity,
  Bell,
  BookMarked,
  CalendarClock,
  CalendarDays,
  CheckSquare,
  FileText,
  FolderOpen,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  Library,
  NotebookPen,
  Settings,
  Sparkles,
  Target,
  Timer,
  Wifi,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  group: string;
  icon: LucideIcon;
  description: string;
  addLabel?: string;
  modalKind?: string;
};

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Visão geral",
    href: "/",
    group: "ESPAÇO",
    icon: LayoutDashboard,
    description: "Um panorama integrado da sua organização pessoal.",
  },
  {
    label: "Caixa de entrada",
    href: "/caixa-de-entrada",
    group: "ESPAÇO",
    icon: Inbox,
    description: "Capture agora; organize quando fizer sentido.",
    addLabel: "Capturar",
  },
  {
    label: "Tarefas",
    href: "/tarefas",
    group: "ESPAÇO",
    icon: CheckSquare,
    description: "Planeje, priorize e acompanhe o que precisa ser feito.",
    addLabel: "Nova tarefa",
    modalKind: "task",
  },
  {
    label: "Calendário",
    href: "/calendario",
    group: "ESPAÇO",
    icon: CalendarDays,
    description: "O núcleo temporal da sua organização.",
    addLabel: "Novo evento",
    modalKind: "event",
  },
  {
    label: "Projetos",
    href: "/projetos",
    group: "ESPAÇO",
    icon: FolderOpen,
    description: "Acompanhe frentes de trabalho, prazos e progresso.",
    addLabel: "Novo projeto",
    modalKind: "project",
  },
  {
    label: "Notas e cadernos",
    href: "/notas",
    group: "CONHECIMENTO",
    icon: NotebookPen,
    description: "Registre ideias e mantenha seus cadernos organizados.",
    addLabel: "Nova nota",
    modalKind: "note",
  },
  {
    label: "Biblioteca",
    href: "/biblioteca",
    group: "CONHECIMENTO",
    icon: Library,
    description:
      "Arquivos reais, links e materiais organizados em um só lugar.",
  },
  {
    label: "Leitor de PDF",
    href: "/leitor",
    group: "CONHECIMENTO",
    icon: FileText,
    description: "Leia documentos, acompanhe a posição e registre comentários.",
  },
  {
    label: "Estudos",
    href: "/estudos",
    group: "CONHECIMENTO",
    icon: GraduationCap,
    description: "Acompanhe sessões e atividades acadêmicas.",
    addLabel: "Nova sessão",
    modalKind: "study",
  },
  {
    label: "Ambiente acadêmico",
    href: "/academico",
    group: "CONHECIMENTO",
    icon: BookMarked,
    description: "Disciplinas, avaliações, notas e acompanhamento por período.",
  },
  {
    label: "Central de IA",
    href: "/ia",
    group: "CONHECIMENTO",
    icon: Sparkles,
    description:
      "Ponto central para assistentes pessoais, acadêmicos e tutores.",
  },
  {
    label: "Hábitos",
    href: "/habitos",
    group: "DESENVOLVIMENTO",
    icon: Activity,
    description: "Registre práticas e acompanhe consistência.",
    addLabel: "Novo hábito",
    modalKind: "habit",
  },
  {
    label: "Metas",
    href: "/metas",
    group: "DESENVOLVIMENTO",
    icon: Target,
    description: "Transforme objetivos em progresso observável.",
    addLabel: "Nova meta",
    modalKind: "goal",
  },
  {
    label: "Foco",
    href: "/foco",
    group: "DESENVOLVIMENTO",
    icon: Timer,
    description: "Proteja sua atenção, uma sessão de cada vez.",
  },
  {
    label: "Linha do tempo",
    href: "/linha-do-tempo",
    group: "DESENVOLVIMENTO",
    icon: CalendarClock,
    description: "Consulte os registros em ordem cronológica.",
  },
  {
    label: "Notificações",
    href: "/notificacoes",
    group: "SISTEMA",
    icon: Bell,
    description: "Lembretes e alertas do seu espaço pessoal.",
  },
  {
    label: "Automações",
    href: "/automacoes",
    group: "SISTEMA",
    icon: Zap,
    description: "Regras locais para reduzir tarefas repetitivas.",
  },
  {
    label: "Assistente",
    href: "/assistente",
    group: "SISTEMA",
    icon: Sparkles,
    description: "Apoio local baseado nos dados que você cadastrou.",
  },
  {
    label: "Conta e sincronização",
    href: "/conta",
    group: "SISTEMA",
    icon: Wifi,
    description: "Estrutura preparada para autenticação real no backend.",
  },
  {
    label: "Configurações",
    href: "/configuracoes",
    group: "SISTEMA",
    icon: Settings,
    description: "Preferências e portabilidade dos seus dados.",
  },
];

export const NAV_GROUPS = [
  "ESPAÇO",
  "CONHECIMENTO",
  "DESENVOLVIMENTO",
  "SISTEMA",
];

export const focusModes = [
  { label: "Foco", minutes: 25 },
  { label: "Pausa curta", minutes: 5 },
  { label: "Pausa longa", minutes: 15 },
] as const;

export function focusMinutes(mode: (typeof focusModes)[number]["label"]) {
  return focusModes.find((item) => item.label === mode)?.minutes ?? 25;
}

export function findNavItem(pathname: string): NavItem {
  const normalized =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  if (normalized === "/") {
    return NAV_ITEMS[0] as NavItem;
  }
  const item = NAV_ITEMS.find(
    (entry) =>
      normalized === entry.href || normalized.startsWith(`${entry.href}/`),
  );
  return item ?? (NAV_ITEMS[0] as NavItem);
}

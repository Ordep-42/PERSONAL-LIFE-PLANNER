import type { PageTab } from "@/components/ui";

/** As duas partes de Notificações. Cada uma é um endereço. */
export const NOTIFICATION_TABS: readonly PageTab[] = [
  { href: "/notificacoes", label: "Lembretes" },
  { href: "/notificacoes/automacoes", label: "Automações" },
];

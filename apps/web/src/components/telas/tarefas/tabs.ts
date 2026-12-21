import type { PageTab } from "@/components/ui";

/** As duas partes de Tarefas. Cada uma é um endereço. */
export const TASK_TABS: readonly PageTab[] = [
  { href: "/tarefas", label: "Tarefas" },
  { href: "/tarefas/caixa-de-entrada", label: "Caixa de entrada" },
];

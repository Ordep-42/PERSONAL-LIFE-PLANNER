import type { PageTab } from "@/components/ui";

/** Abas das duas telas de Configurações. */
export const SETTINGS_TABS: readonly PageTab[] = [
  { href: "/configuracoes", label: "Configurações" },
  { href: "/configuracoes/conta", label: "Conta e sincronização" },
];

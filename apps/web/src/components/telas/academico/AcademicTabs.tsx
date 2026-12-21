"use client";

import { PageTabs, type PageTab } from "@/components/ui";

const TABS: readonly PageTab[] = [
  { href: "/academico", label: "Acadêmico" },
  { href: "/academico/sessoes", label: "Sessões de estudo" },
];

/** Abas do Acadêmico. Aparecem iguais, no mesmo lugar, nas duas telas. */
export function AcademicTabs() {
  return <PageTabs label="Partes do Acadêmico" tabs={TABS} />;
}

/**
 * Itens do menu (DESIGN.md, seção 3). A ordem é fixa: nada muda de lugar.
 * Os desenhos dos ícones (campo `icon`) são os mesmos caminhos SVG do protótipo.
 */

export type NavItem = {
  kind: "item";
  id: string;
  label: string;
  href: string;
  /** Número de pendências (aparece em limão no menu aberto e como ponto vermelho no fechado). */
  badge?: string;
  /** Só "Projetos" tem subitens. */
  expandable?: boolean;
  /** Caminho SVG do ícone (traço de 2px, viewBox 24x24). */
  icon: string;
};

export type NavHead = { kind: "head"; id: string; label: string };

export type NavSub = { kind: "sub"; id: string; label: string; href: string; color: string };

export type NavRow = NavItem | NavHead | NavSub;

export const NAV_ROWS: readonly (NavItem | NavHead)[] = [
  { kind: "head", id: "h-dia", label: "Dia a dia" },
  {
    kind: "item",
    id: "hoje",
    label: "Hoje",
    href: "/hoje",
    icon: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  },
  {
    kind: "item",
    id: "calendario",
    label: "Calendário",
    href: "/calendario",
    icon: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2",
  },
  {
    kind: "item",
    id: "projetos",
    label: "Projetos",
    href: "/projetos",
    badge: "3",
    expandable: true,
    icon: "M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5",
  },
  {
    kind: "item",
    id: "habitos",
    label: "Hábitos e objetivos",
    href: "/habitos",
    icon: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01",
  },
  {
    kind: "item",
    id: "demandas-fixas",
    label: "Demandas fixas",
    href: "/demandas-fixas",
    badge: "2",
    icon: "M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3",
  },
  { kind: "head", id: "h-estudos", label: "Estudos" },
  {
    kind: "item",
    id: "academico",
    label: "Acadêmico",
    href: "/academico",
    badge: "1",
    icon: "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v6",
  },
  {
    kind: "item",
    id: "biblioteca",
    label: "Biblioteca",
    href: "/biblioteca",
    icon: "M4 4h4v16H4zM10 4h4v16h-4zM16 5l3.5-1 3.5 15-3.5 1z",
  },
  {
    kind: "item",
    id: "estudo",
    label: "Estudo e notas",
    href: "/estudo",
    icon: "M4 19V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0 0 4h14M8 7h8",
  },
  {
    kind: "item",
    id: "modo-estudo",
    label: "Modo estudo",
    href: "/modo-estudo",
    icon: "M9 3h6v11a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3",
  },
  {
    kind: "item",
    id: "foco",
    label: "Foco",
    href: "/foco",
    icon: "M12 8v5l3 2M9 2h6M12 22a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
  },
  { kind: "head", id: "h-ajustes", label: "Ajustes" },
  {
    kind: "item",
    id: "historico",
    label: "Histórico",
    href: "/historico",
    icon: "M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 7v5l3 2",
  },
  {
    kind: "item",
    id: "modos",
    label: "Modos de tela",
    href: "/modos",
    icon: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 3v18",
  },
  {
    kind: "item",
    id: "importar",
    label: "Importar e conectar",
    href: "/importar",
    icon: "M12 3v12M7 10l5 5 5-5M4 20h16",
  },
];

/** Subitens de "Projetos". As cores vêm do protótipo (preto, cinza e limão). */
export const PROJECT_SUBS: readonly NavSub[] = [
  {
    kind: "sub",
    id: "p-dissertacao",
    label: "Dissertação",
    href: "/projetos",
    color: "var(--type-1)",
  },
  { kind: "sub", id: "p-redes", label: "Redes · IMD", href: "/projetos", color: "var(--type-2)" },
  { kind: "sub", id: "p-congresso", label: "Congresso", href: "/projetos", color: "var(--hi)" },
];

export const NAV_ITEMS: readonly NavItem[] = NAV_ROWS.filter(
  (row): row is NavItem => row.kind === "item",
);

/** Os 5 itens da barra inferior do celular (DESIGN.md, seção 3). */
export const MOBILE_BAR_IDS = ["hoje", "calendario", "projetos", "estudo", "foco"] as const;

/** Descobre qual item do menu está ativo a partir do endereço da página. */
export function activeNavId(pathname: string): string | null {
  const match = NAV_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
  return match?.id ?? null;
}

/**
 * Alturas das linhas do menu, em pixels (DESIGN.md, seção 3, "Medidas").
 * O item mantém 44px, que é o alvo de toque mínimo; o título de seção e o subitem são mais baixos.
 */
export const ROW_HEIGHT = { head: 22, item: 44, sub: 36 } as const;
/** As linhas ficam encostadas: o respiro vem da pílula, que é 4px menor que a linha. */
export const ROW_GAP = 0;

export type RowPosition = { top: number; height: number };

/**
 * Calcula a posição vertical (em pixels) de cada linha do menu.
 * É com isso que a pílula e a barra do item ativo sabem para onde deslizar.
 */
export function computeRowPositions(rows: readonly NavRow[]): Record<string, RowPosition> {
  const positions: Record<string, RowPosition> = {};
  let y = 0;
  for (const row of rows) {
    const height = ROW_HEIGHT[row.kind];
    positions[row.id] = { top: y, height };
    y += height + ROW_GAP;
  }
  return positions;
}

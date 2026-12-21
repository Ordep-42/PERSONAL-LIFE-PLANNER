/** Todas as telas da Fase 1: endereço, título da aba e título principal (h1). */
export type Rota = { path: string; tabTitle: string; heading: string };

export const ROTAS: Rota[] = [
  { path: "/hoje", tabTitle: "Hoje · Planner", heading: "Seu dia tem 5 blocos." },
  { path: "/calendario", tabTitle: "Calendário · Planner", heading: "Calendário" },
  { path: "/projetos", tabTitle: "Projetos · Planner", heading: "Dissertação" },
  { path: "/habitos", tabTitle: "Hábitos e objetivos · Planner", heading: "Hábitos e objetivos" },
  { path: "/demandas-fixas", tabTitle: "Demandas fixas · Planner", heading: "Demandas fixas" },
  { path: "/academico", tabTitle: "Acadêmico · Planner", heading: "Acadêmico" },
  { path: "/biblioteca", tabTitle: "Biblioteca · Planner", heading: "Biblioteca" },
  {
    path: "/biblioteca/apostila-redes-cap3",
    tabTitle: "Leitor e caderno · Planner",
    heading: "Apostila de Redes · cap. 3",
  },
  { path: "/estudo", tabTitle: "Estudo e notas · Planner", heading: "Estudo e notas" },
  { path: "/modo-estudo", tabTitle: "Modo estudo · Planner", heading: "3.4 TCP e UDP" },
  { path: "/foco", tabTitle: "Foco · Planner", heading: "Revisar capítulo 2" },
  { path: "/historico", tabTitle: "Histórico · Planner", heading: "Histórico" },
  { path: "/modos", tabTitle: "Modos de tela · Planner", heading: "Modos de tela" },
  { path: "/importar", tabTitle: "Importar e conectar · Planner", heading: "Importar e conectar" },
  { path: "/entrar", tabTitle: "Entrar · Planner", heading: "Personal Life Planner" },
];

/**
 * Apps antigos do grupo, para a tela "Importar e conectar" (dados do protótipo, Integracoes.dc.html).
 * Na Fase 1 nada conecta de verdade: `connectedInExample` só reproduz o exemplo do protótipo.
 */

export type IntegrationKind = "vai-e-volta" | "so-importa" | "por-arquivo";

export type Integration = {
  id: string;
  /** Iniciais dentro do quadrado (não usamos logotipo). */
  initials: string;
  name: string;
  kind: IntegrationKind;
  /** O que a integração faz. */
  what: string;
  /** Como ela funciona por dentro. */
  how: string;
  /** No exemplo do protótipo, Notion e Trello aparecem como já conectados. */
  connectedInExample: boolean;
};

export const integrationKindLabel: Record<IntegrationKind, string> = {
  "vai-e-volta": "Vai e volta",
  "so-importa": "Só importa",
  "por-arquivo": "Por arquivo",
};

export const integrations: Integration[] = [
  {
    id: "notion",
    initials: "N",
    name: "Notion",
    kind: "vai-e-volta",
    what: "Páginas e bancos de dados aparecem como notas e tarefas no Planner. O que você edita aqui volta para o Notion.",
    how: "API oficial com OAuth; checagem periódica e webhooks.",
    connectedInExample: true,
  },
  {
    id: "trello",
    initials: "T",
    name: "Trello",
    kind: "vai-e-volta",
    what: "Quadros, listas e cartões viram colunas e cartões do seu projeto.",
    how: "API REST oficial e webhooks do Trello.",
    connectedInExample: true,
  },
  {
    id: "clickup",
    initials: "CU",
    name: "ClickUp",
    kind: "so-importa",
    what: "Espaços, listas e tarefas entram como projetos e cartões do Planner.",
    how: "API REST oficial do ClickUp com token pessoal.",
    connectedInExample: false,
  },
  {
    id: "plane",
    initials: "P",
    name: "Plane",
    kind: "vai-e-volta",
    what: "Projetos, ciclos e itens de trabalho aparecem no quadro, com o ciclo atual no topo.",
    how: "API REST com chave de API e webhooks do Plane.",
    connectedInExample: false,
  },
  {
    id: "drive",
    initials: "G",
    name: "Google Drive e Agenda",
    kind: "vai-e-volta",
    what: "Arquivos viram fontes de estudo; eventos entram no roteiro do dia.",
    how: "APIs oficiais do Google com OAuth.",
    connectedInExample: false,
  },
  {
    id: "samsung",
    initials: "S",
    name: "Samsung Notes",
    kind: "por-arquivo",
    what: "Exporte a nota como PDF, Word ou .sdocx e envie aqui. O texto vira nota editável; desenhos viram imagem.",
    how: "Não há API pública. Importação manual de arquivo.",
    connectedInExample: false,
  },
  {
    id: "nlm",
    initials: "LM",
    name: "NotebookLM",
    kind: "so-importa",
    what: "Não precisa: o Planner tem a própria IA de estudo, open source, com voz. Dá só para trazer os arquivos que vocês já subiram lá.",
    how: "API só na versão Enterprise do Google Cloud.",
    connectedInExample: false,
  },
];

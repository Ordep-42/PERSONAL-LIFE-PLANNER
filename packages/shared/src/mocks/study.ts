import type { Note, SourceAnswer, StudySource } from "../schemas/note";

/** Fontes do caderno (dados do protótipo, Estudo.dc.html). Todas começam marcadas. */
export const studySources: StudySource[] = [
  { id: "s1", name: "Pedagogia da Autonomia.pdf", kind: "PDF · 148 páginas", selected: true },
  { id: "s2", name: "Artigo da orientadora.docx", kind: "Word", selected: true },
  { id: "s3", name: "Anotações da aula 12", kind: "Samsung Notes · importado", selected: true },
  { id: "s4", name: "Entrevistas 1 a 4", kind: "Áudio transcrito", selected: true },
  { id: "s5", name: 'Página "Referências"', kind: "Notion · sincronizado", selected: true },
];

/** O documento aberto no editor. `content` está no formato JSON do Tiptap. */
export const studyNote: Note = {
  id: "n-capitulo-2",
  folderPath: ["Mestrado", "Dissertação"],
  title: "Capítulo 2",
  savedText: "Salvo · editado por você e [Amigo 1]",
  content: {
    type: "doc",
    content: [
      {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: "2. Alfabetização de adultos e autonomia" }],
      },
      {
        type: "paragraph",
        content: [
          {
            type: "text",
            text: "Neste capítulo discuto como a alfabetização de adultos, no método de Paulo Freire, parte das palavras do cotidiano de quem aprende. [TEXTO DA DISSERTAÇÃO]",
          },
        ],
      },
      {
        type: "heading",
        attrs: { level: 3 },
        content: [{ type: "text", text: "2.3 Revisão de literatura" }],
      },
      {
        type: "paragraph",
        content: [
          { type: "text", text: "Os estudos analisados mostram três tendências principais. " },
          { type: "text", marks: [{ type: "highlight" }], text: "Falta citar a fonte aqui." },
        ],
      },
      {
        type: "taskList",
        content: [
          {
            type: "taskItem",
            attrs: { checked: false },
            content: [
              {
                type: "paragraph",
                content: [
                  { type: "text", text: "Achar a página exata da citação de Freire (1987)" },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
};

/** Cartão "Resumo em áudio". Na Fase 1 o botão só troca o desenho; não toca som. */
export const audioSummary = {
  title: "Capítulo 2 em 8 minutos, numa voz só e calma",
  totalText: "8:00",
  paused: { elapsedText: "2:24", progress: 30 },
  playing: { elapsedText: "3:02", progress: 38 },
  speeds: ["0,75x", "1x", "1,25x"],
  defaultSpeed: "1x",
} as const;

/** Conversa de exemplo do painel "Pergunte às suas fontes". */
export const sourceAnswer: SourceAnswer = {
  question: "Quais autores falam de autonomia do educando?",
  spoken: false,
  answer: "Duas das suas fontes tratam disso diretamente.",
  citations: [
    { id: "c1", label: "[1] Pedagogia da Autonomia, p. 47" },
    { id: "c2", label: "[2] Artigo da orientadora, p. 3" },
  ],
};

/** Atalhos abaixo da resposta. */
export const sourceActions = ["Fazer flashcards", "Mapa mental", "Guia de estudo"] as const;

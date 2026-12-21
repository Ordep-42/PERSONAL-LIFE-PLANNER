import type { SourceAnswer } from "../schemas/note";
import type { QuizQuestion } from "../schemas/quiz";

/** Sessão do Modo estudo (dados do protótipo, ModoEstudo.dc.html). */
export const studySession = {
  course: "Redes de Computadores",
  topic: "Camada de transporte",
  blockText: "Bloco 1 de 2",
  /** Tempo mostrado na barra. Na Fase 1 é fixo, igual ao protótipo. */
  timeText: "31:08",
} as const;

/** Material da esquerda. O trecho do meio (`highlight`) aparece com marca-texto. */
export const studyMaterial = {
  sourceText: "Fonte: Apostila do IMD, cap. 3 · página 42 de 88",
  title: "3.4 TCP e UDP",
  before:
    "O TCP garante que os dados cheguem na ordem certa e sem perdas. Para isso ele abre uma conexão antes de enviar, confirma cada pedaço recebido e reenvia o que se perdeu. ",
  highlight: "O UDP não faz nenhuma dessas confirmações",
  after: ", por isso é mais rápido e usado em chamadas de voz e jogos.",
  continuation: "[CONTINUAÇÃO DO MATERIAL]",
  actions: ["Destacar", "Virar flashcard", "Anotar à mão"],
} as const;

/** Pergunta falada de exemplo e a resposta do assistente. */
export const studyModeAnswer: SourceAnswer = {
  question: "“Por que o UDP é usado em chamada de voz?”",
  spoken: true,
  answer:
    "Porque numa chamada é melhor perder um pedacinho do som do que esperar ele ser reenviado. O atraso atrapalharia mais que a perda.",
  citations: [{ id: "c1", label: "Apostila, p. 42" }],
};

/** Textos do painel do microfone, nos dois estados. */
export const micTexts = {
  off: {
    label: "Falar uma pergunta",
    text: "Toque e fale sua pergunta",
    hint: "Também dá para ditar anotações e criar tarefas falando.",
  },
  on: {
    label: "Parar de ouvir",
    text: "Ouvindo… toque de novo para parar",
    hint: "A voz é transcrita no servidor de vocês e não sai dele.",
  },
} as const;

/** Quiz do fim do bloco. O protótipo mostra a primeira das 3 perguntas. */
export const studyQuiz: QuizQuestion[] = [
  {
    id: "q1",
    question: "Qual protocolo confirma o recebimento de cada pedaço?",
    options: [
      { id: "tcp", label: "TCP" },
      { id: "udp", label: "UDP" },
    ],
    correctOptionId: "tcp",
    feedbackRight: "Certo. O TCP confirma cada pedaço e reenvia o que se perdeu.",
    feedbackWrong: "Ainda não. O UDP não confirma nada. Releia o trecho destacado.",
  },
];

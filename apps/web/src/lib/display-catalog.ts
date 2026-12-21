/**
 * Catálogo dos modos de tela e das paletas: os textos e as cores de amostra que a tela
 * /modos mostra (DESIGN.md, seções 4 e 4.1; textos do protótipo Modos.dc.html).
 *
 * Atenção: as cores aqui são só para DESENHAR AS AMOSTRAS dos cartões de escolha
 * (cada cartão mostra a cor do seu modo, mesmo quando outro modo está ligado).
 * As cores que o app usa de verdade ficam em styles/tokens.css.
 */
import {
  MODE_LABEL,
  PALETTE_LABEL,
  isGroupPalette,
  type DisplayMode,
  type Palette,
} from "@/lib/display-modes";

/** Cores de amostra de um cartão de modo. */
export type ModeSwatch = {
  bg: string;
  surface: string;
  text: string;
  accent: string;
  line: string;
  /** Cor da terceira bolinha do cartão. */
  third: string;
};

/** O que a prévia da tela Hoje mostra em cada modo. */
export type ModePreview = {
  label: string;
  title: string;
  step: string;
  showTimer: boolean;
  showList: boolean;
  cta: string;
  /** Botão secundário. `null` = não aparece. */
  secondaryCta: string | null;
  /** Espaço interno do cartão, em pixels. */
  padding: number;
  /** Tamanho do título e do texto, em pixels (Sobrecarga usa letra maior). */
  titleSize: number;
  bodySize: number;
  /**
   * Cor do quadradinho de cada item da lista (valor CSS).
   * No modo TDAH são as cores por tipo de tarefa; nos outros, cinza.
   */
  dotColors: readonly [string, string, string];
};

export type ModeChange = { topic: string; text: string };

export type ModeInfo = {
  id: DisplayMode;
  name: string;
  /** Para quem é o modo. */
  who: string;
  swatch: ModeSwatch;
  preview: ModePreview;
  changes: readonly ModeChange[];
  tip: string;
};

const GRAY_DOTS = ["var(--hollow)", "var(--hollow)", "var(--hollow)"] as const;
const MUTED_DOTS = ["var(--muted)", "var(--muted)", "var(--muted)"] as const;

export const MODE_CATALOG: Record<DisplayMode, ModeInfo> = {
  calmo: {
    id: "calmo",
    name: MODE_LABEL.calmo,
    who: "Padrão para o dia a dia",
    swatch: {
      bg: "#EDEDED",
      surface: "#FFFFFF",
      text: "#141414",
      accent: "#141414",
      line: "#E6E6E6",
      third: "#DCF56E",
    },
    preview: {
      label: "Agora · 10h00–11h30",
      title: "Revisar capítulo 2",
      step: "Um passo só: ler a seção 2.3 e marcar o que falta citar.",
      showTimer: true,
      showList: true,
      cta: "Abrir modo foco",
      secondaryCta: "Ver o dia todo",
      padding: 28,
      titleSize: 26,
      bodySize: 16,
      dotColors: GRAY_DOTS,
    },
    changes: [
      { topic: "Cores", text: "Cinza claro, botões pretos e verde-limão só no que é agora." },
      { topic: "Tela", text: "Mostra o bloco atual, o roteiro e os prazos." },
      { topic: "Sons", text: "Desligados. Só vibração no fim do pomodoro." },
      { topic: "Avisos", text: "Nos horários que você escolheu." },
      { topic: "Movimento", text: "Nenhuma animação." },
    ],
    tip: "Bom para começar o dia e planejar.",
  },
  foco: {
    id: "foco",
    name: MODE_LABEL.foco,
    who: "Para trabalho profundo",
    swatch: {
      bg: "#161E20",
      surface: "#202B2E",
      text: "#E8ECEA",
      accent: "#DCF56E",
      line: "#33413F",
      third: "#3A4A48",
    },
    preview: {
      label: "Em foco · não perturbe",
      title: "Revisar capítulo 2",
      step: "Só esta tarefa aparece. O resto da tela some até o fim do bloco.",
      showTimer: true,
      showList: false,
      cta: "Pausar",
      secondaryCta: null,
      padding: 36,
      titleSize: 30,
      bodySize: 17,
      dotColors: MUTED_DOTS,
    },
    changes: [
      { topic: "Cores", text: "Fundo escuro e pouca luz, um destaque só." },
      { topic: "Tela", text: "Uma tarefa e o cronômetro. Menu escondido." },
      { topic: "Sons", text: "Nenhum. Ruído marrom opcional." },
      { topic: "Avisos", text: "Todos seguram até o fim do bloco." },
      { topic: "Movimento", text: "Nenhuma animação." },
    ],
    tip: "Avisa 2 min antes do fim, com uma vibração. Dá para emendar mais um bloco.",
  },
  sobrecarga: {
    id: "sobrecarga",
    name: MODE_LABEL.sobrecarga,
    who: "Para dias estressados",
    swatch: {
      bg: "#EFEAE2",
      surface: "#F8F5F0",
      text: "#2E2A26",
      accent: "#6B5E4F",
      line: "#DDD5C9",
      third: "#C9BBA6",
    },
    preview: {
      label: "Só uma coisa",
      title: "Beber água e sentar",
      step: "Tudo que não vence hoje foi adiado para amanhã. Você não precisa decidir nada agora.",
      showTimer: false,
      showList: false,
      cta: "Pronto, próximo passo",
      secondaryCta: "Avisar o grupo que estou em pausa",
      padding: 40,
      titleSize: 32,
      bodySize: 19,
      dotColors: MUTED_DOTS,
    },
    changes: [
      { topic: "Cores", text: "Bege quente e baixo contraste de fundo, texto ainda legível." },
      { topic: "Tela", text: "Um passo por vez, letra maior, sem números de prazo." },
      { topic: "Sons", text: "Desligados." },
      { topic: "Avisos", text: "Pausados, exceto os que você marcou como urgentes." },
      { topic: "Movimento", text: "Nenhum." },
    ],
    tip: "Pode ser ligado com um toque no celular, ou sugerido quando você marca energia baixa.",
  },
  tdah: {
    id: "tdah",
    name: MODE_LABEL.tdah,
    who: "Estrutura e estímulo visível",
    swatch: {
      bg: "#F3F4F8",
      surface: "#FFFFFF",
      text: "#1E2333",
      accent: "#3949AB",
      line: "#DDE0EA",
      third: "#B26A00",
    },
    preview: {
      label: "Bloco 2 de 5 · 18 min restantes",
      title: "Revisar capítulo 2",
      step: "Dividido em 3 partes de 6 minutos. Cada parte concluída marca um ponto no seu dia.",
      showTimer: true,
      showList: true,
      cta: "Começar parte 1",
      secondaryCta: "Trocar de tarefa",
      padding: 28,
      titleSize: 26,
      bodySize: 16,
      dotColors: ["var(--type-1)", "var(--type-2)", "var(--type-3)"],
    },
    changes: [
      { topic: "Cores", text: "Cores por tipo de tarefa, todas suaves e diferentes em claridade." },
      { topic: "Tela", text: "Tarefas quebradas em partes curtas, com tempo visível." },
      { topic: "Sons", text: "Som curto ao concluir uma parte (opcional)." },
      { topic: "Avisos", text: "Lembrete se ficar parado mais de 10 min." },
      { topic: "Movimento", text: "Só na barra de progresso, e pode desligar." },
    ],
    tip: "O tempo fica sempre visível, para ajudar a perceber quanto tempo está passando.",
  },
  baixo: {
    id: "baixo",
    name: MODE_LABEL.baixo,
    who: "Sensibilidade sensorial alta",
    swatch: {
      bg: "#ECECEA",
      surface: "#F7F7F5",
      text: "#2B2B2B",
      accent: "#4F5558",
      line: "#D8D8D5",
      third: "#BDBDBA",
    },
    preview: {
      label: "Agora",
      title: "Revisar capítulo 2",
      step: "Ler a seção 2.3. Marcar o que falta citar.",
      showTimer: false,
      showList: true,
      cta: "Feito",
      secondaryCta: null,
      padding: 28,
      titleSize: 24,
      bodySize: 16,
      dotColors: GRAY_DOTS,
    },
    changes: [
      { topic: "Cores", text: "Tons de cinza, sem cor de destaque forte." },
      { topic: "Tela", text: "Sem ícones, selos ou números de notificação." },
      { topic: "Texto", text: "Frases curtas e literais, sem expressões figuradas." },
      { topic: "Sons", text: "Nenhum, nem vibração." },
      { topic: "Movimento", text: "Nenhum." },
    ],
    tip: "A mesma tela sempre no mesmo lugar: nada muda de posição sem você mandar.",
  },
};

/** Itens da lista da prévia (iguais em todos os modos). */
export const PREVIEW_ITEMS: readonly { title: string; minutes: string }[] = [
  { title: "Ler seção 2.3", minutes: "6 min" },
  { title: "Marcar citações", minutes: "6 min" },
  { title: "Anotar dúvidas", minutes: "6 min" },
];

export type PaletteInfo = {
  id: Palette;
  name: string;
  /** 60% · principal, 30% · secundária, 10% · destaque. */
  c60: string;
  c30: string;
  c10: string;
  /** Cor do número escrito dentro das faixas de 60 e de 30. */
  t60: string;
  t30: string;
  /** Como o cartão do modo Calmo fica com esta paleta. */
  swatch: ModeSwatch;
  /** Só nas paletas do grupo: como o cartão do Calmo fica no tema escuro. */
  swatchDark?: ModeSwatch;
};

/** Cores de um cartão de paleta do grupo: fundo claro, cor principal e cor suave. */
function groupPalette(
  id: Palette,
  primary: string,
  pale: string,
  primaryDark: string,
  paleDark: string,
): PaletteInfo {
  return {
    id,
    name: PALETTE_LABEL[id],
    c60: "#F6F8F5",
    c30: primary,
    c10: pale,
    t60: "#34463A",
    t30: "#FFFFFF",
    swatch: {
      bg: "#F6F8F5",
      surface: "#FFFFFF",
      text: "#34463A",
      accent: primary,
      line: "#E7ECE5",
      third: pale,
    },
    swatchDark: {
      bg: "#141B17",
      surface: "#1E2922",
      text: "#E2EAE2",
      accent: primaryDark,
      line: "#344238",
      third: paleDark,
    },
  };
}

export const PALETTE_CATALOG: Record<Palette, PaletteInfo> = {
  padrao: {
    id: "padrao",
    name: PALETTE_LABEL.padrao,
    c60: "#EDEDED",
    c30: "#141414",
    c10: "#DCF56E",
    t60: "#141414",
    t30: "#FFFFFF",
    swatch: {
      bg: "#EDEDED",
      surface: "#FFFFFF",
      text: "#141414",
      accent: "#141414",
      line: "#E6E6E6",
      third: "#DCF56E",
    },
  },
  noturno: {
    id: "noturno",
    name: PALETTE_LABEL.noturno,
    c60: "#141A17",
    c30: "#E4D9C6",
    c10: "#9BDB4D",
    t60: "#E4D9C6",
    t30: "#141A17",
    swatch: {
      bg: "#141A17",
      surface: "#1C2420",
      text: "#F1EBDD",
      accent: "#E4D9C6",
      line: "#2C3530",
      third: "#9BDB4D",
    },
  },
  marinho: {
    id: "marinho",
    name: PALETTE_LABEL.marinho,
    c60: "#F1F2EE",
    c30: "#173A5E",
    c10: "#D62839",
    t60: "#173A5E",
    t30: "#FFFFFF",
    swatch: {
      bg: "#F1F2EE",
      surface: "#FFFFFF",
      text: "#14263B",
      accent: "#173A5E",
      line: "#E2E4DE",
      third: "#D62839",
    },
  },
  grafite: {
    id: "grafite",
    name: PALETTE_LABEL.grafite,
    c60: "#E5E4E1",
    c30: "#2B2B30",
    c10: "#FF4FA3",
    t60: "#2B2B30",
    t30: "#FFFFFF",
    swatch: {
      bg: "#E5E4E1",
      surface: "#F4F3F1",
      text: "#2B2B30",
      accent: "#2B2B30",
      line: "#D6D5D1",
      third: "#FF4FA3",
    },
  },
  // Paletas do app do grupo. As cores são as mesmas do tokens.css.
  floresta: groupPalette("floresta", "#31563C", "#E9F1E9", "#9BC5A2", "#293B2E"),
  salvia: groupPalette("salvia", "#5B7562", "#EDF2EC", "#A9C4B0", "#2A382E"),
  sereno: groupPalette("sereno", "#41677A", "#E8F0F4", "#9CC3D6", "#26363D"),
  terracota: groupPalette("terracota", "#8C6450", "#F3EBE5", "#DBB5A1", "#3A2F29"),
  // Na personalizada, a tela troca c30 e c10 pelas cores que a pessoa escolheu.
  personalizada: groupPalette("personalizada", "#31563C", "#E9F1E9", "#9BC5A2", "#293B2E"),
};

/** Os 3 códigos de cor da paleta, como aparecem no cartão. Ex.: "EDEDED · 141414 · DCF56E". */
export function paletteHexText(palette: Palette): string {
  const info = PALETTE_CATALOG[palette];
  return [info.c60, info.c30, info.c10].map((hex) => hex.slice(1)).join(" · ");
}

/**
 * Cores de amostra do cartão de um modo. O cartão do Calmo acompanha a paleta escolhida
 * (e, nas paletas do grupo, o tema claro ou escuro).
 */
export function getModeSwatch(mode: DisplayMode, palette: Palette, dark = false): ModeSwatch {
  if (mode !== "calmo") return MODE_CATALOG[mode].swatch;
  const info = PALETTE_CATALOG[palette];
  return dark && info.swatchDark ? info.swatchDark : info.swatch;
}

/** Texto do chip ao lado do título "Paleta de cores". */
export function getPaletteNote(mode: DisplayMode, palette: Palette): string {
  return mode === "calmo"
    ? `Paleta ativa: ${PALETTE_CATALOG[palette].name}`
    : `Modo ${MODE_CATALOG[mode].name}: cores próprias`;
}

/**
 * Lista "O que muda no modo X". No modo Calmo com uma paleta que não é a Padrão,
 * a primeira linha (Cores) descreve a paleta.
 */
export function getModeChanges(mode: DisplayMode, palette: Palette): readonly ModeChange[] {
  const changes = MODE_CATALOG[mode].changes;
  if (mode !== "calmo" || palette === "padrao") return changes;
  if (isGroupPalette(palette)) {
    return [
      {
        topic: "Cores",
        text: `Paleta ${PALETTE_CATALOG[palette].name}, do app do grupo: fundo verde-claro (ou escuro), cor principal nos botões e no que é agora, cor suave nos selos.`,
      },
      ...changes.slice(1),
    ];
  }
  return [
    {
      topic: "Cores",
      text: `Paleta ${PALETTE_CATALOG[palette].name}: fundo na cor principal, blocos na secundária e a cor de destaque só na ação principal.`,
    },
    ...changes.slice(1),
  ];
}

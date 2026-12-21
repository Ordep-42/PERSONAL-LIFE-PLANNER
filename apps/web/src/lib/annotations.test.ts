import type { StrokeAnnotation, TextAnnotation } from "@planner/shared/schemas/annotation";
import { describe, expect, it } from "vitest";
import {
  annotationKey,
  describeAnnotation,
  distanceToSegment,
  findAnnotationAt,
  hitsStroke,
  hitsText,
  outlineToSvgPath,
  strokeSize,
  strokeToSvgPath,
  toStrokePoint,
  toolHint,
  toolUsesPointer,
} from "./annotations";

const base = { documentId: "doc", surface: "pdf", page: 1, color: "preto" } as const;

// Traço horizontal no meio da página, de 20% a 80% da largura.
const pen: StrokeAnnotation = {
  ...base,
  id: "a1",
  kind: "caneta",
  points: [
    [0.2, 0.5, 0.5],
    [0.5, 0.5, 0.5],
    [0.8, 0.5, 0.5],
  ],
};

const marker: StrokeAnnotation = { ...pen, id: "a2", kind: "marca", color: "destaque" };

const note: TextAnnotation = {
  ...base,
  id: "a3",
  kind: "texto",
  x: 0.1,
  y: 0.1,
  text: "cai na prova!\nlembrar a ordem",
  fontSize: 0.034,
};

const W = 700;
const H = 990;

describe("dica da ferramenta", () => {
  it("mostra ferramenta e cor", () => {
    expect(toolHint("caneta", "preto")).toBe("Caneta · preto");
    expect(toolHint("marca", "destaque")).toBe("Marca-texto · destaque");
    expect(toolHint("texto", "cinza")).toBe("Caixa de texto · cinza");
  });

  it("borracha e selecionar não mostram cor", () => {
    expect(toolHint("borracha", "preto")).toBe("Borracha");
    expect(toolHint("ponteiro", "preto")).toBe("Selecionando");
  });

  it("só Selecionar não captura o ponteiro", () => {
    expect(toolUsesPointer("ponteiro")).toBe(false);
    expect(toolUsesPointer("caneta")).toBe(true);
    expect(toolUsesPointer("borracha")).toBe(true);
  });
});

describe("posição do ponteiro → ponto do traço", () => {
  const rect = { left: 100, top: 50, width: 400, height: 800 };

  it("converte para fração da página", () => {
    expect(toStrokePoint(300, 450, rect, 0.7)).toEqual([0.5, 0.5, 0.7]);
  });

  it("não deixa o ponto sair da página", () => {
    expect(toStrokePoint(0, 5000, rect, 0.5)).toEqual([0, 1, 0.5]);
  });

  it("usa pressão 0.5 quando o aparelho não informa pressão", () => {
    expect(toStrokePoint(300, 450, rect, 0)[2]).toBe(0.5);
  });
});

describe("traço → caminho SVG", () => {
  it("gera um caminho fechado", () => {
    const d = strokeToSvgPath(pen.points, "caneta", W, H);
    expect(d.startsWith("M ")).toBe(true);
    expect(d.endsWith(" Z")).toBe(true);
    expect(d).not.toContain("NaN");
  });

  it("um ponto só também vira desenho (um pingo)", () => {
    const d = strokeToSvgPath([[0.5, 0.5, 0.5]], "caneta", W, H);
    expect(d.length).toBeGreaterThan(10);
  });

  it("sem pontos ou sem tamanho devolve vazio", () => {
    expect(strokeToSvgPath([], "caneta", W, H)).toBe("");
    expect(strokeToSvgPath(pen.points, "caneta", 0, 0)).toBe("");
    expect(outlineToSvgPath([])).toBe("");
  });

  it("o marca-texto é mais grosso que a caneta e os dois crescem com a página", () => {
    expect(strokeSize("marca", W)).toBeGreaterThan(strokeSize("caneta", W));
    expect(strokeSize("caneta", 1400)).toBeGreaterThan(strokeSize("caneta", 700));
  });
});

describe("borracha", () => {
  it("calcula a distância até um segmento", () => {
    expect(distanceToSegment({ x: 5, y: 3 }, { x: 0, y: 0 }, { x: 10, y: 0 })).toBe(3);
    // Depois da ponta do segmento, vale a distância até a ponta.
    expect(distanceToSegment({ x: 13, y: 4 }, { x: 0, y: 0 }, { x: 10, y: 0 })).toBe(5);
    // Segmento de tamanho zero.
    expect(distanceToSegment({ x: 3, y: 4 }, { x: 0, y: 0 }, { x: 0, y: 0 })).toBe(5);
  });

  it("acerta o traço quando toca nele e erra quando está longe", () => {
    expect(hitsStroke(pen, { x: 350, y: 497 }, W, H, 6)).toBe(true);
    expect(hitsStroke(pen, { x: 350, y: 600 }, W, H, 6)).toBe(false);
    expect(hitsStroke(pen, { x: 50, y: 495 }, W, H, 6)).toBe(false);
  });

  it("o marca-texto, por ser grosso, é acertado de mais longe", () => {
    const target = { x: 350, y: 495 + 12 };
    expect(hitsStroke(pen, target, W, H, 6)).toBe(false);
    expect(hitsStroke(marker, target, W, H, 6)).toBe(true);
  });

  it("acerta a nota de texto dentro da caixa dela", () => {
    expect(hitsText(note, { x: 100, y: 120 }, W, H, 6)).toBe(true);
    expect(hitsText(note, { x: 600, y: 800 }, W, H, 6)).toBe(false);
  });

  it("devolve a anotação que está por cima", () => {
    const list = [pen, marker, note];
    expect(findAnnotationAt(list, { x: 0.5, y: 0.5 }, W, H)).toBe("a2");
    expect(findAnnotationAt([pen], { x: 0.5, y: 0.5 }, W, H)).toBe("a1");
    expect(findAnnotationAt(list, { x: 0.15, y: 0.12 }, W, H)).toBe("a3");
    expect(findAnnotationAt(list, { x: 0.9, y: 0.9 }, W, H)).toBeNull();
  });
});

describe("textos de apoio", () => {
  it("monta a chave por documento, superfície e página", () => {
    expect(annotationKey("doc", "pdf", 2)).toBe("doc:pdf:2");
    expect(annotationKey("doc", "caderno", 2)).not.toBe(annotationKey("doc", "pdf", 2));
  });

  it("descreve cada tipo para a lista da página", () => {
    expect(describeAnnotation(pen)).toBe("Caneta");
    expect(describeAnnotation(marker)).toBe("Marca-texto");
    expect(describeAnnotation(note)).toBe("Nota: cai na prova! lembrar a ordem");
  });
});

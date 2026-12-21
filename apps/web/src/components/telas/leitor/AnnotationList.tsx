"use client";

import type { Annotation } from "@planner/shared/schemas/annotation";
import { Trash2 } from "lucide-react";
import { Button, Card, Label } from "@/components/ui";
import { COLOR_VALUE, annotationKey, describeAnnotation } from "@/lib/annotations";
import { NO_ANNOTATIONS, useAnnotationsStore, type PageRef } from "@/lib/store/annotations";

type AnnotationListProps = {
  pageRef: PageRef;
  /** `false` quando a página não aceita anotações (material sem arquivo). */
  canAnnotate: boolean;
  onAddNote: () => void;
};

/** Marquinha de cada tipo: quadrado = marca-texto, anel = caneta, risco = nota. */
function KindMark({ annotation }: { annotation: Annotation }) {
  const color = COLOR_VALUE[annotation.color];
  if (annotation.kind === "marca") {
    return (
      <span
        aria-hidden="true"
        className="mt-[3px] size-3 shrink-0 rounded-[3px]"
        style={{ background: color }}
      />
    );
  }
  if (annotation.kind === "caneta") {
    return (
      <span
        aria-hidden="true"
        className="mt-[3px] box-border size-3 shrink-0 rounded-full border-2"
        style={{ borderColor: color }}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="mt-[9px] h-0.5 w-3 shrink-0"
      style={{ background: color }}
    />
  );
}

/** Dá um número aos traços do mesmo tipo: "Caneta 1", "Caneta 2"... As notas mostram o texto. */
function listLabels(annotations: readonly Annotation[]): string[] {
  const counters = { caneta: 0, marca: 0 };
  return annotations.map((annotation) => {
    if (annotation.kind === "texto") return describeAnnotation(annotation);
    counters[annotation.kind] += 1;
    return `${describeAnnotation(annotation)} ${counters[annotation.kind]}`;
  });
}

/**
 * "Anotações desta página": lista de verdade, com o tipo de cada anotação e um botão
 * para apagar. É também o caminho de quem usa só o teclado: dá para apagar pela lista
 * e criar uma nota de texto pelo botão "Adicionar nota".
 */
export function AnnotationList({ pageRef, canAnnotate, onAddNote }: AnnotationListProps) {
  const key = annotationKey(pageRef.documentId, pageRef.surface, pageRef.page);
  const annotations = useAnnotationsStore((s) => s.byPage[key]) ?? NO_ANNOTATIONS;
  const remove = useAnnotationsStore((s) => s.remove);
  const labels = listLabels(annotations);

  return (
    <Card
      as="section"
      aria-label="Anotações desta página"
      padding="none"
      className="px-[22px] py-5"
    >
      <Label as="h2">Anotações desta página</Label>
      {annotations.length > 0 ? (
        <ul className="m-0 mt-2.5 flex list-none flex-col p-0">
          {annotations.map((annotation, index) => (
            <li
              key={annotation.id}
              className="border-line flex items-start gap-3 border-t py-1 text-[14px] leading-[1.4]"
            >
              <span className="flex flex-1 items-start gap-3 py-[9px]">
                <KindMark annotation={annotation} />
                <span className="min-w-0 break-words">{labels[index]}</span>
              </span>
              <button
                type="button"
                aria-label={`Apagar anotação: ${labels[index]}`}
                onClick={() => remove(pageRef, annotation.id)}
                className="text-muted flex size-11 shrink-0 items-center justify-center rounded-full bg-transparent"
              >
                <Trash2 size={16} strokeWidth={2} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted border-line mt-2.5 border-t pt-3 text-[14px]">
          Nenhuma anotação nesta página.
        </p>
      )}
      {/* Lido pelo leitor de tela quando uma anotação entra ou sai. */}
      <p role="status" className="visually-hidden">
        {annotations.length === 1
          ? "1 anotação nesta página."
          : `${annotations.length} anotações nesta página.`}
      </p>
      <Button
        variant="secondary"
        size="sm"
        className="mt-3 w-full"
        disabled={!canAnnotate}
        onClick={onAddNote}
      >
        Adicionar nota
      </Button>
    </Card>
  );
}

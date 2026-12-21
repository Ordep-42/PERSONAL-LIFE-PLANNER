import type { Course } from "@planner/shared/schemas/course";
import { Card, Label } from "@/components/ui";
import { cn } from "@/lib/cn";

type QuizPanelProps = { course: Course };

/** Nota com vírgula, do jeito brasileiro. Ex.: 7.5 → "7,5". */
function formatScore(score: number): string {
  return String(score).replace(".", ",");
}

/** Simulados da disciplina: última nota em número grande e barras das últimas notas. */
export function QuizPanel({ course }: QuizPanelProps) {
  const { quiz } = course;
  const lastIndex = quiz.history.length - 1;

  return (
    <Card
      as="section"
      aria-label="Simulados"
      padding="none"
      className="flex flex-col gap-2.5 px-6 py-[22px]"
    >
      <Label>Simulados · {course.shortName}</Label>
      <div className="flex items-end gap-3">
        <div className="big-number text-[64px] leading-[.9] tracking-[-0.05em]">
          {quiz.lastScore}
        </div>
        <div className="text-ink-2 pb-1.5 text-[14px]">
          última nota
          <br />
          <span className="text-muted font-mono text-[12px]">{quiz.info}</span>
        </div>
      </div>
      {quiz.history.length > 0 ? (
        <div
          role="img"
          aria-label={`Notas dos últimos simulados, da mais antiga para a mais nova: ${quiz.history
            .map(formatScore)
            .join("; ")}. A última está em destaque.`}
          className="flex h-16 items-end gap-2 pt-1.5"
        >
          {quiz.history.map((score, index) => (
            <div key={index} className="flex flex-1 flex-col items-center gap-1">
              {/* Altura proporcional à nota: 10 = 48px. A última barra usa a cor de destaque. */}
              <div
                className={cn("w-full rounded-md", index === lastIndex ? "bg-hi" : "bg-accent")}
                style={{ height: Math.round((score / 10) * 48) }}
              />
              <span className="text-muted font-mono text-[10px]">{formatScore(score)}</span>
            </div>
          ))}
        </div>
      ) : null}
    </Card>
  );
}

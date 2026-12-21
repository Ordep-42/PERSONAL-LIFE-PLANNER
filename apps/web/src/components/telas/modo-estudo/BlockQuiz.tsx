"use client";

import { studyQuiz } from "@planner/shared/mocks/study-mode";
import { Card } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useStudyStore } from "@/lib/store/study";

/**
 * Quiz do fim do bloco. A resposta escolhida muda de cor:
 * certa = preta (cor de bloco escuro); errada = cinza. A explicação aparece embaixo.
 * A diferença não é só de cor: o texto da explicação começa com "Certo." ou "Ainda não.".
 */
export function BlockQuiz() {
  const answers = useStudyStore((s) => s.quizAnswers);
  const answerQuiz = useStudyStore((s) => s.answerQuiz);

  return (
    <Card size="sm" padding="none" className="flex flex-col gap-3 px-[22px] py-5">
      <h2 className="text-[18px] font-semibold">No fim do bloco: 3 perguntas</h2>
      {studyQuiz.map((question) => {
        const picked = answers[question.id];
        const feedback =
          picked === undefined
            ? ""
            : picked === question.correctOptionId
              ? question.feedbackRight
              : question.feedbackWrong;
        return (
          <div key={question.id} className="flex flex-col gap-3">
            <p id={`pergunta-${question.id}`} className="text-[15px] leading-normal">
              {question.question}
            </p>
            <div
              role="group"
              aria-labelledby={`pergunta-${question.id}`}
              className="flex flex-wrap gap-2"
            >
              {question.options.map((option) => {
                const chosen = picked === option.id;
                const right = option.id === question.correctOptionId;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={chosen}
                    onClick={() => answerQuiz(question.id, option.id)}
                    className={cn(
                      "min-h-11 rounded-full border px-[18px] text-[15px] font-semibold",
                      !chosen && "bg-surface text-ink border-border",
                      chosen && right && "bg-accent text-on-accent border-transparent",
                      chosen && !right && "bg-muted text-surface border-transparent",
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            <p role="status" className="text-ink-2 min-h-5 text-[14px]">
              {feedback}
            </p>
          </div>
        );
      })}
    </Card>
  );
}

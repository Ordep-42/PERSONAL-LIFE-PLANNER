import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui";

type PeriodNavProps = {
  /** O período mostrado. Ex.: "Dezembro de 2026" ou "2026". */
  label: string;
  previousLabel: string;
  nextLabel: string;
  onPrevious: () => void;
  onNext: () => void;
  /** Botão para voltar ao período de hoje. `null` = já está nele, o botão não aparece. */
  backLabel: string | null;
  onBack: () => void;
};

/** Título do período (mês ou ano) com os botões de voltar e avançar. */
export function PeriodNav({
  label,
  previousLabel,
  nextLabel,
  onPrevious,
  onNext,
  backLabel,
  onBack,
}: PeriodNavProps) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      {/* aria-live: o leitor de tela diz o novo mês ou ano quando a pessoa troca. */}
      <h2 aria-live="polite" className="px-1 text-[20px] font-semibold">
        {label}
      </h2>
      <div className="flex flex-wrap items-center gap-2">
        {backLabel ? (
          <Button variant="secondary" size="sm" onClick={onBack}>
            {backLabel}
          </Button>
        ) : null}
        <Button
          variant="secondary"
          size="sm"
          aria-label={previousLabel}
          onClick={onPrevious}
          className="w-11 px-0"
        >
          <ChevronLeft size={18} strokeWidth={2} aria-hidden="true" />
        </Button>
        <Button
          variant="secondary"
          size="sm"
          aria-label={nextLabel}
          onClick={onNext}
          className="w-11 px-0"
        >
          <ChevronRight size={18} strokeWidth={2} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

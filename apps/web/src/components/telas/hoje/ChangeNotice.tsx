import { Button } from "@/components/ui";

type ChangeNoticeProps = {
  /** Começo em negrito. Ex.: "1 mudança avisada com antecedência:" */
  lead: string;
  text: string;
  onAcknowledge: () => void;
};

/**
 * Aviso de mudança no dia. Regra do produto: toda mudança é avisada antes,
 * e o app diz que o resto continua igual.
 */
export function ChangeNotice({ lead, text, onAcknowledge }: ChangeNoticeProps) {
  return (
    <section
      aria-label="Mudança no dia"
      className="border-line bg-surface flex flex-wrap items-center gap-4 rounded-[14px] border px-5 py-4"
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
        className="text-ink shrink-0"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
      <p className="flex-[1_1_320px] text-base leading-[1.45]">
        <strong>{lead}</strong> {text}
      </p>
      <Button variant="secondary" onClick={onAcknowledge}>
        Entendi
      </Button>
    </section>
  );
}

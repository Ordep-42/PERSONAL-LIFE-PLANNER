import { formatRoutineTime } from "@/lib/routines";

type WhatsAppPreviewProps = {
  /** O que está escrito no campo "O que é". */
  title: string;
  /** Horário no formato "HH:MM". */
  time: string;
};

/**
 * Prévia de como o aviso chega no WhatsApp. O texto acompanha o formulário.
 * Regra do produto: a mesma mensagem, com as mesmas palavras, toda vez.
 */
export function WhatsAppPreview({ title, time }: WhatsAppPreviewProps) {
  const text = title.trim() || "Enviar relatório da bolsa";
  const hour = /^\d{2}:\d{2}$/.test(time) ? formatRoutineTime(time) : "09h00";

  return (
    <section
      aria-label="Como chega no WhatsApp"
      className="bg-surface-2 rounded-card-sm flex flex-col gap-2.5 p-[18px]"
    >
      <h2 className="text-ink text-[14px] font-semibold">Como chega no WhatsApp</h2>
      <p
        className="bg-surface max-w-[92%] self-start rounded-[4px_12px_12px_12px] px-3.5 py-3 text-[15px] leading-normal break-words"
        style={{ boxShadow: "0 1px 0 rgba(0,0,0,.06)" }}
      >
        <strong>Personal Life Planner</strong>
        <br />
        Amanhã, {hour}: {text}.
        <br />
        Responda <strong>1</strong> para marcar como feito ou <strong>2</strong> para adiar 1 hora.
      </p>
      <p className="text-ink-2 text-[13px]">A mesma mensagem, com as mesmas palavras, toda vez.</p>
    </section>
  );
}

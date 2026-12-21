import type { ReactNode } from "react";

type FormFieldProps = {
  /** id do campo (input ou select) que este rótulo descreve. */
  htmlFor: string;
  label: string;
  /** Mensagem de erro. Quando existe, aparece embaixo do campo. */
  error?: string;
  /** Explicação curta embaixo do campo (opcional). */
  hint?: string;
  children: ReactNode;
};

/** Classes dos campos de texto e de seleção (44px de altura, borda cinza). */
export const FIELD_CLASSES =
  "border-border bg-surface text-ink min-h-11 w-full rounded-[10px] border px-3 text-[15px]";

/** Ids usados no `aria-describedby` do campo, para o leitor de tela ler a dica e o erro. */
export function describedBy(id: string, error?: string, hint?: string): string | undefined {
  const ids = [hint ? `${id}-dica` : null, error ? `${id}-erro` : null].filter(Boolean);
  return ids.length > 0 ? ids.join(" ") : undefined;
}

/** Um campo de formulário: rótulo em cima, campo, e a dica ou o erro embaixo. */
export function FormField({ htmlFor, label, error, hint, children }: FormFieldProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-ink-2 text-[14px]">
        {label}
      </label>
      {children}
      {hint ? (
        <p id={`${htmlFor}-dica`} className="text-muted text-[13px]">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${htmlFor}-erro`} className="text-ink text-[13px] font-semibold">
          Erro: {error}
        </p>
      ) : null}
    </div>
  );
}

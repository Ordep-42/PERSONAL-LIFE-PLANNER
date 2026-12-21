import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type PageHeaderProps = {
  /** Linha pequena acima do título. */
  eyebrow?: ReactNode;
  /** `mono` = rótulo em maiúsculas (padrão). `text` = texto comum cinza (como a data na tela Hoje). */
  eyebrowStyle?: "mono" | "text";
  title: ReactNode;
  /** Texto de apoio abaixo do título. */
  description?: ReactNode;
  /** Botões e controles à direita. */
  actions?: ReactNode;
  className?: string;
};

/** Cabeçalho da página: rótulo em cima, título (h1) e ações à direita. */
export function PageHeader({
  eyebrow,
  eyebrowStyle = "mono",
  title,
  description,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="min-w-0">
        {eyebrow ? (
          <div className={eyebrowStyle === "mono" ? "label-mono" : "text-muted text-[15px]"}>
            {eyebrow}
          </div>
        ) : null}
        <h1 className="mt-1.5 text-[28px] leading-[1.2] font-semibold tracking-[-0.02em] md:text-[34px]">
          {title}
        </h1>
        {description ? (
          <p className="text-muted mt-2 max-w-[720px] text-base leading-normal">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2.5">{actions}</div> : null}
    </header>
  );
}

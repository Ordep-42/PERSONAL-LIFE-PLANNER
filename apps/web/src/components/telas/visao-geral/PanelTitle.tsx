import { ChevronRight } from "lucide-react";
import Link from "next/link";

type PanelTitleProps = {
  title: string;
  sub: string;
  /** Link opcional à direita. Ex.: "Ver tarefas" → /tarefas. */
  link?: { href: string; label: string };
};

/** Título de um painel da Visão geral, com uma frase de apoio e um link para a tela completa. */
export function PanelTitle({ title, sub, link }: PanelTitleProps) {
  return (
    <div className="mb-2 flex flex-wrap items-start justify-between gap-x-3">
      <div className="min-w-0">
        <h2 className="text-[20px] font-semibold">{title}</h2>
        <p className="text-muted mt-1 text-[14px]">{sub}</p>
      </div>
      {link ? (
        <Link
          href={link.href}
          className="text-ink -mr-1 inline-flex min-h-11 items-center gap-1 text-[14px] font-medium"
        >
          {link.label}
          <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}

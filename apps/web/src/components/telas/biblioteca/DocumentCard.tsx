import type { DocumentKind, LibraryDocument } from "@planner/shared/schemas/document";
import { ButtonLink, Card, ProgressBar } from "@/components/ui";
import { cn } from "@/lib/cn";
import { KIND_LABEL } from "@/lib/library";

/*
 * Capa tipográfica (sem imagem). A cor depende do tipo (DESIGN.md 5.7):
 * livro = preto, PDF = cinza, artigo = cinza claro, nota à mão = destaque.
 * Os tipos também diferem em claridade, não só no tom.
 */
const COVER: Record<DocumentKind, string> = {
  livro: "bg-accent text-on-accent",
  pdf: "bg-column text-ink",
  artigo: "bg-surface-2 text-ink",
  mao: "bg-hi text-on-hi",
};

type DocumentCardProps = { document: LibraryDocument };

/** Cartão de um material: capa, título, autor, barra de leitura e link para o leitor. */
export function DocumentCard({ document }: DocumentCardProps) {
  return (
    <Card as="article" padding="none" className="flex flex-col gap-2.5 p-3.5">
      <div
        aria-hidden="true"
        className={cn(
          "flex h-[150px] flex-col justify-between rounded-xl p-3.5",
          COVER[document.kind],
        )}
      >
        <span className="font-mono text-[10px] tracking-[.06em] uppercase opacity-75">
          {KIND_LABEL[document.kind]}
        </span>
        <span className="text-[17px] leading-[1.2] font-semibold tracking-[-0.01em]">
          {document.title}
        </span>
      </div>
      <div>
        <h2 className="text-[15px] leading-[1.3] font-semibold">{document.title}</h2>
        <p className="text-muted mt-0.5 text-[13px]">
          <span className="visually-hidden">{KIND_LABEL[document.kind]}. </span>
          {document.author}
        </p>
      </div>
      <div className="mt-auto flex items-center gap-2">
        <ProgressBar
          value={document.progress}
          height={6}
          label={`Leitura de ${document.title}`}
          className="flex-1"
        />
        <span className="text-muted font-mono text-[11px]">{document.progress}%</span>
      </div>
      <ButtonLink
        href={`/biblioteca/${document.id}`}
        variant="secondary"
        size="sm"
        className="text-[13px]"
        aria-label={`Abrir no leitor: ${document.title}`}
      >
        Abrir no leitor
      </ButtonLink>
    </Card>
  );
}

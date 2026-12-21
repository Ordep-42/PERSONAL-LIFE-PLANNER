"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Button, Card, buttonClasses } from "@/components/ui";
import { downloadBlob, formatBytes, getBlob } from "@/lib/file-store";
import { fileTypeLabel, isPdfFile, isValidLinkUrl } from "@/lib/library-files";
import { useWorkspaceStore } from "@/lib/store/workspace";
import { FileComments } from "./FileComments";
import { FilePage } from "./FilePage";
import { PageNav } from "./PageNav";
import { useWorkspaceHydrated } from "./useWorkspaceHydrated";

/** Resultado de procurar o conteúdo do arquivo no IndexedDB. */
type Loaded = { id: string; url: string | null; failed: boolean };

/** Aviso em cartão, com o link de volta para a Biblioteca. */
function ReaderNotice({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <Card padding="none" className="flex flex-col items-start gap-3 px-6 py-5">
      <p role="status" className="text-ink-2 max-w-[640px] text-[15px] leading-normal">
        {children}
      </p>
      <div className="flex flex-wrap gap-2.5">
        {action}
        <Link href="/biblioteca#seus-arquivos" className={buttonClasses("secondary", "sm")}>
          Voltar para a Biblioteca
        </Link>
      </div>
    </Card>
  );
}

/**
 * Leitor de um PDF que a pessoa enviou. O endereço é /biblioteca/arquivo?id=<id do arquivo>.
 * 1. Lê o `id` do endereço e procura o registro na lista `files`.
 * 2. Busca o conteúdo no IndexedDB e cria um endereço temporário (URL.createObjectURL).
 * 3. Desenha a página com o pdf.js. A última página lida fica salva (`readingPositions`).
 */
export function FileReader() {
  const id = useSearchParams().get("id") ?? "";
  const hydrated = useWorkspaceHydrated();
  const file = useWorkspaceStore((s) => s.files.find((item) => item.id === id));
  const savedPage = useWorkspaceStore((s) => s.readingPositions[id]);
  const setReadingPosition = useWorkspaceStore((s) => s.setReadingPosition);

  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [numPages, setNumPages] = useState<{ id: string; total: number } | null>(null);
  const [downloadNotice, setDownloadNotice] = useState("");

  const canLoad = hydrated && file !== undefined && isPdfFile(file);

  useEffect(() => {
    if (!canLoad) return;
    let cancelled = false;
    let url: string | null = null;
    getBlob(id)
      .then((blob) => {
        if (cancelled) return;
        url = blob ? URL.createObjectURL(blob) : null;
        setLoaded({ id, url, failed: false });
      })
      .catch(() => {
        if (!cancelled) setLoaded({ id, url: null, failed: true });
      });
    return () => {
      cancelled = true;
      // Libera o endereço temporário ao sair da tela ou trocar de arquivo.
      if (url) URL.revokeObjectURL(url);
    };
  }, [canLoad, id]);

  if (!hydrated) {
    return (
      <p role="status" className="text-muted text-[15px]">
        Abrindo o arquivo…
      </p>
    );
  }

  if (!id) {
    return (
      <ReaderNotice>
        Nenhum arquivo foi escolhido. Abra a Biblioteca, vá até Seus arquivos e use o botão Abrir de
        um PDF.
      </ReaderNotice>
    );
  }

  if (!file) {
    return (
      <ReaderNotice>
        Este arquivo não está na sua Biblioteca neste navegador. Ele pode ter sido apagado ou
        adicionado em outro aparelho.
      </ReaderNotice>
    );
  }

  if (file.source === "link") {
    return (
      <ReaderNotice
        action={
          file.url && isValidLinkUrl(file.url) ? (
            <a
              href={file.url}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses("primary", "sm")}
            >
              Abrir o link em outra aba
            </a>
          ) : undefined
        }
      >
        {file.name} é um link. O leitor do Planner só mostra arquivos PDF.
      </ReaderNotice>
    );
  }

  if (!isPdfFile(file)) {
    return (
      <ReaderNotice
        action={
          <Button
            size="sm"
            onClick={() => {
              getBlob(file.id)
                .then((blob) => {
                  if (blob) downloadBlob(blob, file.name);
                  else setDownloadNotice("O conteúdo deste arquivo não está neste navegador.");
                })
                .catch(() => setDownloadNotice("Não foi possível ler este arquivo."));
            }}
          >
            Baixar o arquivo
          </Button>
        }
      >
        {file.name} é um arquivo do tipo {fileTypeLabel(file)}. O leitor do Planner só mostra PDF.
        Você pode baixar o arquivo e abrir em outro programa. {downloadNotice}
      </ReaderNotice>
    );
  }

  const current = loaded?.id === id ? loaded : null;
  const total = numPages?.id === id ? numPages.total : null;
  // Se a página salva for maior que o total (arquivo trocado), fica na última.
  const page = Math.max(1, Math.min(savedPage ?? 1, total ?? Number.MAX_SAFE_INTEGER));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[20px] leading-[1.3] font-semibold break-words">{file.name}</h2>
          <p className="text-muted mt-0.5 text-[13px]">
            PDF · {formatBytes(file.size)} · Pasta: {file.folder}
          </p>
        </div>
        {current?.url ? (
          <PageNav page={page} total={total} onChange={(next) => setReadingPosition(id, next)} />
        ) : null}
      </div>

      {current === null ? (
        <p role="status" className="text-muted text-[15px]">
          Buscando o arquivo neste navegador…
        </p>
      ) : current.url === null ? (
        <ReaderNotice>
          {current.failed
            ? "Não foi possível ler os arquivos guardados neste navegador."
            : "O registro deste arquivo existe, mas o conteúdo não está guardado neste navegador. Adicione o arquivo de novo na Biblioteca."}
        </ReaderNotice>
      ) : (
        <div className="flex flex-wrap items-start gap-6">
          <section aria-label="Página" className="flex min-w-0 flex-[3_1_560px] justify-center">
            <FilePage
              fileUrl={current.url}
              page={page}
              onPdfLoad={(pages) => setNumPages({ id, total: pages })}
            />
          </section>
          <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-4">
            <FileComments docId={file.id} docName={file.name} page={page} />
            <p className="text-muted px-1 text-[13px] leading-normal">
              A página em que você parou fica salva. Na próxima vez, o arquivo abre nela.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

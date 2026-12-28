import { FileText, Upload } from "lucide-react";

import { DeleteRecordButton } from "@/components/app/delete-record-button";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeading } from "@/components/app/page-heading";
import { Card, CardContent } from "@/components/ui/card";
import { requireUserId } from "@/modules/auth/session";
import { findNavItem } from "@/modules/core/navigation";
import { formatBytes } from "@/modules/core/utils";
import { getLibraryForUser } from "@/modules/planner/queries";

import {
  DocActions,
  LibraryFolderFilter,
  LibraryLinkAndFolderButtons,
  UploadFilesButton,
} from "./library-client";

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ folder?: string }>;
}) {
  const { folder } = await searchParams;
  const userId = await requireUserId();
  const library = await getLibraryForUser(userId);
  const { docs, folders } = library;
  const item = findNavItem("/biblioteca");
  const selectedFolder =
    folder && (folder === "all" || folders.includes(folder)) ? folder : "all";
  const visible = docs.filter(
    (doc) => selectedFolder === "all" || doc.folder === selectedFolder,
  );
  const fileCount = docs.filter((doc) => doc.source === "file").length;

  return (
    <div>
      <PageHeading title={item.label} description={item.description} />

      <Card className="mb-6 border-dashed">
        <CardContent className="flex flex-col items-center justify-center px-6 py-8 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <Upload className="size-5" />
          </div>
          <h3 className="mt-3 text-base font-bold text-foreground">
            Adicione arquivos à sua biblioteca
          </h3>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Os arquivos são armazenados no banco de dados (PostgreSQL), não
            apenas registrados como metadados.
          </p>
          <UploadFilesButton />
          <LibraryLinkAndFolderButtons />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-bold tracking-tight text-foreground">
              Biblioteca pessoal
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {docs.length} itens · {fileCount} arquivos
            </p>
          </div>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <LibraryFolderFilter
              selectedFolder={selectedFolder}
              folders={folders}
            />
            <span className="text-xs text-muted-foreground">
              Armazenamento no servidor
            </span>
          </div>

          {visible.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-wrap items-center gap-3 border-b border-border py-3 last:border-b-0"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-accent-foreground">
                <FileText className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <b className="block truncate text-sm font-semibold text-foreground">
                  {doc.name || "Link sem título"}
                </b>
                <span className="block truncate text-xs text-muted-foreground">
                  {doc.type} · {formatBytes(doc.size)} · {doc.folder}
                  {doc.tags.length
                    ? ` · ${doc.tags.map((tag) => `#${tag}`).join(" ")}`
                    : ""}
                </span>
              </div>
              <DocActions doc={doc} />
              <DeleteRecordButton
                entityKey="docs"
                id={doc.id}
                ariaLabel="Excluir arquivo"
                title="Excluir arquivo?"
                description={`"${doc.name}" e suas anotações serão removidos.`}
              />
            </div>
          ))}
          {visible.length === 0 ? (
            <EmptyState text="Sua biblioteca está vazia. Adicione arquivos ou links." />
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

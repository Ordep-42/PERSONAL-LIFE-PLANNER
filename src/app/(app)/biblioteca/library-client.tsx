"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, Folder, Link2, Plus, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { FormField } from "@/components/app/form-field";
import { SelectControl } from "@/components/app/select-control";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAction } from "@/hooks/use-action";
import type { Doc } from "@/modules/core/types";
import {
  addTagToDocAction,
  createFolderAction,
  createLinkDocAction,
  moveDocAction,
} from "@/modules/planner/actions";

export function UploadFilesButton() {
  const router = useRouter();
  const uploadRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function uploadFiles(files: FileList | null) {
    if (!files?.length) {
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      for (const file of Array.from(files)) {
        formData.append("files", file);
      }
      const response = await fetch("/api/files", {
        method: "POST",
        body: formData,
      });
      const result = (await response.json()) as {
        ok?: boolean;
        count?: number;
        error?: string;
      };
      if (!response.ok || !result.ok) {
        toast.error(result.error ?? "Não foi possível enviar os arquivos.");
        return;
      }
      toast.success(
        `${result.count ?? 0} arquivo(s) armazenado(s) no servidor.`,
      );
      router.refresh();
    } catch {
      toast.error("Não foi possível enviar os arquivos.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        className="mt-4"
        disabled={uploading}
        onClick={() => uploadRef.current?.click()}
      >
        <Upload className="size-4" />
        {uploading ? "Enviando..." : "Selecionar arquivos"}
      </Button>
      <input
        ref={uploadRef}
        hidden
        type="file"
        multiple
        onChange={(event) => {
          void uploadFiles(event.target.files);
          event.currentTarget.value = "";
        }}
      />
    </>
  );
}

const linkFormSchema = z.object({
  title: z.string(),
  url: z
    .url("Informe uma URL válida.")
    .refine(
      (value) => value.startsWith("http://") || value.startsWith("https://"),
      "A URL deve começar com http:// ou https://.",
    ),
});
type LinkFormValues = z.infer<typeof linkFormSchema>;

export function LibraryLinkAndFolderButtons() {
  const { run, pending } = useAction();
  const [open, setOpen] = useState(false);
  const form = useForm<LinkFormValues>({
    resolver: zodResolver(linkFormSchema),
    defaultValues: { title: "", url: "" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const ok = await run(() => createLinkDocAction(values), {
      success: "Link adicionado.",
    });
    if (ok) {
      setOpen(false);
      form.reset();
    }
  });

  return (
    <div className="mt-3 flex flex-wrap justify-center gap-2">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline">
            <Link2 className="size-4" /> Adicionar link
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Adicionar link</DialogTitle>
            <DialogDescription>
              Salve um endereço externo na sua biblioteca.
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            noValidate
            onSubmit={(event) => {
              void onSubmit(event);
            }}
          >
            <FormField label="Título" htmlFor="link-title">
              <Input
                id="link-title"
                placeholder="Dê um nome claro ao registro"
                {...form.register("title")}
              />
            </FormField>
            <FormField
              label="URL"
              htmlFor="link-url"
              error={form.formState.errors.url?.message}
            >
              <Input
                id="link-url"
                placeholder="https://..."
                {...form.register("url")}
              />
            </FormField>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={pending}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Salvando..." : "Salvar registro"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <Button
        type="button"
        variant="outline"
        disabled={pending}
        onClick={() => {
          const name = window.prompt("Nome da pasta");
          if (name?.trim()) {
            void run(() => createFolderAction(name), {
              success: "Pasta criada.",
            });
          }
        }}
      >
        <Folder className="size-4" /> Nova pasta
      </Button>
    </div>
  );
}

export function LibraryFolderFilter({
  selectedFolder,
  folders,
}: {
  selectedFolder: string;
  folders: string[];
}) {
  const router = useRouter();
  return (
    <div className="w-52">
      <SelectControl
        value={selectedFolder}
        onValueChange={(value) => {
          router.push(
            value === "all"
              ? "/biblioteca"
              : `/biblioteca?folder=${encodeURIComponent(value)}`,
          );
        }}
        options={[
          { value: "all", label: "Todas as pastas" },
          ...folders.map((folder) => ({ value: folder, label: folder })),
        ]}
      />
    </div>
  );
}

export function DocActions({ doc }: { doc: Doc }) {
  const router = useRouter();
  const { run } = useAction();

  return (
    <div className="flex items-center gap-0.5">
      <Button
        variant="ghost"
        size="icon"
        title="Adicionar etiqueta"
        aria-label="Adicionar etiqueta"
        onClick={() => {
          const tag = window.prompt("Etiqueta para este arquivo");
          if (tag?.trim()) {
            void run(() => addTagToDocAction(doc.id, tag));
          }
        }}
      >
        <Plus className="size-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        title="Mover para pasta"
        aria-label="Mover para pasta"
        onClick={() => {
          const folder = window.prompt("Pasta de destino", doc.folder);
          if (folder?.trim()) {
            void run(() => moveDocAction(doc.id, folder));
          }
        }}
      >
        <Folder className="size-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        title="Abrir"
        aria-label="Abrir"
        onClick={() => {
          if (doc.source === "link" && doc.url) {
            window.open(doc.url, "_blank", "noopener,noreferrer");
            return;
          }
          router.push(`/leitor?doc=${doc.id}`);
        }}
      >
        <Eye className="size-4" />
      </Button>
    </div>
  );
}

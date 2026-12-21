"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button, FIELD_CLASSES, FormField, Modal, describedBy } from "@/components/ui";
import { isValidLinkUrl } from "@/lib/library-files";

type LinkDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (link: { name: string; url: string }) => void;
};

type Errors = { name?: string; url?: string };

/** Janela "Adicionar link": nome e endereço (precisa começar com http:// ou https://). */
export function LinkDialog({ open, onOpenChange, onSave }: LinkDialogProps) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const nameRef = useRef<HTMLInputElement>(null);
  const urlRef = useRef<HTMLInputElement>(null);

  function close(next: boolean) {
    if (!next) {
      setName("");
      setUrl("");
      setErrors({});
    }
    onOpenChange(next);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = "Escreva o nome do link.";
    if (!isValidLinkUrl(url)) {
      next.url = "Escreva o endereço completo, começando com http:// ou https://.";
    }
    setErrors(next);
    if (next.name) {
      nameRef.current?.focus();
      return;
    }
    if (next.url) {
      urlRef.current?.focus();
      return;
    }
    onSave({ name: name.trim(), url: url.trim() });
    close(false);
  }

  return (
    <Modal
      open={open}
      onOpenChange={close}
      title="Adicionar link"
      description="O link entra na lista Seus arquivos. O Planner guarda só o endereço, não o conteúdo da página."
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <FormField htmlFor="link-nome" label="Nome" error={errors.name}>
          <input
            id="link-nome"
            ref={nameRef}
            type="text"
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={describedBy("link-nome", errors.name)}
            className={FIELD_CLASSES}
          />
        </FormField>
        <FormField
          htmlFor="link-endereco"
          label="Endereço (URL)"
          error={errors.url}
          hint="Exemplo: https://www.exemplo.org/artigo"
        >
          <input
            id="link-endereco"
            ref={urlRef}
            type="url"
            inputMode="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            aria-invalid={errors.url ? true : undefined}
            aria-describedby={describedBy("link-endereco", errors.url, "dica")}
            className={FIELD_CLASSES}
          />
        </FormField>
        <div className="flex flex-wrap justify-end gap-2.5">
          <Button variant="secondary" onClick={() => close(false)}>
            Cancelar
          </Button>
          <Button type="submit">Salvar link</Button>
        </div>
      </form>
    </Modal>
  );
}

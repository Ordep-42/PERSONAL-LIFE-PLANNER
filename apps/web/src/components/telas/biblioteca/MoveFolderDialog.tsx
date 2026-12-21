"use client";

import { useState, type FormEvent } from "react";
import { Button, FIELD_CLASSES, FormField, Modal } from "@/components/ui";

type MoveFolderDialogProps = {
  /** Nome do item que vai mudar de pasta. */
  fileName: string;
  /** Pasta onde o item está agora. */
  currentFolder: string;
  folders: readonly string[];
  onOpenChange: (open: boolean) => void;
  onMove: (folder: string) => void;
};

/**
 * Janela "Mover para pasta": escolhe uma das pastas que já existem.
 * (Para criar uma pasta, use o botão "Nova pasta" da seção.)
 * Só é desenhada enquanto está aberta, então sempre começa na pasta atual do item.
 */
export function MoveFolderDialog({
  fileName,
  currentFolder,
  folders,
  onOpenChange,
  onMove,
}: MoveFolderDialogProps) {
  // A pasta atual sempre aparece na lista, mesmo que tenha vindo de um backup antigo.
  const options = folders.includes(currentFolder) ? folders : [currentFolder, ...folders];
  const [folder, setFolder] = useState(currentFolder);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onMove(folder);
    onOpenChange(false);
  }

  return (
    <Modal
      open
      onOpenChange={onOpenChange}
      title="Mover para pasta"
      description={`Item: ${fileName}. Pasta atual: ${currentFolder}.`}
    >
      <form onSubmit={submit} className="flex flex-col gap-4">
        <FormField
          htmlFor="mover-pasta"
          label="Pasta de destino"
          hint="Para criar uma pasta, feche esta janela e use o botão Nova pasta."
        >
          <select
            id="mover-pasta"
            autoFocus
            value={folder}
            onChange={(event) => setFolder(event.target.value)}
            aria-describedby="mover-pasta-dica"
            className={FIELD_CLASSES}
          >
            {options.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </FormField>
        <div className="flex flex-wrap justify-end gap-2.5">
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="submit">Mover</Button>
        </div>
      </form>
    </Modal>
  );
}

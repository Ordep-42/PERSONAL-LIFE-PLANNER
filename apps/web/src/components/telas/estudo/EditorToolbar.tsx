"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type ToolButtonProps = {
  label: string;
  /** `true`/`false` = botão de ligar e desligar. `undefined` = botão comum. */
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
  className?: string;
  children: ReactNode;
};

function ToolButton({ label, pressed, disabled, onClick, className, children }: ToolButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
      // Sem isto, clicar no botão tiraria o cursor de dentro do texto.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn(
        "min-h-11 min-w-11 rounded-full border-0 px-3 text-[14px] disabled:opacity-50",
        pressed ? "bg-accent text-on-accent" : "bg-surface text-ink",
        className,
      )}
    >
      {children}
    </button>
  );
}

type EditorToolbarProps = {
  /** O editor Tiptap. `null` enquanto ele ainda não ligou. */
  editor: Editor | null;
  /** Mostra um aviso para os botões que só entram em fases futuras. */
  onNotice: (text: string) => void;
};

/**
 * Barra de formatação. Cada botão diz ao Tiptap o que fazer com o texto selecionado.
 * `aria-pressed` conta ao leitor de tela se a formatação está ligada onde o cursor está.
 */
export function EditorToolbar({ editor, onNotice }: EditorToolbarProps) {
  // Lê do editor só o que a barra precisa; redesenha quando o cursor muda de lugar.
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current?.isActive("bold") ?? false,
      italic: current?.isActive("italic") ?? false,
      title: current?.isActive("heading", { level: 2 }) ?? false,
      subtitle: current?.isActive("heading", { level: 3 }) ?? false,
      taskList: current?.isActive("taskList") ?? false,
      highlight: current?.isActive("highlight") ?? false,
    }),
  });
  const off = editor === null;

  return (
    <div
      role="group"
      aria-label="Formatação"
      className="bg-bg flex flex-wrap gap-1.5 rounded-[22px] p-1.5"
    >
      <ToolButton
        label="Negrito"
        pressed={active?.bold ?? false}
        disabled={off}
        onClick={() => editor?.chain().focus().toggleBold().run()}
        className="font-semibold"
      >
        B
      </ToolButton>
      <ToolButton
        label="Itálico"
        pressed={active?.italic ?? false}
        disabled={off}
        onClick={() => editor?.chain().focus().toggleItalic().run()}
        className="italic"
      >
        I
      </ToolButton>
      <ToolButton
        label="Título"
        pressed={active?.title ?? false}
        disabled={off}
        onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
      >
        Título
      </ToolButton>
      <ToolButton
        label="Subtítulo"
        pressed={active?.subtitle ?? false}
        disabled={off}
        onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
      >
        Subtítulo
      </ToolButton>
      <ToolButton
        label="Lista de tarefas"
        pressed={active?.taskList ?? false}
        disabled={off}
        onClick={() => editor?.chain().focus().toggleTaskList().run()}
      >
        Lista de tarefas
      </ToolButton>
      <ToolButton
        label="Marca-texto"
        pressed={active?.highlight ?? false}
        disabled={off}
        onClick={() => editor?.chain().focus().toggleHighlight().run()}
      >
        Marca-texto
      </ToolButton>
      <ToolButton
        label="Desenho à mão"
        onClick={() => onNotice("O desenho à mão entra na Fase 4.")}
      >
        Desenho à mão
      </ToolButton>
      <ToolButton
        label="Ouvir este texto"
        onClick={() => onNotice("Ouvir o texto entra na Fase 5.")}
      >
        Ouvir este texto
      </ToolButton>
    </div>
  );
}

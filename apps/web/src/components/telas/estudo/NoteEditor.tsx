"use client";

import Highlight from "@tiptap/extension-highlight";
import TaskItem from "@tiptap/extension-task-item";
import TaskList from "@tiptap/extension-task-list";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useState } from "react";
import type { Note } from "@planner/shared/schemas/note";
import { EditorToolbar } from "./EditorToolbar";
import { StaticNote } from "./StaticNote";
import "./editor.css";

/**
 * Editor do documento, com o Tiptap (estilo Notion).
 * - StarterKit: parágrafo, títulos, negrito, itálico, desfazer...
 * - Highlight: marca-texto. TaskList + TaskItem: lista de tarefas com caixinha.
 * Na Fase 1 o texto fica só na memória (volta ao exemplo ao recarregar). Na Fase 3 vai para o banco.
 */
export function NoteEditor({ note }: { note: Note }) {
  const [notice, setNotice] = useState("");

  const editor = useEditor({
    extensions: [
      // Títulos de nível 2 e 3: o nível 1 (h1) é o título da página.
      StarterKit.configure({ heading: { levels: [2, 3] } }),
      Highlight,
      TaskList,
      TaskItem.configure({
        a11y: {
          checkboxLabel: (node) => `Tarefa feita: ${node.textContent || "tarefa sem texto"}`,
        },
      }),
    ],
    content: note.content,
    // Obrigatório no Next.js: o editor só liga no navegador, nunca no servidor.
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "note-content",
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": `Texto do documento ${note.title}`,
      },
    },
  });

  return (
    <>
      <EditorToolbar editor={editor} onNotice={setNotice} />
      <p role="status" className="text-muted -my-1 min-h-5 text-[14px]">
        {notice}
      </p>
      {editor ? <EditorContent editor={editor} /> : <StaticNote content={note.content} />}
    </>
  );
}

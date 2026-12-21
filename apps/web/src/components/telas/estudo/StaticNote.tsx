import type { ReactNode } from "react";
import type { NoteNode } from "@planner/shared/schemas/note";

/**
 * Desenha o documento como HTML simples, sem o editor.
 * Aparece só no primeiro instante (o editor Tiptap só liga depois que a página chega ao
 * navegador). Assim o texto já vem pronto do servidor e a tela não "pula" quando o editor liga.
 * A estrutura do HTML imita a do Tiptap, para o editor.css valer igual nos dois casos.
 */
function renderNode(node: NoteNode, key: number): ReactNode {
  const children = node.content?.map((child, index) => renderNode(child, index));

  switch (node.type) {
    case "text": {
      let element: ReactNode = node.text ?? "";
      for (const mark of node.marks ?? []) {
        if (mark.type === "highlight") element = <mark>{element}</mark>;
        else if (mark.type === "bold") element = <strong>{element}</strong>;
        else if (mark.type === "italic") element = <em>{element}</em>;
      }
      return <span key={key}>{element}</span>;
    }
    case "heading":
      return node.attrs?.level === 3 ? (
        <h3 key={key}>{children}</h3>
      ) : (
        <h2 key={key}>{children}</h2>
      );
    case "paragraph":
      return <p key={key}>{children}</p>;
    case "taskList":
      return (
        <ul key={key} data-type="taskList">
          {children}
        </ul>
      );
    case "taskItem": {
      const checked = node.attrs?.checked === true;
      return (
        <li key={key} data-type="taskItem" data-checked={checked}>
          <label>
            <input type="checkbox" defaultChecked={checked} disabled aria-label="Tarefa feita" />
          </label>
          <div>{children}</div>
        </li>
      );
    }
    default:
      return <div key={key}>{children}</div>;
  }
}

export function StaticNote({ content }: { content: NoteNode }) {
  return (
    <div className="note-content">
      {content.content?.map((node, index) => renderNode(node, index))}
    </div>
  );
}

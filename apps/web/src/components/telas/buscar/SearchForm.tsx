"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { NAV_ITEMS } from "@/components/layout/nav";
import { Button, Card, FIELD_CLASSES } from "@/components/ui";
import { SEARCH_LIMIT, resultCountText, searchWorkspace } from "@/lib/search";
import { useRehydrateStore } from "@/lib/store/persist";
import { useWorkspaceStore } from "@/lib/store/workspace";
import { SearchResults } from "./SearchResults";

/** As telas do menu também entram na busca. */
const PAGES = NAV_ITEMS.map((item) => ({ label: item.label, href: item.href }));

type SearchFormProps = {
  initialQuery: string;
  /** Chamado ao apertar Enter ou o botão Buscar, para guardar o texto no endereço. */
  onSubmit: (text: string) => void;
};

/** Campo de busca e lista de resultados. Os resultados mudam enquanto a pessoa digita. */
export function SearchForm({ initialQuery, onSubmit }: SearchFormProps) {
  // Carrega do navegador o que a pessoa já salvou. É preciso pedir aqui porque o código desta
  // tela pode chegar depois do layout raiz, que é quem carrega os stores do app inteiro.
  useRehydrateStore(useWorkspaceStore);

  const [text, setText] = useState(initialQuery);

  const tasks = useWorkspaceStore((s) => s.tasks);
  const projects = useWorkspaceStore((s) => s.projects);
  const notes = useWorkspaceStore((s) => s.notes);
  const events = useWorkspaceStore((s) => s.events);
  const studySessions = useWorkspaceStore((s) => s.studySessions);
  const files = useWorkspaceStore((s) => s.files);
  const goals = useWorkspaceStore((s) => s.goals);
  const reminders = useWorkspaceStore((s) => s.reminders);
  const habits = useWorkspaceStore((s) => s.habits);
  const courses = useWorkspaceStore((s) => s.courses);

  const query = text.trim();
  const results = searchWorkspace(
    { tasks, projects, notes, events, studySessions, files, goals, reminders, habits, courses },
    query,
    PAGES,
  );

  let status = "Escreva uma palavra no campo acima.";
  if (query) {
    status =
      results.length === 0
        ? `Nenhum resultado para "${query}".`
        : `${resultCountText(results.length)} para "${query}".`;
    if (results.length === SEARCH_LIMIT) {
      status += ` A lista mostra no máximo ${SEARCH_LIMIT}. Escreva mais palavras para reduzir.`;
    }
  }

  return (
    <>
      <Card padding="sm">
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit(query);
          }}
          className="flex flex-wrap items-end gap-3"
        >
          <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-1.5">
            <label htmlFor="busca-texto" className="text-ink-2 text-[14px]">
              O que você procura
            </label>
            <input
              id="busca-texto"
              type="search"
              value={text}
              onChange={(event) => setText(event.target.value)}
              autoComplete="off"
              className={FIELD_CLASSES}
            />
          </div>
          <Button type="submit">
            <Search size={16} strokeWidth={2} aria-hidden="true" />
            Buscar
          </Button>
        </form>
      </Card>

      {/* role="status": o leitor de tela diz quantos resultados há quando a lista muda. */}
      <p role="status" className="text-ink-2 -mt-2 text-[15px]">
        {status}
      </p>

      {results.length > 0 ? <SearchResults results={results} /> : null}
    </>
  );
}

import Link from "next/link";
import { Card, Chip } from "@/components/ui";
import type { SearchResult } from "@/lib/search";

/** Lista de resultados. Cada linha é um link para a tela onde o registro mora. */
export function SearchResults({ results }: { results: readonly SearchResult[] }) {
  return (
    <Card
      as="section"
      aria-label="Resultados da busca"
      padding="none"
      className="px-3 py-2 md:px-4"
    >
      <ul className="m-0 list-none p-0">
        {results.map((result) => (
          <li key={result.id} className="border-line border-t first:border-t-0">
            <Link
              href={result.href}
              className="text-ink hover:bg-surface-2 rounded-inner flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 px-2 py-2.5 no-underline"
            >
              <Chip className="shrink-0">{result.type}</Chip>
              <span className="min-w-0 flex-1 basis-[200px]">
                <span className="block text-[15px] leading-[1.35] font-semibold break-words">
                  {result.title}
                </span>
                {result.detail ? (
                  <span className="text-ink-2 block text-[13px] leading-[1.4] break-words">
                    {result.detail}
                  </span>
                ) : null}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

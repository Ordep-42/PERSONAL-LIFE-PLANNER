"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { SearchResult } from "@/modules/planner/schema";
import { searchAction } from "@/modules/planner/search";

export function SearchDialog({ className }: { className?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setLoading(false);
      return;
    }
    let ignore = false;
    setLoading(true);
    const timer = window.setTimeout(() => {
      void searchAction(trimmed)
        .then((found) => {
          if (!ignore) {
            setResults(found);
          }
        })
        .catch(() => {
          if (!ignore) {
            setResults([]);
          }
        })
        .finally(() => {
          if (!ignore) {
            setLoading(false);
          }
        });
    }, 250);
    return () => {
      ignore = true;
      window.clearTimeout(timer);
    };
  }, [open, query]);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className={cn(
          "justify-start gap-2 text-muted-foreground sm:w-64",
          className,
        )}
        onClick={() => setOpen(true)}
      >
        <Search className="size-4" />
        <span className="hidden sm:inline">Buscar em tudo...</span>
        <kbd className="ml-auto hidden rounded border border-border px-1.5 py-0.5 text-[10px] sm:inline">
          Ctrl K
        </kbd>
      </Button>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) {
            setQuery("");
            setResults([]);
          }
        }}
      >
        <DialogContent className="top-12 translate-y-0 sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Buscar em todo o Planner</DialogTitle>
            <DialogDescription>
              Encontre tarefas, projetos, notas, eventos, estudos e arquivos.
            </DialogDescription>
          </DialogHeader>
          <Input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Digite para buscar..."
          />
          <div className="max-h-80 space-y-1 overflow-y-auto">
            {loading ? (
              <p className="px-1 py-3 text-sm text-muted-foreground">
                Buscando...
              </p>
            ) : null}
            {!loading && query.trim() && results.length === 0 ? (
              <p className="px-1 py-3 text-sm text-muted-foreground">
                Nenhum resultado encontrado.
              </p>
            ) : null}
            {results.map((result) => (
              <button
                key={result.id}
                type="button"
                className="flex w-full flex-col rounded-lg px-3 py-2 text-left transition hover:bg-muted"
                onClick={() => {
                  setOpen(false);
                  router.push(result.href);
                }}
              >
                <span className="text-[10px] font-semibold tracking-[0.12em] text-accent-foreground uppercase">
                  {result.type}
                </span>
                <b className="text-sm font-semibold text-foreground">
                  {result.title}
                </b>
                {result.detail ? (
                  <small className="line-clamp-1 text-xs text-muted-foreground">
                    {result.detail}
                  </small>
                ) : null}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

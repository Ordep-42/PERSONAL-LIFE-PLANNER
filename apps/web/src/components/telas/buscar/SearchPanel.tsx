"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SearchForm } from "./SearchForm";

/** Lê o texto do endereço (?q=) e entrega para o formulário. */
export function SearchPanel() {
  const router = useRouter();
  const query = useSearchParams().get("q") ?? "";

  return (
    // key: quando o texto do endereço muda (nova busca pelo menu), o formulário recomeça com ele.
    <SearchForm
      key={query}
      initialQuery={query}
      onSubmit={(text) =>
        router.replace(text ? `/buscar?q=${encodeURIComponent(text)}` : "/buscar")
      }
    />
  );
}

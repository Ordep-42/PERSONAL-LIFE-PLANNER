import type { Metadata } from "next";
import { SearchScreen } from "@/components/telas/buscar/SearchScreen";

export const metadata: Metadata = { title: "Buscar" };

export default function Page() {
  return <SearchScreen />;
}

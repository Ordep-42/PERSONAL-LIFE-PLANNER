import type { Metadata } from "next";
import { ImportScreen } from "@/components/telas/importar/ImportScreen";

export const metadata: Metadata = { title: "Importar e conectar" };

export default function ImportPage() {
  return <ImportScreen />;
}

import type { Metadata } from "next";
import { ModesScreen } from "@/components/telas/modos/ModesScreen";

export const metadata: Metadata = { title: "Modos de tela" };

export default function ModesPage() {
  return <ModesScreen />;
}

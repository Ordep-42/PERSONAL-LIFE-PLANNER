import type { Metadata } from "next";
import { HistoryScreen } from "@/components/telas/historico/HistoryScreen";

export const metadata: Metadata = { title: "Histórico" };

export default function HistoryPage() {
  return <HistoryScreen />;
}

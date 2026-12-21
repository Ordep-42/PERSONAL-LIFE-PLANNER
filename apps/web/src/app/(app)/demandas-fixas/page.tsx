import type { Metadata } from "next";
import { RoutinesScreen } from "@/components/telas/demandas-fixas/RoutinesScreen";

export const metadata: Metadata = { title: "Demandas fixas" };

export default function RoutinesPage() {
  return <RoutinesScreen />;
}

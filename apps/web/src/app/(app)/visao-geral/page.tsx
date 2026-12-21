import type { Metadata } from "next";
import { OverviewScreen } from "@/components/telas/visao-geral/OverviewScreen";

export const metadata: Metadata = { title: "Visão geral" };

export default function Page() {
  return <OverviewScreen />;
}

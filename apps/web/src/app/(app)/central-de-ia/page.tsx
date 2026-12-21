import type { Metadata } from "next";
import { AiCenterScreen } from "@/components/telas/ia/AiCenterScreen";

export const metadata: Metadata = { title: "Central de IA" };

export default function Page() {
  return <AiCenterScreen />;
}

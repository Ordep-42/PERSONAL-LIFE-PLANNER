import type { Metadata } from "next";
import { AssistantScreen } from "@/components/telas/ia/AssistantScreen";

export const metadata: Metadata = { title: "Assistente local" };

export default function Page() {
  return <AssistantScreen />;
}

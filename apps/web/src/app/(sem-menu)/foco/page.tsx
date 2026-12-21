import type { Metadata } from "next";
import { FocusScreen } from "@/components/telas/foco/FocusScreen";

export const metadata: Metadata = { title: "Foco" };

export default function FocusPage() {
  return <FocusScreen />;
}

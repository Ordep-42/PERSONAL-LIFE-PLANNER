import type { Metadata } from "next";
import { FileReaderScreen } from "@/components/telas/leitor/FileReaderScreen";

export const metadata: Metadata = { title: "Arquivo da biblioteca" };

export default function Page() {
  return <FileReaderScreen />;
}

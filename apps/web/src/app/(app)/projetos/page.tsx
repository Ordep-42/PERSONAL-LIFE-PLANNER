import type { Metadata } from "next";
import { ProjectScreen } from "@/components/telas/projetos/ProjectScreen";

export const metadata: Metadata = { title: "Projetos" };

export default function ProjectsPage() {
  return <ProjectScreen />;
}

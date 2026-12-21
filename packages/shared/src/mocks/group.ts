import type { Member } from "../schemas/member";

/** Grupo de estudo · 5 pessoas (dados do protótipo, Main.dc.html). */
export const groupMembers: Member[] = [
  {
    id: "m-gl",
    name: "Gleydson",
    initials: "GL",
    status: "em-foco",
    statusText: "Em foco até 11h30",
  },
  { id: "m-a", name: "[Amigo 1]", initials: "A", status: "disponivel", statusText: "Disponível" },
  { id: "m-b", name: "[Amigo 2]", initials: "B", status: "em-foco", statusText: "Em foco" },
  { id: "m-c", name: "[Amigo 3]", initials: "C", status: "pausa", statusText: "Pausa" },
  {
    id: "m-d",
    name: "[Amigo 4]",
    initials: "D",
    status: "nao-perturbe",
    statusText: "Não perturbe",
  },
];

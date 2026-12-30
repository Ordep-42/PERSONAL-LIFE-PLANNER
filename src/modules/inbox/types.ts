export type InboxItemKind = "note" | "text" | "link" | "image" | "file";

export type InboxItemStatus = "pending" | "organized" | "discarded";

export type InboxDestination =
  "task" | "event" | "reminder" | "note" | "academic" | "library" | "project";

export type InboxItemDTO = {
  id: string;
  kind: InboxItemKind;
  status: InboxItemStatus;
  title: string;
  content: string;
  url: string | null;
  noteId: string | null;
  docId: string | null;
  docName: string | null;
  docType: string | null;
  docSize: number | null;
  noteElementCount: number;
  destination: string | null;
  destinationId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type InboxPageContext = {
  pending: InboxItemDTO[];
  discarded: InboxItemDTO[];
  projects: Array<{ id: string; name: string }>;
  folders: Array<{ id: string; name: string }>;
  courses: Array<{ id: string; name: string }>;
  notebooks: string[];
};

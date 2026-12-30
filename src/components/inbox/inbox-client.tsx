"use client";

import {
  ArrowLeft,
  BookMarked,
  CalendarPlus,
  CheckSquare,
  ExternalLink,
  FileText,
  FolderArchive,
  FolderKanban,
  GraduationCap,
  Image as ImageIcon,
  Link2,
  Loader2,
  MoreVertical,
  NotebookPen,
  Paperclip,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Type,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/app/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  createLinkCaptureAction,
  createTextCaptureAction,
  deleteInboxItemForeverAction,
  discardInboxItemAction,
  organizeInboxItemAction,
  restoreInboxItemAction,
} from "@/modules/inbox/actions";
import type {
  InboxDestination,
  InboxItemDTO,
  InboxItemKind,
  InboxPageContext,
} from "@/modules/inbox/types";

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function defaultDueIso() {
  const d = new Date(Date.now() + 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatBytes(bytes: number | null): string {
  if (!bytes || bytes <= 0) {
    return "";
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const KIND_META: Record<
  InboxItemKind,
  { label: string; icon: typeof NotebookPen }
> = {
  note: { label: "Nota", icon: NotebookPen },
  text: { label: "Texto", icon: Type },
  link: { label: "Link", icon: Link2 },
  image: { label: "Imagem", icon: ImageIcon },
  file: { label: "Arquivo", icon: Paperclip },
};

type DestinationChoice =
  "task" | "schedule" | "note" | "academic" | "library_project";

export function InboxClient({ context }: { context: InboxPageContext }) {
  const router = useRouter();
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [uploading, setUploading] = useState(false);
  const [textOpen, setTextOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);

  // Quick capture states
  const [textTitle, setTextTitle] = useState("");
  const [textBody, setTextBody] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkTitle, setLinkTitle] = useState("");
  const [linkDesc, setLinkDesc] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Organize dialog state
  const [organizingItem, setOrganizingItem] = useState<InboxItemDTO | null>(
    null,
  );
  const [destStep, setDestStep] = useState<DestinationChoice | null>(null);
  const [orgTitle, setOrgTitle] = useState("");
  const [orgDate, setOrgDate] = useState(todayIso());
  const [orgPriority, setOrgPriority] = useState<"Alta" | "Média" | "Baixa">(
    "Média",
  );
  const [orgProject, setOrgProject] = useState("");
  const [orgScheduleType, setOrgScheduleType] = useState<"event" | "reminder">(
    "event",
  );
  const [orgStartTime, setOrgStartTime] = useState("09:00");
  const [orgEndTime, setOrgEndTime] = useState("10:00");
  const [orgDue, setOrgDue] = useState(defaultDueIso());
  const [orgNotebook, setOrgNotebook] = useState(
    context.notebooks[0] ?? "Pessoal",
  );
  const [orgTag, setOrgTag] = useState("Geral");
  const [orgCourse, setOrgCourse] = useState(context.courses[0]?.name ?? "");
  const [orgStudyKind, setOrgStudyKind] = useState("Estudo");
  const [orgArchiveType, setOrgArchiveType] = useState<"library" | "project">(
    "library",
  );
  const [orgFolder, setOrgFolder] = useState(
    context.folders[0]?.name ?? "Geral",
  );

  const openOrganize = (
    item: InboxItemDTO,
    preset?: InboxDestination | null,
  ) => {
    setOrganizingItem(item);
    setOrgTitle(item.title);
    setOrgDate(todayIso());
    setOrgPriority("Média");
    setOrgProject(context.projects[0]?.name ?? "");
    setOrgStartTime("09:00");
    setOrgEndTime("10:00");
    setOrgDue(defaultDueIso());
    setOrgNotebook(context.notebooks[0] ?? "Pessoal");
    setOrgTag("Geral");
    setOrgCourse(context.courses[0]?.name ?? "");
    setOrgStudyKind("Estudo");
    setOrgFolder(context.folders[0]?.name ?? "Geral");

    if (preset === "task") {
      setDestStep("task");
    } else if (preset === "event") {
      setOrgScheduleType("event");
      setDestStep("schedule");
    } else if (preset === "reminder") {
      setOrgScheduleType("reminder");
      setDestStep("schedule");
    } else if (preset === "note") {
      setDestStep("note");
    } else if (preset === "academic") {
      setDestStep("academic");
    } else if (preset === "library") {
      setOrgArchiveType("library");
      setDestStep("library_project");
    } else if (preset === "project") {
      setOrgArchiveType("project");
      setDestStep("library_project");
    } else {
      setDestStep(null);
    }
  };

  const handleUpload = async (file: File | undefined) => {
    if (!file) {
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/inbox/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await response.json()) as { error?: string };
      if (!response.ok) {
        toast.error(json.error ?? "Erro ao enviar arquivo.");
        return;
      }
      toast.success(
        file.type.startsWith("image/")
          ? "Imagem capturada na caixa de entrada."
          : "Arquivo capturado na caixa de entrada.",
      );
      router.refresh();
    } catch {
      toast.error("Não foi possível enviar o arquivo.");
    } finally {
      setUploading(false);
    }
  };

  const handleCreateText = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await createTextCaptureAction({
      title: textTitle.trim() || textBody.trim().slice(0, 60) || "Texto rápido",
      content: textBody,
    });
    setSubmitting(false);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setTextTitle("");
    setTextBody("");
    setTextOpen(false);
    toast.success("Texto salvo na caixa de entrada.");
    router.refresh();
  };

  const handleCreateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await createLinkCaptureAction({
      title: linkTitle,
      url: linkUrl,
      content: linkDesc,
    });
    setSubmitting(false);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setLinkUrl("");
    setLinkTitle("");
    setLinkDesc("");
    setLinkOpen(false);
    toast.success("Link salvo na caixa de entrada.");
    router.refresh();
  };

  const handleConfirmOrganize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!organizingItem || !destStep) {
      return;
    }

    setSubmitting(true);
    let res;
    if (destStep === "task") {
      res = await organizeInboxItemAction({
        itemId: organizingItem.id,
        destination: "task",
        title: orgTitle,
        date: orgDate,
        priority: orgPriority,
        project: orgProject || undefined,
      });
    } else if (destStep === "schedule") {
      res =
        orgScheduleType === "event"
          ? await organizeInboxItemAction({
              itemId: organizingItem.id,
              destination: "event",
              title: orgTitle,
              date: orgDate,
              startTime: orgStartTime,
              endTime: orgEndTime,
            })
          : await organizeInboxItemAction({
              itemId: organizingItem.id,
              destination: "reminder",
              title: orgTitle,
              due: orgDue,
            });
    } else if (destStep === "note") {
      res = await organizeInboxItemAction({
        itemId: organizingItem.id,
        destination: "note",
        title: orgTitle,
        notebook: orgNotebook,
        tag: orgTag,
      });
    } else if (destStep === "academic") {
      res = await organizeInboxItemAction({
        itemId: organizingItem.id,
        destination: "academic",
        title: orgTitle,
        courseName: orgCourse,
        date: orgDate,
        kind: orgStudyKind,
      });
    } else {
      res =
        orgArchiveType === "library"
          ? await organizeInboxItemAction({
              itemId: organizingItem.id,
              destination: "library",
              title: orgTitle,
              folder: orgFolder,
            })
          : await organizeInboxItemAction({
              itemId: organizingItem.id,
              destination: "project",
              title: orgTitle,
              project: orgProject,
            });
    }

    setSubmitting(false);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }

    setOrganizingItem(null);
    setDestStep(null);
    toast.success("Captura organizada e movida para o destino.");
    router.refresh();
  };

  const handleDiscard = async (id: string) => {
    const res = await discardInboxItemAction(id);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success("Movido para a lixeira.");
    router.refresh();
  };

  const handleRestore = async (id: string) => {
    const res = await restoreInboxItemAction(id);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success("Item restaurado para pendentes.");
    router.refresh();
  };

  const handleDeleteForever = async (id: string) => {
    const res = await deleteInboxItemForeverAction(id);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success("Item excluído permanentemente.");
    router.refresh();
  };

  return (
    <div className="space-y-5">
      {/* Universal capture bar */}
      <div className="flex flex-wrap items-center gap-2">
        <Button asChild>
          <Link href="/caixa-de-entrada/nova">
            <NotebookPen className="size-4" />
            Nova nota
          </Link>
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setTextOpen(true)}
        >
          <Type className="size-4" />
          Texto
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setLinkOpen(true)}
        >
          <Link2 className="size-4" />
          Link
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={uploading}
          onClick={() => imageInputRef.current?.click()}
        >
          {uploading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <ImageIcon className="size-4" />
          )}
          Imagem
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          <Paperclip className="size-4" />
          Arquivo
        </Button>

        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            void handleUpload(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            void handleUpload(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>

      {/* Pending / Trash Tabs */}
      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">
            Pendentes ({context.pending.length})
          </TabsTrigger>
          <TabsTrigger value="trash">
            Lixeira ({context.discarded.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-4">
          {context.pending.length === 0 ? (
            <Card>
              <CardContent className="p-6">
                <EmptyState text="Caixa de entrada limpa. Capture uma nota, texto, link, imagem ou arquivo para organizar depois." />
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {context.pending.map((item) => {
                const meta = KIND_META[item.kind];
                const Icon = meta.icon;
                const openHref =
                  item.kind === "note" && item.noteId
                    ? `/caixa-de-entrada/${item.noteId}`
                    : item.kind === "link" && item.url
                      ? item.url
                      : item.docId
                        ? `/api/files/${item.docId}`
                        : null;

                return (
                  <Card
                    key={item.id}
                    className="flex flex-col transition-colors hover:border-primary/40"
                  >
                    <CardContent className="flex flex-1 flex-col p-4">
                      <div className="flex items-start justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-accent/70 px-2 py-0.5 text-[11px] font-semibold text-accent-foreground">
                          <Icon className="size-3.5" />
                          {meta.label}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {item.updatedAt}
                        </span>
                      </div>

                      {item.kind === "image" && item.docId ? (
                        <a
                          href={`/api/files/${item.docId}`}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 block overflow-hidden rounded-lg border border-border bg-muted/40"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={`/api/files/${item.docId}`}
                            alt={item.title}
                            className="h-36 w-full object-cover"
                          />
                        </a>
                      ) : null}

                      <div className="mt-3 flex-1">
                        {openHref ? (
                          item.kind === "note" ? (
                            <Link
                              href={openHref}
                              className="font-bold text-foreground hover:text-primary"
                            >
                              {item.title}
                            </Link>
                          ) : (
                            <a
                              href={openHref}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-bold text-foreground hover:text-primary"
                            >
                              {item.title}
                              <ExternalLink className="size-3.5 shrink-0 opacity-70" />
                            </a>
                          )
                        ) : (
                          <h3 className="font-bold text-foreground">
                            {item.title}
                          </h3>
                        )}

                        {item.kind === "link" && item.url ? (
                          <p className="mt-1 truncate text-xs text-primary/90">
                            {item.url}
                          </p>
                        ) : null}

                        {item.content ? (
                          <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                            {item.content}
                          </p>
                        ) : item.kind === "note" ? (
                          <p className="mt-1.5 text-sm text-muted-foreground">
                            {item.noteElementCount > 0
                              ? `${item.noteElementCount} elemento(s) no quadro.`
                              : "Quadro em branco."}
                          </p>
                        ) : item.kind === "file" ? (
                          <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                            <FileText className="size-3.5" />
                            {item.docType ?? "Arquivo"}
                            {item.docSize
                              ? ` · ${formatBytes(item.docSize)}`
                              : ""}
                          </p>
                        ) : null}
                      </div>

                      <footer className="mt-4 flex items-center gap-2 border-t border-border pt-3">
                        <Button
                          type="button"
                          size="sm"
                          className="flex-1"
                          onClick={() => openOrganize(item)}
                        >
                          <Sparkles className="size-3.5" />
                          Organizar
                        </Button>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              className="size-8"
                              aria-label="Mais ações"
                            >
                              <MoreVertical className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-52">
                            <DropdownMenuItem
                              onClick={() => openOrganize(item, "task")}
                            >
                              <CheckSquare className="size-4" />
                              Converter em tarefa
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => openOrganize(item, "event")}
                            >
                              <CalendarPlus className="size-4" />
                              Adicionar ao calendário
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => openOrganize(item, "note")}
                            >
                              <BookMarked className="size-4" />
                              Salvar como nota
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => openOrganize(item, "academic")}
                            >
                              <GraduationCap className="size-4" />
                              Enviar para acadêmico
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => openOrganize(item, "library")}
                            >
                              <FolderArchive className="size-4" />
                              Guardar na biblioteca
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              variant="destructive"
                              onClick={() => void handleDiscard(item.id)}
                            >
                              <Trash2 className="size-4" />
                              Descartar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </footer>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="trash" className="mt-4">
          {context.discarded.length === 0 ? (
            <Card>
              <CardContent className="p-6">
                <EmptyState text="A lixeira da caixa de entrada está vazia." />
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {context.discarded.map((item) => {
                const meta = KIND_META[item.kind];
                const Icon = meta.icon;
                return (
                  <Card key={item.id}>
                    <CardContent className="flex flex-wrap items-center gap-3 p-4">
                      <Icon className="size-4 text-muted-foreground" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {item.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {meta.label} · {item.updatedAt}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void handleRestore(item.id)}
                      >
                        <RotateCcw className="size-3.5" />
                        Restaurar
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => void handleDeleteForever(item.id)}
                      >
                        <Trash2 className="size-3.5" />
                        Excluir
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Quick Text Capture Dialog */}
      <Dialog open={textOpen} onOpenChange={setTextOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Capturar texto</DialogTitle>
            <DialogDescription>
              Registre rapidamente e organize no destino certo depois.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => void handleCreateText(e)}
            className="space-y-3"
          >
            <div className="space-y-1">
              <Label htmlFor="cap-text-title">Título</Label>
              <Input
                id="cap-text-title"
                value={textTitle}
                onChange={(e) => setTextTitle(e.target.value)}
                placeholder="Ex.: Ideia para apresentação"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="cap-text-body">Conteúdo</Label>
              <Textarea
                id="cap-text-body"
                rows={5}
                value={textBody}
                onChange={(e) => setTextBody(e.target.value)}
                placeholder="Digite aqui..."
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setTextOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={submitting}>
                <Plus className="size-4" />
                Salvar na caixa
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Quick Link Capture Dialog */}
      <Dialog open={linkOpen} onOpenChange={setLinkOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Capturar link</DialogTitle>
            <DialogDescription>
              Salve uma referência para encaminhar a um caderno, projeto,
              biblioteca ou disciplina.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => void handleCreateLink(e)}
            className="space-y-3"
          >
            <div className="space-y-1">
              <Label htmlFor="cap-link-url">URL</Label>
              <Input
                id="cap-link-url"
                type="url"
                required
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="cap-link-title">Título opcional</Label>
              <Input
                id="cap-link-title"
                value={linkTitle}
                onChange={(e) => setLinkTitle(e.target.value)}
                placeholder="Nome da referência"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="cap-link-desc">Observação opcional</Label>
              <Textarea
                id="cap-link-desc"
                rows={3}
                value={linkDesc}
                onChange={(e) => setLinkDesc(e.target.value)}
                placeholder="Por que você salvou isso?"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setLinkOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={submitting}>
                <Plus className="size-4" />
                Salvar na caixa
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Organize Capture Dialog */}
      <Dialog
        open={Boolean(organizingItem)}
        onOpenChange={(open) => {
          if (!open) {
            setOrganizingItem(null);
            setDestStep(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Organizar captura</DialogTitle>
            <DialogDescription>
              {destStep
                ? "Confirme apenas as informações necessárias para o destino."
                : "Escolha onde essa informação deve ficar."}
            </DialogDescription>
          </DialogHeader>

          {!destStep ? (
            <div className="grid gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setDestStep("task")}
                className="flex items-start gap-3 rounded-lg border border-border p-3 text-left transition-colors hover:border-primary hover:bg-accent/40"
              >
                <CheckSquare className="mt-0.5 size-5 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-semibold">Tarefa</p>
                  <p className="text-xs text-muted-foreground">
                    Algo que precisa ser feito.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDestStep("schedule")}
                className="flex items-start gap-3 rounded-lg border border-border p-3 text-left transition-colors hover:border-primary hover:bg-accent/40"
              >
                <CalendarPlus className="mt-0.5 size-5 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-semibold">Evento ou lembrete</p>
                  <p className="text-xs text-muted-foreground">
                    Algo que precisa acontecer ou ser lembrado em determinado
                    momento.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDestStep("note")}
                className="flex items-start gap-3 rounded-lg border border-border p-3 text-left transition-colors hover:border-primary hover:bg-accent/40"
              >
                <BookMarked className="mt-0.5 size-5 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-semibold">Caderno de notas</p>
                  <p className="text-xs text-muted-foreground">
                    Uma anotação que merece ser desenvolvida ou preservada.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDestStep("academic")}
                className="flex items-start gap-3 rounded-lg border border-border p-3 text-left transition-colors hover:border-primary hover:bg-accent/40"
              >
                <GraduationCap className="mt-0.5 size-5 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-semibold">Área acadêmica</p>
                  <p className="text-xs text-muted-foreground">
                    Conteúdo relacionado a disciplinas, avaliações ou estudos.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDestStep("library_project")}
                className="flex items-start gap-3 rounded-lg border border-border p-3 text-left transition-colors hover:border-primary hover:bg-accent/40"
              >
                <FolderArchive className="mt-0.5 size-5 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-semibold">Biblioteca ou projeto</p>
                  <p className="text-xs text-muted-foreground">
                    Documentos, referências e materiais que precisam ser
                    arquivados.
                  </p>
                </div>
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => void handleConfirmOrganize(e)}
              className="space-y-3 pt-1"
            >
              <div className="space-y-1">
                <Label htmlFor="org-title">Título</Label>
                <Input
                  id="org-title"
                  required
                  value={orgTitle}
                  onChange={(e) => setOrgTitle(e.target.value)}
                />
              </div>

              {destStep === "task" ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="org-date">Prazo</Label>
                    <Input
                      id="org-date"
                      type="date"
                      required
                      value={orgDate}
                      onChange={(e) => setOrgDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="org-priority">Prioridade</Label>
                    <select
                      id="org-priority"
                      value={orgPriority}
                      onChange={(e) =>
                        setOrgPriority(
                          e.target.value as "Alta" | "Média" | "Baixa",
                        )
                      }
                      className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="Alta">Alta</option>
                      <option value="Média">Média</option>
                      <option value="Baixa">Baixa</option>
                    </select>
                  </div>
                </div>
              ) : null}

              {destStep === "schedule" ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setOrgScheduleType("event")}
                      className={`rounded-md border py-1.5 text-sm font-medium ${
                        orgScheduleType === "event"
                          ? "border-primary bg-accent text-accent-foreground"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      Evento
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrgScheduleType("reminder")}
                      className={`rounded-md border py-1.5 text-sm font-medium ${
                        orgScheduleType === "reminder"
                          ? "border-primary bg-accent text-accent-foreground"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      Lembrete
                    </button>
                  </div>

                  {orgScheduleType === "event" ? (
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="space-y-1">
                        <Label htmlFor="org-ev-date">Data</Label>
                        <Input
                          id="org-ev-date"
                          type="date"
                          required
                          value={orgDate}
                          onChange={(e) => setOrgDate(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="org-ev-start">Início</Label>
                        <Input
                          id="org-ev-start"
                          type="time"
                          required
                          value={orgStartTime}
                          onChange={(e) => setOrgStartTime(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="org-ev-end">Fim</Label>
                        <Input
                          id="org-ev-end"
                          type="time"
                          required
                          value={orgEndTime}
                          onChange={(e) => setOrgEndTime(e.target.value)}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <Label htmlFor="org-due">Data e horário</Label>
                      <Input
                        id="org-due"
                        type="datetime-local"
                        required
                        value={orgDue}
                        onChange={(e) => setOrgDue(e.target.value)}
                      />
                    </div>
                  )}
                </div>
              ) : null}

              {destStep === "note" ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="org-notebook">Caderno de destino</Label>
                    <Input
                      id="org-notebook"
                      list="notebook-options"
                      required
                      value={orgNotebook}
                      onChange={(e) => setOrgNotebook(e.target.value)}
                    />
                    <datalist id="notebook-options">
                      {context.notebooks.map((nb) => (
                        <option key={nb} value={nb} />
                      ))}
                    </datalist>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="org-tag">Etiqueta</Label>
                    <Input
                      id="org-tag"
                      required
                      value={orgTag}
                      onChange={(e) => setOrgTag(e.target.value)}
                    />
                  </div>
                </div>
              ) : null}

              {destStep === "academic" ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="org-course">Disciplina / Curso</Label>
                    <Input
                      id="org-course"
                      list="course-options"
                      required
                      value={orgCourse}
                      onChange={(e) => setOrgCourse(e.target.value)}
                      placeholder="Ex.: Cálculo I"
                    />
                    <datalist id="course-options">
                      {context.courses.map((c) => (
                        <option key={c.id} value={c.name} />
                      ))}
                    </datalist>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="org-study-kind">Tipo</Label>
                    <Input
                      id="org-study-kind"
                      value={orgStudyKind}
                      onChange={(e) => setOrgStudyKind(e.target.value)}
                      placeholder="Estudo, Revisão, Leitura..."
                    />
                  </div>
                </div>
              ) : null}

              {destStep === "library_project" ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setOrgArchiveType("library")}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-md border py-1.5 text-sm font-medium ${
                        orgArchiveType === "library"
                          ? "border-primary bg-accent text-accent-foreground"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      <FolderArchive className="size-4" />
                      Biblioteca
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrgArchiveType("project")}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-md border py-1.5 text-sm font-medium ${
                        orgArchiveType === "project"
                          ? "border-primary bg-accent text-accent-foreground"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      <FolderKanban className="size-4" />
                      Projeto
                    </button>
                  </div>

                  {orgArchiveType === "library" ? (
                    <div className="space-y-1">
                      <Label htmlFor="org-folder">Pasta</Label>
                      <Input
                        id="org-folder"
                        list="folder-options"
                        required
                        value={orgFolder}
                        onChange={(e) => setOrgFolder(e.target.value)}
                      />
                      <datalist id="folder-options">
                        {context.folders.map((f) => (
                          <option key={f.id} value={f.name} />
                        ))}
                      </datalist>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <Label htmlFor="org-project">Projeto</Label>
                      <select
                        id="org-project"
                        required
                        value={orgProject}
                        onChange={(e) => setOrgProject(e.target.value)}
                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                      >
                        <option value="">Selecione um projeto...</option>
                        {context.projects.map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              ) : null}

              <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setDestStep(null)}
                >
                  <ArrowLeft className="size-3.5" />
                  Voltar
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : null}
                  Confirmar e mover
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

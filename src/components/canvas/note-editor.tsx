"use client";

import {
  ArrowLeft,
  ArrowRight,
  Circle,
  Download,
  Eraser,
  FolderKanban,
  Highlighter,
  Loader2,
  Minus,
  MousePointer2,
  PenLine,
  PenTool,
  Redo2,
  RotateCcw,
  Save,
  Square,
  Trash2,
  Type,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type CanvasDocument,
  type CanvasElement,
  type CanvasTool,
  DEFAULT_CANVAS_DOCUMENT,
  INBOX_NOTEBOOK,
  type PaperStyle,
} from "@/modules/canvas/types";
import type { Note } from "@/modules/core/types";
import {
  deleteRecordAction,
  saveCanvasNoteAction,
} from "@/modules/planner/actions";

import type { WhiteboardCanvasHandle } from "./whiteboard-canvas";

const WhiteboardCanvas = dynamic(
  () => import("./whiteboard-canvas").then((mod) => mod.WhiteboardCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#fffdf9] text-sm text-muted-foreground">
        <Loader2 className="mr-2 size-4 animate-spin" />
        Carregando quadro branco...
      </div>
    ),
  },
);

const COLOR_SWATCHES = [
  "#1e293b",
  "#31563c",
  "#2563eb",
  "#dc2626",
  "#d97706",
  "#7c3aed",
  "#facc15",
];

const PAPER_OPTIONS: Array<{ value: PaperStyle; label: string }> = [
  { value: "lined", label: "Pautado" },
  { value: "grid", label: "Quadriculado" },
  { value: "dotted", label: "Pontilhado" },
  { value: "blank", label: "Liso" },
];

const TOOL_OPTIONS: Array<{
  id: CanvasTool;
  label: string;
  icon: typeof MousePointer2;
}> = [
  { id: "select", label: "Selecionar", icon: MousePointer2 },
  { id: "pen", label: "Caneta", icon: PenTool },
  { id: "highlighter", label: "Marca-texto", icon: Highlighter },
  { id: "eraser", label: "Borracha", icon: Eraser },
  { id: "rect", label: "Retângulo", icon: Square },
  { id: "ellipse", label: "Elipse", icon: Circle },
  { id: "line", label: "Linha", icon: Minus },
  { id: "arrow", label: "Seta", icon: ArrowRight },
  { id: "text", label: "Texto", icon: Type },
];

type ProjectOption = {
  id: string;
  name: string;
};

type NoteEditorProps = {
  initialNote?: Note | null;
  projects: ProjectOption[];
};

export function NoteEditor({ initialNote, projects }: NoteEditorProps) {
  const router = useRouter();
  const canvasRef = useRef<WhiteboardCanvasHandle | null>(null);

  const [noteId, setNoteId] = useState<string | undefined>(initialNote?.id);
  const [title, setTitle] = useState(initialNote?.title ?? "");
  const [notebook, setNotebook] = useState(
    initialNote?.notebook ?? INBOX_NOTEBOOK,
  );
  const [tag, setTag] = useState(initialNote?.tag ?? "Geral");
  const [project, setProject] = useState(initialNote?.project ?? "");
  const [showMeta, setShowMeta] = useState(false);

  const [doc, setDoc] = useState<CanvasDocument>(
    initialNote?.canvasData ?? DEFAULT_CANVAS_DOCUMENT,
  );
  const [past, setPast] = useState<CanvasElement[][]>([]);
  const [future, setFuture] = useState<CanvasElement[][]>([]);

  const [tool, setTool] = useState<CanvasTool>("pen");
  const [color, setColor] = useState("#1e293b");
  const [fillColor, setFillColor] = useState("transparent");
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [penOnly, setPenOnly] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [saveState, setSaveState] = useState<
    "idle" | "dirty" | "saving" | "saved"
  >(initialNote ? "saved" : "idle");

  const docRef = useRef(doc);
  docRef.current = doc;

  const commitElements = useCallback((nextElements: CanvasElement[]) => {
    setPast((prev) => [...prev.slice(-39), docRef.current.elements]);
    setFuture([]);
    setDoc((prev) => ({ ...prev, elements: nextElements }));
    setSaveState("dirty");
  }, []);

  const handleUndo = useCallback(() => {
    setPast((prev) => {
      const previous = prev[prev.length - 1];
      if (!previous) {
        return prev;
      }
      setFuture((f) => [docRef.current.elements, ...f.slice(0, 39)]);
      setDoc((curr) => ({ ...curr, elements: previous }));
      setSelectedId(null);
      setSaveState("dirty");
      return prev.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((prev) => {
      const next = prev[0];
      if (!next) {
        return prev;
      }
      setPast((p) => [...p.slice(-39), docRef.current.elements]);
      setDoc((curr) => ({ ...curr, elements: next }));
      setSelectedId(null);
      setSaveState("dirty");
      return prev.slice(1);
    });
  }, []);

  const handleSave = useCallback(
    async (silent = false) => {
      const effectiveTitle = title.trim() || "Nota sem título";
      if (!title.trim()) {
        setTitle(effectiveTitle);
      }

      setSaveState("saving");
      const result = await saveCanvasNoteAction({
        id: noteId,
        title: effectiveTitle,
        notebook: notebook.trim() || INBOX_NOTEBOOK,
        tag: tag.trim() || "Geral",
        project,
        canvasData: docRef.current,
      });

      if (!result.ok) {
        setSaveState("dirty");
        toast.error(result.error);
        return;
      }

      const savedId = result.data.id;
      const wasNew = !noteId;
      setNoteId(savedId);
      setSaveState("saved");

      if (wasNew) {
        window.history.replaceState(null, "", `/caixa-de-entrada/${savedId}`);
      }
      if (!silent) {
        toast.success("Nota salva.");
      }
    },
    [noteId, title, notebook, tag, project],
  );

  // Keyboard shortcuts: Ctrl/Cmd+S, Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) {
        return;
      }
      if (e.key.toLowerCase() === "s") {
        e.preventDefault();
        void handleSave(false);
        return;
      }
      const targetTag = (e.target as HTMLElement | null)?.tagName;
      if (targetTag === "INPUT" || targetTag === "TEXTAREA") {
        return;
      }
      if (e.key.toLowerCase() === "z" && e.shiftKey) {
        e.preventDefault();
        handleRedo();
      } else if (e.key.toLowerCase() === "z") {
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleSave, handleUndo, handleRedo]);

  // Debounced autosave for existing notes
  useEffect(() => {
    if (!noteId || saveState !== "dirty") {
      return;
    }
    const timer = window.setTimeout(() => {
      void handleSave(true);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [noteId, saveState, handleSave]);

  const handleDelete = async () => {
    if (!noteId) {
      router.push("/caixa-de-entrada");
      return;
    }
    const result = await deleteRecordAction("notes", noteId);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success("Nota excluída.");
    router.push("/caixa-de-entrada");
    router.refresh();
  };

  const handleClearCanvas = () => {
    if (doc.elements.length === 0) {
      return;
    }
    commitElements([]);
    setSelectedId(null);
  };

  const handleSelectTool = (nextTool: CanvasTool) => {
    setTool(nextTool);
    if (nextTool === "highlighter" && color === "#1e293b") {
      setColor("#facc15");
    }
  };

  return (
    <div className="flex h-[calc(100dvh-5.5rem)] min-h-[560px] flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      {/* Top header */}
      <header className="flex flex-wrap items-center gap-2 border-b border-border bg-card px-3 py-2.5 sm:px-4">
        <Button
          asChild
          variant="ghost"
          size="icon"
          title="Voltar para Caixa de entrada"
        >
          <Link href="/caixa-de-entrada">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>

        <Input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setSaveState("dirty");
          }}
          placeholder="Título da nota..."
          className="h-9 min-w-[160px] flex-1 border-transparent bg-transparent text-base font-semibold shadow-none focus-visible:border-border focus-visible:bg-background"
        />

        <div className="flex items-center gap-1.5">
          <span className="hidden text-xs text-muted-foreground sm:inline">
            {saveState === "saving"
              ? "Salvando..."
              : saveState === "saved"
                ? "Salvo"
                : saveState === "dirty"
                  ? "Não salvo"
                  : ""}
          </span>

          <Button
            type="button"
            variant={showMeta ? "secondary" : "outline"}
            size="sm"
            onClick={() => setShowMeta((v) => !v)}
          >
            <FolderKanban className="size-4" />
            <span className="hidden sm:inline">Associações</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            title="Exportar PNG"
            onClick={() => canvasRef.current?.exportPng(title || "nota")}
          >
            <Download className="size-4" />
          </Button>

          {noteId ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              title="Excluir nota"
              onClick={() => void handleDelete()}
            >
              <Trash2 className="size-4 text-destructive" />
            </Button>
          ) : null}

          <Button
            type="button"
            size="sm"
            disabled={saveState === "saving"}
            onClick={() => void handleSave(false)}
          >
            {saveState === "saving" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            Salvar
          </Button>
        </div>
      </header>

      {/* Associations bar */}
      {showMeta ? (
        <div className="grid gap-3 border-b border-border bg-muted/40 px-4 py-3 sm:grid-cols-3">
          <div className="space-y-1">
            <Label htmlFor="note-notebook" className="text-xs">
              Caderno
            </Label>
            <Input
              id="note-notebook"
              value={notebook}
              onChange={(e) => {
                setNotebook(e.target.value);
                setSaveState("dirty");
              }}
              placeholder="Caixa de entrada"
              className="h-8 bg-background text-sm"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="note-tag" className="text-xs">
              Etiqueta
            </Label>
            <Input
              id="note-tag"
              value={tag}
              onChange={(e) => {
                setTag(e.target.value);
                setSaveState("dirty");
              }}
              placeholder="Geral"
              className="h-8 bg-background text-sm"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="note-project" className="text-xs">
              Projeto associado
            </Label>
            <select
              id="note-project"
              value={project}
              onChange={(e) => {
                setProject(e.target.value);
                setSaveState("dirty");
              }}
              className="flex h-8 w-full rounded-md border border-input bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <option value="">Nenhum</option>
              {projects.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : null}

      {/* Samsung Notes-style toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border bg-background/95 px-3 py-2">
        <div className="flex items-center gap-0.5 rounded-lg border border-border bg-muted/40 p-0.5">
          {TOOL_OPTIONS.map((item) => {
            const Icon = item.icon;
            const active = tool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                aria-label={item.label}
                onClick={() => handleSelectTool(item.id)}
                className={`rounded-md p-1.5 transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-foreground hover:bg-muted"
                }`}
              >
                <Icon className="size-4" />
              </button>
            );
          })}
        </div>

        <span className="h-5 w-px bg-border" />

        {/* Colors */}
        <div className="flex items-center gap-1">
          {COLOR_SWATCHES.map((swatch) => (
            <button
              key={swatch}
              type="button"
              aria-label={`Cor ${swatch}`}
              onClick={() => setColor(swatch)}
              className={`size-5 rounded-full border transition-transform ${
                color.toLowerCase() === swatch
                  ? "scale-110 border-foreground ring-2 ring-ring/40"
                  : "border-border"
              }`}
              style={{ backgroundColor: swatch }}
            />
          ))}
          <input
            type="color"
            aria-label="Cor personalizada"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-6 w-6 cursor-pointer rounded border border-border bg-transparent p-0"
          />
        </div>

        <span className="h-5 w-px bg-border" />

        {/* Stroke width */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{strokeWidth}px</span>
          <input
            type="range"
            min={1}
            max={20}
            value={strokeWidth}
            aria-label="Espessura do traço"
            onChange={(e) => setStrokeWidth(Number(e.target.value))}
            className="h-1.5 w-20 cursor-pointer accent-primary"
          />
        </div>

        {(tool === "rect" || tool === "ellipse") && (
          <button
            type="button"
            onClick={() =>
              setFillColor((prev) =>
                prev === "transparent" ? `${color}22` : "transparent",
              )
            }
            className={`rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
              fillColor !== "transparent"
                ? "border-primary bg-accent text-accent-foreground"
                : "border-border hover:bg-muted"
            }`}
          >
            {fillColor !== "transparent"
              ? "Com preenchimento"
              : "Sem preenchimento"}
          </button>
        )}

        <span className="h-5 w-px bg-border" />

        {/* Paper style */}
        <select
          aria-label="Tipo de papel"
          value={doc.paper}
          onChange={(e) => {
            setDoc((prev) => ({
              ...prev,
              paper: e.target.value as PaperStyle,
            }));
            setSaveState("dirty");
          }}
          className="h-7 rounded-md border border-border bg-background px-2 text-xs"
        >
          {PAPER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Palm rejection / S-Pen only */}
        <button
          type="button"
          onClick={() => setPenOnly((v) => !v)}
          title="Quando ativo, o toque com dedo move a página em vez de desenhar (S-Pen / caneta continua desenhando)"
          className={`inline-flex h-7 items-center gap-1 rounded-md border px-2 text-xs font-medium transition-colors ${
            penOnly
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border hover:bg-muted"
          }`}
        >
          <PenLine className="size-3.5" />
          Só caneta
        </button>

        <div className="ml-auto flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            disabled={past.length === 0}
            onClick={handleUndo}
            title="Desfazer (Ctrl+Z)"
          >
            <Undo2 className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            disabled={future.length === 0}
            onClick={handleRedo}
            title="Refazer (Ctrl+Shift+Z)"
          >
            <Redo2 className="size-4" />
          </Button>

          <span className="mx-1 h-4 w-px bg-border" />

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={() =>
              setZoom((z) => Math.max(0.35, Number((z - 0.15).toFixed(2))))
            }
            title="Reduzir zoom"
          >
            <ZoomOut className="size-4" />
          </Button>
          <button
            type="button"
            onClick={() => canvasRef.current?.resetView()}
            className="min-w-[44px] rounded px-1 py-0.5 text-center text-xs text-muted-foreground hover:bg-muted"
            title="Resetar visualização"
          >
            {Math.round(zoom * 100)}%
          </button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={() =>
              setZoom((z) => Math.min(3, Number((z + 0.15).toFixed(2))))
            }
            title="Aumentar zoom"
          >
            <ZoomIn className="size-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={handleClearCanvas}
            title="Limpar quadro"
            disabled={doc.elements.length === 0}
          >
            <RotateCcw className="size-3.5" />
          </Button>
        </div>
      </div>

      {/* Canvas area */}
      <div className="relative flex-1 overflow-hidden">
        <WhiteboardCanvas
          ref={canvasRef}
          doc={doc}
          tool={tool}
          color={color}
          fillColor={fillColor}
          strokeWidth={strokeWidth}
          penOnly={penOnly}
          zoom={zoom}
          onZoomChange={setZoom}
          selectedId={selectedId}
          onSelectId={setSelectedId}
          onCommitElements={commitElements}
          onAutoSwitchSelect={() => setTool("select")}
        />
      </div>
    </div>
  );
}

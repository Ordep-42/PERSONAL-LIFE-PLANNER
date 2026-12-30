"use client";

import {
  ArrowLeft,
  BoxSelect,
  Brush,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eraser,
  Feather,
  FilePlus2,
  Hand,
  Highlighter,
  Lasso,
  Layers,
  Loader2,
  Monitor,
  Moon,
  Palette,
  Pen,
  PenTool,
  Pipette,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Sun,
  Trash2,
  Type,
  Undo2,
  X,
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
import { useCanvasTheme } from "@/hooks/use-canvas-theme";
import {
  deletePageAt,
  duplicatePageAt,
  insertPageAt,
  movePage,
} from "@/modules/canvas/pages";
import { adaptInkColor, unadaptInkColor } from "@/modules/canvas/theme";
import {
  type CanvasDocument,
  type CanvasPage,
  type CanvasThemeMode,
  type CanvasTool,
  createDefaultPage,
  DEFAULT_CANVAS_DOCUMENT,
  type EraserMode,
  getDocumentPages,
  type HighlighterTip,
  INBOX_NOTEBOOK,
  type PaperStyle,
  type PenTip,
  type SelectionMode,
} from "@/modules/canvas/types";
import type { Note } from "@/modules/core/types";
import {
  deleteRecordAction,
  saveCanvasNoteAction,
} from "@/modules/planner/actions";

import { PageManagerPanel } from "./page-manager-panel";
import {
  DEFAULT_ZOOM,
  MAX_ZOOM,
  MIN_ZOOM,
  type WhiteboardCanvasHandle,
} from "./whiteboard-canvas";

const WhiteboardCanvas = dynamic(
  () => import("./whiteboard-canvas").then((mod) => mod.WhiteboardCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-muted/60 text-sm text-muted-foreground">
        <Loader2 className="mr-2 size-4 animate-spin" />
        Carregando quadro branco...
      </div>
    ),
  },
);

const COLOR_PALETTES: Array<{
  id: string;
  label: string;
  colors: string[];
}> = [
  {
    id: "classicas",
    label: "Clássicas",
    colors: ["#1e293b", "#31563c", "#2563eb", "#dc2626", "#d97706", "#7c3aed"],
  },
  {
    id: "pastel",
    label: "Pastel",
    colors: ["#facc15", "#86efac", "#7dd3fc", "#f9a8d4", "#fdba74", "#c4b5fd"],
  },
  {
    id: "vibrantes",
    label: "Vibrantes",
    colors: ["#0f172a", "#059669", "#0284c7", "#e11d48", "#ea580c", "#9333ea"],
  },
];

const HIGHLIGHTER_COLORS = COLOR_PALETTES[1]?.colors ?? [
  "#facc15",
  "#86efac",
  "#7dd3fc",
  "#f9a8d4",
  "#fdba74",
  "#c4b5fd",
];

const PAPER_OPTIONS: Array<{ value: PaperStyle; label: string }> = [
  { value: "lined", label: "Pautado" },
  { value: "grid", label: "Quadriculado" },
  { value: "dotted", label: "Pontilhado" },
  { value: "blank", label: "Liso" },
];

const PEN_TIPS: Array<{
  id: PenTip;
  label: string;
  desc: string;
  icon: typeof PenTool;
}> = [
  {
    id: "ballpoint",
    label: "Esferográfica",
    desc: "Traço uniforme",
    icon: Pen,
  },
  { id: "fountain", label: "Tinteiro", desc: "Por pressão", icon: PenTool },
  { id: "brush", label: "Pincel", desc: "Suave", icon: Brush },
  { id: "calligraphy", label: "Caligrafia", desc: "Chanfrada", icon: Feather },
];

const HIGHLIGHTER_TIPS: Array<{
  id: HighlighterTip;
  label: string;
}> = [
  { id: "flat", label: "Ponta reta" },
  { id: "round", label: "Ponta redonda" },
];

const CUSTOM_PALETTE_KEY = "planner.canvas.customPalette.v1";

const DEFAULT_CUSTOM_PALETTE = [
  "#111827",
  "#be123c",
  "#0369a1",
  "#15803d",
  "#a16207",
  "#6d28d9",
];

type OpenMenu = "select" | "pen" | "highlighter" | "eraser" | "color" | null;

type NoteEditorProps = {
  initialNote?: Note | null;
};

export function NoteEditor({ initialNote }: NoteEditorProps) {
  const router = useRouter();
  const canvasRef = useRef<WhiteboardCanvasHandle | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);

  const [noteId, setNoteId] = useState<string | undefined>(initialNote?.id);
  const [title, setTitle] = useState(initialNote?.title ?? "");
  const notebook = initialNote?.notebook ?? INBOX_NOTEBOOK;
  const tag = initialNote?.tag ?? "Geral";
  const project = initialNote?.project ?? "";

  const initialDoc = initialNote?.canvasData ?? DEFAULT_CANVAS_DOCUMENT;
  const [paper, setPaper] = useState<PaperStyle>(initialDoc.paper);
  const [backgroundColor] = useState(initialDoc.backgroundColor);
  const [themeMode, setThemeMode] = useState<CanvasThemeMode>(
    initialDoc.themeMode ?? "system",
  );
  const [pages, setPages] = useState<CanvasPage[]>(() =>
    getDocumentPages(initialDoc),
  );
  const [past, setPast] = useState<CanvasPage[][]>([]);
  const [future, setFuture] = useState<CanvasPage[][]>([]);

  const [tool, setTool] = useState<CanvasTool>("hand");
  const [selectionMode, setSelectionMode] = useState<SelectionMode>("lasso");
  const previousToolRef = useRef<CanvasTool>("pen");
  const [penTip, setPenTip] = useState<PenTip>("fountain");
  const [penOpacity, setPenOpacity] = useState(1);
  const [highlighterTip, setHighlighterTip] = useState<HighlighterTip>("flat");
  const [highlighterOpacity, setHighlighterOpacity] = useState(0.35);
  const [eraserMode, setEraserMode] = useState<EraserMode>("area");
  const [eraserSize, setEraserSize] = useState(28);
  const [eraseHighlighterOnly, setEraseHighlighterOnly] = useState(false);
  const [color, setColor] = useState("#1e293b");
  const [customColors, setCustomColors] = useState<string[]>(
    DEFAULT_CUSTOM_PALETTE,
  );
  const [paletteIndex, setPaletteIndex] = useState(0);
  const paletteSwipeStartXRef = useRef<number | null>(null);
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [isPageManagerOpen, setIsPageManagerOpen] = useState(false);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [pendingScrollPage, setPendingScrollPage] = useState<number | null>(
    null,
  );

  const canvasTheme = useCanvasTheme(themeMode);
  const displayColor = adaptInkColor(color, canvasTheme.isDark, {
    isHighlighter: tool === "highlighter",
  });
  const [hexInput, setHexInput] = useState(displayColor);

  useEffect(() => {
    setHexInput(displayColor);
  }, [displayColor]);

  const allPalettes = [
    ...COLOR_PALETTES,
    { id: "personalizada", label: "Personalizada", colors: customColors },
  ];

  // Hydrate custom palette from localStorage after mount to avoid SSR mismatch
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CUSTOM_PALETTE_KEY);
      if (!raw) {
        return;
      }
      const parsed: unknown = JSON.parse(raw);
      if (
        Array.isArray(parsed) &&
        parsed.length > 0 &&
        parsed.every((v) => typeof v === "string")
      ) {
        setCustomColors(parsed.slice(0, 12));
      }
    } catch {
      // ignore storage read error
    }
  }, []);

  const persistCustomColors = useCallback((next: string[]) => {
    setCustomColors(next);
    try {
      window.localStorage.setItem(CUSTOM_PALETTE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage write error
    }
  }, []);

  const handleAddCustomColor = useCallback(() => {
    const normalized = color.trim().toLowerCase();
    if (!/^#[0-9a-f]{6}$/i.test(normalized)) {
      toast.error("Informe uma cor hexadecimal válida (#RRGGBB).");
      return;
    }
    if (customColors.some((c) => c.toLowerCase() === normalized)) {
      toast.info("Essa cor já está na paleta personalizada.");
      return;
    }
    if (customColors.length >= 12) {
      toast.info("A paleta personalizada aceita até 12 cores.");
      return;
    }
    persistCustomColors([...customColors, normalized]);
    toast.success("Cor salva na paleta personalizada.");
  }, [color, customColors, persistCustomColors]);

  const handleRemoveCustomColor = useCallback(
    (target: string) => {
      if (customColors.length <= 1) {
        return;
      }
      persistCustomColors(
        customColors.filter((c) => c.toLowerCase() !== target.toLowerCase()),
      );
    },
    [customColors, persistCustomColors],
  );

  const handleToggleEyedropper = () => {
    setOpenMenu(null);
    if (tool === "eyedropper") {
      setTool(previousToolRef.current);
    } else {
      previousToolRef.current = tool;
      setTool("eyedropper");
    }
  };

  const handlePickColor = useCallback((hex: string) => {
    setColor(hex);
    setTool(previousToolRef.current);
    toast.success(`Cor capturada: ${hex}`);
  }, []);

  const [saveState, setSaveState] = useState<
    "idle" | "dirty" | "saving" | "saved"
  >(initialNote ? "saved" : "idle");

  const pagesRef = useRef(pages);
  pagesRef.current = pages;

  // Close tool popovers when clicking outside the toolbar
  useEffect(() => {
    if (!openMenu) {
      return;
    }
    const onPointerDown = (e: PointerEvent) => {
      if (
        toolbarRef.current &&
        !toolbarRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [openMenu]);

  const commitPages = useCallback((nextPages: CanvasPage[]) => {
    setPast((prev) => [...prev.slice(-39), pagesRef.current]);
    setFuture([]);
    setPages(nextPages);
    setSaveState("dirty");
  }, []);

  const handleUndo = useCallback(() => {
    setPast((prev) => {
      const previous = prev[prev.length - 1];
      if (!previous) {
        return prev;
      }
      setFuture((f) => [pagesRef.current, ...f.slice(0, 39)]);
      setPages(previous);
      setSelectedIds([]);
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
      setPast((p) => [...p.slice(-39), pagesRef.current]);
      setPages(next);
      setSelectedIds([]);
      setSaveState("dirty");
      return prev.slice(1);
    });
  }, []);

  useEffect(() => {
    if (pendingScrollPage === null) {
      return;
    }
    canvasRef.current?.scrollToPage(pendingScrollPage, pages.length);
    setPendingScrollPage(null);
  }, [pendingScrollPage, pages.length]);

  const handleTogglePageManager = () => {
    setIsPageManagerOpen((prev) => {
      const next = !prev;
      if (next) {
        setOpenMenu(null);
        if (tool === "text") {
          setTool("hand");
        }
      }
      return next;
    });
  };

  const handleInsertPageAt = useCallback(
    (insertIndex: number) => {
      const next = insertPageAt(pagesRef.current, insertIndex);
      commitPages(next);
      setSelectedIds([]);
      setPendingScrollPage(insertIndex);
      toast.success(`Página ${insertIndex + 1} inserida.`);
    },
    [commitPages],
  );

  const handleDuplicatePage = useCallback(
    (index: number) => {
      const next = duplicatePageAt(pagesRef.current, index);
      if (next === pagesRef.current) {
        return;
      }
      commitPages(next);
      setSelectedIds([]);
      setPendingScrollPage(index + 1);
      toast.success(`Página ${index + 1} duplicada.`);
    },
    [commitPages],
  );

  const handleDeletePage = useCallback(
    (index: number) => {
      if (pagesRef.current.length <= 1) {
        return;
      }
      const next = deletePageAt(pagesRef.current, index);
      if (next === pagesRef.current) {
        return;
      }
      commitPages(next);
      setSelectedIds([]);
      setPendingScrollPage(Math.min(index, next.length - 1));
      toast.success(`Página ${index + 1} excluída.`, {
        action: {
          label: "Desfazer",
          onClick: handleUndo,
        },
      });
    },
    [commitPages, handleUndo],
  );

  const handleMovePage = useCallback(
    (fromIndex: number, toIndex: number) => {
      const next = movePage(pagesRef.current, fromIndex, toIndex);
      if (next === pagesRef.current) {
        return;
      }
      commitPages(next);
      setSelectedIds([]);
      setPendingScrollPage(toIndex);
    },
    [commitPages],
  );

  const handleSelectPage = useCallback((index: number) => {
    canvasRef.current?.scrollToPage(index);
    setActivePageIndex(index);
  }, []);

  const handleAddPage = () => {
    handleInsertPageAt(pagesRef.current.length);
  };

  const handleSave = useCallback(
    async (silent = false) => {
      const effectiveTitle = title.trim() || "Nota sem título";
      if (!title.trim()) {
        setTitle(effectiveTitle);
      }

      const currentPages = pagesRef.current;
      const payloadDoc: CanvasDocument = {
        version: 1,
        paper,
        backgroundColor,
        themeMode,
        elements: currentPages[0]?.elements ?? [],
        pages: currentPages,
      };

      setSaveState("saving");
      const result = await saveCanvasNoteAction({
        id: noteId,
        title: effectiveTitle,
        notebook: notebook.trim() || INBOX_NOTEBOOK,
        tag: tag.trim() || "Geral",
        project,
        canvasData: payloadDoc,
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
    [noteId, title, notebook, tag, project, paper, backgroundColor, themeMode],
  );

  // Keyboard shortcuts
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
    const hasContent = pages.some((p) => p.elements.length > 0);
    if (!hasContent) {
      return;
    }
    commitPages([createDefaultPage()]);
    setSelectedIds([]);
  };

  const handleDropdownToolClick = (
    target: "pen" | "highlighter" | "eraser",
  ) => {
    if (tool === target) {
      setOpenMenu((prev) => (prev === target ? null : target));
    } else {
      setTool(target);
      setOpenMenu(target);
      if (target === "highlighter" && color === "#1e293b") {
        setColor("#facc15");
      }
    }
  };

  const handleSimpleToolClick = (target: CanvasTool) => {
    setTool(target);
    setOpenMenu(null);
    if (target === "hand" || target === "text") {
      setSelectedIds([]);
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
          className="h-9 min-w-[140px] flex-1 border-transparent bg-transparent text-base font-semibold shadow-none focus-visible:border-border focus-visible:bg-background"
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

      {/* Samsung Notes-style toolbar with popovers */}
      <div
        ref={toolbarRef}
        className="relative z-20 flex flex-wrap items-center gap-1.5 border-b border-border bg-background/95 px-2.5 py-2 sm:gap-2 sm:px-3"
      >
        {/* Main tools */}
        <div className="flex items-center gap-0.5 rounded-lg border border-border bg-muted/40 p-0.5">
          <button
            type="button"
            title="Navegar e dar zoom (mão)"
            aria-label="Navegar e dar zoom"
            onClick={() => handleSimpleToolClick("hand")}
            className={`rounded-md p-1.5 transition-colors ${
              tool === "hand"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-foreground hover:bg-muted"
            }`}
          >
            <Hand className="size-4" />
          </button>
          {/* Selection dropdown (Lasso / Rect) */}
          <div className="relative">
            <button
              type="button"
              title="Seleção (laço livre ou retângulo)"
              aria-label="Seleção"
              onClick={() => {
                if (tool === "select") {
                  setOpenMenu((prev) => (prev === "select" ? null : "select"));
                } else {
                  setTool("select");
                  setOpenMenu("select");
                }
              }}
              className={`inline-flex items-center gap-0.5 rounded-md p-1.5 transition-colors ${
                tool === "select"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-foreground hover:bg-muted"
              }`}
            >
              {selectionMode === "lasso" ? (
                <Lasso className="size-4" />
              ) : (
                <BoxSelect className="size-4" />
              )}
              <ChevronDown className="size-3 opacity-75" />
            </button>

            {openMenu === "select" ? (
              <div className="absolute top-full left-0 z-40 mt-2 w-52 rounded-xl border border-border bg-popover p-2.5 shadow-xl">
                <p className="mb-2 text-xs font-semibold text-foreground">
                  Modo de seleção
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectionMode("lasso");
                      setOpenMenu(null);
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                      selectionMode === "lasso"
                        ? "border-primary bg-accent text-accent-foreground"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    <Lasso className="size-3.5" />
                    Laço
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectionMode("rect");
                      setOpenMenu(null);
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                      selectionMode === "rect"
                        ? "border-primary bg-accent text-accent-foreground"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    <BoxSelect className="size-3.5" />
                    Área
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          {/* Pen dropdown */}
          <div className="relative">
            <button
              type="button"
              title="Caneta (clique para pontas e tamanho)"
              aria-label="Caneta"
              onClick={() => handleDropdownToolClick("pen")}
              className={`inline-flex items-center gap-0.5 rounded-md p-1.5 transition-colors ${
                tool === "pen"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-foreground hover:bg-muted"
              }`}
            >
              <PenTool className="size-4" />
              <ChevronDown className="size-3 opacity-75" />
            </button>

            {openMenu === "pen" ? (
              <div className="absolute top-full left-0 z-40 mt-2 w-64 rounded-xl border border-border bg-popover p-3 shadow-xl">
                <p className="mb-2 text-xs font-semibold text-foreground">
                  Ponta da caneta
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {PEN_TIPS.map((tip) => {
                    const TipIcon = tip.icon;
                    return (
                      <button
                        key={tip.id}
                        type="button"
                        onClick={() => setPenTip(tip.id)}
                        className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition-colors ${
                          penTip === tip.id
                            ? "border-primary bg-accent text-accent-foreground"
                            : "border-border hover:bg-muted"
                        }`}
                      >
                        <TipIcon className="size-4 shrink-0" />
                        <span className="flex flex-col leading-tight">
                          <span className="text-xs font-medium">
                            {tip.label}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {tip.desc}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">Tamanho</span>
                    <span className="text-muted-foreground">
                      {strokeWidth}px
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="size-5 shrink-0 rounded-full border border-border"
                      style={{
                        backgroundColor: displayColor,
                        opacity: penOpacity,
                        transform: `scale(${Math.min(1, Math.max(0.25, strokeWidth / 16))})`,
                      }}
                    />
                    <input
                      type="range"
                      min={1}
                      max={20}
                      value={strokeWidth}
                      onChange={(e) => setStrokeWidth(Number(e.target.value))}
                      className="h-1.5 flex-1 cursor-pointer accent-primary"
                    />
                  </div>
                </div>
                <div className="mt-2.5 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">
                      Opacidade
                    </span>
                    <span className="text-muted-foreground">
                      {Math.round(penOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={100}
                    value={Math.round(penOpacity * 100)}
                    onChange={(e) =>
                      setPenOpacity(Number(e.target.value) / 100)
                    }
                    className="h-1.5 w-full cursor-pointer accent-primary"
                  />
                </div>
                <p className="mt-2.5 text-[10px] leading-snug text-muted-foreground">
                  Dica: segure a ponta por 0,5s no final do traço para completar
                  linhas, círculos, quadrados ou triângulos.
                </p>
              </div>
            ) : null}
          </div>

          {/* Highlighter dropdown */}
          <div className="relative">
            <button
              type="button"
              title="Marca-texto (clique para opções)"
              aria-label="Marca-texto"
              onClick={() => handleDropdownToolClick("highlighter")}
              className={`inline-flex items-center gap-0.5 rounded-md p-1.5 transition-colors ${
                tool === "highlighter"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-foreground hover:bg-muted"
              }`}
            >
              <Highlighter className="size-4" />
              <ChevronDown className="size-3 opacity-75" />
            </button>

            {openMenu === "highlighter" ? (
              <div className="absolute top-full left-0 z-40 mt-2 w-60 rounded-xl border border-border bg-popover p-3 shadow-xl">
                <p className="mb-2 text-xs font-semibold text-foreground">
                  Marca-texto
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {HIGHLIGHTER_TIPS.map((tip) => (
                    <button
                      key={tip.id}
                      type="button"
                      onClick={() => setHighlighterTip(tip.id)}
                      className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                        highlighterTip === tip.id
                          ? "border-primary bg-accent text-accent-foreground"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      {tip.id === "flat" ? (
                        <span
                          className="h-2.5 w-4 rotate-[-18deg] rounded-[1px]"
                          style={{
                            backgroundColor: color,
                            opacity: Math.max(0.55, highlighterOpacity),
                          }}
                        />
                      ) : (
                        <span
                          className="h-2.5 w-4 rounded-full"
                          style={{
                            backgroundColor: color,
                            opacity: Math.max(0.55, highlighterOpacity),
                          }}
                        />
                      )}
                      {tip.label}
                    </button>
                  ))}
                </div>
                <div className="mt-3 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">Espessura</span>
                    <span className="text-muted-foreground">
                      {strokeWidth}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={18}
                    value={strokeWidth}
                    onChange={(e) => setStrokeWidth(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-primary"
                  />
                </div>
                <div className="mt-2.5 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">Opacidade</span>
                    <span className="text-muted-foreground">
                      {Math.round(highlighterOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={70}
                    value={Math.round(highlighterOpacity * 100)}
                    onChange={(e) =>
                      setHighlighterOpacity(Number(e.target.value) / 100)
                    }
                    className="h-1.5 w-full cursor-pointer accent-primary"
                  />
                </div>
                <div className="mt-3 flex items-center gap-1.5">
                  {HIGHLIGHTER_COLORS.map((swatch) => (
                    <button
                      key={swatch}
                      type="button"
                      onClick={() => setColor(swatch)}
                      className={`size-6 rounded-full border transition-transform ${
                        color.toLowerCase() === swatch
                          ? "scale-110 border-foreground ring-2 ring-ring/40"
                          : "border-border"
                      }`}
                      style={{ backgroundColor: swatch }}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* Eraser dropdown */}
          <div className="relative">
            <button
              type="button"
              title="Borracha (área ou traço)"
              aria-label="Borracha"
              onClick={() => handleDropdownToolClick("eraser")}
              className={`inline-flex items-center gap-0.5 rounded-md p-1.5 transition-colors ${
                tool === "eraser"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-foreground hover:bg-muted"
              }`}
            >
              <Eraser className="size-4" />
              <ChevronDown className="size-3 opacity-75" />
            </button>

            {openMenu === "eraser" ? (
              <div className="absolute top-full left-0 z-40 mt-2 w-60 rounded-xl border border-border bg-popover p-3 shadow-xl">
                <p className="mb-2 text-xs font-semibold text-foreground">
                  Modo da borracha
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEraserMode("area")}
                    className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                      eraserMode === "area"
                        ? "border-primary bg-accent text-accent-foreground"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    Por área
                  </button>
                  <button
                    type="button"
                    onClick={() => setEraserMode("stroke")}
                    className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                      eraserMode === "stroke"
                        ? "border-primary bg-accent text-accent-foreground"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    Por traço
                  </button>
                </div>

                {eraserMode === "area" ? (
                  <div className="mt-3 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium">Tamanho</span>
                      <span className="text-muted-foreground">
                        {eraserSize}px
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className="shrink-0 rounded-full border border-foreground/60 bg-muted"
                        style={{
                          width: Math.min(28, Math.max(8, eraserSize / 2.2)),
                          height: Math.min(28, Math.max(8, eraserSize / 2.2)),
                        }}
                      />
                      <input
                        type="range"
                        min={10}
                        max={80}
                        value={eraserSize}
                        onChange={(e) => setEraserSize(Number(e.target.value))}
                        className="h-1.5 flex-1 cursor-pointer accent-primary"
                      />
                    </div>
                  </div>
                ) : (
                  <p className="mt-2.5 text-[11px] text-muted-foreground">
                    Arraste sobre um traço, forma ou texto para apagá-lo por
                    inteiro.
                  </p>
                )}

                <label className="mt-3 flex cursor-pointer items-center gap-2 border-t border-border pt-2.5 text-xs font-medium text-foreground">
                  <input
                    type="checkbox"
                    checked={eraseHighlighterOnly}
                    onChange={(e) => setEraseHighlighterOnly(e.target.checked)}
                    className="size-3.5 accent-primary"
                  />
                  Apagar somente marca-texto
                </label>
              </div>
            ) : null}
          </div>

          <span className="mx-0.5 h-4 w-px bg-border" />

          <button
            type="button"
            title="Caixa de texto"
            aria-label="Texto"
            onClick={() => handleSimpleToolClick("text")}
            className={`rounded-md p-1.5 transition-colors ${
              tool === "text"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-foreground hover:bg-muted"
            }`}
          >
            <Type className="size-4" />
          </button>
        </div>

        {/* Samsung Notes-style swipeable color palettes */}
        <div className="relative flex items-center gap-1">
          <div className="flex flex-col items-center gap-0.5 rounded-lg border border-border bg-muted/40 px-1 py-0.5">
            <div
              className="flex touch-pan-y items-center gap-0.5 select-none"
              onPointerDown={(e) => {
                paletteSwipeStartXRef.current = e.clientX;
              }}
              onPointerUp={(e) => {
                const startX = paletteSwipeStartXRef.current;
                paletteSwipeStartXRef.current = null;
                if (startX === null) {
                  return;
                }
                const deltaX = e.clientX - startX;
                if (Math.abs(deltaX) >= 28) {
                  setPaletteIndex((prev) =>
                    deltaX < 0
                      ? (prev + 1) % allPalettes.length
                      : (prev - 1 + allPalettes.length) % allPalettes.length,
                  );
                }
              }}
              onPointerCancel={() => {
                paletteSwipeStartXRef.current = null;
              }}
            >
              <button
                type="button"
                aria-label="Paleta anterior"
                title="Paleta anterior"
                onClick={() =>
                  setPaletteIndex(
                    (prev) =>
                      (prev - 1 + allPalettes.length) % allPalettes.length,
                  )
                }
                className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <ChevronLeft className="size-3.5" />
              </button>

              <div
                className="flex items-center gap-1.5 px-1.5 py-0.5"
                title={`Paleta: ${allPalettes[paletteIndex]?.label ?? ""} (arraste ou use as setas)`}
              >
                {(allPalettes[paletteIndex]?.colors ?? [])
                  .slice(0, 6)
                  .map((swatch) => {
                    const activePal = allPalettes[paletteIndex];
                    const displaySwatch = adaptInkColor(
                      swatch,
                      canvasTheme.isDark,
                      {
                        isHighlighter:
                          tool === "highlighter" || activePal?.id === "pastel",
                      },
                    );
                    return (
                      <button
                        key={swatch}
                        type="button"
                        aria-label={`Cor ${swatch}`}
                        onClick={() => setColor(swatch)}
                        className={`size-5 rounded-full border transition-transform ${
                          color.toLowerCase() === swatch.toLowerCase()
                            ? "scale-110 border-foreground ring-2 ring-ring/40"
                            : "border-border"
                        }`}
                        style={{ backgroundColor: displaySwatch }}
                      />
                    );
                  })}
              </div>

              <button
                type="button"
                aria-label="Próxima paleta"
                title="Próxima paleta"
                onClick={() =>
                  setPaletteIndex((prev) => (prev + 1) % allPalettes.length)
                }
                className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <ChevronRight className="size-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-1">
              {allPalettes.map((pal, idx) => (
                <button
                  key={pal.id}
                  type="button"
                  aria-label={`Paleta ${pal.label}`}
                  title={pal.label}
                  onClick={() => setPaletteIndex(idx)}
                  className={`h-1 rounded-full transition-all ${
                    paletteIndex === idx
                      ? "w-3 bg-primary"
                      : "w-1.5 bg-muted-foreground/35 hover:bg-muted-foreground/60"
                  }`}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            aria-label="Conta-gotas"
            title="Capturar cor do canvas (conta-gotas)"
            onClick={handleToggleEyedropper}
            className={`inline-flex size-7 items-center justify-center rounded-full border shadow-xs transition-colors ${
              tool === "eyedropper"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-foreground hover:bg-muted"
            }`}
          >
            <Pipette className="size-3.5" />
          </button>

          <button
            type="button"
            aria-label="Cores personalizadas"
            title="Cores personalizadas"
            onClick={() =>
              setOpenMenu((prev) => (prev === "color" ? null : "color"))
            }
            className="inline-flex size-7 items-center justify-center rounded-full border border-border bg-background shadow-xs hover:bg-muted"
            style={{
              boxShadow: `inset 0 0 0 2px ${displayColor}`,
            }}
          >
            <Palette className="size-3.5 text-foreground" />
          </button>

          {openMenu === "color" ? (
            <div className="absolute top-full left-0 z-40 mt-2 w-64 rounded-xl border border-border bg-popover p-3 shadow-xl">
              <div className="max-h-72 space-y-2.5 overflow-y-auto px-1.5 py-1">
                {allPalettes.map((pal, idx) => {
                  const isCustom = pal.id === "personalizada";
                  return (
                    <div key={pal.id}>
                      <div className="mb-1.5 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => setPaletteIndex(idx)}
                          className={`text-[11px] font-semibold transition-colors ${
                            paletteIndex === idx
                              ? "text-accent-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {pal.label}
                        </button>
                        {isCustom ? (
                          <button
                            type="button"
                            onClick={handleAddCustomColor}
                            className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-medium text-accent-foreground hover:bg-accent"
                            title="Salvar cor atual na paleta personalizada"
                          >
                            <Plus className="size-3" />
                            Salvar cor
                          </button>
                        ) : null}
                      </div>
                      <div className="grid grid-cols-6 place-items-center gap-2 py-0.5">
                        {pal.colors.map((swatch) => {
                          const displaySwatch = adaptInkColor(
                            swatch,
                            canvasTheme.isDark,
                            { isHighlighter: pal.id === "pastel" },
                          );
                          return (
                            <div
                              key={swatch}
                              className="group relative flex items-center justify-center"
                            >
                              <button
                                type="button"
                                aria-label={`Selecionar cor ${swatch}`}
                                onClick={() => {
                                  setColor(swatch);
                                  setPaletteIndex(idx);
                                  if (!isCustom) {
                                    setOpenMenu(null);
                                  }
                                }}
                                className={`size-6 rounded-full border transition-transform ${
                                  color.toLowerCase() === swatch.toLowerCase()
                                    ? "scale-110 border-foreground ring-2 ring-ring/40"
                                    : "border-border/80"
                                }`}
                                style={{ backgroundColor: displaySwatch }}
                              />
                              {isCustom && customColors.length > 1 ? (
                                <button
                                  type="button"
                                  aria-label={`Remover cor ${swatch}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRemoveCustomColor(swatch);
                                  }}
                                  className="absolute -top-1 -right-1 hidden size-3.5 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-xs group-hover:flex hover:text-destructive"
                                >
                                  <X className="size-2.5" />
                                </button>
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 flex items-center gap-2 border-t border-border pt-2.5">
                <label
                  htmlFor="custom-hex-color"
                  className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border shadow-xs"
                  style={{ backgroundColor: displayColor }}
                  title="Escolher cor livre"
                >
                  <input
                    id="custom-hex-color"
                    type="color"
                    value={displayColor}
                    onChange={(e) =>
                      setColor(
                        unadaptInkColor(e.target.value, canvasTheme.isDark),
                      )
                    }
                    className="sr-only"
                  />
                </label>
                <Input
                  value={hexInput}
                  onChange={(e) => {
                    const next = e.target.value;
                    setHexInput(next);
                    if (/^#[0-9a-fA-F]{6}$/.test(next.trim())) {
                      setColor(
                        unadaptInkColor(next.trim(), canvasTheme.isDark),
                      );
                    }
                  }}
                  className="h-7 font-mono text-xs"
                  maxLength={7}
                  aria-label="Código hexadecimal da cor"
                />
              </div>
            </div>
          ) : null}
        </div>

        {/* Paper style */}
        <select
          aria-label="Tipo de papel"
          value={paper}
          onChange={(e) => {
            setPaper(e.target.value as PaperStyle);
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

        {/* Per-note theme mode */}
        <div
          role="group"
          aria-label="Tema da nota"
          className="inline-flex h-7 items-center rounded-md border border-border bg-background p-0.5"
        >
          {(
            [
              {
                value: "system",
                icon: Monitor,
                title: "Tema da nota: Automático (segue o app)",
                label: "Tema automático da nota",
              },
              {
                value: "light",
                icon: Sun,
                title: "Tema da nota: Claro",
                label: "Modo claro da nota",
              },
              {
                value: "dark",
                icon: Moon,
                title: "Tema da nota: Escuro",
                label: "Modo escuro da nota",
              },
            ] as const
          ).map((opt) => {
            const Icon = opt.icon;
            const active = themeMode === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-label={opt.label}
                aria-pressed={active}
                title={opt.title}
                onClick={() => {
                  setThemeMode(opt.value);
                  setSaveState("dirty");
                }}
                className={`inline-flex size-6 items-center justify-center rounded-sm transition-colors ${
                  active
                    ? "bg-accent text-accent-foreground shadow-xs"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="size-3.5" />
              </button>
            );
          })}
        </div>

        {/* Pages manager & quick add */}
        <div className="flex items-center gap-0.5">
          <Button
            type="button"
            variant={isPageManagerOpen ? "default" : "outline"}
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={handleTogglePageManager}
            title="Gerenciar páginas"
          >
            <Layers className="size-3.5" />
            <span className="hidden sm:inline">Páginas</span>
            <span
              className={`text-[11px] ${
                isPageManagerOpen
                  ? "text-primary-foreground/80"
                  : "text-muted-foreground"
              }`}
            >
              ({pages.length})
            </span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-7"
            onClick={handleAddPage}
            title="Adicionar nova página ao final"
            aria-label="Adicionar nova página"
          >
            <FilePlus2 className="size-3.5" />
          </Button>
        </div>

        {/* Right actions: Undo/Redo, Zoom (no zoom-out below 100%), Clear */}
        <div className="ml-auto flex items-center gap-0.5">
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
            disabled={zoom <= MIN_ZOOM + 0.001}
            onClick={() =>
              setZoom((z) => Math.max(MIN_ZOOM, Number((z - 0.2).toFixed(2))))
            }
            title="Reduzir zoom (mínimo 40%)"
          >
            <ZoomOut className="size-4" />
          </Button>
          <button
            type="button"
            onClick={() => canvasRef.current?.resetView()}
            className="min-w-[42px] rounded px-1 py-0.5 text-center text-xs text-muted-foreground hover:bg-muted"
            title="Voltar para 100%"
          >
            {Math.round(zoom * 100)}%
          </button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            disabled={zoom >= MAX_ZOOM - 0.001}
            onClick={() =>
              setZoom((z) => Math.min(MAX_ZOOM, Number((z + 0.2).toFixed(2))))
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
            title="Limpar páginas"
            disabled={!pages.some((p) => p.elements.length > 0)}
          >
            <RotateCcw className="size-3.5" />
          </Button>
        </div>
      </div>

      {/* Canvas area */}
      <div className="relative flex-1 overflow-hidden">
        <WhiteboardCanvas
          ref={canvasRef}
          pages={pages}
          paper={paper}
          backgroundColor={backgroundColor}
          canvasTheme={canvasTheme}
          tool={tool}
          penTip={penTip}
          penOpacity={penOpacity}
          highlighterTip={highlighterTip}
          highlighterOpacity={highlighterOpacity}
          eraserMode={eraserMode}
          eraserSize={eraserSize}
          eraseHighlighterOnly={eraseHighlighterOnly}
          color={color}
          fillColor="transparent"
          strokeWidth={strokeWidth}
          zoom={zoom}
          onZoomChange={setZoom}
          selectedIds={selectedIds}
          onSelectIds={setSelectedIds}
          selectionMode={selectionMode}
          onPickColor={handlePickColor}
          onCommitPages={commitPages}
          onExitTextMode={() => setTool("hand")}
          onActivePageChange={setActivePageIndex}
        />
        <PageManagerPanel
          open={isPageManagerOpen}
          pages={pages}
          paper={paper}
          backgroundColor={backgroundColor}
          canvasTheme={canvasTheme}
          activePageIndex={activePageIndex}
          onClose={() => setIsPageManagerOpen(false)}
          onSelectPage={handleSelectPage}
          onInsertPageAt={handleInsertPageAt}
          onDuplicatePage={handleDuplicatePage}
          onDeletePage={handleDeletePage}
          onMovePage={handleMovePage}
        />
      </div>
    </div>
  );
}

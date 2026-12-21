"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
} from "react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { NAV_ROWS, PROJECT_SUBS, activeNavId, computeRowPositions, type NavRow } from "./nav";
import { NavIcon } from "./NavIcon";

/** Curva de animação do DESIGN.md, seção 3. */
const EASE = "cubic-bezier(.22,.9,.24,1)";
const WIDTH_CLOSED = 56;
const WIDTH_OPEN = 264;
/** Espera antes de abrir e de fechar com o mouse, para o menu não piscar quando o cursor só passa. */
const OPEN_DELAY_MS = 70;
const CLOSE_DELAY_MS = 180;

/**
 * Menu lateral de vidro (DESIGN.md, seção 3).
 *
 * - É uma cápsula única de vidro, fina (56px), centralizada na altura da tela.
 * - Abre (264px) quando o cursor entra nela, quando o foco do teclado entra nela,
 *   ou quando o botão da seta "fixa" o menu aberto. Aberta, passa POR CIMA do conteúdo:
 *   o conteúdo não se move.
 * - Uma única pílula de vidro desliza até o item sob o cursor (ou com foco do teclado).
 * - Um brilho suave acompanha o cursor dentro do vidro.
 * - Uma barra na borda esquerda marca o item ativo.
 */
export function GlassSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const reduced = useReducedMotion();
  /** Fixado aberto pelo botão da seta. */
  const [pinned, setPinned] = useState(false);
  /** Aberto porque o cursor está em cima. */
  const [hoverOpen, setHoverOpen] = useState(false);
  /** Aberto porque o foco do teclado (ou a busca) está dentro do menu. */
  const [focusOpen, setFocusOpen] = useState(false);
  /** O cursor está dentro do menu (acende o brilho). */
  const [pointerInside, setPointerInside] = useState(false);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const timerRef = useRef<number | null>(null);
  /** Em telas baixas a lista rola: aqui fica se há itens escondidos acima ou abaixo. */
  const [more, setMore] = useState({ up: false, down: false });

  const open = pinned || hoverOpen || focusOpen;
  const activeId = activeNavId(pathname);

  // Lista de linhas visíveis: os subitens de Projetos só entram com o menu aberto e expandido.
  const rows = useMemo<NavRow[]>(() => {
    const list: NavRow[] = [];
    for (const row of NAV_ROWS) {
      list.push(row);
      if (row.kind === "item" && row.expandable && open && projectsOpen) {
        list.push(...PROJECT_SUBS);
      }
    }
    return list;
  }, [open, projectsOpen]);

  const positions = useMemo(() => computeRowPositions(rows), [rows]);

  function clearTimer() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  // Teclado: Esc recolhe o menu; Ctrl+K (ou Cmd+K no Mac) abre e foca a busca.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPinned(false);
        setHoverOpen(false);
        setFocusOpen(false);
        setHoverId(null);
        return;
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        // O foco na busca já abre o menu (ver onFocus abaixo).
        searchRef.current?.focus({ preventScroll: true });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Ao sair da tela, cancela a espera de abrir/fechar que estiver pendente.
  useEffect(() => clearTimer, []);

  /** Confere se a lista tem itens escondidos acima ou abaixo (para esmaecer a borda). */
  function measureScroll() {
    const nav = navRef.current;
    if (!nav) return;
    const up = nav.scrollTop > 1;
    const down = nav.scrollTop + nav.clientHeight < nav.scrollHeight - 1;
    setMore((current) => (current.up === up && current.down === down ? current : { up, down }));
  }

  // Mede de novo sempre que a altura da tela ou da lista muda.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const observer = new ResizeObserver(measureScroll);
    observer.observe(nav);
    if (nav.firstElementChild) observer.observe(nav.firstElementChild);
    return () => observer.disconnect();
  }, []);

  function transition(value: string): string {
    return reduced ? "none" : value;
  }

  function onPointerEnter(event: PointerEvent<HTMLDivElement>) {
    // Só o mouse abre ao passar por cima; no toque, quem abre é o botão da seta.
    if (event.pointerType !== "mouse") return;
    setPointerInside(true);
    clearTimer();
    timerRef.current = window.setTimeout(() => setHoverOpen(true), OPEN_DELAY_MS);
  }

  function onPointerLeave(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    setPointerInside(false);
    setHoverId(null);
    clearTimer();
    timerRef.current = window.setTimeout(() => setHoverOpen(false), CLOSE_DELAY_MS);
  }

  /** Guarda a posição do cursor em variáveis CSS: o brilho usa essas duas variáveis. */
  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const glow = glowRef.current;
    if (!glow || reduced || event.pointerType !== "mouse") return;
    const rect = glow.getBoundingClientRect();
    glow.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    glow.style.setProperty("--my", `${event.clientY - rect.top}px`);
  }

  function onFocus(event: FocusEvent<HTMLDivElement>) {
    // ":focus-visible" é verdadeiro para o foco do teclado e para campos de texto,
    // e falso para um clique do mouse num link. Assim o clique não deixa o menu preso aberto.
    if (event.target.matches(":focus-visible")) setFocusOpen(true);
  }

  function onBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setFocusOpen(false);
      setHoverId(null);
    }
  }

  function togglePinned() {
    clearTimer();
    if (pinned) {
      // Soltar o menu também recolhe na hora, mesmo com o cursor em cima.
      setPinned(false);
      setHoverOpen(false);
      setFocusOpen(false);
    } else {
      setPinned(true);
    }
  }

  const hoverPos = hoverId ? positions[hoverId] : undefined;
  const activePos = activeId ? positions[activeId] : undefined;

  /** Textos: aparecem deslizando 6px para a direita, um instante depois de o menu começar a abrir. */
  const fade: CSSProperties = {
    opacity: open ? 1 : 0,
    transform: `translateX(${open ? 0 : -6}px)`,
    transition: transition(
      `opacity ${open ? 240 : 120}ms ease ${open ? 80 : 0}ms, transform 360ms ${EASE}`,
    ),
  };

  return (
    <div
      ref={rootRef}
      data-open={open}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onPointerMove={onPointerMove}
      onFocus={onFocus}
      onBlur={onBlur}
      className="text-ink fixed inset-y-3 left-3 z-40 my-auto hidden h-fit max-h-[calc(100dvh-24px)] flex-col md:flex"
      style={{
        width: open ? WIDTH_OPEN : WIDTH_CLOSED,
        transition: transition(`width 360ms ${EASE}`),
      }}
    >
      {/* O vidro: uma camada só, atrás de tudo. O brilho que segue o cursor fica dentro dela. */}
      <div
        aria-hidden="true"
        className="glass pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]"
        style={{
          boxShadow: open
            ? "var(--glass-shadow), 0 28px 64px rgba(0,0,0,0.14), inset 0 1px 0 var(--glass-edge)"
            : undefined,
          transition: transition("box-shadow 360ms ease"),
        }}
      >
        {/* Aberto, o menu fica sobre o conteúdo: o vidro fecha um pouco para os textos
            continuarem legíveis mesmo com um cartão escuro por trás. */}
        <div
          className="absolute inset-0"
          style={{
            background: "var(--glass-strong)",
            opacity: open ? 0.55 : 0,
            transition: transition("opacity 300ms ease"),
          }}
        />
        <div
          ref={glowRef}
          data-decor
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(150px circle at var(--mx, 50%) var(--my, 0px), var(--glass-glow), transparent 70%)",
            opacity: pointerInside && !reduced ? 1 : 0,
            transition: transition("opacity 320ms ease"),
          }}
        />
      </div>

      {/* Conteúdo. O overflow escondido corta os textos enquanto o menu está fino. */}
      <div className="relative flex min-h-0 flex-col overflow-hidden rounded-[28px] py-[5px]">
        {/* Marca */}
        <div className="mx-[5px] flex h-11 shrink-0 items-center">
          <span className="flex w-11 shrink-0 justify-center">
            <span
              className="bg-accent text-on-accent flex size-[34px] items-center justify-center rounded-[11px]"
              style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3)" }}
            >
              <NavIcon d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4" size={18} />
            </span>
          </span>
          <span
            className="min-w-0 overflow-hidden pr-10 pl-1.5 leading-tight whitespace-nowrap"
            style={fade}
            aria-hidden={!open}
          >
            <span className="block text-[14px] font-semibold tracking-[-0.01em]">
              Personal Life Planner
            </span>
            <span className="text-ink-2 block text-[12px]">Organização do grupo</span>
          </span>
        </div>

        {/* Busca: com o menu aberto é um campo; fino, é um botão que abre o menu e foca o campo. */}
        <div className="relative mx-[5px] mt-1 h-11 shrink-0">
          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              const text = query.trim();
              if (!text) return;
              router.push(`/buscar?q=${encodeURIComponent(text)}`);
              setQuery("");
            }}
            className="absolute inset-x-0 inset-y-[3px] flex items-center overflow-hidden rounded-[13px]"
            style={{
              border: `1px solid ${open ? "var(--glass-border)" : "transparent"}`,
              background: open ? "var(--glass)" : "transparent",
              transition: transition("background 240ms ease, border-color 240ms ease"),
            }}
          >
            <span className="-ml-px flex w-11 shrink-0 justify-center">
              <NavIcon d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" size={18} />
            </span>
            <label htmlFor="menu-busca" className="visually-hidden">
              Buscar em tudo
            </label>
            <input
              id="menu-busca"
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar em tudo"
              tabIndex={open ? 0 : -1}
              className="placeholder:text-ink-2 min-w-0 flex-1 bg-transparent text-[14px] outline-none"
              style={fade}
              aria-describedby={query ? "menu-busca-aviso" : undefined}
            />
            <kbd
              className="text-ink-2 mr-2 rounded-md px-1.5 py-px font-sans text-[11px] whitespace-nowrap"
              style={{ ...fade, border: "1px solid var(--glass-rule)" }}
              aria-hidden="true"
            >
              Ctrl K
            </kbd>
          </form>
          {!open ? (
            <button
              type="button"
              onClick={() => searchRef.current?.focus({ preventScroll: true })}
              onMouseEnter={() => setHoverId(null)}
              aria-label="Buscar"
              className="absolute inset-0 rounded-full"
            />
          ) : null}
        </div>
        {open && query ? (
          <p
            id="menu-busca-aviso"
            role="status"
            className="text-ink-2 mx-[5px] shrink-0 px-3 pb-1 text-[12px] whitespace-nowrap"
          >
            Aperte Enter para buscar.
          </p>
        ) : null}

        {/* Itens. Em telas baixas esta parte rola (sem mostrar barra de rolagem). */}
        <nav
          ref={navRef}
          aria-label="Menu principal"
          onScroll={() => {
            setHoverId(null);
            measureScroll();
          }}
          className="no-scrollbar min-h-0 overflow-x-hidden overflow-y-auto"
          // Quando há itens escondidos, a borda da lista esmaece: é o sinal de que dá para rolar.
          style={{
            maskImage: `linear-gradient(to bottom, transparent 0, #000 ${more.up ? 28 : 0}px, #000 calc(100% - ${more.down ? 32 : 0}px), transparent 100%)`,
          }}
        >
          <div className="relative mx-[5px]" onMouseLeave={() => setHoverId(null)}>
            {/* A pílula: UM elemento só, que desliza com translateY até a linha em destaque.
                Fina, ela é um círculo em volta do ícone; aberta, vira uma pílula larga. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0"
              style={{
                height: (hoverPos?.height ?? 44) - 4,
                transform: `translateY(${(hoverPos?.top ?? activePos?.top ?? 0) + 2}px)`,
                opacity: hoverPos ? 1 : 0,
                borderRadius: open ? 13 : 20,
                margin: "0 2px",
                background: "var(--glass-tip)",
                border: "1px solid var(--glass-border-strong)",
                boxShadow: "0 4px 14px rgba(0,0,0,0.1), inset 0 1px 0 var(--glass-edge)",
                transition: transition(
                  `transform 300ms ${EASE}, height 300ms ${EASE}, border-radius 360ms ${EASE}, opacity 200ms ease`,
                ),
              }}
            />
            {/* A barra do item ativo: encostada na borda esquerda do vidro. */}
            <div
              aria-hidden="true"
              className="bg-accent absolute top-0 -left-[5px] h-5 w-[3px] rounded-r-full"
              style={{
                transform: `translateY(${activePos ? activePos.top + (activePos.height - 20) / 2 : 0}px)`,
                opacity: activePos ? 1 : 0,
                transition: transition(`transform 320ms ${EASE}, opacity 200ms ease`),
              }}
            />

            <ul className="relative m-0 flex list-none flex-col p-0">
              {rows.map((row) => {
                if (row.kind === "head") {
                  return (
                    <li key={row.id} className="relative flex h-[22px] items-end pb-0.5 pl-3.5">
                      <span
                        className="text-ink-2 font-mono text-[10.5px] font-medium tracking-[.06em] whitespace-nowrap uppercase"
                        style={fade}
                      >
                        {row.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className="absolute top-1/2 right-3 left-3 h-px"
                        style={{
                          background: "var(--glass-rule)",
                          opacity: open ? 0 : 1,
                          transition: transition("opacity 240ms ease"),
                        }}
                      />
                    </li>
                  );
                }

                if (row.kind === "sub") {
                  return (
                    <li key={row.id} className="h-9">
                      <Link
                        href={row.href}
                        onMouseEnter={() => setHoverId(row.id)}
                        onFocus={() => setHoverId(row.id)}
                        className="text-ink relative ml-[21px] flex h-full items-center gap-2.5 rounded-r-xl pl-[22px] text-[14px] whitespace-nowrap no-underline"
                        style={{ borderLeft: "1.5px solid var(--glass-rule)" }}
                      >
                        <span
                          aria-hidden="true"
                          className="size-2 shrink-0 rounded-full"
                          style={{ background: row.color }}
                        />
                        {row.label}
                      </Link>
                    </li>
                  );
                }

                const active = row.id === activeId;
                const hovered = row.id === hoverId;
                return (
                  <li key={row.id} className="relative flex h-11 items-center">
                    <Link
                      href={row.href}
                      aria-label={row.badge ? `${row.label}, ${row.badge} pendentes` : row.label}
                      aria-current={active ? "page" : undefined}
                      onMouseEnter={() => setHoverId(row.id)}
                      onFocus={() => setHoverId(row.id)}
                      className="text-ink relative flex h-full min-w-0 flex-1 items-center overflow-hidden rounded-[20px] no-underline"
                    >
                      <span className="flex w-11 shrink-0 justify-center">
                        <span
                          className={cn(
                            "relative flex size-8 items-center justify-center rounded-[10px]",
                            active ? "bg-accent text-on-accent" : "text-ink bg-transparent",
                          )}
                          style={{
                            // O ícone sob o cursor cresce um pouco (some com "Movimento: nenhum").
                            transform: hovered && !reduced ? "scale(1.08)" : "scale(1)",
                            transition: transition(`transform 260ms ${EASE}`),
                          }}
                        >
                          <NavIcon d={row.icon} size={18} />
                          {row.badge ? (
                            <span
                              data-decor
                              aria-hidden="true"
                              className="bg-danger absolute -top-px -right-px size-[7px] rounded-full"
                              style={{
                                boxShadow: "0 0 0 2px var(--surface)",
                                opacity: open ? 0 : 1,
                                transition: transition("opacity 200ms ease"),
                              }}
                            />
                          ) : null}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "flex-1 pl-1.5 text-[15px] whitespace-nowrap",
                          active && "font-semibold",
                        )}
                        style={fade}
                      >
                        {row.label}
                      </span>
                      {row.badge ? (
                        <span
                          data-decor
                          aria-hidden="true"
                          className={cn(
                            "bg-hi text-on-hi rounded-full px-2 py-px text-[12px] font-semibold whitespace-nowrap",
                            row.expandable ? "mr-10" : "mr-2.5",
                          )}
                          style={fade}
                        >
                          {row.badge}
                        </span>
                      ) : null}
                    </Link>
                    {row.expandable ? (
                      <button
                        type="button"
                        onClick={() => setProjectsOpen((value) => !value)}
                        onMouseEnter={() => setHoverId(row.id)}
                        aria-expanded={projectsOpen}
                        aria-label={projectsOpen ? "Esconder projetos" : "Mostrar projetos"}
                        tabIndex={open ? 0 : -1}
                        className="text-ink absolute right-1.5 flex size-8 items-center justify-center rounded-full bg-transparent before:absolute before:-inset-1.5 before:content-['']"
                        style={{ ...fade, pointerEvents: open ? "auto" : "none" }}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          aria-hidden="true"
                          style={{
                            transform: `rotate(${projectsOpen ? 180 : 0}deg)`,
                            transition: transition(`transform 360ms ${EASE}`),
                          }}
                        >
                          <path d="M6 9l6 6 6-6" />
                        </svg>
                      </button>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        {/* Usuário */}
        <div
          aria-hidden="true"
          className="mx-3 mt-1 h-px shrink-0"
          style={{ background: "var(--glass-rule)" }}
        />
        <div className="mx-[5px] mt-1 flex h-11 shrink-0 items-center">
          <span className="flex w-11 shrink-0 justify-center">
            <span
              className="bg-surface text-ink relative flex size-[34px] items-center justify-center rounded-full text-[12px] font-semibold"
              style={{ boxShadow: "0 2px 8px rgba(0,0,0,.08)" }}
            >
              <span aria-hidden="true">GL</span>
              <span
                aria-hidden="true"
                className="bg-accent absolute -right-px -bottom-px size-2.5 rounded-full"
                style={{ boxShadow: "0 0 0 2px var(--surface)" }}
              />
              <span className="visually-hidden">Gleydson. Em foco até 11h30.</span>
            </span>
          </span>
          <span
            className="min-w-0 overflow-hidden pl-1.5 leading-tight whitespace-nowrap"
            style={fade}
            aria-hidden="true"
          >
            <span className="block text-[14px] font-semibold">Gleydson</span>
            <span className="text-ink-2 block text-[12px]">Em foco até 11h30</span>
          </span>
        </div>
      </div>

      {/* Botão da seta: fixa o menu aberto (ou solta). O botão visível tem 28px;
          a área de toque invisível ao redor completa 44px
          (9px para cada lado, contados a partir de dentro da borda de 1px). */}
      <button
        type="button"
        onClick={togglePinned}
        aria-pressed={pinned}
        aria-label={pinned ? "Soltar o menu e recolher" : "Manter o menu aberto"}
        className="text-ink absolute top-[13px] flex size-7 items-center justify-center rounded-full before:absolute before:-inset-[9px] before:content-['']"
        style={{
          right: open ? 9 : -12,
          border: "1px solid var(--glass-border-strong)",
          background: "var(--glass-tip)",
          backdropFilter: "blur(12px)",
          boxShadow: "0 3px 10px rgba(0,0,0,0.14)",
          transition: transition(`right 360ms ${EASE}`),
        }}
      >
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          style={{
            transform: `rotate(${pinned ? 180 : 0}deg)`,
            transition: transition(`transform 360ms ${EASE}`),
          }}
        >
          <path d="M9 6l6 6-6 6" />
        </svg>
      </button>
    </div>
  );
}

import { PAGE_HEIGHT } from "./types";

export const TEXT_TOP_MARGIN = 64;
export const TEXT_BOTTOM_MARGIN = 56;
export const TEXT_LINE_HEIGHT = 1.35;

export type TextPageSlice = {
  start: number;
  end: number;
  text: string;
};

type WrapOptions = {
  width: number;
  fontSize: number;
  fontFamily: string;
  bold: boolean;
  italic: boolean;
};

let measureCtx: CanvasRenderingContext2D | null = null;

function getMeasureContext(opts: WrapOptions): CanvasRenderingContext2D | null {
  if (typeof document === "undefined") {
    return null;
  }
  if (!measureCtx) {
    const canvas = document.createElement("canvas");
    measureCtx = canvas.getContext("2d");
  }
  if (measureCtx) {
    const style = opts.italic ? "italic " : "";
    const weight = opts.bold ? "700 " : "400 ";
    measureCtx.font = `${style}${weight}${opts.fontSize}px ${opts.fontFamily}`;
  }
  return measureCtx;
}

function measureWidth(
  value: string,
  ctx: CanvasRenderingContext2D | null,
  fontSize: number,
): number {
  if (ctx) {
    return ctx.measureText(value).width;
  }
  return value.length * fontSize * 0.56;
}

export function getLinesPerPage(fontSize: number): number {
  const usable = PAGE_HEIGHT - TEXT_TOP_MARGIN - TEXT_BOTTOM_MARGIN;
  return Math.max(1, Math.floor(usable / (fontSize * TEXT_LINE_HEIGHT)));
}

export function getPageTextHeight(fontSize: number): number {
  return getLinesPerPage(fontSize) * fontSize * TEXT_LINE_HEIGHT;
}

/**
 * Splits note text into exact character-range slices that fit inside each fixed page,
 * preserving every space and newline so concatenating all slices reproduces `text` verbatim.
 */
export function paginateText(text: string, opts: WrapOptions): TextPageSlice[] {
  if (!text) {
    return [{ start: 0, end: 0, text: "" }];
  }

  const maxWidth = Math.max(40, opts.width - 4);
  const ctx = getMeasureContext(opts);
  const linesPerPage = getLinesPerPage(opts.fontSize);

  const lines: Array<{ start: number; end: number }> = [];
  let cursor = 0;

  while (cursor <= text.length) {
    const nlIndex = text.indexOf("\n", cursor);
    const paraEnd = nlIndex === -1 ? text.length : nlIndex;
    const hasNewline = nlIndex !== -1;

    if (paraEnd === cursor) {
      lines.push({ start: cursor, end: hasNewline ? paraEnd + 1 : paraEnd });
      if (!hasNewline) {
        break;
      }
      cursor = paraEnd + 1;
      continue;
    }

    let lineStart = cursor;
    while (lineStart < paraEnd) {
      const fullRest = text.slice(lineStart, paraEnd);
      if (measureWidth(fullRest, ctx, opts.fontSize) <= maxWidth) {
        lines.push({
          start: lineStart,
          end: hasNewline ? paraEnd + 1 : paraEnd,
        });
        lineStart = paraEnd;
        break;
      }

      // Find the longest substring that fits maxWidth
      let low = 1;
      let high = fullRest.length;
      let best = 1;
      while (low <= high) {
        const mid = (low + high) >> 1;
        const candidate = fullRest.slice(0, mid);
        if (measureWidth(candidate, ctx, opts.fontSize) <= maxWidth) {
          best = mid;
          low = mid + 1;
        } else {
          high = mid - 1;
        }
      }

      // Prefer breaking cleanly after the last whitespace inside the fit range
      const lastSpace = fullRest.slice(0, best).lastIndexOf(" ");
      const breakOffset = lastSpace > 0 ? lastSpace + 1 : best;
      const lineEnd = Math.min(paraEnd, lineStart + Math.max(1, breakOffset));

      lines.push({
        start: lineStart,
        end: lineEnd === paraEnd && hasNewline ? paraEnd + 1 : lineEnd,
      });
      lineStart = lineEnd;
    }

    if (!hasNewline) {
      break;
    }
    cursor = paraEnd + 1;
  }

  const slices: TextPageSlice[] = [];
  for (let i = 0; i < lines.length; i += linesPerPage) {
    const firstLine = lines[i];
    const lastLine = lines[Math.min(lines.length - 1, i + linesPerPage - 1)];
    if (!firstLine || !lastLine) {
      continue;
    }
    const start = firstLine.start;
    const end = lastLine.end;
    slices.push({ start, end, text: text.slice(start, end) });
  }

  return slices.length > 0 ? slices : [{ start: 0, end: text.length, text }];
}

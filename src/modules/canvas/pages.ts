import { createElementId } from "./freehand";
import {
  type CanvasElement,
  type CanvasPage,
  createDefaultPage,
  type TextElement,
} from "./types";

export function getDocumentTextFromPages(
  pages: CanvasPage[],
): TextElement | null {
  const allTexts: TextElement[] = [];
  for (const page of pages) {
    for (const el of page.elements) {
      if (el.type === "text") {
        allTexts.push(el);
      }
    }
  }
  const primary = allTexts[0];
  if (!primary) {
    return null;
  }
  return {
    ...primary,
    text: allTexts.map((t) => t.text).join("\n\n"),
  };
}

function anchorDocumentTextOnFirstPage(
  pages: CanvasPage[],
  preservedTexts: TextElement[] = [],
): CanvasPage[] {
  if (pages.length === 0) {
    return pages;
  }
  const collectedTexts: TextElement[] = [...preservedTexts];
  const stripped = pages.map((page) => {
    const remaining: CanvasElement[] = [];
    for (const el of page.elements) {
      if (el.type === "text") {
        collectedTexts.push(el);
      } else {
        remaining.push(el);
      }
    }
    return { ...page, elements: remaining };
  });

  if (collectedTexts.length === 0) {
    return stripped;
  }

  const first = stripped[0];
  if (!first) {
    return stripped;
  }

  stripped[0] = {
    ...first,
    elements: [...first.elements, ...collectedTexts],
  };
  return stripped;
}

function cloneCanvasElement(el: CanvasElement): CanvasElement {
  const newId = createElementId(el.type === "freehand" ? el.tool : el.type);
  switch (el.type) {
    case "freehand":
      return {
        ...el,
        id: newId,
        points: el.points.map(([px, py, pr]) => [px, py, pr]),
      };
    case "eraser_area":
      return {
        ...el,
        id: newId,
        points: el.points.map(([px, py, pr]) => [px, py, pr]),
      };
    case "line":
    case "arrow":
      return {
        ...el,
        id: newId,
        points: [...el.points],
      };
    case "rect":
    case "ellipse":
    case "triangle":
    case "diamond":
    case "pentagon":
    case "hexagon":
    case "star":
    case "text":
      return {
        ...el,
        id: newId,
      };
    default: {
      const _exhaustive: never = el;
      return _exhaustive;
    }
  }
}

export function insertPageAt(
  pages: CanvasPage[],
  insertIndex: number,
): CanvasPage[] {
  const clamped = Math.max(0, Math.min(pages.length, insertIndex));
  const nextPage = createDefaultPage(createElementId("page"));
  const next = [...pages];
  next.splice(clamped, 0, nextPage);
  if (clamped === 0) {
    return anchorDocumentTextOnFirstPage(next);
  }
  return next;
}

export function duplicatePageAt(
  pages: CanvasPage[],
  index: number,
): CanvasPage[] {
  const source = pages[index];
  if (!source) {
    return pages;
  }
  const clonedElements = source.elements
    .filter((el) => el.type !== "text")
    .map((el) => cloneCanvasElement(el));
  const duplicatedPage: CanvasPage = {
    id: createElementId("page"),
    elements: clonedElements,
  };
  const next = [...pages];
  next.splice(index + 1, 0, duplicatedPage);
  return next;
}

export function deletePageAt(pages: CanvasPage[], index: number): CanvasPage[] {
  const target = pages[index];
  if (pages.length <= 1 || !target) {
    return pages;
  }
  const removedTexts = target.elements.filter(
    (el): el is TextElement => el.type === "text",
  );
  const remaining = pages.filter((_, i) => i !== index);
  return anchorDocumentTextOnFirstPage(remaining, removedTexts);
}

export function movePage(
  pages: CanvasPage[],
  fromIndex: number,
  toIndex: number,
): CanvasPage[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    fromIndex >= pages.length ||
    toIndex < 0 ||
    toIndex >= pages.length
  ) {
    return pages;
  }
  const next = [...pages];
  const [moved] = next.splice(fromIndex, 1);
  if (!moved) {
    return pages;
  }
  next.splice(toIndex, 0, moved);
  return anchorDocumentTextOnFirstPage(next);
}

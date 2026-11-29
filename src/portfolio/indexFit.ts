/**
 * Estimated heights of Classic and Editorial index entries (ADR-051). Pagination must give the same pages in every
 * browser, so heights come from the printed strings and the measured page geometry, never from the DOM.
 * The geometry and glyph widths are measured on the A4 landscape page; `node tools/portfolio-index-check.mjs`
 * checks the result against real rendering (nothing past the bottom band, no estimate below the real height).
 */
import type { Language } from "../shared/format";
import { safeYouTubeUrl } from "../shared/youtube";
import type { LocalizedText } from "../types/career";
import type { PortfolioProject } from "../types/portfolio";

export type FittedIndexLayout = "index.classic" | "index.editorial";

const localized = (value: LocalizedText | undefined, language: Language): string => value?.[language] || value?.en || "";

/** The list meta line, as printed: location · role. */
export const indexMetaLine = (project: PortfolioProject, language: Language): string =>
  [localized(project.location, language), localized(project.role, language)].filter(Boolean).join(" · ");

const PT_TO_MM = 25.4 / 72;

/** Advance widths in em: the widest glyph of each group in Be Vietnam Pro, so estimates err on the long side. */
const glyphWidth = (glyph: string): number => {
  if (glyph === " ") return 0.23;
  if (/[fijlrtI1]/.test(glyph)) return 0.44;
  if (/[.,:;'|!()\-·]/.test(glyph)) return 0.4;
  if (/[mw]/.test(glyph)) return 0.9;
  if (/[MWOQ]/.test(glyph)) return 1.06;
  if (/[A-Z]/.test(glyph)) return 0.79;
  if (/[0-9]/.test(glyph)) return 0.72;
  if (/[a-z]/.test(glyph)) return 0.67;
  return 1;
};

// Vietnamese marks do not widen a letter; đ / Đ do not decompose.
const plain = (text: string): string => text.normalize("NFD").replace(/\p{Mn}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D");

const textWidth = (text: string, sizeMm: number): number => [...text].reduce((width, glyph) => width + glyphWidth(glyph) * sizeMm, 0);

/** Lines a string takes in a column, wrapping after spaces and hyphens the way the browser does. Empty text takes none. */
export const estimateLines = (text: string, columnMm: number, sizePt: number): number => {
  const words = plain(text).trim().split(/(?<=[\s-])/).filter(Boolean);
  if (!words.length) return 0;
  const size = sizePt * PT_TO_MM;
  let lines = 1;
  let used = 0;
  for (const word of words) {
    const visible = textWidth(word.trimEnd(), size);
    if (used > 0 && used + visible > columnMm) {
      lines += 1;
      used = 0;
    }
    // A single word wider than the column breaks inside it.
    const extra = Math.max(0, Math.ceil(visible / columnMm) - 1);
    lines += extra;
    used = extra ? visible - extra * columnMm : used + textWidth(word, size);
  }
  return lines;
};

interface IndexGeometry {
  columns: number;
  /** Text column width, without and with the video link. */
  textMm: number;
  textWithVideoMm: number;
  /** Space below the list start, down to the bottom band, less a small reserve. */
  availableMm: number;
  /** Space between two rows (the grid gap). */
  gapMm: number;
  /** Padding and rule of one entry; `firstTrimMm` is taken off the first row. */
  chromeMm: number;
  firstTrimMm: number;
  /** The running number's own height: an entry is never lower. */
  numberMm: number;
}

export const INDEX_GEOMETRY: Record<FittedIndexLayout, IndexGeometry> = {
  // Two columns of 131 mm (13 mm number + 4 mm gap); list from 55.2 mm to the 198 mm band.
  "index.classic": { columns: 2, textMm: 113, textWithVideoMm: 93.5, availableMm: 141, gapMm: 4, chromeMm: 3.3, firstTrimMm: 0, numberMm: 5.7 },
  // One column right of the rail (14 mm number); list from 23 mm to 192 mm.
  "index.editorial": { columns: 1, textMm: 168, textWithVideoMm: 152.5, availableMm: 167.5, gapMm: 0, chromeMm: 6.7, firstTrimMm: 3.2, numberMm: 8.2 },
};

const NAME_PT = 9;
const META_PT = 7;
const NAME_LINE_MM = 4.6;
const META_LINE_MM = 3.6;
const NAME_META_GAP_MM = 1;

export const estimateIndexEntryHeight = (project: PortfolioProject, language: Language, layout: FittedIndexLayout): number => {
  const geometry = INDEX_GEOMETRY[layout];
  const width = safeYouTubeUrl(project.youtubeUrl) ? geometry.textWithVideoMm : geometry.textMm;
  const name = estimateLines(localized(project.name, language), width, NAME_PT);
  const meta = estimateLines(indexMetaLine(project, language), width, META_PT);
  const text = name * NAME_LINE_MM + NAME_META_GAP_MM + meta * META_LINE_MM;
  return Math.max(geometry.numberMm, text) + geometry.chromeMm;
};

/** Height of a page's list: row by row (left to right), each row as tall as its tallest entry. */
export const estimateIndexListHeight = (heights: readonly number[], layout: FittedIndexLayout): number => {
  const { columns, gapMm, firstTrimMm } = INDEX_GEOMETRY[layout];
  let total = 0;
  for (let first = 0; first < heights.length; first += columns) {
    total += Math.max(...heights.slice(first, first + columns)) + (first ? gapMm : -firstTrimMm);
  }
  return total;
};

/**
 * Splits entries into pages, in order. A page always takes `minimum` entries (that many fit even at their tallest,
 * ADR-043), then more while the estimated list still fits, up to `maximum`.
 */
export const splitIndexByHeight = <T>(
  items: readonly T[],
  heightOf: (item: T) => number,
  layout: FittedIndexLayout,
  minimum: number,
  maximum: number,
): T[][] => {
  const pages: T[][] = [];
  let start = 0;
  do {
    let count = Math.min(minimum, items.length - start);
    const heights = items.slice(start, start + count).map(heightOf);
    while (count < maximum && start + count < items.length) {
      heights.push(heightOf(items[start + count]));
      if (estimateIndexListHeight(heights, layout) > INDEX_GEOMETRY[layout].availableMm) break;
      count += 1;
    }
    pages.push(items.slice(start, start + count));
    start += count;
  } while (start < items.length);
  return pages;
};

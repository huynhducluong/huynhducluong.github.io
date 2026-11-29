/**
 * Public CV and Portfolio on screens narrower than the paper (ADR-055): the whole document is scaled down to the
 * screen width, the layout inside it unchanged. Screen only; the CSS lives in document-print-preview.css.
 */

/** Side gutter of the normal layout (2rem) and of the fitted one (0.5rem), in px. */
const NORMAL_GUTTER = 32;
const FITTED_GUTTER = 8;

/** The scale to apply, or null when the screen shows the paper with its normal gutters. */
export const documentFitScale = (viewportWidth: number, pageWidth: number): number | null => {
  if (viewportWidth <= 0 || pageWidth <= 0 || viewportWidth >= pageWidth + NORMAL_GUTTER * 2) return null;
  return Math.min(1, (viewportWidth - FITTED_GUTTER * 2) / pageWidth);
};

/** Fits the document and keeps it fitted when the screen rotates or resizes. Call again after a re-render. */
export const createDocumentFit = (container: HTMLElement, selector: string): (() => void) => {
  const root = document.documentElement;
  const apply = (): void => {
    const target = container.querySelector<HTMLElement>(selector);
    if (!target) return;
    // offsetWidth / offsetHeight are layout sizes, so an earlier transform never feeds back into them.
    const width = target.offsetWidth;
    const height = target.offsetHeight;
    const scale = documentFitScale(root.clientWidth, width);
    target.setAttribute("data-document-fit-target", "");
    target.parentElement?.setAttribute("data-document-fit-shell", "");
    root.classList.toggle("document-fit", scale !== null);
    if (scale === null) return;
    root.style.setProperty("--document-fit-scale", String(scale));
    // A transform keeps the unscaled layout box; negative margins give the unused width and height back.
    root.style.setProperty("--document-fit-trim-x", `${width * (scale - 1)}px`);
    root.style.setProperty("--document-fit-trim-y", `${height * (scale - 1)}px`);
  };
  window.addEventListener("resize", apply);
  return apply;
};

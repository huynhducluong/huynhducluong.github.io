import type { ProjectLayout } from "../types/portfolio";
import { PORTFOLIO_PAGE_MM } from "./safeArea";

export type PortfolioTextKind = "summary" | "story";
export type FittedProjectLayout = "project.technical" | "project.editorial";

/** Conservative character guidance from portfolio-text-fit-check --section=capacity (GD3-44 review). */
export const PORTFOLIO_PROJECT_TEXT_CAPACITY: Record<FittedProjectLayout, Record<PortfolioTextKind, number>> = {
  "project.technical": { summary: 350, story: 150 },
  "project.editorial": { summary: 600, story: 600 },
};

/** Character guidance for each narrative column below the Input → Geometry media Flow. */
export const PORTFOLIO_AUTOMATION_FLOW_TEXT_CAPACITY = 240;
export const PORTFOLIO_AUTOMATION_FLOW_MEDIA_WIDTHS = [120, 108, 96, 84] as const;

export const nextPortfolioAutomationFlowMediaWidth = (currentWidth: number, fits: boolean): number => {
  if (fits) return currentWidth;
  return PORTFOLIO_AUTOMATION_FLOW_MEDIA_WIDTHS.find((width) => width < currentWidth) ?? currentWidth;
};

export const selectPortfolioAutomationFlowMediaWidth = (currentWidth: number, overflowMm: number): number => {
  let width = currentWidth;
  let remainingOverflow = Math.max(0, overflowMm);
  while (remainingOverflow > 0) {
    const nextWidth = nextPortfolioAutomationFlowMediaWidth(width, false);
    if (nextWidth === width) break;
    remainingOverflow -= (width - nextWidth) * 3 / 4;
    width = nextWidth;
  }
  return width;
};

export const portfolioTextCapacity = (layout: ProjectLayout, kind: PortfolioTextKind): number | null =>
  layout in PORTFOLIO_PROJECT_TEXT_CAPACITY
    ? PORTFOLIO_PROJECT_TEXT_CAPACITY[layout as FittedProjectLayout][kind]
    : null;

const completeSentences = (text: string): string[] =>
  text.match(/[^.!?…]+[.!?…]+(?:["')\]]+)?(?=\s|$)/g)?.map((sentence) => sentence.trim()) ?? [];

const sentenceSegmenter = new Intl.Segmenter(["en", "vi"], { granularity: "sentence" });

/** Strict fit for a workflow card: retain a prefix of whole sentences, or omit text that cannot fit. */
export const nextWorkflowStepText = (value: string): string => {
  const text = value.trim();
  const endings = [...sentenceSegmenter.segment(text)]
    .filter(({ segment }) => /[.!?]["')\]]*$/.test(segment.trim()) && !segment.trim().endsWith("..."))
    .map(({ index, segment }) => index + segment.trimEnd().length);
  const end = endings.findLast((offset) => offset < text.length);
  return end === undefined ? "" : text.slice(0, end);
};

export const nextShorterPortfolioText = (value: string): string => {
  const text = value.trim();
  if (!text) return "";
  const sentences = completeSentences(text);
  if (sentences.length > 1) return sentences.slice(0, -1).join(" ");
  if (sentences.length === 1 && sentences[0] !== text) return sentences[0];
  const withoutEllipsis = text.endsWith("…") ? text.slice(0, -1).trimEnd() : text;
  const words = withoutEllipsis.split(/\s+/).filter(Boolean);
  if (words.length <= 1) return withoutEllipsis.length > 2 ? `${withoutEllipsis.slice(0, -1)}…` : "";
  return `${words.slice(0, -1).join(" ")}…`;
};

export const truncatePortfolioText = (value: string, capacity: number): string => {
  let result = value.trim();
  while (result.length > capacity) {
    const next = nextShorterPortfolioText(result);
    if (!next || next === result) return result.slice(0, Math.max(1, capacity - 1)).trimEnd() + "…";
    result = next;
  }
  return result;
};

export const truncatePortfolioAutomationFlowText = (value: string): string =>
  truncatePortfolioText(value, PORTFOLIO_AUTOMATION_FLOW_TEXT_CAPACITY);

const sourceText = new WeakMap<HTMLElement, string>();

const fitPortfolioAutomationFlowMedia = (root: ParentNode): void => {
  root.querySelectorAll<HTMLElement>(".portfolio-automation--geometry").forEach((geometry) => {
    const mediaFlow = geometry.querySelector<HTMLElement>(".portfolio-automation__media-flow");
    const details = geometry.querySelector<HTMLElement>(".portfolio-automation__flow-details");
    const footer = geometry.closest<HTMLElement>(".portfolio-page")?.querySelector<HTMLElement>(".portfolio-page-footer");
    if (!mediaFlow || !details || !footer) return;

    mediaFlow.style.removeProperty("--pf-automation-flow-media-width");
    const width = parseFloat(getComputedStyle(mediaFlow).getPropertyValue("--pf-automation-flow-media-width"));
    if (!Number.isFinite(width)) return;

    const page = geometry.closest<HTMLElement>(".portfolio-page");
    if (!page) return;
    const pageBox = page.getBoundingClientRect();
    const overflowMm = (details.getBoundingClientRect().bottom - footer.getBoundingClientRect().top)
      / (pageBox.height / PORTFOLIO_PAGE_MM.height);
    const fittedWidth = selectPortfolioAutomationFlowMediaWidth(width, overflowMm);
    if (fittedWidth !== width) {
      mediaFlow.style.setProperty("--pf-automation-flow-media-width", `${fittedWidth}mm`);
    }
  });
};

/** Uses the final browser layout after fonts/images settle; source nodes are recreated on every language render. */
export const fitPortfolioText = (root: ParentNode): void => {
  fitPortfolioAutomationFlowMedia(root);
  root.querySelectorAll<HTMLElement>("[data-portfolio-fit-container]").forEach((container) => {
    const page = container.closest<HTMLElement>(".portfolio-page");
    if (!page?.offsetHeight) return;
    const targets = [...container.querySelectorAll<HTMLElement>("[data-portfolio-fit-text]")];
    if (!targets.length) return;
    const lineLimit = Number(container.dataset.portfolioFitLines);
    const shorten = lineLimit ? nextWorkflowStepText : nextShorterPortfolioText;

    // The Technical grid track can grow with its contents. Measure against the fixed A4 page,
    // using the rail's bottom padding (which reserves the footer and its gutter).
    const pageBox = page.getBoundingClientRect();
    const scale = pageBox.height / page.offsetHeight;
    const bottom = pageBox.bottom - parseFloat(getComputedStyle(container).paddingBottom) * scale;
    const children = [...container.children];
    // Editorial figures may shrink while their contents still overflow the fixed rail.
    const fits = (): boolean => container.scrollHeight <= container.clientHeight + 1
      && children.every((child) => child.getBoundingClientRect().bottom <= bottom + scale);

    let guard = targets.length;
    targets.forEach((target) => {
      const current = target.textContent?.trim() ?? "";
      const source = target.dataset.portfolioFitShortened ? sourceText.get(target) ?? current : current;
      sourceText.set(target, source);
      if (source !== current) target.textContent = source;
      guard += source.split(/\s+/).length;
      delete target.dataset.portfolioFitShortened;
      if (lineLimit) {
        const maxHeight = parseFloat(getComputedStyle(target).lineHeight) * lineLimit;
        while (target.offsetHeight > maxHeight + 1 && target.textContent) {
          target.textContent = shorten(target.textContent);
          target.dataset.portfolioFitShortened = "true";
        }
      }
    });
    while (!fits() && guard-- > 0) {
      const candidates = targets
        .map((target) => ({ target, text: target.textContent?.trim() ?? "" }))
        .filter(({ text }) => text)
        .sort((a, b) => b.text.length - a.text.length);
      const candidate = candidates.find(({ text }) => shorten(text) !== text);
      if (!candidate) break;
      const next = shorten(candidate.text);
      candidate.target.textContent = next;
      candidate.target.dataset.portfolioFitShortened = "true";
    }
  });
};

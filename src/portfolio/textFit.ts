import type { ProjectLayout } from "../types/portfolio";

export type PortfolioTextKind = "summary" | "story";
export type FittedProjectLayout = "project.technical" | "project.editorial";

/** Character guidance measured against the two fixed text rails; runtime fitting still uses the real rendered box. */
export const PORTFOLIO_PROJECT_TEXT_CAPACITY: Record<FittedProjectLayout, Record<PortfolioTextKind, number>> = {
  "project.technical": { summary: 520, story: 210 },
  "project.editorial": { summary: 440, story: 160 },
};

export const portfolioTextCapacity = (layout: ProjectLayout, kind: PortfolioTextKind): number | null =>
  layout in PORTFOLIO_PROJECT_TEXT_CAPACITY
    ? PORTFOLIO_PROJECT_TEXT_CAPACITY[layout as FittedProjectLayout][kind]
    : null;

const completeSentences = (text: string): string[] =>
  text.match(/[^.!?…]+[.!?…]+(?:["')\]]+)?(?=\s|$)/g)?.map((sentence) => sentence.trim()) ?? [];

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

const containerFits = (container: HTMLElement): boolean => container.scrollHeight <= container.clientHeight + 1;

/** Uses the final browser layout after fonts/images settle; source nodes are recreated on every language render. */
export const fitPortfolioText = (root: ParentNode): void => {
  root.querySelectorAll<HTMLElement>("[data-portfolio-fit-container]").forEach((container) => {
    const targets = [...container.querySelectorAll<HTMLElement>("[data-portfolio-fit-text]")];
    const source = new Map(targets.map((target) => [target, target.textContent?.trim() ?? ""]));
    targets.forEach((target) => {
      target.textContent = source.get(target) ?? "";
      delete target.dataset.portfolioFitShortened;
    });
    let guard = targets.reduce((total, target) => total + (source.get(target)?.split(/\s+/).length ?? 0), 0) + targets.length;
    while (!containerFits(container) && guard-- > 0) {
      const candidates = targets
        .map((target) => ({ target, text: target.textContent?.trim() ?? "" }))
        .filter(({ text }) => text)
        .sort((a, b) => b.text.length - a.text.length);
      const candidate = candidates.find(({ text }) => nextShorterPortfolioText(text) !== text);
      if (!candidate) break;
      const next = nextShorterPortfolioText(candidate.text);
      candidate.target.textContent = next;
      candidate.target.dataset.portfolioFitShortened = "true";
    }
  });
};

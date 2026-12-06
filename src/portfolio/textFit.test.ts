import { describe, expect, it } from "vitest";
import { nextShorterPortfolioText, portfolioTextCapacity, PORTFOLIO_PROJECT_TEXT_CAPACITY, truncatePortfolioText } from "./textFit";

describe("Portfolio sentence-aware text fitting", () => {
  it("drops complete trailing sentences before touching the first", () => {
    expect(nextShorterPortfolioText("First sentence. Second sentence! Third sentence?")).toBe("First sentence. Second sentence!");
    expect(truncatePortfolioText("First sentence. Second sentence! Third sentence?", 35)).toBe("First sentence. Second sentence!");
  });

  it("uses a word ellipsis only when the first sentence itself is too long", () => {
    expect(nextShorterPortfolioText("One very long first sentence without punctuation")).toBe("One very long first sentence without…");
    expect(truncatePortfolioText("One very long first sentence without punctuation", 22)).toMatch(/…$/);
  });

  it("keeps measured capacities in one table for the fitted layouts", () => {
    expect(PORTFOLIO_PROJECT_TEXT_CAPACITY["project.technical"].summary).toBeGreaterThan(PORTFOLIO_PROJECT_TEXT_CAPACITY["project.editorial"].summary);
    expect(portfolioTextCapacity("project.technical", "story")).toBe(210);
    expect(portfolioTextCapacity("project.balanced", "summary")).toBeNull();
  });
});

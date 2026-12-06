import { describe, expect, it } from "vitest";
import { nextShorterPortfolioText, portfolioTextCapacity, truncatePortfolioText } from "./textFit";

describe("Portfolio sentence-aware text fitting", () => {
  it("drops complete trailing sentences before touching the first", () => {
    expect(nextShorterPortfolioText("First sentence. Second sentence! Third sentence?")).toBe("First sentence. Second sentence!");
    expect(truncatePortfolioText("First sentence. Second sentence! Third sentence?", 35)).toBe("First sentence. Second sentence!");
  });

  it("uses a word ellipsis only when the first sentence itself is too long", () => {
    expect(nextShorterPortfolioText("One very long first sentence without punctuation")).toBe("One very long first sentence without…");
    expect(truncatePortfolioText("One very long first sentence without punctuation", 22)).toMatch(/…$/);
  });

  it("uses the safe lengths measured in Chromium for each layout and text kind", () => {
    expect(portfolioTextCapacity("project.technical", "summary")).toBe(350);
    expect(portfolioTextCapacity("project.technical", "story")).toBe(150);
    expect(portfolioTextCapacity("project.editorial", "summary")).toBe(600);
    expect(portfolioTextCapacity("project.editorial", "story")).toBe(600);
    expect(portfolioTextCapacity("project.balanced", "summary")).toBeNull();
  });
});

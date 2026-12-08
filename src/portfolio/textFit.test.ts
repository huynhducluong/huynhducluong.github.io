import { describe, expect, it } from "vitest";
import { nextPortfolioAutomationFlowMediaWidth, nextShorterPortfolioText, nextWorkflowStepText, PORTFOLIO_AUTOMATION_FLOW_MEDIA_WIDTHS, PORTFOLIO_AUTOMATION_FLOW_TEXT_CAPACITY, portfolioTextCapacity, selectPortfolioAutomationFlowMediaWidth, truncatePortfolioAutomationFlowText, truncatePortfolioText } from "./textFit";

describe("Portfolio sentence-aware text fitting", () => {
  it("fits workflow text with whole sentences and no mid-sentence fallback", () => {
    expect(nextWorkflowStepText("Use a width of 1.5 m. Check the surface. Export the model.")).toBe("Use a width of 1.5 m. Check the surface.");
    expect(nextWorkflowStepText("Kiểm tra tim tuyến. Xuất mô hình")).toBe("Kiểm tra tim tuyến.");
    expect(nextWorkflowStepText("One sentence too long to fit.")).toBe("");
  });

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

  it("keeps the Input to Geometry guidance in one constant and drops complete trailing sentences", () => {
    const first = "The first complete sentence explains the core automation challenge clearly.";
    const second = "The second complete sentence adds implementation context for the reviewer.";
    const third = "The third complete sentence is deliberately repeated with enough detail to exceed the available Flow column capacity.";
    const source = `${first} ${second} ${third} ${third}`;
    const result = truncatePortfolioAutomationFlowText(source);

    expect(PORTFOLIO_AUTOMATION_FLOW_TEXT_CAPACITY).toBe(240);
    expect(result.length).toBeLessThanOrEqual(PORTFOLIO_AUTOMATION_FLOW_TEXT_CAPACITY);
    expect(result).toMatch(/[.!?]$/);
    expect(result).not.toContain("…");
    expect(source.startsWith(result)).toBe(true);
  });

  it("selects the next smaller Input to Geometry media width only when the page does not fit", () => {
    expect(PORTFOLIO_AUTOMATION_FLOW_MEDIA_WIDTHS).toEqual([120, 108, 96, 84]);
    expect(nextPortfolioAutomationFlowMediaWidth(120, true)).toBe(120);
    expect(nextPortfolioAutomationFlowMediaWidth(108, true)).toBe(108);
    expect(nextPortfolioAutomationFlowMediaWidth(120, false)).toBe(108);
    expect(nextPortfolioAutomationFlowMediaWidth(108, false)).toBe(96);
    expect(nextPortfolioAutomationFlowMediaWidth(96, false)).toBe(84);
    expect(nextPortfolioAutomationFlowMediaWidth(84, false)).toBe(84);
    expect(selectPortfolioAutomationFlowMediaWidth(120, 0)).toBe(120);
    expect(selectPortfolioAutomationFlowMediaWidth(120, 5.5)).toBe(108);
    expect(selectPortfolioAutomationFlowMediaWidth(108, 7.7)).toBe(96);
    expect(selectPortfolioAutomationFlowMediaWidth(120, 20)).toBe(84);
  });
});

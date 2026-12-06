import { describe, expect, it } from "vitest";
import { isPortfolioPlaceholderText, isPublishableWorkflowStep } from "./textContent";

describe("Portfolio placeholder text", () => {
  it.each(["", "  ", "Step 1", "step 2", "STEP 3", "None"])("recognizes %j", (value) => {
    expect(isPortfolioPlaceholderText(value)).toBe(true);
  });

  it.each(["Input", "Model generation", "Step 4", "Không có"])("keeps real content %j", (value) => {
    expect(isPortfolioPlaceholderText(value)).toBe(false);
  });

  it("publishes a workflow row only when both fields are real content", () => {
    expect(isPublishableWorkflowStep("Input", "Alignment from Civil 3D")).toBe(true);
    expect(isPublishableWorkflowStep("Step 1", "Alignment from Civil 3D")).toBe(false);
    expect(isPublishableWorkflowStep("Input", "")).toBe(false);
  });
});

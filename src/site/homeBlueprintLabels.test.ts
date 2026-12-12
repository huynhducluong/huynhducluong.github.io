import { describe, expect, it } from "vitest";
import { homeBlueprintLabels } from "./homeBlueprintLabels";

describe("Homepage Blueprint labels", () => {
  it.each([
    ["en", "ITEM", "TOOL", "CONTACT"],
    ["vi", "MỤC", "CÔNG CỤ", "LIÊN HỆ"],
  ] as const)("formats the labels in %s using the visible item order", (language, item, tool, contact) => {
    const labels = homeBlueprintLabels(language);

    expect(labels.expertiseItem(0)).toBe(`${item} 01`);
    expect(labels.expertiseItem(8)).toBe(`${item} 09`);
    expect(labels.expertiseItem(9)).toBe(`${item} 10`);
    expect(labels.projectSheet(0)).toBe("SHEET 01");
    expect(labels.projectSheet(9)).toBe("SHEET 10");
    expect(labels.automationTool(0)).toBe(`${tool} 01`);
    expect(labels.automationTool(1)).toBe(`${tool} 02`);
    expect(labels.contactFrame).toBe(contact);
  });
});

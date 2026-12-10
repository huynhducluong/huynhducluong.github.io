import { describe, expect, it } from "vitest";
import { coverLetterCardSubtitle } from "./coverLetterCardSubtitle";

describe("Cover Letter card subtitle", () => {
  it.each([
    [" Jane Doe ", "2026-09-29", "Jane Doe · 29 Sept 2026"],
    [" ", "2026-09-29", "29 Sept 2026"],
    ["Jane Doe", "", "Jane Doe"],
    ["", "", ""],
    ["Jane Doe", "invalid", "Jane Doe"],
  ])("formats recipient %j and application date %j", (recipientName, applicationDate, expected) => {
    expect(coverLetterCardSubtitle({ recipientName, applicationDate })).toBe(expected);
  });

  it("keeps the full long name for the tooltip", () => {
    const recipientName = "Example Recipient ".repeat(8).trim();
    expect(coverLetterCardSubtitle({ recipientName, applicationDate: "2026-09-29" }))
      .toBe(`${recipientName} · 29 Sept 2026`);
  });
});

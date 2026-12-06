import { describe, expect, it } from "vitest";
import { createCoverLetterDraft } from "./defaults";
import { COVER_LETTER_BODY_CAPACITY, estimateCoverLetterWordsLeft, validateCoverLetter } from "./validation";

describe("Cover Letter body length", () => {
  const warningsAt = (wordCount: number): string[] => validateCoverLetter({
    ...createCoverLetterDraft(),
    openingParagraph: "example ".repeat(wordCount),
  }).warnings;

  it("warns about concise bodies below 200 words", () => {
    expect(warningsAt(199)).toContain("The body is concise.");
    expect(warningsAt(200)).not.toContain("The body is concise.");
  });

  it("warns from 90 percent of the measured capacity", () => {
    expect(COVER_LETTER_BODY_CAPACITY).toBe(280);
    expect(warningsAt(251)).not.toContain("The body is close to the page limit.");
    expect(warningsAt(252)).toContain("The body is close to the page limit.");
    expect(warningsAt(280)).toContain("The body is close to the page limit.");
  });

  it("counts only complete remaining lines and uses the rendered word density", () => {
    expect(estimateCoverLetterWordsLeft(65, 20, 110, 10)).toBe(33);
    expect(estimateCoverLetterWordsLeft(65, 20, 105, 10)).toBe(31);
    expect(estimateCoverLetterWordsLeft(19, 20, 110, 10)).toBe(0);
    expect(estimateCoverLetterWordsLeft(-20, 20, 110, 10)).toBe(0);
    expect(estimateCoverLetterWordsLeft(65, 20, 0, 0)).toBe(36);
    expect(estimateCoverLetterWordsLeft(65, 0, 110, 10)).toBe(0);
  });
});

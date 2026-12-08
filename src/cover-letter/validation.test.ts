import { describe, expect, it } from "vitest";
import { createCoverLetterDraft } from "./defaults";
import {
  COVER_LETTER_BODY_CAPACITY,
  COVER_LETTER_PAGE_LIMIT_WARNING_WORDS_LEFT,
  coverLetterPageFitWarnings,
  estimateCoverLetterWordsLeft,
  validateCoverLetter,
} from "./validation";

describe("Cover Letter body length", () => {
  const warningsAt = (wordCount: number): string[] => validateCoverLetter({
    ...createCoverLetterDraft(),
    openingParagraph: "example ".repeat(wordCount),
  }).warnings;

  it("warns about concise bodies below 200 words", () => {
    expect(warningsAt(199)).toContain("The body is concise.");
    expect(warningsAt(200)).not.toContain("The body is concise.");
  });

  it("warns only from the measured words left, at ten percent of capacity", () => {
    expect(COVER_LETTER_BODY_CAPACITY).toBe(280);
    expect(COVER_LETTER_PAGE_LIMIT_WARNING_WORDS_LEFT).toBe(28);
    expect(warningsAt(280)).not.toContain("The body is close to the page limit.");
    expect(coverLetterPageFitWarnings(29)).toEqual([]);
    expect(coverLetterPageFitWarnings(28)).toEqual(["The body is close to the page limit."]);
    expect(coverLetterPageFitWarnings(0)).toEqual(["The body is close to the page limit."]);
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

describe("Cover Letter company warnings", () => {
  const application = {
    ...createCoverLetterDraft(),
    companyName: "Example Infrastructure Ltd.",
    recipientName: "Jane Doe",
    positionTitle: "Example Engineer",
    salutation: "Dear Jane Doe,",
    openingParagraph: "I am applying to Example Infrastructure.",
    fitParagraph: "I use Autodesk, Revit and Navisworks in my work.",
    companyParagraph: "I value the technical work.",
    closingParagraph: "Thank you for your time.",
    projectIds: ["example-project"],
  };
  const missing = "The company name is not mentioned in the letter.";
  const unrelated = (name: string): string => `The letter mentions "${name}", which is not the company in this letter's Company field.`;
  const companyWarnings = (letter: typeof application): string[] => validateCoverLetter(letter).warnings
    .filter((warning) => warning.startsWith("The letter mentions") || warning === missing);

  it.each(["Ltd", "Ltd.", "Co.", "Co., Ltd", "JSC", "Inc", "LLC", "Corporation", "Limited", "Joint Stock Company"])
    ("warns without blocking finalization when the body mentions another company ending in %s", (suffix) => {
      const name = `Sample Company ${suffix}`;
      const letter = { ...application, companyParagraph: `I admire the projects at ${name} and the team.` };
      expect(companyWarnings(letter)).toEqual([unrelated(name)]);
      expect(validateCoverLetter(letter).errors).toEqual([]);
    });

  it("finds a foreign company in the greeting and in lowercase body text, without repeating the warning", () => {
    const letter = {
      ...application,
      salutation: "Dear Sample Company Co., Ltd hiring team,",
      companyParagraph: "I previously worked for sample company co., ltd.",
    };
    expect(companyWarnings(letter)).toEqual([unrelated("Sample Company Co., Ltd")]);
  });

  it("matches the same company regardless of casing, punctuation or suffix, and ignores software names", () => {
    expect(companyWarnings({
      ...application,
      openingParagraph: "I am applying to example-infrastructure corporation.",
      companyParagraph: "I admire Example Infrastructure Group JSC.",
    })).toEqual([]);
  });

  it("accepts one significant company word as a shorthand", () => {
    expect(companyWarnings({
      ...application,
      openingParagraph: "I am applying to Example.",
      companyParagraph: "I value the technical work.",
    })).toEqual([]);
  });

  it("warns only when every significant company word is absent from the body", () => {
    const letter = {
      ...application,
      salutation: "Dear Example Infrastructure Ltd.,",
      openingParagraph: "I am applying to the transport team.",
      companyParagraph: "I value the technical work.",
    };
    expect(companyWarnings(letter)).toEqual([missing]);
    expect(validateCoverLetter(letter).errors).toEqual([]);
    expect(companyWarnings({ ...letter, companyName: "ABC LLC", salutation: "Dear ABC LLC," })).toEqual([]);
  });
});

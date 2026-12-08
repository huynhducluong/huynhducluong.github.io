import type { CoverLetterInput } from "../types/coverLetter";

export interface CoverLetterValidation {
  errors: string[];
  warnings: string[];
  wordCount: number;
}

// ADR-063: the reviewed A4 page fit 278 body words with a typical recipient block; adding 40 overflowed it.
export const COVER_LETTER_BODY_CAPACITY = 280;
const CONCISE_WORD_COUNT = 200;
export const COVER_LETTER_PAGE_LIMIT_WARNING_WORDS_LEFT = Math.ceil(COVER_LETTER_BODY_CAPACITY * 0.1);
const CLOSE_TO_PAGE_LIMIT_WARNING = "The body is close to the page limit.";

const words = (value: string): number => value.trim() ? value.trim().split(/\s+/).length : 0;
const hasPlaceholder = (value: string): boolean => /\[[^\]]+\]|\{\{[^}]+\}\}|\b(?:TODO|TBC|PLACEHOLDER)\b/i.test(value);

const COMPANY_SUFFIX = String.raw`(?:joint\s+stock\s+company|co\.?\s*,?\s*ltd\.?|corporation|limited|ltd\.?|jsc|inc\.?|llc|co\.)`;
const companySuffixes = new RegExp(String.raw`(?<![\p{L}\p{N}])${COMPANY_SUFFIX}(?![\p{L}\p{N}])`, "giu");
const trailingCompanySuffix = new RegExp(String.raw`(?:^|[\s,]+)(?:${COMPANY_SUFFIX}[\s,.]*)+$`, "iu");
const companyWords = (value: string): string[] => value.normalize("NFC").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const companyBase = (value: string): string => companyWords(value.trim().replace(trailingCompanySuffix, "")).join(" ");

const nameWord = String.raw`[\p{Lu}\p{Lt}\p{N}][\p{L}\p{M}\p{N}'’&-]*`;
const titleCaseTail = new RegExp(String.raw`(?:^|\s)(${nameWord}(?:\s+(?:${nameWord}|&|and|of|the))*)$`, "u");

const mentionedCompanies = (text: string): string[] => {
  const names: string[] = [];
  let previousEnd = 0;
  for (const suffix of text.matchAll(companySuffixes)) {
    const prefix = text.slice(previousEnd, suffix.index);
    previousEnd = suffix.index + suffix[0].length;
    // A legal suffix is the anchor. Trim prose before the name, including a greeting or a lowercase introduction.
    const clause = prefix.replace(/[\s,]+$/, "").split(/[.!?;:,()\n]/).at(-1)?.trim() ?? "";
    const phrase = clause.split(/\b(?:dear|hello|hi|at|for|with|from|by|to|about|join|joining)\s+/i).at(-1)
      ?.replace(/^(?:(?:and|the|a|an)\s+)+/i, "") ?? "";
    const name = titleCaseTail.exec(phrase)?.[1] ?? phrase;
    if (name) names.push(`${name}${prefix.match(/[\s,]+$/)?.[0] || " "}${suffix[0]}`);
  }
  return names;
};

const companyWarnings = (companyName: string, salutation: string, body: string): string[] => {
  const company = companyBase(companyName);
  if (!company) return [];
  const warnings: string[] = [];
  const seen = new Set<string>();
  for (const name of mentionedCompanies(`${salutation}\n${body}`)) {
    const candidate = companyBase(name);
    if (!candidate || seen.has(candidate)) continue;
    seen.add(candidate);
    if (` ${candidate} `.includes(` ${company} `) || ` ${company} `.includes(` ${candidate} `)) continue;
    warnings.push(`The letter mentions "${name}", which is not the company in this letter's Company field.`);
  }
  const significantWords = company.split(" ").filter((word) => word.length >= 4);
  const bodyWords = new Set(companyWords(body));
  if (significantWords.length && significantWords.every((word) => !bodyWords.has(word))) warnings.push("The company name is not mentioned in the letter.");
  return warnings;
};

export const validateCoverLetter = (letter: CoverLetterInput): CoverLetterValidation => {
  const errors: string[] = [];
  const warnings: string[] = [];
  const required: Array<[string, string]> = [
    ["Cover Letter name", letter.internalTitle], ["Company name", letter.companyName],
    ["Position title", letter.positionTitle], ["Application date", letter.applicationDate],
    ["Salutation", letter.salutation], ["Opening paragraph", letter.openingParagraph],
    ["Experience and fit paragraph", letter.fitParagraph], ["Company-specific paragraph", letter.companyParagraph],
    ["Closing paragraph", letter.closingParagraph], ["Sign-off", letter.signOff],
  ];
  required.forEach(([label, value]) => {
    if (!value.trim()) errors.push(label + " is required.");
  });

  const printableText = [letter.companyName, letter.positionTitle, letter.recipientName, letter.recipientTitle, letter.companyAddress, letter.salutation, letter.openingParagraph, letter.fitParagraph, letter.companyParagraph, letter.closingParagraph, letter.signOff].join(" ");
  if (hasPlaceholder(printableText)) errors.push("Replace all placeholder markers before finalizing.");

  const body = [letter.openingParagraph, letter.fitParagraph, letter.companyParagraph, letter.closingParagraph].join("\n");
  const wordCount = words(body);
  if (wordCount < CONCISE_WORD_COUNT) warnings.push("The body is concise.");
  if (!letter.recipientName.trim()) warnings.push("Recipient name is blank; the generic salutation will be used.");
  if (!letter.projectIds.length && !letter.toolIds.length) warnings.push("No project or automation-tool evidence is linked to this draft.");
  warnings.push(...companyWarnings(letter.companyName, letter.salutation, body));
  return { errors, warnings, wordCount };
};

export const coverLetterOverflows = (page: HTMLElement): boolean =>
  page.scrollHeight > page.clientHeight + 2 || page.scrollWidth > page.clientWidth + 2;

export const coverLetterPageFitWarnings = (wordsLeft: number): string[] =>
  wordsLeft <= COVER_LETTER_PAGE_LIMIT_WARNING_WORDS_LEFT ? [CLOSE_TO_PAGE_LIMIT_WARNING] : [];

/** Estimate with the rendered body density, or a typical line of text before the body has any words. */
export const estimateCoverLetterWordsLeft = (remainingHeight: number, lineHeight: number, wordCount: number, bodyLines: number): number => {
  if (lineHeight <= 0) return 0;
  const wordsPerLine = bodyLines > 0 && wordCount > 0 ? wordCount / bodyLines : 12;
  return Math.max(0, Math.floor(Math.floor(remainingHeight / lineHeight) * wordsPerLine));
};

export const measureCoverLetterWordsLeft = (page: HTMLElement, wordCount: number): number => {
  const body = page.querySelector<HTMLElement>(".cover-letter-page__body");
  const signOff = page.querySelector<HTMLElement>(".cover-letter-page__signoff");
  if (!body || !signOff) return 0;
  // offset metrics are in layout pixels, independent of the Admin preview zoom transform.
  const lineHeight = parseFloat(getComputedStyle(body).lineHeight);
  if (!Number.isFinite(lineHeight) || lineHeight <= 0) return 0;
  const bodyLines = [...body.querySelectorAll<HTMLElement>("p:not(.cover-letter-page__salutation)")]
    .reduce((total, paragraph) => total + Math.round(paragraph.offsetHeight / lineHeight), 0);
  const bottomPadding = parseFloat(getComputedStyle(page).paddingBottom);
  const remainingHeight = page.clientHeight - bottomPadding - signOff.offsetTop - signOff.offsetHeight;
  return estimateCoverLetterWordsLeft(remainingHeight, lineHeight, wordCount, bodyLines);
};

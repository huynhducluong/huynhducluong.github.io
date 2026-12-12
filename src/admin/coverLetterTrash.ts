import type { CoverLetterRecord, CoverLetterStatus } from "../types/coverLetter";
import { coverLetterCardSubtitle } from "./coverLetterCardSubtitle";

export const coverLetterTrashListItem = (letter: CoverLetterRecord) => ({
  id: letter.id,
  type: "cover_letter" as const,
  name: letter.internalTitle || "Untitled cover letter",
  slug: coverLetterCardSubtitle(letter),
  status: letter.status,
  deletedAt: letter.deletedAt,
  purgeAfter: letter.purgeAfter,
  displayOrder: 0,
});

export const activeCoverLetterRecords = (records: readonly CoverLetterRecord[]): CoverLetterRecord[] =>
  records.filter((record) => !record.deletedAt);

export const trashedCoverLetterRecords = (records: readonly CoverLetterRecord[]): CoverLetterRecord[] =>
  records.filter((record) => Boolean(record.deletedAt));

export const coverLetterTrashCount = (records: readonly CoverLetterRecord[]): number =>
  trashedCoverLetterRecords(records).length;

export const coverLetterStatusLabel = (status: CoverLetterStatus): string =>
  status === "draft" ? "Draft" : status === "final" ? "Final" : "Archived";

export const coverLetterRestoreLabel = (status: CoverLetterStatus): string =>
  `Restore as ${coverLetterStatusLabel(status)}`;

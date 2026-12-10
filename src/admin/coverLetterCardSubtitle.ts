import type { CoverLetterInput } from "../types/coverLetter";
import { formatAdminDate } from "./ui";

export const coverLetterCardSubtitle = ({ recipientName, applicationDate }: Pick<
  CoverLetterInput, "recipientName" | "applicationDate"
>): string => {
  // Supabase stores a calendar date. Parse it in local time for the Admin formatter.
  const date = new Date(`${applicationDate.trim()}T00:00:00`);
  return [recipientName.trim(), Number.isNaN(date.getTime()) ? "" : formatAdminDate(date)]
    .filter(Boolean)
    .join(" · ");
};

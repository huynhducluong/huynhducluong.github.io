/**
 * The years a project spans, read from its dates (ADR-060): one year when it starts and ends in the same year,
 * "2022 – 2025" otherwise, "2026 – Present" while it runs. The hand-typed Year only stands in for a project
 * that has no dates. The CV's Selected Projects and the Portfolio's Year fact print the same text.
 */
export interface ProjectDates {
  startDate?: string | null;
  /** `null` means the project is still running. */
  endDate?: string | null;
  isCurrent?: boolean;
  /** Hand-typed fallback for a project without dates. */
  year?: number | null;
}

const yearOf = (date: string | null | undefined): string => /^\d{4}/.exec(date ?? "")?.[0] ?? "";

/** `present` is the language's word for "still running", taken from the document's own `copy`. */
export const projectYears = (project: ProjectDates, present: string): string => {
  const start = yearOf(project.startDate);
  const end = yearOf(project.endDate);
  const running = project.endDate === null || project.isCurrent === true;
  if (start) {
    if (running) return `${start} – ${present}`;
    // A missing end date reads as a single year rather than a guess.
    return !end || end === start ? start : `${start} – ${end}`;
  }
  if (project.year) return String(project.year);
  return end;
};

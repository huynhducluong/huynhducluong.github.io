import type { Experience } from "../types/career";

type ExperienceStart = Pick<Experience, "startDate">;

const dateParts = (value: string): [number, number, number] | null => {
  const match = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2] ?? "01");
  const day = Number(match[3] ?? "01");
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
    ? [year, month, day]
    : null;
};

const referenceParts = (value: string | Date): [number, number, number] | null => {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? null
      : [value.getFullYear(), value.getMonth() + 1, value.getDate()];
  }
  const year = /^(\d{4})$/.exec(value.trim());
  return year ? [Number(year[1]), 12, 31] : dateParts(value);
};

/** Full years from the earliest valid Experience start to a document year or build date. */
export const fullYearsOfExperience = (
  experiences: readonly ExperienceStart[],
  reference: string | Date,
): number | undefined => {
  const end = referenceParts(reference);
  if (!end) return undefined;
  const starts = experiences.map((item) => dateParts(item.startDate)).filter((item): item is [number, number, number] => Boolean(item));
  if (!starts.length) return undefined;
  const start = starts.reduce((earliest, item) => {
    const earliestValue = earliest[0] * 10_000 + earliest[1] * 100 + earliest[2];
    const itemValue = item[0] * 10_000 + item[1] * 100 + item[2];
    return itemValue < earliestValue ? item : earliest;
  });
  const startValue = start[0] * 10_000 + start[1] * 100 + start[2];
  const endValue = end[0] * 10_000 + end[1] * 100 + end[2];
  if (startValue > endValue) return undefined;
  const anniversaryPassed = end[1] > start[1] || (end[1] === start[1] && end[2] >= start[2]);
  return end[0] - start[0] - (anniversaryPassed ? 0 : 1);
};

import { describe, expect, it } from "vitest";
import { fullYearsOfExperience } from "./experienceYears";

describe("fullYearsOfExperience", () => {
  it("uses the earliest valid start across completed and current entries", () => {
    expect(fullYearsOfExperience([
      { startDate: "2025-09" },
      { startDate: "2026-02" },
      { startDate: "2021-08" },
    ], "2026")).toBe(5);
  });

  it("ignores entries without a valid start and returns no value when none remain", () => {
    expect(fullYearsOfExperience([{ startDate: "" }, { startDate: "not-a-date" }, { startDate: "2025-13" }], "2026")).toBeUndefined();
  });

  it("returns zero for valid experience shorter than one full year", () => {
    expect(fullYearsOfExperience([{ startDate: "2026-05-20" }], new Date(2026, 11, 10))).toBe(0);
  });

  it("uses the exact build date when no document year is supplied", () => {
    expect(fullYearsOfExperience([{ startDate: "2021-12-11" }], new Date(2026, 11, 10))).toBe(4);
    expect(fullYearsOfExperience([{ startDate: "2021-12-10" }], new Date(2026, 11, 10))).toBe(5);
  });
});

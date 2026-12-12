import { describe, expect, it } from "vitest";
import type { CoverLetterRecord, CoverLetterStatus } from "../types/coverLetter";
import workspaceSource from "./coverLetterWorkspace.ts?raw";
import adminSource from "./main.ts?raw";
import {
  activeCoverLetterRecords,
  coverLetterRestoreLabel,
  coverLetterStatusLabel,
  coverLetterTrashCount,
  coverLetterTrashListItem,
  trashedCoverLetterRecords,
} from "./coverLetterTrash";

const letter = (id: string, status: CoverLetterStatus, deletedAt: string | null): CoverLetterRecord => ({
  id,
  internalTitle: `${id} application`,
  companyName: "Example Company",
  positionTitle: "Example Role",
  recipientName: "Example Recipient",
  recipientTitle: "Hiring Manager",
  companyAddress: "Example Address",
  applicationDate: "2026-12-10",
  salutation: "Dear Hiring Manager,",
  openingParagraph: "Opening",
  fitParagraph: "Fit",
  companyParagraph: "Company",
  closingParagraph: "Closing",
  signOff: "Sincerely,",
  privateNotes: "",
  theme: { presetId: "personal-blue", primary: "#087fb6", accent: "#14a8d6" },
  projectIds: [],
  toolIds: [],
  status,
  senderSnapshot: null,
  templateVersion: "cover-letter-v1",
  finalizedAt: status === "draft" ? null : "2026-12-01T00:00:00.000Z",
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-10T00:00:00.000Z",
  deletedAt,
  deletedBy: deletedAt ? "00000000-0000-0000-0000-000000000001" : null,
  purgeAfter: deletedAt ? "2027-01-09T00:00:00.000Z" : null,
});

describe("Cover Letter Trash helpers", () => {
  const records = [
    letter("draft", "draft", null),
    letter("final", "final", "2026-12-10T00:00:00.000Z"),
    letter("archived", "archived", "2026-12-10T00:00:00.000Z"),
  ];

  it("separates active and trashed letters and counts only Trash", () => {
    expect(activeCoverLetterRecords(records).map((item) => item.id)).toEqual(["draft"]);
    expect(trashedCoverLetterRecords(records).map((item) => item.id)).toEqual(["final", "archived"]);
    expect(coverLetterTrashCount(records)).toBe(2);
  });

  it.each([
    ["draft", "Draft", "Restore as Draft"],
    ["final", "Final", "Restore as Final"],
    ["archived", "Archived", "Restore as Archived"],
  ] as const)("labels %s without changing its status", (status, label, restoreLabel) => {
    expect(coverLetterStatusLabel(status)).toBe(label);
    expect(coverLetterRestoreLabel(status)).toBe(restoreLabel);
  });

  it.each([
    ["Example Recipient", "2026-12-10", "Example Recipient · 10 Dec 2026"],
    ["", "2026-12-10", "10 Dec 2026"],
    ["Example Recipient", "", "Example Recipient"],
    ["", "", ""],
  ])("maps recipient %j and application date %j to the shared Trash subtitle", (recipientName, applicationDate, expected) => {
    expect(coverLetterTrashListItem({
      ...letter("mapped", "draft", "2026-12-10T00:00:00.000Z"),
      recipientName,
      applicationDate,
    })).toMatchObject({
      type: "cover_letter",
      name: "mapped application",
      slug: expected,
    });
  });
});

describe("Cover Letter Trash Admin contract", () => {
  it("offers Move to Trash for every saved status and removes permanent Draft deletion", () => {
    expect(workspaceSource).toContain("data-cl-trash");
    expect(workspaceSource).toContain('confirmLabel: "Move to Trash", tone: "danger"');
    expect(workspaceSource).not.toContain("data-cl-delete");
    expect(workspaceSource).not.toContain("Delete draft");
  });

  it("includes Cover Letters in the shared Trash filter and count", () => {
    expect(adminSource).toContain('["all", "project", "tool", "cover_letter"]');
    expect(adminSource).toContain("data-content-filter-select");
    expect(adminSource).toContain("renderAdminSelectControl");
    expect(adminSource).toContain("letters.trash");
    expect(adminSource).toContain("coverLetterTrashRecords()");
  });

  it("uses the shared Cover Letter Trash mapping and hides an empty subtitle", () => {
    expect(adminSource).toContain(".map(coverLetterTrashListItem)");
    expect(adminSource).toContain('item.slug ? `<small title="${escapeHtml(item.slug)}">');
    expect(adminSource).toContain('item.type === "cover_letter" && item.slug');
    expect(adminSource).toContain('slug: project.slug || "No slug"');
    expect(adminSource).toContain('slug: tool.slug || "No slug"');
  });
});

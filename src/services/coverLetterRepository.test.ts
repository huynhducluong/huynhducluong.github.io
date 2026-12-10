import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  rpc: vi.fn(),
}));

vi.mock("./supabaseClient", () => ({
  supabase: { from: mocks.from, rpc: mocks.rpc },
}));

import {
  getCoverLetter,
  listCoverLetters,
  listTrashedCoverLetters,
  moveCoverLetterToTrash,
  purgeCoverLetter,
  restoreCoverLetterFromTrash,
} from "./coverLetterRepository";

const row = {
  id: "00000000-0000-0000-0000-000000000057",
  internal_title: "Example application",
  company_name: "Example Company",
  position_title: "Example Role",
  recipient_name: "Example Recipient",
  recipient_title: "Hiring Manager",
  company_address: "Example Address",
  application_date: "2026-12-10",
  salutation: "Dear Hiring Manager,",
  opening_paragraph: "Opening",
  fit_paragraph: "Fit",
  company_paragraph: "Company",
  closing_paragraph: "Closing",
  sign_off: "Sincerely,",
  private_notes: "",
  status: "final",
  theme_id: "personal-blue",
  theme_primary: "#087fb6",
  theme_accent: "#14a8d6",
  sender_snapshot: null,
  template_version: "cover-letter-v1",
  finalized_at: "2026-12-01T00:00:00.000Z",
  created_at: "2026-12-01T00:00:00.000Z",
  updated_at: "2026-12-10T00:00:00.000Z",
  deleted_at: "2026-12-10T00:00:00.000Z",
  deleted_by: "00000000-0000-0000-0000-000000000001",
  purge_after: "2027-01-09T00:00:00.000Z",
  cover_letter_projects: [],
  cover_letter_tools: [],
};

const query = () => {
  const chain = {
    select: vi.fn(),
    is: vi.fn(),
    not: vi.fn(),
    eq: vi.fn(),
    order: vi.fn(),
    maybeSingle: vi.fn(),
  };
  chain.select.mockReturnValue(chain);
  chain.is.mockReturnValue(chain);
  chain.not.mockReturnValue(chain);
  chain.eq.mockReturnValue(chain);
  chain.order.mockResolvedValue({ data: [row], error: null });
  chain.maybeSingle.mockResolvedValue({ data: row, error: null });
  return chain;
};

describe("Cover Letter repository Trash contract", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.rpc.mockResolvedValue({ error: null });
  });

  it("loads the active library with an explicit deleted_at filter", async () => {
    const chain = query();
    mocks.from.mockReturnValue(chain);
    const records = await listCoverLetters();
    expect(chain.is).toHaveBeenCalledWith("deleted_at", null);
    expect(records[0]).toMatchObject({ id: row.id, deletedAt: row.deleted_at, purgeAfter: row.purge_after });
  });

  it("loads Trash separately and maps the retained status", async () => {
    const chain = query();
    mocks.from.mockReturnValue(chain);
    const records = await listTrashedCoverLetters();
    expect(chain.not).toHaveBeenCalledWith("deleted_at", "is", null);
    expect(records[0].status).toBe("final");
  });

  it("does not return a trashed letter to the private print route", async () => {
    const chain = query();
    mocks.from.mockReturnValue(chain);
    await getCoverLetter(row.id);
    expect(chain.eq).toHaveBeenCalledWith("id", row.id);
    expect(chain.is).toHaveBeenCalledWith("deleted_at", null);
  });

  it.each([
    [moveCoverLetterToTrash, "move_admin_item_to_trash"],
    [restoreCoverLetterFromTrash, "restore_admin_item_from_trash"],
    [purgeCoverLetter, "purge_admin_item"],
  ] as const)("calls %s with the shared cover_letter target", async (operation, rpc) => {
    await operation(row.id);
    expect(mocks.rpc).toHaveBeenCalledWith(rpc, { target_type: "cover_letter", target_id: row.id });
  });
});

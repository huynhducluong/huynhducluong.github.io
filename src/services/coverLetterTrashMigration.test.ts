import { describe, expect, it } from "vitest";
import migrationSource from "../../supabase/migrations/202612090001_cover_letter_trash.sql?raw";
import purgeFunctionSource from "../../supabase/functions/purge-admin-trash/index.ts?raw";

const protectionTrigger = migrationSource
  .split("create or replace function public.protect_final_cover_letter()")[1]
  ?.split("$$;")[0] ?? "";

describe("202612090001 Cover Letter Trash migration", () => {
  it("adds an idempotent 30-day Trash state and removes direct Draft deletion", () => {
    expect(migrationSource).toContain("add column if not exists deleted_at timestamptz");
    expect(migrationSource).toContain("add column if not exists deleted_by uuid");
    expect(migrationSource).toContain("add column if not exists purge_after timestamptz");
    expect(migrationSource).toContain("now() + interval '30 days'");
    expect(migrationSource).toContain('drop policy if exists "admins delete draft cover letters"');
  });

  it("extends all three admin RPCs while preserving the Cover Letter status on restore", () => {
    expect(migrationSource.match(/elsif target_type = 'cover_letter'/g)).toHaveLength(3);
    const restoreFunction = migrationSource
      .split("create or replace function public.restore_admin_item_from_trash")[1]
      .split("create or replace function public.purge_admin_item")[0];
    const restoreBranch = restoreFunction.match(/elsif target_type = 'cover_letter' then\s+update public\.cover_letters([\s\S]*?)\s+else\s+raise exception 'Unsupported admin item type/);
    expect(restoreBranch?.[1]).toContain("deleted_at = null");
    expect(restoreBranch?.[1]).not.toContain("status =");
  });

  it.each([
    ["archived", "Archived cover letters are immutable"],
    ["final", "Final cover letter content is immutable"],
  ])("allows renaming %s letters while rejecting content changes", (status, rejection) => {
    const branch = protectionTrigger.split(`if old.status = '${status}' then`)[1]
      ?.split("if old.status =")[0] ?? "";
    const comparison = branch.match(/if \(to_jsonb\(new\) - array\[([^\]]+)\]\) is distinct from\s*\(to_jsonb\(old\) - array\[([^\]]+)\]\) then\s*raise exception '([^']+)'/);
    expect(comparison?.[3]).toBe(rejection);
    const allowed = ["internal_title", "updated_at", "deleted_at", "deleted_by", "purge_after"];
    if (status === "final") allowed.unshift("status");
    for (const columns of comparison!.slice(1, 3)) {
      const excluded = [...columns.matchAll(/'([^']+)'/g)].map((match) => match[1]);
      expect(excluded).toEqual(allowed);
    }
  });

  it("blocks edits and finalization through save_cover_letter_draft for trashed Drafts", () => {
    expect(migrationSource).toContain("status = 'draft' and deleted_at is null");
  });

  it("revokes anonymous RPC access and grants the scheduled service role", () => {
    expect(migrationSource).toContain("revoke all on function public.move_admin_item_to_trash(text, text) from public, anon");
    expect(migrationSource).toContain("revoke all on function public.restore_admin_item_from_trash(text, text) from public, anon");
    expect(migrationSource).toContain("revoke all on function public.purge_admin_item(text, text) from public, anon");
    expect(migrationSource).toContain("grant select, delete on table public.cover_letters to service_role");
  });
});

describe("purge-admin-trash Cover Letter contract", () => {
  it("checks and purges expired Cover Letters without a Storage relation", () => {
    expect(purgeFunctionSource).toContain('admin.from("cover_letters")');
    expect(purgeFunctionSource).toContain('purgeRows("cover_letters")');
    expect(purgeFunctionSource).toContain("coverLetters: coverLetters.deleted");
  });
});

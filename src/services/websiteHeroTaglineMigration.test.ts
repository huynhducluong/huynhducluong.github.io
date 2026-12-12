import { describe, expect, it } from "vitest";
import existing from "../../supabase/migrations/202610050003_admin_consistency_phase_1_2.sql?raw";
import migration from "../../supabase/migrations/202612130001_website_hero_tagline.sql?raw";

const publishFunction = (source: string): string =>
  source.replace(/\r\n/g, "\n").match(/create or replace function public\.publish_website\([\s\S]*?\$\$;/)?.[0] ?? "";

describe("Website Hero tagline migration", () => {
  it("adds an optional JSON column without backfilling drafts or releases", () => {
    expect(migration).toContain("alter table public.website_content add column if not exists hero_tagline jsonb;");
    expect(migration).not.toMatch(/update public\.(website_content|website_releases)\b/);
  });

  it("preserves the latest publish function except for writing Hero tagline", () => {
    const source = publishFunction(migration);
    expect(source).toContain("if not public.is_portfolio_admin()");
    expect(source).toContain("security definer\nset search_path = ''");
    expect(source).toContain("hero_eyebrow, hero_tagline, focus");
    expect(source).toContain("content->'heroEyebrow', content->'heroTagline', content->'focus'");
    expect(source).toContain("hero_tagline = excluded.hero_tagline");
    expect(source
      .replace(", hero_tagline", "")
      .replace(", content->'heroTagline'", "")
      .replace("    hero_tagline = excluded.hero_tagline,\n", ""))
      .toBe(publishFunction(existing));
    expect(migration).toContain("revoke execute on function public.publish_website(text, jsonb) from anon;");
    expect(migration).not.toMatch(/\bgrant\s+execute\b/i);
  });
});

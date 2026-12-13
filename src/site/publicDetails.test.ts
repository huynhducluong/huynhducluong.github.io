import { describe, expect, it, vi } from "vitest";
import { detailPath, legacyDetailRedirect, normalizeDetailSlug, planPublicDetails, requestedDetailSlug } from "./publicDetails";

const publicItem = { slug: " First-Item_1 ", status: "published" };
const hiddenItem = { slug: "hidden", status: "published", websiteVisible: false };
const draftItem = { slug: "draft", status: "draft" };
const items = [publicItem, hiddenItem, draftItem];
const site = (path: string) => ({ currentUrl: `https://example.com/portfolio${path}`, baseUrl: "/portfolio/" });

describe("Website detail routes", () => {
  it("normalizes path-safe slugs for projects and tools", () => {
    expect(normalizeDetailSlug(publicItem.slug)).toBe("first-item_1");
    expect(detailPath("project", "first-item_1", "/portfolio/")).toBe("/portfolio/project/first-item_1/");
    expect(detailPath("tool", "first-item_1")).toBe("/tool/first-item_1/");
    for (const unsafe of ["", "..", "../file", "x/y", "x\\y", "%2e%2e", "x?y", "một", "a b"]) {
      expect(normalizeDetailSlug(unsafe)).toBeNull();
    }
  });

  it.each(["project", "tool"] as const)(
    "plans only visible published %s pages and warns about missing and duplicate slugs",
    (kind) => {
      const warn = vi.fn();
      const other = { slug: "second", status: "published", websiteVisible: true };
      expect(planPublicDetails(kind, [
        ...items, { status: "published" }, { slug: "first-item_1", status: "published" }, other,
      ], warn)).toEqual([{ item: publicItem, slug: "first-item_1" }, { item: other, slug: "second" }]);
      expect(warn.mock.calls.flat()).toEqual([
        `Skipping published ${kind} with no slug.`,
        `Skipping duplicate ${kind} slug: first-item_1`,
      ]);
      expect(() => planPublicDetails(kind, [{ status: "published", slug: "../unsafe" }], warn)).toThrow(`Unsafe ${kind} slug`);
    },
  );

  it("prefers the path to a query, reads legacy preview slugs, and rejects unsafe paths", () => {
    expect(requestedDetailSlug(site("/project/first-item_1/?id=draft"), "project", items)).toBe(publicItem.slug);
    expect(requestedDetailSlug(site("/tool/?id=draft&preview=1&embedded=1"), "tool", items)).toBe("draft");
    expect(requestedDetailSlug(site("/project/%2fhidden/?id=draft"), "project", items)).toBe("");
    expect(requestedDetailSlug(site("/project/hidden/"), "project", items)).toBe("");
  });

  it.each(["project", "tool"] as const)(
    "redirects old %s URLs only for eligible snapshot entries and preserves language and anchor",
    (kind) => {
      const target = (path: string) => legacyDetailRedirect(site(`/${kind}${path}`), kind, items);
      expect(target("/?id=First-Item_1&lang=vi#main-content")).toBe(`/portfolio/${kind}/first-item_1/?lang=vi#main-content`);
      expect(target("/?id=first-item_1&lang=en")).toBe(`/portfolio/${kind}/first-item_1/?lang=en`);
      for (const path of [
        "/?id=first-item_1&preview=1", "/?id=first-item_1&embedded=1",
        "/?id=hidden", "/?id=draft", "/?id=absent", "/?id=..%2Funsafe",
        "/first-item_1/?id=first-item_1",
      ]) expect(target(path)).toBeNull();
    },
  );
});

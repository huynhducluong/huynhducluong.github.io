import { describe, expect, it } from "vitest";
import {
  OVERVIEW_IMAGE_ATTENTION_TTL_MS,
  readStoredOverviewImageAttention,
  renderOverviewAttention,
  storeOverviewImageAttention,
  type OverviewAttentionItem,
} from "./overviewAttention";

const memoryStorage = () => {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
    removeItem: (key: string) => { values.delete(key); },
  };
};

const draft: OverviewAttentionItem = {
  id: "project-1",
  type: "project",
  name: "Example Project",
  slug: "example-project",
  status: "draft",
};

describe("Overview attention list", () => {
  it("counts an unchecked image scan as one attention item", () => {
    const result = renderOverviewAttention([draft], { kind: "unchecked" });

    expect(result.count).toBe(2);
    expect(result.empty).toBe(false);
    expect(result.listMarkup).toContain("Images not checked");
    expect(result.listMarkup).toContain("data-images-check");
    expect(result.listMarkup).toContain("Check images");
    expect(result.listMarkup).toContain('title="Large images slow the website and use Supabase bandwidth."');
  });

  it("renders heavy images as one action regardless of the image count", () => {
    const result = renderOverviewAttention([], { kind: "heavy", count: 3 });

    expect(result.count).toBe(1);
    expect(result.listMarkup).toContain('title="3 heavy images need optimizing"');
    expect(result.listMarkup).toContain(">3 heavy images</strong>");
    expect(result.listMarkup).toContain("data-images-optimize");
    expect(result.listMarkup).toContain("Optimize images");
  });

  it("omits the image row and keeps a small healthy status when images are optimized", () => {
    const result = renderOverviewAttention([], { kind: "healthy" });

    expect(result.count).toBe(0);
    expect(result.empty).toBe(true);
    expect(result.listMarkup).not.toContain("data-image-optimization");
    expect(result.listMarkup).toContain("Everything is ready");
    expect(result.footerMarkup).toContain("Images are optimized.");
  });
});

describe("Overview image check session", () => {
  const checkedAt = 1_000_000;

  it("restores a healthy check within thirty minutes", () => {
    const storage = memoryStorage();
    storeOverviewImageAttention({ kind: "healthy" }, storage, checkedAt);

    expect(readStoredOverviewImageAttention(storage, checkedAt + OVERVIEW_IMAGE_ATTENTION_TTL_MS - 1)).toEqual({ kind: "healthy" });
  });

  it("restores the heavy image count within thirty minutes", () => {
    const storage = memoryStorage();
    storeOverviewImageAttention({ kind: "heavy", count: 3 }, storage, checkedAt);

    expect(readStoredOverviewImageAttention(storage, checkedAt + 60_000)).toEqual({ kind: "heavy", count: 3 });
  });

  it("returns to unchecked when the result expires", () => {
    const storage = memoryStorage();
    storeOverviewImageAttention({ kind: "healthy" }, storage, checkedAt);

    expect(readStoredOverviewImageAttention(storage, checkedAt + OVERVIEW_IMAGE_ATTENTION_TTL_MS)).toEqual({ kind: "unchecked" });
  });
});

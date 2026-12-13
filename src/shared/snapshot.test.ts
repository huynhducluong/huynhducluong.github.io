import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  SNAPSHOT_TIMEOUT_MS,
  loadSnapshot,
  loadSnapshotManifest,
  normalizeMediaUrls,
  resetSnapshotManifestCache,
  samePublishedContent,
} from "./snapshot";

const response = (body: unknown, ok = true): Response => ({
  ok,
  json: async () => body,
}) as Response;

describe("snapshot reader", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetSnapshotManifestCache();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    resetSnapshotManifestCache();
  });

  it("loads a snapshot without the browser cache", async () => {
    const fetchMock = vi.fn().mockResolvedValue(response({ content: { version: "v1" } }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(loadSnapshot("website")).resolves.toEqual({ content: { version: "v1" } });
    expect(fetchMock).toHaveBeenCalledWith("/data/website.json", expect.objectContaining({ cache: "no-cache" }));
  });

  it.each([
    ["404", vi.fn().mockResolvedValue(response({}, false))],
    ["invalid JSON", vi.fn().mockResolvedValue({ ok: true, json: async () => { throw new Error("bad JSON"); } })],
  ])("returns null silently for %s", async (_label, fetchMock) => {
    vi.stubGlobal("fetch", fetchMock);
    await expect(loadSnapshot("cv")).resolves.toBeNull();
  });

  it("returns null after three seconds when fetch never answers", async () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>(() => undefined)));
    const pending = loadSnapshot("portfolio");
    await vi.advanceTimersByTimeAsync(SNAPSHOT_TIMEOUT_MS);
    await expect(pending).resolves.toBeNull();
  });

  it("loads the manifest only once", async () => {
    const fetchMock = vi.fn().mockResolvedValue(response({ media: {} }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(Promise.all([loadSnapshotManifest(), loadSnapshotManifest()])).resolves.toEqual([
      { media: {} },
      { media: {} },
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("snapshot content comparison", () => {
  const storageUrl = "https://project.supabase.co/storage/v1/object/public/portfolio-public/image.webp";
  const localUrl = "/assets/media/hash.webp";
  const media = { [storageUrl]: localUrl };

  it("normalizes nested media URLs without changing the source object", () => {
    const source = { image: storageUrl, nested: [{ image: storageUrl }] };
    expect(normalizeMediaUrls(source, media)).toEqual({ image: localUrl, nested: [{ image: localUrl }] });
    expect(source).toEqual({ image: storageUrl, nested: [{ image: storageUrl }] });
  });

  it("compares deeply with stable key order after media normalization", () => {
    const snapshot = { content: { title: "Same" }, media: { url: localUrl } };
    const live = { media: { url: storageUrl }, content: { title: "Same" } };
    expect(samePublishedContent(snapshot, live, media)).toBe(true);
  });

  it("treats a new image URL missing from the manifest as changed content", () => {
    const snapshot = { image: localUrl };
    const live = { image: `${storageUrl}?new=1` };
    expect(samePublishedContent(snapshot, live, media)).toBe(false);
  });
});

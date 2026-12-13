import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import cvMain from "../cv/dynamicMain.ts?raw";
import mainSource from "../main.ts?raw";
import portfolioMain from "../portfolio/main.ts?raw";
import cvRepository from "../services/cvRepository.ts?raw";
import documentRepository from "../services/documentRepository.ts?raw";
import websiteRepository from "../services/websiteRepository.ts?raw";
import { PRERENDER_LANGUAGE_CLASS, takePrerenderedPage } from "../site/prerenderedPage";

const snapshotMocks = vi.hoisted(() => ({
  loadSnapshot: vi.fn(),
  loadSnapshotManifest: vi.fn(),
}));

vi.mock("./snapshot", async (importOriginal) => ({
  ...await importOriginal<typeof import("./snapshot")>(),
  loadSnapshot: snapshotMocks.loadSnapshot,
  loadSnapshotManifest: snapshotMocks.loadSnapshotManifest,
}));

import {
  DOCUMENT_LIVE_TIMEOUT_MS,
  LOAD_TIMEOUT_MS,
  loadPublicData,
  NoPublishedReleaseError,
  renderLoadState,
} from "./loadState";

/** A stand-in for #app that records what is drawn and lets a test press "Try again". */
const fakeApp = (dataset: DOMStringMap = {}) => {
  const history: string[] = [];
  let retry: (() => void) | null = null;
  const app = {
    dataset,
    set innerHTML(html: string) {
      history.push(html);
      retry = null;
    },
    get innerHTML() { return history.at(-1) ?? ""; },
    querySelector: (selector: string) => selector === "[data-load-retry]" && history.at(-1)?.includes("data-load-retry")
      ? { addEventListener: (_type: string, listener: () => void) => { retry = listener; } }
      : null,
  };
  return { app: app as unknown as HTMLElement, history, press: () => retry?.() };
};
const states = (history: string[]): string[] => history.map((html) => /data-load-state="(\w+)"/.exec(html)?.[1] ?? "?");

describe("public load states (ADR-060)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    snapshotMocks.loadSnapshot.mockReset().mockResolvedValue(null);
    snapshotMocks.loadSnapshotManifest.mockReset().mockResolvedValue({ media: {} });
    vi.stubGlobal("document", { documentElement: { lang: "", classList: { remove: vi.fn() } } });
    vi.stubGlobal("window", { location: { origin: "https://example.test" }, setTimeout: (...args: Parameters<typeof setTimeout>) => setTimeout(...args) });
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("draws three different states, in the page's language, readable by a screen reader", () => {
    const { app, history } = fakeApp();
    renderLoadState(app, "cv", "en", "loading");
    renderLoadState(app, "cv", "en", "failed");
    renderLoadState(app, "cv", "vi", "none");
    expect(history[0]).toContain('role="status" aria-busy="true"');
    expect(history[0]).not.toContain("<button");
    expect(history[1]).toContain('role="alert"');
    expect(history[1]).toContain("couldn&#39;t be loaded");
    expect(history[1]).toContain("data-load-retry>Try again</button>");
    expect(history[1]).toContain('href="/">Back to home</a>');
    expect(history[2]).toContain("Chưa có bản CV nào được publish");
    expect(history[2]).not.toContain("data-load-retry");
    expect(history[2]).toContain('href="/?lang=vi">Về trang chủ</a>');
  });

  it("leaves the home link out on the home page", () => {
    const { app, history } = fakeApp();
    renderLoadState(app, "website", "en", "failed", false);
    expect(history[0]).toContain("data-load-retry");
    expect(history[0]).not.toContain("Back to home");
  });

  it("says nothing is published only when the query worked and found nothing", async () => {
    const { app, history } = fakeApp();
    expect(await loadPublicData(app, "portfolio", "en", () => Promise.reject(new NoPublishedReleaseError("Portfolio")))).toBeNull();
    expect(states(history)).toEqual(["loading", "none"]);
  });

  it("treats a Supabase error, which is a plain object and not an Error, as a failure to load", async () => {
    const { app, history, press } = fakeApp();
    let attempt = 0;
    const result = loadPublicData(app, "cv", "en", () => (attempt += 1) === 1 ? Promise.reject({ message: "Exceeded quota", code: "402" }) : Promise.resolve("data"));
    await vi.advanceTimersByTimeAsync(0);
    expect(states(history)).toEqual(["loading", "failed"]);
    press();
    expect(await result).toBe("data");
    expect(states(history)).toEqual(["loading", "failed", "loading"]);
  });

  it("reports a request that never answers, within ten seconds, with the loading state shown all along", async () => {
    expect(LOAD_TIMEOUT_MS).toBeLessThan(10_000);
    const { app, history } = fakeApp();
    void loadPublicData(app, "website", "vi", () => new Promise<never>(() => undefined));
    await vi.advanceTimersByTimeAsync(LOAD_TIMEOUT_MS - 1);
    expect(states(history)).toEqual(["loading"]);
    await vi.advanceTimersByTimeAsync(2);
    expect(states(history)).toEqual(["loading", "failed"]);
    expect(history.at(-1)).toContain("Không tải được trang lúc này");
  });

  it("returns the Website snapshot immediately and does not refresh identical live content", async () => {
    const snapshot = { content: { title: "Same" }, order: [1, 2] };
    snapshotMocks.loadSnapshot.mockResolvedValue(snapshot);
    const onRefresh = vi.fn();
    const { app, history } = fakeApp();
    await expect(loadPublicData(app, "website", "en", async () => ({ order: [1, 2], content: { title: "Same" } }), {
      snapshot: { kind: "website", onRefresh },
    })).resolves.toBe(snapshot);
    await vi.advanceTimersByTimeAsync(0);
    expect(states(history)).toEqual(["loading"]);
    expect(onRefresh).not.toHaveBeenCalled();
  });

  it("keeps the English DOM visible and offers it for one takeover when the snapshot matches", async () => {
    const snapshot = { version: "current" };
    const { app, history } = fakeApp({ prerendered: "home", prerenderedVersion: "current" });
    snapshotMocks.loadSnapshot.mockResolvedValue(snapshot);
    await expect(loadPublicData(app, "website", "en", async () => snapshot, {
      snapshot: { kind: "website", onRefresh: vi.fn(), version: (data) => data.version },
    })).resolves.toBe(snapshot);
    expect(history).toEqual([]);
    expect(takePrerenderedPage(app)).toBe(true);
    expect(takePrerenderedPage(app)).toBe(false);
  });

  it("returns a mismatched snapshot for normal rendering and never adopts Vietnamese content", async () => {
    const snapshot = { version: "new" };
    snapshotMocks.loadSnapshot.mockResolvedValue(snapshot);
    const source = { kind: "website", onRefresh: vi.fn(), version: (data: typeof snapshot) => data.version } as const;
    const en = fakeApp({ prerendered: "home", prerenderedVersion: "old" });
    await expect(loadPublicData(en.app, "website", "en", async () => snapshot, { snapshot: source })).resolves.toBe(snapshot);
    expect(takePrerenderedPage(en.app)).toBe(false);
    const viPage = fakeApp({ prerendered: "home", prerenderedVersion: "new" });
    await expect(loadPublicData(viPage.app, "website", "vi", async () => snapshot, { snapshot: source })).resolves.toBe(snapshot);
    expect(viPage.history[0]).toContain("Đang tải trang");
    expect(takePrerenderedPage(viPage.app)).toBe(false);
    expect(document.documentElement.classList.remove).toHaveBeenCalledWith(PRERENDER_LANGUAGE_CLASS);
  });

  it("runs the legacy redirect against snapshot data and skips rendering and refresh", async () => {
    const snapshot = { version: "old" };
    const live = { version: "new" };
    snapshotMocks.loadSnapshot.mockResolvedValue(snapshot);
    const { app } = fakeApp();
    const redirect = vi.fn(() => true);
    const onRefresh = vi.fn();
    await expect(loadPublicData(app, "website", "en", async () => live, {
      snapshot: { kind: "website", onRefresh, redirect },
    })).resolves.toBeNull();
    await vi.advanceTimersByTimeAsync(0);
    expect(redirect).toHaveBeenCalledWith(snapshot);
    expect(onRefresh).not.toHaveBeenCalled();
  });

  it("refreshes Website content exactly once when the live release differs", async () => {
    const snapshot = { content: { title: "Old" } };
    const live = { content: { title: "New" } };
    snapshotMocks.loadSnapshot.mockResolvedValue(snapshot);
    const onRefresh = vi.fn();
    const { app } = fakeApp();
    await loadPublicData(app, "website", "en", async () => live, {
      snapshot: { kind: "website", onRefresh },
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(onRefresh).toHaveBeenCalledOnce();
    expect(onRefresh).toHaveBeenCalledWith(live);
  });

  it("does not refresh when Website content differs only by a mapped media URL", async () => {
    const storageUrl = "https://project.supabase.co/storage/v1/object/public/portfolio-public/old.webp";
    const localUrl = "/assets/media/old.webp";
    const snapshot = { content: { title: "Same" }, image: localUrl };
    const live = { content: { title: "Same" }, image: storageUrl };
    snapshotMocks.loadSnapshot.mockResolvedValue(snapshot);
    snapshotMocks.loadSnapshotManifest.mockResolvedValue({ media: { [storageUrl]: localUrl } });
    const onRefresh = vi.fn();
    const { app } = fakeApp();
    await loadPublicData(app, "website", "en", async () => live, {
      snapshot: { kind: "website", onRefresh },
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(onRefresh).not.toHaveBeenCalled();
  });

  it("refreshes when live Website data contains a new media URL missing from the manifest", async () => {
    const snapshot = { content: { title: "Same" }, image: "/assets/media/old.webp" };
    const live = {
      content: { title: "Same" },
      image: "https://project.supabase.co/storage/v1/object/public/portfolio-public/new.webp",
    };
    snapshotMocks.loadSnapshot.mockResolvedValue(snapshot);
    snapshotMocks.loadSnapshotManifest.mockResolvedValue({ media: {} });
    const onRefresh = vi.fn();
    const { app } = fakeApp();
    await loadPublicData(app, "website", "en", async () => live, {
      snapshot: { kind: "website", onRefresh },
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(onRefresh).toHaveBeenCalledOnce();
    expect(onRefresh).toHaveBeenCalledWith(live);
  });

  it("keeps the Website snapshot without drawing an error when live loading fails", async () => {
    const snapshot = { content: { title: "Snapshot" } };
    snapshotMocks.loadSnapshot.mockResolvedValue(snapshot);
    const onRefresh = vi.fn();
    const { app, history } = fakeApp();
    await expect(loadPublicData(app, "website", "en", async () => Promise.reject(new Error("offline")), {
      snapshot: { kind: "website", onRefresh },
    })).resolves.toBe(snapshot);
    await vi.advanceTimersByTimeAsync(0);
    expect(states(history)).toEqual(["loading"]);
    expect(onRefresh).not.toHaveBeenCalled();
    expect(console.warn).toHaveBeenCalledWith("Live public data could not refresh the snapshot.", expect.any(Error));
  });

  it("uses the document snapshot after the four-second live timeout", async () => {
    expect(DOCUMENT_LIVE_TIMEOUT_MS).toBe(4_000);
    const snapshot = { content: { version: "snapshot" } };
    snapshotMocks.loadSnapshot.mockResolvedValue(snapshot);
    const { app, history } = fakeApp();
    const pending = loadPublicData(app, "cv", "en", () => new Promise<never>(() => undefined), {
      fallbackSnapshot: { kind: "cv" },
    });
    await vi.advanceTimersByTimeAsync(DOCUMENT_LIVE_TIMEOUT_MS);
    await expect(pending).resolves.toBe(snapshot);
    expect(states(history)).toEqual(["loading"]);
    expect(console.warn).toHaveBeenCalledWith("Live public document data could not load; using the snapshot.", expect.any(Error));
  });

  it("normalizes a document snapshot after an immediate live failure", async () => {
    snapshotMocks.loadSnapshot.mockResolvedValue({ content: { version: "raw" } });
    const normalize = vi.fn((data: { content: { version: string } }) => ({
      ...data,
      content: { version: `${data.content.version}-normalized` },
    }));
    const { app } = fakeApp();
    await expect(loadPublicData(app, "cv", "en", async () => Promise.reject(new Error("offline")), {
      fallbackSnapshot: { kind: "cv", normalize },
    })).resolves.toEqual({ content: { version: "raw-normalized" } });
    expect(normalize).toHaveBeenCalledOnce();
  });

  it("uses the original retry flow when a missing or invalid snapshot returns null", async () => {
    snapshotMocks.loadSnapshot.mockResolvedValue(null);
    let attempt = 0;
    const { app, history, press } = fakeApp();
    const pending = loadPublicData(app, "website", "en", async () => {
      attempt += 1;
      if (attempt === 1) throw new Error("offline");
      return "live";
    }, {
      snapshot: { kind: "website", onRefresh: vi.fn() },
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(states(history)).toEqual(["loading", "failed"]);
    press();
    await expect(pending).resolves.toBe("live");
    expect(states(history)).toEqual(["loading", "failed", "loading"]);
  });

  it("keeps a real not-published answer instead of replacing it with a document snapshot", async () => {
    snapshotMocks.loadSnapshot.mockResolvedValue({ content: { version: "old" } });
    const { app, history } = fakeApp();
    await expect(loadPublicData(app, "portfolio", "en", async () => Promise.reject(new NoPublishedReleaseError("Portfolio")), {
      fallbackSnapshot: { kind: "portfolio" },
    })).resolves.toBeNull();
    expect(states(history)).toEqual(["loading", "none"]);
    expect(snapshotMocks.loadSnapshot).not.toHaveBeenCalled();
  });

  it("is used by every public page, and the repositories keep the two answers apart", () => {
    for (const source of [cvMain, portfolioMain, mainSource]) expect(source).toContain("loadPublicData(");
    for (const source of [cvRepository, documentRepository, websiteRepository]) expect(source).toContain("new NoPublishedReleaseError(");
    // A failed first query must not turn into "not published" when the second query is empty.
    for (const source of [cvRepository, documentRepository]) expect(source).toContain("if (activeError) throw activeError;");
    for (const source of [cvMain, portfolioMain, mainSource]) expect(source).not.toMatch(/message\.includes\("No published"\)/);
  });

  it("uses document snapshots only outside Admin preview and print mode", () => {
    expect(cvMain).toContain('fallbackSnapshot: adminPreview ? undefined : { kind: "cv", normalize: normalizePublishedCvRuntimeData }');
    expect(portfolioMain).toContain('fallbackSnapshot: adminPreview ? undefined : { kind: "portfolio", normalize: normalizePortfolioRuntimeData }');
    for (const source of [cvMain, portfolioMain]) {
      expect(source.indexOf("if (printMode)")).toBeLessThan(source.indexOf("fallbackSnapshot:"));
    }
  });
});

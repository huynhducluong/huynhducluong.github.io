import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import cvMain from "../cv/dynamicMain.ts?raw";
import mainSource from "../main.ts?raw";
import portfolioMain from "../portfolio/main.ts?raw";
import cvRepository from "../services/cvRepository.ts?raw";
import documentRepository from "../services/documentRepository.ts?raw";
import websiteRepository from "../services/websiteRepository.ts?raw";
import { LOAD_TIMEOUT_MS, loadPublicData, NoPublishedReleaseError, renderLoadState } from "./loadState";

/** A stand-in for #app that records what is drawn and lets a test press "Try again". */
const fakeApp = () => {
  const history: string[] = [];
  let retry: (() => void) | null = null;
  const app = {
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
    vi.stubGlobal("document", { documentElement: { lang: "" } });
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

  it("is used by every public page, and the repositories keep the two answers apart", () => {
    for (const source of [cvMain, portfolioMain, mainSource]) expect(source).toContain("loadPublicData(");
    for (const source of [cvRepository, documentRepository, websiteRepository]) expect(source).toContain("new NoPublishedReleaseError(");
    // A failed first query must not turn into "not published" when the second query is empty.
    for (const source of [cvRepository, documentRepository]) expect(source).toContain("if (activeError) throw activeError;");
    for (const source of [cvMain, portfolioMain, mainSource]) expect(source).not.toMatch(/message\.includes\("No published"\)/);
  });
});

/**
 * What a public page shows while its data loads, when it cannot load, and when nothing is published (ADR-060).
 * Three states that must never be mixed up: "loading" (shown at once), "failed" (network, server error, quota:
 * says so, offers a retry and the way home) and "none" (the query worked and there is no release).
 */
import "../styles/load-state.css";
import { withWebsiteLanguage } from "../site/shell";
import { keepPrerenderedPage, revealWebsiteApp } from "../site/prerenderedPage";
import { escapeHtml, type Language } from "./format";
import { NoPublishedReleaseError } from "./noPublishedRelease";
import {
  loadSnapshot,
  loadSnapshotManifest,
  samePublishedContent,
  type SnapshotKind,
} from "./snapshot";

export { NoPublishedReleaseError };

export type LoadSubject = "cv" | "portfolio" | "website";
export type LoadStateKind = "loading" | "failed" | "none";

/** A page that has not loaded within this long says so (the loading state is on screen all along); under ten seconds. */
export const LOAD_TIMEOUT_MS = 9_000;
export const DOCUMENT_LIVE_TIMEOUT_MS = 4_000;

interface LoadCopy {
  loading: string;
  failedTitle: string;
  failedDetail: string;
  noneTitle: string;
  noneDetail: string;
  retry: string;
  home: string;
}

const copy: Record<Language, Record<LoadSubject, LoadCopy>> = {
  en: {
    cv: { loading: "Loading the CV…", failedTitle: "The CV couldn't be loaded", failedDetail: "It could not be loaded right now. Check your connection and try again.", noneTitle: "No CV published yet", noneDetail: "The owner has not published a CV release yet.", retry: "Try again", home: "Back to home" },
    portfolio: { loading: "Loading the Portfolio…", failedTitle: "The Portfolio couldn't be loaded", failedDetail: "It could not be loaded right now. Check your connection and try again.", noneTitle: "No Portfolio published yet", noneDetail: "The owner has not published a Portfolio release yet.", retry: "Try again", home: "Back to home" },
    website: { loading: "Loading the website…", failedTitle: "The page couldn't be loaded", failedDetail: "It could not be loaded right now. Check your connection and try again.", noneTitle: "Website not published yet", noneDetail: "The owner has not published a website release yet.", retry: "Try again", home: "Back to home" },
  },
  vi: {
    cv: { loading: "Đang tải CV…", failedTitle: "Không tải được CV lúc này", failedDetail: "Vui lòng kiểm tra kết nối rồi thử lại.", noneTitle: "Chưa có bản CV nào được publish", noneDetail: "Chủ trang chưa publish bản CV nào.", retry: "Thử lại", home: "Về trang chủ" },
    portfolio: { loading: "Đang tải Portfolio…", failedTitle: "Không tải được Portfolio lúc này", failedDetail: "Vui lòng kiểm tra kết nối rồi thử lại.", noneTitle: "Chưa có bản Portfolio nào được publish", noneDetail: "Chủ trang chưa publish bản Portfolio nào.", retry: "Thử lại", home: "Về trang chủ" },
    website: { loading: "Đang tải trang…", failedTitle: "Không tải được trang lúc này", failedDetail: "Vui lòng kiểm tra kết nối rồi thử lại.", noneTitle: "Website chưa được publish", noneDetail: "Chủ trang chưa publish bản website nào.", retry: "Thử lại", home: "Về trang chủ" },
  },
};

/** Draws one state into the page. `homeLink` is left out on the home page itself. */
export const renderLoadState = (app: HTMLElement, subject: LoadSubject, language: Language, kind: LoadStateKind, homeLink = true): void => {
  const text = copy[language][subject];
  document.documentElement.lang = language;
  const title = kind === "loading" ? text.loading : kind === "failed" ? text.failedTitle : text.noneTitle;
  const detail = kind === "failed" ? text.failedDetail : kind === "none" ? text.noneDetail : "";
  const role = kind === "failed" ? 'role="alert"' : 'role="status"';
  const busy = kind === "loading" ? ' aria-busy="true"' : "";
  const actions = kind === "loading" ? "" : `<div class="load-state__actions">${kind === "failed" ? `<button class="load-state__button" type="button" data-load-retry>${escapeHtml(text.retry)}</button>` : ""}${homeLink ? `<a class="load-state__link" href="${escapeHtml(withWebsiteLanguage(import.meta.env.BASE_URL, language))}">${escapeHtml(text.home)}</a>` : ""}</div>`;
  app.innerHTML = `<main class="load-state" data-load-state="${kind}" ${role}${busy}><span class="load-state__mark" aria-hidden="true"></span><h1>${escapeHtml(title)}</h1>${detail ? `<p>${escapeHtml(detail)}</p>` : ""}${actions}</main>`;
  if (subject === "website") revealWebsiteApp();
};

interface LoadAttempt<T> {
  data?: T;
  error?: unknown;
}

interface SnapshotSource<T> {
  kind: SnapshotKind;
  normalize?: (data: T) => T;
}

export interface LoadPublicDataOptions<T> {
  homeLink?: boolean;
  timeoutMs?: number;
  snapshot?: SnapshotSource<T> & {
    onRefresh: (data: T) => void;
    redirect?: (data: T) => boolean;
    version?: (data: T) => string;
  };
  fallbackSnapshot?: SnapshotSource<T>;
}

const attemptLoad = async <T>(load: () => Promise<T>, timeoutMs: number): Promise<LoadAttempt<T>> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = globalThis.setTimeout(() => reject(new Error("The request timed out.")), timeoutMs);
  });
  try {
    return { data: await Promise.race([load(), timeout]) };
  } catch (error) {
    return { error };
  } finally {
    if (timer !== undefined) globalThis.clearTimeout(timer);
  }
};

const waitForRetry = async (app: HTMLElement): Promise<void> => {
  const retry = app.querySelector<HTMLButtonElement>("[data-load-retry]");
  await new Promise<void>((resolve) => { retry?.addEventListener("click", () => resolve(), { once: true }); });
};

/**
 * Loads a public page's data. The loading state is on screen at once; a failure (including no answer within ten
 * seconds) says "could not be loaded" and waits for the visitor to retry; only a query that worked and found
 * nothing says "not published", and then resolves to null.
 */
export const loadPublicData = async <T>(
  app: HTMLElement,
  subject: LoadSubject,
  language: Language,
  load: () => Promise<T>,
  options: LoadPublicDataOptions<T> = {},
): Promise<T | null> => {
  let firstAttempt: Promise<LoadAttempt<T>> | null = null;
  let loadingDrawn = false;

  if (options.snapshot) {
    const prerenderedVersion = subject === "website" && language === "en" && app.dataset?.prerendered
      ? app.dataset.prerenderedVersion
      : undefined;
    if (!prerenderedVersion) {
      renderLoadState(app, subject, language, "loading");
      loadingDrawn = true;
    }
    firstAttempt = attemptLoad(load, options.timeoutMs ?? LOAD_TIMEOUT_MS);
    const rawSnapshot = await loadSnapshot<T>(options.snapshot.kind);
    if (rawSnapshot) {
      const normalize = options.snapshot.normalize ?? ((data: T): T => data);
      const snapshot = normalize(rawSnapshot);
      if (options.snapshot.redirect?.(snapshot)) return null;
      if (prerenderedVersion && options.snapshot.version?.(snapshot) === prerenderedVersion) keepPrerenderedPage(app);
      void (async () => {
        const [liveAttempt, manifest] = await Promise.all([firstAttempt, loadSnapshotManifest()]);
        if (liveAttempt?.data !== undefined) {
          const live = normalize(liveAttempt.data);
          if (!samePublishedContent(snapshot, live, manifest?.media ?? {})) {
            globalThis.setTimeout(() => options.snapshot?.onRefresh(live), 0);
          }
        } else if (liveAttempt?.error !== undefined) {
          console.warn("Live public data could not refresh the snapshot.", liveAttempt.error);
        }
      })();
      return snapshot;
    }
  }

  const liveTimeoutMs = options.fallbackSnapshot
    ? options.timeoutMs ?? DOCUMENT_LIVE_TIMEOUT_MS
    : options.timeoutMs ?? LOAD_TIMEOUT_MS;
  for (;;) {
    if (!loadingDrawn) renderLoadState(app, subject, language, "loading");
    loadingDrawn = false;
    const attempt = firstAttempt ? await firstAttempt : await attemptLoad(load, liveTimeoutMs);
    firstAttempt = null;
    if (attempt.data !== undefined) return attempt.data;
    const error = attempt.error;
    if (error instanceof NoPublishedReleaseError) {
      renderLoadState(app, subject, language, "none", options.homeLink);
      return null;
    }
    if (options.fallbackSnapshot) {
      const rawSnapshot = await loadSnapshot<T>(options.fallbackSnapshot.kind);
      if (rawSnapshot) {
        console.warn("Live public document data could not load; using the snapshot.", error);
        const normalize = options.fallbackSnapshot.normalize ?? ((data: T): T => data);
        return normalize(rawSnapshot);
      }
    }
    console.warn("A public page could not load its data.", error);
    renderLoadState(app, subject, language, "failed", options.homeLink);
    await waitForRetry(app);
  }
};

export const renderPreservingScroll = (render: () => void): void => {
  const { scrollX, scrollY } = window;
  render();
  window.scrollTo(scrollX, scrollY);
};

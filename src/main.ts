import "./styles/reset.css";
import "./styles/tokens.css";
import "./styles/global.css";
import "./styles/site-shell.css";
import "./styles/home.css";

import { getAdminAccess } from "./admin/auth";
import { loadPublishedWebsiteRelease, loadWebsiteDraftData } from "./services/websiteRepository";
import type { WebsiteRuntimeData } from "./types/website";
import { createPreviewReceiver } from "./shared/previewProtocol";
import { loadPublicData, renderLoadState } from "./shared/loadState";
import { type Language } from "./shared/format";
import { loadSnapshotManifest, type SnapshotHeroPhoto } from "./shared/snapshot";
import { bindProjectFilter } from "./site/homeProjects";
import { readWebsiteLanguage } from "./site/shell";
import { watchHeaderScroll } from "./site/stickyHeader";
import { websiteSnapshot } from "./site/websiteSnapshot";
import { buildHomePage } from "./site/pages/homePage";
import { applyPageModel } from "./site/applyPageModel";

document.body.classList.add("home-page");
const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("App container was not found.");
}

const syncHeader = watchHeaderScroll(app, window);
let websiteData: WebsiteRuntimeData | null = null;
let heroPhoto: SnapshotHeroPhoto | undefined;
let currentLanguage: Language = "en";
type WebsitePreviewData = WebsiteRuntimeData & { previewLanguage?: Language };

const renderPage = (language: Language): void => {
  if (!websiteData) {
    app.innerHTML = '<main class="website-load-state"><h1>Loading website…</h1></main>';
    return;
  }

  applyPageModel(app, buildHomePage(websiteData, language, {
    currentUrl: window.location.href,
    baseUrl: import.meta.env.BASE_URL,
    heroPhoto,
  }));
  bindProjectFilter(app, language);
  syncHeader();

  app.querySelector<HTMLButtonElement>("[data-language-toggle]")?.addEventListener(
    "click",
    () => {
      currentLanguage = language === "en" ? "vi" : "en";
      const url = new URL(window.location.href);
      if (currentLanguage === "vi") url.searchParams.set("lang", "vi");
      else url.searchParams.delete("lang");
      window.history.replaceState({}, "", url);
      renderPage(currentLanguage);
    },
  );
};

const refreshWebsiteData = (next: WebsiteRuntimeData): void => {
  const selectedFilter = [...app.querySelectorAll<HTMLButtonElement>(".chip[data-filter]")]
    .find((chip) => chip.getAttribute("aria-pressed") === "true")?.dataset.filter ?? "";
  websiteData = next;
  renderPage(currentLanguage);
  if (selectedFilter) {
    [...app.querySelectorAll<HTMLButtonElement>(".chip[data-filter]")]
      .find((chip) => chip.dataset.filter === selectedFilter)
      ?.click();
  }
};

const initialize = async (): Promise<void> => {
  const params = new URLSearchParams(window.location.search);
  const wantsPreview = params.get("preview") === "1";
  const previewReceiver = wantsPreview ? createPreviewReceiver<WebsitePreviewData>("website") : null;
  const adminPreview = wantsPreview && await getAdminAccess() === "allowed";
  const embeddedPreview = adminPreview && params.get("embedded") === "1";
  if (params.get("embedded") === "1") document.body.classList.add("website-embedded");
  currentLanguage = readWebsiteLanguage(currentLanguage);
  if (embeddedPreview) {
    previewReceiver?.activate((previewData) => {
      websiteData = previewData;
      currentLanguage = previewData.previewLanguage ?? currentLanguage;
      renderPage(currentLanguage);
    });
    return;
  }
  const manifest = adminPreview ? undefined : loadSnapshotManifest();
  websiteData = await loadPublicData(app, "website", currentLanguage, () => adminPreview ? loadWebsiteDraftData() : loadPublishedWebsiteRelease(), {
    homeLink: false,
    snapshot: adminPreview ? undefined : websiteSnapshot(refreshWebsiteData),
  });
  if (!websiteData) return;
  if (websiteData.professional.profile.photoPath?.startsWith(`${import.meta.env.BASE_URL}assets/media/`)) {
    heroPhoto = (await manifest)?.heroPhoto;
  }
  renderPage(currentLanguage);
  if (adminPreview) {
    previewReceiver?.activate((previewData) => {
      websiteData = previewData;
      currentLanguage = previewData.previewLanguage ?? currentLanguage;
      renderPage(currentLanguage);
    });
  } else {
    previewReceiver?.disconnect();
  }
};

void initialize().catch((error: unknown) => {
  console.warn("The website could not be drawn.", error);
  renderLoadState(app, "website", readWebsiteLanguage(), "failed", false);
  app.querySelector("[data-load-retry]")?.addEventListener("click", () => window.location.reload());
});

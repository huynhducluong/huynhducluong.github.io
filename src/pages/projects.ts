import "../styles/reset.css";
import "../styles/tokens.css";
import "../styles/global.css";
import "../styles/site-shell.css";
import "../styles/content.css";
import { getAdminAccess } from "../admin/auth";
import { loadPublishedWebsiteRelease, loadWebsiteDraftData } from "../services/websiteRepository";
import { loadPublicData, renderLoadState } from "../shared/loadState";
import { createPreviewReceiver } from "../shared/previewProtocol";
import { type Language } from "../shared/format";
import { readWebsiteLanguage } from "../site/shell";
import { watchHeaderScroll } from "../site/stickyHeader";
import type { WebsiteRuntimeData } from "../types/website";
import { websiteSnapshot } from "../site/websiteSnapshot";
import { buildProjectsPage } from "../site/pages/projectsPage";
import { applyPageModel } from "../site/applyPageModel";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) throw new Error("App container was not found.");
const syncHeader = watchHeaderScroll(app, window);

type WebsitePreviewData = WebsiteRuntimeData & { previewLanguage?: Language };

const render = (data: WebsiteRuntimeData, language: Language = "en"): void => {
  applyPageModel(app, buildProjectsPage(data, language, {
    currentUrl: window.location.href,
    baseUrl: import.meta.env.BASE_URL,
  }));
  syncHeader();
};

const initialize = async (): Promise<void> => {
  const params = new URLSearchParams(window.location.search);
  const wantsPreview = params.get("preview") === "1";
  const previewReceiver = wantsPreview ? createPreviewReceiver<WebsitePreviewData>("website") : null;
  const adminPreview = wantsPreview && await getAdminAccess() === "allowed";
  const embeddedPreview = adminPreview && params.get("embedded") === "1";
  if (params.get("embedded") === "1") document.body.classList.add("website-embedded");
  if (embeddedPreview) {
    previewReceiver?.activate((previewData) => render(previewData, previewData.previewLanguage ?? "en"));
    return;
  }
  const data = await loadPublicData(app, "website", readWebsiteLanguage(), () => adminPreview ? loadWebsiteDraftData() : loadPublishedWebsiteRelease(), {
    snapshot: adminPreview ? undefined : websiteSnapshot((next) => render(next, readWebsiteLanguage())),
  });
  if (!data) return;
  render(data, readWebsiteLanguage());
  if (adminPreview) {
    previewReceiver?.activate((previewData) => render(previewData, previewData.previewLanguage ?? "en"));
  } else {
    previewReceiver?.disconnect();
  }
};

void initialize().catch((error: unknown) => {
  console.warn("The page could not be drawn.", error);
  renderLoadState(app, "website", readWebsiteLanguage(), "failed");
  app.querySelector("[data-load-retry]")?.addEventListener("click", () => window.location.reload());
});

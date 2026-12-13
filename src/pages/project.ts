import "../styles/reset.css";
import "../styles/tokens.css";
import "../styles/global.css";
import "../styles/site-shell.css";
import "../styles/content.css";
import { getAdminAccess } from "../admin/auth";
import { loadPublishedWebsiteRelease, loadWebsiteDraftData } from "../services/websiteRepository";
import { readWebsiteLanguage } from "../site/shell";
import { legacyDetailRedirect, requestedDetailSlug } from "../site/publicDetails";
import { watchHeaderScroll } from "../site/stickyHeader";
import { type Language } from "../shared/format";
import { loadPublicData, renderLoadState } from "../shared/loadState";
import { createPreviewReceiver } from "../shared/previewProtocol";
import type { WebsiteRuntimeData } from "../types/website";
import { websiteSnapshot } from "../site/websiteSnapshot";
import { buildProjectPage } from "../site/pages/projectPage";
import { applyPageModel } from "../site/applyPageModel";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) throw new Error("App container was not found.");
const syncHeader = watchHeaderScroll(app, window);

type WebsitePreviewData = WebsiteRuntimeData & { previewLanguage?: Language };

const pageContext = () => ({ currentUrl: window.location.href, baseUrl: import.meta.env.BASE_URL });

const render = (release: WebsiteRuntimeData, language: Language): void => {
  const context = pageContext();
  applyPageModel(app, buildProjectPage(release, language, context, requestedDetailSlug(context, "project", release.projects)));
  syncHeader();
};

const redirectLegacy = (snapshot: WebsiteRuntimeData): boolean => {
  const target = legacyDetailRedirect(pageContext(), "project", snapshot.projects);
  if (!target) return false;
  window.location.replace(target);
  return true;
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
    snapshot: adminPreview ? undefined : websiteSnapshot((next) => render(next, readWebsiteLanguage()), redirectLegacy),
  });
  if (!data) return;
  render(data, readWebsiteLanguage());
  if (adminPreview) previewReceiver?.activate((previewData) => render(previewData, previewData.previewLanguage ?? "en"));
  else previewReceiver?.disconnect();
};

void initialize().catch((error: unknown) => {
  console.warn("The page could not be drawn.", error);
  renderLoadState(app, "website", readWebsiteLanguage(), "failed");
  app.querySelector("[data-load-retry]")?.addEventListener("click", () => window.location.reload());
});

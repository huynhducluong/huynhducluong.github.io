import "../styles/reset.css";
import "../styles/tokens.css";
import "../styles/document-typography.css";
import "../styles/cv-screen.css";
import "../styles/portfolio-screen.css";
import "../styles/portfolio-print.css";
import "../styles/portfolio-edit-markers.css";
import "../styles/document-print-preview.css";
import { loadPublishedPortfolioRelease } from "../services/documentRepository";
import { loadPortfolioDraftData } from "../services/documentRepository";
import { normalizePortfolioRuntimeData } from "../services/documentRepository";
import { getAdminAccess, requireAdminAccess } from "../admin/auth";
import { getProfileDocument } from "../services/profileDocumentRepository";
import { applyDocumentTheme, resolveDocumentTheme } from "../themes/documentThemes";
import { createPreviewReceiver } from "../shared/previewProtocol";
import { profileName, type Language } from "../shared/format";
import { validateProfileDocument } from "../shared/profileDocumentValidation";
import {
  bindDocumentPrintButton,
  bindDocumentReadiness,
  renderDocumentPrintStatus,
  renderDocumentPrintToolbar,
  showDocumentImageNotice,
} from "../shared/documentPrintPreview";
import type { PortfolioRuntimeData } from "../types/portfolio";
import type { StoredDocumentTheme } from "../types/theme";
import { renderPortfolio } from "./renderPortfolioV2";
import { createDocumentFit } from "../shared/documentFit";
import { documentLoadErrors, mountPublicDocumentToolbar, readDocumentLanguage } from "../shared/documentLanguage";
import { isPublicPdfAllowed } from "../shared/publicPdfPolicy";
import { bindPrintFileName, documentFileName } from "../shared/documentFileName";
import { loadPublicData, renderLoadState } from "../shared/loadState";
import { findPortfolioLayoutIssues } from "./safeArea";
import { openPreviewLinksInNewTab } from "../shared/previewLinks";
import { clampEditScale, clearEditMarkerLayer, editTargetMessage, mountEditMarkerLayer, setEditMarkerScale } from "./editMarkerLayer";
import type { PortfolioEditModeMessage } from "./editMarkers";
import { waitForDocumentImages } from "../shared/documentImages";
import { fitPortfolioText } from "./textFit";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) throw new Error("App container was not found.");

type PortfolioPreviewData = PortfolioRuntimeData & { previewLanguage?: Language };
interface PortfolioAppearancePreview {
  type: "hdl:portfolio-appearance-preview";
  theme: StoredDocumentTheme;
  imageOverlay: PortfolioRuntimeData["content"]["imageOverlay"];
}

const applyPortfolioAppearance = (
  documentRoot: HTMLElement,
  theme: StoredDocumentTheme,
  imageOverlay: PortfolioRuntimeData["content"]["imageOverlay"],
): void => {
  applyDocumentTheme(documentRoot, resolveDocumentTheme(theme));
  const overlayOpacity = Number(imageOverlay?.opacity);
  const normalizedOverlayOpacity = Number.isFinite(overlayOpacity)
    ? Math.min(1, Math.max(0, overlayOpacity))
    : 0.28;
  documentRoot.dataset.imageOverlay = imageOverlay?.enabled === false ? "off" : "on";
  documentRoot.style.setProperty("--portfolio-image-overlay-opacity", String(normalizedOverlayOpacity));
};

// Edit markers: only the Admin's embedded preview passes `editMarkers`; the public page and ?mode=print never do.
// The file name a visitor is offered when saving as PDF follows what is on screen (set in render).
let printFileName = "";
bindPrintFileName(() => printFileName);

const render = (data: PortfolioRuntimeData, language: Language = "en", editMarkers = false, editScale = 1, showPlaceholders = false): void => {
  data = normalizePortfolioRuntimeData(data);
  document.documentElement.lang = language;
  printFileName = documentFileName(data.content.profile.name, data.content.profile.professionalTitle, "portfolio", language);
  document.title = `${profileName(data.content.profile.name, language)} | Portfolio`;
  app.innerHTML = `<main class="portfolio-preview-shell portfolio-preview-shell--public"><div class="portfolio-document" id="portfolio-document">${renderPortfolio(data, language, { editMarkers, showPlaceholders })}</div></main>`;
  const documentRoot = app.querySelector<HTMLElement>("#portfolio-document");
  if (!documentRoot) throw new Error("Portfolio document was not found.");
  applyPortfolioAppearance(documentRoot, data.content.theme, data.content.imageOverlay);
  const shell = app.querySelector<HTMLElement>(".portfolio-preview-shell");
  if (editMarkers && shell) {
    setEditMarkerScale(document.documentElement, editScale);
    mountEditMarkerLayer(shell, (field) => window.parent.postMessage(editTargetMessage(field), window.location.origin));
  } else if (shell) {
    clearEditMarkerLayer(shell);
  }
  const photo = app.querySelector<HTMLImageElement>("[data-portfolio-profile-photo]");
  const updatePhoto = (): void => {
    photo?.closest("[data-portfolio-profile-photo-frame]")?.classList.toggle("has-image", Boolean(photo.complete && photo.naturalWidth > 0));
  };
  photo?.addEventListener("load", updatePhoto);
  photo?.addEventListener("error", updatePhoto);
  updatePhoto();
  void Promise.all([document.fonts.ready, waitForDocumentImages(app)]).then(() => fitPortfolioText(app));
};


const renderPrintPreviewChrome = (documentId: string, internalTitle: string, status: string, data: PortfolioRuntimeData): void => {
  document.body.classList.add("document-print-preview", "document-print-preview--landscape");
  const pageCount = app.querySelectorAll(".portfolio-page").length;
  app.insertAdjacentHTML("afterbegin", [
    renderDocumentPrintToolbar({
      backHref: `${import.meta.env.BASE_URL}admin/?view=portfolio&item=${encodeURIComponent(documentId)}`,
      backLabel: "Portfolios",
      state: status,
      title: internalTitle,
      meta: `A4 landscape · ${pageCount} pages · Version ${data.content.version}`,
    }),
    renderDocumentPrintStatus({ kind: "checking", title: "Checking PDF readiness…", detail: "Verifying required content and fixed A4 landscape page boundaries." }),
  ].join(""));

  const readiness = bindDocumentReadiness(app, {
    issues: () => [...validateProfileDocument("portfolio", data), ...findPortfolioLayoutIssues(app)],
    ready: { title: `Ready for ${pageCount}-page A4 landscape PDF`, detail: `Version ${data.content.version} · selectable text · saved theme` },
  });
  bindDocumentPrintButton(app, readiness.update);
  requestAnimationFrame(readiness.refresh);
  document.fonts.ready.then(readiness.update).catch(readiness.update);
  window.addEventListener("beforeprint", () => {
    fitPortfolioText(app);
    readiness.update();
  });
};

const initialize = async (): Promise<void> => {
  const params = new URLSearchParams(window.location.search);
  const printMode = params.get("mode") === "print";
  if (printMode) {
    if (!await requireAdminAccess()) return;
    const documentId = params.get("document");
    if (!documentId) throw new Error("A Portfolio document ID is required for print preview.");
    const document = await getProfileDocument<PortfolioRuntimeData>("portfolio", documentId);
    if (!document?.draftPayload) throw new Error("The selected Portfolio draft could not be loaded.");
    const language: Language = params.get("lang") === "vi" ? "vi" : "en";
    render(document.draftPayload, language);
    renderPrintPreviewChrome(document.id, document.internalTitle, document.status, document.draftPayload);
    return;
  }
  const wantsPreview = params.get("preview") === "1";
  const previewReceiver = wantsPreview ? createPreviewReceiver<PortfolioPreviewData>("portfolio") : null;
  const adminPreview = wantsPreview && await getAdminAccess() === "allowed";
  const embeddedPreview = adminPreview && params.get("embedded") === "1";
  if (params.get("embedded") === "1") document.body.classList.add("document-embedded");
  if (embeddedPreview && params.get("scroll") === "internal") {
    document.documentElement.classList.add("document-preview-scroll");
    document.body.classList.add("document-preview-scroll");
  }
  if (embeddedPreview) {
    openPreviewLinksInNewTab(app);
    let editMode = { enabled: false, scale: 1 };
    let lastPreview: PortfolioPreviewData | undefined;
    const renderEmbedded = (): void => {
      if (lastPreview) render(lastPreview, lastPreview.previewLanguage ?? "en", editMode.enabled, editMode.scale, true);
    };
    window.addEventListener("message", (event: MessageEvent<PortfolioEditModeMessage>) => {
      if (
        event.origin !== window.location.origin
        || event.source !== window.parent
        || event.data?.type !== "hdl:portfolio-edit-mode"
        || typeof event.data.enabled !== "boolean"
      ) return;
      const next = { enabled: event.data.enabled, scale: clampEditScale(event.data.scale) };
      const toggled = next.enabled !== editMode.enabled;
      editMode = next;
      // Turning markers on or off changes the markup, so redraw; a zoom change only resizes the pencils.
      if (toggled) renderEmbedded();
      else if (editMode.enabled) setEditMarkerScale(document.documentElement, editMode.scale);
    });
    window.addEventListener("message", (event: MessageEvent<PortfolioAppearancePreview>) => {
      if (
        event.origin !== window.location.origin
        || event.source !== window.parent
        || event.data?.type !== "hdl:portfolio-appearance-preview"
      ) return;
      const documentRoot = app.querySelector<HTMLElement>("#portfolio-document");
      if (documentRoot) applyPortfolioAppearance(documentRoot, event.data.theme, event.data.imageOverlay);
    });
    previewReceiver?.activate((previewData) => {
      lastPreview = previewData;
      renderEmbedded();
    });
    return;
  }
  const data = await loadPublicData(app, "portfolio", readDocumentLanguage(), () => adminPreview ? loadPortfolioDraftData() : loadPublishedPortfolioRelease(), {
    fallbackSnapshot: adminPreview ? undefined : { kind: "portfolio", normalize: normalizePortfolioRuntimeData },
  });
  if (!data) return;
  const fit = createDocumentFit(app, ".portfolio-document");
  const show = (next: PortfolioRuntimeData, language: Language): void => {
    render(next, language);
    mountPublicDocumentToolbar(app, "portfolio", language, adminPreview || isPublicPdfAllowed(next.content));
    showDocumentImageNotice(app);
    fit();
  };
  show(data, readDocumentLanguage());
  if (adminPreview) {
    previewReceiver?.activate((previewData) => show(previewData, previewData.previewLanguage ?? "en"));
  } else {
    previewReceiver?.disconnect();
  }
};

void initialize().catch((error: unknown) => {
  const printMode = new URLSearchParams(window.location.search).get("mode") === "print";
  if (!printMode) {
    // Whatever else went wrong while drawing the page: say so, and a retry reloads it.
    renderLoadState(app, "portfolio", readDocumentLanguage(), "failed");
    app.querySelector("[data-load-retry]")?.addEventListener("click", () => window.location.reload());
    return;
  }
  app.innerHTML = `<main class="cv-load-error"><h1>${documentLoadErrors.en.portfolioTitle}</h1><p data-portfolio-load-error></p></main>`;
  const target = app.querySelector<HTMLElement>("[data-portfolio-load-error]");
  if (target) target.textContent = error instanceof Error ? error.message : "The Portfolio print preview could not be loaded.";
});

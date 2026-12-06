import "../styles/reset.css";
import "../styles/tokens.css";
import "../styles/global.css";
import "../styles/document-typography.css";
import "../styles/document-print-preview.css";
import "../styles/cover-letter-screen.css";
import "../styles/cover-letter-view.css";
import "../styles/cover-letter-print.css";
import { requireAdminAccess } from "../admin/auth";
import { getCoverLetter } from "../services/coverLetterRepository";
import { loadProfessionalProfile } from "../services/websiteRepository";
import { applyDocumentTheme, createCustomDocumentTheme } from "../themes/documentThemes";
import { bindPrintFileName, documentFileName } from "../shared/documentFileName";
import { escapeHtml } from "../shared/format";
import { resolveCoverLetterSender } from "./defaults";
import { renderCoverLetterMarkup } from "./renderCoverLetter";
import { coverLetterOverflows, validateCoverLetter } from "./validation";
import {
  bindDocumentPrintButton,
  bindDocumentReadiness,
  renderDocumentPrintStatus,
  renderDocumentPrintToolbar,
} from "../shared/documentPrintPreview";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) throw new Error("App container was not found.");
const base = import.meta.env.BASE_URL;

const showError = (message: string): void => {
  app.innerHTML = '<main class="cover-letter-error"><h1>Cover Letter unavailable</h1><p>' + escapeHtml(message) + '</p><a href="' + base + 'admin/cover-letters/">Return to Cover Letters</a></main>';
};

const initialize = async (): Promise<void> => {
  if (!await requireAdminAccess()) return;
  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) return showError("A cover letter ID is required.");

  try {
    const record = await getCoverLetter(id);
    if (!record) return showError("Cover letter not found.");
    const professional = record.senderSnapshot ? null : await loadProfessionalProfile().catch(() => null);
    const sender = record.senderSnapshot ?? resolveCoverLetterSender(professional?.profile);
    const validation = validateCoverLetter(record);
    document.body.classList.add("document-print-preview", "document-print-preview--portrait");
    const backHref = `${base}admin/?view=cover-letters&item=${encodeURIComponent(record.id)}`;
    app.innerHTML = [
      renderDocumentPrintToolbar({
        backHref,
        backLabel: "Cover Letters",
        state: record.status,
        title: record.internalTitle,
        meta: "A4 portrait · 1 page · saved record",
      }),
      renderDocumentPrintStatus({ kind: "checking", title: "Checking PDF readiness…", detail: "Verifying content and the one-page A4 boundary." }),
      !record.senderSnapshot && !professional ? '<p class="cover-letter-screen__notice" data-cl-sender-notice role="status">Could not load your Professional Profile. Default sender details are shown.</p>' : "",
      '<main class="cover-letter-screen"><div class="cover-letter-screen__canvas"><div data-document-root>',
      renderCoverLetterMarkup(record, sender),
      '</div></div></main>',
    ].join("");

    document.title = (record.companyName || "Cover Letter") + " - " + (record.positionTitle || "Application") + " | Huynh Duc Luong";
    bindPrintFileName(() => documentFileName(sender.name, undefined, "cover-letter", "en", record.companyName));
    const page = app.querySelector<HTMLElement>("[data-cover-letter-page]");
    if (page) applyDocumentTheme(page, createCustomDocumentTheme(record.theme.primary, record.theme.accent));
    await document.fonts.ready;
    const readiness = bindDocumentReadiness(app, {
      issues: () => [...validation.errors, ...(!page || coverLetterOverflows(page) ? ["Content exceeds the one-page A4 boundary."] : [])],
      ready: { title: "Ready for one-page A4 PDF", detail: `${validation.wordCount} body words · selectable text · saved theme` },
    });
    readiness.refresh();
    bindDocumentPrintButton(app, readiness.update);
    window.addEventListener("beforeprint", readiness.update);
  } catch (error) {
    showError(error instanceof Error ? error.message : "Cover letter could not be loaded.");
  }
};

void initialize();

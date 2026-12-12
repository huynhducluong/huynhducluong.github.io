/** Language of the public CV and Portfolio (ADR-054): `?lang=vi`, English otherwise, like the website pages. */
import { readWebsiteLanguage, withWebsiteLanguage } from "../site/shell";
import { bindDocumentPrintButton, renderDocumentPrintToolbar } from "./documentPrintPreview";
import { escapeHtml, type Language } from "./format";
import { blockPublicPdfShortcut } from "./publicPdfPolicy";

export { readWebsiteLanguage as readDocumentLanguage };

export type PublicDocumentKind = "cv" | "portfolio";

interface SiteReferrerContext {
  currentUrl?: string;
  referrer?: string;
  baseUrl?: string;
  historyLength?: number;
}

export const cameFromSitePage = ({
  currentUrl = window.location.href,
  referrer = document.referrer,
  baseUrl = import.meta.env.BASE_URL,
  historyLength = window.history.length,
}: SiteReferrerContext = {}): boolean => {
  if (!referrer || historyLength <= 1) return false;
  try {
    const current = new URL(currentUrl);
    const previous = new URL(referrer, current);
    const basePath = new URL(baseUrl, current).pathname.replace(/\/?$/, "/");
    const isInsideBase = basePath === "/" || previous.pathname.startsWith(basePath);
    const isCurrentPage = previous.pathname === current.pathname;
    return previous.origin === current.origin && isInsideBase && !isCurrentPage;
  } catch {
    return false;
  }
};

const copy: Record<Language, { toggle: string; label: string; bar: string; home: string; back: string; download: string; cv: string; portfolio: string }> = {
  en: { toggle: "VI", label: "Chuyển sang tiếng Việt", bar: "Language", home: "Home", back: "Back", download: "Download PDF", cv: "CV", portfolio: "Portfolio" },
  vi: { toggle: "EN", label: "Switch to English", bar: "Ngôn ngữ", home: "Trang chủ", back: "Quay lại", download: "Tải PDF", cv: "CV", portfolio: "Portfolio" },
};

const printLockCopy: Record<Language, string> = {
  en: "Printing is disabled for this page.",
  vi: "Trang này đã tắt tính năng in.",
};

export const renderDocumentLanguageSwitch = (language: Language, url: string): string => {
  const text = copy[language];
  const other: Language = language === "en" ? "vi" : "en";
  return `<nav class="document-language-bar" data-document-language-bar aria-label="${text.bar}"><a class="document-language-switch" data-document-language href="${escapeHtml(withWebsiteLanguage(url, other))}" hreflang="${other}" aria-label="${text.label}">${text.toggle}</a></nav>`;
};

/** Toolbar of the public CV and Portfolio (ADR-056): back to the website, name, EN / VI, Download PDF. Never printed. */
export const renderPublicDocumentToolbar = (
  kind: PublicDocumentKind,
  language: Language,
  url: string,
  allowPdf: boolean,
  useHistoryBack = false,
): string => {
  const text = copy[language];
  return renderDocumentPrintToolbar({
    backHref: withWebsiteLanguage(import.meta.env.BASE_URL, language),
    backLabel: useHistoryBack ? text.back : text.home,
    title: text[kind],
    controls: renderDocumentLanguageSwitch(language, url),
    actionLabel: text.download,
    disabledReason: allowPdf ? undefined : printLockCopy[language],
    isPublic: true,
    useHistoryBack,
  });
};

export const bindDocumentHistoryBack = (
  root: ParentNode,
  browserHistory: Pick<History, "back"> = window.history,
): void => {
  root.querySelector<HTMLElement>("[data-document-history-back]")?.addEventListener("click", (event) => {
    event.preventDefault();
    browserHistory.back();
  });
};

/** Puts the toolbar above a freshly rendered public document; the image notice then enables its button. */
export const mountPublicDocumentToolbar = (container: HTMLElement, kind: PublicDocumentKind, language: Language, allowPdf: boolean): void => {
  const useHistoryBack = cameFromSitePage();
  container.insertAdjacentHTML("afterbegin", renderPublicDocumentToolbar(kind, language, window.location.href, allowPdf, useHistoryBack));
  bindDocumentHistoryBack(container);
  if (allowPdf) {
    bindDocumentPrintButton(container);
    return;
  }
  container.ownerDocument.documentElement.classList.add("print-locked");
  container.insertAdjacentHTML("afterend", `<p class="document-print-locked-notice">${escapeHtml(printLockCopy[language])}</p>`);
  window.addEventListener("keydown", blockPublicPdfShortcut, { capture: true });
};

/** Titles of the Admin's print-preview error page only; the public pages use loadState.ts. */
export const documentLoadErrors: Record<Language, { cvTitle: string; portfolioTitle: string }> = {
  en: { cvTitle: "CV is not available", portfolioTitle: "Portfolio is not available" },
  vi: { cvTitle: "Chưa xem được CV", portfolioTitle: "Chưa xem được Portfolio" },
};

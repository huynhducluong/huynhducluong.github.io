/** Language of the public CV and Portfolio (ADR-054): `?lang=vi`, English otherwise, like the website pages. */
import { readWebsiteLanguage, withWebsiteLanguage } from "../site/shell";
import { bindDocumentPrintButton, renderDocumentPrintToolbar } from "./documentPrintPreview";
import { escapeHtml, type Language } from "./format";

export { readWebsiteLanguage as readDocumentLanguage };

export type PublicDocumentKind = "cv" | "portfolio";

const copy: Record<Language, { toggle: string; label: string; bar: string; home: string; download: string; cv: string; portfolio: string }> = {
  en: { toggle: "VI", label: "Chuyển sang tiếng Việt", bar: "Language", home: "Home", download: "Download PDF", cv: "CV", portfolio: "Portfolio" },
  vi: { toggle: "EN", label: "Switch to English", bar: "Ngôn ngữ", home: "Trang chủ", download: "Tải PDF", cv: "CV", portfolio: "Portfolio" },
};

export const renderDocumentLanguageSwitch = (language: Language, url: string): string => {
  const text = copy[language];
  const other: Language = language === "en" ? "vi" : "en";
  return `<nav class="document-language-bar" data-document-language-bar aria-label="${text.bar}"><a class="document-language-switch" data-document-language href="${escapeHtml(withWebsiteLanguage(url, other))}" hreflang="${other}" aria-label="${text.label}">${text.toggle}</a></nav>`;
};

/** Toolbar of the public CV and Portfolio (ADR-056): back to the website, name, EN / VI, Download PDF. Never printed. */
export const renderPublicDocumentToolbar = (kind: PublicDocumentKind, language: Language, url: string): string => {
  const text = copy[language];
  return renderDocumentPrintToolbar({
    backHref: withWebsiteLanguage(import.meta.env.BASE_URL, language),
    backLabel: text.home,
    title: text[kind],
    controls: renderDocumentLanguageSwitch(language, url),
    actionLabel: text.download,
    isPublic: true,
  });
};

/** Puts the toolbar above a freshly rendered public document; the image notice then enables its button. */
export const mountPublicDocumentToolbar = (container: HTMLElement, kind: PublicDocumentKind, language: Language): void => {
  container.insertAdjacentHTML("afterbegin", renderPublicDocumentToolbar(kind, language, window.location.href));
  bindDocumentPrintButton(container);
};

export const documentLoadErrors: Record<Language, { cvTitle: string; portfolioTitle: string; cvNone: string; portfolioNone: string; cvFailed: string; portfolioFailed: string }> = {
  en: {
    cvTitle: "CV is not available",
    portfolioTitle: "Portfolio is not available",
    cvNone: "The owner has not published a CV release yet.",
    portfolioNone: "The owner has not published a Portfolio release yet.",
    cvFailed: "The published CV could not be loaded. Please try again later.",
    portfolioFailed: "The published Portfolio could not be loaded. Please try again later.",
  },
  vi: {
    cvTitle: "Chưa xem được CV",
    portfolioTitle: "Chưa xem được Portfolio",
    cvNone: "Chủ trang chưa publish bản CV nào.",
    portfolioNone: "Chủ trang chưa publish bản Portfolio nào.",
    cvFailed: "Không tải được CV. Vui lòng thử lại sau.",
    portfolioFailed: "Không tải được Portfolio. Vui lòng thử lại sau.",
  },
};

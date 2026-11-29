/** Language of the public CV and Portfolio (ADR-054): `?lang=vi`, English otherwise, like the website pages. */
import { readWebsiteLanguage, withWebsiteLanguage } from "../site/shell";
import { escapeHtml, type Language } from "./format";

export { readWebsiteLanguage as readDocumentLanguage };

const copy: Record<Language, { toggle: string; label: string; bar: string }> = {
  en: { toggle: "VI", label: "Chuyển sang tiếng Việt", bar: "Language" },
  vi: { toggle: "EN", label: "Switch to English", bar: "Ngôn ngữ" },
};

/** The public document pages have no toolbar; this bar holds only the EN / VI switch and is never printed. */
export const renderDocumentLanguageSwitch = (language: Language, url: string): string => {
  const text = copy[language];
  const other: Language = language === "en" ? "vi" : "en";
  return `<nav class="document-language-bar" data-document-language-bar aria-label="${text.bar}"><a class="document-language-switch" data-document-language href="${escapeHtml(withWebsiteLanguage(url, other))}" hreflang="${other}" aria-label="${text.label}">${text.toggle}</a></nav>`;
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

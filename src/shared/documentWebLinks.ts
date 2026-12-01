/**
 * The line of website links printed in the documents (ADR-045, ADR-057): the CV and the Portfolio point to the website
 * and to each other in the same language, the Cover Letter to all three. The addresses are absolute, so they stay
 * clickable in the PDF.
 */
import { escapeHtml, type Language } from "./format";

/** Where the website is published; a PDF cannot use relative addresses. */
export const PUBLIC_SITE_ORIGIN = "https://huynhducluong.github.io";

export type DocumentWebLinksHost = "cv" | "portfolio" | "cover-letter";
type Target = "home" | "cv" | "portfolio";

const copy: Record<Language, Record<Target, string> & { label: string }> = {
  en: { label: "Web links", home: new URL(PUBLIC_SITE_ORIGIN).host, cv: "CV", portfolio: "Portfolio" },
  vi: { label: "Liên kết web", home: new URL(PUBLIC_SITE_ORIGIN).host, cv: "CV", portfolio: "Portfolio" },
};

const paths: Record<Target, string> = { home: "", cv: "cv/", portfolio: "portfolio/" };

const icons: Record<Target, string> = {
  home: '<circle cx="8" cy="8" r="6.25"/><path d="M1.75 8h12.5M8 1.75c2 1.7 2.75 3.9 2.75 6.25S10 12.55 8 14.25C6 12.55 5.25 10.35 5.25 8S6 3.45 8 1.75Z"/>',
  cv: '<path d="M3.5 1.75h6l3 3v9.5h-9zM9.25 2v3h3M5.75 8.25h4.5M5.75 11h4.5"/>',
  portfolio: '<path d="M1.75 3.5h4.5l1.5 1.75h6.5v8h-12.5z"/>',
};

const targets: Record<DocumentWebLinksHost, Target[]> = {
  cv: ["home", "portfolio"],
  portfolio: ["cv", "home"],
  "cover-letter": ["home", "cv", "portfolio"],
};

export const documentWebUrl = (target: Target, language: Language): string => {
  const url = new URL(`${import.meta.env.BASE_URL}${paths[target]}`, PUBLIC_SITE_ORIGIN);
  if (language === "vi") url.searchParams.set("lang", "vi");
  return url.href;
};

export const renderDocumentWebLinks = (host: DocumentWebLinksHost, language: Language): string => {
  const text = copy[language];
  const links = targets[host].map((target) =>
    `<a href="${escapeHtml(documentWebUrl(target, language))}"><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">${icons[target]}</svg><span>${escapeHtml(text[target])}</span></a>`,
  );
  // A <nav> on purpose: the documents' page rules for p, div and address do not reach it.
  return `<nav class="document-web-links" aria-label="${text.label}">${links.join('<span aria-hidden="true">·</span>')}</nav>`;
};

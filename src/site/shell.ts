import { escapeHtml, localize, profileName, type Language } from "../shared/format";
import { websiteNavigationLabels } from "../data/websiteNavigation";
import type { LocalizedText, Profile } from "../types/career";
import type { WebsiteContent } from "../types/website";
import { readableOnDarkSurface, resolveDocumentTheme } from "../themes/documentThemes";

const rootUrl = (path = ""): string =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;

export const readWebsiteLanguage = (fallback: Language = "en"): Language =>
  new URLSearchParams(window.location.search).get("lang") === "vi" ? "vi" : fallback;

export const withWebsiteLanguage = (url: string, language: Language): string => {
  const target = new URL(url, window.location.origin);
  if (language === "vi") target.searchParams.set("lang", "vi");
  else target.searchParams.delete("lang");
  return `${target.pathname}${target.search}${target.hash}`;
};

const shellCopy = {
  en: {
    skip: "Skip to content",
    home: "home",
    navigation: "Primary navigation",
    breadcrumb: "Breadcrumb",
    portfolio: "Portfolio PDF",
    language: "VI",
    languageLabel: "Chuyển sang tiếng Việt",
    adminLabel: "Open Career Hub Admin",
  },
  vi: {
    skip: "Đi đến nội dung chính",
    home: "trang chủ",
    navigation: "Điều hướng chính",
    breadcrumb: "Đường dẫn",
    portfolio: "Portfolio PDF",
    language: "EN",
    languageLabel: "Switch to English",
    adminLabel: "Mở trang quản trị Portfolio",
  },
} as const;

const localized = (value: Parameters<typeof localize>[0], language: Language): string =>
  localize(value, language) || localize(value, "en");

export const applyWebsiteTheme = (content: WebsiteContent): void => {
  const theme = resolveDocumentTheme(content.theme);
  document.documentElement.style.setProperty("--color-primary", theme.tokens.primary);
  document.documentElement.style.setProperty("--color-primary-dark", theme.tokens.primaryStrong);
  document.documentElement.style.setProperty("--color-primary-light", theme.tokens.surfaceMuted);
  document.documentElement.style.setProperty("--color-accent", theme.tokens.accent);
  document.documentElement.style.setProperty("--color-primary-on-dark", readableOnDarkSurface(theme.tokens.primary));
  document.documentElement.style.setProperty("--color-accent-on-dark", readableOnDarkSurface(theme.tokens.accent));
};

export const siteHeader = (profile: Profile, _content: WebsiteContent, active?: string, language: Language = "en"): string => {
  const text = shellCopy[language];
  return `
  <a class="skip-link" href="#main-content">${text.skip}</a>
  <header class="site-header page-header">
    <div class="container site-header__inner">
      <a class="site-logo" href="${withWebsiteLanguage(rootUrl(), language)}" aria-label="${escapeHtml(profileName(profile.name, language))} ${text.home}">HDL</a>
      <nav class="site-nav" aria-label="${text.navigation}">
        <ul class="site-nav__links">
          <li><a ${active === "projects" ? 'aria-current="page"' : ""} href="${withWebsiteLanguage(rootUrl("projects/"), language)}">${localized(websiteNavigationLabels.projects, language)}</a></li>
          <li><a ${active === "tools" ? 'aria-current="page"' : ""} href="${withWebsiteLanguage(rootUrl("tools/"), language)}">${localized(websiteNavigationLabels.automation, language)}</a></li>
          <li><a href="${withWebsiteLanguage(rootUrl("cv/"), language)}">CV</a></li>
          <li><a href="${withWebsiteLanguage(rootUrl("portfolio/"), language)}">${text.portfolio}</a></li>
        </ul>
        <a class="language-toggle" href="${withWebsiteLanguage(window.location.href, language === "en" ? "vi" : "en")}" aria-label="${text.languageLabel}">${text.language}</a>
      </nav>
    </div>
  </header>
`;
};

export const siteBreadcrumb = (
  section: "projects" | "tools",
  language: Language,
  current?: string | LocalizedText,
): string => {
  const text = shellCopy[language];
  const sectionLabel = localized(
    section === "projects" ? websiteNavigationLabels.projects : websiteNavigationLabels.automation,
    language,
  );
  const sectionUrl = withWebsiteLanguage(rootUrl(section === "projects" ? "projects/" : "tools/"), language);
  const currentLabel = current === undefined
    ? ""
    : typeof current === "string" ? escapeHtml(current) : localized(current, language);
  return `
    <nav class="site-breadcrumb" aria-label="${text.breadcrumb}">
      <ol>
        <li><a href="${withWebsiteLanguage(rootUrl(), language)}" aria-label="${text.home}">HDL</a></li>
        <li>${current === undefined
          ? `<span aria-current="page">${sectionLabel}</span>`
          : `<a href="${sectionUrl}">${sectionLabel}</a>`}</li>
        ${current === undefined ? "" : `<li><span aria-current="page">${currentLabel}</span></li>`}
      </ol>
    </nav>`;
};

export const siteFooter = (
  profile: Profile,
  content: WebsiteContent,
  language: Language = "en",
  { showAdmin = false }: { showAdmin?: boolean } = {},
): string => `
  <footer class="site-footer">
    <div class="container site-footer__inner">
      <p>© ${new Date().getFullYear()} ${escapeHtml(profileName(profile.name, language))}</p>
      <p>${localized(content.footerText, language)}</p>
      <a href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.email)}</a>
      ${showAdmin ? `<a class="site-footer__admin" href="${rootUrl("admin/")}" aria-label="${shellCopy[language].adminLabel}">Admin</a>` : ""}
    </div>
  </footer>
`;

export const projectUrl = (slug: string, language: Language = "en"): string =>
  withWebsiteLanguage(`${rootUrl("project/")}?id=${encodeURIComponent(slug)}`, language);

export const toolUrl = (slug: string, language: Language = "en"): string =>
  withWebsiteLanguage(`${rootUrl("tool/")}?id=${encodeURIComponent(slug)}`, language);

export const readSlug = (): string =>
  new URLSearchParams(window.location.search).get("id")?.trim() ?? "";

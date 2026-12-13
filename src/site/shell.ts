import { escapeHtml, localize, profileName, type Language } from "../shared/format";
import { websiteNavigationLabels } from "../data/websiteNavigation";
import type { LocalizedText, Profile } from "../types/career";
import type { WebsiteContent } from "../types/website";
import { readableOnDarkSurface, resolveDocumentTheme } from "../themes/documentThemes";
import type { PageContext } from "./pageModel";
import { updateWebsiteFavicon } from "./favicon";
import { headerLogo } from "./logo";
import { detailPath, isWebsitePreviewUrl, normalizeDetailSlug, type DetailKind } from "./publicDetails";

export const rootUrl = (path = "", baseUrl = import.meta.env.BASE_URL): string =>
  `${baseUrl}${path.replace(/^\/+/, "")}`;

export const readWebsiteLanguage = (fallback: Language = "en"): Language =>
  new URLSearchParams(window.location.search).get("lang") === "vi" ? "vi" : fallback;

export const withWebsiteLanguage = (
  url: string,
  language: Language,
  currentUrl?: string,
): string => {
  const resolvedCurrentUrl = currentUrl ?? window.location.href ?? window.location.origin;
  const target = new URL(url, new URL(resolvedCurrentUrl).origin);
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

export const siteLogoLabel = (name: LocalizedText, language: Language): string =>
  `${profileName(name, language)} ${shellCopy[language].home}`;

const localized = (value: Parameters<typeof localize>[0], language: Language): string =>
  localize(value, language) || localize(value, "en");

export const websiteThemeVars = (content: WebsiteContent): Record<string, string> => {
  const theme = resolveDocumentTheme(content.theme);
  return {
    "--color-primary": theme.tokens.primary,
    "--color-primary-dark": theme.tokens.primaryStrong,
    "--color-primary-light": theme.tokens.surfaceMuted,
    "--color-accent": theme.tokens.accent,
    "--color-primary-on-dark": readableOnDarkSurface(theme.tokens.primary),
    "--color-accent-on-dark": readableOnDarkSurface(theme.tokens.accent),
  };
};

export const applyWebsiteThemeVars = (themeVars: Record<string, string>): void => {
  Object.entries(themeVars).forEach(([name, value]) => {
    document.documentElement.style.setProperty(name, value);
  });
  if (themeVars["--color-primary"]) updateWebsiteFavicon(themeVars["--color-primary"]);
};

export const applyWebsiteTheme = (content: WebsiteContent): void => {
  applyWebsiteThemeVars(websiteThemeVars(content));
};

export const siteHeader = (
  profile: Profile,
  _content: WebsiteContent,
  active?: string,
  language: Language = "en",
  context?: PageContext,
  { showLanguageToggle = true }: { showLanguageToggle?: boolean } = {},
): string => {
  const text = shellCopy[language];
  const baseUrl = context?.baseUrl ?? import.meta.env.BASE_URL;
  const currentUrl = context?.currentUrl ?? window.location.href;
  return `
  <a class="skip-link" href="#main-content">${text.skip}</a>
  <header class="site-header page-header">
    <div class="container site-header__inner">
      <a class="site-logo" href="${escapeHtml(withWebsiteLanguage(rootUrl("", baseUrl), language, currentUrl))}" aria-label="${escapeHtml(siteLogoLabel(profile.name, language))}">${headerLogo}</a>
      <nav class="site-nav" aria-label="${text.navigation}">
        <ul class="site-nav__links">
          <li><a ${active === "projects" ? 'aria-current="page"' : ""} href="${withWebsiteLanguage(rootUrl("projects/", baseUrl), language, currentUrl)}">${localized(websiteNavigationLabels.projects, language)}</a></li>
          <li><a ${active === "tools" ? 'aria-current="page"' : ""} href="${withWebsiteLanguage(rootUrl("tools/", baseUrl), language, currentUrl)}">${localized(websiteNavigationLabels.automation, language)}</a></li>
          <li><a href="${withWebsiteLanguage(rootUrl("cv/", baseUrl), language, currentUrl)}">CV</a></li>
          <li><a href="${withWebsiteLanguage(rootUrl("portfolio/", baseUrl), language, currentUrl)}">${text.portfolio}</a></li>
        </ul>
        ${showLanguageToggle ? `<a class="language-toggle" href="${withWebsiteLanguage(currentUrl, language === "en" ? "vi" : "en", currentUrl)}" aria-label="${text.languageLabel}">${text.language}</a>` : ""}
      </nav>
    </div>
  </header>
`;
};

export const siteBreadcrumb = (
  section: "projects" | "tools",
  language: Language,
  current?: string | LocalizedText,
  context?: PageContext,
): string => {
  const text = shellCopy[language];
  const baseUrl = context?.baseUrl ?? import.meta.env.BASE_URL;
  const currentUrl = context?.currentUrl ?? window.location.href;
  const sectionLabel = localized(
    section === "projects" ? websiteNavigationLabels.projects : websiteNavigationLabels.automation,
    language,
  );
  const sectionUrl = withWebsiteLanguage(rootUrl(section === "projects" ? "projects/" : "tools/", baseUrl), language, currentUrl);
  const currentLabel = current === undefined
    ? ""
    : typeof current === "string" ? escapeHtml(current) : localized(current, language);
  return `
    <nav class="site-breadcrumb" aria-label="${text.breadcrumb}">
      <ol>
        <li><a href="${withWebsiteLanguage(rootUrl("", baseUrl), language, currentUrl)}" aria-label="${text.home}">HDL</a></li>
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
  { showAdmin = false, context }: { showAdmin?: boolean; context?: PageContext } = {},
): string => {
  const baseUrl = context?.baseUrl ?? import.meta.env.BASE_URL;
  return `
  <footer class="site-footer">
    <div class="container site-footer__inner">
      <p>© ${new Date().getFullYear()} ${escapeHtml(profileName(profile.name, language))}</p>
      <p>${localized(content.footerText, language)}</p>
      <a href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.email)}</a>
      ${showAdmin ? `<a class="site-footer__admin" href="${rootUrl("admin/", baseUrl)}" aria-label="${shellCopy[language].adminLabel}">Admin</a>` : ""}
    </div>
  </footer>
`;
};

const websiteDetailUrl = (kind: DetailKind, slug: string, language: Language, context?: PageContext): string => {
  const baseUrl = context?.baseUrl ?? import.meta.env.BASE_URL;
  const currentUrl = context?.currentUrl ?? window.location.href ?? window.location.origin;
  const safeSlug = normalizeDetailSlug(slug);
  const target = safeSlug && !isWebsitePreviewUrl(new URL(currentUrl))
    ? detailPath(kind, safeSlug, baseUrl)
    : `${baseUrl}${kind}/?id=${encodeURIComponent(slug)}`;
  return withWebsiteLanguage(target, language, currentUrl);
};

export const projectUrl = (slug: string, language: Language = "en", context?: PageContext): string =>
  websiteDetailUrl("project", slug, language, context);

export const toolUrl = (slug: string, language: Language = "en", context?: PageContext): string =>
  websiteDetailUrl("tool", slug, language, context);

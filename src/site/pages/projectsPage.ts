import { localize, profileName, type Language } from "../../shared/format";
import { renderProjectCard } from "../renderers";
import { siteBreadcrumb, siteFooter, siteHeader, websiteThemeVars } from "../shell";
import type { PageContext, PageModel } from "../pageModel";
import type { WebsiteRuntimeData } from "../../types/website";
import { isWebsiteVisible } from "../publicDetails";

const emptyCopy = {
  en: "No projects are included in this Website view.",
  vi: "Chưa có dự án nào được chọn cho trang Website này.",
} as const;

const localized = (value: Parameters<typeof localize>[0], language: Language): string =>
  localize(value, language) || localize(value, "en");

export const buildProjectsPage = (
  data: WebsiteRuntimeData,
  language: Language,
  context: PageContext,
): PageModel => {
  const profile = data.professional.profile;
  const projects = data.projects
    .filter(isWebsiteVisible)
    .sort((left, right) => left.displayOrder - right.displayOrder);
  const cards = projects.length
    ? `<div class="listing-grid">${projects.map((item, index) => renderProjectCard(item, language, index, context)).join("")}</div>`
    : `<p class="status-message">${emptyCopy[language]}</p>`;
  const page = data.content.projectsPage;
  return {
    html: `${siteHeader(profile, data.content, "projects", language, context)}<main id="main-content"><section class="page-hero"><div class="container">${siteBreadcrumb("projects", language, undefined, context)}<p class="section-kicker">${localized(page.kicker, language)}</p><h1>${localized(page.title, language)}</h1><p>${localized(page.description, language)}</p></div></section><section class="section"><div class="container">${cards}</div></section></main>${siteFooter(profile, data.content, language, { context })}`,
    title: `${page.title[language] || page.title.en} | ${profileName(profile.name, language)}`,
    description: page.description[language] || page.description.en || "Published infrastructure BIM projects by Huynh Duc Luong.",
    lang: language,
    themeVars: websiteThemeVars(data.content),
    status: "ok",
  };
};

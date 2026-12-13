import { escapeHtml, localize, profileName, type Language } from "../../shared/format";
import { renderMedia, renderMediaFigure, renderTags } from "../renderers";
import { siteBreadcrumb, siteFooter, siteHeader, websiteThemeVars } from "../shell";
import type { PageContext, PageModel } from "../pageModel";
import type { WebsiteRuntimeData } from "../../types/website";

const copy = {
  en: { unavailable: "This tool is unavailable.", unavailableNote: "It may not be part of the latest website release.", watch: "Watch tool video", problem: "Problem", problemTitle: "Why it was built", solution: "Solution", solutionTitle: "How it works", benefit: "Benefit", benefitTitle: "Delivery impact", gallery: "Tool gallery" },
  vi: { unavailable: "Công cụ này hiện không khả dụng.", unavailableNote: "Công cụ có thể chưa nằm trong bản phát hành Website mới nhất.", watch: "Xem video công cụ", problem: "Bài toán", problemTitle: "Lý do công cụ được xây dựng", solution: "Giải pháp", solutionTitle: "Cách công cụ hoạt động", benefit: "Lợi ích", benefitTitle: "Hiệu quả triển khai", gallery: "Hình ảnh công cụ" },
} as const;

const localized = (value: Parameters<typeof localize>[0], language: Language): string =>
  localize(value, language) || localize(value, "en");

export const buildToolPage = (
  release: WebsiteRuntimeData,
  language: Language,
  context: PageContext,
  slug = "",
): PageModel => {
  const profile = release.professional.profile;
  const tool = release.tools.find((item) => item.slug === slug) ?? null;
  const text = copy[language];
  if (!tool) {
    return {
      html: `${siteHeader(profile, release.content, "tools", language, context)}<main id="main-content"><section class="page-hero"><div class="container"><p class="section-kicker">404</p><h1>${text.unavailable}</h1><p>${text.unavailableNote}</p></div></section></main>${siteFooter(profile, release.content, language, { context })}`,
      title: "BIM Automation Tool | Huynh Duc Luong",
      description: "BIM automation tool by Huynh Duc Luong.",
      lang: language,
      themeVars: websiteThemeVars(release.content),
      status: "not-found",
    };
  }
  return {
    html: `${siteHeader(profile, release.content, "tools", language, context)}<main id="main-content"><article><header class="detail-hero"><div class="container detail-hero__grid"><div>${siteBreadcrumb("tools", language, tool.name, context)}<p class="section-kicker">${localized(release.content.toolsPage.kicker, language)}</p><h1>${escapeHtml(tool.name)}</h1><p class="detail-hero__summary">${localized(tool.solution, language)}</p><ul class="tag-list">${renderTags(tool.technologies)}</ul>${tool.youtubeUrl ? `<div class="detail-hero__actions"><a class="button" href="${escapeHtml(tool.youtubeUrl)}" target="_blank" rel="noopener noreferrer">${text.watch}</a></div>` : ""}</div>${renderMedia(tool.images[0], language, "detail-hero__image")}</div></header><div class="container detail-body"><section><p class="section-kicker">${text.problem}</p><h2>${text.problemTitle}</h2><p>${localized(tool.problem, language)}</p></section><section><p class="section-kicker">${text.solution}</p><h2>${text.solutionTitle}</h2><p>${localized(tool.solution, language)}</p></section>${tool.benefit ? `<section><p class="section-kicker">${text.benefit}</p><h2>${text.benefitTitle}</h2><p>${localized(tool.benefit, language)}</p></section>` : ""}${tool.images.length > 1 ? `<section class="detail-gallery-section"><p class="section-kicker">${text.gallery}</p><div class="detail-gallery">${tool.images.slice(1).map((media) => renderMediaFigure(media, language)).join("")}</div></section>` : ""}</div></article></main>${siteFooter(profile, release.content, language, { context })}`,
    title: `${tool.name} | ${profileName(profile.name, language)}`,
    description: tool.solution[language] || tool.solution.en || "BIM automation tool by Huynh Duc Luong.",
    lang: language,
    themeVars: websiteThemeVars(release.content),
    status: "ok",
  };
};

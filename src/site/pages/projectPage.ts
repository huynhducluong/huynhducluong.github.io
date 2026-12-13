import { escapeHtml, localize, profileName, type Language } from "../../shared/format";
import { renderMedia, renderMediaFigure, renderTags } from "../renderers";
import { rootUrl, siteBreadcrumb, siteFooter, siteHeader, websiteThemeVars, withWebsiteLanguage } from "../shell";
import type { PageContext, PageModel } from "../pageModel";
import type { WebsiteRuntimeData } from "../../types/website";

const copy = {
  en: { unavailable: "This project is unavailable.", unavailableNote: "It may not be part of the latest website release.", back: "Back to projects", watch: "Watch project video", contribution: "Contribution", responsibilities: "Responsibilities and delivery", responsibilityFallback: "Detailed contribution information will be added after verification.", challenge: "Challenge", challengeTitle: "Project context", approach: "Approach", approachTitle: "BIM approach", outcome: "Outcome", outcomeTitle: "Delivery result", gallery: "Project gallery" },
  vi: { unavailable: "Dự án này hiện không khả dụng.", unavailableNote: "Dự án có thể chưa nằm trong bản phát hành Website mới nhất.", back: "Quay lại danh sách dự án", watch: "Xem video dự án", contribution: "Đóng góp", responsibilities: "Trách nhiệm và phạm vi thực hiện", responsibilityFallback: "Thông tin đóng góp chi tiết sẽ được bổ sung sau khi xác minh.", challenge: "Thách thức", challengeTitle: "Bối cảnh dự án", approach: "Phương pháp", approachTitle: "Phương pháp BIM", outcome: "Kết quả", outcomeTitle: "Kết quả triển khai", gallery: "Hình ảnh dự án" },
} as const;

const localized = (value: Parameters<typeof localize>[0], language: Language): string =>
  localize(value, language) || localize(value, "en");

export const buildProjectPage = (
  release: WebsiteRuntimeData,
  language: Language,
  context: PageContext,
  slug = "",
): PageModel => {
  const profile = release.professional.profile;
  const project = release.projects.find((item) => item.slug === slug) ?? null;
  const text = copy[language];
  const shellStart = siteHeader(profile, release.content, "projects", language, context);
  const shellEnd = siteFooter(profile, release.content, language, { context });
  if (!project) {
    return {
      html: `${shellStart}<main id="main-content"><section class="page-hero"><div class="container"><p class="section-kicker">404</p><h1>${text.unavailable}</h1><p>${text.unavailableNote}</p><a class="button" href="${withWebsiteLanguage(rootUrl("projects/", context.baseUrl), language, context.currentUrl)}">${text.back}</a></div></section></main>${shellEnd}`,
      title: `${text.unavailable} | ${profileName(profile.name, language)}`,
      description: "Infrastructure BIM project case study by Huynh Duc Luong.",
      lang: language,
      themeVars: websiteThemeVars(release.content),
      status: "not-found",
    };
  }
  const body = `
    <article>
      <header class="detail-hero"><div class="container detail-hero__grid"><div>${siteBreadcrumb("projects", language, project.name, context)}<p class="section-kicker">${localized(project.location, language)}</p><h1>${localized(project.name, language)}</h1>${project.role ? `<p class="detail-hero__role">${localized(project.role, language)}</p>` : ""}${project.summary ? `<p class="detail-hero__summary">${localized(project.summary, language)}</p>` : ""}<ul class="tag-list">${renderTags(project.technologies)}</ul>${project.youtubeUrl ? `<div class="detail-hero__actions"><a class="button" href="${escapeHtml(project.youtubeUrl)}" target="_blank" rel="noopener noreferrer">${text.watch}</a></div>` : ""}</div>${renderMedia(project.images[0], language, "detail-hero__image")}</div></header>
      <div class="container detail-body">
        <section><p class="section-kicker">${text.contribution}</p><h2>${text.responsibilities}</h2>${project.responsibilities.length ? `<ul class="detail-list">${project.responsibilities.map((point) => `<li>${localized(point.text, language)}</li>`).join("")}</ul>` : `<p>${text.responsibilityFallback}</p>`}</section>
        ${project.challenge ? `<section><p class="section-kicker">${text.challenge}</p><h2>${text.challengeTitle}</h2><p>${localized(project.challenge, language)}</p></section>` : ""}
        ${project.approach ? `<section><p class="section-kicker">${text.approach}</p><h2>${text.approachTitle}</h2><p>${localized(project.approach, language)}</p></section>` : ""}
        ${project.outcome ? `<section><p class="section-kicker">${text.outcome}</p><h2>${text.outcomeTitle}</h2><p>${localized(project.outcome, language)}</p></section>` : ""}
        ${project.images.length > 1 ? `<section class="detail-gallery-section"><p class="section-kicker">${text.gallery}</p><div class="detail-gallery">${project.images.slice(1).map((media) => renderMediaFigure(media, language)).join("")}</div></section>` : ""}
      </div>
    </article>`;
  return {
    html: `${shellStart}<main id="main-content">${body}</main>${shellEnd}`,
    title: `${project.name[language] || project.name.en} | ${profileName(profile.name, language)}`,
    description: project.summary?.[language] || project.summary?.en || "Infrastructure BIM project case study by Huynh Duc Luong.",
    lang: language,
    themeVars: websiteThemeVars(release.content),
    status: "ok",
  };
};

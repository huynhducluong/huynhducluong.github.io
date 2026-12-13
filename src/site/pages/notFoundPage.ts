import { escapeHtml, localize } from "../../shared/format";
import { websiteNavigationLabels } from "../../data/websiteNavigation";
import type { WebsiteRuntimeData } from "../../types/website";
import type { PageContext, PageModel } from "../pageModel";
import { rootUrl, siteFooter, siteHeader, websiteThemeVars } from "../shell";

const copy = {
  title: { en: "Page not found", vi: "Không tìm thấy trang" },
  description: { en: "This address may be incorrect or outdated.", vi: "Địa chỉ này có thể sai hoặc đã cũ." },
  home: { en: "Home", vi: "Trang chủ" },
  breadcrumb: { en: "Breadcrumb", vi: "Đường dẫn" },
  recovery: { en: "Continue to", vi: "Đi tiếp đến" },
} as const;

export const buildNotFoundPage = (data: WebsiteRuntimeData, context: PageContext): PageModel => {
  const { content, professional: { profile } } = data;
  const homeUrl = escapeHtml(rootUrl("", context.baseUrl));
  const links = [
    ["", copy.home, "button"],
    ["projects/", websiteNavigationLabels.projects, "button button--secondary"],
    ["tools/", websiteNavigationLabels.automation, "button button--secondary"],
  ] as const;
  const recoveryLinks = links.map(([path, text, className]) =>
    `<a class="${className}" href="${escapeHtml(rootUrl(path, context.baseUrl))}"><span><span lang="en">${localize(text, "en")}</span><br><span lang="vi">${localize(text, "vi")}</span></span></a>`,
  ).join("");

  return {
    html: `${siteHeader(profile, content, undefined, "en", context, { showLanguageToggle: false })}
    <main id="main-content">
      <section class="page-hero">
        <div class="container">
          <nav class="site-breadcrumb" aria-label="${localize(copy.breadcrumb, "en")} / ${localize(copy.breadcrumb, "vi")}">
            <ol><li><a href="${homeUrl}" aria-label="${localize(copy.home, "en")} / ${localize(copy.home, "vi")}">HDL</a></li><li><span aria-current="page">404</span></li></ol>
          </nav>
          <h1 lang="en">${localize(copy.title, "en")}</h1>
          <p lang="vi"><strong>${localize(copy.title, "vi")}</strong></p>
          <p><span lang="en">${localize(copy.description, "en")}</span><br><span lang="vi">${localize(copy.description, "vi")}</span></p>
          <nav class="detail-hero__actions" aria-label="${localize(copy.recovery, "en")} / ${localize(copy.recovery, "vi")}">${recoveryLinks}</nav>
        </div>
      </section>
    </main>
    ${siteFooter(profile, content, "en", { context })}`,
    title: copy.title.en,
    description: copy.description.en,
    lang: "en",
    themeVars: websiteThemeVars(content),
    status: "not-found",
  };
};

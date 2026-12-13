import { websiteNavigationItems } from "../../data/websiteNavigation";
import {
  escapeHtml,
  formatDate,
  formatPhone,
  localize,
  phoneHref,
  type Language,
} from "../../shared/format";
import type { WebsiteRuntimeData } from "../../types/website";
import { homeBlueprintLabels } from "../homeBlueprintLabels";
import { heroStack, renderHero } from "../homeHero";
import { headerLogo } from "../logo";
import { projectChips, renderProjectFilter, renderProjectSheet } from "../homeProjects";
import { renderHomeToolCard, renderTags } from "../renderers";
import { rootUrl, siteFooter, siteLogoLabel, websiteThemeVars, withWebsiteLanguage } from "../shell";
import type { PageContext, PageModel } from "../pageModel";

const copy = {
  en: {
    skip: "Skip to content", primaryNavigation: "Primary navigation", professionalOverview: "Professional overview", eyebrow: "BIM · Infrastructure · Automation", viewProjects: "View projects", viewCv: "View CV", viewPortfolio: "Portfolio PDF", allProjects: "Explore all published projects", allTools: "Explore all published tools", contact: "Contact me", location: "Based in", focus: "Professional focus", specialization: "Specialization", specializationValue: "Infrastructure BIM", expertiseKicker: "Core expertise", expertiseTitle: "A practical combination of BIM coordination and automation.", experienceKicker: "Experience", experienceTitle: "Coordinating models, information and delivery workflows.", present: "Present", projectsKicker: "Selected work", projectsTitle: "Infrastructure projects developed around clear BIM outcomes.", project: "Project", automationKicker: "Automation", automationTitle: "Tools built to remove repetitive work from project delivery.", problem: "Problem", solution: "Solution", technologies: "Technologies", contactKicker: "Let’s work together", contactTitle: "Have an infrastructure or BIM automation challenge?", email: "Send an email", phone: "Call me", languageLabel: "Chuyển sang tiếng Việt",
  },
  vi: {
    skip: "Đi đến nội dung chính", primaryNavigation: "Điều hướng chính", professionalOverview: "Tổng quan chuyên môn", eyebrow: "BIM · Hạ tầng · Tự động hóa", viewProjects: "Xem dự án", viewCv: "Xem CV", viewPortfolio: "Portfolio PDF", allProjects: "Xem tất cả dự án đã xuất bản", allTools: "Xem tất cả công cụ đã xuất bản", contact: "Liên hệ", location: "Địa điểm", focus: "Định hướng chuyên môn", specialization: "Chuyên ngành", specializationValue: "BIM hạ tầng", expertiseKicker: "Năng lực cốt lõi", expertiseTitle: "Kết hợp thực tiễn giữa điều phối BIM và tự động hóa.", experienceKicker: "Kinh nghiệm", experienceTitle: "Điều phối mô hình, thông tin và quy trình bàn giao.", present: "Hiện tại", projectsKicker: "Dự án tiêu biểu", projectsTitle: "Các dự án hạ tầng hướng đến kết quả BIM rõ ràng.", project: "Dự án", automationKicker: "Tự động hóa", automationTitle: "Công cụ giúp loại bỏ công việc lặp lại trong quá trình triển khai dự án.", problem: "Vấn đề", solution: "Giải pháp", technologies: "Công nghệ", contactKicker: "Cùng hợp tác", contactTitle: "Bạn có bài toán về hạ tầng hoặc tự động hóa BIM?", email: "Gửi email", phone: "Gọi cho tôi", languageLabel: "Switch to English",
  },
} as const;

export const buildHomePage = (
  data: WebsiteRuntimeData,
  language: Language,
  context: PageContext,
): PageModel => {
  const { content, professional, projects: publicProjects, tools: publicTools } = data;
  const { profile, experiences, skillGroups } = professional;
  const baseText = copy[language];
  const blueprint = homeBlueprintLabels(language);
  const text = {
    ...baseText,
    eyebrow: localize(content.heroEyebrow, language),
    specializationValue: localize(content.specialization, language),
    expertiseTitle: localize(content.expertiseTitle, language),
    experienceTitle: localize(content.experienceTitle, language),
    projectsTitle: localize(content.projectsTitle, language),
    automationTitle: localize(content.automationTitle, language),
    contactKicker: localize(content.contactKicker, language),
    contactTitle: localize(content.contactTitle, language),
  };
  const sortedProjects = publicProjects
    .filter((project) => project.featured)
    .sort((first, second) => first.displayOrder - second.displayOrder);
  const sortedTools = publicTools
    .filter((tool) => tool.featured)
    .sort((first, second) => first.displayOrder - second.displayOrder);
  const homeSkills = skillGroups.flatMap((group) => group.items);
  const navigationLinks = websiteNavigationItems
    .filter((item) => content.sections[item.section])
    .map((item) => `<li><a href="${item.href}">${localize(item.label, language)}</a></li>`)
    .join("");

  const html = `
    <a class="skip-link" href="#main-content">${text.skip}</a>

    <header class="site-header">
      <div class="container site-header__inner">
        <a class="site-logo" href="#top" aria-label="${escapeHtml(siteLogoLabel(profile.name, language))}">${headerLogo}</a>

        <nav class="site-nav" aria-label="${text.primaryNavigation}">
          <ul class="site-nav__links">
            ${navigationLinks}
          </ul>

          <button
            class="language-toggle"
            type="button"
            aria-label="${text.languageLabel}"
            data-language-toggle
          >
            ${language === "en" ? "VI" : "EN"}
          </button>

        </nav>
      </div>
    </header>

    <main id="main-content">
      ${renderHero({
        language,
        profile,
        heroPhoto: context.heroPhoto,
        eyebrow: text.eyebrow,
        tagline: content.heroTagline,
        overviewLabel: text.professionalOverview,
        stack: heroStack(
          sortedProjects.map((project) => project.technologies),
          sortedTools.map((tool) => tool.technologies),
        ),
        actions: {
          projects: "#projects",
          cv: withWebsiteLanguage(rootUrl("cv/", context.baseUrl), language, context.currentUrl),
          portfolio: withWebsiteLanguage(rootUrl("portfolio/", context.baseUrl), language, context.currentUrl),
          contact: `mailto:${escapeHtml(profile.email)}`,
        },
        actionLabels: { projects: text.viewProjects, cv: text.viewCv, portfolio: text.viewPortfolio, contact: text.contact },
      })}

      <section id="expertise" class="section"${content.sections.expertise ? "" : " hidden"}>
        <div class="container">
          <div class="section-heading">
            <p class="section-kicker">${text.expertiseKicker}</p>
            <h2 class="section-title">${text.expertiseTitle}</h2>
          </div>

          <div class="expertise-grid">
            ${homeSkills
              .map(
                (skill, index) => `
                  <article class="expertise-card">
                    <span class="expertise-card__number">${blueprint.expertiseItem(index)}</span>
                    <h3 class="expertise-card__title">${localize(skill.label, language)}</h3>
                  </article>
                `,
              )
              .join("")}
          </div>
        </div>
      </section>

      <section id="experience" class="section section--muted"${content.sections.experience ? "" : " hidden"}>
        <div class="container">
          <div class="section-heading">
            <p class="section-kicker">${text.experienceKicker}</p>
            <h2 class="section-title">${text.experienceTitle}</h2>
          </div>

          <div class="timeline">
            ${experiences
              .map(
                (experience) => `
                  <article class="timeline-card">
                    <div>
                      <p class="timeline-card__period">
                        ${formatDate(experience.startDate, language)} —
                        ${experience.endDate ? formatDate(experience.endDate, language) : text.present}
                      </p>
                      <p class="timeline-card__company">${escapeHtml(experience.company)}</p>
                    </div>
                    <div>
                      <h3 class="timeline-card__title">${localize(experience.position, language)}</h3>
                      <p class="timeline-card__location">${localize(experience.location, language)}</p>
                      <ul class="responsibility-list">
                        ${experience.responsibilities
                          .map((item) => `<li>${localize(item.text, language)}</li>`)
                          .join("")}
                      </ul>
                      <ul class="tag-list" aria-label="${text.technologies}">
                        ${renderTags(experience.technologies)}
                      </ul>
                    </div>
                  </article>
                `,
              )
              .join("")}
          </div>
        </div>
      </section>

      <section id="projects" class="section"${content.sections.projects ? "" : " hidden"}>
        <div class="container">
          <div class="section-heading">
            <p class="section-kicker">${text.projectsKicker}</p>
            <h2 class="section-title">${text.projectsTitle}</h2>
          </div>

          ${renderProjectFilter(projectChips(sortedProjects.map((project) => project.technologies)), language, sortedProjects.length)}
          <div class="project-grid">
            ${sortedProjects.map((project, index) => renderProjectSheet(project, index, language, context)).join("")}
          </div>
          <a class="section-more" href="${withWebsiteLanguage(rootUrl("projects/", context.baseUrl), language, context.currentUrl)}">${text.allProjects} →</a>
        </div>
      </section>

      <section id="automation" class="section section--muted"${content.sections.automation ? "" : " hidden"}>
        <div class="container">
          <div class="section-heading">
            <p class="section-kicker">${text.automationKicker}</p>
            <h2 class="section-title">${text.automationTitle}</h2>
          </div>

          <div class="tool-grid">
            ${sortedTools
              .map((tool, index) => renderHomeToolCard(tool, language, index, text, context))
              .join("")}
          </div>
          <a class="section-more" href="${withWebsiteLanguage(rootUrl("tools/", context.baseUrl), language, context.currentUrl)}">${text.allTools} →</a>
        </div>
      </section>

      <section id="contact" class="section contact"${content.sections.contact ? "" : " hidden"}>
        <div class="container contact__inner">
          <span class="contact__label">${blueprint.contactFrame}</span>
          <div>
            <p class="section-kicker">${text.contactKicker}</p>
            <h2 class="contact__title">${text.contactTitle}</h2>
          </div>
          <div class="contact__links">
            <a class="button" href="mailto:${escapeHtml(profile.email)}">${text.email}</a>
            <a class="button button--secondary" href="tel:${escapeHtml(phoneHref(profile.phone))}" aria-label="${text.phone}">${escapeHtml(formatPhone(profile.phone))}</a>
          </div>
        </div>
      </section>
    </main>

    ${siteFooter(profile, content, language, { showAdmin: true, context })}
  `;

  return {
    html,
    title: content.seoTitle[language] || content.seoTitle.en,
    description: content.seoDescription[language] || content.seoDescription.en,
    lang: language,
    themeVars: websiteThemeVars(content),
    status: "ok",
  };
};

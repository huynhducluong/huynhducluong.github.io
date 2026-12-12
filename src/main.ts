import "./styles/reset.css";
import "./styles/tokens.css";
import "./styles/global.css";
import "./styles/home.css";

import { getAdminAccess } from "./admin/auth";
import { websiteNavigationItems } from "./data/websiteNavigation";
import { loadPublishedWebsiteRelease, loadWebsiteDraftData } from "./services/websiteRepository";
import type { WebsiteRuntimeData } from "./types/website";
import { createPreviewReceiver } from "./shared/previewProtocol";
import { loadPublicData, renderLoadState } from "./shared/loadState";
import {
  escapeHtml,
  formatDate,
  formatPhone,
  localize,
  phoneHref,
  profileName,
  type Language,
} from "./shared/format";
import { heroStack, renderHero } from "./site/homeHero";
import { bindProjectFilter, projectChips, renderProjectFilter, renderProjectSheet } from "./site/homeProjects";
import { renderTags } from "./site/renderers";
import { applyWebsiteTheme, readWebsiteLanguage, withWebsiteLanguage } from "./site/shell";
import { watchHeaderScroll } from "./site/stickyHeader";

document.body.classList.add("home-page");
const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("App container was not found.");
}

const syncHeader = watchHeaderScroll(app, window);

const copy = {
  en: {
    skip: "Skip to content",
    primaryNavigation: "Primary navigation",
    adminLabel: "Open Career Hub Admin",
    professionalOverview: "Professional overview",
    eyebrow: "BIM · Infrastructure · Automation",
    viewProjects: "View projects",
    viewCv: "View CV",
    viewPortfolio: "Portfolio PDF",
    allProjects: "Explore all published projects",
    allTools: "Explore all published tools",
    contact: "Contact me",
    location: "Based in",
    focus: "Professional focus",
    specialization: "Specialization",
    specializationValue: "Infrastructure BIM",
    expertiseKicker: "Core expertise",
    expertiseItem: "ITEM",
    expertiseTitle: "A practical combination of BIM coordination and automation.",
    experienceKicker: "Experience",
    experienceTitle: "Coordinating models, information and delivery workflows.",
    present: "Present",
    projectsKicker: "Selected work",
    projectsTitle: "Infrastructure projects developed around clear BIM outcomes.",
    project: "Project",
    automationKicker: "Automation",
    automationTool: "TOOL",
    automationTitle: "Tools built to remove repetitive work from project delivery.",
    problem: "Problem",
    solution: "Solution",
    technologies: "Technologies",
    contactKicker: "Let’s work together",
    contactFrame: "CONTACT",
    contactTitle: "Have an infrastructure or BIM automation challenge?",
    email: "Send an email",
    phone: "Call me",
    footer: "BIM coordination · Infrastructure · Automation",
    languageLabel: "Chuyển sang tiếng Việt",
  },
  vi: {
    skip: "Đi đến nội dung chính",
    primaryNavigation: "Điều hướng chính",
    adminLabel: "Mở trang quản trị Portfolio",
    professionalOverview: "Tổng quan chuyên môn",
    eyebrow: "BIM · Hạ tầng · Tự động hóa",
    viewProjects: "Xem dự án",
    viewCv: "Xem CV",
    viewPortfolio: "Portfolio PDF",
    allProjects: "Xem tất cả dự án đã xuất bản",
    allTools: "Xem tất cả công cụ đã xuất bản",
    contact: "Liên hệ",
    location: "Địa điểm",
    focus: "Định hướng chuyên môn",
    specialization: "Chuyên ngành",
    specializationValue: "BIM hạ tầng",
    expertiseKicker: "Năng lực cốt lõi",
    expertiseItem: "MỤC",
    expertiseTitle: "Kết hợp thực tiễn giữa điều phối BIM và tự động hóa.",
    experienceKicker: "Kinh nghiệm",
    experienceTitle: "Điều phối mô hình, thông tin và quy trình bàn giao.",
    present: "Hiện tại",
    projectsKicker: "Dự án tiêu biểu",
    projectsTitle: "Các dự án hạ tầng hướng đến kết quả BIM rõ ràng.",
    project: "Dự án",
    automationKicker: "Tự động hóa",
    automationTool: "CÔNG CỤ",
    automationTitle: "Công cụ giúp loại bỏ công việc lặp lại trong quá trình triển khai dự án.",
    problem: "Vấn đề",
    solution: "Giải pháp",
    technologies: "Công nghệ",
    contactKicker: "Cùng hợp tác",
    contactFrame: "LIÊN HỆ",
    contactTitle: "Bạn có bài toán về hạ tầng hoặc tự động hóa BIM?",
    email: "Gửi email",
    phone: "Gọi cho tôi",
    footer: "Điều phối BIM · Hạ tầng · Tự động hóa",
    languageLabel: "Switch to English",
  },
} as const;

let websiteData: WebsiteRuntimeData | null = null;
let currentLanguage: Language = "en";
type WebsitePreviewData = WebsiteRuntimeData & { previewLanguage?: Language };

const renderPage = (language: Language): void => {
  if (!websiteData) {
    app.innerHTML = '<main class="website-load-state"><h1>Loading website…</h1></main>';
    return;
  }
  const { content, professional, projects: publicProjects, tools: publicTools } = websiteData;
  const { profile, experiences, skillGroups } = professional;
  const baseText = copy[language];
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
    footer: localize(content.footerText, language),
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

  document.documentElement.lang = language;
  document.title = localize(content.seoTitle, language);
  let description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (!description) {
    description = document.createElement("meta");
    description.name = "description";
    document.head.append(description);
  }
  description.content = localize(content.seoDescription, language);
  applyWebsiteTheme(content);

  app.innerHTML = `
    <a class="skip-link" href="#main-content">${text.skip}</a>

    <header class="site-header">
      <div class="container site-header__inner">
        <a class="site-logo" href="#top" aria-label="${escapeHtml(profileName(profile.name, language))}">
          HDL
        </a>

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
        eyebrow: text.eyebrow,
        overviewLabel: text.professionalOverview,
        stack: heroStack([...sortedProjects, ...sortedTools].map((item) => item.technologies)),
        actions: {
          projects: "#projects",
          cv: withWebsiteLanguage(`${import.meta.env.BASE_URL}cv/`, language),
          portfolio: withWebsiteLanguage(`${import.meta.env.BASE_URL}portfolio/`, language),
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
                    <span class="expertise-card__number">${text.expertiseItem} ${String(index + 1).padStart(2, "0")}</span>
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
            ${sortedProjects.map((project, index) => renderProjectSheet(project, index, language)).join("")}
          </div>
          <a class="section-more" href="${withWebsiteLanguage(`${import.meta.env.BASE_URL}projects/`, language)}">${text.allProjects} →</a>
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
              .map(
                (tool, index) => `
                  <article class="tool-card">
                    <span class="tool-card__number">${text.automationTool} ${String(index + 1).padStart(2, "0")}</span>
                    <div class="tool-card__body">
                      <h3 class="tool-card__title">${escapeHtml(tool.name)}</h3>
                      <div class="tool-card__copy">
                        <span class="tool-card__label">${text.problem}</span>
                        <p>${localize(tool.problem, language)}</p>
                      </div>
                      <div class="tool-card__copy">
                        <span class="tool-card__label">${text.solution}</span>
                        <p>${localize(tool.solution, language)}</p>
                      </div>
                      <ul class="tag-list" aria-label="${text.technologies}">
                        ${renderTags(tool.technologies)}
                      </ul>
                    </div>
                  </article>
                `,
              )
              .join("")}
          </div>
          <a class="section-more" href="${withWebsiteLanguage(`${import.meta.env.BASE_URL}tools/`, language)}">${text.allTools} →</a>
        </div>
      </section>

      <section id="contact" class="section contact"${content.sections.contact ? "" : " hidden"}>
        <div class="container contact__inner">
          <span class="contact__label">${text.contactFrame}</span>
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

    <footer class="site-footer">
      <div class="container site-footer__inner">
        <p>© ${new Date().getFullYear()} ${escapeHtml(profileName(profile.name, language))}</p>
        <p>${text.footer}</p>
        <a class="site-footer__admin" href="${import.meta.env.BASE_URL}admin/" aria-label="${text.adminLabel}">Admin</a>
      </div>
    </footer>
  `;

  bindProjectFilter(app, language);
  syncHeader();

  app.querySelector<HTMLButtonElement>("[data-language-toggle]")?.addEventListener(
    "click",
    () => {
      currentLanguage = language === "en" ? "vi" : "en";
      const url = new URL(window.location.href);
      if (currentLanguage === "vi") url.searchParams.set("lang", "vi");
      else url.searchParams.delete("lang");
      window.history.replaceState({}, "", url);
      renderPage(currentLanguage);
    },
  );
};

const initialize = async (): Promise<void> => {
  const params = new URLSearchParams(window.location.search);
  const wantsPreview = params.get("preview") === "1";
  const previewReceiver = wantsPreview ? createPreviewReceiver<WebsitePreviewData>("website") : null;
  const adminPreview = wantsPreview && await getAdminAccess() === "allowed";
  const embeddedPreview = adminPreview && params.get("embedded") === "1";
  if (params.get("embedded") === "1") document.body.classList.add("website-embedded");
  currentLanguage = readWebsiteLanguage(currentLanguage);
  if (embeddedPreview) {
    previewReceiver?.activate((previewData) => {
      websiteData = previewData;
      currentLanguage = previewData.previewLanguage ?? currentLanguage;
      renderPage(currentLanguage);
    });
    return;
  }
  websiteData = await loadPublicData(app, "website", currentLanguage, () => adminPreview ? loadWebsiteDraftData() : loadPublishedWebsiteRelease(), { homeLink: false });
  if (!websiteData) return;
  renderPage(currentLanguage);
  if (adminPreview) {
    previewReceiver?.activate((previewData) => {
      websiteData = previewData;
      currentLanguage = previewData.previewLanguage ?? currentLanguage;
      renderPage(currentLanguage);
    });
  } else {
    previewReceiver?.disconnect();
  }
};

void initialize().catch((error: unknown) => {
  console.warn("The website could not be drawn.", error);
  renderLoadState(app, "website", readWebsiteLanguage(), "failed", false);
  app.querySelector("[data-load-retry]")?.addEventListener("click", () => window.location.reload());
});

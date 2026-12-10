import { safeYouTubeUrl } from "../shared/youtube";
import { assetUrl, escapeHtml, formatPhone, profileName, type Language } from "../shared/format";
import type { LocalizedText } from "../types/career";
import type { CredentialKind } from "../types/credential";
import type {
  AutomationLayout,
  MediaCropProfile,
  PortfolioCredential,
  PortfolioMedia,
  PortfolioProfileStat,
  PortfolioProject,
  PortfolioRuntimeData,
  PortfolioTool,
  ProjectLayout,
} from "../types/portfolio";
import { pickCredentialPreview } from "../shared/credentialPreviews";
import { PORTFOLIO_CLASSIC_TOOLS_PER_PAGE, PORTFOLIO_CREDENTIALS_PER_PAGE, PORTFOLIO_WORKFLOW_STEP_LINES, credentialsLayoutDocumentProfile, PORTFOLIO_PROFILE_CARD_ITEMS, portfolioCapabilityGroups, portfolioClassicAutomationPages, portfolioIndexPages, portfolioContributionLimit, portfolioCredentialPages, portfolioProjectResponsibilities, type PortfolioCredentialPage, portfolioPageCount, resolveAutomationLayout, resolveProjectLayout } from "./layouts";
import { resolvePortfolioMedia } from "./mediaSlots";
import { renderDocumentWebLinks } from "../shared/documentWebLinks";
import { projectYears } from "../shared/projectYears";
import { indexMetaLine } from "./indexFit";
import type { PortfolioEditField } from "./editMarkers";
import { isPortfolioPlaceholderText, isPublishableWorkflowStep } from "./textContent";
import { parseCredentialDescription } from "./credentialDescription";
import { truncatePortfolioAutomationFlowText } from "./textFit";

// Every visible string lives here so the Vietnamese PDF never falls back to English chrome.
const copy = {
  en: {
    profile: "Professional profile", selectedWork: "Selected work", projectIndex: "Project index", projectsUnit: "projects", projectIndexPage: (page: number, total: number) => `Project index (${page}/${total})`,
    noProjects: "No published projects have been selected for the Portfolio PDF.", imagePlaceholder: "Project image placeholder",
    selectedAutomation: "Selected BIM automation", automation: "Automation", continued: "continued",
    problem: "The challenge", solution: "The approach", outcome: "Outcome", contribution: "Selected contribution", myContribution: "My contribution",
    credentials: "Education & credentials", credentialsSubtitle: "Selected supporting documents", documentPlaceholder: "Document preview placeholder",
    credentialFacts: { classification: "Classification", studyMode: "Mode of study", graduationYear: "Graduated", score: "Score" },
    contentPending: "Content to be supplied", connect: "Let’s connect", email: "Email", phone: "Phone", location: "Location",
    year: "Year", present: "Present", tools: "Tools", selectedProjects: "Selected projects", experience: "Years of experience", automationTools: "Automation tools", credentialCount: "Credentials",
    captionOverview: "Coordinated model overview", captionSupporting: "Supporting detail", captionEvidence: "Supporting evidence",
    captionToolOutput: "Tool workflow or output", captionToolInput: "Tool input or interface", captionToolGenerated: "Generated geometry or output",
    captionClosing: "Selected infrastructure BIM model",
    builtWith: "Built with", inputToGeometry: "Input → Geometry", workflow: "Workflow", step: (index: number) => `Step ${index}`, video: "Video", watchVideo: (name: string) => `Watch video: ${name}`,
    credentialKinds: {
      professional_certification: "Professional certification", academic_degree: "Academic degree", language_exam: "Language exam",
      license: "License", course: "Course", award: "Award", membership: "Membership", other: "Credential",
    },
  },
  vi: {
    profile: "Hồ sơ chuyên môn", selectedWork: "Dự án tiêu biểu", projectIndex: "Danh mục dự án", projectsUnit: "dự án", projectIndexPage: (page: number, total: number) => `Danh mục dự\u00a0án (${page}/${total})`,
    noProjects: "Chưa có dự án đã xuất bản nào được chọn cho Portfolio PDF.", imagePlaceholder: "Vị trí hình ảnh dự án",
    selectedAutomation: "Tự động hóa BIM tiêu biểu", automation: "Tự động hóa", continued: "tiếp",
    problem: "Thách thức", solution: "Giải pháp", outcome: "Kết quả", contribution: "Đóng góp tiêu biểu", myContribution: "Đóng góp của tôi",
    credentials: "Học vấn & chứng chỉ", credentialsSubtitle: "Tài liệu minh chứng đã chọn", documentPlaceholder: "Vị trí tài liệu minh chứng",
    credentialFacts: { classification: "Xếp loại", studyMode: "Hình thức đào tạo", graduationYear: "Tốt nghiệp", score: "Điểm" },
    contentPending: "Nội dung sẽ được bổ sung", connect: "Kết nối", email: "Email", phone: "Điện thoại", location: "Địa điểm",
    year: "Năm", present: "Hiện tại", tools: "Công cụ", selectedProjects: "Dự án đã chọn", experience: "Năm kinh nghiệm", automationTools: "Công cụ tự động hóa", credentialCount: "Chứng chỉ",
    captionOverview: "Tổng quan mô hình phối hợp", captionSupporting: "Chi tiết bổ trợ", captionEvidence: "Minh chứng bổ trợ",
    captionToolOutput: "Quy trình hoặc kết quả của công cụ", captionToolInput: "Dữ liệu đầu vào hoặc giao diện công cụ", captionToolGenerated: "Hình học hoặc kết quả được tạo",
    captionClosing: "Mô hình BIM hạ tầng tiêu biểu",
    builtWith: "Công nghệ sử dụng", inputToGeometry: "Đầu vào → Hình học", workflow: "Quy trình", step: (index: number) => `Bước ${index}`, video: "Video", watchVideo: (name: string) => `Xem video: ${name}`,
    credentialKinds: {
      professional_certification: "Chứng chỉ chuyên môn", academic_degree: "Bằng cấp", language_exam: "Chứng chỉ ngoại ngữ",
      license: "Giấy phép", course: "Khóa học", award: "Giải thưởng", membership: "Hội viên", other: "Chứng chỉ",
    },
  },
} as const;

// Returns raw text: every caller escapes once at the point of output.
const localized = (value: LocalizedText | undefined, language: Language): string => value?.[language] || value?.en || "";
// One component for every layout; a missing or invalid youtubeUrl prints nothing.
const videoLink = (url: string | undefined, name: string, language: Language): string => {
  const href = safeYouTubeUrl(url);
  if (!href) return "";
  const label = escapeHtml(copy[language].watchVideo(name));
  return `<a class="portfolio-video-link" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" aria-label="${label}" title="${label}"><svg viewBox="0 0 10 10" width="8" height="8" aria-hidden="true" focusable="false"><path d="M2 1l7 4-7 4z" fill="currentColor"/></svg><span>${copy[language].video}</span></a>`;
};
// Edit markers (ADR-030) exist only in the Admin's embedded preview. State is module-level because rendering is
// synchronous; renderPortfolio sets it and always resets it. With markers off, `mark` returns "" so markup is unchanged.
let editMarkers = false;
let markedOnce = new Set<PortfolioEditField>();
let showPlaceholders = false;
const mark = (field: PortfolioEditField, firstOnly = false): string => {
  if (!editMarkers) return "";
  if (firstOnly) {
    if (markedOnce.has(field)) return "";
    markedOnce.add(field);
  }
  return ` data-edit-field="${field}"`;
};
const twoDigits = (value: number): string => String(value).padStart(2, "0");
const numberedCaption = (index: number, label: string): string => `${twoDigits(index)} / ${label}`;
// Sparse content stretches across the row instead of leaving half a page empty.
const columnsStyle = (count: number, max: number): string => `style="--pf-columns: ${Math.max(1, Math.min(max, count))}"`;
const tags = (items: string[]): string => items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
const tagList = (items: string[]): string => items.length ? `<ul class="portfolio-tags">${tags(items)}</ul>` : "";
const mediaSource = (media: PortfolioMedia | undefined, profile?: MediaCropProfile): string | null => {
  if (!media) return null;
  const crop = profile ? media.crops?.[profile] ?? (profile === "portrait" ? media.crops?.standard : undefined) : undefined;
  if (crop) return crop.publicUrl ?? (/^https?:\/\//i.test(crop.storagePath) ? crop.storagePath : assetUrl(crop.storagePath));
  return media.publicUrl ?? (/^https?:\/\//i.test(media.storagePath) ? media.storagePath : assetUrl(media.storagePath));
};
const imageMarkup = (
  media: PortfolioMedia | undefined,
  fallbackAlt: LocalizedText | undefined,
  language: Language,
  profile?: MediaCropProfile,
  className = "portfolio-project-image",
): string => {
  const source = mediaSource(media, profile);
  const crop = profile ? ` data-crop-profile="${profile}"` : "";
  if (!source) return showPlaceholders ? `<div class="portfolio-image-placeholder ${className}"${crop}><span>${copy[language].imagePlaceholder}</span></div>` : "";
  // The frame carries the layout's sizing class and the Primary overlay (::after), so every layout is tinted alike.
  return `<span class="portfolio-media ${className}"${crop}><img src="${escapeHtml(source)}" alt="${escapeHtml(localized(media?.alt ?? fallbackAlt, language))}"></span>`;
};
const mediaCaption = (media: PortfolioMedia | undefined, language: Language, fallback: string): string =>
  escapeHtml(media?.caption ? localized(media.caption, language) || fallback : fallback);

interface PageChrome {
  displayName: string;
  footerText: string;
  pageNumber: number;
  totalPages: number;
  /** Header label naming the section; omitted pages (cover, full-color closings) render only a page number. */
  section?: string;
}
const page = (content: string, className: string, layoutId: string, chrome: PageChrome): string => {
  const pageLabel = `${twoDigits(chrome.pageNumber)} / ${twoDigits(chrome.totalPages)}`;
  const header = chrome.section === undefined ? "" : `<header class="portfolio-page-header"><strong>${escapeHtml(chrome.displayName)}</strong><span>${escapeHtml(chrome.section)}</span></header>`;
  const footer = chrome.section === undefined
    ? `<span class="portfolio-page-number">${pageLabel}</span>`
    : `<footer class="portfolio-page-footer"><span${mark("portfolio_footer_text", true)}>${escapeHtml(chrome.footerText)}</span><strong>${pageLabel}</strong></footer>`;
  return `<section class="portfolio-page ${className}" data-portfolio-layout="${escapeHtml(layoutId)}">${header}${content}${footer}</section>`;
};
export interface FactValuePart { text: string; kind: "num" | "unit" }
/**
 * Splits a key-fact value on whitespace: a token with a digit is the number, any other token is a unit.
 * A value that is empty, a single token, or has no digit stays plain (null) and prints as before.
 * Each token keeps its original characters (≈ . , +).
 */
export const factValueParts = (value: string): FactValuePart[] | null => {
  const tokens = value.trim().split(/\s+/).filter(Boolean);
  if (tokens.length < 2 || !tokens.some((token) => /\d/.test(token))) return null;
  return tokens.map((text) => ({ text, kind: /\d/.test(text) ? "num" : "unit" }));
};
/** A long value (14+ characters once whitespace is normalised) takes the whole row of the facts grid so it never wraps. */
const isWideFact = (value: string): boolean => value.trim().replace(/\s+/g, " ").length >= 14;
const keyFactMarkup = (value: string, label: string): string => {
  const parts = factValueParts(value);
  const caption = `<span>${escapeHtml(label)}</span>`;
  const attributes = isWideFact(value) ? ' class="is-wide"' : "";
  if (!parts) return `<div${attributes}><strong>${escapeHtml(value)}</strong>${caption}</div>`;
  const inner = parts.map((part) => `<b class="portfolio-fact__${part.kind}">${escapeHtml(part.text)}</b>`).join(" ");
  return `<div${attributes}><strong class="portfolio-fact__value">${inner}</strong>${caption}</div>`;
};
// Unknown content is omitted (§8.4): a project without responsibilities prints no contribution block at all.
const contributionItems = (data: PortfolioRuntimeData, project: PortfolioProject, layout: ProjectLayout) =>
  portfolioProjectResponsibilities(data, project).slice(0, portfolioContributionLimit(layout));
/** One kicker for the whole group, then numbered cards: the label is never repeated per card. */
const projectContributions = (data: PortfolioRuntimeData, project: PortfolioProject, layout: ProjectLayout, language: Language, attributes = ""): string => {
  const items = contributionItems(data, project, layout);
  return items.length ? `<p class="portfolio-kicker">${copy[language].myContribution}</p><div class="portfolio-contributions"${attributes ? ` ${attributes}` : ""}>${items.map((point, index) => `<article><span>${twoDigits(index + 1)}</span><p>${escapeHtml(localized(point.text, language))}</p></article>`).join("")}</div>` : "";
};

/** Challenge → Approach → Outcome, the project's own story (Technical and Editorial). Empty parts are left out. */
const projectStory = (project: PortfolioProject, language: Language): string => {
  const text = copy[language];
  const parts = ([[text.problem, project.challenge], [text.solution, project.approach], [text.outcome, project.outcome]] as const)
    .map(([label, value]) => [label, value ? localized(value, language) : ""] as const)
    .filter(([, value]) => value);
  return parts.length ? `<dl class="portfolio-project-story">${parts.map(([label, value]) => `<div><dt>${label}</dt><dd data-portfolio-fit-text>${escapeHtml(value)}</dd></div>`).join("")}</dl>` : "";
};

/** The one image for the Split/Horizontal cover and the White closing (Appearance › Portfolio media › Cover & closing). */
export const resolvePortfolioFeatureImage = (data: PortfolioRuntimeData, selectedProjects: PortfolioProject[]): { project?: PortfolioProject; media?: PortfolioMedia } => {
  const choice = data.content.mediaAssignments.feature;
  const project = selectedProjects.find((item) => item.id === choice?.projectId) ?? selectedProjects[0];
  if (!project) return {};
  const chosen = project.id === choice?.projectId ? project.images.find((image) => image.id === choice?.mediaId) : undefined;
  return { project, media: chosen ?? resolvePortfolioMedia(project.images, data.content.mediaAssignments.projects[project.id]).primary };
};

const renderCover = (data: PortfolioRuntimeData, language: Language, selectedProjects: PortfolioProject[]): string => {
  const { content } = data;
  const displayName = profileName(content.profile.name, language);
  const { project: hero, media: heroMedia } = resolvePortfolioFeatureImage(data, selectedProjects);
  const statement = escapeHtml(localized(content.coverStatement, language));
  const highlightKicker = localized(content.coverHighlight.kicker, language);
  const highlightLines = content.coverHighlight.lines.map((line) => localized(line, language)).filter(Boolean);
  // The aside is the editor's highlight; with nothing written it is left out (§8.4).
  const highlight = highlightKicker || highlightLines.length ? `<aside>${highlightKicker ? `<span${mark("portfolio_highlight_kicker")}>${escapeHtml(highlightKicker)}</span>` : ""}${highlightLines.length ? `<strong${mark("portfolio_highlight_lines")}>${highlightLines.map(escapeHtml).join("<br>")}</strong>` : ""}</aside>` : "";
  const identity = `<div class="portfolio-cover__identity"><strong>${escapeHtml(displayName)}</strong><span${mark("portfolio_profile_title")}>${escapeHtml(localized(content.profile.professionalTitle, language))}</span></div>`;
  const kicker = `<p class="portfolio-kicker"${mark("portfolio_kicker")}>${escapeHtml(localized(content.kicker, language))}</p>`;
  const webLinks = renderDocumentWebLinks("portfolio", language);
  if (content.layouts.cover === "cover.split-image") return `<div class="portfolio-cover portfolio-cover--split"><div class="portfolio-cover__copy">${kicker}<h1${mark("portfolio_title")}>${escapeHtml(content.title)}</h1>${identity}${statement ? `<p class="portfolio-cover__statement"${mark("portfolio_cover_statement")}>${statement}</p>` : ""}${webLinks}<p class="portfolio-cover__year">${escapeHtml(content.year)}</p></div><figure>${imageMarkup(heroMedia, hero?.name, language, "portrait", "portfolio-cover__image")}<figcaption>${hero ? escapeHtml(localized(hero.name, language)) : showPlaceholders ? copy[language].imagePlaceholder : ""}</figcaption></figure></div>`;
  if (content.layouts.cover === "cover.horizontal") return `<div class="portfolio-cover portfolio-cover--horizontal"><div class="portfolio-cover__copy">${kicker}<h1${mark("portfolio_title")}>${escapeHtml(content.title)}</h1>${identity}${statement ? `<p class="portfolio-cover__statement"${mark("portfolio_cover_statement")}>${statement}</p>` : ""}${webLinks}</div><div class="portfolio-cover__horizontal-media">${imageMarkup(heroMedia, hero?.name, language, "wide", "portfolio-cover__image")}${highlight}</div></div>`;
  return `<div class="portfolio-cover portfolio-cover--classic"><div class="portfolio-cover__rail"></div><div class="portfolio-cover__copy">${kicker}<h1${mark("portfolio_title")}>${escapeHtml(content.title)}</h1>${identity}${webLinks}</div><p class="portfolio-cover__year">${escapeHtml(content.year)}</p></div>`;
};

const profilePhoto = (data: PortfolioRuntimeData, displayName: string): string => {
  const source = assetUrl(data.content.profile.photoPath);
  const reminder = showPlaceholders ? `<span aria-hidden="true">${escapeHtml(displayName.trim().split(/\s+/).slice(0, 3).map((part) => part[0] ?? "").join("").toUpperCase() || "HDL")}</span>` : "";
  const image = source ? `<img src="${escapeHtml(source)}" alt="${escapeHtml(displayName)}" data-portfolio-profile-photo>` : "";
  return `<div class="portfolio-about__photo" data-portfolio-profile-photo-frame>${reminder}${image}</div>`;
};

const profileFigures = (data: PortfolioRuntimeData, language: Language, selectedProjects: PortfolioProject[]): string => {
  const text = copy[language];
  const figures: Record<PortfolioProfileStat, [number | undefined, string]> = {
    projects: [selectedProjects.length, text.selectedProjects],
    tools: [data.tools.filter((tool) => tool.includeInPortfolio).length, text.automationTools],
    experience: [data.content.experienceYears, text.experience],
    credentials: [(data.credentials ?? []).filter((item) => item.includeInPortfolio).length, text.credentialCount],
  };
  // Zero counts say nothing; zero full years is still a valid duration below one year.
  return [...new Set(data.content.profilePage.stats)].map((stat) => ({ stat, figure: figures[stat] }))
    .filter(({ stat, figure: [value] }) => value !== undefined && (stat === "experience" || value > 0))
    .map(({ stat, figure: [value, label] }) => `<div><strong>${value}${stat === "experience" ? "+" : ""}</strong><span>${label}</span></div>`).join("");
};

const renderProfile = (data: PortfolioRuntimeData, language: Language, selectedProjects: PortfolioProject[]): string => {
  const { content } = data;
  const { profile, skillGroups } = content;
  const displayName = profileName(profile.name, language);
  const cardGroups = portfolioCapabilityGroups(data);
  const capabilityCards = cardGroups.map((group) => {
    const items = group.items.slice(0, PORTFOLIO_PROFILE_CARD_ITEMS)
      .map((item) => `<li>${escapeHtml(localized(item.label, language))}</li>`).join("");
    return `<article><strong>${escapeHtml(localized(group.title, language))}</strong><ul class="portfolio-profile__skills">${items}</ul></article>`;
  }).join("");
  if (content.layouts.profile === "profile.portrait") return `<div class="portfolio-profile portfolio-profile--portrait"><aside>${profilePhoto(data, displayName)}<h2>${escapeHtml(displayName)}</h2><strong${mark("portfolio_profile_title")}>${escapeHtml(localized(profile.professionalTitle, language))}</strong></aside><main><p class="portfolio-kicker"${mark("about_kicker")}>${escapeHtml(localized(content.aboutKicker, language))}</p><h2${mark("about_heading")}>${escapeHtml(localized(content.aboutHeading, language))}</h2><p class="portfolio-lead"${mark("portfolio_summary")}>${escapeHtml(localized(profile.summary, language))}</p>${(() => { const figures = profileFigures(data, language, selectedProjects); return figures ? `<div class="portfolio-profile__stats">${figures}</div>` : ""; })()}<address><a href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.email)}</a><span>${escapeHtml(formatPhone(profile.phone))} · ${escapeHtml(localized(profile.location, language))}</span></address><div class="portfolio-profile__cards" ${columnsStyle(cardGroups.length, 3)}>${capabilityCards}</div></main></div>`;
  if (content.layouts.profile === "profile.capability") return `<div class="portfolio-profile portfolio-profile--capability"><main><p class="portfolio-kicker"${mark("about_kicker")}>${escapeHtml(localized(content.aboutKicker, language))}</p><h2${mark("about_heading")}>${escapeHtml(localized(content.aboutHeading, language))}</h2><p class="portfolio-lead"${mark("portfolio_summary")}>${escapeHtml(localized(profile.summary, language))}</p><div class="portfolio-profile__capabilities">${capabilityCards}</div></main><aside>${profilePhoto(data, displayName)}<h2>${escapeHtml(displayName)}</h2><p${mark("portfolio_profile_title")}>${escapeHtml(localized(profile.professionalTitle, language))}</p><address><a href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.email)}</a><strong>${escapeHtml(formatPhone(profile.phone))}</strong><span>${escapeHtml(localized(profile.location, language))}</span></address></aside></div>`;
  return `<div class="portfolio-profile portfolio-profile--classic"><aside>${profilePhoto(data, displayName)}<h2>${escapeHtml(displayName)}</h2><p${mark("portfolio_profile_title")}>${escapeHtml(localized(profile.professionalTitle, language))}</p><address><a href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.email)}</a><span>${escapeHtml(formatPhone(profile.phone))}</span><span>${escapeHtml(localized(profile.location, language))}</span></address></aside><main><p class="portfolio-kicker"${mark("about_kicker")}>${escapeHtml(localized(content.aboutKicker, language))}</p><h2${mark("about_heading")}>${escapeHtml(localized(content.aboutHeading, language))}</h2><p class="portfolio-lead"${mark("portfolio_summary")}>${escapeHtml(localized(profile.summary, language))}</p><div class="portfolio-skill-grid">${skillGroups.map((group) => `<section><h3>${escapeHtml(localized(group.title, language))}</h3>${tagList(group.items.map((item) => localized(item.label, language)))}</section>`).join("")}</div></main></div>`;
};

/** Grid index meta: location then role, as two blocks; a missing one is left out (§8.4 "Chi tiết trình bày"). */
const gridMeta = (project: PortfolioProject, language: Language): string => {
  const location = localized(project.location, language);
  const role = project.role ? localized(project.role, language) : "";
  if (!location && !role) return "";
  return `<p>${location ? `<span class="portfolio-index__location">${escapeHtml(location)}</span>` : ""}${role ? `<span class="portfolio-index__role">${escapeHtml(role)}</span>` : ""}</p>`;
};

const indexRow = (project: PortfolioProject, index: number, language: Language): string => {
  const video = videoLink(project.youtubeUrl, localized(project.name, language), language);
  return `<li${video ? ' class="has-video"' : ""}><span>${twoDigits(index + 1)}</span><div><strong>${escapeHtml(localized(project.name, language))}</strong><small>${escapeHtml(indexMetaLine(project, language))}</small></div>${video}</li>`;
};

/**
 * One HTML string per index page (ADR-043). The count in the kicker / rail is the whole selection and numbers run on
 * across pages; titles carry "(k/n)" only when there is more than one page.
 */
const renderIndex = (data: PortfolioRuntimeData, language: Language, projects: PortfolioProject[]): string[] => {
  const text = copy[language];
  const layout = data.content.layouts.index;
  const pages = portfolioIndexPages(projects, layout, language);
  // Every grid page takes the card size of the fullest one; a short last page stays empty below (ADR-049).
  const dense = pages.some((items) => items.length > 8);
  let offset = 0;
  return pages.map((items, pageIndex) => {
    const first = offset;
    offset += items.length;
    const heading = pages.length > 1 ? text.projectIndexPage(pageIndex + 1, pages.length) : text.projectIndex;
    const title = `<p class="portfolio-kicker">${text.selectedWork} / ${twoDigits(projects.length)} ${text.projectsUnit}</p><h2 class="portfolio-title">${heading}</h2>`;
    if (!projects.length) return `<div class="portfolio-page__inner">${title}<p class="portfolio-empty">${text.noProjects}</p></div>`;
    const rows = (): string => items.map((project, index) => indexRow(project, first + index, language)).join("");
    if (layout === "index.visual") return `<div class="portfolio-page__inner portfolio-index-page portfolio-index-page--visual">${title}<div class="portfolio-index-visual${dense ? " is-dense" : ""}">${items.map((project, index) => {
      const media = resolvePortfolioMedia(project.images, data.content.mediaAssignments.projects[project.id]).primary;
      return `<article><div>${imageMarkup(media, project.name, language, "wide", "portfolio-index__image")}<span>${twoDigits(first + index + 1)}</span>${videoLink(project.youtubeUrl, localized(project.name, language), language)}</div><h3>${escapeHtml(localized(project.name, language))}</h3>${gridMeta(project, language)}</article>`;
    }).join("")}</div></div>`;
    // The editorial rail repeats on every page: the page chrome is inset by it, so a page without it would sit lopsided.
    if (layout === "index.editorial") return `<div class="portfolio-index-editorial"><aside><p class="portfolio-kicker">${text.selectedWork}</p><h2>${heading}</h2><strong>${twoDigits(projects.length)}</strong><span>${text.selectedProjects}</span></aside><ol>${rows()}</ol></div>`;
    return `<div class="portfolio-page__inner portfolio-index-page">${title}<ol class="portfolio-index">${rows()}</ol></div>`;
  });
};

const projectHeading = (project: PortfolioProject, language: Language, index: number): string => `<div class="portfolio-project-heading"><p class="portfolio-kicker">${[twoDigits(index + 1), escapeHtml(localized(project.location, language))].filter(Boolean).join(" / ")}</p><h2>${escapeHtml(localized(project.name, language))}</h2>${project.role ? `<strong>${escapeHtml(localized(project.role, language))}</strong>` : ""}${videoLink(project.youtubeUrl, localized(project.name, language), language)}</div>`;
const renderProject = (data: PortfolioRuntimeData, project: PortfolioProject, language: Language, index: number): { html: string; layout: ProjectLayout } => {
  const layout = resolveProjectLayout(data, project.id, project.portfolioLayout);
  const text = copy[language];
  const summary = escapeHtml(project.summary ? localized(project.summary, language) : "");
  const fittedText = layout === "project.technical" || layout === "project.editorial";
  const summaryBlock = (className = ""): string => summary ? `<p${className ? ` class="${className}"` : ""}${fittedText ? " data-portfolio-fit-text" : ""}>${summary}</p>` : "";
  const media = resolvePortfolioMedia(project.images, data.content.mediaAssignments.projects[project.id]);
  // Unknown facts are omitted rather than printed as a dash.
  const keyFacts = (project.keyFacts ?? []).filter((fact) => fact.value.en && fact.label.en);
  // Read from the project's dates, like the CV (ADR-060); the typed Year only stands in when there are none.
  const years = projectYears(project, text.present);
  const factItems = keyFacts.length
    ? keyFacts.map((fact) => keyFactMarkup(localized(fact.value, language), localized(fact.label, language))).join("")
    : [
      years ? `<div${years.includes("–") ? ' class="is-wide"' : ""}><strong>${escapeHtml(years)}</strong><span>${text.year}</span></div>` : "",
      project.technologies.length ? `<div><strong>${project.technologies.length}</strong><span>${text.tools}</span></div>` : "",
    ].filter(Boolean).join("");
  const facts = (withSummary: boolean): string => factItems || (withSummary && summary) ? `<div class="portfolio-project-facts">${factItems}${withSummary ? summaryBlock() : ""}</div>` : "";
  const projectTags = tagList(project.technologies);
  // Technical and Editorial print Challenge → Approach → Outcome in place of the summary when the Portfolio opts in
  // (Appearance › Project pages); a project without any of the three still prints its summary.
  const story = data.content.projectText === "story" && (layout === "project.technical" || layout === "project.editorial") ? projectStory(project, language) : "";
  const caption = (slot: PortfolioMedia | undefined, position: number, label: string): string => mediaCaption(slot, language, numberedCaption(position, label));
  // A framed image that may give way to the text of its column: the slot shrinks, the image stays whole (ADR-052).
  const fitFigure = (slot: PortfolioMedia | undefined, profile: MediaCropProfile, position: number, label: string): string =>
    `<figure><span class="portfolio-fit">${imageMarkup(slot, project.name, language, profile)}</span><figcaption>${caption(slot, position, label)}</figcaption></figure>`;
  if (layout === "project.balanced") return { layout, html: `<div class="portfolio-project portfolio-project--balanced">${projectHeading(project, language, index)}<div class="portfolio-project__balanced-grid"><div>${fitFigure(media.primary, "wide", 1, text.captionOverview)}${facts(true)}</div><aside>${projectContributions(data, project, layout, language)}${projectTags}</aside></div></div>` };
  if (layout === "project.editorial") return { layout, html: `<div class="portfolio-project portfolio-project--editorial"><section>${projectHeading(project, language, index)}${fitFigure(media.primary, "landscape", 1, text.captionOverview)}${facts(false)}</section><aside data-portfolio-fit-container>${story || summaryBlock("portfolio-project__summary")}${contributionItems(data, project, layout).map((point) => `<div class="portfolio-project__editorial-note"><p class="portfolio-kicker">${text.contribution}</p><p>${escapeHtml(localized(point.text, language))}</p></div>`).join("")}${fitFigure(media.supporting, "wide", 2, text.captionSupporting)}${projectTags}</aside></div>` };
  if (layout === "project.technical") return { layout, html: `<div class="portfolio-project portfolio-project--technical"><aside data-portfolio-fit-container>${projectHeading(project, language, index)}${facts(false)}${story || summaryBlock()}</aside><main>${fitFigure(media.primary, "wide", 1, text.captionOverview)}<div class="portfolio-project__technical-detail"><figure>${imageMarkup(media.supporting, project.name, language, "wide")}<figcaption>${caption(media.supporting, 2, text.captionSupporting)}</figcaption></figure><div>${projectContributions(data, project, layout, language)}</div></div>${projectTags}</main></div>` };
  if (layout === "project.portrait") return { layout, html: `<div class="portfolio-project portfolio-project--portrait"><figure>${imageMarkup(media.primary, project.name, language, "portrait")}<figcaption>${caption(media.primary, 1, text.captionOverview)}</figcaption></figure><main>${projectHeading(project, language, index)}${summaryBlock("portfolio-project__summary")}${projectContributions(data, project, layout, language)}${projectTags}</main></div>` };
  if (layout === "project.evidence") return { layout, html: `<div class="portfolio-project portfolio-project--evidence">${projectHeading(project, language, index)}<div class="portfolio-project__evidence-images"><figure>${imageMarkup(media.primary, project.name, language, "wide")}<figcaption>${caption(media.primary, 1, text.captionOverview)}</figcaption></figure><figure>${imageMarkup(media.supporting, project.name, language, "landscape")}<figcaption>${caption(media.supporting, 2, text.captionEvidence)}</figcaption></figure></div>${projectContributions(data, project, layout, language, columnsStyle(contributionItems(data, project, layout).length, 3))}</div>` };
  return { layout, html: `<div class="portfolio-project portfolio-project--classic"><div class="portfolio-project__visual" data-pf-bleed>${imageMarkup(media.primary, project.name, language, "portrait")}</div><div class="portfolio-project__content">${projectHeading(project, language, index)}${summaryBlock("portfolio-project__summary")}${contributionItems(data, project, layout).length ? `<ul class="portfolio-responsibilities">${contributionItems(data, project, layout).map((point) => `<li>${escapeHtml(localized(point.text, language))}</li>`).join("")}</ul>` : ""}${projectTags}</div></div>` };
};

const renderClassicAutomation = (data: PortfolioRuntimeData, tools: PortfolioTool[], language: Language, firstIndex: number): string => {
  const text = copy[language];
  const kicker = firstIndex ? `${text.selectedAutomation} · ${text.continued}` : text.selectedAutomation;
  const cards = tools.map((tool, index) => `<article><span>${text.automation} ${twoDigits(firstIndex + index + 1)}</span><h3>${escapeHtml(tool.name)}</h3><p><strong>${text.problem}</strong>${escapeHtml(localized(tool.problem, language))}</p><p><strong>${text.solution}</strong>${escapeHtml(localized(tool.solution, language))}</p>${tagList(tool.technologies)}${videoLink(tool.youtubeUrl, tool.name, language)}</article>`).join("");
  return `<div class="portfolio-page__inner portfolio-automation portfolio-automation--classic"><p class="portfolio-kicker">${kicker}</p><h2 class="portfolio-title"${mark("automation_statement", true)}>${escapeHtml(localized(data.content.automationStatement, language))}</h2><div class="portfolio-tools${tools.length === 1 ? " is-single" : ""}" ${columnsStyle(tools.length, PORTFOLIO_CLASSIC_TOOLS_PER_PAGE)}>${cards}</div></div>`;
};
const renderAutomation = (data: PortfolioRuntimeData, tool: PortfolioTool, layout: AutomationLayout, language: Language, index: number): string => {
  const text = copy[language];
  const benefit = tool.benefit ? localized(tool.benefit, language) : "";
  const media = resolvePortfolioMedia(tool.images, data.content.mediaAssignments.tools[tool.id]);
  const toolName: LocalizedText = { en: tool.name, vi: tool.name };
  const statement = escapeHtml(localized(data.content.automationStatement, language));
  const heading = (): string => `<p class="portfolio-kicker">${text.selectedAutomation} / ${twoDigits(index + 1)}</p><h2>${escapeHtml(tool.name)}</h2>${statement ? `<p class="portfolio-automation__subtitle"${mark("automation_statement", true)}>${statement}</p>` : ""}${videoLink(tool.youtubeUrl, tool.name, language)}`;
  if (layout === "automation.input-geometry") {
    const mediaItems = [
      { media: media.primary, position: 1, caption: text.captionToolInput },
      { media: media.supporting, position: 2, caption: text.captionToolGenerated },
    ].filter((item) => showPlaceholders || Boolean(mediaSource(item.media, "landscape")));
    const figures = mediaItems.map((item) => `<figure>${imageMarkup(item.media, toolName, language, "landscape", "portfolio-automation__image")}<figcaption>${mediaCaption(item.media, language, numberedCaption(item.position, item.caption))}</figcaption></figure>`);
    const flow = `<div class="portfolio-automation__flow"><span aria-hidden="true">→</span><strong>${text.inputToGeometry}</strong></div>`;
    const mediaFlow = figures.length
      ? `<div class="portfolio-automation__media-flow${figures.length === 1 ? " is-single" : ""}">${figures.length === 2 ? `${figures[0]}${flow}${figures[1]}` : figures[0]}</div>`
      : "";
    const problem = truncatePortfolioAutomationFlowText(localized(tool.problem, language));
    const solution = truncatePortfolioAutomationFlowText(localized(tool.solution, language));
    const detailSections = [
      problem ? `<section><p class="portfolio-kicker">${text.problem}</p><p data-portfolio-fit-text>${escapeHtml(problem)}</p></section>` : "",
      solution ? `<section><p class="portfolio-kicker">${text.solution}</p><p data-portfolio-fit-text>${escapeHtml(solution)}</p></section>` : "",
      tool.technologies.length ? `<section><p class="portfolio-kicker">${text.builtWith}</p>${tagList(tool.technologies)}</section>` : "",
    ].filter(Boolean);
    const details = detailSections.length
      ? `<div class="portfolio-automation__flow-details" ${columnsStyle(detailSections.length, 3)}>${detailSections.join("")}</div>`
      : "";
    return `<div class="portfolio-automation portfolio-automation--geometry">${heading()}${mediaFlow}${details}</div>`;
  }
  // Only real content: the tool's Workflow steps, then its benefit as the Outcome. Nothing is invented.
  const storedSteps = (tool.workflowSteps ?? []).map((step, stepIndex) => {
    const label = localized(step.label, language);
    const value = localized(step.text, language);
    if (!showPlaceholders) return isPublishableWorkflowStep(label, value) ? [label, value] : null;
    return [isPortfolioPlaceholderText(label) ? text.step(stepIndex + 1) : label, value || text.contentPending];
  }).filter((step): step is string[] => Boolean(step));
  const outcome = showPlaceholders || !isPortfolioPlaceholderText(benefit) ? [text.outcome, benefit || text.contentPending] : null;
  const steps = [...storedSteps, ...(outcome ? [outcome] : [])];
  const numbered = steps.length > 1;
  const workflow = steps.length ? `${numbered ? `<p class="portfolio-kicker">${text.workflow}</p>` : ""}<ol class="portfolio-workflow-steps" data-portfolio-fit-container data-portfolio-fit-lines="${PORTFOLIO_WORKFLOW_STEP_LINES}" style="--pf-step-lines: ${PORTFOLIO_WORKFLOW_STEP_LINES}">${steps.map(([label, value], stepIndex) => `<li${label === text.outcome && stepIndex === steps.length - 1 && benefit ? ' class="is-outcome"' : ""}><span>${numbered ? `${twoDigits(stepIndex + 1)} / ` : ""}${escapeHtml(label)}</span><strong data-portfolio-fit-text>${escapeHtml(value)}</strong></li>`).join("")}</ol>` : "";
  const userCaption = media.primary?.caption ? localized(media.primary.caption, language) : "";
  const visualCaption = steps.length && media.primary ? userCaption : mediaCaption(media.primary, language, text.captionToolOutput);
  return `<div class="portfolio-automation portfolio-automation--workflow">${heading()}<div class="portfolio-automation__workflow-grid"><aside><section><p class="portfolio-kicker">${text.problem}</p><p>${escapeHtml(localized(tool.problem, language))}</p></section><section><p class="portfolio-kicker">${text.solution}</p><p>${escapeHtml(localized(tool.solution, language))}</p></section>${tagList(tool.technologies)}</aside><main><figure class="portfolio-automation__visual"><div class="portfolio-automation__visual-slot">${imageMarkup(media.primary, toolName, language, "wide", "portfolio-automation__image")}</div>${visualCaption ? `<figcaption>${escapeHtml(visualCaption)}</figcaption>` : ""}</figure>${workflow}</main></div></div>`;
};

const credentialTitle = (credential: PortfolioCredential | undefined, language: Language): string => credential ? localized(credential.title, language) : copy[language].documentPlaceholder;
const credentialMeta = (credential: PortfolioCredential | undefined, language: Language): string => credential ? [localized(credential.issuer, language), credential.issuedOn?.slice(0, 4)].filter(Boolean).join(" · ") : copy[language].contentPending;
const credentialKind = (kind: CredentialKind, language: Language): string => copy[language].credentialKinds[kind] ?? copy[language].credentialKinds.other;
type CredentialFactKey = keyof typeof copy.en.credentialFacts;
const credentialFactLabels = new Map<string, CredentialFactKey>([
  ["degree classification", "classification"], ["xếp loại tốt nghiệp", "classification"],
  ["mode of study", "studyMode"], ["hình thức đào tạo", "studyMode"],
  ["year of graduation", "graduationYear"], ["năm tốt nghiệp", "graduationYear"],
]);

const credentialFactKey = (label: string): CredentialFactKey | undefined => {
  const normalized = label.normalize("NFC").toLowerCase().replace(/\s+/g, " ");
  if (normalized.includes("score") || normalized.includes("điểm")) return "score";
  return credentialFactLabels.get(normalized);
};

const credentialDescription = (credential: PortfolioCredential | undefined, language: Language): string => {
  if (!credential) return "";
  const { facts, paragraph } = parseCredentialDescription(localized(credential.description, language), credentialTitle(credential, language));
  const details = facts.length ? `<dl class="portfolio-credential__facts">${facts.map(({ label, value }) => {
    const key = credentialFactKey(label);
    return `<dt>${escapeHtml(key ? copy[language].credentialFacts[key] : label)}</dt><dd>${escapeHtml(value)}</dd>`;
  }).join("")}</dl>` : "";
  const prose = paragraph ? `<small class="portfolio-credential__description">${escapeHtml(paragraph)}</small>` : "";
  return details + prose;
};

const renderCredentials = (language: Language, credentialPage: PortfolioCredentialPage, pageIndex: number, pageTotal: number): string => {
  // Placeholders only stand in for an empty selection; a short page keeps its real items.
  const credentials: Array<PortfolioCredential | undefined> = credentialPage.credentials.length
    ? credentialPage.credentials
    : showPlaceholders ? Array<undefined>(PORTFOLIO_CREDENTIALS_PER_PAGE).fill(undefined) : [];
  const firstNumber = credentialPage.firstIndex + 1;
  const kicker = `${copy[language].credentialsSubtitle}${pageTotal > 1 ? ` · ${pageIndex + 1} / ${pageTotal}` : ""}`;
  const title = (credential: PortfolioCredential | undefined): string => `<h3 class="portfolio-credential__title">${escapeHtml(credentialTitle(credential, language))}</h3>`;
  // The shown evidence crop at its own ratio, so it prints exactly as cropped; never tinted by the image overlay.
  const frameProfile = credentialsLayoutDocumentProfile[credentialPage.layout];
  const documentFrame = (credential: PortfolioCredential | undefined): string => {
    const preview = pickCredentialPreview(credential, frameProfile)?.preview;
    if (!preview) return showPlaceholders ? `<div class="portfolio-document-frame portfolio-document-placeholder"><span>${copy[language].documentPlaceholder}</span></div>` : "";
    const source = preview.publicUrl || (/^https?:\/\//i.test(preview.storagePath) ? preview.storagePath : assetUrl(preview.storagePath));
    // The slot keeps the layout's document area; the page inside takes the crop's own ratio (never re-cropped).
    return `<div class="portfolio-document-frame portfolio-document-slot"><span class="portfolio-document-preview" data-crop-profile="${preview.profile}" data-portfolio-credential-preview><img src="${escapeHtml(source)}" alt="${escapeHtml(credentialTitle(credential, language))}"></span></div>`;
  };
  if (credentialPage.layout === "credentials.dual") return `<div class="portfolio-credentials portfolio-credentials--dual"><p class="portfolio-kicker">${kicker}</p><h2>${copy[language].credentials}</h2><div>${credentials.map((credential, index) => {
    const frame = documentFrame(credential);
    return `<article><header><span>${twoDigits(firstNumber + index)}</span>${title(credential)}</header>${frame ? `<div class="portfolio-credential__document">${frame}</div>` : ""}<div class="portfolio-credential__body"><p>${escapeHtml(credentialMeta(credential, language))}</p>${credentialDescription(credential, language)}</div></article>`;
  }).join("")}</div></div>`;
  return `<div class="portfolio-credentials portfolio-credentials--bands"><p class="portfolio-kicker">${kicker}</p><h2>${copy[language].credentials}</h2><div>${credentials.map((credential, index) => `<article>${documentFrame(credential)}<section><p class="portfolio-kicker">${twoDigits(firstNumber + index)}${credential ? ` / ${escapeHtml(credentialKind(credential.kind, language))}` : ""}</p>${title(credential)}<p>${escapeHtml(credentialMeta(credential, language))}</p>${credentialDescription(credential, language)}</section></article>`).join("")}</div></div>`;
};

const renderClosing = (data: PortfolioRuntimeData, language: Language, projects: PortfolioProject[]): string => {
  const { content } = data;
  const { profile } = content;
  const text = copy[language];
  const displayName = profileName(profile.name, language);
  // The closing kicker is the editable "Thank you" line; layouts with a display headline use it as that headline.
  const thankYou = escapeHtml(localized(content.closingKicker, language));
  const webLinks = renderDocumentWebLinks("portfolio", language);
  if (content.layouts.closing === "closing.blue") return `<div class="portfolio-closing portfolio-closing--blue"><h2${mark("closing_kicker")}>${thankYou}</h2><strong${mark("closing_heading")}>${escapeHtml(localized(content.closingHeading, language))}</strong><p${mark("closing_text")}>${escapeHtml(localized(content.closingText, language))}</p>${webLinks}<address><div><span>${text.email}</span><a href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.email)}</a></div><div><span>${text.phone}</span><strong>${escapeHtml(formatPhone(profile.phone))}</strong></div><div><span>${text.location}</span><strong>${escapeHtml(localized(profile.location, language))}</strong></div></address></div>`;
  if (content.layouts.closing === "closing.white") {
    const { project: hero, media } = resolvePortfolioFeatureImage(data, projects);
    return `<div class="portfolio-closing portfolio-closing--white"><main><h2${mark("closing_kicker")}>${thankYou}</h2><strong${mark("closing_heading")}>${escapeHtml(localized(content.closingHeading, language))}</strong><h3>${escapeHtml(displayName)}</h3><p>${escapeHtml(localized(profile.professionalTitle, language))}</p></main><aside><p class="portfolio-kicker">${text.connect}</p><span>${text.email}</span><a href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.email)}</a><span>${text.phone}</span><strong>${escapeHtml(formatPhone(profile.phone))}</strong><span>${text.location}</span><strong>${escapeHtml(localized(profile.location, language))}</strong>${webLinks}</aside><figure>${imageMarkup(media, hero?.name, language, "wide", "portfolio-closing__image")}<figcaption>${mediaCaption(media, language, text.captionClosing)}</figcaption></figure></div>`;
  }
  return `<div class="portfolio-closing portfolio-closing--classic"><p class="portfolio-kicker"${mark("closing_kicker")}>${thankYou}</p><h2${mark("closing_heading")}>${escapeHtml(localized(content.closingHeading, language))}</h2><p${mark("closing_text")}>${escapeHtml(localized(content.closingText, language))}</p><div><a href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.email)}</a><span>${escapeHtml(formatPhone(profile.phone))}</span></div>${webLinks}</div>`;
};

export interface RenderPortfolioOptions {
  /** Admin embedded preview only: tag blocks that come from the Portfolio form with `data-edit-field`. */
  editMarkers?: boolean;
  /** Admin embedded preview only: keep reminders for missing images, workflow text and credentials. */
  showPlaceholders?: boolean;
}

export const renderPortfolio = (data: PortfolioRuntimeData, language: Language = "en", options: RenderPortfolioOptions = {}): string => {
  editMarkers = options.editMarkers === true;
  showPlaceholders = options.showPlaceholders === true;
  markedOnce = new Set();
  try {
    return renderPortfolioPages(data, language);
  } finally {
    editMarkers = false;
    showPlaceholders = false;
    markedOnce = new Set();
  }
};

const renderPortfolioPages = (data: PortfolioRuntimeData, language: Language): string => {
  const text = copy[language];
  const selectedProjects = data.projects.filter((project) => project.includeInPortfolio).sort((a, b) => a.portfolioOrder - b.portfolioOrder);
  const selectedTools = data.tools.filter((tool) => tool.includeInPortfolio).sort((a, b) => a.portfolioOrder - b.portfolioOrder);
  const layouts = data.content.layouts;
  const totalPages = portfolioPageCount(data, language);
  const displayName = profileName(data.content.profile.name, language);
  const footerText = localized(data.content.footerText, language);
  let pageNumber = 0;
  const numbered = (content: string, family: string, layoutId: string, section?: string): string => {
    pageNumber += 1;
    return page(content, `portfolio-page--${family} portfolio-page--${layoutId.replace(".", "-")}`, layoutId, { displayName, footerText, pageNumber, totalPages, section });
  };
  const pages: string[] = [
    numbered(renderCover(data, language, selectedProjects), "cover", layouts.cover),
    numbered(renderProfile(data, language, selectedProjects), "profile", layouts.profile, text.profile),
    ...renderIndex(data, language, selectedProjects).map((content) => numbered(content, "index", layouts.index, text.projectIndex)),
  ];
  selectedProjects.forEach((project, index) => {
    const rendered = renderProject(data, project, language, index);
    pages.push(numbered(rendered.html, "project", String(rendered.layout), text.selectedWork));
  });
  const classicTools = selectedTools.filter((tool) => resolveAutomationLayout(data, tool.id) === "automation.classic");
  portfolioClassicAutomationPages(classicTools).forEach((tools, index) => {
    const firstIndex = index * PORTFOLIO_CLASSIC_TOOLS_PER_PAGE;
    pages.push(numbered(renderClassicAutomation(data, tools, language, firstIndex), "automation", "automation.classic", text.selectedAutomation));
  });
  selectedTools.filter((tool) => resolveAutomationLayout(data, tool.id) !== "automation.classic").forEach((tool, index) => {
    const layout = resolveAutomationLayout(data, tool.id);
    pages.push(numbered(renderAutomation(data, tool, layout, language, index), "automation", layout, text.selectedAutomation));
  });
  const credentialPages = portfolioCredentialPages(data);
  credentialPages.forEach((credentialPage, pageIndex) => {
    pages.push(numbered(renderCredentials(language, credentialPage, pageIndex, credentialPages.length), "credentials", credentialPage.layout, text.credentials));
  });
  pages.push(numbered(renderClosing(data, language, selectedProjects), "closing", layouts.closing, layouts.closing === "closing.white" ? text.connect : undefined));
  return pages.join("");
};

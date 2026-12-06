import type {
  AutomationLayout,
  ClosingLayout,
  CoverLayout,
  CredentialsLayout,
  PortfolioCredential,
  PortfolioLayoutPreferences,
  PortfolioProject,
  PortfolioRuntimeData,
  ProfileLayout,
  ProjectIndexLayout,
  ProjectLayout,
} from "../types/portfolio";
import type { CredentialPreviewProfile } from "../types/credential";
import type { Language } from "../shared/format";
import { estimateIndexEntryHeight, splitIndexByHeight } from "./indexFit";

export interface PortfolioLayoutOption<T extends string> {
  id: T;
  label: string;
  description: string;
  preview: string;
}

export const coverLayoutOptions: readonly PortfolioLayoutOption<CoverLayout>[] = [
  { id: "cover.classic", label: "Classic Minimal", description: "Bold color cover that works without an image.", preview: "classic" },
  { id: "cover.split-image", label: "Split Image", description: "Identity-led cover with a tall project image.", preview: "split" },
  { id: "cover.horizontal", label: "Horizontal Editorial", description: "Wide project image with an editorial introduction.", preview: "horizontal" },
];

export const profileLayoutOptions: readonly PortfolioLayoutOption<ProfileLayout>[] = [
  { id: "profile.classic", label: "Classic Split", description: "Compact profile with a strong colored rail.", preview: "classic" },
  { id: "profile.portrait", label: "Portrait Profile", description: "Large portrait, profile statement and capability cards.", preview: "portrait" },
  { id: "profile.capability", label: "Capability Profile", description: "Capability-led profile with a contact sidebar.", preview: "capability" },
];

export const indexLayoutOptions: readonly PortfolioLayoutOption<ProjectIndexLayout>[] = [
  { id: "index.classic", label: "Classic List", description: "Reliable two-column list, ten projects per page.", preview: "classic" },
  { id: "index.visual", label: "Visual Grid", description: "Image-led grid, twelve projects per page.", preview: "visual" },
  { id: "index.editorial", label: "Editorial Index", description: "Numbered list for long titles, eight projects per page.", preview: "editorial" },
];

/**
 * Projects one index page always holds (ADR-043), measured on the A4 landscape page with every row at its tallest:
 * ~100-character name, long location and role, video link (`node tools/portfolio-index-check.mjs --probe`).
 * Visual Grid prints exactly this many; Classic and Editorial take more when the text is short (ADR-051).
 */
export const PORTFOLIO_INDEX_CAPACITY: Record<ProjectIndexLayout, number> = {
  "index.classic": 10,
  "index.visual": 12,
  "index.editorial": 8,
};

/** The most a page holds with one-line entries, measured on the page (ADR-051). */
export const PORTFOLIO_INDEX_MAXIMUM: Record<ProjectIndexLayout, number> = {
  "index.classic": 16,
  "index.visual": 12,
  "index.editorial": 10,
};

/**
 * Splits the selection into index pages, in order. An empty selection still prints one page. The pages depend on
 * the language: its strings decide how tall the entries are.
 */
export const portfolioIndexPages = (projects: readonly PortfolioProject[], layout: ProjectIndexLayout, language: Language = "en"): PortfolioProject[][] => {
  const known: ProjectIndexLayout = PORTFOLIO_INDEX_CAPACITY[layout] ? layout : "index.classic";
  const size = PORTFOLIO_INDEX_CAPACITY[known];
  if (known === "index.visual") {
    return Array.from({ length: Math.max(1, Math.ceil(projects.length / size)) }, (_, page) => projects.slice(page * size, (page + 1) * size));
  }
  return splitIndexByHeight(projects, (project) => estimateIndexEntryHeight(project, language, known), known, size, PORTFOLIO_INDEX_MAXIMUM[known]);
};

export const projectLayoutOptions: readonly PortfolioLayoutOption<Exclude<ProjectLayout, "feature" | "standard" | "compact">>[] = [
  { id: "project.classic", label: "Classic", description: "The reliable original image-and-content layout.", preview: "classic" },
  { id: "project.balanced", label: "Balanced", description: "Hero image, project facts and contribution summary.", preview: "balanced" },
  { id: "project.editorial", label: "Editorial", description: "Large editorial image with a supporting detail crop.", preview: "editorial" },
  { id: "project.technical", label: "Technical", description: "Engineering-led layout with a strong information rail.", preview: "technical" },
  { id: "project.portrait", label: "Portrait", description: "Best for tall bridge, tower or vertical model imagery.", preview: "portrait" },
  { id: "project.evidence", label: "Evidence", description: "Two visuals and three clearly separated contributions.", preview: "evidence" },
];

export const PORTFOLIO_CLASSIC_TOOLS_PER_PAGE = 3;
export const PORTFOLIO_WORKFLOW_STEP_LINES = 3;

export const automationLayoutOptions: readonly PortfolioLayoutOption<AutomationLayout>[] = [
  { id: "automation.classic", label: "Classic Overview", description: `Up to ${PORTFOLIO_CLASSIC_TOOLS_PER_PAGE} tools per page.`, preview: "automation-classic" },
  { id: "automation.workflow", label: "Workflow", description: "A step-by-step case study page for each tool.", preview: "workflow" },
  { id: "automation.input-geometry", label: "Input to Geometry", description: "Two Landscape visuals linked as a Flow, with a concise brief below.", preview: "geometry" },
];

/** Splits the already-ordered Classic selection without dropping or reordering tools. */
export const portfolioClassicAutomationPages = <T>(tools: readonly T[]): T[][] =>
  Array.from({ length: Math.ceil(tools.length / PORTFOLIO_CLASSIC_TOOLS_PER_PAGE) }, (_, page) => {
    const start = page * PORTFOLIO_CLASSIC_TOOLS_PER_PAGE;
    return tools.slice(start, start + PORTFOLIO_CLASSIC_TOOLS_PER_PAGE);
  });

export const credentialsLayoutOptions: readonly PortfolioLayoutOption<CredentialsLayout>[] = [
  { id: "credentials.dual", label: "Dual Documents", description: "Two equal document frames with concise metadata.", preview: "dual" },
  { id: "credentials.bands", label: "Document Bands", description: "Flexible horizontal bands for mixed document formats.", preview: "bands" },
];

/** Orientation of each Credentials layout's document frame (`.portfolio-document-frame` is 4 / 3, Landscape). */
export const credentialsLayoutDocumentProfile: Record<CredentialsLayout, CredentialPreviewProfile> = {
  "credentials.dual": "landscape",
  "credentials.bands": "landscape",
};

export const closingLayoutOptions: readonly PortfolioLayoutOption<ClosingLayout>[] = [
  { id: "closing.classic", label: "Classic Centered", description: "Minimal centered closing page.", preview: "classic" },
  { id: "closing.blue", label: "Blue Closing", description: "High-impact brand closing without an image dependency.", preview: "blue" },
  { id: "closing.white", label: "White Closing", description: "Editorial closing with contact panel and project image.", preview: "white" },
];

export const modernPortfolioLayouts: PortfolioLayoutPreferences = {
  configVersion: 2,
  cover: "cover.horizontal",
  profile: "profile.capability",
  index: "index.visual",
  projectDefault: "project.balanced",
  projectOverrides: {},
  automationDefault: "automation.workflow",
  automationOverrides: {},
  credentials: "credentials.bands",
  credentialOverrides: {},
  includeCredentials: false,
  closing: "closing.blue",
};

export const legacyPortfolioLayouts: PortfolioLayoutPreferences = {
  ...modernPortfolioLayouts,
  cover: "cover.classic",
  profile: "profile.classic",
  index: "index.classic",
  projectDefault: "project.classic",
  automationDefault: "automation.classic",
  closing: "closing.classic",
};

const isOption = <T extends string>(value: unknown, options: readonly PortfolioLayoutOption<T>[]): value is T =>
  typeof value === "string" && options.some((option) => option.id === value);

const isProjectLayout = (value: unknown): value is ProjectLayout =>
  value === "feature" || value === "standard" || value === "compact" || isOption(value, projectLayoutOptions);

export const normalizePortfolioLayouts = (
  value: Partial<PortfolioLayoutPreferences> | null | undefined,
  fallback: PortfolioLayoutPreferences = legacyPortfolioLayouts,
): PortfolioLayoutPreferences => ({
  configVersion: 2,
  cover: isOption(value?.cover, coverLayoutOptions) ? value.cover : fallback.cover,
  profile: isOption(value?.profile, profileLayoutOptions) ? value.profile : fallback.profile,
  index: isOption(value?.index, indexLayoutOptions) ? value.index : fallback.index,
  projectDefault: isOption(value?.projectDefault, projectLayoutOptions) ? value.projectDefault : fallback.projectDefault,
  projectOverrides: Object.fromEntries(Object.entries(value?.projectOverrides ?? {}).filter((entry): entry is [string, ProjectLayout] => isProjectLayout(entry[1]))),
  automationDefault: isOption(value?.automationDefault, automationLayoutOptions) ? value.automationDefault : fallback.automationDefault,
  automationOverrides: Object.fromEntries(Object.entries(value?.automationOverrides ?? {}).filter((entry): entry is [string, AutomationLayout] => isOption(entry[1], automationLayoutOptions))),
  credentials: isOption(value?.credentials, credentialsLayoutOptions) ? value.credentials : fallback.credentials,
  credentialOverrides: Object.fromEntries(Object.entries(value?.credentialOverrides ?? {}).filter((entry): entry is [string, CredentialsLayout] => isOption(entry[1], credentialsLayoutOptions))),
  includeCredentials: value?.includeCredentials ?? fallback.includeCredentials,
  closing: isOption(value?.closing, closingLayoutOptions) ? value.closing : fallback.closing,
});

export const resolveProjectLayout = (data: PortfolioRuntimeData, projectId: string, _legacy?: ProjectLayout): ProjectLayout =>
  data.content.layouts.projectOverrides[projectId] ?? data.content.layouts.projectDefault;

export const resolveAutomationLayout = (data: PortfolioRuntimeData, toolId: string): AutomationLayout =>
  data.content.layouts.automationOverrides[toolId] ?? data.content.layouts.automationDefault;

export const resolveCredentialLayout = (data: PortfolioRuntimeData, credentialId: string): CredentialsLayout =>
  data.content.layouts.credentialOverrides[credentialId] ?? data.content.layouts.credentials;

export const PORTFOLIO_CREDENTIALS_PER_PAGE = 2;

/**
 * What a layout prints of a list it cannot paginate. The renderer slices with these numbers and the Pre-publish
 * check reports every slice as a recommendation, so content is never dropped without the editor knowing (§8.4).
 */
export const PORTFOLIO_PROFILE_CARD_GROUPS = 3;
export const PORTFOLIO_PROFILE_CARD_ITEMS = 4;
/** Capability cards: the groups chosen in Background › Profile page, in Professional Profile order; none chosen = the first. */
export const portfolioCapabilityGroups = (data: PortfolioRuntimeData): PortfolioRuntimeData["content"]["skillGroups"] => {
  const chosen = data.content.profilePage.skillGroupIds;
  return (chosen ? data.content.skillGroups.filter((group) => chosen.includes(group.id)) : data.content.skillGroups).slice(0, PORTFOLIO_PROFILE_CARD_GROUPS);
};

/**
 * Responsibilities a project offers the Portfolio: the ones chosen in Projects & tools (in the project's own order),
 * or all of them when nothing was chosen. Layouts then print the first portfolioContributionLimit of these.
 */
export const portfolioProjectResponsibilities = (data: PortfolioRuntimeData, project: PortfolioRuntimeData["projects"][number]) => {
  const available = project.responsibilities.filter((point) => point.text.en.trim());
  const chosen = data.content.projectResponsibilities?.[project.id];
  return chosen ? available.filter((point) => chosen.includes(point.id)) : available;
};

export const portfolioContributionLimit = (layout: ProjectLayout): number =>
  layout === "project.editorial" ? 1 : layout === "project.classic" || layout === "feature" || layout === "standard" || layout === "compact" ? 5 : 3;

export interface PortfolioCredentialPage {
  layout: CredentialsLayout;
  credentials: PortfolioCredential[];
  /** Position of the page's first credential in the selection, so numbering continues across pages. */
  firstIndex: number;
}

export const selectedPortfolioCredentials = (data: PortfolioRuntimeData): PortfolioCredential[] =>
  (data.credentials ?? []).filter((item) => item.includeInPortfolio).sort((a, b) => a.portfolioOrder - b.portfolioOrder);

/**
 * Credentials in Profile order, PORTFOLIO_CREDENTIALS_PER_PAGE per page. Neighbours that share a layout fill a page
 * together; an item with a different layout (an override) starts a new page. An empty selection still yields one
 * page in the default layout so it keeps its placeholders.
 */
export const portfolioCredentialPages = (data: PortfolioRuntimeData): PortfolioCredentialPage[] => {
  if (!data.content.layouts.includeCredentials) return [];
  const selected = selectedPortfolioCredentials(data);
  if (!selected.length) return [{ layout: data.content.layouts.credentials, credentials: [], firstIndex: 0 }];
  return selected.reduce<PortfolioCredentialPage[]>((pages, credential, index) => {
    const layout = resolveCredentialLayout(data, credential.id);
    const last = pages[pages.length - 1];
    if (last && last.layout === layout && last.credentials.length < PORTFOLIO_CREDENTIALS_PER_PAGE) last.credentials.push(credential);
    else pages.push({ layout, credentials: [credential], firstIndex: index });
    return pages;
  }, []);
};

export const portfolioPageCount = (data: PortfolioRuntimeData, language: Language = "en"): number => {
  const selectedTools = data.tools.filter((tool) => tool.includeInPortfolio);
  const toolLayouts = selectedTools.map((tool) => resolveAutomationLayout(data, tool.id));
  const classicPages = portfolioClassicAutomationPages(toolLayouts.filter((layout) => layout === "automation.classic")).length;
  const automationPages = classicPages + toolLayouts.filter((layout) => layout !== "automation.classic").length;
  const projects = data.projects.filter((project) => project.includeInPortfolio);
  // Cover, profile and closing, then the index pages (as many as the selection needs) and one page per project.
  return 3
    + portfolioIndexPages(projects, data.content.layouts.index, language).length
    + projects.length
    + automationPages
    + portfolioCredentialPages(data).length;
};

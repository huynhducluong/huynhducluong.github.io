import { portfolioContentSeed } from "../data/portfolioSeed";
import type { LocalizedText } from "../types/career";
import type {
  PortfolioContent,
  PortfolioCoverHighlight,
  PortfolioImageOverlay,
  PortfolioProfilePage,
  PortfolioProfileStat,
  PortfolioRuntimeData,
} from "../types/portfolio";

/** Content as stored: drafts saved before a field existed simply lack it; normalizing fills it from what they printed. */
type PortfolioContentV2Field = "coverStatement" | "coverHighlight" | "footerText" | "automationStatement" | "experienceYears" | "profilePage" | "projectResponsibilities" | "projectText";
type StoredPortfolioContent = Omit<PortfolioContent, PortfolioContentV2Field> & Partial<Pick<PortfolioContent, PortfolioContentV2Field>>;
import { supabase } from "./supabaseClient";
import {
  projectFromRow,
  toolFromRow,
  type ProjectRow,
  type ToolRow,
} from "./supabasePortfolioRepository";
import { loadActiveProfileDocumentRelease } from "./profileDocumentRepository";
import { withoutTrashed } from "./activeContent";
import { normalizeProfile } from "../shared/format";
import { isPublicPdfAllowed } from "../shared/publicPdfPolicy";
import { sortByMasterContentOrder } from "../shared/contentOrder";
import { NoPublishedReleaseError } from "../shared/noPublishedRelease";
import { legacyPortfolioLayouts, normalizePortfolioLayouts } from "../portfolio/layouts";

interface PortfolioContentRow {
  version: string;
  title: string;
  year: string;
  kicker: LocalizedText | string;
  about_kicker: LocalizedText | string;
  about_heading: LocalizedText | string;
  closing_kicker: LocalizedText | string;
  closing_heading: LocalizedText | string;
  closing_text: LocalizedText | string;
  theme: PortfolioContent["theme"];
  profile: PortfolioContent["profile"];
  skill_groups: PortfolioContent["skillGroups"];
}

const localized = (value: LocalizedText | string | null | undefined, fallback: LocalizedText): LocalizedText => {
  if (typeof value === "string") return { en: value, vi: "" };
  return value
    ? { en: String(value.en ?? ""), vi: String(value.vi ?? "") }
    : structuredClone(fallback);
};

const normalizeImageOverlay = (
  value: Partial<PortfolioImageOverlay> | null | undefined,
): PortfolioImageOverlay => {
  const opacity = Number(value?.opacity);
  return {
    enabled: value?.enabled ?? portfolioContentSeed.imageOverlay.enabled,
    opacity: Number.isFinite(opacity)
      ? Math.min(1, Math.max(0, opacity))
      : portfolioContentSeed.imageOverlay.opacity,
  };
};

const profileStats: PortfolioProfileStat[] = ["projects", "tools", "experience", "credentials"];
const isProfileStat = (value: unknown): value is PortfolioProfileStat => profileStats.includes(value as PortfolioProfileStat);
const normalizeProfileStat = (value: unknown, fallback: PortfolioProfileStat): PortfolioProfileStat =>
  value === "capabilities" ? "experience" : isProfileStat(value) ? value : fallback;

/** Drafts saved before these fields existed print exactly what they printed before. */
const normalizeProfilePage = (value: Partial<PortfolioProfilePage> | null | undefined): PortfolioProfilePage => ({
  skillGroupIds: Array.isArray(value?.skillGroupIds) ? value.skillGroupIds.filter((id: unknown): id is string => typeof id === "string") : null,
  stats: [
    normalizeProfileStat(value?.stats?.[0], portfolioContentSeed.profilePage.stats[0]),
    normalizeProfileStat(value?.stats?.[1], portfolioContentSeed.profilePage.stats[1]),
  ],
});

const normalizeCoverHighlight = (value: Partial<PortfolioCoverHighlight> | null | undefined): PortfolioCoverHighlight => value
  ? {
    kicker: localized(value.kicker as LocalizedText | string, { en: "", vi: "" }),
    lines: (Array.isArray(value.lines) ? value.lines : []).slice(0, 3).map((line: unknown) => localized(line as LocalizedText | string, { en: "", vi: "" })),
  }
  : structuredClone(portfolioContentSeed.coverHighlight);

export const normalizePortfolioContent = (content: StoredPortfolioContent): PortfolioContent => ({
  ...content,
  allowPdf: isPublicPdfAllowed(content),
  coverStatement: localized((content as Partial<PortfolioContent>).coverStatement as LocalizedText | undefined, localized(content.aboutHeading as LocalizedText | string, portfolioContentSeed.aboutHeading)),
  coverHighlight: normalizeCoverHighlight((content as Partial<PortfolioContent>).coverHighlight),
  footerText: localized((content as Partial<PortfolioContent>).footerText as LocalizedText | undefined, localized(content.kicker as LocalizedText | string, portfolioContentSeed.kicker)),
  automationStatement: localized((content as Partial<PortfolioContent>).automationStatement as LocalizedText | undefined, portfolioContentSeed.automationStatement),
  experienceYears: Number.isInteger(content.experienceYears) && Number(content.experienceYears) >= 0 ? Number(content.experienceYears) : undefined,
  profilePage: normalizeProfilePage((content as Partial<PortfolioContent>).profilePage),
  // Opt-in: drafts saved before the choice existed keep printing their summaries.
  projectText: content.projectText === "story" ? "story" : "summary",
  projectResponsibilities: Object.fromEntries(Object.entries(content.projectResponsibilities ?? {})
    .filter((entry): entry is [string, string[]] => Array.isArray(entry[1]))
    .map(([id, ids]) => [id, ids.filter((item): item is string => typeof item === "string")])),
  kicker: localized(content.kicker as LocalizedText | string, portfolioContentSeed.kicker),
  aboutKicker: localized(content.aboutKicker as LocalizedText | string, portfolioContentSeed.aboutKicker),
  aboutHeading: localized(content.aboutHeading as LocalizedText | string, portfolioContentSeed.aboutHeading),
  closingKicker: localized(content.closingKicker as LocalizedText | string, portfolioContentSeed.closingKicker),
  closingHeading: localized(content.closingHeading as LocalizedText | string, portfolioContentSeed.closingHeading),
  closingText: localized(content.closingText as LocalizedText | string, portfolioContentSeed.closingText),
  imageOverlay: normalizeImageOverlay((content as Partial<PortfolioContent>).imageOverlay),
  layouts: normalizePortfolioLayouts((content as Partial<PortfolioContent>).layouts, legacyPortfolioLayouts),
  mediaAssignments: {
    projects: content.mediaAssignments?.projects ?? {},
    tools: content.mediaAssignments?.tools ?? {},
    ...(content.mediaAssignments?.feature?.projectId ? { feature: { projectId: content.mediaAssignments.feature.projectId, ...(content.mediaAssignments.feature.mediaId ? { mediaId: content.mediaAssignments.feature.mediaId } : {}) } } : {}),
  },
  profile: normalizeProfile(content.profile),
});

export const normalizePortfolioRuntimeData = (runtime: PortfolioRuntimeData): PortfolioRuntimeData => {
  const hadLayoutConfig = Boolean((runtime.content as Partial<PortfolioContent>).layouts);
  const content = normalizePortfolioContent(runtime.content);
  if (!hadLayoutConfig) {
    content.layouts.projectOverrides = Object.fromEntries(runtime.projects
      .filter((project) => project.portfolioLayout === "feature" || project.portfolioLayout === "standard" || project.portfolioLayout === "compact")
      .map((project) => [project.id, project.portfolioLayout]));
  }
  return {
    ...runtime,
    content,
    credentials: runtime.credentials ?? [],
  };
};

const contentFromRow = (row: PortfolioContentRow): PortfolioContent => normalizePortfolioContent({
  version: row.version,
  title: row.title,
  year: row.year,
  kicker: localized(row.kicker, portfolioContentSeed.kicker),
  aboutKicker: localized(row.about_kicker, portfolioContentSeed.aboutKicker),
  aboutHeading: localized(row.about_heading, portfolioContentSeed.aboutHeading),
  closingKicker: localized(row.closing_kicker, portfolioContentSeed.closingKicker),
  closingHeading: localized(row.closing_heading, portfolioContentSeed.closingHeading),
  closingText: localized(row.closing_text, portfolioContentSeed.closingText),
  theme: row.theme ?? { presetId: "personal-blue" },
  imageOverlay: structuredClone(portfolioContentSeed.imageOverlay),
  layouts: structuredClone(legacyPortfolioLayouts),
  mediaAssignments: structuredClone(portfolioContentSeed.mediaAssignments),
  profile: normalizeProfile(row.profile),
  skillGroups: row.skill_groups ?? [],
});

export const loadPortfolioDraftData = async (): Promise<PortfolioRuntimeData> => {
  const [contentResult, projectResult, toolResult] = await Promise.all([
    supabase.from("portfolio_content").select("*").eq("id", "primary").maybeSingle(),
    supabase.from("projects").select("*, project_images(*, project_image_crops(*), project_media_crops(*))").is("deleted_at", null).order("display_order").order("id"),
    supabase.from("automation_tools").select("*, tool_images(*, tool_media_crops(*))").is("deleted_at", null).order("display_order").order("id"),
  ]);
  if (contentResult.error) throw contentResult.error;
  if (projectResult.error) throw projectResult.error;
  if (toolResult.error) throw toolResult.error;

  return {
    content: contentResult.data
      ? contentFromRow(contentResult.data as PortfolioContentRow)
      : structuredClone(portfolioContentSeed),
    projects: sortByMasterContentOrder(
      withoutTrashed(projectResult.data as ProjectRow[]).map(projectFromRow),
      (item) => item.displayOrder,
    ),
    tools: sortByMasterContentOrder(
      withoutTrashed(toolResult.data as ToolRow[]).map(toolFromRow),
      (item) => item.displayOrder,
    ),
    credentials: [],
  };
};
export const loadPublishedPortfolioRelease = async (): Promise<PortfolioRuntimeData> => {
  let activeError: unknown;
  try {
    const activeRelease = await loadActiveProfileDocumentRelease<PortfolioRuntimeData>("portfolio");
    if (activeRelease) return normalizePortfolioRuntimeData(activeRelease);
  } catch (error) {
    // Fall through to the legacy release table until the library migration is applied.
    activeError = error;
  }
  const { data, error } = await supabase
    .from("portfolio_releases")
    .select("payload")
    .order("published_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!data?.payload) {
    // If the first query failed, an empty answer from the second proves nothing: it is a failure to load.
    if (activeError) throw activeError;
    throw new NoPublishedReleaseError("Portfolio");
  }
  return normalizePortfolioRuntimeData(data.payload as PortfolioRuntimeData);
};

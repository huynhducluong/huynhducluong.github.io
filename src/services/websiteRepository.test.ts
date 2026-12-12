import { beforeEach, describe, expect, it, vi } from "vitest";
import { professionalProfileSeed, websiteContentSeed } from "../data/websiteSeed";
import type { PortfolioProject } from "../types/portfolio";
import type { WebsiteRuntimeData } from "../types/website";

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  rpc: vi.fn(),
  upsert: vi.fn(),
}));

vi.mock("./supabaseClient", () => ({
  supabase: { from: mocks.from, rpc: mocks.rpc },
}));

import { LEGACY_WEBSITE_FOCUS, loadPublishedWebsiteRelease, loadWebsiteDraftData, publishWebsiteRelease, saveProfessionalProfile, saveWebsiteContent } from "./websiteRepository";

const tagline = { en: "Example tagline", vi: "Câu giới thiệu mẫu" };

const project = (id: string, displayOrder: number, status: PortfolioProject["status"], websiteVisible = true): WebsiteRuntimeData["projects"][number] => ({
  id,
  slug: id,
  name: { en: id, vi: id },
  location: { en: "HCMC", vi: "TP.HCM" },
  summary: { en: "Summary", vi: "Tóm tắt" },
  challenge: { en: "Challenge", vi: "Thách thức" },
  approach: { en: "Approach", vi: "Giải pháp" },
  outcome: { en: "Outcome", vi: "Kết quả" },
  isCurrent: false,
  responsibilities: [],
  technologies: [],
  images: [],
  featured: false,
  status,
  displayOrder,
  includeInPortfolio: false,
  portfolioOrder: 0,
  portfolioLayout: "standard",
  includeInCv: false,
  cvOrder: 0,
  cvDisplay: "compact",
  cvShowSummary: false,
  cvResponsibilityIds: [],
  websiteVisible,
});

const runtime = (): WebsiteRuntimeData => ({
  content: structuredClone(websiteContentSeed),
  professional: structuredClone(professionalProfileSeed),
  projects: [
    project("later", 2, "published"),
    project("draft", 0, "draft"),
    project("hidden", 1, "published", false),
    project("first", 1, "published"),
  ],
  tools: [],
});

describe("Website save and publish contracts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.upsert.mockResolvedValue({ error: null });
    mocks.from.mockReturnValue({ upsert: mocks.upsert });
    mocks.rpc.mockResolvedValue({ error: null });
  });

  it("saves the editable Website content to the primary draft", async () => {
    const content = Object.assign({ ...websiteContentSeed, heroTagline: tagline }, {
      focus: { en: "Changed legacy focus", vi: "Thay đổi dữ liệu cũ" },
    });
    await saveWebsiteContent(content);
    expect(mocks.from).toHaveBeenCalledWith("website_content");
    expect(mocks.upsert).toHaveBeenCalledWith(expect.objectContaining({
      id: "primary",
      version: websiteContentSeed.version,
      hero_tagline: tagline,
      focus: LEGACY_WEBSITE_FOCUS,
      content_selection: websiteContentSeed.contentSelection,
    }));
  });

  it("publishes one filtered, ordered snapshot through the transactional RPC", async () => {
    const draft = runtime();
    draft.content.heroTagline = tagline;
    Object.assign(draft.content, { focus: { en: "Changed legacy focus", vi: "Thay đổi dữ liệu cũ" } });
    await publishWebsiteRelease(draft);
    expect(mocks.rpc).toHaveBeenCalledOnce();
    const [name, args] = mocks.rpc.mock.calls[0] as [string, {
      p_version: string;
      p_payload: WebsiteRuntimeData & {
        content: WebsiteRuntimeData["content"] & { focus: typeof LEGACY_WEBSITE_FOCUS };
      };
    }];
    expect(name).toBe("publish_website");
    expect(args.p_version).toBe(websiteContentSeed.version);
    expect(args.p_payload.content.heroTagline).toEqual(tagline);
    expect(args.p_payload.content["focus"]).toEqual(LEGACY_WEBSITE_FOCUS);
    expect(args.p_payload.projects.map((item) => item.id)).toEqual(["first", "later"]);
  });

  it("saves the shared Professional Profile through its transactional RPC", async () => {
    await saveProfessionalProfile(professionalProfileSeed);
    expect(mocks.rpc).toHaveBeenCalledWith("save_professional_profile", {
      p_profile: professionalProfileSeed.profile,
      p_experiences: professionalProfileSeed.experiences,
      p_education: professionalProfileSeed.education,
      p_skill_groups: professionalProfileSeed.skillGroups,
      p_languages: professionalProfileSeed.languages,
    });
  });
});

describe("Website Hero tagline reads", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it.each([
    ["custom", tagline, tagline],
    ["null", null, websiteContentSeed.heroTagline],
    ["empty", { en: "", vi: "" }, { en: "", vi: "" }],
  ] as const)("reads the %s tagline from the draft row", async (_case, hero_tagline, expected) => {
    mocks.from.mockImplementation((table: string) => {
      if (table === "website_content" || table === "professional_profile") {
        const data = table === "website_content" ? { hero_tagline, content_selection: websiteContentSeed.contentSelection } : null;
        return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data, error: null }) }) }) };
      }
      return { select: () => ({ is: () => ({ order: () => ({ order: async () => ({ data: [], error: null }) }) }) }) };
    });

    const { content } = await loadWebsiteDraftData();
    expect(content.heroTagline).toEqual(expected);
    if (hero_tagline === null) expect(content.heroTagline).not.toBe(websiteContentSeed.heroTagline);
  });

  it.each([
    ["old", undefined, websiteContentSeed.heroTagline],
    ["custom", tagline, tagline],
    ["empty", { en: "", vi: "" }, { en: "", vi: "" }],
  ] as const)("reads the %s tagline from the release payload", async (_case, heroTagline, expected) => {
    const { heroTagline: _original, ...fields } = websiteContentSeed;
    const content = heroTagline === undefined ? fields : { ...fields, heroTagline };
    const payload = { ...runtime(), content };
    mocks.from.mockReturnValue({
      select: () => ({ order: () => ({ limit: () => ({ maybeSingle: async () => ({ data: { payload }, error: null }) }) }) }),
    });

    expect((await loadPublishedWebsiteRelease()).content.heroTagline).toEqual(expected);
  });

  it("ignores focus stored in a legacy release payload", async () => {
    const expected = runtime();
    const payload = structuredClone(expected);
    Object.assign(payload.content, { focus: { en: "Legacy focus", vi: "Dữ liệu cũ" } });
    mocks.from.mockReturnValue({
      select: () => ({ order: () => ({ limit: () => ({ maybeSingle: async () => ({ data: { payload }, error: null }) }) }) }),
    });

    const release = await loadPublishedWebsiteRelease();

    expect(release.content).toEqual(expected.content);
    expect(release.content).not.toHaveProperty("focus");
  });
});

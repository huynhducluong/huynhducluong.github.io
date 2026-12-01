import { describe, expect, it } from "vitest";
import { cvRuntimeSeed } from "../data/cvSeed";
import { escapeHtml } from "../shared/format";
import type { CvRuntimeData } from "../types/cvContent";
import { renderDynamicCv } from "./renderDynamicCv";

/** Text that would break out of an element or an attribute; `tag` tells the fields apart. */
const hostile = (tag: string): string => `${tag}<script>x</script>&"'`;
const both = (tag: string) => ({ en: hostile(tag), vi: hostile(tag) });

/** A CV with hostile text in every field group the page prints. */
const hostileCv = (): CvRuntimeData => {
  const data = structuredClone(cvRuntimeSeed);
  const { content } = data;
  content.version = hostile("version");
  content.pageOneProjectCount = 1;
  content.backgroundSelection = undefined;
  Object.assign(content.profile, {
    professionalTitle: both("title"), summary: both("summary"), location: both("location"),
    phone: hostile("phone"), email: hostile("email"), photoPath: `https://example.test/${hostile("photo")}`,
  });
  Object.assign(content.education[0], { field: both("field"), institution: both("institution"), classification: both("grade"), startDate: hostile("eduStart"), endDate: hostile("eduEnd") });
  content.credentials = [{
    id: "credential", kind: "course", relatedType: null, relatedId: null, title: both("credential"), issuer: both("issuer"),
    description: { en: "", vi: "" }, issuedOn: hostile("issued"), expiresOn: null, doesNotExpire: true,
    credentialNumber: "", verificationUrl: "", status: "published", displayOrder: 1,
  }];
  content.skillGroups[0].title = both("skillGroup");
  content.skillGroups[0].items[0].label = both("skill");
  Object.assign(content.languages[0], { name: both("language"), proficiency: both("proficiency") });
  Object.assign(content.experiences[0], { company: hostile("company"), startDate: hostile("jobStart"), endDate: hostile("jobEnd") });

  const detailed = data.detailedProjects[0];
  Object.assign(detailed, {
    name: both("project"), role: both("role"), location: both("place"), summary: both("projectSummary"), cvShowSummary: true,
    startDate: hostile("from"), endDate: hostile("to"),
    responsibilities: [{ id: "r1", text: both("duty") }], cvResponsibilityIds: ["r1"],
  });
  data.detailedProjects = [detailed];
  data.compactProjects = [{ ...structuredClone(detailed), name: both("compact"), location: both("compactPlace"), year: hostile("year") as unknown as number }];
  data.tools = [{ ...data.tools[0], name: hostile("tool"), solution: both("solution"), technologies: [hostile("technology")] }];
  return data;
};

/** Every tag whose value must show up on the page, escaped. */
const printed = [
  "version", "title", "summary", "location", "phone", "email", "photo", "field", "institution", "grade", "eduStart", "eduEnd",
  "credential", "issuer", "skillGroup", "skill", "language", "proficiency", "company", "jobStart", "jobEnd",
  "project", "role", "place", "projectSummary", "duty", "from", "to", "compact", "compactPlace", "year", "tool", "solution", "technology",
];
// Values the page shortens before printing (a date keeps year and month, an issue date keeps four characters).
const shortened = new Set(["issued"]);

describe("CV output is escaped exactly once (AGENTS §5.3, W-66)", () => {
  for (const language of ["en", "vi"] as const) {
    it(`keeps hostile text as text in every field group (${language})`, () => {
      const html = renderDynamicCv(hostileCv(), false, language);
      expect(html).not.toContain("<script>");
      expect(html).not.toContain("</script>");
      // Escaped twice, the reader would see "&amp;" or "&lt;" on the page.
      expect(html.match(/&amp;(amp|lt|gt|quot|#39);/g) ?? []).toEqual([]);
      // No quote escapes an attribute: every raw `&"'` run would contain the unescaped pair.
      expect(html).not.toContain(`&"'`);
      for (const tag of printed.filter((item) => !shortened.has(item))) {
        // A date is printed as "month/year" of its "-" parts; these hostile values have none, so they print whole.
        expect(html, tag).toContain(escapeHtml(hostile(tag)).slice(0, tag.length + "&lt;script&gt;".length));
      }
    });
  }

  it("escapes the contact links and the portrait's attributes", () => {
    const html = renderDynamicCv(hostileCv(), false, "en");
    expect(html).toContain(`href="tel:${escapeHtml(hostile("phone"))}"`);
    expect(html).toContain(`href="mailto:${escapeHtml(hostile("email"))}"`);
    expect(html).toContain(`src="${escapeHtml(`https://example.test/${hostile("photo")}`)}"`);
  });

  it("leaves the output for ordinary data unchanged", () => {
    expect(renderDynamicCv(structuredClone(cvRuntimeSeed), false, "en")).toMatchSnapshot("en");
    expect(renderDynamicCv(structuredClone(cvRuntimeSeed), false, "vi")).toMatchSnapshot("vi");
  });
});

import { PUBLIC_SITE_ORIGIN } from "../shared/documentWebLinks";
import { escapeHtml, profileName } from "../shared/format";
import type { Profile } from "../types/career";
import type { PageModel } from "./pageModel";

export const SITE_ORIGIN = PUBLIC_SITE_ORIGIN;
const DESCRIPTION_LIMIT = 160;
const graphemes = new Intl.Segmenter("en", { granularity: "grapheme" });
const sentences = new Intl.Segmenter("en", { granularity: "sentence" });
const MIN_DOCUMENT_DESCRIPTION = 100;
const documentSummaryDetails = "View the published professional profile, career background and selected work in this Career Hub document.";

export const seoDescription = (value: string): string => {
  const description = value.trim().replace(/\s+/gu, " ");
  if (description.length <= DESCRIPTION_LIMIT) return description;

  let end = 0;
  for (const { index, segment } of graphemes.segment(description)) {
    if (index + segment.length >= DESCRIPTION_LIMIT) break;
    end = index + segment.length;
  }
  const available = description.slice(0, end);
  const prefix = available.trimEnd();
  const wordEnd = description[end] === " " || available !== prefix ? -1 : prefix.lastIndexOf(" ");
  const shortened = wordEnd > 0 ? prefix.slice(0, wordEnd) : prefix;
  return /[.!?…]$/u.test(shortened) ? shortened : `${shortened}…`;
};

type StructuredData =
  | { person: { name: string; jobTitle: string } }
  | { breadcrumbs: { name: string; path: string }[] };

interface SeoOptions {
  path: string;
  baseUrl: string;
  siteName: string;
  imagePath?: string;
  type: "website" | "article";
  structuredData?: StructuredData;
}

const siteUrl = (path: string): string => new URL(path, SITE_ORIGIN).href;

const seoImage = (baseUrl: string, imagePath?: string): string => {
  if (imagePath?.trim() && URL.canParse(imagePath, siteUrl(baseUrl))) {
    const image = new URL(imagePath, siteUrl(baseUrl));
    if (image.origin === SITE_ORIGIN && image.pathname.startsWith(`${baseUrl}assets/media/`)) return image.href;
  }
  return siteUrl(`${baseUrl}assets/profile/profile.jpg`);
};

const renderStructuredData = (data: StructuredData, url: string): string => {
  const schema = "person" in data
    ? { "@context": "https://schema.org", "@type": "Person", ...data.person, url }
    : {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: data.breadcrumbs.map(({ name, path }, index) => ({
        "@type": "ListItem", position: index + 1, name, item: siteUrl(path),
      })),
    };
  const json = JSON.stringify(schema).replace(/</g, "\\u003c");
  return `<script type="application/ld+json">${json}</script>`;
};

export const renderSeoMeta = (
  { title, description }: Pick<PageModel, "title" | "description">,
  { path, baseUrl, siteName, imagePath, type, structuredData }: SeoOptions,
): string => {
  const url = siteUrl(path);
  const summary = seoDescription(description);
  const image = seoImage(baseUrl, imagePath);
  const meta = (attribute: "name" | "property", key: string, value: string): string =>
    `<meta ${attribute}="${key}" content="${escapeHtml(value)}">`;

  return [
    meta("name", "description", summary),
    `<link rel="canonical" href="${escapeHtml(url)}">`,
    meta("property", "og:title", title),
    meta("property", "og:description", summary),
    meta("property", "og:type", type),
    meta("property", "og:url", url),
    meta("property", "og:site_name", siteName),
    meta("property", "og:locale", "en_US"),
    meta("property", "og:image", image),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:title", title),
    meta("name", "twitter:description", summary),
    meta("name", "twitter:image", image),
    ...(structuredData ? [renderStructuredData(structuredData, url)] : []),
  ].join("\n");
};

type PublishedSummaryProfile = Pick<Profile, "summary" | "email" | "phone" | "location">;

const publicSummary = (profile?: PublishedSummaryProfile): string => {
  if (!profile) return "";
  const summary = profile.summary?.en?.trim();
  if (!summary) return "";
  const contactValues = [profile.email, profile.phone, profile.location?.en, profile.location?.vi]
    .map((value) => (value ?? "").trim().replace(/\s+/gu, " ").toLowerCase()).filter(Boolean);
  const contactPattern = /(?:mailto:|tel:|[^\s@]+@[^\s@]+\.[^\s@]+|\d(?:[ .()+-]*\d){8,}|\b(?:address|location|email|phone|telephone)\s*[:：]|địa chỉ\s*[:：])/iu;
  const numberedStreet = /\b\d+[a-z]?(?: [\p{L}.'’-]+){1,5} (?:street|road|avenue|lane|drive|boulevard|st\.|rd\.|ave\.)/iu;
  return summary.split(/\r?\n/u)
    .flatMap((line) => [...sentences.segment(line)].map(({ segment }) => segment.trim().replace(/\s+/gu, " ")))
    .filter((sentence) => sentence && !contactPattern.test(sentence) && !numberedStreet.test(sentence)
      && !contactValues.some((value) => sentence.toLowerCase().includes(value)))
    .join(" ");
};

export const renderPublicDocumentSeo = (
  profile: Pick<Profile, "name" | "professionalTitle">,
  kind: "cv" | "portfolio",
  baseUrl: string,
  professionalProfile?: PublishedSummaryProfile,
): { title: string; head: string } => {
  const name = profileName(profile.name, "en");
  const jobTitle = profile.professionalTitle.en.trim();
  const label = kind === "cv" ? "English CV" : "Portfolio";
  const title = `${name} | ${label}`;
  const introduction = `${label} of ${name}${jobTitle ? ` (${jobTitle})` : ""}.`;
  const summary = publicSummary(professionalProfile);
  let description = introduction;
  if (summary) {
    description = `${introduction} ${summary}`;
    if (seoDescription(description).length < MIN_DOCUMENT_DESCRIPTION) {
      description = description.length < MIN_DOCUMENT_DESCRIPTION
        ? `${description} ${documentSummaryDetails}`
        : `${introduction} ${documentSummaryDetails} ${summary}`;
    }
  }
  return {
    title,
    head: renderSeoMeta({ title, description }, {
      path: `${baseUrl}${kind}/`, baseUrl, siteName: name, type: "website",
    }),
  };
};

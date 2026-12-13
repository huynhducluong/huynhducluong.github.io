import type { PageContext } from "./pageModel";

interface DetailItem {
  slug?: string;
  status: string;
  websiteVisible?: boolean;
}

export const isWebsiteVisible = (item: DetailItem): boolean =>
  item.status === "published" && item.websiteVisible !== false;

export const normalizeDetailSlug = (slug: string): string | null => {
  const trimmed = slug.trim();
  return /^[a-z0-9_-]+$/i.test(trimmed) ? trimmed.toLowerCase() : null;
};

export type DetailKind = "project" | "tool";

export const detailPath = (kind: DetailKind, slug: string, baseUrl = "/"): string =>
  `${baseUrl}${kind}/${slug}/`;

export const isWebsitePreviewUrl = (url: URL): boolean =>
  url.searchParams.get("preview") === "1" || url.searchParams.get("embedded") === "1";

const detailRequest = ({ currentUrl, baseUrl }: PageContext, kind: DetailKind) => {
  const url = new URL(currentUrl);
  const pathPrefix = `${baseUrl}${kind}/`;
  const segment = url.pathname.startsWith(pathPrefix)
    ? url.pathname.slice(pathPrefix.length).replace(/\/$/, "")
    : "";
  return {
    url,
    segment,
    querySlug: url.searchParams.get("id")?.trim() ?? "",
  };
};

const hasPublicSlug = (items: DetailItem[], slug: string): DetailItem | undefined =>
  items.find((item) => isWebsiteVisible(item) && normalizeDetailSlug(item.slug ?? "") === slug);

export const requestedDetailSlug = (context: PageContext, kind: DetailKind, items: DetailItem[]): string => {
  const { segment, querySlug } = detailRequest(context, kind);
  if (!segment) return querySlug;
  const slug = normalizeDetailSlug(segment);
  return slug ? hasPublicSlug(items, slug)?.slug ?? "" : "";
};

export const legacyDetailRedirect = (context: PageContext, kind: DetailKind, snapshot: DetailItem[]): string | null => {
  const { url, segment, querySlug } = detailRequest(context, kind);
  if (segment || url.pathname !== `${context.baseUrl}${kind}/` || isWebsitePreviewUrl(url)) return null;
  const slug = normalizeDetailSlug(querySlug);
  if (!slug || !hasPublicSlug(snapshot, slug)) return null;
  const target = new URL(detailPath(kind, slug, context.baseUrl), url);
  const language = url.searchParams.get("lang");
  if (language !== null) target.searchParams.set("lang", language);
  return `${target.pathname}${target.search}${url.hash}`;
};

export const planPublicDetails = <T extends DetailItem>(
  kind: DetailKind,
  items: T[],
  warn: (message: string) => void,
): { item: T; slug: string }[] => {
  const seen = new Set<string>();
  const details: { item: T; slug: string }[] = [];
  for (const item of items.filter(isWebsiteVisible)) {
    if (!item.slug?.trim()) {
      warn(`Skipping published ${kind} with no slug.`);
      continue;
    }
    const slug = normalizeDetailSlug(item.slug);
    if (!slug) throw new Error(`Unsafe ${kind} slug: ${JSON.stringify(item.slug)}`);
    if (seen.has(slug)) {
      warn(`Skipping duplicate ${kind} slug: ${slug}`);
      continue;
    }
    seen.add(slug);
    details.push({ item, slug });
  }
  return details;
};

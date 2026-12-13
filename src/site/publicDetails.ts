export const isWebsiteVisible = (item: { status: string; websiteVisible?: boolean }): boolean =>
  item.status === "published" && item.websiteVisible !== false;

export const normalizeDetailSlug = (slug: string): string | null => {
  const trimmed = slug.trim();
  return /^[a-z0-9_-]+$/i.test(trimmed) ? trimmed.toLowerCase() : null;
};

export type DetailKind = "project" | "tool";

export const detailPath = (kind: DetailKind, slug: string, baseUrl = "/"): string =>
  `${baseUrl}${kind}/${slug}/`;

export const planPublicDetails = <T extends { slug?: string; status: string; websiteVisible?: boolean }>(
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

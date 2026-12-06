import type { DocumentReleaseSummary } from "../types/portfolio";

export const RELEASE_HISTORY_LIMIT = 20;

export interface ReleaseHistory<TRelease extends DocumentReleaseSummary = DocumentReleaseSummary> {
  releases: TRelease[];
  totalCount: number;
  limited: boolean;
}

/**
 * Keeps the newest releases and, when needed, prepends the active release so an older restored
 * snapshot never disappears from History. The repository still limits its main query to 20 rows.
 */
export const limitReleaseHistory = <TRelease extends DocumentReleaseSummary>(
  releases: TRelease[],
  totalCount = releases.length,
  activeRelease?: TRelease | null,
): ReleaseHistory<TRelease> => {
  const latest = releases.slice(0, RELEASE_HISTORY_LIMIT);
  const includesActive = activeRelease && latest.some((release) => release.id === activeRelease.id);
  return {
    releases: activeRelease && !includesActive ? [activeRelease, ...latest] : latest,
    totalCount,
    limited: totalCount > RELEASE_HISTORY_LIMIT,
  };
};

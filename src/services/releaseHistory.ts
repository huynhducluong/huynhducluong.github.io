import type { DocumentReleaseSummary } from "../types/portfolio";

export const RELEASE_HISTORY_LIMIT = 20;

export interface ReleaseHistory<TRelease extends DocumentReleaseSummary = DocumentReleaseSummary> {
  releases: TRelease[];
  totalCount: number;
  limited: boolean;
}

/**
 * Keeps the newest releases and, when needed, appends the older active release so a restored
 * snapshot never disappears from History or displaces the latest release. The repository still
 * limits its main query to 20 rows.
 */
export const limitReleaseHistory = <TRelease extends DocumentReleaseSummary>(
  releases: TRelease[],
  totalCount = releases.length,
  activeRelease?: TRelease | null,
): ReleaseHistory<TRelease> => {
  const latest = releases.slice(0, RELEASE_HISTORY_LIMIT);
  const includesActive = activeRelease && latest.some((release) => release.id === activeRelease.id);
  return {
    releases: activeRelease && !includesActive ? [...latest, activeRelease] : latest,
    totalCount,
    limited: totalCount > RELEASE_HISTORY_LIMIT,
  };
};

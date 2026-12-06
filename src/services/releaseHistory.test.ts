import { describe, expect, it } from "vitest";
import type { ProfileDocumentReleaseSummary } from "../types/profileDocument";
import { limitReleaseHistory, RELEASE_HISTORY_LIMIT } from "./releaseHistory";

const releases = (count: number): ProfileDocumentReleaseSummary[] => Array.from({ length: count }, (_, index) => ({
  id: `release-${index + 1}`,
  documentId: "document-1",
  version: `v${count - index}`,
  publishedAt: new Date(Date.UTC(2026, 0, count - index)).toISOString(),
  isActive: index === 0,
}));

describe("release History limit", () => {
  it.each([0, 12, 20])("keeps all %i releases when the total is within the limit", (count) => {
    const result = limitReleaseHistory(releases(count));

    expect(result.releases).toHaveLength(count);
    expect(result.totalCount).toBe(count);
    expect(result.limited).toBe(false);
  });

  it.each([21, 37])("keeps only the latest 20 of %i releases", (count) => {
    const result = limitReleaseHistory(releases(count));

    expect(result.releases).toHaveLength(RELEASE_HISTORY_LIMIT);
    expect(result.releases[0]?.id).toBe("release-1");
    expect(result.releases.at(-1)?.id).toBe(`release-${RELEASE_HISTORY_LIMIT}`);
    expect(result.totalCount).toBe(count);
    expect(result.limited).toBe(true);
  });

  it("appends an active release older than the latest 20 without dropping a recent release", () => {
    const allReleases = releases(37).map((release, index) => ({ ...release, isActive: index === 24 }));
    const result = limitReleaseHistory(allReleases, allReleases.length, allReleases[24]);

    expect(result.releases).toHaveLength(RELEASE_HISTORY_LIMIT + 1);
    expect(result.releases.slice(0, RELEASE_HISTORY_LIMIT).map((release) => release.id)).toEqual(
      allReleases.slice(0, RELEASE_HISTORY_LIMIT).map((release) => release.id),
    );
    expect(result.releases.at(-1)).toMatchObject({ id: "release-25", isActive: true });
  });
});

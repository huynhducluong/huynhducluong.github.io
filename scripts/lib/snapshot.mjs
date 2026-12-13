export const loadPublishedReleases = async ({ website, cv, portfolio }) => {
  const [websiteRelease, cvRelease, portfolioRelease] = await Promise.all([
    website(),
    cv(),
    portfolio(),
  ]);

  if (!websiteRelease) throw new Error("Website has no published release.");
  if (!cvRelease) throw new Error("CV has no published release.");
  if (!portfolioRelease) throw new Error("Portfolio has no published release.");

  return {
    website: websiteRelease,
    cv: cvRelease,
    portfolio: portfolioRelease,
  };
};

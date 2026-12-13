import { access, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { createServer } from "vite";
import { loadPublishedReleases } from "./lib/snapshot.mjs";

const root = process.cwd();
const distDirectory = path.join(root, "dist");
const dataDirectory = path.join(distDirectory, "data");

const writeJson = (fileName, value) =>
  writeFile(path.join(dataDirectory, fileName), `${JSON.stringify(value, null, 2)}\n`, "utf8");

const loadReleaseModules = async (server) => {
  const [websiteModule, cvModule, portfolioModule] = await Promise.all([
    server.ssrLoadModule("/src/services/websiteRepository.ts"),
    server.ssrLoadModule("/src/services/cvRepository.ts"),
    server.ssrLoadModule("/src/services/documentRepository.ts"),
  ]);

  return {
    website: websiteModule.loadPublishedWebsiteRelease,
    cv: () => cvModule.loadCvData({ preferRelease: true }),
    portfolio: portfolioModule.loadPublishedPortfolioRelease,
  };
};

export const runSnapshot = async () => {
  await access(distDirectory);
  const server = await createServer({
    root,
    appType: "custom",
    server: { middlewareMode: true },
  });

  let releases;
  try {
    releases = await loadPublishedReleases(await loadReleaseModules(server));
  } finally {
    await server.close();
  }

  await rm(dataDirectory, { recursive: true, force: true });
  await mkdir(dataDirectory, { recursive: true });
  await Promise.all([
    writeJson("website.json", releases.website),
    writeJson("cv.json", releases.cv),
    writeJson("portfolio.json", releases.portfolio),
  ]);
};

runSnapshot().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Snapshot failed: ${message}`);
  process.exitCode = 1;
});

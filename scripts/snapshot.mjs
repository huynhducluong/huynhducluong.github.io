import { access, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { createServer } from "vite";
import {
  assertMediaBudget,
  collectLocalMediaReferences,
  collectPublicStorageUrls,
  createMediaPlan,
  createSnapshotManifest,
  findSupabaseStorageReferences,
  loadPublishedReleases,
  mediaFileNameFromPath,
  releaseVersion,
  rewriteStorageUrls,
} from "./lib/snapshot.mjs";

const root = process.cwd();
const distDirectory = path.join(root, "dist");
const dataDirectory = path.join(distDirectory, "data");
const mediaDirectory = path.join(distDirectory, "assets", "media");

const writeJson = (fileName, value) =>
  writeFile(path.join(dataDirectory, fileName), `${JSON.stringify(value, null, 2)}\n`, "utf8");

const loadReleaseModules = async (server) => {
  const [websiteModule, cvModule, portfolioModule, configModule] = await Promise.all([
    server.ssrLoadModule("/src/services/websiteRepository.ts"),
    server.ssrLoadModule("/src/services/cvRepository.ts"),
    server.ssrLoadModule("/src/services/documentRepository.ts"),
    server.ssrLoadModule("/src/config/supabase.ts"),
  ]);

  return {
    loaders: {
      website: websiteModule.loadPublishedWebsiteRelease,
      cv: () => cvModule.loadCvData({ preferRelease: true }),
      portfolio: portfolioModule.loadPublishedPortfolioRelease,
    },
    supabaseConfig: configModule.supabaseConfig,
  };
};

const downloadMedia = async (url) => {
  let response;
  try {
    response = await fetch(url);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Could not download ${url}: ${reason}`);
  }
  if (!response.ok) throw new Error(`Could not download ${url}: HTTP ${response.status}`);
  return {
    url,
    contentType: response.headers.get("content-type") ?? "",
    bytes: Buffer.from(await response.arrayBuffer()),
  };
};

const validateWrittenSnapshot = async (base, mediaBytes) => {
  const fileNames = ["website.json", "cv.json", "portfolio.json"];
  const writtenReleases = await Promise.all(
    fileNames.map(async (fileName) =>
      JSON.parse(await readFile(path.join(dataDirectory, fileName), "utf8"))),
  );
  const staleUrls = writtenReleases.flatMap(findSupabaseStorageReferences);
  if (staleUrls.length) {
    throw new Error(`Storage URL remains in snapshot JSON: ${staleUrls[0]}`);
  }

  const references = new Set(
    writtenReleases.flatMap((release) => [...collectLocalMediaReferences(release, base)]),
  );
  await Promise.all(
    [...references].map((reference) =>
      access(path.join(mediaDirectory, mediaFileNameFromPath(reference, base))),
    ),
  );
  assertMediaBudget(mediaBytes);
};

export const runSnapshot = async () => {
  await access(distDirectory);
  const server = await createServer({
    root,
    appType: "custom",
    server: { middlewareMode: true },
  });

  let releases;
  let supabaseConfig;
  let base;
  try {
    const modules = await loadReleaseModules(server);
    releases = await loadPublishedReleases(modules.loaders);
    supabaseConfig = modules.supabaseConfig;
    base = server.config.base;
  } finally {
    await server.close();
  }

  const urlsByRelease = Object.fromEntries(
    Object.entries(releases).map(([name, release]) => [
      name,
      collectPublicStorageUrls(release, {
        supabaseUrl: supabaseConfig.url,
        storageBucket: supabaseConfig.storageBucket,
      }),
    ]),
  );
  const urls = [...new Set(Object.values(urlsByRelease).flatMap((items) => [...items]))].sort();
  const mediaPlan = createMediaPlan(await Promise.all(urls.map(downloadMedia)), base);
  const rewrittenReleases = Object.fromEntries(
    Object.entries(releases).map(([name, release]) => [name, rewriteStorageUrls(release, mediaPlan.media)]),
  );
  const manifest = createSnapshotManifest({
    generatedAt: new Date().toISOString(),
    releases,
    urlsByRelease,
    media: mediaPlan.media,
    files: mediaPlan.files,
  });

  await rm(dataDirectory, { recursive: true, force: true });
  await rm(mediaDirectory, { recursive: true, force: true });
  await mkdir(dataDirectory, { recursive: true });
  await mkdir(mediaDirectory, { recursive: true });
  await Promise.all([
    writeJson("website.json", rewrittenReleases.website),
    writeJson("cv.json", rewrittenReleases.cv),
    writeJson("portfolio.json", rewrittenReleases.portfolio),
    writeJson("manifest.json", manifest),
    ...[...mediaPlan.files.values()].map((file) =>
      writeFile(path.join(mediaDirectory, file.fileName), file.bytes),
    ),
  ]);

  const mediaBytes = [...mediaPlan.files.values()].reduce((total, file) => total + file.size, 0);
  await validateWrittenSnapshot(base, mediaBytes);
  console.log(
    [
      `Snapshot complete: ${mediaPlan.files.size} images, ${(mediaBytes / 1024 / 1024).toFixed(2)} MB`,
      `Website ${releaseVersion(releases.website)}`,
      `CV ${releaseVersion(releases.cv)}`,
      `Portfolio ${releaseVersion(releases.portfolio)}`,
    ].join(" | "),
  );
};

runSnapshot().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Snapshot failed: ${message}`);
  process.exitCode = 1;
});

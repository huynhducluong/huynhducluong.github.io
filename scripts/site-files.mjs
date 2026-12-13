import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const indexPages = [
  ["/", "website"],
  ["/projects/", "website"],
  ["/tools/", "website"],
  ["/cv/", "cv"],
  ["/portfolio/", "portfolio"],
];

const xmlEntities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };
const escapeXml = (value) => value.replace(/[&<>"']/g, (character) => xmlEntities[character]);

const lastmodDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}(?:T|$)/.test(value)) return null;
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? null : date.toISOString().slice(0, 10);
};

export const renderRobots = (origin) => `User-agent: *
Allow: /
Sitemap: ${new URL("/sitemap.xml", origin).href}
`;

export const renderSitemap = (entries, releases, origin) => {
  const detailPages = ["project", "tool"].flatMap((kind) => {
    const route = new RegExp(`^/${kind}/[a-z0-9_-]+/$`);
    return entries.filter((entry) => entry.type === kind).map((entry) => {
      if (!route.test(entry.path)) throw new Error(`Invalid prerendered ${kind} path: ${JSON.stringify(entry.path)}`);
      return [entry.path, "website"];
    });
  });
  const pages = new Map([...indexPages, ...detailPages]);
  const urls = [...pages].map(([route, release]) => {
    const loc = escapeXml(new URL(route, origin).href);
    const lastmod = lastmodDate(releases[release]?.publishedAt);
    return [
      "  <url>",
      `    <loc>${loc}</loc>`,
      ...(lastmod ? [`    <lastmod>${escapeXml(lastmod)}</lastmod>`] : []),
      "  </url>",
    ].join("\n");
  });
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls, "</urlset>", ""].join("\n");
};

export const runSiteFiles = async (dist = path.resolve("dist")) => {
  const readJson = async (file) => JSON.parse(await readFile(path.join(dist, "data", file), "utf8"));
  const [entries, manifest] = await Promise.all([readJson("prerendered.json"), readJson("manifest.json")]);
  const server = await createServer({ appType: "custom", server: { middlewareMode: true } });
  let files;
  try {
    const { SITE_ORIGIN } = await server.ssrLoadModule("/src/site/seoMeta.ts");
    files = {
      "robots.txt": renderRobots(SITE_ORIGIN),
      "sitemap.xml": renderSitemap(entries, manifest.releases, SITE_ORIGIN),
    };
  } finally {
    await server.close();
  }
  await Promise.all(Object.entries(files).map(([file, content]) => writeFile(path.join(dist, file), content, "utf8")));
  console.log("Generated robots.txt and sitemap.xml.");
};

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  runSiteFiles().catch((error) => {
    console.error(`Site files failed: ${error.message}`);
    process.exitCode = 1;
  });
}

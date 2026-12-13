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

const detailRedirect = String.raw`(() => {
  const match = /^\/(project|tool)\/([a-z0-9_-]+)\/?$/.exec(location.pathname);
  if (!match) return;
  const params = new URLSearchParams({ id: match[2] });
  const lang = new URLSearchParams(location.search).get("lang");
  if (lang !== null) params.set("lang", lang);
  location.replace("/" + match[1] + "/?" + params);
})();`;

export const renderNotFoundDocument = (model, listingTemplate, escapeHtml) => {
  const stylesheets = listingTemplate.match(/<link\b(?=[^>]*\brel="stylesheet")[^>]*>/g) ?? [];
  if (!stylesheets.length || stylesheets.some((tag) => !/\bhref="\/assets\/[^"]+"/.test(tag))) {
    throw new Error("Expected built site stylesheets with absolute /assets/ paths in dist/projects/index.html.");
  }
  const style = Object.entries(model.themeVars).map(([name, value]) => `${name}: ${value};`).join(" ");
  return `<!doctype html>
<html lang="${escapeHtml(model.lang)}" style="${escapeHtml(style)}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex">
  <title>${escapeHtml(model.title)}</title>
  ${stylesheets.join("\n  ")}
  <script>${detailRedirect}</script>
</head>
<body>${model.html}</body>
</html>
`;
};

const withDocumentSeo = (template, { title, head }, escapeHtml) => {
  const generatedHead = /<!-- document-seo -->[\s\S]*?<!-- \/document-seo -->/;
  const description = /<meta\s+name="description"\s+content="[^"]*"\s*\/?\s*>/;
  const slot = generatedHead.test(template) ? generatedHead : description;
  if (!slot.test(template)) throw new Error("Expected a description in the built document template.");
  return template
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(title)}</title>`)
    .replace(slot, () => `<!-- document-seo -->\n${head}\n<!-- /document-seo -->`);
};

export const runSiteFiles = async (dist = path.resolve("dist")) => {
  const read = (file) => readFile(path.join(dist, file), "utf8");
  const readJson = async (file) => JSON.parse(await read(`data/${file}`));
  const [entries, manifest, snapshot, listingTemplate, cvSnapshot, portfolioSnapshot, cvTemplate, portfolioTemplate] = await Promise.all([
    readJson("prerendered.json"), readJson("manifest.json"), readJson("website.json"), read("projects/index.html"),
    readJson("cv.json"), readJson("portfolio.json"), read("cv/index.html"), read("portfolio/index.html"),
  ]);
  const server = await createServer({ appType: "custom", server: { middlewareMode: true } });
  let files;
  try {
    const [{ SITE_ORIGIN, renderPublicDocumentSeo }, { buildNotFoundPage }, { normalizeWebsiteRuntimeData }, { escapeHtml }] = await Promise.all([
      server.ssrLoadModule("/src/site/seoMeta.ts"),
      server.ssrLoadModule("/src/site/pages/notFoundPage.ts"),
      server.ssrLoadModule("/src/services/websiteRepository.ts"),
      server.ssrLoadModule("/src/shared/format.ts"),
    ]);
    const context = { currentUrl: new URL("/404.html", SITE_ORIGIN).href, baseUrl: server.config.base };
    const website = normalizeWebsiteRuntimeData(snapshot);
    const model = buildNotFoundPage(website, context);
    const professionalProfile = website.professional.profile;
    files = {
      "robots.txt": renderRobots(SITE_ORIGIN),
      "sitemap.xml": renderSitemap(entries, manifest.releases, SITE_ORIGIN),
      "404.html": renderNotFoundDocument(model, listingTemplate, escapeHtml),
      "cv/index.html": withDocumentSeo(cvTemplate, renderPublicDocumentSeo(cvSnapshot.content.profile, "cv", context.baseUrl, professionalProfile), escapeHtml),
      "portfolio/index.html": withDocumentSeo(portfolioTemplate, renderPublicDocumentSeo(portfolioSnapshot.content.profile, "portfolio", context.baseUrl, professionalProfile), escapeHtml),
    };
  } finally {
    await server.close();
  }
  await Promise.all(Object.entries(files).map(([file, content]) => writeFile(path.join(dist, file), content, "utf8")));
  console.log("Generated robots.txt, sitemap.xml, 404.html and document SEO metadata.");
};

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  runSiteFiles().catch((error) => {
    console.error(`Site files failed: ${error.message}`);
    process.exitCode = 1;
  });
}

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { releaseVersion } from "./lib/snapshot.mjs";

const root = process.cwd();
const dist = path.join(root, "dist");
const read = (file) => readFile(path.join(dist, file), "utf8");
const readJson = async (file) => JSON.parse(await read(file));
const appSlot = '<div id="app"></div>';
const templatePaths = {
  home: "index.html",
  projects: "projects/index.html",
  tools: "tools/index.html",
  project: "project/index.html",
  tool: "tool/index.html",
};

const loadTemplates = async () => Object.fromEntries(await Promise.all(
  Object.entries(templatePaths).map(async ([kind, file]) => {
    const template = await read(file);
    if (!template.includes(appSlot)) throw new Error(`No empty app container in dist/${file}. Run build and snapshot first.`);
    return [kind, template];
  }),
));

const write = async (file, content) => {
  const target = path.join(dist, file);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, content, "utf8");
};

export const renderHtml = (template, model, kind, version, escapeHtml, seo, languageClass) => {
  const style = Object.entries(model.themeVars).map(([name, value]) => `${name}: ${value};`).join(" ");
  const app = `<div id="app" data-prerendered="${escapeHtml(kind)}" data-prerendered-version="${escapeHtml(version)}">${model.html}</div>`;
  // The legacy query templates are kept as-is; the canonical copies are indexable.
  const indexableTemplate = kind === "project" || kind === "tool"
    ? template.replace(/<meta\s+name="robots"\s+content="noindex,follow"\s*\/?>/i, "")
    : template;
  const html = indexableTemplate
    .replace('<html lang="en">', () => `<html lang="en" style="${escapeHtml(style)}">`)
    .replace("<head>", () => `<head><style>.${languageClass} #app { visibility: hidden; }</style><script>if(new URLSearchParams(location.search).get("lang")==="vi")document.documentElement.classList.add("${languageClass}");</script>`)
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(model.title)}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?\s*>/, () => seo)
    .replace(appSlot, () => app);
  // The client normally applies this class before rendering the Home page.
  return kind === "home" ? html.replace("<body>", '<body class="home-page">') : html;
};

const runPrerender = async () => {
  const start = performance.now();
  const [snapshot, manifest, templates] = await Promise.all([
    readJson("data/website.json"),
    readJson("data/manifest.json"),
    loadTemplates(),
  ]);
  const { version, publishedAt } = manifest.releases?.website ?? {};
  if (!version || version === "unknown" || version !== releaseVersion(snapshot)) {
    throw new Error("Website snapshot and manifest versions do not match.");
  }
  const server = await createServer({ root, appType: "custom", server: { middlewareMode: true } });
  let pages;
  try {
    const [
      { normalizeWebsiteRuntimeData }, { SITE_ORIGIN, renderSeoMeta }, { detailPath, planPublicDetails }, { escapeHtml, profileName },
      { PRERENDER_LANGUAGE_CLASS },
      { buildHomePage }, { buildProjectsPage }, { buildToolsPage }, { buildProjectPage }, { buildToolPage },
    ] = await Promise.all([
      server.ssrLoadModule("/src/services/websiteRepository.ts"),
      server.ssrLoadModule("/src/site/seoMeta.ts"),
      server.ssrLoadModule("/src/site/publicDetails.ts"),
      server.ssrLoadModule("/src/shared/format.ts"),
      server.ssrLoadModule("/src/site/prerenderedPage.ts"),
      server.ssrLoadModule("/src/site/pages/homePage.ts"),
      server.ssrLoadModule("/src/site/pages/projectsPage.ts"),
      server.ssrLoadModule("/src/site/pages/toolsPage.ts"),
      server.ssrLoadModule("/src/site/pages/projectPage.ts"),
      server.ssrLoadModule("/src/site/pages/toolPage.ts"),
    ]);
    const data = normalizeWebsiteRuntimeData(snapshot);
    const baseUrl = server.config.base;
    const profile = data.professional.profile;
    const siteName = profileName(profile.name, "en");
    const render = (kind, route, builder, item) => {
      const currentUrl = new URL(route, SITE_ORIGIN).href;
      const model = builder(data, "en", { currentUrl, baseUrl, heroPhoto: manifest.heroPhoto }, item?.slug);
      if (model.status !== "ok") throw new Error(`Could not render ${route}`);
      const file = `${route.slice(baseUrl.length)}index.html`;
      let structuredData;
      if (kind === "home") structuredData = { person: { name: siteName, jobTitle: profile.professionalTitle.en } };
      if (item) {
        const section = kind === "project" ? "projects" : "tools";
        const page = kind === "project" ? data.content.projectsPage : data.content.toolsPage;
        structuredData = { breadcrumbs: [
          { name: "Home", path: baseUrl },
          { name: page.title.en, path: `${baseUrl}${section}/` },
          { name: kind === "project" ? item.name.en : item.name, path: route },
        ] };
      }
      const firstImage = item?.images[0];
      const seo = renderSeoMeta(model, {
        path: route, baseUrl, siteName, type: item ? "article" : "website",
        imagePath: firstImage?.publicUrl || firstImage?.storagePath,
        structuredData,
      });
      const html = renderHtml(templates[kind], model, kind, version, escapeHtml, seo, PRERENDER_LANGUAGE_CLASS);
      return { file, html, entry: { path: route, type: kind, ...(publishedAt ? { lastmod: publishedAt } : {}) } };
    };
    const byDisplayOrder = (left, right) => left.item.displayOrder - right.item.displayOrder;
    pages = [
      render("home", baseUrl, buildHomePage),
      render("projects", `${baseUrl}projects/`, buildProjectsPage),
      render("tools", `${baseUrl}tools/`, buildToolsPage),
      ...planPublicDetails("project", data.projects, console.warn).sort(byDisplayOrder).map(({ item, slug }) =>
        render("project", detailPath("project", slug, baseUrl), buildProjectPage, item)),
      ...planPublicDetails("tool", data.tools, console.warn).sort(byDisplayOrder).map(({ item, slug }) =>
        render("tool", detailPath("tool", slug, baseUrl), buildToolPage, item)),
    ];
  } finally {
    await server.close();
  }

  await Promise.all(pages.map(({ file, html }) => write(file, html)));
  await write("data/prerendered.json", `${JSON.stringify(pages.map(({ entry }) => entry), null, 2)}\n`);
  console.log(`Prerendered ${pages.length} Website pages in ${((performance.now() - start) / 1000).toFixed(2)}s.`);
};

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  runPrerender().catch((error) => {
    console.error(`Prerender failed: ${error.message}`);
    process.exitCode = 1;
  });
}

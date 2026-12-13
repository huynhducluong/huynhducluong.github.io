import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { renderBrandIcons, renderShareSvg, rewriteBrandIcons, rewriteBrandImages, SHARE_PATH } from "./lib/brand-assets.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const shareFile = SHARE_PATH.slice(1);
const brandFiles = ["favicon.svg", "favicon-32.png", "apple-touch-icon.png", shareFile];
const ADMIN_FAVICON_BACKGROUND = "#0772a4";
const fontFiles = ["BarlowCondensed-Bold.ttf", "IBMPlexMono-Bold.ttf"].map((file) =>
  fileURLToPath(new URL(`./brand-fonts/${file}`, import.meta.url)));

const makeRenderer = async (escapeHtml) => {
  const { Resvg } = await import("@resvg/resvg-js");
  const options = { font: { fontFiles, loadSystemFonts: false } };
  return {
    png: (svg) => new Resvg(svg, options).render().asPng(),
    measure: (text, font, size) => {
      if (!text) return 0;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><text x="0" y="${size * 2}" font-family="${font}" font-weight="700" font-size="${size}">${escapeHtml(text)}</text></svg>`;
      const bounds = new Resvg(svg, options).innerBBox();
      if (!bounds) throw new Error(`Unable to measure text using ${font}.`);
      return bounds.x + bounds.width;
    },
  };
};

const publicPages = (entries) => {
  const pages = ["index.html", "projects/index.html", "tools/index.html", "project/index.html", "tool/index.html",
    "cv/index.html", "portfolio/index.html", "404.html"];
  for (const { type, path: route } of entries) {
    if (type !== "project" && type !== "tool") continue;
    if (!new RegExp(`^/${type}/[a-z0-9_-]+/$`).test(route)) throw new Error(`Invalid detail route: ${route}`);
    pages.push(`${route.slice(1)}index.html`);
  }
  return [...new Set(pages)];
};

// Keep already-prerendered HTML in sync if the same snapshot's theme changes and
// only this command is run again. Document pages and empty shells have no inline Website theme.
const rewriteStaticTheme = (html, themeVars, escapeHtml) => {
  const style = Object.entries(themeVars).map(([key, value]) => `${key}: ${value};`).join(" ");
  return html.replace(/(<html\b[^>]*\bstyle=")(--color-primary:[^"]*)(")/i,
    (_whole, before, _oldStyle, after) => before + escapeHtml(style) + after);
};

const localFile = (directory, file) => path.join(directory, file);
const write = async (directory, file, data) => {
  const destination = localFile(directory, file);
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, data);
};

export const runBrandAssets = async ({
  dist = path.join(root, "dist"),
  publicDir = path.join(root, "public"),
  defaults = false,
  prepareRenderer = makeRenderer,
} = {}) => {
  const start = performance.now();
  const read = (file) => readFile(localFile(dist, file), "utf8");
  const snapshot = JSON.parse(await read("data/website.json"));
  const server = await createServer({ root, appType: "custom", server: { middlewareMode: true } });
  let files;
  let html;
  try {
    const [
      { logoSvg, DEFAULT_BRAND_PRIMARY }, { SITE_ORIGIN }, { resolveDocumentTheme, WEBSITE_DARK_SURFACE },
      { websiteThemeVars }, { escapeHtml },
    ] = await Promise.all([
      server.ssrLoadModule("/src/site/logo.ts"),
      server.ssrLoadModule("/src/site/seoMeta.ts"),
      server.ssrLoadModule("/src/themes/documentThemes.ts"),
      server.ssrLoadModule("/src/site/shell.ts"),
      server.ssrLoadModule("/src/shared/format.ts"),
    ]);
    const { tokens } = resolveDocumentTheme(snapshot.content.theme);
    const primary = defaults ? DEFAULT_BRAND_PRIMARY : tokens.primary;
    const profile = snapshot.professional.profile;
    try {
      const { png, measure } = await prepareRenderer(escapeHtml);
      const share = renderShareSvg({
        primary, dark: WEBSITE_DARK_SURFACE, muted: tokens.textMuted,
        name: profile.name.en, title: profile.professionalTitle.en, host: new URL(SITE_ORIGIN).host,
      }, { logoSvg, measure, escapeHtml });
      files = { ...renderBrandIcons(primary, logoSvg, png), [shareFile]: png(share) };
    } catch (error) {
      if (defaults) throw error;
      console.warn(`Brand PNG rendering failed: ${error.message}. Using committed default brand assets.`);
      files = Object.fromEntries(await Promise.all(brandFiles.map(async (file) =>
        [file, await readFile(localFile(publicDir, file))])));
    }
    if (defaults) files["favicon-admin.svg"] = logoSvg({ background: ADMIN_FAVICON_BACKGROUND }) + "\n";
    else {
      const themeVars = websiteThemeVars(snapshot.content);
      const escapedAlt = escapeHtml([profile.name.en, profile.professionalTitle.en].map((value) => value.trim()).filter(Boolean).join(" · ") || "Career Hub portfolio share card");
      const pages = publicPages(JSON.parse(await read("data/prerendered.json")));
      html = await Promise.all(pages.map(async (file) => {
        const page = rewriteStaticTheme(await read(file), themeVars, escapeHtml);
        const withIcons = rewriteBrandIcons(page);
        return [file, rewriteBrandImages(withIcons, SITE_ORIGIN, { addMissing: file === "404.html", escapedAlt })];
      }));
    }
  } finally {
    await server.close();
  }
  const directory = defaults ? publicDir : dist;
  await Promise.all(Object.entries(files).map(([file, data]) => write(directory, file, data)));
  if (html) await Promise.all(html.map(([file, data]) => write(dist, file, data)));
  console.log(`Wrote ${Object.keys(files).length} brand assets and updated ${html?.length ?? 0} HTML files in ${((performance.now() - start) / 1000).toFixed(2)}s.`);
};

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  runBrandAssets({ defaults: process.argv.includes("--defaults") }).catch((error) => {
    console.error(`Brand assets failed: ${error.message}`);
    process.exitCode = 1;
  });
}

const headClose = /<\/head>/i;
const faviconLinks = [
  '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">',
  '<link rel="icon" type="image/svg+xml" href="/favicon.svg">',
  '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">',
].join("\n");

export const renderBrandIcons = (primary, logoSvg, rasterize) => ({
  "favicon.svg": logoSvg({ background: primary }),
  "favicon-32.png": rasterize(logoSvg({ background: primary, size: 32 })),
  "apple-touch-icon.png": rasterize(logoSvg({ background: primary, size: 180 })),
});

export const rewriteBrandIcons = (html) => {
  if (!headClose.test(html)) throw new Error("Expected an HTML head for public icons.");
  return html
    .replace(/<link\b(?=[^>]*\brel=(["'])(?:icon|apple-touch-icon)\1)[^>]*>\s*/gi, "")
    .replace(headClose, () => `${faviconLinks}\n</head>`);
};

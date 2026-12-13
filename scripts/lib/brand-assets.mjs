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

export const SHARE_PATH = "/assets/share/og-default.png";
const SHARE_WIDTH = 1200;
const SHARE_HEIGHT = 630;
export const SHARE_NAME_FONT = "Barlow Condensed";
export const SHARE_MONO_FONT = "IBM Plex Mono";
export const SHARE_TEXT_WIDTH = 620;

const paperColor = (primary) => "#" + [1, 3, 5].map((offset) =>
  Math.round(0.96 * 255 + 0.04 * Number.parseInt(primary.slice(offset, offset + 2), 16)).toString(16).padStart(2, "0"),
).join("");

export const renderShareSvg = ({ primary, dark, muted, name, title, host }, { logoSvg, measure, escapeHtml }) => {
  const text = (label, y, font, baseSize, color) => {
    const width = measure(label, font, baseSize);
    const fontSize = width > SHARE_TEXT_WIDTH ? Math.floor(baseSize * SHARE_TEXT_WIDTH / width) : baseSize;
    return `<text x="500" y="${y}" font-family="${font}" font-weight="700" font-size="${Math.max(fontSize, 1)}" fill="${escapeHtml(color)}">${escapeHtml(label)}</text>`;
  };
  const ink = escapeHtml(primary);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SHARE_WIDTH}" height="${SHARE_HEIGHT}" viewBox="0 0 ${SHARE_WIDTH} ${SHARE_HEIGHT}">
  <defs><pattern id="g" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="${ink}" stroke-opacity=".12" stroke-width="1"/></pattern></defs>
  <rect width="1200" height="630" fill="${paperColor(primary)}"/>
  <rect width="1200" height="630" fill="url(#g)"/>
  <rect x="30" y="30" width="1140" height="570" fill="none" stroke="${ink}" stroke-width="4"/>
  <path d="M30 70V30h40M1170 560v40h-40" fill="none" stroke="${ink}" stroke-width="10"/>
  <g transform="translate(100,135) scale(5.5)">${logoSvg({ background: primary })}</g>
  ${text(name.toUpperCase(), 285, SHARE_NAME_FONT, 104, dark)}
  ${text(title.toUpperCase(), 365, SHARE_MONO_FONT, 32, primary)}
  ${text(host, 470, SHARE_MONO_FONT, 30, muted)}
</svg>`;
};

const shareImageTags = [
  ["property", "og:image"],
  ["name", "twitter:image"],
];

export const rewriteBrandImages = (html, origin, { addMissing = false, escapedAlt = "Career Hub portfolio share card" } = {}) => {
  const shareUrl = new URL(SHARE_PATH, origin).href;
  const profileUrl = new URL("/assets/profile/profile.jpg", origin).href;
  let usesDefaultOpenGraphImage = false;
  for (const [attribute, key] of shareImageTags) {
    const tag = new RegExp(`<meta\\s+${attribute}="${key}"\\s+content="([^"]*)"\\s*/?>`, "i");
    const replacement = `<meta ${attribute}="${key}" content="${shareUrl}">`;
    if (tag.test(html)) {
      html = html.replace(tag, (existing, url) => {
        if (url !== profileUrl && url !== shareUrl) return existing;
        if (key === "og:image") usesDefaultOpenGraphImage = true;
        return replacement;
      });
    } else if (addMissing) {
      html = html.replace(headClose, () => `${replacement}\n</head>`);
      if (key === "og:image") usesDefaultOpenGraphImage = true;
    }
  }
  if (usesDefaultOpenGraphImage) {
    const image = `<meta property="og:image" content="${shareUrl}">`;
    html = html
      .replace(/\s*<meta\s+property="og:image:(?:alt|width|height)"\s+content="[^"]*"\s*\/?\s*>/gi, "")
      .replace(image, () => [
        image,
        `<meta property="og:image:alt" content="${escapedAlt}">`,
        `<meta property="og:image:width" content="${SHARE_WIDTH}">`,
        `<meta property="og:image:height" content="${SHARE_HEIGHT}">`,
      ].join("\n"));
  }
  return html;
};

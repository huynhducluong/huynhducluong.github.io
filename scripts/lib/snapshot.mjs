import { createHash } from "node:crypto";

const STORAGE_PATH_MARKER = "/storage/v1/";
const ERROR_TEXT_LIMIT = 1_000;
export const MAX_MEDIA_BYTES = 150 * 1024 * 1024;
const CONTENT_TYPE_EXTENSIONS = new Map([
  ["image/avif", "avif"],
  ["image/bmp", "bmp"],
  ["image/gif", "gif"],
  ["image/jpeg", "jpg"],
  ["image/jpg", "jpg"],
  ["image/png", "png"],
  ["image/svg+xml", "svg"],
  ["image/tiff", "tif"],
  ["image/webp", "webp"],
]);

const visitStrings = (value, visitor) => {
  if (typeof value === "string") {
    visitor(value);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) visitStrings(item, visitor);
    return;
  }
  if (value && typeof value === "object") {
    for (const item of Object.values(value)) visitStrings(item, visitor);
  }
};

const truncateErrorText = (value) =>
  value.length > ERROR_TEXT_LIMIT ? `${value.slice(0, ERROR_TEXT_LIMIT - 1)}…` : value;

const stringifyErrorValue = (value) => {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
};

export const formatSnapshotError = (error) => {
  if (error && typeof error === "object") {
    const fields = ["message", "code", "details"]
      .filter((key) => error[key] !== undefined && error[key] !== null && String(error[key]).trim())
      .map((key) => `${key}: ${stringifyErrorValue(error[key])}`);
    if (fields.length) return truncateErrorText(fields.join("; "));
    return truncateErrorText(stringifyErrorValue(error));
  }
  return truncateErrorText(String(error));
};

export const findSupabaseStorageReferences = (value) => {
  const references = [];
  visitStrings(value, (candidate) => {
    if (candidate.toLowerCase().includes("supabase.co/storage")) references.push(candidate);
  });
  return references;
};

export const collectPublicStorageUrls = (value, { supabaseUrl, storageBucket }) => {
  const expectedOrigin = new URL(supabaseUrl).origin;
  const expectedPath = `/storage/v1/object/public/${storageBucket}/`;
  const urls = new Set();

  visitStrings(value, (candidate) => {
    let url;
    try {
      url = new URL(candidate);
    } catch {
      return;
    }
    if (!url.pathname.includes(STORAGE_PATH_MARKER)) return;
    if (url.origin !== expectedOrigin) {
      throw new Error(`Refusing Storage URL from an unexpected origin: ${candidate}`);
    }
    if (!url.pathname.startsWith(expectedPath)) {
      throw new Error(`Refusing Storage URL outside the public ${storageBucket} bucket: ${candidate}`);
    }
    urls.add(candidate);
  });

  return urls;
};

export const rewriteStorageUrls = (value, media) => {
  if (typeof value === "string") return media[value] ?? value;
  if (Array.isArray(value)) return value.map((item) => rewriteStorageUrls(item, media));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, rewriteStorageUrls(item, media)]),
    );
  }
  return value;
};

export const mediaDirectoryPath = (base) => {
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  return `${normalizedBase}assets/media/`;
};

const mediaPath = (base, fileName) => `${mediaDirectoryPath(base)}${fileName}`;

export const collectLocalMediaReferences = (value, base) => {
  const prefix = mediaDirectoryPath(base);
  const references = new Set();
  visitStrings(value, (candidate) => {
    if (candidate.startsWith(prefix)) references.add(candidate);
  });
  return references;
};

export const mediaFileNameFromPath = (value, base) => {
  const prefix = mediaDirectoryPath(base);
  if (!value.startsWith(prefix)) throw new Error(`Invalid local media path: ${value}`);
  const fileName = value.slice(prefix.length);
  if (!fileName || fileName.includes("/") || fileName.includes("\\")) {
    throw new Error(`Invalid local media file name: ${value}`);
  }
  return fileName;
};

export const assertMediaBudget = (totalBytes, limit = MAX_MEDIA_BYTES) => {
  if (totalBytes > limit) {
    throw new Error(
      `Snapshot media is ${(totalBytes / 1024 / 1024).toFixed(1)} MB; the limit is ${(limit / 1024 / 1024).toFixed(1)} MB.`,
    );
  }
};

export const releaseVersion = (release) => {
  const version = release?.content?.version ?? release?.version;
  return typeof version === "string" && version.trim() ? version : "unknown";
};

const releasePublishedAt = (release) => {
  const publishedAt = release?.publishedAt ?? release?.published_at;
  return typeof publishedAt === "string" && publishedAt.trim() ? publishedAt : undefined;
};

export const createSnapshotManifest = ({ generatedAt, releases, urlsByRelease, media, files, heroPhoto }) => ({
  generatedAt,
  releases: Object.fromEntries(
    Object.entries(releases).map(([name, release]) => {
      const publishedAt = releasePublishedAt(release);
      const usedFiles = new Set([...urlsByRelease[name]].map((url) => media[url]));
      if (name === "website" && heroPhoto) usedFiles.add(heroPhoto.small);
      return [name, {
        version: releaseVersion(release),
        ...(publishedAt ? { publishedAt } : {}),
        mediaCount: usedFiles.size,
      }];
    }),
  ),
  mediaCount: files.size,
  totalMediaBytes: [...files.values()].reduce((total, file) => total + file.size, 0),
  media,
  ...(heroPhoto ? { heroPhoto } : {}),
});

export const describeMedia = (bytes, contentType) => {
  const normalizedType = contentType.split(";", 1)[0].trim().toLowerCase();
  const extension = CONTENT_TYPE_EXTENSIONS.get(normalizedType);
  if (!extension) throw new Error(`Unsupported media Content-Type: ${contentType || "(missing)"}`);
  const hash = createHash("sha256").update(bytes).digest("hex");
  return {
    hash,
    fileName: `${hash.slice(0, 16)}.${extension}`,
    size: bytes.byteLength,
  };
};

export const createMediaPlan = (downloads, base) => {
  const media = {};
  const files = new Map();

  for (const download of downloads) {
    const description = describeMedia(download.bytes, download.contentType);
    const existing = files.get(description.fileName);
    if (existing && existing.hash !== description.hash) {
      throw new Error(`Media hash-prefix collision for ${description.fileName}.`);
    }
    if (!existing) files.set(description.fileName, { ...description, bytes: download.bytes });
    media[download.url] = mediaPath(base, description.fileName);
  }

  return { files, media };
};

export const loadPublishedReleases = async ({ website, cv, portfolio }) => {
  const loadRelease = async (name, loader) => {
    try {
      const release = await loader();
      if (!release) throw new Error("No published release.");
      return release;
    } catch (error) {
      throw new Error(`${name}: ${formatSnapshotError(error)}`);
    }
  };

  const [websiteRelease, cvRelease, portfolioRelease] = await Promise.all([
    loadRelease("Website", website),
    loadRelease("CV", cv),
    loadRelease("Portfolio", portfolio),
  ]);

  return {
    website: websiteRelease,
    cv: cvRelease,
    portfolio: portfolioRelease,
  };
};

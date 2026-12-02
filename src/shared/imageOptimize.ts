/**
 * Lighter images (ADR-059, W-78). Images uploaded to the Admin are shrunk once, here, so every visitor downloads a
 * file that is still sharp on an A4 page (2400 px on the long edge is about 200 dpi on landscape A4) but not the
 * camera original. Pure helpers first; the browser decoding and encoding sit behind `ImageIo` so they can be faked.
 */

/** Long edge of a stored image, in pixels. Smaller images are never enlarged. */
export const MAX_LONG_EDGE = 2400;
/** An image already within the edge limit and lighter than this is kept exactly as uploaded. */
export const KEEP_BELOW_BYTES = 500_000;
/** Quality of the re-encoded file (0 – 1). */
export const OUTPUT_QUALITY = 0.85;
/**
 * The format chosen by measurement (GD3-42, tools/image-weight-check.mjs): WebP is 30 – 45 % lighter on the web, but
 * Chrome embeds a JPEG in a PDF as it is and re-encodes WebP without loss, so the Portfolio PDF went from 23.5 MB to
 * 49 MB with WebP images and fell to 19 MB with JPEG. The PDF must not get heavier, so JPEG.
 */
export const OUTPUT_MIME = "image/jpeg";
/** One year, for files whose address is a UUID that is never reused. */
export const PUBLIC_CACHE_CONTROL = "31536000";

export interface ImageFacts {
  width: number;
  height: number;
  bytes: number;
}

export interface ImageSize {
  width: number;
  height: number;
}

/** The size to store: the long edge capped at `MAX_LONG_EDGE`, proportions kept, never enlarged. */
export const targetImageSize = (width: number, height: number, maxEdge = MAX_LONG_EDGE): ImageSize => {
  const longEdge = Math.max(width, height);
  if (!(longEdge > maxEdge)) return { width, height };
  const scale = maxEdge / longEdge;
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
};

/** True for an image that is too large in pixels or in bytes. */
export const needsOptimization = ({ width, height, bytes }: ImageFacts): boolean =>
  Math.max(width, height) > MAX_LONG_EDGE || bytes > KEEP_BELOW_BYTES;

/** Optimized files carry "-opt" before the extension, so the pass over old images can tell they are done. */
export const isOptimizedPath = (storagePath: string): boolean => /-opt\.[a-z0-9]+$/i.test(storagePath);

export const optimizedStoragePath = (folder: string, id: string, extension: string): string => `${folder}/${id}-opt.${extension}`;

export const extensionForMime = (mime: string): string =>
  mime === "image/webp" ? "webp" : mime === "image/png" ? "png" : mime === "image/avif" ? "avif" : "jpg";

/** Browser pieces, replaceable in tests. */
export interface ImageIo {
  /** Decodes a file with its EXIF rotation applied. */
  decode: (file: Blob) => Promise<ImageFacts & { source: unknown }>;
  /** Draws `source` at `size` (on a white ground when `flatten`) and encodes it. */
  encode: (source: unknown, size: ImageSize, mime: string, quality: number, flatten: boolean) => Promise<Blob>;
  release?: (source: unknown) => void;
}

export interface OptimizedImage {
  blob: Blob;
  mime: string;
  width: number;
  height: number;
  /** True when the original was kept: it was small and light already, or re-encoding did not make it lighter. */
  kept: boolean;
}

/** Whether a source format may hold transparency, which a JPEG output would turn black. */
const mayHaveAlpha = (mime: string): boolean => ["image/png", "image/webp", "image/avif", "image/gif"].includes(mime);

export const optimizeImage = async (file: Blob, io: ImageIo = browserImageIo, outputMime: string = OUTPUT_MIME): Promise<OptimizedImage> => {
  const decoded = await io.decode(file);
  const kept = (): OptimizedImage => ({ blob: file, mime: file.type || "image/jpeg", width: decoded.width, height: decoded.height, kept: true });
  try {
    if (!needsOptimization({ width: decoded.width, height: decoded.height, bytes: file.size })) return kept();
    const size = targetImageSize(decoded.width, decoded.height);
    const flatten = outputMime === "image/jpeg" && mayHaveAlpha(file.type);
    const blob = await io.encode(decoded.source, size, outputMime, OUTPUT_QUALITY, flatten);
    // A file that did not get lighter is not worth a new copy, unless the pixels had to shrink.
    const shrunk = size.width !== decoded.width || size.height !== decoded.height;
    if (blob.size >= file.size && !shrunk) return kept();
    return { blob, mime: outputMime, width: size.width, height: size.height, kept: false };
  } finally {
    io.release?.(decoded.source);
  }
};

const browserImageIo: ImageIo = {
  decode: async (file) => {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    return { width: bitmap.width, height: bitmap.height, bytes: file.size, source: bitmap };
  },
  encode: async (source, size, mime, quality, flatten) => {
    const bitmap = source as ImageBitmap;
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("The browser could not prepare the image.");
    context.imageSmoothingQuality = "high";
    if (flatten) {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, size.width, size.height);
    }
    context.drawImage(bitmap, 0, 0, size.width, size.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, quality));
    if (!blob) throw new Error("The browser could not encode the image.");
    return blob;
  },
  release: (source) => (source as ImageBitmap).close?.(),
};

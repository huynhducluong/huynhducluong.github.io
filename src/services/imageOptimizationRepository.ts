/**
 * Optimizing the images that are already stored (ADR-059). Non-destructive: for each heavy image a new, smaller
 * file is created and the row is pointed at it. The old file is never deleted here, because a published release
 * still lists its path; the usual cleanup keeps it for as long as a release uses it. Running it again skips every
 * image that is already done ("-opt" in its path).
 */
import { supabaseConfig } from "../config/supabase";
import {
  extensionForMime,
  isOptimizedPath,
  KEEP_BELOW_BYTES,
  optimizedStoragePath,
  optimizeImage,
  PUBLIC_CACHE_CONTROL,
  type OptimizedImage,
} from "../shared/imageOptimize";
import { supabase } from "./supabaseClient";

export type StoredImageTable = "project_images" | "tool_images";

export interface StoredImage {
  table: StoredImageTable;
  id: string;
  storagePath: string;
  mimeType: string | null;
  fileSize: number | null;
}

export interface ImageSummary {
  count: number;
  bytes: number;
}

/** Heavy, and not yet optimized. An image whose size was never recorded is checked too. */
export const needsStoredOptimization = (image: StoredImage): boolean =>
  !isOptimizedPath(image.storagePath) && (image.fileSize === null || image.fileSize > KEEP_BELOW_BYTES);

export const summarizeImages = (images: StoredImage[]): ImageSummary => ({
  count: images.length,
  bytes: images.reduce((sum, image) => sum + (image.fileSize ?? 0), 0),
});

/** The stored file's folder, so the copy sits beside it. */
const folderOf = (storagePath: string): string => storagePath.includes("/") ? storagePath.slice(0, storagePath.lastIndexOf("/")) : "media";

export interface OptimizeDependencies {
  download: (storagePath: string) => Promise<Blob>;
  optimize: (file: Blob) => Promise<OptimizedImage>;
  upload: (storagePath: string, file: Blob, mime: string) => Promise<void>;
  /** Points the row at its new file. */
  updateRow: (image: StoredImage, next: { storagePath: string; mimeType: string; fileSize: number }) => Promise<void>;
  /** Removes a file this run created and no row uses (a failed update). Never used on an old file. */
  removeOwnFile: (storagePath: string) => Promise<void>;
  newId: () => string;
}

export interface OptimizeProgress {
  done: number;
  total: number;
}

export interface OptimizeResult {
  optimized: number;
  /** Already done, or re-encoding would not make the file lighter. */
  unchanged: number;
  failed: Array<{ image: StoredImage; reason: string }>;
  savedBytes: number;
}

export const optimizeStoredImages = async (
  images: StoredImage[],
  dependencies: OptimizeDependencies,
  onProgress: (progress: OptimizeProgress) => void = () => undefined,
): Promise<OptimizeResult> => {
  const result: OptimizeResult = { optimized: 0, unchanged: 0, failed: [], savedBytes: 0 };
  const queue = images.filter((image) => !isOptimizedPath(image.storagePath));
  result.unchanged += images.length - queue.length;
  let done = 0;
  for (const image of queue) {
    let created: string | null = null;
    try {
      const original = await dependencies.download(image.storagePath);
      const smaller = await dependencies.optimize(original);
      if (smaller.kept) {
        result.unchanged += 1;
      } else {
        created = optimizedStoragePath(folderOf(image.storagePath), dependencies.newId(), extensionForMime(smaller.mime));
        await dependencies.upload(created, smaller.blob, smaller.mime);
        await dependencies.updateRow(image, { storagePath: created, mimeType: smaller.mime, fileSize: smaller.blob.size });
        created = null;
        result.optimized += 1;
        result.savedBytes += Math.max(0, (image.fileSize ?? original.size) - smaller.blob.size);
      }
    } catch (error) {
      // One image failing never stops the rest. A file created for it but not used by any row is removed again.
      if (created) await dependencies.removeOwnFile(created).catch(() => undefined);
      result.failed.push({ image, reason: error instanceof Error ? error.message : typeof error === "object" && error && "message" in error ? String((error as { message: unknown }).message) : "The image could not be optimized." });
    }
    done += 1;
    onProgress({ done, total: queue.length });
  }
  return result;
};

interface ImageRow {
  id: string;
  storage_path: string;
  mime_type: string | null;
  file_size: number | null;
}

const tables: StoredImageTable[] = ["project_images", "tool_images"];

/** Every heavy image that is not optimized yet, in both media tables. Reads rows only, no files. */
export const scanHeavyImages = async (): Promise<StoredImage[]> => {
  const found: StoredImage[] = [];
  for (const table of tables) {
    const { data, error } = await supabase.from(table).select("id,storage_path,mime_type,file_size").or(`file_size.is.null,file_size.gt.${KEEP_BELOW_BYTES}`);
    if (error) throw error;
    for (const row of (data ?? []) as ImageRow[]) {
      found.push({ table, id: row.id, storagePath: row.storage_path, mimeType: row.mime_type, fileSize: row.file_size });
    }
  }
  return found.filter(needsStoredOptimization);
};

const bucket = () => supabase.storage.from(supabaseConfig.storageBucket);

export const supabaseOptimizeDependencies = (): OptimizeDependencies => ({
  download: async (storagePath) => {
    const { data, error } = await bucket().download(storagePath);
    if (error) throw error;
    return data;
  },
  optimize: (file) => optimizeImage(file),
  upload: async (storagePath, file, mime) => {
    const { error } = await bucket().upload(storagePath, file, { contentType: mime, cacheControl: PUBLIC_CACHE_CONTROL, upsert: false });
    if (error) throw error;
  },
  updateRow: async (image, next) => {
    const { error } = await supabase.from(image.table).update({ storage_path: next.storagePath, mime_type: next.mimeType, file_size: next.fileSize }).eq("id", image.id);
    if (error) throw error;
  },
  removeOwnFile: async (storagePath) => { await bucket().remove([storagePath]); },
  newId: () => crypto.randomUUID(),
});

import type { SupabaseClient } from "@supabase/supabase-js";
import { strToU8, Zip, ZipDeflate, ZipPassThrough } from "fflate";
import { supabaseConfig } from "../config/supabase";

// portfolio_admins is tied to Auth users. Recreate it with bootstrap-admin.sql.
export const backupTables = {
  automation_tools: ["id"],
  cover_letter_projects: ["cover_letter_id", "project_id"],
  cover_letter_tools: ["cover_letter_id", "tool_id"],
  cover_letters: ["id"],
  credential_assets: ["id"],
  credential_media_crops: ["id"],
  cv_content: ["id"],
  cv_releases: ["id"],
  portfolio_content: ["id"],
  portfolio_releases: ["id"],
  professional_credentials: ["id"],
  professional_profile: ["id"],
  profile_document_releases: ["id"],
  profile_documents: ["id"],
  profile_photos: ["id"],
  project_image_crops: ["id"],
  project_images: ["id"],
  project_media_crops: ["id"],
  projects: ["id"],
  tool_images: ["id"],
  tool_media_crops: ["id"],
  website_content: ["id"],
  website_releases: ["id"],
} as const;

const tablePageSize = 1000;
const storagePageSize = 100;
const buckets = [supabaseConfig.storageBucket, supabaseConfig.privateDocumentBucket] as const;
const readme = [
  "Career Hub backup",
  "",
  "This archive contains private data, including private documents and cover letters.",
  "Keep it somewhere private.",
  "",
  "To restore this backup, run npm run restore in the Career Hub project.",
].join("\n") + "\n";

type BackupClient = Pick<SupabaseClient, "from" | "storage" | "rpc">;

interface StorageObject {
  bucket: (typeof buckets)[number];
  path: string;
  size?: number;
  contentType?: string;
}

interface BackupManifest {
  format: "career-hub-backup";
  version: 1;
  createdAt: string;
  supabaseUrl: string;
  tables: Record<string, number>;
  files: Array<Required<StorageObject> & { sha256: string }>;
}

export interface BackupDownload {
  blob: Blob;
  filename: string;
}

const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

const requireAdmin = async (client: BackupClient): Promise<void> => {
  const { data, error } = await client.rpc("is_portfolio_admin", {}, { get: true });
  if (error || data !== true) {
    throw new Error(`Could not verify the Admin session: ${error?.message ?? "Admin access required."}`);
  }
};

const readTable = async (client: BackupClient, table: string, primaryKey: readonly string[]): Promise<unknown[]> => {
  const rows: unknown[] = [];
  let total: number | null = null;
  do {
    let query = client.from(table).select("*", { count: "exact" });
    for (const column of primaryKey) query = query.order(column, { ascending: true });
    const { data, count, error } = await query.range(rows.length, rows.length + tablePageSize - 1);
    if (error) throw new Error(error.message);
    if (!data || count === null || (total !== null && count !== total) || rows.length + data.length > count
      || (data.length === 0 && rows.length < count)) {
      throw new Error("Row count changed or a page is missing. Try again.");
    }
    total = count;
    rows.push(...data);
  } while (rows.length < total);
  return rows;
};

const listFiles = async (client: BackupClient): Promise<StorageObject[]> => {
  const files: StorageObject[] = [];
  for (const bucket of buckets) {
    const storage = client.storage.from(bucket);
    const folders = [""];
    for (const prefix of folders) {
      let offset = 0;
      while (true) {
        try {
          const { data, error } = await storage.list(prefix, {
            limit: storagePageSize,
            offset,
            sortBy: { column: "name", order: "asc" },
          });
          if (error || !data) throw new Error(error?.message ?? "No listing returned.");
          if (!data.length) break;
          for (const entry of data) {
            const path = prefix ? `${prefix}/${entry.name}` : entry.name;
            if (entry.id === null) folders.push(path);
            else files.push({
              bucket,
              path,
              size: entry.metadata?.size,
              contentType: entry.metadata?.mimetype,
            });
          }
          offset += data.length;
        } catch (error) {
          throw new Error(`Could not list ${bucket}/${prefix}: ${errorMessage(error)}`);
        }
      }
    }
  }
  return files;
};

const downloadFile = async (client: BackupClient, file: StorageObject): Promise<{ bytes: ArrayBuffer; contentType: string }> => {
  const storage = client.storage.from(file.bucket);
  for (let attempt = 0; ; attempt++) {
    try {
      const { data, error } = await storage.download(file.path);
      if (error || !data) throw new Error(error?.message ?? "No file returned.");
      const bytes = await data.arrayBuffer();
      if (typeof file.size === "number" && file.size !== bytes.byteLength) {
        throw new Error("File size changed or the download is incomplete.");
      }
      return { bytes, contentType: file.contentType || data.type || "application/octet-stream" };
    } catch (error) {
      if (attempt === 2) throw error;
    }
  }
};

const addEntry = (zip: Zip, path: string, data: Uint8Array, store = false): void => {
  const entry = store ? new ZipPassThrough(path) : new ZipDeflate(path);
  zip.add(entry);
  entry.push(data, true);
};

export const createBackup = async (
  client: BackupClient,
  onProgress: (status: string) => void,
  now = new Date(),
): Promise<BackupDownload> => {
  const createdAt = now.toISOString();
  const manifest: BackupManifest = {
    format: "career-hub-backup",
    version: 1,
    createdAt,
    supabaseUrl: supabaseConfig.url,
    tables: {},
    files: [],
  };
  // Add entries one at a time. Only turn the ZIP chunks into a Blob after all reads succeed.
  const parts: BlobPart[] = [];
  const zip = new Zip((error, chunk) => {
    if (error) throw error;
    parts.push(chunk as Uint8Array<ArrayBuffer>);
  });

  onProgress("Reading data…");
  await requireAdmin(client);
  for (const [table, primaryKey] of Object.entries(backupTables)) {
    try {
      const rows = await readTable(client, table, primaryKey);
      manifest.tables[table] = rows.length;
      addEntry(zip, `data/${table}.json`, strToU8(JSON.stringify(rows)));
    } catch (error) {
      throw new Error(`Could not read ${table}: ${errorMessage(error)}`);
    }
  }

  const files = await listFiles(client);
  // fflate uses standard ZIP headers, which support at most 65,535 entries.
  if (files.length + Object.keys(backupTables).length + 2 > 65_535) {
    throw new Error("The file list exceeds the ZIP archive limit of 65,535 entries.");
  }
  for (const [index, file] of files.entries()) {
    onProgress(`Downloading files ${index + 1}/${files.length}…`);
    try {
      const { bytes, contentType } = await downloadFile(client, file);
      const hash = await crypto.subtle.digest("SHA-256", bytes);
      manifest.files.push({
        bucket: file.bucket,
        path: file.path,
        size: bytes.byteLength,
        contentType,
        sha256: Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join(""),
      });
      const store = /^(image\/|application\/pdf(?:;|$))/i.test(contentType)
        || /\.(?:pdf|png|jpe?g|webp|gif|svg|avif|bmp|ico|tiff?)$/i.test(file.path);
      addEntry(zip, `files/${file.bucket}/${file.path}`, new Uint8Array(bytes), store);
    } catch (error) {
      throw new Error(`Could not back up ${file.bucket}/${file.path}: ${errorMessage(error)}`);
    }
  }
  onProgress("Building file…");
  await requireAdmin(client);
  addEntry(zip, "manifest.json", strToU8(JSON.stringify(manifest, null, 2)));
  addEntry(zip, "README.txt", strToU8(readme));
  zip.end();
  return {
    blob: new Blob(parts, { type: "application/zip" }),
    filename: `career-hub-backup-${createdAt.slice(0, 10)}.zip`,
  };
};

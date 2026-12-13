import { createHash } from "node:crypto";
import { crc32 } from "node:zlib";
import { unzipSync } from "fflate";
import { supabaseConfig } from "../../src/config/supabase.ts";
import { backupTables } from "../../src/shared/backupTables.ts";

export const restoreBuckets = [supabaseConfig.storageBucket, supabaseConfig.privateDocumentBucket];
export const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

export class RestoreError extends Error {}

export const projectAddress = (value) => {
  try {
    const url = new URL(value);
    const ref = /^([a-z0-9]+)\.supabase\.co$/.exec(url.hostname)?.[1];
    if (ref && url.protocol === "https:" && !url.port && !url.username && !url.password && !url.search
      && !url.hash && url.pathname === "/") return { url: url.origin, ref };
  } catch {
    // Report the expected format without echoing the input.
  }
  throw new RestoreError("Enter the Supabase Project URL in the form https://<project-ref>.supabase.co.");
};

const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const isCount = (value) => Number.isSafeInteger(value) && value >= 0;
const isStoragePath = (value) => typeof value === "string"
  && !/[\\\x00-\x1f\x7f]/.test(value)
  && value.split("/").every((segment) => segment && segment !== "." && segment !== "..");

// fflate unpacks entries without checking CRC. Read the checksums from the standard ZIP directory.
const zipChecksums = (bytes) => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const uint16 = (offset) => view.getUint16(offset, true);
  const uint32 = (offset) => view.getUint32(offset, true);
  const firstPossibleEnd = Math.max(0, bytes.byteLength - 22 - 65_535);
  let end = bytes.byteLength - 22;
  while (end >= firstPossibleEnd && (uint32(end) !== 0x06054b50 || end + 22 + uint16(end + 20) !== bytes.byteLength)) end--;
  if (end < firstPossibleEnd || uint16(end + 4) || uint16(end + 6) || uint16(end + 8) !== uint16(end + 10)) {
    throw new Error("Invalid ZIP directory");
  }
  let offset = uint32(end + 16);
  if (offset + uint32(end + 12) !== end) throw new Error("Invalid ZIP directory length");
  const checksums = [];
  while (offset < end) {
    if (offset + 46 > end || uint32(offset) !== 0x02014b50) throw new Error("Invalid ZIP entry");
    checksums.push(uint32(offset + 16));
    offset += 46 + uint16(offset + 28) + uint16(offset + 30) + uint16(offset + 32);
  }
  if (offset !== end || checksums.length !== uint16(end + 10)) throw new Error("Invalid ZIP entry count");
  return checksums;
};

const readZip = (bytes) => {
  const entries = new Map();
  let contents;
  try {
    const checksums = zipChecksums(bytes);
    contents = unzipSync(bytes, { filter: ({ name, originalSize }) => {
      if (!isStoragePath(name) || !/^(manifest\.json|README\.txt|data\/\w+\.json|files\/.+)$/.test(name)) {
        throw new RestoreError("The ZIP contains an unexpected entry.");
      }
      if (entries.has(name)) throw new RestoreError(`Duplicate ZIP entry: ${name}`);
      entries.set(name, { originalSize, crc: checksums[entries.size] });
      return true;
    } });
    if (entries.size !== checksums.length) throw new Error("Invalid ZIP entries");
  } catch (error) {
    if (error instanceof RestoreError) throw error;
    throw new RestoreError("The backup is not a readable ZIP file.");
  }
  for (const [name, { originalSize, crc }] of entries) {
    if (contents[name]?.byteLength !== originalSize || crc32(contents[name]) !== crc) {
      throw new RestoreError(`ZIP entry is damaged: ${name}`);
    }
  }
  return new Map(Object.entries(contents));
};

const takeEntry = (entries, name) => {
  const bytes = entries.get(name);
  if (!bytes) throw new RestoreError(`Missing ZIP entry: ${name}`);
  entries.delete(name);
  return bytes;
};

const readJson = (entries, name) => {
  const bytes = takeEntry(entries, name);
  try {
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new RestoreError(`Invalid JSON in ${name}.`);
  }
};

export const readBackupArchive = (bytes) => {
  const entries = readZip(bytes);
  const manifest = readJson(entries, "manifest.json");
  if (!isRecord(manifest) || manifest.format !== "career-hub-backup" || manifest.version !== 1) {
    throw new RestoreError("Expected a Career Hub backup with manifest version 1.");
  }
  if (typeof manifest.createdAt !== "string" || !Number.isFinite(Date.parse(manifest.createdAt))
    || typeof manifest.supabaseUrl !== "string" || !isRecord(manifest.tables) || !Array.isArray(manifest.files)) {
    throw new RestoreError("The backup manifest is incomplete or invalid.");
  }
  projectAddress(manifest.supabaseUrl);

  if (Object.keys(manifest.tables).some((table) => !Object.hasOwn(backupTables, table))) {
    throw new RestoreError("The backup manifest lists an unexpected database table.");
  }
  const rows = {};
  for (const [table, primaryKey] of Object.entries(backupTables)) {
    const count = manifest.tables[table];
    if (!isCount(count)) throw new RestoreError(`Missing or invalid row count for ${table} in manifest.json.`);
    const data = readJson(entries, `data/${table}.json`);
    if (!Array.isArray(data) || data.length !== count) {
      throw new RestoreError(`Row count mismatch in data/${table}.json. Expected ${count} rows.`);
    }
    const keys = new Set();
    for (const row of data) {
      if (!isRecord(row) || primaryKey.some((column) => typeof row[column] !== "string" || !row[column])) {
        throw new RestoreError(`Invalid primary key in data/${table}.json.`);
      }
      const key = JSON.stringify(primaryKey.map((column) => row[column]));
      if (keys.has(key)) throw new RestoreError(`Duplicate primary key in data/${table}.json.`);
      keys.add(key);
    }
    rows[table] = data;
  }

  const files = manifest.files.map((file, index) => {
    if (!isRecord(file) || !restoreBuckets.includes(file.bucket) || !isStoragePath(file.path)
      || !isCount(file.size) || typeof file.contentType !== "string" || !file.contentType.trim()
      || /[\r\n\x00]/.test(file.contentType) || typeof file.sha256 !== "string" || !/^[0-9a-f]{64}$/.test(file.sha256)) {
      throw new RestoreError(`Invalid file record ${index + 1} in manifest.json.`);
    }
    const name = `files/${file.bucket}/${file.path}`;
    const data = takeEntry(entries, name);
    if (data.byteLength !== file.size) throw new RestoreError(`Size mismatch for ${name}.`);
    if (sha256(data) !== file.sha256) throw new RestoreError(`SHA-256 mismatch for ${name}.`);
    return { ...file, data };
  });
  takeEntry(entries, "README.txt");
  if (entries.size) throw new RestoreError("The ZIP contains files absent from its manifest.");
  return { manifest, rows, files };
};

import { strToU8, zipSync } from "fflate";
import { describe, expect, it } from "vitest";
import { backupTables } from "../src/shared/backupTables.ts";
import { readBackupArchive, restoreBuckets, sha256 } from "./lib/restoreArchive.mjs";

const sourceUrl = "https://exampleorigin.supabase.co";
const pdf = strToU8("%PDF Example Certificate");
const pdfName = `files/${restoreBuckets[1]}/credentials/Example Certificate.pdf`;

const makeZip = (edit = () => {}) => {
  const rows = Object.fromEntries(Object.keys(backupTables).map((table) => [table, []]));
  rows.cover_letters = [{ id: "letter", company_name: "Example Company" }];
  const manifest = {
    format: "career-hub-backup",
    version: 1,
    createdAt: "2026-12-13T12:00:00.000Z",
    supabaseUrl: sourceUrl,
    tables: Object.fromEntries(Object.entries(rows).map(([table, data]) => [table, data.length])),
    files: [{
      bucket: restoreBuckets[1],
      path: "credentials/Example Certificate.pdf",
      size: pdf.byteLength,
      contentType: "application/pdf",
      sha256: sha256(pdf),
    }],
  };
  const entries = {
    "manifest.json": new Uint8Array(),
    "README.txt": strToU8("Example backup"),
    ...Object.fromEntries(Object.entries(rows).map(([table, data]) => [`data/${table}.json`, strToU8(JSON.stringify(data))])),
    [pdfName]: pdf,
  };
  edit(manifest, entries);
  entries["manifest.json"] = strToU8(JSON.stringify(manifest));
  return zipSync(entries);
};

describe("backup archive validation", () => {
  it("validates an offline v1 archive and keeps rows and files intact", () => {
    const archive = readBackupArchive(makeZip());
    expect(archive.manifest.supabaseUrl).toBe(sourceUrl);
    expect(Object.keys(archive.rows)).toEqual(Object.keys(backupTables));
    expect(archive.rows.cover_letters).toEqual([{ id: "letter", company_name: "Example Company" }]);
    expect(archive.files).toHaveLength(1);
    expect(archive.files[0]).toMatchObject({ bucket: restoreBuckets[1], data: pdf, contentType: "application/pdf" });
  });

  it("rejects a broken ZIP and corrupted directory checksums", () => {
    expect(() => readBackupArchive(strToU8("invalid zip"))).toThrow("not a readable ZIP");
    const zip = makeZip();
    const view = new DataView(zip.buffer);
    const offset = view.getUint32(zip.byteLength - 6, true);
    view.setUint32(offset + 16, view.getUint32(offset + 16, true) ^ 1, true);
    expect(() => readBackupArchive(zip)).toThrow("ZIP entry is damaged: manifest.json");
  });

  it.each([
    ["missing file", (_, entries) => { delete entries[pdfName]; }, "Missing ZIP entry: files/"],
    ["missing table", (_, entries) => { delete entries["data/projects.json"]; }, "Missing ZIP entry: data/projects.json"],
    ["wrong hash", (manifest) => { manifest.files[0].sha256 = "0".repeat(64); }, "SHA-256 mismatch"],
    ["wrong size", (manifest) => { manifest.files[0].size++; }, "Size mismatch"],
    ["wrong version", (manifest) => { manifest.version = 2; }, "manifest version 1"],
    ["wrong row count", (manifest) => { manifest.tables.cover_letters++; }, "Row count mismatch"],
    ["wrong bucket path", (manifest) => { manifest.files[0].path = "../private.pdf"; }, "Invalid file record"],
    ["unlisted file", (_, entries) => { entries["files/portfolio-public/unlisted.jpg"] = pdf; }, "files absent"],
  ])("rejects %s", (_, edit, message) => {
    expect(() => readBackupArchive(makeZip(edit))).toThrow(message);
  });
});

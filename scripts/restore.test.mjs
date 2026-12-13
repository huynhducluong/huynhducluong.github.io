import { readdirSync, readFileSync } from "node:fs";
import { strToU8, zipSync } from "fflate";
import { describe, expect, it, vi } from "vitest";
import { supabaseConfig } from "../src/config/supabase.ts";
import { backupTables } from "../src/shared/backupTables.ts";
import { PUBLIC_CACHE_CONTROL } from "../src/shared/imageOptimize.ts";
import { readBackupArchive, restoreBuckets, sha256 } from "./lib/restoreArchive.mjs";
import { authUserColumns, prepareRows, restoreProject } from "./lib/restoreProject.mjs";
import { runRestoreCommand } from "./restore.mjs";

const sourceUrl = "https://exampleorigin.supabase.co";
const targetUrl = "https://examplerestore.supabase.co";
const pdf = strToU8("%PDF Example Certificate");
const pdfName = `files/${restoreBuckets[1]}/credentials/Example Certificate.pdf`;
const testSecret = "sb_secret_example_for_test";
const privateErrorFields = {
  message: `Private SDK message for Example Company with ${testSecret}`,
  details: "Private SDK details",
  hint: "Private SDK hint",
};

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

const mockDestination = ({
  existing = {}, missingTable, missingBucket, occupiedBucket, insertError, uploadFailures = 0, authError,
  wrongHash = false, wrongRowCount = false, misplacedFile = false, readDenied, downloadError,
} = {}) => {
  const writes = [];
  const counts = new Map(Object.entries(existing));
  const objects = new Map(restoreBuckets.map((bucket) => [bucket, new Map()]));
  if (occupiedBucket) objects.get(occupiedBucket).set("nested/file.pdf", { data: pdf });
  let uploads = 0;
  const client = {
    auth: { admin: { listUsers: vi.fn(async () => ({ data: {}, error: authError })) } },
    from: vi.fn((table) => ({
      select: async () => ({
        count: (counts.get(table) ?? 0) + (wrongRowCount && writes.length > 0 && table === "cover_letters" ? 1 : 0),
        status: table === readDenied ? 403 : 200,
        error: table === readDenied ? { ...privateErrorFields, code: "42501" }
          : table === missingTable ? new Error("not found") : null,
      }),
      delete: () => ({ not: async (...filter) => {
        writes.push({ op: "delete", table, filter });
        counts.set(table, 0);
        return { error: null };
      } }),
      insert: async (rows) => {
        writes.push({ op: "insert", table, rows });
        if (table === insertError) return { status: 409, error: { ...privateErrorFields, code: "23505" } };
        counts.set(table, (counts.get(table) ?? 0) + rows.length);
        return { error: null };
      },
    })),
    storage: {
      getBucket: async (bucket) => ({ data: bucket === missingBucket ? null : { id: bucket }, error: null }),
      from: (bucket) => ({
        list: async (prefix, { offset, limit }) => {
          const parent = prefix ? prefix + "/" : "";
          const names = new Set([...objects.get(bucket).keys()].filter((path) => path.startsWith(parent))
            .map((path) => path.slice(parent.length).split("/")[0]));
          const entries = [...names].sort().map((name) => ({ id: objects.get(bucket).has(parent + name) ? "file" : null, name }));
          return { data: entries.slice(offset, offset + limit), error: null };
        },
        upload: async (path, data, options) => {
          writes.push({ op: "upload", bucket, path, options });
          if (++uploads <= uploadFailures) return { error: { ...privateErrorFields, statusCode: "413" } };
          const decodedPath = decodeURIComponent(path);
          objects.get(bucket).set(misplacedFile ? decodedPath + ".extra" : decodedPath, { data, options });
          return { error: null };
        },
        download: async (path) => {
          if (downloadError) throw Object.assign(new Error(privateErrorFields.message), { status: 404, code: testSecret });
          return {
            data: new Blob([wrongHash ? strToU8("x".repeat(pdf.length)) : objects.get(bucket).get(decodeURIComponent(path)).data]),
            error: null,
          };
        },
      }),
    },
  };
  return { client, writes, counts, objects };
};

const runFakeRestore = (client, options = {}) => restoreProject({
  archive: readBackupArchive(makeZip()),
  client,
  targetUrl,
  confirmation: "examplerestore",
  ...options,
});

const migrationStatements = () => {
  const directory = new URL("../supabase/migrations/", import.meta.url);
  return readdirSync(directory).filter((filename) => filename.endsWith(".sql")).flatMap((filename) =>
    [...readFileSync(new URL(filename, directory), "utf8")
      .matchAll(/\b(?:create\s+table\s+(?:if\s+not\s+exists\s+)?|alter\s+table\s+)"?public"?\s*\.\s*"?(\w+)"?([^;]*);/gis)]);
};

describe("restore destination and data", () => {
  it("inserts every parent before its foreign keys and loads the profile before related credentials", () => {
    const tables = Object.keys(backupTables);
    const foreignKeys = migrationStatements().flatMap(([, child, sql]) =>
      [...sql.matchAll(/\breferences\s+"?public"?\s*\.\s*"?(\w+)"?\s*\(/gi)].map(([, parent]) => [child, parent]));
    expect(foreignKeys.length).toBeGreaterThan(0);
    for (const [child, parent] of [...foreignKeys, ["professional_credentials", "professional_profile"]]) {
      expect(tables, child).toContain(child);
      expect(tables, parent).toContain(parent);
      expect(tables.indexOf(parent), `${parent} must precede ${child}`).toBeLessThan(tables.indexOf(child));
    }
  });

  it("tracks every Auth foreign key with the migration schema", () => {
    const columns = migrationStatements().flatMap(([, table, sql]) =>
      [...sql.matchAll(/\b(\w+)\s+uuid\b[^,;]*?\breferences\s+auth\.users\s*\(/gi)]
        .map(([, column]) => `${table}.${column}`));
    expect(columns.filter((column) => !column.startsWith("portfolio_admins.")).sort()).toEqual(
      Object.entries(authUserColumns).flatMap(([table, names]) => names.map((name) => `${table}.${name}`)).sort(),
    );
  });

  it("nulls user references, preserves Trash timestamps and rewrites every nested URL occurrence", () => {
    const archive = readBackupArchive(makeZip());
    const deletedAt = "2026-12-12T12:00:00Z";
    const purgeAfter = "2027-01-11T12:00:00Z";
    const link = (path) => sourceUrl + path;
    const fields = { deleted_at: deletedAt, purge_after: purgeAfter, deleted_by: "old-user" };
    archive.rows.projects = [{ id: "project", deleted_from_status: "draft", ...fields }];
    archive.rows.cover_letters[0] = { ...archive.rows.cover_letters[0], ...fields, status: "final" };
    archive.rows.website_releases = [{
      id: "release", published_by: "old-user", updated_at: deletedAt,
      payload: { files: [{ [link("/key")]: [link("/one"), `links ${link("/two")} ${link("/three")}`, "https://example.com"] }] },
    }];
    const { rows, replacements } = prepareRows(archive, targetUrl);
    expect(replacements).toBe(4);
    expect(rows.projects[0]).toEqual({ ...archive.rows.projects[0], deleted_by: null });
    expect(rows.cover_letters[0]).toEqual({ ...archive.rows.cover_letters[0], deleted_by: null });
    expect(rows.website_releases[0]).toMatchObject({
      published_by: null, updated_at: deletedAt,
      payload: { files: [{ [targetUrl + "/key"]: [targetUrl + "/one", `links ${targetUrl}/two ${targetUrl}/three`, "https://example.com"] }] },
    });
  });

  it.each([sourceUrl + "/", supabaseConfig.url.toUpperCase() + ":443/"])("blocks protected project URL %s", async (url) => {
    const { client, writes } = mockDestination();
    await expect(runFakeRestore(client, { targetUrl: url })).rejects.toThrow("Restore refused");
    expect(client.auth.admin.listUsers).not.toHaveBeenCalled();
    expect(writes).toEqual([]);
  });

  it("refuses a mismatched project ref before opening the target", async () => {
    const { client, writes } = mockDestination();
    await expect(runFakeRestore(client, { confirmation: "incorrect" })).rejects.toThrow("Project ref did not match");
    expect(client.from).not.toHaveBeenCalled();
    expect(writes).toEqual([]);
  });

  it.each(["projects", "automation_tools", "cover_letters", "professional_credentials", "profile_photos", "project_images"])(
    "refuses a target with existing %s before making any write", async (table) => {
      const { client, writes } = mockDestination({ existing: { [table]: 1 } });
      await expect(runFakeRestore(client)).rejects.toThrow(`${table} contains 1 row`);
      expect(writes).toEqual([]);
    },
  );

  it.each(restoreBuckets)("refuses files inside a destination folder in %s", async (bucket) => {
    const { client, writes } = mockDestination({ occupiedBucket: bucket });
    await expect(runFakeRestore(client)).rejects.toThrow(`${bucket} bucket contains files`);
    expect(writes).toEqual([]);
  });

  it.each([{ missingBucket: restoreBuckets[1] }, { missingTable: "profile_documents" }])(
    "looks for all migrated tables and buckets before writing (%j)", async (options) => {
      const { client, writes } = mockDestination(options);
      await expect(runFakeRestore(client)).rejects.toThrow(/run all migrations/i);
      expect(writes).toEqual([]);
    },
  );

  it("clears in reverse dependency order, inserts raw rows in batches and uploads with the matching cache policy", async () => {
    const { client, writes } = mockDestination({ existing: { professional_profile: 1 }, uploadFailures: 2 });
    const archive = readBackupArchive(makeZip());
    archive.rows.projects = Array.from({ length: 105 }, (_, index) => ({ id: String(index) }));
    archive.rows.project_images = [{ id: "image", project_id: "104" }];
    archive.manifest.tables.projects = 105;
    archive.manifest.tables.project_images = 1;
    archive.files.push({ ...archive.files[0], bucket: restoreBuckets[0], path: "example.jpg", contentType: "image/jpeg" });
    await runFakeRestore(client, { archive });
    expect(writes.filter(({ op }) => op === "delete").map(({ table }) => table)).toEqual(Object.keys(backupTables).reverse());
    const inserts = writes.filter(({ op }) => op === "insert");
    expect(inserts.map(({ table, rows }) => [table, rows.length])).toEqual([
      ["projects", 100], ["projects", 5], ["project_images", 1], ["cover_letters", 1],
    ]);
    const uploads = writes.filter(({ op }) => op === "upload");
    expect(uploads).toHaveLength(4);
    expect(uploads[0]).toMatchObject({
      bucket: restoreBuckets[1], path: "credentials/Example%20Certificate.pdf",
      options: { contentType: "application/pdf", upsert: false },
    });
    expect(uploads[0].options).not.toHaveProperty("cacheControl");
    expect(uploads[3]).toMatchObject({
      bucket: restoreBuckets[0], options: { contentType: "image/jpeg", cacheControl: PUBLIC_CACHE_CONTROL, upsert: false },
    });
  });

  it("stops with the failing table or file and the recovery instruction", async () => {
    const insert = mockDestination({ insertError: "cover_letters" });
    await expect(runFakeRestore(insert.client)).rejects.toThrow(/insert into cover_letters.*delete this destination project/);
    expect(insert.writes.some(({ op }) => op === "upload")).toBe(false);
    const upload = mockDestination({ uploadFailures: 3 });
    await expect(runFakeRestore(upload.client)).rejects.toThrow(/Example Certificate.pdf.*delete this destination project/);
    expect(upload.writes.filter(({ op }) => op === "upload")).toHaveLength(3);
  });
});

describe("restore command", () => {
  const commandFixture = (options = {}) => {
    const { client, writes } = mockDestination(options);
    const stdout = vi.fn();
    const stderr = vi.fn();
    const report = vi.fn();
    const connect = vi.fn(() => client);
    const ask = vi.fn(async () => "examplerestore");
    const askSecret = vi.fn(async () => testSecret);
    const loadFile = vi.fn(async () => makeZip());
    const dependencies = {
      environment: { SUPABASE_RESTORE_URL: targetUrl },
      stdout, stderr, report, connect, loadFile, ask, askSecret,
    };
    return { client, writes, ...dependencies, run: (args) => runRestoreCommand(args, dependencies) };
  };

  it("uses --check offline even when a target URL is configured", async () => {
    const command = commandFixture();
    await expect(command.run(["backup.zip", "--check"])).resolves.toBe(0);
    expect(command.stdout).toHaveBeenCalledWith("Backup verified: 23 tables, 1 rows and 1 files.");
    expect(command.ask).not.toHaveBeenCalled();
    expect(command.askSecret).not.toHaveBeenCalled();
    expect(command.connect).not.toHaveBeenCalled();
    command.loadFile.mockResolvedValueOnce(strToU8("invalid zip"));
    await expect(command.run(["backup.zip", "--check"])).resolves.toBe(1);
    expect(command.connect).not.toHaveBeenCalled();
    expect(command.writes).toEqual([]);
  });

  it("prints the destination, verifies row and file totals and describes the next Auth step", async () => {
    const command = commandFixture();
    await expect(command.run(["backup.zip"])).resolves.toBe(0);
    expect(command.stdout).toHaveBeenCalledWith(`Destination: ${targetUrl}`);
    expect(command.ask).toHaveBeenCalledWith("Type the project ref (examplerestore) to continue: ");
    expect(command.report).toHaveBeenCalledExactlyOnceWith(expect.arrayContaining([
      { Resource: "cover_letters", Expected: 1, Actual: 1 },
      { Resource: restoreBuckets[1], Expected: 1, Actual: 1 },
      { Resource: "Files verified by SHA-256", Expected: 1, Actual: 1 },
    ]));
    expect(command.stdout).toHaveBeenLastCalledWith(expect.stringContaining("supabase/bootstrap-admin.sql"));
  });

  it.each([
    [{ wrongHash: true }, "SHA-256 or size for"],
    [{ wrongRowCount: true }, "row count for cover_letters"],
    [{ misplacedFile: true }, "unexpected file"],
  ])("shows the totals and exits 1 when verification finds a difference (%j)", async (options, message) => {
    const command = commandFixture(options);
    await expect(command.run(["backup.zip"])).resolves.toBe(1);
    expect(command.report).toHaveBeenCalledTimes(1);
    expect(command.stderr).toHaveBeenCalledWith(expect.stringContaining(message));
    expect(command.stderr).toHaveBeenCalledWith(expect.stringContaining("delete this destination project"));
    expect(command.stdout.mock.calls.flat().join("\n")).not.toContain("bootstrap-admin.sql");
  });

  it("does not log the secret even if the SDK error contains it", async () => {
    const command = commandFixture({ authError: new Error(`Rejected secret ${testSecret}`) });
    await expect(command.run(["backup.zip"])).resolves.toBe(1);
    expect(command.connect).toHaveBeenCalledExactlyOnceWith(targetUrl, testSecret);
    expect(command.stderr).toHaveBeenCalledWith(expect.stringContaining("Could not authenticate"));
    expect(JSON.stringify([...command.stdout.mock.calls, ...command.stderr.mock.calls])).not.toContain(testSecret);
    expect(command.writes).toEqual([]);
  });

  it.each([
    [{ readDenied: "projects" }, "code 42501, HTTP 403"],
    [{ insertError: "cover_letters" }, "code 23505, HTTP 409"],
    [{ uploadFailures: 3 }, "HTTP 413"],
    [{ downloadError: true }, "HTTP 404"],
  ])("reports SDK codes and redacts private data (%j)", async (options, diagnostic) => {
    const command = commandFixture(options);
    await expect(command.run(["backup.zip"])).resolves.toBe(1);
    expect(command.stderr).toHaveBeenCalledWith(expect.stringContaining(diagnostic));
    const output = JSON.stringify([...command.stdout.mock.calls, ...command.stderr.mock.calls]);
    for (const value of ["Example Company", "Private SDK message", privateErrorFields.details, privateErrorFields.hint, testSecret]) {
      expect(output).not.toContain(value);
    }
    if (options.readDenied) expect(command.writes).toEqual([]);
    if (options.uploadFailures) expect(command.writes.filter(({ op }) => op === "upload")).toHaveLength(3);
  });
});

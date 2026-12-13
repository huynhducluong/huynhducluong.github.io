import { createClient } from "@supabase/supabase-js";
import { strFromU8, unzipSync } from "fflate";
import { describe, expect, it, vi } from "vitest";
import { supabaseConfig } from "../config/supabase";
import { backupTables } from "../shared/backupTables";
import { createBackup } from "./backupRepository";

const now = new Date("2026-12-13T08:00:00Z");
const publicBucket = supabaseConfig.storageBucket;
const privateBucket = supabaseConfig.privateDocumentBucket;
const pdfPath = "credentials/nested/Example Certificate.pdf";
const fileBody = "example bytes";
const mockRows = (size: number) =>
  Array.from({ length: size }, (_, index) => ({ id: String(index).padStart(4, "0"), deleted_at: now.toISOString() }));
const mockObject = (name: string, mimetype: string) => ({
  name, id: name, metadata: { size: fileBody.length, mimetype },
});

interface FixtureOptions {
  projects?: number;
  images?: number;
  failedDownloads?: number;
  failedTable?: string;
  failedBucket?: string;
}

const fixture = (options: FixtureOptions = {}) => {
  const projects = mockRows(options.projects ?? 0);
  const images = Array.from({ length: options.images ?? 0 }, (_, index) =>
    mockObject(`image-${String(index).padStart(4, "0")}.webp`, "image/webp"));
  const children: Record<string, Record<string, Array<{ name: string; id: string | null; metadata: unknown }>>> = {
    [publicBucket]: { "": images },
    [privateBucket]: {
      "": [{ name: "credentials", id: null, metadata: null }],
      credentials: [{ name: "nested", id: null, metadata: null }],
      "credentials/nested": [mockObject("Example Certificate.pdf", "application/pdf")],
    },
  };
  let pdfAttempts = 0;
  const fetchMock = vi.fn<typeof fetch>(async (input, init) => {
    const { pathname, searchParams } = new URL(String(input));
    const method = init?.method ?? "GET";
    if (method === "GET" && pathname === "/rest/v1/rpc/is_portfolio_admin") return Response.json(true);
    if (method === "GET" && pathname.startsWith("/rest/v1/")) {
      const table = pathname.split("/").at(-1);
      if (table === options.failedTable) {
        return Response.json({ message: "Permission denied" }, { status: 403 });
      }
      const rows = table === "projects" ? projects
        : table === "cover_letters" ? [{ id: "letter", company: "Example Company" }]
        : table === "cover_letter_projects" ? [{ cover_letter_id: "letter", project_id: "0000" }] : [];
      const start = Number(searchParams.get("offset"));
      const end = start + Number(searchParams.get("limit"));
      return Response.json(rows.slice(start, end), { headers: { "content-range": `* /${rows.length}` } });
    }
    if (method === "POST" && pathname.startsWith("/storage/v1/object/list/")) {
      const bucket = pathname.slice("/storage/v1/object/list/".length);
      if (bucket === options.failedBucket) {
        return Response.json({ message: "Permission denied" }, { status: 403 });
      }
      const { prefix, offset, limit } = JSON.parse(String(init?.body));
      return Response.json((children[bucket]?.[prefix] ?? []).slice(offset, offset + limit));
    }
    if (method === "GET" && pathname.startsWith("/storage/v1/object/")) {
      if (decodeURIComponent(pathname).endsWith(pdfPath) && ++pdfAttempts <= (options.failedDownloads ?? 0)) {
        return Response.json({ message: "Temporary failure" }, { status: 503 });
      }
      return new Response(fileBody);
    }
    throw new Error(`Unexpected request: ${method} ${pathname}`);
  });
  const client = createClient("https://example.test", "public-key", {
    global: { fetch: fetchMock },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return { client, fetchMock, projects, pdfAttempts: () => pdfAttempts };
};

describe("createBackup", () => {
  it("includes every public table in the migrations apart from the Admin Auth mapping", () => {
    const migrations = import.meta.glob<string>("../../supabase/migrations/*.sql", { eager: true, query: "?raw", import: "default" });
    const tables = Object.values(migrations).flatMap((sql) =>
      [...sql.matchAll(/\bcreate\s+table\s+(?:if\s+not\s+exists\s+)?"?public"?\s*\.\s*"?(\w+)"?/gi)]
      .map((match) => match[1]));
    // Rebuilt with bootstrap-admin.sql and tied to Auth users in the original project.
    expect(Object.keys(backupTables)).not.toContain("portfolio_admins");
    expect([...new Set(tables)].sort()).toEqual([...Object.keys(backupTables), "portfolio_admins"].sort());
  });

  it("pages through over 1,000 rows and files, following nested folders and making only read requests", async () => {
    const { client, fetchMock, projects } = fixture({ projects: 1005, images: 1003 });
    const progress = vi.fn<(status: string) => void>();
    const { blob, filename } = await createBackup(client, progress, now);
    expect(filename).toBe("career-hub-backup-2026-12-13.zip");
    expect(blob.type).toBe("application/zip");
    const compression = new Map<string, number>();
    const zip = unzipSync(new Uint8Array(await blob.arrayBuffer()), {
      filter: (file) => { compression.set(file.name, file.compression); return true; },
    });
    const manifest = JSON.parse(strFromU8(zip["manifest.json"]));
    expect(manifest).toMatchObject({
      format: "career-hub-backup",
      version: 1,
      createdAt: now.toISOString(),
      supabaseUrl: supabaseConfig.url,
      tables: { projects: 1005, cover_letters: 1, portfolio_content: 0 },
    });
    expect(Object.keys(manifest.tables).sort()).toEqual(Object.keys(backupTables).sort());
    expect(JSON.parse(strFromU8(zip["data/projects.json"]))).toEqual(projects);
    expect(JSON.parse(strFromU8(zip["data/cover_letters.json"]))).toEqual([{ id: "letter", company: "Example Company" }]);
    expect(strFromU8(zip["README.txt"])).toMatch(/private[\s\S]+npm run restore/);
    expect(zip["data/portfolio_admins.json"]).toBeUndefined();
    expect(manifest.files).toHaveLength(1004);
    expect(Object.keys(zip)).toHaveLength(Object.keys(backupTables).length + manifest.files.length + 2);
    const hash = "5d27230d2a5f2e71fd9496d567494dc93262f101b4215046e18b0145ef121e41";
    for (const record of manifest.files) {
      const name = `files/${record.bucket}/${record.path}`;
      expect(record).toMatchObject({ size: fileBody.length, sha256: hash });
      expect(strFromU8(zip[name])).toBe(fileBody);
      expect(compression.get(name)).toBe(0);
    }
    expect(manifest.files.at(-1)).toMatchObject({ bucket: privateBucket, path: pdfPath, contentType: "application/pdf" });
    expect(progress).toHaveBeenNthCalledWith(1, "Reading data…");
    expect(progress).toHaveBeenCalledWith("Downloading files 1004/1004…");
    expect(progress).toHaveBeenLastCalledWith("Building file…");
    const requests = fetchMock.mock.calls.map(([input, init]) => ({ url: new URL(String(input)), method: init?.method ?? "GET" }));
    expect(requests.filter(({ url }) => url.pathname === "/rest/v1/projects")
      .map(({ url }) => [url.searchParams.get("offset"), url.searchParams.get("order")]))
      .toEqual([["0", "id.asc"], ["1000", "id.asc"]]);
    expect(requests.find(({ url }) => url.pathname === "/rest/v1/cover_letter_projects")?.url.searchParams.get("order"))
      .toBe("cover_letter_id.asc,project_id.asc");
    expect(requests.filter(({ method }) => method !== "GET")
      .every(({ method, url }) => method === "POST" && url.pathname.startsWith("/storage/v1/object/list/"))).toBe(true);
  }, 60_000);

  it("fails the whole export and names a file when all three attempts fail", async () => {
    const { client, pdfAttempts } = fixture({ failedDownloads: 3 });
    const progress = vi.fn();
    await expect(createBackup(client, progress, now)).rejects.toThrow(`${privateBucket}/${pdfPath}`);
    expect(pdfAttempts()).toBe(3);
    expect(progress).not.toHaveBeenCalledWith("Building file…");
  });

  it("builds the archive when a file succeeds on the last retry", async () => {
    const { client, pdfAttempts } = fixture({ failedDownloads: 2 });
    const { blob } = await createBackup(client, () => {}, now);
    expect(pdfAttempts()).toBe(3);
    const zip = unzipSync(new Uint8Array(await blob.arrayBuffer()));
    expect(strFromU8(zip[`files/${privateBucket}/${pdfPath}`])).toBe(fileBody);
  });

  it("does not return an archive when a table or a bucket cannot be read", async () => {
    await expect(createBackup(fixture({ failedTable: "cover_letters" }).client, () => {}, now))
      .rejects.toThrow("Could not read cover_letters");
    await expect(createBackup(fixture({ failedBucket: privateBucket }).client, () => {}, now))
      .rejects.toThrow(`Could not list ${privateBucket}`);
  });
});

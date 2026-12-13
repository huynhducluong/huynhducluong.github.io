import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  MAX_MEDIA_BYTES,
  assertMediaBudget,
  collectLocalMediaReferences,
  collectPublicStorageUrls,
  createMediaPlan,
  createSnapshotManifest,
  findSupabaseStorageReferences,
  formatSnapshotError,
  loadPublishedReleases,
  rewriteStorageUrls,
} from "./snapshot.mjs";

const config = {
  supabaseUrl: "https://project.supabase.co",
  storageBucket: "portfolio-public",
};
const publicImage = "https://project.supabase.co/storage/v1/object/public/portfolio-public/projects/example.png";

describe("snapshot storage traversal", () => {
  it("collects unique public Storage URLs from nested JSON and rewrites them", () => {
    const payload = {
      profile: { photoPath: publicImage },
      projects: [{ images: [publicImage, "plain text"] }],
    };

    expect([...collectPublicStorageUrls(payload, config)]).toEqual([publicImage]);
    const rewritten = rewriteStorageUrls(payload, { [publicImage]: "/assets/media/image.png" });
    expect(rewritten).toEqual({
      profile: { photoPath: "/assets/media/image.png" },
      projects: [{ images: ["/assets/media/image.png", "plain text"] }],
    });
    expect(payload.profile.photoPath).toBe(publicImage);
  });

  it.each([
    [
      "private bucket",
      "https://project.supabase.co/storage/v1/object/public/portfolio-private-documents/private.pdf",
    ],
    [
      "another public bucket",
      "https://project.supabase.co/storage/v1/object/public/another-bucket/image.png",
    ],
    [
      "another Storage origin",
      "https://other.supabase.co/storage/v1/object/public/portfolio-public/image.png",
    ],
  ])("rejects %s", (_label, url) => {
    expect(() => collectPublicStorageUrls({ url }, config)).toThrow(/Refusing Storage URL/);
  });

  it("finds remaining Supabase Storage URLs after rewriting", () => {
    expect(findSupabaseStorageReferences({ nested: [publicImage] })).toEqual([publicImage]);
    expect(findSupabaseStorageReferences({ nested: ["/assets/media/image.png"] })).toEqual([]);
  });
});

describe("snapshot media plan", () => {
  it("names files from the SHA-256 content hash and deduplicates identical bytes", () => {
    const bytes = Buffer.from("same image bytes");
    const hash = createHash("sha256").update(bytes).digest("hex");
    const expectedPath = `/portfolio/assets/media/${hash.slice(0, 16)}.jpg`;
    const plan = createMediaPlan([
      { url: "https://project/a.jpg", contentType: "image/jpeg", bytes },
      { url: "https://project/copy.jpg", contentType: "image/jpeg; charset=binary", bytes },
    ], "/portfolio/");

    expect(plan.files.size).toBe(1);
    expect(plan.media).toEqual({
      "https://project/a.jpg": expectedPath,
      "https://project/copy.jpg": expectedPath,
    });
  });

  it("rejects a response that is not a supported image Content-Type", () => {
    expect(() => createMediaPlan([
      { url: "https://project/file", contentType: "application/pdf", bytes: Buffer.from("private") },
    ], "/")).toThrow(/Unsupported media Content-Type/);
  });

  it("collects local media references from nested JSON", () => {
    const payload = { a: "/assets/media/a.png", nested: ["/assets/media/b.webp", "other"] };
    expect([...collectLocalMediaReferences(payload, "/")]).toEqual([
      "/assets/media/a.png",
      "/assets/media/b.webp",
    ]);
  });

  it("enforces the 150 MB media ceiling", () => {
    expect(() => assertMediaBudget(MAX_MEDIA_BYTES)).not.toThrow();
    expect(() => assertMediaBudget(MAX_MEDIA_BYTES + 1)).toThrow(/the limit is 150\.0 MB/);
  });

  it("records release versions, deduplicated counts, bytes and the public URL mapping", () => {
    const media = {
      "https://project/a.jpg": "/assets/media/shared.jpg",
      "https://project/copy.jpg": "/assets/media/shared.jpg",
    };
    const manifest = createSnapshotManifest({
      generatedAt: "2026-12-13T00:00:00.000Z",
      releases: {
        website: { content: { version: "website-v1" }, publishedAt: "2026-12-12T12:00:00.000Z" },
      },
      urlsByRelease: {
        website: new Set(Object.keys(media)),
      },
      media,
      files: new Map([["shared.jpg", { size: 12 }]]),
    });

    expect(manifest).toEqual({
      generatedAt: "2026-12-13T00:00:00.000Z",
      releases: {
        website: {
          version: "website-v1",
          publishedAt: "2026-12-12T12:00:00.000Z",
          mediaCount: 1,
        },
      },
      mediaCount: 1,
      totalMediaBytes: 12,
      media,
    });
  });

  it("counts the mobile portrait once for the Website and complete artifact", () => {
    const heroPhoto = { source: "/assets/media/shared.jpg", small: "/assets/media/small.webp", width: 768 };
    const url = "https://project/shared.jpg";
    const manifest = createSnapshotManifest({
      generatedAt: "2026-12-13T00:00:00.000Z",
      releases: { website: { version: "w1" }, cv: { version: "cv1" } },
      urlsByRelease: { website: new Set([url]), cv: new Set([url]) },
      media: { [url]: heroPhoto.source },
      files: new Map([["shared.jpg", { size: 50 }], ["small.webp", { size: 12 }]]),
      heroPhoto,
    });
    expect(manifest).toMatchObject({
      heroPhoto, mediaCount: 2, totalMediaBytes: 62,
      releases: { website: { mediaCount: 2 }, cv: { mediaCount: 1 } },
    });
  });
});

describe("snapshot release loading", () => {
  const release = { content: { version: "v1" } };

  it("returns all three published releases", async () => {
    await expect(loadPublishedReleases({
      website: async () => release,
      cv: async () => release,
      portfolio: async () => release,
    })).resolves.toEqual({ website: release, cv: release, portfolio: release });
  });

  it("rejects a missing release instead of writing an empty snapshot", async () => {
    await expect(loadPublishedReleases({
      website: async () => release,
      cv: async () => null,
      portfolio: async () => release,
    })).rejects.toThrow("CV: message: No published release.");
  });

  it("propagates network failures so the command exits unsuccessfully", async () => {
    await expect(loadPublishedReleases({
      website: async () => release,
      cv: async () => { throw new Error("network unavailable"); },
      portfolio: async () => release,
    })).rejects.toThrow("CV: message: network unavailable");
  });

  it("names the release and formats a Supabase error object for CI diagnostics", async () => {
    await expect(loadPublishedReleases({
      website: async () => {
        throw {
          message: "Project is paused",
          code: "PGRST503",
          details: "Database is unavailable",
        };
      },
      cv: async () => release,
      portfolio: async () => release,
    })).rejects.toThrow(
      "Website: message: Project is paused; code: PGRST503; details: Database is unavailable",
    );
  });
});

describe("formatSnapshotError", () => {
  it("falls back to bounded JSON for an object without standard Supabase fields", () => {
    const formatted = formatSnapshotError({ context: "x".repeat(2_000) });
    expect(formatted.startsWith('{"context":"')).toBe(true);
    expect(formatted.endsWith("…")).toBe(true);
    expect(formatted).toHaveLength(1_000);
  });
});

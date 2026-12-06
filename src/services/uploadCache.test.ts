import { describe, expect, it } from "vitest";

const sources = import.meta.glob<string>(["../**/*.ts", "!../**/*.test.ts"], { query: "?raw", import: "default", eager: true });

/** Every upload to a storage bucket in the app (`.from(bucket).upload(` or `bucket().upload(`), with its arguments. */
const uploads = Object.entries(sources).flatMap(([path, source]) =>
  [...source.matchAll(/(?:\.from\([^)]*\)|bucket\(\))\s*\.upload\(([^;]*?)\);/g)].map((match) => ({ path, call: match[1] })),
);

describe("browser cache for stored images (ADR-059)", () => {
  it("finds the uploads this test is about", () => {
    expect(uploads.length).toBeGreaterThanOrEqual(6);
  });

  it("keeps every public file for a year; the private credential bucket is left alone", () => {
    for (const { path, call } of uploads) {
      if (path.endsWith("credentialRepository.ts")) {
        expect(call, path).not.toContain("cacheControl");
      } else {
        expect(call, path).toContain("cacheControl: PUBLIC_CACHE_CONTROL");
        expect(call, path).toContain("upsert: false");
      }
    }
  });

  it("shrinks project and tool images at upload and stores what was shrunk", () => {
    const main = sources["../admin/main.ts"];
    expect(main).toContain("await optimizeImage(item.file)");
    expect(main).toContain("upload(path, optimized.blob, { contentType: optimized.mime,");
    expect(main).toContain("mime_type: optimized.mime, file_size: optimized.blob.size");
    // The cover cropper's rewritten original goes through the same step and is marked as done.
    expect(sources["../admin/projectCoverCropper.ts"]).toContain("await optimizeImage(await canvasToBlob(");
    expect(sources["./portfolioMediaCropRepository.ts"]).toContain("optimizedStoragePath(folder, id, extensionFor(blob.type))");
  });
});

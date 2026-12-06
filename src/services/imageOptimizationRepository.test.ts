import { describe, expect, it, vi } from "vitest";
import { KEEP_BELOW_BYTES, type OptimizedImage } from "../shared/imageOptimize";
import {
  needsStoredOptimization,
  optimizeStoredImages,
  summarizeImages,
  type OptimizeDependencies,
  type StoredImage,
} from "./imageOptimizationRepository";

const image = (id: string, fileSize: number | null, path = `projects/p1/${id}.png`): StoredImage => ({ table: "project_images", id, storagePath: path, mimeType: "image/png", fileSize });

/** Fake storage: remembers files and rows, and never offers a way to delete an old file. */
const harness = (overrides: Partial<OptimizeDependencies> = {}) => {
  const files = new Map<string, number>();
  const rows = new Map<string, string>();
  let counter = 0;
  const dependencies: OptimizeDependencies = {
    download: vi.fn(async (path: string) => new Blob([new Uint8Array(files.get(path) ?? 3_000_000)])),
    optimize: vi.fn(async (file: Blob): Promise<OptimizedImage> => ({ blob: new Blob([new Uint8Array(Math.round(file.size / 10))], { type: "image/jpeg" }), mime: "image/jpeg", width: 2400, height: 1600, kept: false })),
    upload: vi.fn(async (path: string, file: Blob) => { files.set(path, file.size); }),
    updateRow: vi.fn(async (stored: StoredImage, next) => { rows.set(stored.id, next.storagePath); }),
    removeOwnFile: vi.fn(async (path: string) => { files.delete(path); }),
    newId: () => `new${(counter += 1)}`,
    ...overrides,
  };
  return { dependencies, files, rows };
};

describe("which stored images need work (ADR-059)", () => {
  it("lists heavy images that are not done, and those whose size was never recorded", () => {
    expect(needsStoredOptimization(image("a", KEEP_BELOW_BYTES + 1))).toBe(true);
    expect(needsStoredOptimization(image("b", KEEP_BELOW_BYTES))).toBe(false);
    expect(needsStoredOptimization(image("c", null))).toBe(true);
    expect(needsStoredOptimization(image("d", 9_000_000, "projects/p1/done-opt.jpg"))).toBe(false);
  });

  it("adds up the heavy ones", () => {
    expect(summarizeImages([image("a", 2_000_000), image("b", null), image("c", 1_000_000)])).toEqual({ count: 3, bytes: 3_000_000 });
  });
});

describe("optimizeStoredImages", () => {
  it("makes a smaller copy beside the old file and points the row at it", async () => {
    const { dependencies, files, rows } = harness();
    files.set("projects/p1/a.png", 3_000_000);
    const result = await optimizeStoredImages([image("a", 3_000_000)], dependencies);
    expect(result).toMatchObject({ optimized: 1, unchanged: 0, failed: [] });
    expect(result.savedBytes).toBe(2_700_000);
    expect(rows.get("a")).toBe("projects/p1/new1-opt.jpg");
    expect(files.get("projects/p1/new1-opt.jpg")).toBe(300_000);
    // The old file is untouched: a published release may still list it.
    expect(files.get("projects/p1/a.png")).toBe(3_000_000);
    expect(dependencies.removeOwnFile).not.toHaveBeenCalled();
  });

  it("does nothing the second time: an optimized image is skipped without a download", async () => {
    const { dependencies, rows } = harness();
    const first = await optimizeStoredImages([image("a", 3_000_000)], dependencies);
    expect(first.optimized).toBe(1);
    const done = image("a", 300_000, rows.get("a"));
    (dependencies.download as ReturnType<typeof vi.fn>).mockClear();
    (dependencies.upload as ReturnType<typeof vi.fn>).mockClear();
    const second = await optimizeStoredImages([done], dependencies);
    expect(second).toMatchObject({ optimized: 0, unchanged: 1, failed: [], savedBytes: 0 });
    expect(dependencies.download).not.toHaveBeenCalled();
    expect(dependencies.upload).not.toHaveBeenCalled();
  });

  it("leaves an image alone when it cannot be made lighter", async () => {
    const { dependencies } = harness({ optimize: vi.fn(async (file: Blob) => ({ blob: file, mime: "image/png", width: 800, height: 600, kept: true })) });
    const result = await optimizeStoredImages([image("a", 600_000)], dependencies);
    expect(result).toMatchObject({ optimized: 0, unchanged: 1 });
    expect(dependencies.upload).not.toHaveBeenCalled();
    expect(dependencies.updateRow).not.toHaveBeenCalled();
  });

  it("goes on after a failure in the middle and reports it", async () => {
    const { dependencies, rows } = harness({
      download: vi.fn(async (path: string) => {
        if (path.includes("/b.")) throw { message: "Object not found" };
        return new Blob([new Uint8Array(2_000_000)]);
      }),
    });
    const progress = vi.fn();
    const result = await optimizeStoredImages([image("a", 2_000_000), image("b", 2_000_000), image("c", 2_000_000)], dependencies, progress);
    expect(result.optimized).toBe(2);
    expect(result.failed).toHaveLength(1);
    expect(result.failed[0]).toMatchObject({ image: { id: "b" }, reason: "Object not found" });
    expect([...rows.keys()]).toEqual(["a", "c"]);
    expect(progress.mock.calls.map(([step]) => step)).toEqual([{ done: 1, total: 3 }, { done: 2, total: 3 }, { done: 3, total: 3 }]);
  });

  it("removes only the copy it just made when the row cannot be updated, never the old file", async () => {
    const { dependencies, files, rows } = harness({ updateRow: vi.fn(async () => { throw new Error("permission denied"); }) });
    files.set("projects/p1/a.png", 3_000_000);
    const result = await optimizeStoredImages([image("a", 3_000_000)], dependencies);
    expect(result).toMatchObject({ optimized: 0, savedBytes: 0 });
    expect(result.failed[0].reason).toBe("permission denied");
    expect(dependencies.removeOwnFile).toHaveBeenCalledTimes(1);
    expect(dependencies.removeOwnFile).toHaveBeenCalledWith("projects/p1/new1-opt.jpg");
    expect(files.has("projects/p1/new1-opt.jpg")).toBe(false);
    expect(files.get("projects/p1/a.png")).toBe(3_000_000);
    expect(rows.size).toBe(0);
  });

  it("has no way to delete an old file", () => {
    // The only removal in the module is the copy it created itself.
    const source = (import.meta.glob<string>("./imageOptimizationRepository.ts", { query: "?raw", import: "default", eager: true }))["./imageOptimizationRepository.ts"];
    expect(source.match(/\.remove\(/g)).toHaveLength(1);
    expect(source).toContain("removeOwnFile: async (storagePath) => { await bucket().remove([storagePath]); }");
  });
});

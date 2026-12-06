import { describe, expect, it, vi } from "vitest";
import {
  extensionForMime,
  isOptimizedPath,
  KEEP_BELOW_BYTES,
  MAX_LONG_EDGE,
  needsOptimization,
  optimizedStoragePath,
  optimizeImage,
  OUTPUT_MIME,
  PUBLIC_CACHE_CONTROL,
  targetImageSize,
  type ImageIo,
} from "./imageOptimize";

const file = (bytes: number, type = "image/jpeg"): Blob => new Blob([new Uint8Array(bytes)], { type });
/** Fake decode and encode: the encoded file is a fraction of the pixel count. */
const fakeIo = (width: number, height: number, ratio = 0.05) => {
  const encode = vi.fn(async (_source: unknown, size: { width: number; height: number }, mime: string, _quality?: number, _flatten?: boolean) => new Blob([new Uint8Array(Math.round(size.width * size.height * ratio))], { type: mime }));
  const release = vi.fn();
  const io: ImageIo = { decode: async (blob) => ({ width, height, bytes: blob.size, source: "bitmap" }), encode, release };
  return Object.assign(io, { encode, release });
};

describe("image sizes (ADR-059)", () => {
  it("caps the long edge at 2400 px and keeps the proportions", () => {
    expect(MAX_LONG_EDGE).toBe(2400);
    expect(targetImageSize(4800, 3200)).toEqual({ width: 2400, height: 1600 });
    expect(targetImageSize(3000, 6000)).toEqual({ width: 1200, height: 2400 });
  });

  it("never enlarges a small image", () => {
    expect(targetImageSize(1200, 800)).toEqual({ width: 1200, height: 800 });
    expect(targetImageSize(2400, 2400)).toEqual({ width: 2400, height: 2400 });
  });

  it("asks for work only on an image that is too big in pixels or in bytes", () => {
    expect(needsOptimization({ width: 1600, height: 900, bytes: KEEP_BELOW_BYTES })).toBe(false);
    expect(needsOptimization({ width: 1600, height: 900, bytes: KEEP_BELOW_BYTES + 1 })).toBe(true);
    expect(needsOptimization({ width: 2401, height: 100, bytes: 1000 })).toBe(true);
  });
});

describe("stored paths", () => {
  it("marks an optimized file so the pass over old images skips it", () => {
    const path = optimizedStoragePath("projects/p1", "11111111-2222", "webp");
    expect(path).toBe("projects/p1/11111111-2222-opt.webp");
    expect(isOptimizedPath(path)).toBe(true);
    expect(isOptimizedPath("projects/p1/11111111-2222.png")).toBe(false);
    expect(isOptimizedPath("projects/p1/a-opt-b.png")).toBe(false);
  });

  it("names the extension after the real format and caches for a year", () => {
    expect(OUTPUT_MIME).toBe("image/jpeg");
    expect(extensionForMime(OUTPUT_MIME)).toBe("jpg");
    expect(extensionForMime("image/png")).toBe("png");
    expect(PUBLIC_CACHE_CONTROL).toBe("31536000");
  });
});

describe("optimizeImage", () => {
  it("shrinks a large photo and returns the lighter file", async () => {
    const io = fakeIo(4800, 3200);
    const result = await optimizeImage(file(6_000_000), io);
    expect(result).toMatchObject({ width: 2400, height: 1600, mime: OUTPUT_MIME, kept: false });
    expect(result.blob.size).toBeLessThan(6_000_000);
    expect(io.release).toHaveBeenCalledWith("bitmap");
  });

  it("keeps a small, light image exactly as uploaded", async () => {
    const original = file(120_000, "image/png");
    const io = fakeIo(1200, 800);
    const result = await optimizeImage(original, io);
    expect(result.kept).toBe(true);
    expect(result.blob).toBe(original);
    expect(io.encode).not.toHaveBeenCalled();
  });

  it("keeps the original when re-encoding does not make it lighter", async () => {
    const original = file(900_000);
    const result = await optimizeImage(original, fakeIo(2000, 1500, 5));
    expect(result.kept).toBe(true);
    expect(result.blob).toBe(original);
  });

  it("still shrinks the pixels of a big image even if the new file is not lighter", async () => {
    const result = await optimizeImage(file(100_000), fakeIo(6000, 4000, 1));
    expect(result.kept).toBe(false);
    expect(result.width).toBe(2400);
  });

  it("puts a transparent image on white only when the output cannot hold transparency", async () => {
    const jpeg = fakeIo(3000, 2000);
    await optimizeImage(file(3_000_000, "image/png"), jpeg, "image/jpeg");
    expect(jpeg.encode).toHaveBeenCalledWith("bitmap", { width: 2400, height: 1600 }, "image/jpeg", 0.85, true);
    const webp = fakeIo(3000, 2000);
    await optimizeImage(file(3_000_000, "image/png"), webp, "image/webp");
    expect(webp.encode).toHaveBeenCalledWith("bitmap", { width: 2400, height: 1600 }, "image/webp", 0.85, false);
    const photo = fakeIo(3000, 2000);
    await optimizeImage(file(3_000_000, "image/jpeg"), photo, "image/jpeg");
    expect(photo.encode.mock.calls[0][4]).toBe(false);
  });

  it("lets a decoding failure through and still releases nothing it never got", async () => {
    const io: ImageIo = { decode: async () => { throw new Error("not an image"); }, encode: async () => new Blob() };
    await expect(optimizeImage(file(10), io)).rejects.toThrow("not an image");
  });
});

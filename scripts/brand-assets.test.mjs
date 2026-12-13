import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { runBrandAssets } from "./brand-assets.mjs";

const assets = ["favicon.svg", "favicon-32.png", "apple-touch-icon.png", "assets/share/og-default.png"];
const dimensions = (png) => [png.readUInt32BE(16), png.readUInt32BE(20)];

describe("brand-assets against a fake build", () => {
  it("rasterizes both font families, updates public pages and falls back without touching Admin", async () => {
    const dist = await mkdtemp(path.join(tmpdir(), "gd3-79-brand-"));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const input = '<html lang="en" style="--color-primary: #087ea4;"><head><link rel="icon" href="/old.svg"><meta property="og:image" content="https://huynhducluong.github.io/assets/profile/profile.jpg"></head><body></body></html>';
      const files = {
        "data/website.json": JSON.stringify({
          content: { theme: { presetId: "engineering-green" } },
          professional: { profile: {
            name: { en: "Đặng Mẫu Tên Minh Họa Dài Hơn Khung Ảnh" },
            professionalTitle: { en: "Kỹ sư & Tự động hóa" },
          } },
        }),
        "data/prerendered.json": JSON.stringify([{ type: "project", path: "/project/example/" }]),
        "index.html": input, "projects/index.html": input, "tools/index.html": input,
        "project/index.html": input, "tool/index.html": input, "cv/index.html": input, "portfolio/index.html": input,
        "404.html": "<html><head></head></html>",
        "project/example/index.html": input.replace("/assets/profile/profile.jpg", "/assets/media/detail.jpg"),
        "admin/index.html": input.replace("/old.svg", "/favicon-admin.svg"),
      };
      await Promise.all(Object.entries(files).map(async ([file, contents]) => {
        const target = path.join(dist, file);
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, contents);
      }));
      const read = (file) => readFile(path.join(dist, file));
      await runBrandAssets({ dist });
      const [svg, small, touch, share] = await Promise.all(assets.map(read));
      expect(warn).not.toHaveBeenCalled();
      expect(svg.toString()).toContain('fill="#176b5b"');
      expect(dimensions(small)).toEqual([32, 32]);
      expect(dimensions(touch)).toEqual([180, 180]);
      expect(dimensions(share)).toEqual([1200, 630]);
      expect(share.length).toBeGreaterThan(20_000);
      expect((await read("index.html")).toString()).toContain("--color-primary: #176b5b;");
      expect((await read("index.html")).toString()).toContain("/assets/share/og-default.png");
      expect((await read("404.html")).toString()).toContain("/assets/share/og-default.png");
      expect((await read("project/example/index.html")).toString()).toContain("/assets/media/detail.jpg");
      expect((await read("admin/index.html")).toString()).toBe(files["admin/index.html"]);

      await runBrandAssets({ dist, prepareRenderer: async () => ({
        png: () => { throw new Error("fixture: PNG rendering unavailable"); },
        measure: () => 10,
      }) });
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("Using committed default brand assets"));
      for (const file of assets) {
        const fallback = await readFile(new URL(`../public/${file}`, import.meta.url));
        expect((await read(file)).equals(fallback)).toBe(true);
      }
      expect((await read("index.html")).toString().match(/href="\/favicon\.svg"/g)).toHaveLength(1);
    } finally {
      warn.mockRestore();
      await rm(dist, { recursive: true, force: true });
    }
  }, 60_000);
});

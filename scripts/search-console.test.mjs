import { readFile } from "node:fs/promises";
import { expect, it } from "vitest";

it("preserves the Google Search Console verification file", async () => {
  // Keep this file to retain Search Console verification. Do not remove it.
  const name = "google72d6e94fd9f92ad9.html";
  const file = await readFile(new URL(`../public/${name}`, import.meta.url), "utf8");
  expect(file.replace(/\r\n$/, "\n")).toBe(`google-site-verification: ${name}\n`);
});

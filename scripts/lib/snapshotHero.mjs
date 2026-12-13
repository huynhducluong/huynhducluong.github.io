import { chromium } from "playwright";
import { cacheStorage } from "../../tools/lib/storage-cache.mjs";
import { describeMedia, mediaDirectoryPath } from "./snapshot.mjs";

const MOBILE_HERO_WIDTH = 768;
const WEBP_DATA_URL = "data:image/webp;base64,";

export const createSnapshotHero = async (original, source, base) => {
  const browser = cacheStorage(await chromium.launch().catch(() => chromium.launch({ channel: "chrome" })));
  try {
    const page = await browser.newPage();
    const resized = await page.evaluate(async ({ source, maxWidth }) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      const width = Math.min(maxWidth, image.naturalWidth);
      const height = Math.max(1, Math.round(image.naturalHeight * width / image.naturalWidth));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      context.imageSmoothingQuality = "high";
      context.drawImage(image, 0, 0, width, height);
      return { url: canvas.toDataURL("image/webp", 0.86), width };
    }, {
      source: `data:${original.contentType.split(";", 1)[0]};base64,${original.bytes.toString("base64")}`,
      maxWidth: MOBILE_HERO_WIDTH,
    });
    if (!resized.url.startsWith(WEBP_DATA_URL)) throw new Error("The browser did not produce a WebP.");
    const bytes = Buffer.from(resized.url.slice(WEBP_DATA_URL.length), "base64");
    if (bytes.length >= original.bytes.length) return null;
    const file = { ...describeMedia(bytes, "image/webp"), bytes };
    return {
      file,
      photo: { source, small: mediaDirectoryPath(base) + file.fileName, width: resized.width },
    };
  } finally {
    await browser.close();
  }
};

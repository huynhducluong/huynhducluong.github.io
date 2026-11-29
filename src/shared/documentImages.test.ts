import { describe, expect, it } from "vitest";
import printPreviewCss from "../styles/document-print-preview.css?raw";
import { documentImageMessages, scanDocumentImages, waitForDocumentImages } from "./documentImages";
import { renderDocumentPrintStatus, showDocumentImageNotice } from "./documentPrintPreview";

interface FakeImage {
  src: string;
  complete: boolean;
  naturalWidth: number;
  loading: string;
  alt: string;
  marks: string[];
  listeners: Map<string, () => void>;
  getAttribute: (name: string) => string;
  matches: (selector: string) => boolean;
  closest: (selector: string) => unknown;
  addEventListener: (type: string, listener: () => void) => void;
  removeEventListener: (type: string) => void;
}

const fakeImage = (overrides: Partial<FakeImage> = {}): FakeImage => {
  const image: FakeImage = {
    src: "a.png",
    complete: true,
    naturalWidth: 100,
    loading: "auto",
    alt: "",
    marks: [],
    listeners: new Map(),
    getAttribute: (name) => (name === "alt" ? image.alt : image.src),
    matches: (selector) => image.marks.some((mark) => selector.includes(mark)),
    closest: () => null,
    addEventListener: (type, listener) => { image.listeners.set(type, listener); },
    removeEventListener: (type) => { image.listeners.delete(type); },
    ...overrides,
  };
  return image;
};

/** A document with the given images per page; images answer closest() for their page. */
const fakeDocument = (...pages: FakeImage[][]): ParentNode => {
  const elements = pages.map((images) => ({ querySelectorAll: () => images }));
  pages.forEach((images, index) => images.forEach((image) => {
    image.closest = (selector) => (selector.includes("portfolio-page")
      ? elements[index]
      : selector.includes("credential") && image.marks.includes("credential") ? {} : null);
  }));
  return { querySelectorAll: () => elements } as unknown as ParentNode;
};

describe("document images (ADR-048)", () => {
  it("names the page and the item of every broken image", () => {
    const root = fakeDocument(
      [fakeImage({ naturalWidth: 0, marks: ["data-portfolio-profile-photo"], alt: "Someone" })],
      [fakeImage(), fakeImage({ naturalWidth: 0, alt: "Bridge A" })],
      [fakeImage({ naturalWidth: 0, alt: "Certificate", marks: ["credential"] }), fakeImage({ naturalWidth: 0 })],
    );
    expect(documentImageMessages(scanDocumentImages(root).broken)).toEqual([
      "Page 1: profile photo failed to load.",
      "Page 2: image “Bridge A” failed to load.",
      "Page 3: evidence “Certificate” failed to load.",
      "Page 3: image failed to load.",
    ]);
  });

  it("ignores an image without a source (an intentional placeholder) and forces lazy images to load", () => {
    const lazy = fakeImage({ complete: false, loading: "lazy" });
    const state = scanDocumentImages(fakeDocument([fakeImage({ src: "", naturalWidth: 0 }), lazy]));
    expect(state.broken).toEqual([]);
    expect(state.pending).toHaveLength(1);
    expect(lazy.loading).toBe("eager");
  });

  it("waits for loading images and then reports the ones that failed", async () => {
    const slow = fakeImage({ complete: false, naturalWidth: 0, alt: "Slow" });
    let done = false;
    const waiting = waitForDocumentImages(fakeDocument([slow])).then((broken) => { done = true; return broken; });
    await Promise.resolve();
    expect(done).toBe(false);
    slow.complete = true;
    slow.listeners.get("error")?.();
    expect((await waiting).map((issue) => issue.item)).toEqual(["image “Slow”"]);
  });

  const publicNotice = async (language: string, image: FakeImage): Promise<string[]> => {
    const inserted: string[] = [];
    const root = fakeDocument([image]) as unknown as Record<string, unknown>;
    root.ownerDocument = { documentElement: { lang: language } };
    root.querySelector = () => null;
    root.insertAdjacentHTML = (_: string, html: string) => { inserted.push(html); };
    showDocumentImageNotice(root as unknown as HTMLElement);
    await new Promise((resolve) => setTimeout(resolve, 0));
    return inserted;
  };

  it("says nothing on a public page while images load or when they are fine", async () => {
    expect(await publicNotice("en", fakeImage({ complete: false }))).toEqual([]);
    expect(await publicNotice("en", fakeImage())).toEqual([]);
  });

  it.each([
    ["en", "Some images didn't load.", "Reload images"],
    ["vi", "Một số ảnh chưa tải được.", "Tải lại ảnh"],
  ])("tells a public visitor in %s that an image failed, without pages or PDF words", async (language, message, retry) => {
    const [html, ...more] = await publicNotice(language, fakeImage({ naturalWidth: 0, alt: "Bridge A" }));
    expect(more).toEqual([]);
    expect(html).toContain(`data-print-status-title>${message.replace("'", "&#39;")}</strong><p data-print-status-detail></p>`);
    expect(html).toContain(`data-print-retry>${retry}</button>`);
    expect(html).not.toMatch(/PDF|Page \d|Bridge A/);
  });

  it("offers Reload images only when asked, and hides it in CSS otherwise", () => {
    const base = { kind: "error" as const, title: "t", detail: "d" };
    expect(renderDocumentPrintStatus(base)).toMatch(/data-print-retry hidden>Reload images</);
    expect(renderDocumentPrintStatus({ ...base, retry: true })).toMatch(/data-print-retry>Reload images</);
    expect(printPreviewCss).toMatch(/\.document-print-status__retry\[hidden\] \{\s*display: none;/);
    expect(printPreviewCss).toMatch(/\.document-print-status__retry:focus-visible \{\s*outline: 3px solid/);
  });
});

import { describe, expect, it, vi } from "vitest";
import { blockPublicPdfShortcut, isPublicPdfAllowed } from "./publicPdfPolicy";

describe("public PDF permission", () => {
  it.each([
    [{}, false],
    [{ allowPdf: false }, false],
    [{ allowPdf: true }, true],
    [{ allowPdf: null }, false],
    [{ allowPdf: "true" }, false],
    [{ allowPdf: 1 }, false],
  ])("reads %j as %s", (content, expected) => {
    expect(isPublicPdfAllowed(content)).toBe(expected);
  });
});

describe("public print shortcut guard", () => {
  it.each([
    [{ key: "p", ctrlKey: true }, true],
    [{ key: "P", metaKey: true }, true],
    [{ key: "p" }, false],
    [{ key: "s", ctrlKey: true }, false],
    [{ key: "p", ctrlKey: true, shiftKey: true }, false],
    [{ key: "p", metaKey: true, altKey: true }, false],
  ])("handles %j (blocked: %s)", (keys, blocked) => {
    const preventDefault = vi.fn();
    blockPublicPdfShortcut({
      ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, ...keys, preventDefault,
    });
    expect(preventDefault).toHaveBeenCalledTimes(Number(blocked));
  });
});

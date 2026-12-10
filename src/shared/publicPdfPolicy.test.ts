import { describe, expect, it } from "vitest";
import { isPublicPdfAllowed } from "./publicPdfPolicy";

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

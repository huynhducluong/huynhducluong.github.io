import { describe, expect, it } from "vitest";
import { formatPhone, phoneHref } from "./format";

describe("formatPhone", () => {
  it("groups a plain ten-digit Vietnamese mobile number", () => {
    expect(formatPhone("0348299911")).toBe("0348 299 911");
  });

  it.each([
    "+84348299911",
    "0348 299 911",
    "1234567890",
    "034829991",
    "03482999111",
  ])("leaves other input unchanged: %s", (phone) => {
    expect(formatPhone(phone)).toBe(phone);
  });

  it("keeps telephone links free of spaces without changing other punctuation", () => {
    expect(phoneHref("0348 299 911")).toBe("0348299911");
    expect(phoneHref("+84 348 299 911")).toBe("+84348299911");
  });
});

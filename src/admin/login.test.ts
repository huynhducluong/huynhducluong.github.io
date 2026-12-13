import { describe, expect, it } from "vitest";
import { magicLinkErrorKind, normalizeAdminLoginEmail } from "./login";

describe("Admin login email", () => {
  it("trims and accepts a valid address", () => {
    expect(normalizeAdminLoginEmail("  admin@example.com  ")).toBe("admin@example.com");
  });

  it.each(["", "   ", "admin", "admin@", "@example.com", "admin @example.com"])(
    "rejects an empty or malformed address: %j",
    (value) => {
      expect(normalizeAdminLoginEmail(value)).toBeNull();
    },
  );
});

describe("Magic Link error privacy", () => {
  it("keeps rate limits and network failures actionable", () => {
    expect(magicLinkErrorKind({ status: 429, message: "rate limit" })).toBe("rate-limit");
    expect(magicLinkErrorKind({ status: 0, message: "Failed to fetch" })).toBe("network");
    expect(magicLinkErrorKind({ name: "AuthRetryableFetchError" })).toBe("network");
  });

  it.each([
    { status: 400, message: "Signups not allowed" },
    { status: 401, message: "User not found" },
    { status: 500, message: "Internal error" },
  ])("makes account and server errors neutral: $message", (error) => {
    expect(magicLinkErrorKind(error)).toBe("neutral");
  });
});

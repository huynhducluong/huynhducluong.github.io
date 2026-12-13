import { describe, expect, it } from "vitest";
import { normalizeAdminLoginEmail } from "./login";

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

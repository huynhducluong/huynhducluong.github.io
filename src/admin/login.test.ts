import { describe, expect, it } from "vitest";
import adminSource from "./main.ts?raw";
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

  it("associates Email with the password form for keyboard order and password managers", () => {
    const email = adminSource.match(/<input name="email"[^>]*>/)?.[0] ?? "";
    const password = adminSource.match(/<input name="password"[^>]*>/)?.[0] ?? "";
    expect(email).toContain('type="email"');
    expect(email).toContain('form="password-panel"');
    expect(email).toContain('autocomplete="username"');
    expect(email).toContain("required");
    expect(email).toContain("autofocus");
    expect(password).toContain('autocomplete="current-password"');
    expect(password).not.toContain("autofocus");
    expect(adminSource.indexOf(email)).toBeLessThan(adminSource.indexOf(password));
  });

  it("renders one blank, editable Email field", () => {
    const emailInputs = adminSource.match(/<input name="email"[^>]*>/g) ?? [];
    expect(emailInputs).toHaveLength(1);
    expect(emailInputs[0]).not.toContain("readonly");
    expect(emailInputs[0]).not.toMatch(/\svalue=/);
  });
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

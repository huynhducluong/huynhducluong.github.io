import { afterEach, describe, expect, it, vi } from "vitest";
import type { Profile } from "../types/career";
import type { WebsiteContent } from "../types/website";
import { siteHeader } from "./shell";

const profile: Profile = {
  name: { en: "HDL", vi: "HDL" },
  professionalTitle: { en: "BIM Engineer", vi: "Kỹ sư BIM" },
  email: "example@example.com",
  phone: "",
  location: { en: "", vi: "" },
  summary: { en: "", vi: "" },
  photoPath: "",
};

afterEach(() => vi.unstubAllGlobals());

describe("siteHeader", () => {
  it("keeps the public subpage navigation free of an Admin action", () => {
    vi.stubGlobal("window", { location: { href: "https://example.com/projects/", origin: "https://example.com" } });

    const html = siteHeader(profile, {} as WebsiteContent, "projects", "en");

    expect(html).not.toContain("page-nav__admin");
    expect(html).not.toContain("/admin/");
    expect(html).toContain('class="page-nav__language"');
  });
});

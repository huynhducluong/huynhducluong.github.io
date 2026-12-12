import { afterEach, describe, expect, it, vi } from "vitest";
import type { Profile } from "../types/career";
import type { WebsiteContent } from "../types/website";
import { siteBreadcrumb, siteHeader } from "./shell";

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

describe("siteBreadcrumb", () => {
  it("renders English list and detail paths with only the final item current", () => {
    vi.stubGlobal("window", { location: { href: "https://example.com/project/?id=test", origin: "https://example.com" } });

    const list = siteBreadcrumb("projects", "en");
    const detail = siteBreadcrumb("projects", "en", {
      en: "Long <Project> & Coordination",
      vi: "Dự án <dài> & phối hợp",
    });

    expect(list).toContain('aria-label="Breadcrumb"');
    expect(list).toContain('<span aria-current="page">Projects</span>');
    expect(detail).toContain('<a href="/projects/">Projects</a>');
    expect(detail).toContain('<span aria-current="page">Long &lt;Project&gt; &amp; Coordination</span>');
    expect(detail).not.toContain("&amp;amp;");
    expect(detail.match(/aria-current="page"/g)).toHaveLength(1);
  });

  it("keeps Vietnamese links and labels in Vietnamese", () => {
    vi.stubGlobal("window", { location: { href: "https://example.com/tool/?id=test&lang=vi", origin: "https://example.com" } });

    const html = siteBreadcrumb("tools", "vi", "Công cụ mẫu");

    expect(html).toContain('aria-label="Đường dẫn"');
    expect(html).toContain('href="/?lang=vi" aria-label="trang chủ"');
    expect(html).toContain('<a href="/tools/?lang=vi">Tự động hóa</a>');
    expect(html).toContain('<span aria-current="page">Công cụ mẫu</span>');
  });
});

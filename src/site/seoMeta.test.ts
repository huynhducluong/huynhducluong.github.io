import { describe, expect, it } from "vitest";
import seoSource from "./seoMeta.ts?raw";
import { renderPublicDocumentSeo, renderSeoMeta, seoDescription, SITE_ORIGIN } from "./seoMeta";

const model = { title: 'BIM & "Delivery" <Case>', description: "From models to drawings & delivery" };
const options = { path: "/project/sample/", baseUrl: "/", siteName: "Example & Co", type: "article" } as const;
const readJsonLd = (html: string) => JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1] ?? "");

describe("Website SEO metadata", () => {
  it.each(["cv", "portfolio"] as const)("renders metadata from the %s release without contact fields", (kind) => {
    const profile = {
      name: { en: "Example & Owner", vi: "Example & Owner" },
      professionalTitle: { en: "BIM <Coordinator>", vi: "Điều phối viên" },
      email: "person@example.test", phone: "0123456789", location: { en: "Example Street", vi: "Đường mẫu" },
    };
    const { head, title } = renderPublicDocumentSeo(profile, kind, "/");
    expect(title).toContain("Example & Owner");
    expect(head).toContain("Example &amp; Owner (BIM &lt;Coordinator&gt;).");
    expect(head).toContain(`rel="canonical" href="${SITE_ORIGIN}/${kind}/"`);
    expect(head).toContain(`property="og:image" content="${SITE_ORIGIN}/assets/profile/profile.jpg"`);
    expect(head).toContain('name="twitter:card" content="summary_large_image"');
    expect(head).not.toMatch(/person@example\.test|0123456789|Example Street|noindex/);
  });

  it.each(["cv", "portfolio"] as const)("uses the published profile summary safely for %s metadata", (kind) => {
    const profile = {
      name: { en: "Example Owner", vi: "" },
      professionalTitle: { en: "BIM Coordinator", vi: "" },
      email: "owner@example.test", phone: "0123456789", location: { en: "Sample City", vi: "" },
      summary: {
        en: "Email: hidden@example.test. Call +84 123 456 789. Find me at 12 Sample Street. Based in Sample City. Coordinates infrastructure delivery, BIM workflows and practical automation for large engineering projects.",
        vi: "",
      },
    };
    const { head } = renderPublicDocumentSeo(profile, kind, "/", profile);
    const description = head.match(/name="description" content="([^"]+)"/)?.[1] ?? "";
    expect(description.length).toBeGreaterThanOrEqual(100);
    expect(description.length).toBeLessThanOrEqual(160);
    expect(description).toContain("Coordinates infrastructure delivery");
    expect(head).toContain(`property="og:description" content="${description}"`);
    expect(head).not.toMatch(/@example\.test|123 456 789|Sample Street|Sample City/);
    const shorter = renderPublicDocumentSeo(profile, kind, "/", { ...profile, summary: { en: "Coordinates BIM.", vi: "" } });
    expect(shorter.head.match(/name="description" content="([^"]+)"/)?.[1].length).toBeGreaterThanOrEqual(100);
    const withoutSummary = renderPublicDocumentSeo(profile, kind, "/", { ...profile, summary: { en: "", vi: "" } });
    expect(withoutSummary).toEqual(renderPublicDocumentSeo(profile, kind, "/"));
  });

  it("shortens at word boundaries, accounts for the ellipsis, and never cuts a grapheme", () => {
    const words = "BIM ".repeat(39).trimEnd();
    expect(seoDescription(`${words} delivery`)).toBe(`${words}…`);
    expect(seoDescription("a".repeat(160))).toHaveLength(160);
    expect(seoDescription("  BIM\n  design  ")).toBe("BIM design");
    expect(seoDescription("x".repeat(158) + "😀xxx")).toBe("x".repeat(158) + "…");
    expect(seoDescription("c".repeat(158) + "e\u0301more")).toBe("c".repeat(158) + "…");
    expect(seoDescription(`${words}… next`)).toBe(`${words}…`);
  });

  it.each([".", "!", "?"])("keeps terminal punctuation %s without adding an ellipsis", (punctuation) => {
    const sentence = `BIM ${"coordination ".repeat(11)}complete${punctuation}`;
    expect(seoDescription(`${sentence} Learn how the team delivered the project.`)).toBe(sentence);
  });

  it("uses the same absolute canonical and Open Graph URL and escapes text once", () => {
    expect(SITE_ORIGIN).toBe("https://huynhducluong.github.io");
    const html = renderSeoMeta(model, { ...options, imagePath: "/assets/media/a file.jpg" });
    expect(html).toContain(`<link rel="canonical" href="${SITE_ORIGIN}/project/sample/">`);
    expect(html).toContain(`<meta property="og:url" content="${SITE_ORIGIN}/project/sample/">`);
    expect(html).toContain('<meta property="og:type" content="article">');
    expect(html).toContain('<meta property="og:title" content="BIM &amp; &quot;Delivery&quot; &lt;Case&gt;">');
    expect(html).toContain('<meta property="og:site_name" content="Example &amp; Co">');
    expect(html).toContain('<meta name="description" content="From models to drawings &amp; delivery">');
    expect(html).toContain(`<meta name="twitter:image" content="${SITE_ORIGIN}/assets/media/a%20file.jpg">`);
    expect(html).not.toContain("&amp;amp;");
  });

  it("uses the local profile image on a page without public snapshot media", () => {
    const html = renderSeoMeta(model, {
      ...options, path: "/", type: "website", imagePath: "https://external.example/cover.jpg",
    });
    expect(html).toContain(`<meta property="og:image" content="${SITE_ORIGIN}/assets/profile/profile.jpg">`);
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image">');
    expect(html).toContain('<meta property="og:locale" content="en_US">');
    expect(html).not.toContain("application/ld+json");
  });

  it("renders one valid JSON-LD Person block and prevents an embedded closing tag", () => {
    const person = { name: "Example </script> & Co", jobTitle: "Coordinator" };
    const html = renderSeoMeta(model, { ...options, path: "/", type: "website", structuredData: { person } });
    expect(html.match(/<\/script>/g)).toHaveLength(1);
    expect(readJsonLd(html)).toEqual({ "@context": "https://schema.org", "@type": "Person", ...person, url: `${SITE_ORIGIN}/` });
  });

  it("renders detail breadcrumb JSON-LD with absolute links in order and needs no DOM", () => {
    const breadcrumbs = [
      { name: "Home", path: "/" },
      { name: "Projects", path: "/projects/" },
      { name: "Example & Co", path: options.path },
    ];
    const schema = readJsonLd(renderSeoMeta(model, { ...options, structuredData: { breadcrumbs } }));
    expect(schema["@type"]).toBe("BreadcrumbList");
    expect(schema.itemListElement).toEqual(breadcrumbs.map(({ name, path }, index) => ({
      "@type": "ListItem", position: index + 1, name, item: `${SITE_ORIGIN}${path}`,
    })));
    expect(seoSource).toContain("export const renderSeoMeta");
    expect(seoSource).not.toMatch(/(?<!\.)\b(?:window|document|location)\s*\.\s*[a-zA-Z_$]/);
  });
});

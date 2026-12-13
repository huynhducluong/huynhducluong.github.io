import { describe, expect, it, vi } from "vitest";
import homeCss from "../styles/home.css?raw";
import shellCss from "../styles/site-shell.css?raw";
import tokensCss from "../styles/tokens.css?raw";
import { websiteContentSeed } from "../data/websiteSeed";
import type { Profile } from "../types/career";
import { heroStack, renderHero, type HeroInput } from "./homeHero";
import { watchHeaderScroll } from "./stickyHeader";

const profile: Profile = {
  name: { en: "Tom & <Jerry>", vi: "Tôm & <Jerry>" },
  professionalTitle: { en: "BIM Engineer", vi: "Kỹ sư BIM" },
  email: "a@b.c",
  phone: "1",
  location: { en: "Ho Chi Minh City", vi: "TP. Hồ Chí Minh" },
  summary: { en: "", vi: "" },
  photoPath: "assets/me.jpg",
};

const input = (overrides: Partial<HeroInput> = {}): HeroInput => ({
  language: "en",
  profile,
  eyebrow: "BIM",
  tagline: websiteContentSeed.heroTagline,
  overviewLabel: "Overview",
  stack: ["Revit", "Dynamo"],
  actions: { projects: "#projects", cv: "/cv/", portfolio: "/portfolio/", contact: "mailto:a@b.c" },
  actionLabels: { projects: "View projects", cv: "View CV", portfolio: "Portfolio PDF", contact: "Contact me" },
  ...overrides,
});

describe("heroStack", () => {
  it("takes three project technologies and one tool technology from shortened real data", () => {
    const stack = heroStack(
      [
        ["Revit", "Civil 3D", "Navisworks"],
        ["Revit", "Civil 3D"],
        ["Revit", "Navisworks"],
      ],
      [
        ["C#", "WPF"],
        ["C#", "WPF"],
        ["C#"],
      ],
    );
    expect(stack).toEqual(["Revit", "Civil 3D", "Navisworks", "C#"]);
  });

  it("keeps first-seen order when counts are tied", () => {
    expect(heroStack([["Navisworks", "Revit", "Civil 3D"]], [["Python", "C#"]])).toEqual([
      "Navisworks",
      "Revit",
      "Civil 3D",
      "Python",
    ]);
  });

  it("uses the next ranked tool when the top tool duplicates a selected project", () => {
    expect(heroStack(
      [["Revit", "Civil 3D", "Navisworks"]],
      [["revit", "C#"], ["REVIT", "C#"], ["WPF"]],
    )).toEqual(["Revit", "Civil 3D", "Navisworks", "C#"]);
  });

  it("uses every available project technology when there are fewer than three", () => {
    expect(heroStack([["Revit", "Civil 3D"]], [["C#", "WPF"], ["C#"]])).toEqual([
      "Revit",
      "Civil 3D",
      "C#",
    ]);
  });

  it("fills the fourth label from projects when there is no tool technology", () => {
    expect(heroStack([["Revit", "Civil 3D", "Navisworks", "Dynamo"]], [])).toEqual([
      "Revit",
      "Civil 3D",
      "Navisworks",
      "Dynamo",
    ]);
  });

  it("uses one tool technology when there are no project technologies", () => {
    expect(heroStack([], [["C#", "WPF"], ["C#"]])).toEqual(["C#"]);
  });

  it("merges labels case-insensitively and keeps the first spelling", () => {
    expect(heroStack(
      [["Revit", "Dynamo"], ["revit", "Navisworks"], ["REVIT"]],
      [["C#", "c#"], ["WPF"]],
    )).toEqual(["Revit", "Dynamo", "Navisworks", "C#"]);
  });

  it("omits empty and whitespace-only labels", () => {
    expect(heroStack([["", "  ", "Revit"]], [[" ", "C#"]])).toEqual(["Revit", "C#"]);
  });
});

describe("renderHero", () => {
  it("renders the profile photo as an eager, sized, named image", () => {
    const html = renderHero(input());
    expect(html).toContain('fetchpriority="high"');
    expect(html).toContain('width="640" height="440"');
    expect(html).toContain("assets/me.jpg");
    expect(html).not.toContain('loading="lazy"');
    expect(html).not.toContain("hero__photo--empty");
  });

  it("falls back to a decorative HDL tile without a photo", () => {
    const html = renderHero(input({ profile: { ...profile, photoPath: "" } }));
    expect(html).toContain('class="hero__photo hero__photo--empty" aria-hidden="true">HDL');
    expect(html).not.toContain("<img");
  });

  it("escapes the name exactly once", () => {
    const html = renderHero(input());
    expect(html).toContain("Tom &amp; &lt;Jerry&gt;");
    expect(html).not.toContain("&amp;amp;");
    expect(html).not.toContain("<Jerry>");
  });

  it("uses English and Vietnamese labels and tagline", () => {
    const en = renderHero(input());
    expect(en).toContain("<dt>Based in</dt>");
    expect(en).toContain("<dt>Stack</dt>");
    expect(en).toContain("starting from the drawing.");
    const vi = renderHero(input({ language: "vi" }));
    expect(vi).toContain("<dt>Địa điểm</dt>");
    expect(vi).toContain("ngay từ bản vẽ.");
    expect(vi).not.toContain("<dt>Stack</dt>");
  });

  it("renders the edited tagline as escaped text exactly once", () => {
    const html = renderHero(input({ language: "vi", tagline: { en: "Updated", vi: "Mẫu <BIM> & hạ tầng" } }));
    expect(html).toContain('<p class="hero__tagline">Mẫu &lt;BIM&gt; &amp; hạ tầng</p>');
    expect(html).not.toContain("&amp;lt;BIM");
  });

  it("uses English when the Vietnamese tagline is blank", () => {
    const html = renderHero(input({ language: "vi", tagline: { en: "Example tagline", vi: "  " } }));
    expect(html).toContain('<p class="hero__tagline">Example tagline</p>');
  });

  it.each(["en", "vi"] as const)("omits the tagline when both languages are blank (%s)", (language) => {
    expect(renderHero(input({ language, tagline: { en: "", vi: "" } }))).not.toContain('class="hero__tagline"');
  });

  it("joins the stack with a middle dot and keeps the SHEET cell", () => {
    const html = renderHero(input());
    expect(html).toContain("Revit · Dynamo");
    expect(html).toContain("01 / 01");
  });

  it("labels the drawing cell SHEET in both languages (ADR-040)", () => {
    for (const language of ["en", "vi"] as const) {
      const html = renderHero(input({ language }));
      expect(html).toContain("<dt>Sheet</dt><dd>01 / 01</dd>");
    }
    expect(renderHero(input({ language: "vi" }))).not.toContain("Bản vẽ</dt>");
  });
});

describe("watchHeaderScroll (ADR-042)", () => {
  it("marks the header only while the page is scrolled, with a passive listener", () => {
    const classes = new Set<string>();
    const header = { classList: { toggle: (name: string, on: boolean) => (on ? classes.add(name) : classes.delete(name)) } };
    const root = { querySelector: (selector: string) => (selector === ".site-header" ? header : null) } as unknown as ParentNode;
    let listener = (): void => {};
    let options: unknown;
    const view = {
      history: { state: null, replaceState: vi.fn() },
      scrollX: 0,
      scrollY: 0,
      scrollTo: vi.fn(),
      addEventListener: (_: string, fn: () => void, value: unknown) => { listener = fn; options = value; },
    };
    const sync = watchHeaderScroll(root, view as unknown as Window);
    expect(options).toEqual({ passive: true });
    expect(classes.has("is-scrolled")).toBe(false);
    view.scrollY = 8;
    listener();
    expect(classes.has("is-scrolled")).toBe(false);
    view.scrollY = 9;
    listener();
    expect(classes.has("is-scrolled")).toBe(true);
    // A re-render (language switch) re-applies the state without a new scroll event.
    classes.clear();
    sync();
    expect(classes.has("is-scrolled")).toBe(true);
    view.scrollY = 0;
    listener();
    expect(classes.has("is-scrolled")).toBe(false);
  });
});

describe("home Blueprint CSS contract", () => {
  it("shows the SHEET cell at every size and sizes the two-column photo for it (ADR-044)", () => {
    expect(homeCss).toMatch(/\.hero__cell--sheet \{\s*grid-column: 1 \/ -1;/);
    expect(homeCss).not.toMatch(/\.hero__cell--sheet[^{]*\{[^}]*display: none/);
    expect(homeCss).not.toContain("min-height: 821px");
    const twoColumns = homeCss.slice(homeCss.indexOf("@media (min-width: 651px)"), homeCss.indexOf("@media (min-width: 901px)"));
    expect(twoColumns).toMatch(/\.hero__layout \{[^}]*--hero-titleblock: 14rem;[^}]*--hero-photo-size: max\(15rem, calc\([^;]*var\(--hero-titleblock\)\)\);/);
  });

  it("stacks the title block in a narrow drawing frame so words never break midway (W-44)", () => {
    expect(homeCss).toMatch(/\.hero__sheet \{\s*container-type: inline-size;/);
    const narrow = homeCss.slice(homeCss.indexOf("@container (max-width: 14.5rem)"), homeCss.indexOf(".expertise-grid {"));
    expect(narrow).toMatch(/^@container \(max-width: 14\.5rem\) \{\s*\.hero__titleblock \{\s*grid-template-columns: minmax\(0, 1fr\);/);
    expect(narrow).toMatch(/\.hero__cell \{\s*border-right: 0;/);
    expect(narrow).not.toContain("border-bottom");
    expect(narrow).not.toContain("!important");
  });

  it("never squeezes the hero on a very low screen: 15rem photo floor and no max-height (W-43)", () => {
    const twoColumns = homeCss.slice(homeCss.indexOf("@media (min-width: 651px)"), homeCss.indexOf("@media (min-width: 901px)"));
    expect(twoColumns).toMatch(/\.hero \{[^}]*min-height: min\(calc\(100svh [^;]*, 44rem\);/);
    expect(twoColumns).toMatch(/--hero-photo-size: max\(15rem,/);
    expect(twoColumns).not.toContain("max-height:");
    expect(twoColumns).not.toContain("!important");
  });

  const base = homeCss.slice(0, homeCss.indexOf("@media (max-width: 900px)"));
  const tablet = homeCss.slice(homeCss.indexOf("@media (max-width: 900px)"), homeCss.indexOf("@media (min-width: 651px)"));
  const twoColumnRules = homeCss.slice(homeCss.indexOf("@media (min-width: 651px)"), homeCss.indexOf("@media (min-width: 901px)"));

  it("keeps the header on top at every width, clear until scrolled, then frosted (ADR-042, ADR-050)", () => {
    expect(shellCss).toMatch(/\.site-header \{[^}]*position: sticky;[^}]*top: 0;[^}]*transition-property: none;/);
    expect(shellCss).not.toMatch(/\.site-header \{[^}]*(background(-color)?:|box-shadow: \d)/);
    expect(shellCss).toMatch(/\.site-header\.is-scrolled \{[^}]*background-color: color-mix\(in srgb, var\(--color-surface\) 88%, transparent\);[^}]*box-shadow: [^;]*var\(--color-dark\)[^}]*-webkit-backdrop-filter: blur\(10px\);\s*backdrop-filter: blur\(10px\);/);
    expect(shellCss).toMatch(/@supports not \(\(backdrop-filter: blur\(1px\)\) or \(-webkit-backdrop-filter: blur\(1px\)\)\) \{\s*\.site-header\.is-scrolled \{[^}]*var\(--color-surface\) 96%/);
    expect(shellCss).toMatch(/@media \(prefers-reduced-motion: no-preference\) \{\s*\.site-header \{\s*transition: background-color var\(--transition-fast\), box-shadow var\(--transition-fast\);/);
  });

  it("clears anchors and keyboard focus below the header, without a rule under the menu (ADR-040)", () => {
    expect(base).toMatch(/\.home-page \.section \{\s*scroll-margin-top: var\(--home-header-h\)/);
    expect(base).toMatch(/\.home-page main a,\s*\.home-page main button,\s*\.home-page \.site-footer a \{\s*scroll-margin-top: var\(--home-header-h\)/);
    const menu = shellCss.slice(shellCss.indexOf(".site-nav__links {"), shellCss.indexOf(".site-footer {"));
    expect(menu).not.toContain("border-bottom");
  });

  it("puts the four hero buttons in a 2 x 2 grid up to 900 px (ADR-050)", () => {
    expect(tablet).toMatch(/\.hero__actions \{\s*display: grid;\s*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/);
    expect(tablet).toMatch(/\.hero__actions \.button \{[^}]*min-height: 44px;/);
    // Twice: this block, and the same pairs above 900 px when one row does not fit (Sổ #62).
    expect(homeCss.match(/\.hero__actions \{\s*display: grid;/g)).toHaveLength(2);
    expect(tablet).not.toContain("!important");
  });

  it("widens the two-column frame and turns the photo landscape only when height is short (ADR-050)", () => {
    expect(twoColumnRules).toMatch(/--hero-frame-min: min\(22\.5rem, 48vw\);\s*grid-template-columns: minmax\(0, 1\.3fr\) minmax\(var\(--hero-frame-min\), 0\.7fr\);/);
    expect(twoColumnRules).toMatch(/\.hero__sheet \{\s*width: min\(100%, max\(22\.5rem, calc\(var\(--hero-photo-size\) \* 1\.25\)\)\);/);
    expect(twoColumnRules).toMatch(/\.hero__viewport \{\s*height: clamp\(80cqw, var\(--hero-photo-size\), 100cqw\);\s*aspect-ratio: auto;/);
    expect(twoColumnRules).toMatch(/\.hero__photo \{\s*object-position: center top;/);
    expect(twoColumnRules).toMatch(/@media \(max-width: 900px\) \{\s*\.hero__viewport \{\s*height: 80cqw;/);
    // One column keeps the square photo.
    expect(base).toMatch(/\.hero__viewport \{[^}]*aspect-ratio: 1;/);
  });

  it("lays the menu out as one flat row up to 900 px, then back to the desktop row (ADR-039)", () => {
    const base = shellCss.slice(shellCss.indexOf(".site-nav__links {"), shellCss.indexOf(".site-footer {"));
    expect(base).toMatch(/\.site-nav__links \{[^}]*flex-wrap: nowrap;[^}]*justify-content: space-between/);
    expect(base).toMatch(/\.site-nav__links a \{[^}]*min-height: 44px;[^}]*font-size: clamp\(var\(--font-size-xs\), 3\.6vw, var\(--font-size-sm\)\)/);
    expect(base).not.toMatch(/\.site-nav__links a \{[^}]*border:/);
    expect(base).not.toContain("grid-template-columns");
    expect(homeCss).not.toMatch(/margin: 0 -1px -1px 0/);
    // From 901 px: left-aligned row, no rule under it, the original padding and size.
    const desktop = shellCss.slice(shellCss.indexOf("@media (min-width: 901px)"), shellCss.indexOf("@media (max-width: 650px)"));
    expect(desktop).toMatch(/\.site-nav__links \{[^}]*justify-content: flex-start/);
    expect(desktop).toMatch(/\.site-nav__links a \{[^}]*padding-inline: var\(--space-3\);[^}]*font-size: var\(--font-size-sm\)/);
    expect(base + desktop).not.toContain("!important");
  });

  it("declares the new tokens", () => {
    expect(tokensCss).toContain("--font-mono:");
    expect(tokensCss).toContain("--grid-size: 4rem");
    expect(tokensCss).toContain("--grid-alpha: 14%");
    expect(tokensCss).toContain("--space-24:");
  });

  it("draws one continuous grid on the page body and keeps sections transparent", () => {
    expect(homeCss).toMatch(/\.home-page \{[^}]*background-size: var\(--grid-size\) var\(--grid-size\)/);
    expect(homeCss).toContain("var(--grid-alpha)");
    expect(homeCss).toMatch(/\.home-page \.section--muted \{\s*background: color-mix\(in srgb, var\(--color-primary\) 5%, transparent\)/);
    expect(homeCss).not.toMatch(/\.home-page \.section \{[^}]*background/);
  });

  it("gives phone targets a 44px minimum and avoids !important", () => {
    expect(shellCss).toMatch(/\.site-nav__links a \{[^}]*min-height: 44px/);
    expect(homeCss).toMatch(/\.section-more \{[^}]*min-height: 44px/);
    expect(shellCss).toMatch(/\.site-footer a \{[^}]*min-height: 44px/);
    expect(homeCss).not.toContain("!important");
  });
});

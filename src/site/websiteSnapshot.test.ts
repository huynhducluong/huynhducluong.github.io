import { afterEach, describe, expect, it, vi } from "vitest";
import mainSource from "../main.ts?raw";
import projectSource from "../pages/project.ts?raw";
import projectsSource from "../pages/projects.ts?raw";
import toolSource from "../pages/tool.ts?raw";
import toolsSource from "../pages/tools.ts?raw";
import type { WebsiteRuntimeData } from "../types/website";
import { websiteSnapshot } from "./websiteSnapshot";

describe("Website snapshot refresh", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("keeps the current scroll position while redrawing live content", () => {
    const scrollTo = vi.fn();
    vi.stubGlobal("window", { scrollX: 24, scrollY: 480, scrollTo });
    const render = vi.fn();
    const data = { content: { version: "live" } } as WebsiteRuntimeData;
    websiteSnapshot(render).onRefresh(data);
    expect(render).toHaveBeenCalledWith(data);
    expect(scrollTo).toHaveBeenCalledWith(24, 480);
  });

  it("is enabled only outside Admin preview on every Website entry", () => {
    for (const source of [mainSource, projectsSource, projectSource, toolsSource, toolSource]) {
      expect(source).toContain("websiteSnapshot(");
      expect(source).toContain("snapshot: adminPreview ? undefined");
    }
  });

  it("preserves the active Homepage project filter when it still exists", () => {
    expect(mainSource).toContain('getAttribute("aria-pressed") === "true"');
    expect(mainSource).toContain("chip.dataset.filter === selectedFilter");
    expect(mainSource).toContain("?.click()");
  });
});

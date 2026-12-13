import { describe, expect, it } from "vitest";
import adminSource from "../admin/main.ts?raw";
import coverLetterSource from "../cover-letter/main.ts?raw";
import cvSource from "../cv/dynamicMain.ts?raw";
import mainSource from "../main.ts?raw";
import portfolioSource from "../portfolio/main.ts?raw";
import projectSource from "../pages/project.ts?raw";
import projectsSource from "../pages/projects.ts?raw";
import toolSource from "../pages/tool.ts?raw";
import toolsSource from "../pages/tools.ts?raw";
import websiteSnapshotSource from "../site/websiteSnapshot.ts?raw";
import snapshotSource from "./snapshot.ts?raw";

describe("public snapshot privacy boundary", () => {
  it("enables Website snapshots only outside authorized Admin preview", () => {
    for (const source of [mainSource, projectsSource, projectSource, toolsSource, toolSource]) {
      expect(source).toContain("snapshot: adminPreview ? undefined");
      expect(source).toContain("websiteSnapshot(");
    }
    expect(websiteSnapshotSource).toContain('kind: "website"');
  });

  it("enables document fallback only outside Admin preview and after print mode returns", () => {
    expect(cvSource).toContain('fallbackSnapshot: adminPreview ? undefined : { kind: "cv"');
    expect(portfolioSource).toContain('fallbackSnapshot: adminPreview ? undefined : { kind: "portfolio"');
    for (const source of [cvSource, portfolioSource]) {
      expect(source.indexOf("if (printMode)")).toBeLessThan(source.indexOf("fallbackSnapshot:"));
    }
  });

  it("never offers snapshots to Admin or Cover Letter", () => {
    for (const source of [adminSource, coverLetterSource]) {
      expect(source).not.toContain("loadSnapshot");
      expect(source).not.toContain("fallbackSnapshot");
      expect(source).not.toContain("websiteSnapshot");
    }
    expect(snapshotSource).toContain('type SnapshotKind = "website" | "cv" | "portfolio"');
    expect(snapshotSource).not.toContain('"cover-letter"');
  });
});

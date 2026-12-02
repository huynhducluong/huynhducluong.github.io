import { describe, expect, it } from "vitest";
import { cvRuntimeSeed } from "../data/cvSeed";
import { portfolioContentSeed, portfolioProjectSeed, portfolioToolSeed } from "../data/portfolioSeed";
import { renderDynamicCv } from "../cv/renderDynamicCv";
import { renderPortfolio } from "../portfolio/renderPortfolioV2";
import type { PortfolioRuntimeData } from "../types/portfolio";
import { projectYears } from "./projectYears";

describe("projectYears (ADR-060)", () => {
  it("prints one year when a project starts and ends in the same year", () => {
    expect(projectYears({ startDate: "2025-03", endDate: "2025-11" }, "Present")).toBe("2025");
    expect(projectYears({ startDate: "2025-03-14", endDate: "2025-03-20" }, "Present")).toBe("2025");
  });

  it("prints a range when the years differ", () => {
    expect(projectYears({ startDate: "2022-01", endDate: "2025-06" }, "Present")).toBe("2022 – 2025");
  });

  it("prints Present (or the language's word) while the project runs", () => {
    expect(projectYears({ startDate: "2026-02", endDate: null }, "Present")).toBe("2026 – Present");
    expect(projectYears({ startDate: "2026-02", endDate: null }, "Hiện tại")).toBe("2026 – Hiện tại");
    expect(projectYears({ startDate: "2024-05", endDate: "2025-01", isCurrent: true }, "Present")).toBe("2024 – Present");
  });

  it("falls back to the start year when the end date is missing", () => {
    expect(projectYears({ startDate: "2023-04" }, "Present")).toBe("2023");
    expect(projectYears({ startDate: "2023-04", endDate: "" }, "Present")).toBe("2023");
  });

  it("uses the typed Year only for a project without dates", () => {
    expect(projectYears({ year: 2021 }, "Present")).toBe("2021");
    expect(projectYears({ year: 2021, startDate: "2025-01", endDate: "2025-09" }, "Present")).toBe("2025");
    expect(projectYears({ endDate: "2020-12" }, "Present")).toBe("2020");
  });

  it("prints nothing when there is nothing to say", () => {
    expect(projectYears({}, "Present")).toBe("");
    expect(projectYears({ startDate: "", endDate: undefined, year: null }, "Present")).toBe("");
    expect(projectYears({ startDate: "soon" }, "Present")).toBe("");
  });
});

describe("years in the documents (ADR-060)", () => {
  it("puts the years in front of the place for every compact project in the CV", () => {
    const data = structuredClone(cvRuntimeSeed);
    data.compactProjects = [
      { ...data.compactProjects[0], year: undefined, startDate: "2022-01", endDate: "2025-02", location: { en: "Ca Mau", vi: "Cà Mau" } },
      { ...data.compactProjects[0], year: undefined, startDate: "2026-01", endDate: null, location: { en: "Ha Noi", vi: "Hà Nội" } },
      { ...data.compactProjects[0], year: 2019, startDate: undefined, endDate: undefined, location: { en: "Hue", vi: "Huế" } },
      { ...data.compactProjects[0], year: undefined, startDate: "2024-03", endDate: "2024-08", location: { en: "Viet Nam", vi: "Việt Nam" } },
    ];
    const en = renderDynamicCv(data, false, "en");
    expect(en).toContain("<small>2022 – 2025 · Ca Mau</small>");
    expect(en).toContain("<small>2026 – Present · Ha Noi</small>");
    expect(en).toContain("<small>2019 · Hue</small>");
    expect(en).toContain("<small>2024</small>");
    expect(renderDynamicCv(data, false, "vi")).toContain("<small>2026 – Hiện tại · Hà Nội</small>");
  });

  it("prints the same text as the Portfolio's Year fact", () => {
    const project = { ...structuredClone(portfolioProjectSeed[0]), includeInPortfolio: true, keyFacts: [], startDate: "2022-01", endDate: null, isCurrent: true, year: undefined };
    const data: PortfolioRuntimeData = {
      content: structuredClone(portfolioContentSeed),
      projects: [project],
      tools: structuredClone(portfolioToolSeed.slice(0, 1)),
      credentials: [],
    };
    data.content.layouts.projectDefault = "project.technical";
    expect(renderPortfolio(data, "en")).toContain("<strong>2022 – Present</strong><span>Year</span>");
    expect(renderPortfolio(data, "vi")).toContain("<strong>2022 – Hiện tại</strong><span>Năm</span>");
  });
});

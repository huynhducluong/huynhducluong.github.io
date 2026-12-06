import { afterEach, describe, expect, it, vi } from "vitest";
import cvMain from "../cv/dynamicMain.ts?raw";
import portfolioMain from "../portfolio/main.ts?raw";
import coverLetterMain from "../cover-letter/main.ts?raw";
import renderCv from "../cv/renderDynamicCv.ts?raw";
import { cvRuntimeSeed } from "../data/cvSeed";
import { renderDynamicCv } from "../cv/renderDynamicCv";
import cvPrintCss from "../styles/cv-print.css?raw";
import { bindPrintFileName, documentFileName } from "./documentFileName";

const title = { en: "BIM Coordinator - Infrastructure", vi: "Điều phối viên BIM - Hạ tầng" };

describe("document file name (ADR-060, W-81)", () => {
  it("names the CV after the person, the English title and the document", () => {
    expect(documentFileName({ en: "HUYNH DUC LUONG", vi: "HUỲNH ĐỨC LƯƠNG" }, title, "cv", "en")).toBe("Huynh-Duc-Luong-BIM-Coordinator-Infrastructure-CV");
  });

  it("marks the Vietnamese copy and names the Portfolio", () => {
    expect(documentFileName("Huỳnh Đức Lương", title, "cv", "vi")).toBe("Huynh-Duc-Luong-BIM-Coordinator-Infrastructure-CV-VI");
    expect(documentFileName("Huỳnh Đức Lương", title, "portfolio", "en")).toBe("Huynh-Duc-Luong-BIM-Coordinator-Infrastructure-Portfolio");
    expect(documentFileName("Huỳnh Đức Lương", title, "portfolio", "vi")).toBe("Huynh-Duc-Luong-BIM-Coordinator-Infrastructure-Portfolio-VI");
  });

  it("keeps acronyms, drops accents and punctuation, and copes with no title", () => {
    expect(documentFileName("Nguyễn Văn A", { en: "Sr. BIM / VDC Lead (Roads)", vi: "" }, "cv", "en")).toBe("Nguyen-Van-A-Sr-BIM-VDC-Lead-Roads-CV");
    expect(documentFileName("Nguyễn Văn A", undefined, "cv", "en")).toBe("Nguyen-Van-A-CV");
  });

  it("names the Cover Letter after the sender and company, with a capped company segment", () => {
    const fileName = (company?: string): string => documentFileName("Jane Doe", title, "cover-letter", "en", company);
    expect(fileName("Ví Dụ & Partners Co., Ltd.")).toBe("Jane-Doe-Cover-Letter-Vi-Du-Partners-Co-Ltd");
    expect(fileName()).toBe("Jane-Doe-Cover-Letter");
    expect(fileName("---")).toBe("Jane-Doe-Cover-Letter");
    expect(fileName(`${"A".repeat(39)} Example Company`)).toBe(`Jane-Doe-Cover-Letter-${"A".repeat(39)}`);
    expect(fileName("A".repeat(41))).toBe(`Jane-Doe-Cover-Letter-${"A".repeat(40)}`);
  });
});

describe("the tab keeps its title once printing is over", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is the file name only while the print dialog is open", () => {
    const listeners = new Map<string, () => void>();
    const page = { title: "HUYNH DUC LUONG | English CV" };
    vi.stubGlobal("window", { addEventListener: (type: string, listener: () => void) => listeners.set(type, listener) });
    vi.stubGlobal("document", page);
    bindPrintFileName(() => "Huynh-Duc-Luong-CV");
    listeners.get("beforeprint")?.();
    expect(page.title).toBe("Huynh-Duc-Luong-CV");
    listeners.get("beforeprint")?.();
    listeners.get("afterprint")?.();
    expect(page.title).toBe("HUYNH DUC LUONG | English CV");
  });

  it("is bound on the CV, Portfolio and Cover Letter pages", () => {
    expect(cvMain).toContain("bindPrintFileName(");
    expect(cvMain).toContain('documentFileName(data.content.profile.name, data.content.profile.professionalTitle, "cv", language)');
    expect(portfolioMain).toContain("bindPrintFileName(");
    expect(portfolioMain).toContain('"portfolio", language)');
    expect(coverLetterMain).toContain('bindPrintFileName(() => documentFileName(sender.name, undefined, "cover-letter", "en", record.companyName))');
  });
});

describe("no placeholder text in the CV's PDF (ADR-060)", () => {
  it("keeps the initials in their own element and hides them when printing", () => {
    expect(renderCv).toContain('<span class="cv-photo__initials">HDL</span>');
    expect(renderDynamicCv(structuredClone(cvRuntimeSeed), false, "en")).toContain('aria-hidden="true"><span class="cv-photo__initials">HDL</span></div>');
    expect(cvPrintCss).toMatch(/@media print \{[\s\S]*\.cv-photo__initials \{\s*display: none;/);
  });
});

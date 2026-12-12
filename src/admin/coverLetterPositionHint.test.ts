import { describe, expect, it } from "vitest";
import workspaceSource from "./coverLetterWorkspace.ts?raw";
import { renderCoverLetterInput } from "./coverLetterWorkspace";

describe("Cover Letter Position title hint", () => {
  it("renders the fixed hint under the required Position title input", () => {
    const hint = "Used for the PDF file name. Not printed.";
    const html = renderCoverLetterInput("Position title", "positionTitle", "text", true, hint);

    expect(html).toContain('<input name="positionTitle" type="text" value="" required>');
    expect(html).toContain(`<small class="admin-field-hint">${hint}</small>`);
  });

  it("escapes an optional hint exactly once and omits it from other inputs", () => {
    const html = renderCoverLetterInput("Position title", "positionTitle", "text", true, 'For <PDF> & "print"');

    expect(html).toContain("For &lt;PDF&gt; &amp; &quot;print&quot;");
    expect(html).not.toContain("&amp;lt;");
    expect(renderCoverLetterInput("Company name", "companyName", "text", true)).not.toContain("admin-field-hint");
  });

  it("passes a hint only at the Position title call site", () => {
    expect(workspaceSource.match(/Used for the PDF file name\. Not printed\./g)).toHaveLength(1);
    expect(workspaceSource).toContain('input("Position title", "positionTitle", "text", true, "Used for the PDF file name. Not printed.")');
  });
});

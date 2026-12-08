import { describe, expect, it } from "vitest";
import cvCss from "../styles/cv-screen.css?raw";

describe("CV tool cards (GD3-52)", () => {
  it("stretches cards in each grid row and pins technologies to the card bottom", () => {
    expect(cvCss).toMatch(/\.cv-selected-tools \{[^}]*align-items: stretch;/);
    expect(cvCss).toMatch(/\.cv-tool \{[^}]*display: flex;[^}]*flex-direction: column;/);
    expect(cvCss).toMatch(/\.cv-page \.cv-tool__technologies \{[^}]*margin-top: auto !important;[^}]*padding-top: 2mm;/);
  });
});

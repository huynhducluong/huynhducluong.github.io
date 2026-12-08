import { describe, expect, it } from "vitest";
import { parseCredentialDescription } from "./credentialDescription";

describe("Portfolio credential descriptions (ADR-065)", () => {
  it("removes the repeated English degree title and separates the generated facts", () => {
    const title = "Engineer Degree in Transportation Engineering";
    expect(parseCredentialDescription(`${title.toLowerCase()}! Degree classification: Excellent. Mode of study: Full-time. Year of graduation: 2021.`, title)).toEqual({
      facts: [
        { label: "Degree classification", value: "Excellent" },
        { label: "Mode of study", value: "Full-time" },
        { label: "Year of graduation", value: "2021" },
      ],
      paragraph: "",
      singleLine: false,
    });
  });

  it("splits Vietnamese degree facts and keeps decimal and time values whole", () => {
    const title = "Bằng kỹ sư (Hạ tầng)";
    expect(parseCredentialDescription("BẰNG KỸ SƯ – HẠ TẦNG. Xếp loại tốt nghiệp: Giỏi. Hình thức đào tạo: Chính quy. Năm tốt nghiệp: 2021. Điểm: 3.75. Giờ: 10:30.", title)).toEqual({
      facts: [
        { label: "Xếp loại tốt nghiệp", value: "Giỏi" },
        { label: "Hình thức đào tạo", value: "Chính quy" },
        { label: "Năm tốt nghiệp", value: "2021" },
        { label: "Điểm", value: "3.75" },
        { label: "Giờ", value: "10:30" },
      ],
      paragraph: "",
      singleLine: false,
    });
  });

  it("removes a near-duplicate Vietnamese title while keeping its facts", () => {
    const title = "Bằng Kỹ sư – Kỹ thuật xây dựng hạ tầng mẫu";
    expect(parseCredentialDescription("Bằng Kỹ sư ngành Kỹ thuật xây dựng hạ tầng mẫu. Trường: Example University. Xếp loại: Giỏi.", title)).toEqual({
      facts: [
        { label: "Trường", value: "Example University" },
        { label: "Xếp loại", value: "Giỏi" },
      ],
      paragraph: "",
      singleLine: false,
    });
  });

  it("removes a near-duplicate English title but keeps other meaning and labeled values", () => {
    const title = "Engineer Degree – Example Infrastructure Engineering";
    expect(parseCredentialDescription("Engineer Degree in Example Infrastructure Engineering. The program covered sustainable design. Award: Example Infrastructure Engineering.", title)).toEqual({
      facts: [{ label: "Award", value: "Example Infrastructure Engineering" }],
      paragraph: "The program covered sustainable design.",
      singleLine: false,
    });
  });

  it("keeps a longer sentence that contains a short title and adds information", () => {
    const sentence = "The PMP certification covers 35 hours of training.";
    expect(parseCredentialDescription(sentence, "PMP Certification")).toEqual({
      facts: [],
      paragraph: sentence,
      singleLine: true,
    });
  });

  it("parses an isolated English or Vietnamese score as one labeled fact", () => {
    const title = "TOEIC Listening & Reading";
    const english = "TOEIC Listening & Reading score: 570/990.";
    const vietnamese = "Điểm TOEIC Nghe & Đọc: 570/990.";
    expect(parseCredentialDescription(english, title)).toEqual({ facts: [{ label: "TOEIC Listening & Reading score", value: "570/990" }], paragraph: "", singleLine: true });
    expect(parseCredentialDescription(`${title}. ${english}`, title)).toEqual({ facts: [{ label: "TOEIC Listening & Reading score", value: "570/990" }], paragraph: "", singleLine: true });
    expect(parseCredentialDescription(vietnamese, "TOEIC Nghe & Đọc")).toEqual({ facts: [{ label: "Điểm TOEIC Nghe & Đọc", value: "570/990" }], paragraph: "", singleLine: true });
  });

  it("keeps free-form sentences in one paragraph, including prose alongside a fact", () => {
    const title = "Example certificate";
    const prose = "Issued by Example University. The course began at 10:30. Work was assessed independently.";
    expect(parseCredentialDescription(prose, title)).toEqual({ facts: [], paragraph: prose, singleLine: false });
    expect(parseCredentialDescription(`Format: Full-time? ${prose}`, title)).toEqual({ facts: [{ label: "Format", value: "Full-time" }], paragraph: prose, singleLine: false });
  });

  it("omits empty, punctuation-only and title-only descriptions", () => {
    for (const description of [" \n ", "...", "Example certificate."]) {
      expect(parseCredentialDescription(description, "Example certificate")).toEqual({ facts: [], paragraph: "", singleLine: false });
    }
  });
});

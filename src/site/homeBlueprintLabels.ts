import type { Language } from "../shared/format";

const copy = {
  en: { item: "ITEM", sheet: "SHEET", tool: "TOOL", contact: "CONTACT" },
  vi: { item: "MỤC", sheet: "SHEET", tool: "CÔNG CỤ", contact: "LIÊN HỆ" },
} as const;

const numbered = (label: string, index: number): string =>
  `${label} ${String(index + 1).padStart(2, "0")}`;

export const homeBlueprintLabels = (language: Language) => {
  const text = copy[language];
  return {
    expertiseItem: (index: number) => numbered(text.item, index),
    projectSheet: (index: number) => numbered(text.sheet, index),
    automationTool: (index: number) => numbered(text.tool, index),
    contactFrame: text.contact,
  };
};

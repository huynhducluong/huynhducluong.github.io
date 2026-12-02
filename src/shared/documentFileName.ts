/**
 * The file a browser proposes when a visitor saves the CV or the Portfolio as PDF (ADR-060): it is the page title
 * at the moment of printing, so the title is swapped for the file name while the print dialog is open.
 */
import { normalizeProfileName, vietnameseToAscii } from "./format";
import type { LocalizedText } from "../types/career";

export type DocumentFileKind = "cv" | "portfolio";

const words = (value: string): string[] => vietnameseToAscii(value).split(/[^A-Za-z0-9]+/).filter(Boolean);
const capitalized = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();

/** "Huynh-Duc-Luong-BIM-Coordinator-Infrastructure-CV", Vietnamese copies end with "-VI". */
export const documentFileName = (
  name: LocalizedText | string | null | undefined,
  professionalTitle: LocalizedText | undefined,
  kind: DocumentFileKind,
  language: "en" | "vi",
): string => [
  ...words(normalizeProfileName(name).en).map(capitalized),
  ...words(professionalTitle?.en ?? ""),
  kind === "cv" ? "CV" : "Portfolio",
  ...(language === "vi" ? ["VI"] : []),
].join("-");

/** While the print dialog is open the page title is the file name; the tab keeps its own title afterwards. */
export const bindPrintFileName = (fileName: () => string): void => {
  let tabTitle: string | null = null;
  window.addEventListener("beforeprint", () => {
    tabTitle ??= document.title;
    document.title = fileName();
  });
  window.addEventListener("afterprint", () => {
    if (tabTitle === null) return;
    document.title = tabTitle;
    tabTitle = null;
  });
};

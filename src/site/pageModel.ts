import type { Language } from "../shared/format";
import type { SnapshotHeroPhoto } from "../shared/snapshot";

export interface PageContext {
  currentUrl: string;
  baseUrl: string;
  heroPhoto?: SnapshotHeroPhoto;
}

export interface PageModel {
  html: string;
  /** Plain text. Escape at the HTML boundary, or set through the DOM. */
  title: string;
  description: string;
  lang: Language;
  themeVars: Record<string, string>;
  status: "ok" | "not-found";
}

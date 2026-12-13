import type { Language } from "../shared/format";

export interface PageContext {
  currentUrl: string;
  baseUrl: string;
}

export interface PageModel {
  html: string;
  title: string;
  description: string;
  lang: Language;
  themeVars: Record<string, string>;
  status: "ok" | "not-found";
}

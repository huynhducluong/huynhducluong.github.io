import type { PageModel } from "./pageModel";
import { applyWebsiteThemeVars } from "./shell";

export const applyPageModel = (app: HTMLElement, model: PageModel): void => {
  document.documentElement.lang = model.lang;
  document.title = model.title;
  let description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (!description) {
    description = document.createElement("meta");
    description.name = "description";
    document.head.append(description);
  }
  description.content = model.description;
  applyWebsiteThemeVars(model.themeVars);
  app.innerHTML = model.html;
};

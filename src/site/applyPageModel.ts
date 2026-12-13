import type { PageModel } from "./pageModel";
import { revealWebsiteApp, takePrerenderedPage } from "./prerenderedPage";
import { applyWebsiteThemeVars, withWebsiteLanguage } from "./shell";

export const applyPageModel = (app: HTMLElement, model: PageModel): void => {
  if (takePrerenderedPage(app) && model.lang === "en") {
    const languageLink = app.querySelector<HTMLAnchorElement>("a.language-toggle");
    if (languageLink) languageLink.href = withWebsiteLanguage(window.location.href, "vi");
    return;
  }
  delete app.dataset.prerendered;
  delete app.dataset.prerenderedVersion;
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
  revealWebsiteApp();
};

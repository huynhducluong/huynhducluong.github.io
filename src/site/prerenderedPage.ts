export const PRERENDER_LANGUAGE_CLASS = "website-prerender-vi";

const readyToAdopt = new WeakSet<HTMLElement>();

export const keepPrerenderedPage = (app: HTMLElement): void => {
  readyToAdopt.add(app);
};

/** Adopt the static DOM once. Later language switches and fresh releases render normally. */
export const takePrerenderedPage = (app: HTMLElement): boolean => readyToAdopt.delete(app);

export const revealWebsiteApp = (): void => {
  document.documentElement.classList.remove(PRERENDER_LANGUAGE_CLASS);
};

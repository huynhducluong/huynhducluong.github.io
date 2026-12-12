const scrollStateKey = "portfolioDocumentReturnScroll";

interface ScrollPosition {
  x: number;
  y: number;
}

type NavigationView = Pick<Window, "history" | "location" | "scrollX" | "scrollY" | "scrollTo">;

const stateRecord = (state: unknown): Record<string, unknown> =>
  state && typeof state === "object" ? state as Record<string, unknown> : {};

export const isPublicDocumentHref = (currentUrl: string, href: string, baseUrl: string): boolean => {
  try {
    const current = new URL(currentUrl);
    const target = new URL(href, current);
    const basePath = new URL(baseUrl, current).pathname.replace(/\/?$/, "/");
    return target.origin === current.origin
      && [new URL(`${basePath}cv/`, current).pathname, new URL(`${basePath}portfolio/`, current).pathname].includes(target.pathname);
  } catch {
    return false;
  }
};

export const saveDocumentReturnScroll = (view: NavigationView): void => {
  view.history.replaceState({
    ...stateRecord(view.history.state),
    [scrollStateKey]: { x: view.scrollX, y: view.scrollY },
  }, "");
};

export const restoreDocumentReturnScroll = (view: NavigationView): boolean => {
  const state = stateRecord(view.history.state);
  const saved = state[scrollStateKey] as Partial<ScrollPosition> | undefined;
  if (!saved || !Number.isFinite(saved.x) || !Number.isFinite(saved.y)) return false;
  view.scrollTo(Number(saved.x), Number(saved.y));
  const nextState = { ...state };
  delete nextState[scrollStateKey];
  view.history.replaceState(nextState, "");
  return true;
};

export const bindDocumentNavigationScroll = (
  root: ParentNode,
  view: Window,
  baseUrl = import.meta.env.BASE_URL,
): (() => boolean) => {
  if ("addEventListener" in root) {
    (root as ParentNode & EventTarget).addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (link && isPublicDocumentHref(view.location.href, link.href, baseUrl)) saveDocumentReturnScroll(view);
    });
  }
  return () => restoreDocumentReturnScroll(view);
};

import { bindDocumentNavigationScroll } from "./documentNavigation";

/**
 * Marks the Website header after scrolling (ADR-042, ADR-082).
 * One passive listener per page; language and preview renders can replace the header.
 * Returns the same check, to run after a render.
 */
export const watchHeaderScroll = (root: ParentNode, view: Window): (() => void) => {
  const restoreDocumentScroll = bindDocumentNavigationScroll(root, view);
  const sync = (): void => {
    root.querySelector(".site-header")?.classList.toggle("is-scrolled", view.scrollY > 8);
  };
  view.addEventListener("scroll", sync, { passive: true });
  sync();
  return () => {
    restoreDocumentScroll();
    sync();
  };
};

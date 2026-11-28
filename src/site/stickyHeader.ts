/**
 * Marks the home header once the page is scrolled (ADR-042); the CSS only styles the mark up to 900 px.
 * One passive listener for the page's life: the header is looked up each time because the home page re-renders.
 * Returns the same check, to run after a render.
 */
export const watchHeaderScroll = (root: ParentNode, view: Window): (() => void) => {
  const sync = (): void => {
    root.querySelector(".site-header")?.classList.toggle("is-scrolled", view.scrollY > 0);
  };
  view.addEventListener("scroll", sync, { passive: true });
  sync();
  return sync;
};

/**
 * Admin's embedded Portfolio preview: following a web link there would replace the draft with the live website, so
 * the link opens in a new tab instead. `mailto:` and `tel:` links, the public page and the PDF are left alone.
 */
export const openPreviewLinksInNewTab = (root: HTMLElement): void => {
  root.addEventListener("click", (event) => {
    const link = (event.target as Element | null)?.closest?.('a[href^="http"]');
    if (!link) return;
    event.preventDefault();
    window.open(link.getAttribute("href") ?? "", "_blank", "noopener,noreferrer");
  });
};

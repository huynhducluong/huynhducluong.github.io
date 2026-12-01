/**
 * Admin previews (the embedded Portfolio, the Cover Letter drawn into the Admin page): following a web link there
 * would leave what is being previewed, so the link opens in a new tab instead. `mailto:` and `tel:` links, the
 * public pages and the PDF are left alone.
 */
export const openPreviewLinksInNewTab = (root: HTMLElement): void => {
  root.addEventListener("click", (event) => {
    const link = (event.target as Element | null)?.closest?.('a[href^="http"]');
    if (!link) return;
    event.preventDefault();
    window.open(link.getAttribute("href") ?? "", "_blank", "noopener,noreferrer");
  });
};

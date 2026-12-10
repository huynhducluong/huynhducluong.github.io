/** Only an explicit opt-in on the published document permits public printing. */
export const isPublicPdfAllowed = (content: { allowPdf?: unknown }): boolean =>
  content.allowPdf === true;

export const blockPublicPdfShortcut = (
  event: Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey" | "shiftKey" | "preventDefault">,
): void => {
  if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "p") {
    event.preventDefault();
  }
};

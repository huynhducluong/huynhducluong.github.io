/** Only an explicit opt-in on the published document permits public printing. */
export const isPublicPdfAllowed = (content: { allowPdf?: unknown }): boolean =>
  content.allowPdf === true;

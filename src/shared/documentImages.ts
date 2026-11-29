/**
 * Document images (ADR-048): a document is only ready once every image on its pages has loaded. Intentional
 * placeholders are not images (or have no source), so they never count as broken.
 */
export interface DocumentImageIssue {
  /** 1-based page number inside the document. */
  page: number;
  /** What the image is, for the message: the profile photo, an evidence crop or a named image. */
  item: string;
  image: HTMLImageElement;
}

export interface DocumentImagesState {
  pending: HTMLImageElement[];
  broken: DocumentImageIssue[];
}

const PAGE_SELECTOR = ".cv-page, .portfolio-page, .cover-letter-page";
const PROFILE_SELECTOR = "[data-profile-photo], [data-portfolio-profile-photo]";

const documentImages = (root: ParentNode): HTMLImageElement[] => [...root.querySelectorAll<HTMLElement>(PAGE_SELECTOR)]
  .flatMap((page) => [...page.querySelectorAll<HTMLImageElement>("img")])
  .filter((image) => Boolean(image.getAttribute("src")));

const describeImage = (image: HTMLImageElement): string => {
  if (image.matches(PROFILE_SELECTOR)) return "profile photo";
  const kind = image.closest("[data-portfolio-credential-preview]") ? "evidence" : "image";
  const name = image.getAttribute("alt")?.trim();
  return name ? `${kind} “${name}”` : kind;
};

/** What is loading or broken right now. Also forces lazy images to load: print includes every page. */
export const scanDocumentImages = (root: ParentNode): DocumentImagesState => {
  const pages = [...root.querySelectorAll<HTMLElement>(PAGE_SELECTOR)];
  const state: DocumentImagesState = { pending: [], broken: [] };
  for (const image of documentImages(root)) {
    if (image.loading === "lazy") image.loading = "eager";
    if (!image.complete) state.pending.push(image);
    else if (image.naturalWidth === 0) {
      const page = pages.indexOf(image.closest<HTMLElement>(PAGE_SELECTOR) as HTMLElement) + 1;
      state.broken.push({ page, item: describeImage(image), image });
    }
  }
  return state;
};

const settled = (image: HTMLImageElement): Promise<void> => new Promise((resolve) => {
  const done = (): void => {
    image.removeEventListener("load", done);
    image.removeEventListener("error", done);
    resolve();
  };
  image.addEventListener("load", done);
  image.addEventListener("error", done);
});

/** Resolves once no image is loading any more, with the broken ones. */
export const waitForDocumentImages = async (root: ParentNode): Promise<DocumentImageIssue[]> => {
  const { pending } = scanDocumentImages(root);
  await Promise.all(pending.map(settled));
  return scanDocumentImages(root).broken;
};

/** Requests the broken files again, in place; the returned promise settles when they have loaded or failed. */
export const reloadDocumentImages = async (issues: DocumentImageIssue[]): Promise<void> => {
  await Promise.all(issues.map(({ image }) => {
    const source = image.getAttribute("src") ?? "";
    const done = settled(image);
    image.removeAttribute("src");
    image.setAttribute("src", source);
    return done;
  }));
};

export const documentImageMessages = (issues: DocumentImageIssue[]): string[] =>
  issues.map(({ page, item }) => `Page ${page}: ${item} failed to load.`);

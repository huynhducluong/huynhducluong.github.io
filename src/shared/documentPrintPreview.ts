import { documentImageMessages, reloadDocumentImages, scanDocumentImages, waitForDocumentImages } from "./documentImages";
import { escapeHtml } from "./format";

export type DocumentPrintStatusKind = "checking" | "success" | "error";

export interface DocumentPrintToolbarOptions {
  backHref: string;
  backLabel: string;
  state: string;
  title: string;
  meta: string;
}

export interface DocumentPrintStatus {
  kind: DocumentPrintStatusKind;
  title: string;
  detail: string;
  /** Offers "Reload images" next to the message. */
  retry?: boolean;
}

const backIcon = '<svg aria-hidden="true" viewBox="0 0 20 20" focusable="false"><path d="m11.75 4.5-5.5 5.5 5.5 5.5M6.5 10h8"/></svg>';

export const renderDocumentPrintToolbar = (options: DocumentPrintToolbarOptions): string => `
  <header class="document-print-toolbar" data-print-toolbar>
    <div class="document-print-toolbar__inner">
      <a class="document-print-toolbar__back" href="${escapeHtml(options.backHref)}">${backIcon}<span>${escapeHtml(options.backLabel)}</span></a>
      <div class="document-print-toolbar__identity">
        <div><span class="document-print-toolbar__state" data-state="${escapeHtml(options.state.toLowerCase())}">${escapeHtml(options.state)}</span><strong title="${escapeHtml(options.title)}">${escapeHtml(options.title)}</strong></div>
        <small>${escapeHtml(options.meta)}</small>
      </div>
      <button class="document-print-toolbar__action" type="button" data-document-print disabled>Print / Save PDF</button>
    </div>
  </header>`;

export const renderDocumentPrintStatus = (status: DocumentPrintStatus): string => `
  <div class="document-print-status-wrap" data-print-status>
    <section class="document-print-status" data-kind="${status.kind}" role="status" aria-live="polite">
      <span class="document-print-status__icon" aria-hidden="true"></span>
      <div><strong data-print-status-title>${escapeHtml(status.title)}</strong><p data-print-status-detail>${escapeHtml(status.detail)}</p></div>
      <button class="document-print-status__retry" type="button" data-print-retry${status.retry ? "" : " hidden"}>Reload images</button>
    </section>
  </div>`;

export const updateDocumentPrintStatus = (root: ParentNode, status: DocumentPrintStatus): void => {
  const panel = root.querySelector<HTMLElement>(".document-print-status");
  const title = root.querySelector<HTMLElement>("[data-print-status-title]");
  const detail = root.querySelector<HTMLElement>("[data-print-status-detail]");
  const printButton = root.querySelector<HTMLButtonElement>("[data-document-print]");
  if (panel) panel.dataset.kind = status.kind;
  if (title) title.textContent = status.title;
  if (detail) detail.textContent = status.detail;
  if (printButton) printButton.disabled = status.kind !== "success";
  const retry = root.querySelector<HTMLButtonElement>("[data-print-retry]");
  if (retry) retry.hidden = !status.retry;
};

const loadingImages = (count: number): DocumentPrintStatus => ({
  kind: "checking",
  title: "Loading images…",
  detail: `${count} image${count === 1 ? " is" : "s are"} still loading.`,
});

export interface DocumentReadiness {
  /** Re-evaluates and shows the status now; true when the document can be printed. */
  update: () => boolean;
  /** update(), then again once every image has loaded or failed. */
  refresh: () => void;
}

/**
 * Readiness of a print preview (ADR-048): loading images block printing, a broken image is an error naming its
 * page, and the document's own checks (`issues`) are listed with them.
 */
export const bindDocumentReadiness = (
  root: ParentNode,
  options: { issues: () => string[]; ready: Omit<DocumentPrintStatus, "kind"> },
): DocumentReadiness => {
  const update = (): boolean => {
    const images = scanDocumentImages(root);
    if (images.pending.length) {
      updateDocumentPrintStatus(root, loadingImages(images.pending.length));
      return false;
    }
    const issues = [...options.issues(), ...documentImageMessages(images.broken)];
    updateDocumentPrintStatus(root, issues.length
      ? { kind: "error", title: "PDF export needs attention", detail: issues.join(" "), retry: images.broken.length > 0 }
      : { kind: "success", ...options.ready });
    return !issues.length;
  };
  const refresh = (): void => {
    update();
    void waitForDocumentImages(root).then(update);
  };
  root.querySelector<HTMLButtonElement>("[data-print-retry]")?.addEventListener("click", () => {
    void reloadDocumentImages(scanDocumentImages(root).broken).then(update);
    update();
  });
  return { update, refresh };
};

/**
 * Public document pages have no print toolbar: a floating notice appears only while images load (after a short
 * delay, so a quick visit shows nothing) or when one failed.
 */
export const showDocumentImageNotice = (container: HTMLElement): void => {
  container.querySelector("[data-print-status]")?.remove();
  const mount = (status: DocumentPrintStatus): void => {
    if (!container.querySelector("[data-print-status]")) {
      container.insertAdjacentHTML("beforeend", renderDocumentPrintStatus(status));
      container.querySelector("[data-print-status]")?.classList.add("document-print-status-wrap--floating");
      container.querySelector("[data-print-retry]")?.addEventListener("click", () => {
        const { broken } = scanDocumentImages(container);
        void reloadDocumentImages(broken).then(report);
        mount(loadingImages(broken.length));
      });
    }
    updateDocumentPrintStatus(container, status);
  };
  const report = (): void => {
    window.clearTimeout(delay);
    const { pending, broken } = scanDocumentImages(container);
    if (pending.length) return;
    if (!broken.length) container.querySelector("[data-print-status]")?.remove();
    else mount({ kind: "error", title: "PDF export needs attention", detail: documentImageMessages(broken).join(" "), retry: true });
  };
  const delay = window.setTimeout(() => {
    const { pending } = scanDocumentImages(container);
    if (pending.length) mount(loadingImages(pending.length));
  }, 600);
  void waitForDocumentImages(container).then(report);
};

export const bindDocumentPrintButton = (root: ParentNode, beforePrint?: () => boolean | void): void => {
  root.querySelector<HTMLButtonElement>("[data-document-print]")?.addEventListener("click", () => {
    if (beforePrint?.() === false) return;
    window.print();
  });
};

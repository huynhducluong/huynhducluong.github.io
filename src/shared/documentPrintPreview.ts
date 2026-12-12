import { documentImageMessages, reloadDocumentImages, scanDocumentImages, waitForDocumentImages } from "./documentImages";
import { escapeHtml, type Language } from "./format";

export type DocumentPrintStatusKind = "checking" | "success" | "error";

export interface DocumentPrintToolbarOptions {
  backHref: string;
  backLabel: string;
  title: string;
  /** Draft state chip and the line under the title: print preview only. */
  state?: string;
  meta?: string;
  /** Markup placed before the action button; the caller escapes it. */
  controls?: string;
  actionLabel?: string;
  /** Permanent lock, separate from the button's initial image-loading state. */
  disabledReason?: string;
  /** The public CV and Portfolio variant (ADR-056). */
  isPublic?: boolean;
  /** Public document fallback link that uses browser history when JavaScript is available. */
  useHistoryBack?: boolean;
}

export interface DocumentPrintStatus {
  kind: DocumentPrintStatusKind;
  title: string;
  detail: string;
  /** Offers "Reload images" next to the message. */
  retry?: boolean;
  retryLabel?: string;
}

const backIcon = '<svg aria-hidden="true" viewBox="0 0 20 20" focusable="false"><path d="m11.75 4.5-5.5 5.5 5.5 5.5M6.5 10h8"/></svg>';

export const renderDocumentPrintToolbar = (options: DocumentPrintToolbarOptions): string => {
  const state = options.state
    ? `<span class="document-print-toolbar__state" data-state="${escapeHtml(options.state.toLowerCase())}">${escapeHtml(options.state)}</span>`
    : "";
  const meta = options.meta ? `<small>${escapeHtml(options.meta)}</small>` : "";
  const disabledDetails = options.disabledReason ? ` aria-disabled="true" title="${escapeHtml(options.disabledReason)}"` : "";
  const action = `<button class="document-print-toolbar__action" type="button" data-document-print disabled${disabledDetails}>${escapeHtml(options.actionLabel ?? "Print / Save PDF")}</button>`;
  // The label is hidden on narrow screens, so the link also carries it as its accessible name.
  return `
  <header class="document-print-toolbar${options.isPublic ? " document-print-toolbar--public" : ""}" data-print-toolbar>
    <div class="document-print-toolbar__inner">
      <a class="document-print-toolbar__back" href="${escapeHtml(options.backHref)}" aria-label="${escapeHtml(options.backLabel)}"${options.useHistoryBack ? " data-document-history-back" : ""}>${backIcon}<span>${escapeHtml(options.backLabel)}</span></a>
      <div class="document-print-toolbar__identity">
        <div>${state}<strong title="${escapeHtml(options.title)}">${escapeHtml(options.title)}</strong></div>
        ${meta}
      </div>
      ${options.controls ? `<div class="document-print-toolbar__end">${options.controls}${action}</div>` : action}
    </div>
  </header>`;
};

export const renderDocumentPrintStatus = (status: DocumentPrintStatus): string => `
  <div class="document-print-status-wrap" data-print-status>
    <section class="document-print-status" data-kind="${status.kind}" role="status" aria-live="polite">
      <span class="document-print-status__icon" aria-hidden="true"></span>
      <div><strong data-print-status-title>${escapeHtml(status.title)}</strong><p data-print-status-detail>${escapeHtml(status.detail)}</p></div>
      <button class="document-print-status__retry" type="button" data-print-retry${status.retry ? "" : " hidden"}>${escapeHtml(status.retryLabel ?? "Reload images")}</button>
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

// Visitors get plain words, without PDF terms, pages or items (GD3-30, decision 1B).
const publicImageCopy: Record<Language, { message: string; retry: string }> = {
  en: { message: "Some images didn't load.", retry: "Reload images" },
  vi: { message: "Một số ảnh chưa tải được.", retry: "Tải lại ảnh" },
};

/**
 * Public document pages: nothing is announced while images load; a floating notice appears only when one failed,
 * in the language the document is rendered in. The toolbar's download button opens only once every image has
 * loaded (ADR-048, ADR-056).
 */
export const showDocumentImageNotice = (container: HTMLElement): void => {
  const notice = (): Element | null => container.querySelector("[data-print-status]");
  notice()?.remove();
  const allowPrint = (loading: boolean, ready: boolean): void => {
    const print = container.querySelector<HTMLButtonElement>("[data-document-print]");
    if (!print || print.getAttribute("aria-disabled") === "true") return;
    print.disabled = !ready;
    print.toggleAttribute("aria-busy", loading);
  };
  const report = (): void => {
    const { pending, broken } = scanDocumentImages(container);
    allowPrint(pending.length > 0, !pending.length && !broken.length);
    if (pending.length) return;
    if (!broken.length) {
      notice()?.remove();
      return;
    }
    const button = notice()?.querySelector<HTMLButtonElement>("[data-print-retry]");
    if (button) {
      // A reload that failed again: the button is usable once more.
      button.disabled = false;
      button.removeAttribute("aria-busy");
      button.focus();
      return;
    }
    const text = publicImageCopy[container.ownerDocument.documentElement.lang === "vi" ? "vi" : "en"];
    container.insertAdjacentHTML("beforeend", renderDocumentPrintStatus({ kind: "error", title: text.message, detail: "", retry: true, retryLabel: text.retry }));
    notice()?.classList.add("document-print-status-wrap--floating");
    notice()?.querySelector<HTMLButtonElement>("[data-print-retry]")?.addEventListener("click", (event) => {
      const retry = event.currentTarget as HTMLButtonElement;
      retry.disabled = true;
      retry.setAttribute("aria-busy", "true");
      void reloadDocumentImages(scanDocumentImages(container).broken).then(report);
    });
  };
  allowPrint(true, false);
  void waitForDocumentImages(container).then(report);
};

export const bindDocumentPrintButton = (root: ParentNode, beforePrint?: () => boolean | void): void => {
  root.querySelector<HTMLButtonElement>("[data-document-print]")?.addEventListener("click", () => {
    if (beforePrint?.() === false) return;
    window.print();
  });
};

/**
 * Admin › Dashboard › Images (ADR-059): counts the heavy stored images and optimizes them on request. Loaded only
 * when the Dashboard is shown, so it adds nothing to the first load of the Admin.
 */
import {
  optimizeStoredImages,
  scanHeavyImages,
  summarizeImages,
  supabaseOptimizeDependencies,
  type StoredImage,
} from "../services/imageOptimizationRepository";
import { confirmAdmin } from "./confirmDialog";
import { imageAttentionCopy, overviewAttentionEmptyStateMarkup, storeOverviewImageAttention } from "./overviewAttention";

export interface ImageOptimizationCallbacks {
  notify: (text: string, kind?: "info" | "error" | "success") => void;
  /** Reload the media lists so the Admin shows the new files. */
  onDone: () => Promise<void>;
}

const megabytes = (bytes: number): string => `${(bytes / 1_048_576).toFixed(1)} MB`;
const plural = (count: number, one: string, many: string): string => `${count} ${count === 1 ? one : many}`;

export const bindImageOptimization = (root: ParentNode, callbacks: ImageOptimizationCallbacks): void => {
  const row = root.querySelector<HTMLButtonElement>("button[data-image-optimization]");
  const title = row?.querySelector<HTMLElement>("[data-images-title]");
  const status = row?.querySelector<HTMLElement>("[data-images-status]");
  const action = row?.querySelector<HTMLElement>("[data-images-action]");
  if (!row || !title || !status || !action) return;
  let heavy: StoredImage[] = [];
  let mode: "check" | "optimize" = row.hasAttribute("data-images-optimize") ? "optimize" : "check";

  const setStatus = (text: string, detail = text): void => {
    status.textContent = text;
    status.title = detail;
  };
  const setHeavyTitle = (count: number): void => {
    const copy = imageAttentionCopy(count);
    title.textContent = copy.label;
    title.title = copy.title;
  };
  const setAction = (nextMode: "check" | "optimize"): void => {
    mode = nextMode;
    const label = nextMode === "check" ? "Check images" : "Optimize images";
    row.toggleAttribute("data-images-check", nextMode === "check");
    row.toggleAttribute("data-images-optimize", nextMode === "optimize");
    row.setAttribute("aria-label", label);
    action.className = `button${nextMode === "check" ? " button--secondary" : ""}`;
    action.textContent = label;
  };
  const setBusy = (busy: boolean, label: string): void => {
    row.disabled = busy;
    row.classList.toggle("is-busy", busy);
    row.setAttribute("aria-busy", String(busy));
    if (busy) action.textContent = label;
  };
  const setHealthy = (message = "Images are optimized."): void => {
    storeOverviewImageAttention({ kind: "healthy" });
    const section = row.closest<HTMLElement>(".admin-overview-card--attention");
    const list = row.closest<HTMLElement>(".admin-attention-list");
    const count = section?.querySelector<HTMLElement>("[data-attention-count]");
    if (!section || !list || !count) return;
    const nextCount = Math.max(0, Number.parseInt(count.textContent ?? "0", 10) - 1);
    count.textContent = String(nextCount);
    row.remove();
    let footer = section.querySelector<HTMLElement>("[data-images-healthy-status]");
    if (!footer) {
      footer = document.createElement("p");
      footer.className = "admin-field-hint";
      footer.dataset.imagesHealthyStatus = "";
      footer.setAttribute("role", "status");
      footer.setAttribute("aria-live", "polite");
      section.append(footer);
    }
    footer.textContent = message;
    if (!nextCount) {
      section.classList.add("is-empty");
      list.innerHTML = overviewAttentionEmptyStateMarkup;
    }
  };

  const check = async (): Promise<void> => {
    setBusy(true, "Checking…");
    try {
      heavy = await scanHeavyImages();
      const summary = summarizeImages(heavy);
      if (!summary.count) {
        setHealthy();
        return;
      }
      storeOverviewImageAttention({ kind: "heavy", count: summary.count });
      setHeavyTitle(summary.count);
      setStatus(`About ${megabytes(summary.bytes)} total.`, `${plural(summary.count, "heavy image", "heavy images")}, about ${megabytes(summary.bytes)} in total. Optimizing makes smaller copies and keeps the old files.`);
      setAction("optimize");
    } catch (error) {
      storeOverviewImageAttention({ kind: "unchecked" });
      title.textContent = "Images could not be checked";
      title.title = title.textContent;
      setStatus("Try checking again.", `The images could not be checked: ${error instanceof Error ? error.message : "unknown error"}.`);
      setAction("check");
    } finally {
      if (row.isConnected) setBusy(false, "");
    }
  };

  const optimize = async (): Promise<void> => {
    if (!heavy.length) {
      setBusy(true, "Checking…");
      try {
        heavy = await scanHeavyImages();
        const restoredSummary = summarizeImages(heavy);
        if (!restoredSummary.count) {
          setHealthy();
          return;
        }
        storeOverviewImageAttention({ kind: "heavy", count: restoredSummary.count });
        setHeavyTitle(restoredSummary.count);
        setStatus(`About ${megabytes(restoredSummary.bytes)} total.`, `${plural(restoredSummary.count, "heavy image", "heavy images")}, about ${megabytes(restoredSummary.bytes)} in total. Optimizing makes smaller copies and keeps the old files.`);
        setAction("optimize");
      } catch (error) {
        storeOverviewImageAttention({ kind: "unchecked" });
        title.textContent = "Images could not be checked";
        title.title = title.textContent;
        setStatus("Try checking again.", `The images could not be checked: ${error instanceof Error ? error.message : "unknown error"}.`);
        setAction("check");
        return;
      } finally {
        if (row.isConnected) setBusy(false, "");
      }
    }
    const summary = summarizeImages(heavy);
    const confirmed = await confirmAdmin({
      eyebrow: "Optimize images",
      title: `Optimize ${plural(summary.count, "image", "images")}?`,
      message: `A smaller copy of each image (about ${megabytes(summary.bytes)} now) is created and the item uses the copy. Old files stay in storage, so published releases keep working. Afterwards, publish the Website, CV and Portfolio again. This can take a few minutes.`,
      confirmLabel: "Optimize images",
    });
    if (!confirmed) return;
    setBusy(true, "Optimizing…");
    try {
      const result = await optimizeStoredImages(heavy, supabaseOptimizeDependencies(), ({ done, total }) => setStatus(`Optimizing ${done} of ${total}…`));
      const failedText = result.failed.length ? ` ${plural(result.failed.length, "image", "images")} could not be optimized: ${result.failed.slice(0, 3).map((item) => `${item.image.storagePath.split("/").pop()} (${item.reason})`).join("; ")}${result.failed.length > 3 ? "…" : ""}.` : "";
      const publishText = result.optimized ? " Now publish the Website, CV and Portfolio again so visitors get the lighter images." : "";
      setStatus(`${plural(result.optimized, "image", "images")} optimized, about ${megabytes(result.savedBytes)} saved; ${result.unchanged} already light or not reducible.${failedText}${publishText}`);
      callbacks.notify(result.failed.length ? `${result.optimized} optimized, ${result.failed.length} failed.` : `${result.optimized} ${result.optimized === 1 ? "image" : "images"} optimized.`, result.failed.length ? "error" : "success");
      if (result.optimized) await callbacks.onDone();
      // What is left to do (failures, and anything not reducible) can be run again safely.
      heavy = result.failed.map((item) => item.image);
      if (result.optimized && !result.failed.length && !result.unchanged) {
        setHealthy();
        return;
      }
      storeOverviewImageAttention(heavy.length ? { kind: "heavy", count: heavy.length } : { kind: "unchecked" });
      title.textContent = heavy.length
        ? imageAttentionCopy(heavy.length).label
        : "Images need another check";
      title.title = heavy.length ? imageAttentionCopy(heavy.length).title : title.textContent;
      setStatus(heavy.length ? "Some images need attention." : "Check images again.", `${plural(result.optimized, "image", "images")} optimized, about ${megabytes(result.savedBytes)} saved; ${result.unchanged} already light or not reducible.${failedText}${publishText}`);
      setAction("check");
    } catch (error) {
      title.textContent = "Image optimization stopped";
      title.title = title.textContent;
      setStatus("Try checking again.", `Optimizing stopped: ${error instanceof Error ? error.message : "unknown error"}.`);
      setAction("check");
    } finally {
      if (row.isConnected) setBusy(false, "");
    }
  };

  row.addEventListener("click", () => void (mode === "check" ? check() : optimize()));
};

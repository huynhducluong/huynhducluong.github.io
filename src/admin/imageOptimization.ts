/**
 * Admin › Dashboard › Images (ADR-059): counts the heavy stored images and optimizes them on request. Loaded only
 * when the Dashboard is shown, so it adds nothing to the first load of the Admin.
 */
import { escapeHtml } from "../shared/format";
import {
  optimizeStoredImages,
  scanHeavyImages,
  summarizeImages,
  supabaseOptimizeDependencies,
  type StoredImage,
} from "../services/imageOptimizationRepository";
import { confirmAdmin } from "./confirmDialog";
import { setButtonBusy } from "./ui";

export interface ImageOptimizationCallbacks {
  notify: (text: string, kind?: "info" | "error" | "success") => void;
  /** Reload the media lists so the Admin shows the new files. */
  onDone: () => Promise<void>;
}

const megabytes = (bytes: number): string => `${(bytes / 1_048_576).toFixed(1)} MB`;
const plural = (count: number, one: string, many: string): string => `${count} ${count === 1 ? one : many}`;

export const bindImageOptimization = (root: ParentNode, callbacks: ImageOptimizationCallbacks): void => {
  const card = root.querySelector<HTMLElement>("[data-image-optimization]");
  const status = card?.querySelector<HTMLElement>("[data-images-status]");
  const actions = card?.querySelector<HTMLElement>("[data-images-actions]");
  if (!card || !status || !actions) return;
  let heavy: StoredImage[] = [];

  const setStatus = (text: string): void => { status.textContent = text; };
  const showOptimize = (): void => {
    actions.innerHTML = '<button class="button" type="button" data-images-optimize>Optimize images</button>';
    actions.querySelector<HTMLButtonElement>("[data-images-optimize]")?.addEventListener("click", (event) => void optimize(event.currentTarget as HTMLButtonElement));
  };

  const check = async (button: HTMLButtonElement): Promise<void> => {
    setButtonBusy(button, true, "Checking…");
    try {
      heavy = await scanHeavyImages();
      const summary = summarizeImages(heavy);
      if (!summary.count) {
        setStatus("All stored images are already light.");
        return;
      }
      setStatus(`${plural(summary.count, "heavy image", "heavy images")}, about ${megabytes(summary.bytes)} in total. Optimizing makes smaller copies and keeps the old files.`);
      showOptimize();
    } catch (error) {
      setStatus(`The images could not be checked: ${error instanceof Error ? error.message : "unknown error"}.`);
    } finally {
      if (button.isConnected) setButtonBusy(button, false);
    }
  };

  const optimize = async (button: HTMLButtonElement): Promise<void> => {
    const summary = summarizeImages(heavy);
    const confirmed = await confirmAdmin({
      eyebrow: "Optimize images",
      title: `Optimize ${plural(summary.count, "image", "images")}?`,
      message: `A smaller copy of each image (about ${megabytes(summary.bytes)} now) is created and the item uses the copy. Old files stay in storage, so published releases keep working. Afterwards, publish the Website, CV and Portfolio again. This can take a few minutes.`,
      confirmLabel: "Optimize images",
    });
    if (!confirmed) return;
    setButtonBusy(button, true, "Optimizing…");
    try {
      const result = await optimizeStoredImages(heavy, supabaseOptimizeDependencies(), ({ done, total }) => setStatus(`Optimizing image ${done} of ${total}…`));
      const failedText = result.failed.length ? ` ${plural(result.failed.length, "image", "images")} could not be optimized: ${result.failed.slice(0, 3).map((item) => `${item.image.storagePath.split("/").pop()} (${item.reason})`).join("; ")}${result.failed.length > 3 ? "…" : ""}.` : "";
      const publishText = result.optimized ? " Now publish the Website, CV and Portfolio again so visitors get the lighter images." : "";
      setStatus(`${plural(result.optimized, "image", "images")} optimized, about ${megabytes(result.savedBytes)} saved; ${result.unchanged} already light or not reducible.${failedText}${publishText}`);
      callbacks.notify(result.failed.length ? `${result.optimized} optimized, ${result.failed.length} failed.` : `${result.optimized} ${result.optimized === 1 ? "image" : "images"} optimized.`, result.failed.length ? "error" : "success");
      if (result.optimized) await callbacks.onDone();
      // What is left to do (failures, and anything not reducible) can be run again safely.
      heavy = result.failed.map((item) => item.image);
      actions.innerHTML = '<button class="button button--secondary" type="button" data-images-check>Check images</button>';
      actions.querySelector<HTMLButtonElement>("[data-images-check]")?.addEventListener("click", (event) => void check(event.currentTarget as HTMLButtonElement));
    } catch (error) {
      setStatus(`Optimizing stopped: ${escapeHtml(error instanceof Error ? error.message : "unknown error")}.`);
      if (button.isConnected) setButtonBusy(button, false);
    }
  };

  actions.querySelector<HTMLButtonElement>("[data-images-check]")?.addEventListener("click", (event) => void check(event.currentTarget as HTMLButtonElement));
};

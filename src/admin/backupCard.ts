import type { BackupDownload } from "../services/backupRepository";
import { supabase } from "../services/supabaseClient";
import { escapeHtml } from "../shared/format";
import { renderOverviewCard } from "./overviewAttention";
import { formatAdminDate } from "./ui";

const downloadKey = "hdl-last-backup-download";
const buttonSelector = "[data-backup-download]";
const statusSelector = "[data-backup-status]";

interface BackupCardOptions {
  create?: (update: (progress: string) => void) => Promise<BackupDownload>;
  download?: (backup: BackupDownload) => void;
  storage?: () => Pick<Storage, "getItem" | "setItem">;
  now?: () => number;
}

const createFromSupabase: NonNullable<BackupCardOptions["create"]> = async (update) => {
  const { createBackup } = await import("../services/backupRepository");
  return createBackup(supabase, update);
};

const downloadZip = ({ blob, filename }: BackupDownload): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }
};

export const createBackupCard = ({
  create = createFromSupabase,
  download = downloadZip,
  storage = () => window.localStorage,
  now = Date.now,
}: BackupCardOptions = {}) => {
  let working = false;
  let progress = "";
  let failure = "";
  let lastDownload = Number.NaN;
  try {
    lastDownload = Date.parse(storage().getItem(downloadKey) ?? "");
  } catch {
    // Keep the card usable when storage is blocked.
  }

  const statusText = (): string => {
    if (working) return progress;
    if (failure) return failure;
    return Number.isFinite(lastDownload)
      ? `Last download on this browser: ${formatAdminDate(lastDownload)}`
      : "No backup downloaded on this browser yet.";
  };

  const render = (): string => renderOverviewCard({
    title: "Backup",
    titleId: "admin-backup-title",
    description: "Download all data and files as one .zip. It contains private documents and cover letters — keep it somewhere private.",
    headingAside: `<button type="button" class="button button--secondary" data-backup-download${working ? " disabled" : ""}>Download backup</button>`,
    content: `<p class="admin-field-hint${failure ? " admin-danger" : ""}" data-backup-status role="status" aria-live="polite">${escapeHtml(statusText())}</p>`,
  });

  const bind = (root: ParentNode, notify: (text: string, kind: "success") => void): void => {
    const button = root.querySelector<HTMLButtonElement>(buttonSelector);
    if (!button) return;

    // The Dashboard can be replaced or reopened while the export is running.
    const refresh = (): void => {
      const currentButton = root.querySelector<HTMLButtonElement>(buttonSelector);
      const status = root.querySelector<HTMLElement>(statusSelector);
      if (currentButton) currentButton.disabled = working;
      if (status) {
        status.textContent = statusText();
        status.classList.toggle("admin-danger", Boolean(failure));
      }
    };

    button.onclick = async () => {
      if (working) return;
      working = true;
      progress = "Reading data…";
      failure = "";
      refresh();
      try {
        const backup = await create((next) => {
          progress = next;
          refresh();
        });
        download(backup);
        lastDownload = now();
        try {
          storage().setItem(downloadKey, new Date(lastDownload).toISOString());
        } catch {
          // The download still succeeded and its date remains available until reload.
        }
        notify("Backup downloaded.", "success");
      } catch (error) {
        failure = error instanceof Error && error.message ? error.message : "Could not download the backup.";
      } finally {
        working = false;
        refresh();
      }
    };
  };
  return { render, bind };
};

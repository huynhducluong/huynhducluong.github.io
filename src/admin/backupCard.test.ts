import { describe, expect, it, vi } from "vitest";
import { createBackupCard } from "./backupCard";

const timestamp = Date.parse("2026-12-13T12:00:00Z");
const archive = { blob: new Blob(["ZIP"], { type: "application/zip" }), filename: "career-hub-backup-2026-12-13.zip" };

const mockDashboard = () => {
  const button = { disabled: false, onclick: async () => {} };
  const status = { textContent: "", classList: { toggle: vi.fn() } };
  let mounted = true;
  const root = {
    querySelector: (selector: string) => {
      if (!mounted) return null;
      return selector === "[data-backup-download]" ? button : status;
    },
  } as unknown as ParentNode;
  return { root, button, status, leave: () => { mounted = false; } };
};

describe("Backup card", () => {
  it("disables the button, announces progress and downloads once before remembering the date", async () => {
    let finish!: (backup: typeof archive) => void;
    const pending = new Promise<typeof archive>((resolve) => { finish = resolve; });
    const create = vi.fn((update: (message: string) => void) => {
      update("Downloading files 1/3…");
      return pending;
    });
    const download = vi.fn();
    const notify = vi.fn();
    const storage = { getItem: vi.fn(() => null), setItem: vi.fn() };
    const dashboard = mockDashboard();
    const card = createBackupCard({ create, download, now: () => timestamp, storage: () => storage });

    expect(card.render()).toContain('role="status" aria-live="polite">No backup downloaded on this browser yet.');
    card.bind(dashboard.root, notify);
    const done = dashboard.button.onclick();
    expect(dashboard.button.disabled).toBe(true);
    expect(dashboard.status.textContent).toBe("Downloading files 1/3…");
    expect(card.render()).toContain("data-backup-download disabled");
    await dashboard.button.onclick();
    expect(create).toHaveBeenCalledTimes(1);
    expect(storage.setItem).not.toHaveBeenCalled();

    finish(archive);
    await done;
    expect(dashboard.button.disabled).toBe(false);
    expect(download).toHaveBeenCalledExactlyOnceWith(archive);
    expect(notify).toHaveBeenCalledExactlyOnceWith("Backup downloaded.", "success");
    expect(storage.setItem).toHaveBeenCalledWith("hdl-last-backup-download", "2026-12-13T12:00:00.000Z");
    expect(download.mock.invocationCallOrder[0]).toBeLessThan(storage.setItem.mock.invocationCallOrder[0]);
    expect(dashboard.status.textContent).toBe("Last download on this browser: 13 Dec 2026");
  });

  it("shows the error in the card, leaves the previous date intact and enables retry", async () => {
    const error = "Could not back up private/example<test>.pdf";
    const create = vi.fn().mockRejectedValueOnce(new Error(error)).mockResolvedValueOnce(archive);
    const download = vi.fn();
    const notify = vi.fn();
    const storage = { getItem: () => "2026-12-12T12:00:00.000Z", setItem: vi.fn() };
    const card = createBackupCard({ create, download, storage: () => storage, now: () => timestamp });
    const dashboard = mockDashboard();
    expect(card.render()).toContain("Last download on this browser: 12 Dec 2026");
    card.bind(dashboard.root, notify);
    await dashboard.button.onclick();
    expect(dashboard.status.textContent).toBe(error);
    expect(dashboard.status.classList.toggle).toHaveBeenLastCalledWith("admin-danger", true);
    expect(card.render()).toContain("private/example&lt;test&gt;.pdf");
    expect(dashboard.button.disabled).toBe(false);
    expect(download).not.toHaveBeenCalled();
    expect(storage.setItem).not.toHaveBeenCalled();

    await dashboard.button.onclick();
    expect(dashboard.status.textContent).toBe("Last download on this browser: 13 Dec 2026");
    expect(dashboard.status.classList.toggle).toHaveBeenLastCalledWith("admin-danger", false);
  });

  it("finishes after leaving the Dashboard even when localStorage throws", async () => {
    const dashboard = mockDashboard();
    const download = vi.fn();
    const notify = vi.fn();
    const denied = () => { throw new Error("Storage blocked"); };
    const card = createBackupCard({
      create: async (update) => {
        dashboard.leave();
        update("Building file…");
        return archive;
      },
      download,
      storage: () => ({ getItem: denied, setItem: denied }),
      now: () => timestamp,
    });
    expect(card.render()).toContain("No backup downloaded on this browser yet.");
    card.bind(dashboard.root, notify);
    await dashboard.button.onclick();
    expect(download).toHaveBeenCalledExactlyOnceWith(archive);
    expect(notify).toHaveBeenCalledExactlyOnceWith("Backup downloaded.", "success");
    expect(card.render()).toContain("Last download on this browser: 13 Dec 2026");
    expect(card.render()).not.toContain("data-backup-download disabled");
  });
});

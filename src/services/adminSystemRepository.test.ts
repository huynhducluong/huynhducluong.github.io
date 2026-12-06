import { beforeEach, describe, expect, it, vi } from "vitest";

// A published release still lists the old file of an optimized image (ADR-059); the stand-in RPC knows which.
const state = vi.hoisted(() => ({ referenced: new Set<string>(), removed: [] as string[][] }));
vi.mock("./supabaseClient", () => ({
  supabase: {
    rpc: async (_name: string, args: { target_path: string }) => ({ data: state.referenced.has(args.target_path), error: null }),
    storage: { from: () => ({ remove: async (paths: string[]) => { state.removed.push(paths); return { error: null }; } }) },
  },
}));

import { parseAdminSchemaHealth, removeUnreferencedStoragePaths } from "./adminSystemRepository";

describe("cleanup of stored files after optimizing images (ADR-059)", () => {
  beforeEach(() => { state.referenced = new Set(); state.removed = []; });

  it("keeps an old file that a published release still lists, and removes only what nothing uses", async () => {
    state.referenced = new Set(["projects/p1/old.png"]);
    const result = await removeUnreferencedStoragePaths(["projects/p1/old.png", "projects/p1/orphan.png", "projects/p1/old.png"]);
    expect(result).toEqual({ removed: ["projects/p1/orphan.png"], retained: ["projects/p1/old.png"] });
    expect(state.removed).toEqual([["projects/p1/orphan.png"]]);
  });

  it("removes nothing at all when every file is still in a release", async () => {
    state.referenced = new Set(["a.png", "b.png"]);
    expect(await removeUnreferencedStoragePaths(["a.png", "b.png"])).toEqual({ removed: [], retained: ["a.png", "b.png"] });
    expect(state.removed).toEqual([]);
  });
});

describe("Admin operational health", () => {
  it("accepts the current schema only when every required check passes", () => {
    const health = parseAdminSchemaHealth({
      version: "202610060002",
      healthy: true,
      checks: {
        transactionalPublishing: true,
        releaseAwareMedia: true,
        contentReadiness: true,
        purgeServiceRole: true,
        trashPurgeSchedule: true,
        credentialStorage: true,
      },
      trashPurge: { scheduled: true, active: true, schedule: "15 19 * * *", lastRunStatus: "succeeded" },
    });
    expect(health.healthy).toBe(true);
    expect(health.message).toBe("Admin operations are healthy.");
  });

  it("requests the Phase 4 migration for an older response", () => {
    const health = parseAdminSchemaHealth({ version: "202610050003", healthy: true });
    expect(health.healthy).toBe(false);
    expect(health.message).toContain("latest Supabase migration");
  });

  it("identifies a broken purge schedule", () => {
    const health = parseAdminSchemaHealth({
      version: "202610060002",
      healthy: false,
      checks: {
        transactionalPublishing: true,
        releaseAwareMedia: true,
        contentReadiness: true,
        purgeServiceRole: true,
        trashPurgeSchedule: false,
        credentialStorage: true,
      },
    });
    expect(health.message).toContain("daily Trash schedule");
  });
});

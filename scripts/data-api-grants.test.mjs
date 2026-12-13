import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { backupTables } from "../src/shared/backupTables.ts";

const directory = new URL("../supabase/migrations/", import.meta.url);
const migrations = readdirSync(directory).filter((name) => name.endsWith(".sql")).sort().map((name) => ({
  name,
  sql: readFileSync(new URL(name, directory), "utf8").replace(/--[^\r\n]*/g, ""),
}));
const restoreGrant = "202612150001_explicit_data_api_grants.sql";
const crud = ["select", "insert", "update", "delete"];
const list = (value) => value.trim().toLowerCase().split(/\s*,\s*/);

const tableGrants = (files) => {
  const grants = new Map();
  for (const { sql } of files) {
    for (const [, operation, privileges, relationNames, roles] of sql.matchAll(
      /^\s*(grant|revoke)\s+([a-z,\s]+?)\s+on\s+(?:table\s+)?(public\.\w+(?:\s*,\s*public\.\w+)*)\s+(?:to|from)\s+([\w,\s]+);/gim,
    )) {
      const actions = /^all(?:\s+privileges)?$/i.test(privileges.trim()) ? crud : list(privileges);
      for (const relation of list(relationNames)) {
        for (const role of list(roles)) {
          const key = `${role}:${relation.slice("public.".length)}`;
          const allowed = grants.get(key) ?? new Set();
          grants.set(key, allowed);
          for (const action of actions) {
            if (operation.toLowerCase() === "grant") allowed.add(action);
            else allowed.delete(action);
          }
        }
      }
    }
  }
  return grants;
};

const anonAccess = () => {
  const policies = new Map();
  const rls = new Map();
  for (const { sql } of migrations) {
    for (const [, operation, name, table, options] of sql.matchAll(
      /^\s*(create|drop)\s+policy\s+(?:if\s+exists\s+)?("[^"]+"|\w+)\s+on\s+public\.(\w+)\s*([^;]*);/gim,
    )) {
      const key = `${table}:${name.toLowerCase()}`;
      if (operation.toLowerCase() === "drop") {
        policies.delete(key);
        continue;
      }
      const action = /\bfor\s+(all|select|insert|update|delete)\b/i.exec(options)?.[1].toLowerCase() ?? "all";
      const roles = list(/\bto\s+([\w,\s]+?)(?=\busing\b|\bwith\s+check\b|$)/i.exec(options)?.[1] ?? "public");
      if (["all", "select"].includes(action) && roles.some((role) => role === "anon" || role === "public")) {
        policies.set(key, table);
      }
    }
    for (const [, table, operation] of sql.matchAll(
      /\balter\s+table\s+public\.(\w+)\s+(enable|disable)\s+row\s+level\s+security\s*;/gi,
    )) {
      rls.set(table, operation.toLowerCase() === "enable");
    }
  }
  const grants = tableGrants(migrations);
  const allowedByRls = new Set(policies.values());
  return Object.keys(backupTables).filter((table) =>
    ["anon", "public"].some((role) => grants.get(`${role}:${table}`)?.has("select"))
    && (!rls.get(table) || allowedByRls.has(table)));
};

describe("explicit Data API grants", () => {
  it("grants service_role CRUD for each backup table without touching the Auth mapping", () => {
    const grants = tableGrants(migrations);
    expect(migrations.some(({ name }) => name === restoreGrant)).toBe(true);
    for (const table of Object.keys(backupTables)) {
      expect(grants.get(`service_role:${table}`), table).toEqual(new Set(crud));
    }
    expect(grants.get("service_role:portfolio_admins")).toBeUndefined();
  });

  it("keeps the new grants scoped to the backup tables and service_role", () => {
    const migration = migrations.find(({ name }) => name === restoreGrant);
    expect(migration).toBeDefined();
    expect(migration.sql.trim()).toMatch(/^grant\s+select,\s*insert,\s*update,\s*delete\s+on\s+table\s+(?:public\.\w+\s*,\s*)*public\.\w+\s+to\s+service_role;$/i);
    const grants = tableGrants([migration]);
    expect([...grants.keys()].sort()).toEqual(Object.keys(backupTables).map((table) => `service_role:${table}`).sort());
  });

  it("keeps the existing RLS-filtered anon reads and covers the public pages and keep-alive", () => {
    const publicReleaseTables = ["cv_releases", "portfolio_releases", "profile_document_releases", "website_releases"];
    const legacyPublicTables = ["automation_tools", "project_images", "projects", "tool_images"];
    const cron = migrations.find(({ name }) => name === "202612140001_schedule_keepalive.sql").sql;
    const keepAliveTables = [...cron.matchAll(/\/rest\/v1\/(\w+)\?/g)].map(([, table]) => table);
    expect(keepAliveTables.sort()).toEqual(["cv_releases", "portfolio_releases", "website_releases"]);
    expect(anonAccess().sort()).toEqual([...new Set([...publicReleaseTables, ...legacyPublicTables, ...keepAliveTables])].sort());
  });
});

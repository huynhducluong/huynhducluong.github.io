import { describe, expect, it } from "vitest";
import migration from "../../supabase/migrations/202612140001_schedule_keepalive.sql?raw";
import { supabaseConfig } from "../config/supabase";

describe("keepalive cron migration", () => {
  it("replaces only the named job and verifies one active job on the correct schedule", () => {
    expect(migration).toContain("create extension if not exists pg_net with schema extensions;");
    expect(migration).toContain("create extension if not exists pg_cron;");
    const unschedule = migration.match(/select cron\.unschedule\(jobid\)\s+from cron\.job\s+where jobname = 'keepalive-daily';/);
    const schedule = migration.match(/select cron\.schedule\(\s*'keepalive-daily',\s*'40 19 \* \* \*',/);
    expect(unschedule).not.toBeNull();
    expect(schedule).not.toBeNull();
    expect(unschedule!.index).toBeLessThan(schedule!.index!);
    expect(migration.match(/cron\.schedule\(/g)).toHaveLength(1);
    expect(migration).toMatch(/select count\(\*\) from cron\.job where jobname = 'keepalive-daily'\) <> 1/);
    expect(migration).toMatch(/where jobname = 'keepalive-daily'\s+and active\s+and schedule = '40 19 \* \* \*'/);
    expect(migration).toContain("raise exception 'keepalive-daily Cron job was not created correctly';");
  });

  it("issues exactly three narrowly scoped HTTP GETs with the approved timeout", () => {
    const methods = [...migration.matchAll(/\bnet\.(\w+)\s*\(/g)].map((match) => match[1]);
    expect(methods).toEqual(["http_get", "http_get", "http_get"]);
    const requests = [...migration.matchAll(/\bnet\.http_get\(\s*url := '([^']+)',\s*headers := request_headers\.headers,\s*timeout_milliseconds := (\d+)\s*\)/g)];
    expect(requests.map((match) => [match[1], match[2]])).toEqual(
      ["website_releases", "cv_releases", "portfolio_releases"].map((table) => [
        `${supabaseConfig.url}/rest/v1/${table}?select=id&limit=1`,
        "10000",
      ]),
    );
  });

  it("uses only the existing publishable key and does not modify app data or access", () => {
    expect(migration.match(/\bsb_publishable_[\w-]+/g)).toEqual([supabaseConfig.publishableKey]);
    expect(migration).toMatch(/'apikey', publishable_key,\s*'Authorization', 'Bearer ' \|\| publishable_key/);
    expect(migration).not.toMatch(/service[_-]role|x-admin-purge-secret|sb_secret_|eyJ[\w-]+\.[\w-]+\.[\w-]+|\bvault\b/i);
    expect(migration).not.toMatch(/^\s*(insert|update|delete|truncate|grant|revoke|alter|notify)\b/im);
  });
});

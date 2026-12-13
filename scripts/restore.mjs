import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { readBackupArchive, RestoreError } from "./lib/restoreArchive.mjs";
import { restoreProject, restoreTarget } from "./lib/restoreProject.mjs";
import { readHidden } from "./lib/terminal.mjs";

const usage = "Usage: npm run restore -- <backup.zip> [--check]";

const readVisible = async (prompt) => {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new RestoreError("Run restore in an interactive terminal to confirm the destination.");
  }
  const input = createInterface({ input: process.stdin, output: process.stdout });
  const stop = new AbortController();
  input.once("SIGINT", () => stop.abort());
  input.once("close", () => stop.abort());
  try {
    return await input.question(prompt, { signal: stop.signal });
  } catch {
    throw new RestoreError("Restore cancelled.");
  } finally {
    input.close();
  }
};

const openDestination = (url, secret) => createClient(url, secret, {
  auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  global: { fetch: (input, options) => {
    const address = new URL(input instanceof Request ? input.url : input);
    if (address.origin !== url) throw new Error("Unexpected request outside the destination project.");
    return fetch(input, { ...options, redirect: "error" });
  } },
});

export const runRestoreCommand = async (args, {
  environment = process.env,
  loadFile = readFile,
  ask = readVisible,
  askSecret = readHidden,
  connect = openDestination,
  stdout = console.log,
  stderr = console.error,
  report = console.table,
} = {}) => {
  let secret = "";
  const redact = (text) => secret ? text.replaceAll(secret, "[hidden]") : text;
  const log = (text) => stdout(redact(text));
  try {
    const [filename, option] = args;
    if (!filename || filename.startsWith("--") || args.length > 2 || (option !== undefined && option !== "--check")) {
      throw new RestoreError(usage);
    }
    const bytes = await loadFile(filename).catch(() => {
      throw new RestoreError("Cannot read the backup ZIP. Check the file path and permissions.");
    });
    const archive = readBackupArchive(bytes);
    const counts = Object.values(archive.manifest.tables);
    log(`Backup verified: ${counts.length} tables, ${counts.reduce((sum, count) => sum + count, 0)} rows and ${archive.files.length} files.`);
    if (option === "--check") return 0;

    const targetUrl = environment.SUPABASE_RESTORE_URL?.trim() || (await ask("Destination Project URL: ")).trim();
    const target = restoreTarget(targetUrl, archive.manifest.supabaseUrl);
    log(`Destination: ${target.url}`);
    const confirmation = (await ask(`Type the project ref (${target.ref}) to continue: `)).trim();
    if (confirmation !== target.ref) throw new RestoreError("Project ref did not match. Restore cancelled.");
    try {
      secret = (await askSecret("Destination Supabase secret key (hidden): ")).trim();
    } catch {
      throw new RestoreError("Secret key entry cancelled or unavailable. Use an interactive terminal to enter the key.");
    }
    if (!secret) throw new RestoreError("A Supabase secret key is required.");

    await restoreProject({
      archive, client: connect(target.url, secret), targetUrl: target.url, confirmation, log, report,
    });
    log("Restore verified. Create the Admin user in Supabase Auth and run supabase/bootstrap-admin.sql.");
    return 0;
  } catch (error) {
    const message = error instanceof RestoreError ? error.message : "Restore stopped unexpectedly.";
    stderr(redact(message));
    return 1;
  } finally {
    secret = "";
  }
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await runRestoreCommand(process.argv.slice(2));
}

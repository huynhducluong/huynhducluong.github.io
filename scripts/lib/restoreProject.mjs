import { supabaseConfig } from "../../src/config/supabase.ts";
import { backupTables } from "../../src/shared/backupTables.ts";
import { PUBLIC_CACHE_CONTROL } from "../../src/shared/imageOptimize.ts";
import { projectAddress, RestoreError, restoreBuckets } from "./restoreArchive.mjs";

const tableOrder = Object.keys(backupTables);
const emptyTables = [
  "projects", "automation_tools", "cover_letters", "professional_credentials", "profile_photos", "project_images",
];
const insertBatchSize = 100;
const storagePageSize = 100;
const retryInNewProject = "For another attempt, delete this destination project, create a new one and run all migrations again.";

export const authUserColumns = {
  automation_tools: ["deleted_by"],
  cover_letters: ["deleted_by"],
  cv_releases: ["published_by"],
  portfolio_releases: ["published_by"],
  profile_document_releases: ["published_by"],
  projects: ["deleted_by"],
  website_releases: ["published_by"],
};

export const restoreTarget = (targetUrl, sourceUrl) => {
  const target = projectAddress(targetUrl);
  const blockedUrls = [sourceUrl, supabaseConfig.url].map((url) => projectAddress(url).url);
  if (blockedUrls.includes(target.url)) {
    throw new RestoreError("Restore refused. Use a new project, separate from the source backup and the live Career Hub.");
  }
  return target;
};

export const prepareRows = (archive, targetUrl) => {
  const sourceUrl = archive.manifest.supabaseUrl.replace(/\/$/, "");
  let replacements = 0;
  const rewrite = (value) => {
    if (typeof value === "string") {
      const parts = value.split(sourceUrl);
      replacements += parts.length - 1;
      return parts.join(targetUrl);
    }
    if (Array.isArray(value)) return value.map(rewrite);
    if (value && typeof value === "object") {
      const entries = Object.entries(value).map(([key, item]) => [rewrite(key), rewrite(item)]);
      const output = Object.fromEntries(entries);
      if (Object.keys(output).length !== entries.length) throw new RestoreError("Replacing the source URL would duplicate a JSON property.");
      return output;
    }
    return value;
  };
  const rows = Object.fromEntries(tableOrder.map((table) => [table, archive.rows[table].map((row) => {
    const output = Object.fromEntries(Object.entries(row).map(([column, value]) => [column, rewrite(value)]));
    for (const column of authUserColumns[table] ?? []) output[column] = null;
    return output;
  })]));
  return { rows, replacements };
};

// SDK errors can include request details or data values. Use only the operation and its known target.
const checked = async (request, message) => {
  try {
    const result = await request();
    if (result && !result.error) return result;
  } catch {
    // Describe the failed operation without printing the SDK error.
  }
  throw new RestoreError(message);
};

const countRows = async (client, table) => {
  const message = `Cannot count ${table}. Run all migrations on the destination and check the Data API grants for service_role.`;
  const result = await checked(() => client.from(table).select("*", { head: true, count: "exact" }), message);
  if (!Number.isSafeInteger(result.count) || result.count < 0) throw new RestoreError(message);
  return result.count;
};

const listObjects = async (client, bucket) => {
  const storage = client.storage.from(bucket);
  const folders = [""];
  const files = new Set();
  for (const prefix of folders) {
    let offset = 0;
    while (true) {
      const message = `Cannot list ${bucket}/${prefix}. Run all migrations on the destination and check the secret key.`;
      const { data } = await checked(() => storage.list(prefix, {
        limit: storagePageSize,
        offset,
        sortBy: { column: "name", order: "asc" },
      }), message);
      if (!Array.isArray(data)) throw new RestoreError(message);
      if (!data.length) break;
      for (const item of data) {
        const path = prefix ? `${prefix}/${item.name}` : item.name;
        if (item.id === null) folders.push(path);
        else files.add(path);
      }
      offset += data.length;
    }
  }
  return files;
};

const ensureEmptyTarget = async (client) => {
  await checked(
    () => client.auth.admin.listUsers({ page: 1, perPage: 1 }),
    "Could not authenticate on the destination. Check the Project URL and its Supabase secret key.",
  );
  const counts = await Promise.all(tableOrder.map((table) => countRows(client, table)));
  for (const table of emptyTables) {
    const count = counts[tableOrder.indexOf(table)];
    if (count > 0) throw new RestoreError(`Destination is not empty. ${table} contains ${count} row(s).`);
  }
  for (const bucket of restoreBuckets) {
    const message = `Cannot find destination bucket ${bucket}. Run all migrations first.`;
    const { data } = await checked(() => client.storage.getBucket(bucket), message);
    if (data?.id !== bucket) throw new RestoreError(message);
    if ((await listObjects(client, bucket)).size) {
      throw new RestoreError(`Destination is not empty. The ${bucket} bucket contains files.`);
    }
  }
};

const uploadFile = async (client, file) => {
  const storage = client.storage.from(file.bucket);
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const { error } = await storage.upload(file.path, file.data, {
        contentType: file.contentType,
        ...(file.bucket === supabaseConfig.storageBucket ? { cacheControl: PUBLIC_CACHE_CONTROL } : {}),
        upsert: false,
      });
      if (!error) return;
    } catch {
      // Retry once for each remaining attempt.
    }
  }
  throw new RestoreError(`Could not upload ${file.bucket}/${file.path} after three attempts.`);
};

export const restoreProject = async ({ archive, client, targetUrl, confirmation, log = () => {} }) => {
  const target = restoreTarget(targetUrl, archive.manifest.supabaseUrl);
  if (confirmation !== target.ref) throw new RestoreError("Project ref did not match. Restore cancelled.");
  const { rows, replacements } = prepareRows(archive, target.url);
  await ensureEmptyTarget(client);
  log(`Replaced ${replacements} occurrence(s) of the source project URL.`);

  try {
    for (const table of tableOrder.toReversed()) {
      await checked(
        () => client.from(table).delete().not(backupTables[table][0], "is", null),
        `Could not clear ${table}.`,
      );
    }
    for (const table of tableOrder) {
      for (let index = 0; index < rows[table].length; index += insertBatchSize) {
        await checked(
          () => client.from(table).insert(rows[table].slice(index, index + insertBatchSize)),
          `Could not insert into ${table} (starting at row ${index + 1}).`,
        );
      }
    }
    for (const file of archive.files) await uploadFile(client, file);
  } catch (error) {
    const message = error instanceof RestoreError ? error.message : "Restore stopped during import.";
    throw new RestoreError(`${message} ${retryInNewProject}`);
  }
};

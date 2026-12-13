// One-time local utility: reads the public project URL from browser config, then reads the Admin email from
// ADMIN_EMAIL or a visible terminal prompt. Secret keys and passwords stay hidden and are never persisted.
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createInterface } from "node:readline/promises";
import { createClient } from "@supabase/supabase-js";
import { readHidden } from "./lib/terminal.mjs";

const configPath = fileURLToPath(new URL("../src/config/supabase.ts", import.meta.url));
const configSource = await readFile(configPath, "utf8");

const readConfigValue = (name) => {
  const match = configSource.match(new RegExp(`${name}:\\s*"([^"]+)"`));
  if (!match) throw new Error(`Could not read ${name} from src/config/supabase.ts.`);
  return match[1];
};

const readVisible = async (prompt) => {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error("Run this command in an interactive VS Code terminal or set ADMIN_EMAIL.");
  }
  const input = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await input.question(prompt)).trim();
  } finally {
    input.close();
  }
};

const projectUrl = readConfigValue("url");
let email = (process.env.ADMIN_EMAIL ?? "").trim();
let secretKey = "";
let password = "";
let confirmation = "";

try {
  if (!email) email = await readVisible("Admin email: ");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("A valid Admin email is required.");
  console.log(`Set the Supabase Auth password for ${email}.`);
  console.log("The secret key and passwords below are hidden; nothing entered is written to the repository.");
  secretKey = await readHidden("Supabase secret key: ");
  password = await readHidden("New password (12+ characters): ");
  confirmation = await readHidden("Confirm new password: ");

  if (!secretKey) throw new Error("Supabase secret key is required.");
  if (password.length < 12) throw new Error("Use a password with at least 12 characters.");
  if (password !== confirmation) throw new Error("The passwords do not match.");

  const adminClient = createClient(projectUrl, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
  const { data, error: listError } = await adminClient.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (listError) throw listError;

  const user = data.users.find((item) => item.email?.toLowerCase() === email.toLowerCase());
  if (!user) throw new Error(`No Supabase Auth user exists for ${email}.`);

  const { error: updateError } = await adminClient.auth.admin.updateUserById(user.id, { password });
  if (updateError) throw updateError;

  console.log("Admin password updated successfully. You can now use Password sign-in on /admin/.");
} catch (error) {
  console.error(error instanceof Error ? `Setup failed: ${error.message}` : "Setup failed.");
  process.exitCode = 1;
} finally {
  secretKey = "";
  password = "";
  confirmation = "";
  email = "";
}

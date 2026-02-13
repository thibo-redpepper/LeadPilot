#!/usr/bin/env node
const dotenv = require("dotenv");
const { createClient } = require("@supabase/supabase-js");

dotenv.config();

const APP = String(process.env.RUNTIME_CONFIG_APP || "LeadPilot").trim() || "LeadPilot";
const rawSupabaseUrl = String(process.env.SUPABASE_URL || "").trim();
const SUPABASE_URL = rawSupabaseUrl.replace(/^SUPABASE_URL=/i, "").trim();
const SUPABASE_SERVICE_ROLE_KEY = String(process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("SUPABASE_URL en SUPABASE_SERVICE_ROLE_KEY zijn verplicht.");
  process.exit(1);
}

try {
  const parsedUrl = new URL(SUPABASE_URL);
  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    throw new Error("SUPABASE_URL moet met http:// of https:// starten.");
  }
} catch (error) {
  console.error(`SUPABASE_URL is ongeldig: ${SUPABASE_URL}`);
  console.error("Voorbeeld: SUPABASE_URL=https://<project-ref>.supabase.co");
  process.exit(1);
}

const CONFIG_KEYS = [
  "TWILIO_ACCOUNT_SID",
  "TWILIO_AUTH_TOKEN",
  "TWILIO_FROM_NUMBER",
  "AGENT_PHONE",
  "OUTBOUND_CALLER_ID",
  "SMS_FROM_NUMBER",
  "PUBLIC_BASE_URL",
  "MAILGUN_API_KEY",
  "MAILGUN_DOMAIN",
  "MAILGUN_FROM",
  "BRIDGE_SHARED_SECRET",
  "PROJECT_A_ACTIONS_URL",
  "PROJECT_A_ACTIONS_TOKEN",
  "FOLLOWUP_ENGINE_INTERVAL_MS"
];

const SECRET_KEYS = new Set([
  "TWILIO_AUTH_TOKEN",
  "MAILGUN_API_KEY",
  "BRIDGE_SHARED_SECRET",
  "PROJECT_A_ACTIONS_TOKEN"
]);

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false }
});

async function run() {
  const now = new Date().toISOString();
  const rows = CONFIG_KEYS
    .map((key) => ({
      app: APP,
      key,
      value: String(process.env[key] || "").trim(),
      is_secret: SECRET_KEYS.has(key),
      updated_at: now
    }))
    .filter((row) => row.value);

  if (!rows.length) {
    console.log("Geen ingevulde env-waarden gevonden om te migreren.");
    return;
  }

  const { error } = await supabase.from("app_runtime_config").upsert(rows, { onConflict: "app,key" });
  if (error) {
    throw error;
  }

  console.log(`Runtime config gemigreerd naar Supabase app '${APP}':`);
  for (const row of rows) {
    console.log(`- ${row.key}`);
  }
}

run().catch((error) => {
  console.error("Migratie van env naar Supabase mislukt:", error?.message || error);
  process.exit(1);
});

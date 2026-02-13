#!/usr/bin/env node
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execSync } = require('child_process');
const dotenv = require('dotenv');
const { createClient } = require('@supabase/supabase-js');

dotenv.config();

const APP = String(process.env.RUNTIME_CONFIG_APP || 'LeadPilot').trim() || 'LeadPilot';
const SUPABASE_URL = String(process.env.SUPABASE_URL || '').trim();
const SUPABASE_SERVICE_ROLE_KEY = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('SUPABASE_URL en SUPABASE_SERVICE_ROLE_KEY zijn verplicht in .env');
  process.exit(1);
}

let projectRef = '';
try {
  const host = new URL(SUPABASE_URL).hostname;
  projectRef = host.split('.')[0] || '';
} catch {
  console.error(`SUPABASE_URL is ongeldig: ${SUPABASE_URL}`);
  process.exit(1);
}

if (!projectRef) {
  console.error('Project ref kon niet afgeleid worden uit SUPABASE_URL.');
  process.exit(1);
}

const EDGE_SECRET_KEYS = [
  'TWILIO_ACCOUNT_SID',
  'TWILIO_AUTH_TOKEN',
  'TWILIO_FROM_NUMBER',
  'AGENT_PHONE',
  'OUTBOUND_CALLER_ID',
  'SMS_FROM_NUMBER',
  'PUBLIC_BASE_URL',
  'MAILGUN_API_KEY',
  'MAILGUN_DOMAIN',
  'MAILGUN_FROM',
  'BRIDGE_SHARED_SECRET',
  'PROJECT_A_ACTIONS_URL',
  'PROJECT_A_ACTIONS_TOKEN',
  'FOLLOWUP_ENGINE_INTERVAL_MS',
  'RUNTIME_CONFIG_APP'
];

async function run() {
  const client = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  const { data, error } = await client
    .from('app_runtime_config')
    .select('key,value')
    .eq('app', APP);

  if (error) {
    console.error(`Kon app_runtime_config niet lezen: ${error.message}`);
    process.exit(1);
  }

  const tableMap = new Map((Array.isArray(data) ? data : []).map((row) => [String(row.key || '').trim(), String(row.value || '')]));

  const lines = [];
  const syncedKeys = [];
  for (const key of EDGE_SECRET_KEYS) {
    const envValue = String(process.env[key] || '').trim();
    const tableValue = String(tableMap.get(key) || '').trim();
    const value = envValue || tableValue;
    if (!value) continue;
    if (key.startsWith('SUPABASE_')) continue;
    lines.push(`${key}=${value}`);
    syncedKeys.push(key);
  }

  if (!lines.length) {
    console.log('Geen niet-lege edge secrets gevonden om te syncen.');
    return;
  }

  const tmpFile = path.join(os.tmpdir(), `leadpilot-edge-secrets-${Date.now()}.env`);
  fs.writeFileSync(tmpFile, `${lines.join('\n')}\n`, { encoding: 'utf8', mode: 0o600 });

  try {
    execSync(`supabase secrets set --env-file "${tmpFile}" --project-ref "${projectRef}"`, {
      stdio: 'inherit'
    });
  } finally {
    try {
      fs.unlinkSync(tmpFile);
    } catch {
      // best effort cleanup
    }
  }

  console.log(`Edge secrets gesynchroniseerd voor project ${projectRef}:`);
  for (const key of syncedKeys) {
    console.log(`- ${key}`);
  }
}

run().catch((error) => {
  console.error('Sync van edge secrets mislukt:', error?.message || error);
  process.exit(1);
});

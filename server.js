const express = require("express");
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const twilio = require("twilio");
const { createClient } = require("@supabase/supabase-js");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
app.set("trust proxy", true);
const IS_SERVERLESS = Boolean(
  process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NETLIFY_LOCAL
);

const DEFAULT_STAGES = ["Leads", "Voicemail 1", "Voicemail 2", "Afspraak ingepland"];
const DATA_ROOT = IS_SERVERLESS ? path.join("/tmp", "beltool") : __dirname;
const DATA_DIR = path.join(DATA_ROOT, "data");
const LEADS_FILE = path.join(DATA_DIR, "leads.json");
const PIPELINE_FILE = path.join(DATA_DIR, "pipeline.json");
const WEBHOOKS_FILE = path.join(DATA_DIR, "webhooks.json");
const WEBHOOK_EVENTS_FILE = path.join(DATA_DIR, "webhook-events.json");
const CONVERSATIONS_FILE = path.join(DATA_DIR, "conversations.json");
const AI_AGENTS_FILE = path.join(DATA_DIR, "ai-agents.json");
const AI_AGENT_VERSIONS_FILE = path.join(DATA_DIR, "ai-agent-versions.json");
const AI_AGENT_KNOWLEDGE_FILE = path.join(DATA_DIR, "ai-agent-knowledge.json");
const AI_AGENT_RUNS_FILE = path.join(DATA_DIR, "ai-agent-runs.json");
const AI_AGENT_EVAL_CASES_FILE = path.join(DATA_DIR, "ai-agent-eval-cases.json");
const AI_AGENT_EVAL_RUNS_FILE = path.join(DATA_DIR, "ai-agent-eval-runs.json");
const BRIDGE_LEADS_FILE = path.join(DATA_DIR, "bridge-leads.json");
const BRIDGE_CONVERSATIONS_FILE = path.join(DATA_DIR, "bridge-conversations.json");
const BRIDGE_OPTINS_FILE = path.join(DATA_DIR, "bridge-optins.json");
const BRIDGE_EVENTS_PROCESSED_FILE = path.join(DATA_DIR, "bridge-events-processed.json");
const BRIDGE_ACTIONS_LOG_FILE = path.join(DATA_DIR, "bridge-actions-log.json");
const LEGACY_WEBHOOK_FILE = path.join(DATA_DIR, "webhook.json");
const STORAGE_PROVIDER = String(process.env.STORAGE_PROVIDER || "local").trim().toLowerCase();
const SUPABASE_URL = String(process.env.SUPABASE_URL || "").trim();
const SUPABASE_SERVICE_ROLE_KEY = String(process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
const RUNTIME_CONFIG_APP = String(process.env.RUNTIME_CONFIG_APP || "LeadPilot").trim() || "LeadPilot";
const REQUIRE_SUPABASE_IN_SERVERLESS = IS_SERVERLESS && STORAGE_PROVIDER === "supabase";
const SUPABASE_TABLES = {
  LEADS: "leads",
  PIPELINE_STAGES: "pipeline_stages",
  WEBHOOKS: "webhooks",
  WEBHOOK_EVENTS: "webhook_events",
  CONVERSATIONS: "conversations",
  CONVERSATION_MESSAGES: "conversation_messages",
  APP_RUNTIME_CONFIG: "app_runtime_config"
};
let activeStorageProvider = STORAGE_PROVIDER === "supabase" ? "supabase" : "local";
let supabase = null;
let runtimeConfigByKey = {};
let appInitializationPromise = null;
let followupIntervalHandle = null;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
if (!IS_SERVERLESS) {
  app.use(express.static(path.join(__dirname, "public")));
}

function isSupabaseStorage() {
  return activeStorageProvider === "supabase" && Boolean(supabase);
}

function createSupabaseServiceClient() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return null;
  }
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

function getConfigValue(key, fallback = "") {
  const fromEnv = process.env[key];
  if (typeof fromEnv === "string" && fromEnv.trim()) {
    return fromEnv.trim();
  }
  const fromSupabase = runtimeConfigByKey[key];
  if (typeof fromSupabase === "string" && fromSupabase.trim()) {
    return fromSupabase.trim();
  }
  return fallback;
}

function hasConfigValue(key) {
  return Boolean(getConfigValue(key));
}

async function initializeRuntimeConfig() {
  const client = supabase || createSupabaseServiceClient();
  if (!client) {
    return;
  }

  try {
    const { data, error } = await client
      .from(SUPABASE_TABLES.APP_RUNTIME_CONFIG)
      .select("key, value")
      .eq("app", RUNTIME_CONFIG_APP);
    if (error) throw error;

    const nextConfig = {};
    for (const row of Array.isArray(data) ? data : []) {
      const key = String(row.key || "").trim();
      if (!key) continue;
      nextConfig[key] = String(row.value || "");
    }
    runtimeConfigByKey = nextConfig;
  } catch (error) {
    console.error("Runtime config lezen uit Supabase mislukt. .env waarden blijven actief.");
    console.error(error?.message || error);
  }
}

async function initializeStorageProvider() {
  if (activeStorageProvider !== "supabase") {
    return;
  }

  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    const message = "Supabase opslag gevraagd, maar SUPABASE_URL of SUPABASE_SERVICE_ROLE_KEY ontbreekt.";
    if (REQUIRE_SUPABASE_IN_SERVERLESS) {
      throw new Error(`${message} Serverless fallback naar lokale opslag is uitgeschakeld.`);
    }
    console.error(`${message} Val terug op lokale opslag.`);
    activeStorageProvider = "local";
    return;
  }

  const client = createSupabaseServiceClient();
  if (!client) {
    activeStorageProvider = "local";
    return;
  }

  const { error } = await client.from(SUPABASE_TABLES.LEADS).select("id").limit(1);
  if (error) {
    const message = "Supabase opslag niet beschikbaar. Controleer het SQL schema en credentials.";
    if (REQUIRE_SUPABASE_IN_SERVERLESS) {
      throw new Error(`${message} ${error.message || error}`);
    }
    console.error(`${message} Val terug op lokale opslag.`);
    console.error(error.message || error);
    activeStorageProvider = "local";
    return;
  }

  supabase = client;
  await bootstrapSupabaseFromLocal();
}

async function getSupabaseTableRowCount(tableName, countColumn = "id") {
  if (!isSupabaseStorage()) {
    return null;
  }
  const { count, error } = await supabase.from(tableName).select(countColumn, { count: "exact", head: true });
  if (error) throw error;
  return Number.isFinite(count) ? count : 0;
}

function readJsonArrayLocal(filePath) {
  ensureStorage();
  const raw = fs.readFileSync(filePath, "utf8");
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJsonArrayLocal(filePath, rows) {
  fs.writeFileSync(filePath, JSON.stringify(Array.isArray(rows) ? rows : [], null, 2), "utf8");
}

function buildSupabaseInFilter(values) {
  const cleaned = values
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .map((value) => `"${value.replace(/"/g, '\\"')}"`);
  return cleaned.length ? `(${cleaned.join(",")})` : null;
}

async function replaceSupabaseRowsById(tableName, idColumn, rows) {
  if (!isSupabaseStorage()) {
    return;
  }

  const normalizedRows = Array.isArray(rows) ? rows : [];
  if (!normalizedRows.length) {
    const { error } = await supabase.from(tableName).delete().not(idColumn, "is", null);
    if (error) throw error;
    return;
  }

  const { error: upsertError } = await supabase.from(tableName).upsert(normalizedRows, { onConflict: idColumn });
  if (upsertError) throw upsertError;

  const inFilter = buildSupabaseInFilter(normalizedRows.map((row) => row[idColumn]));
  if (!inFilter) {
    return;
  }
  const { error: deleteError } = await supabase.from(tableName).delete().not(idColumn, "in", inFilter);
  if (deleteError) throw deleteError;
}

function ensureStorage() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(LEADS_FILE)) {
    fs.writeFileSync(LEADS_FILE, "[]", "utf8");
  }
  if (!fs.existsSync(PIPELINE_FILE)) {
    fs.writeFileSync(PIPELINE_FILE, JSON.stringify(DEFAULT_STAGES, null, 2), "utf8");
  }
  if (!fs.existsSync(WEBHOOKS_FILE)) {
    const initialWebhooks = [];

    if (fs.existsSync(LEGACY_WEBHOOK_FILE)) {
      try {
        const legacyRaw = fs.readFileSync(LEGACY_WEBHOOK_FILE, "utf8");
        const legacy = JSON.parse(legacyRaw);
        if (legacy && typeof legacy.token === "string" && legacy.token.trim()) {
          initialWebhooks.push({
            id: crypto.randomUUID(),
            name: "Meta webhook",
            source: "Meta",
            token: legacy.token.trim(),
            createdAt: legacy.createdAt || new Date().toISOString(),
            rotatedAt: legacy.rotatedAt || null
          });
        }
      } catch {
        // Ignore invalid legacy config and fall back to default below.
      }
    }

    if (!initialWebhooks.length) {
      initialWebhooks.push({
        id: crypto.randomUUID(),
        name: "Meta webhook",
        source: "Meta",
        token: createWebhookToken(),
        createdAt: new Date().toISOString(),
        rotatedAt: null
      });
    }

    fs.writeFileSync(WEBHOOKS_FILE, JSON.stringify(initialWebhooks, null, 2), "utf8");
  }
  if (!fs.existsSync(WEBHOOK_EVENTS_FILE)) {
    fs.writeFileSync(WEBHOOK_EVENTS_FILE, "[]", "utf8");
  }
  if (!fs.existsSync(CONVERSATIONS_FILE)) {
    fs.writeFileSync(CONVERSATIONS_FILE, "[]", "utf8");
  }
  if (!fs.existsSync(AI_AGENTS_FILE)) {
    fs.writeFileSync(AI_AGENTS_FILE, "[]", "utf8");
  }
  if (!fs.existsSync(AI_AGENT_VERSIONS_FILE)) {
    fs.writeFileSync(AI_AGENT_VERSIONS_FILE, "[]", "utf8");
  }
  if (!fs.existsSync(AI_AGENT_KNOWLEDGE_FILE)) {
    fs.writeFileSync(AI_AGENT_KNOWLEDGE_FILE, "[]", "utf8");
  }
  if (!fs.existsSync(AI_AGENT_RUNS_FILE)) {
    fs.writeFileSync(AI_AGENT_RUNS_FILE, "[]", "utf8");
  }
  if (!fs.existsSync(AI_AGENT_EVAL_CASES_FILE)) {
    fs.writeFileSync(AI_AGENT_EVAL_CASES_FILE, "[]", "utf8");
  }
  if (!fs.existsSync(AI_AGENT_EVAL_RUNS_FILE)) {
    fs.writeFileSync(AI_AGENT_EVAL_RUNS_FILE, "[]", "utf8");
  }
  if (!fs.existsSync(BRIDGE_LEADS_FILE)) {
    fs.writeFileSync(BRIDGE_LEADS_FILE, "[]", "utf8");
  }
  if (!fs.existsSync(BRIDGE_CONVERSATIONS_FILE)) {
    fs.writeFileSync(BRIDGE_CONVERSATIONS_FILE, "[]", "utf8");
  }
  if (!fs.existsSync(BRIDGE_OPTINS_FILE)) {
    fs.writeFileSync(BRIDGE_OPTINS_FILE, "[]", "utf8");
  }
  if (!fs.existsSync(BRIDGE_EVENTS_PROCESSED_FILE)) {
    fs.writeFileSync(BRIDGE_EVENTS_PROCESSED_FILE, "[]", "utf8");
  }
  if (!fs.existsSync(BRIDGE_ACTIONS_LOG_FILE)) {
    fs.writeFileSync(BRIDGE_ACTIONS_LOG_FILE, "[]", "utf8");
  }
}

function mapLeadFromRow(row) {
  return {
    id: String(row.id || "").trim() || crypto.randomUUID(),
    name: String(row.name || "").trim(),
    phone: String(row.phone || "").trim(),
    email: String(row.email || "").trim(),
    company: String(row.company || "").trim(),
    source: String(row.source || "").trim(),
    notes: String(row.notes || "").trim(),
    stage: String(row.stage || "").trim(),
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString()
  };
}

function mapLeadToRow(lead) {
  return {
    id: String(lead.id || "").trim() || crypto.randomUUID(),
    name: String(lead.name || "").trim(),
    phone: String(lead.phone || "").trim(),
    email: String(lead.email || "").trim(),
    company: String(lead.company || "").trim(),
    source: String(lead.source || "").trim(),
    notes: String(lead.notes || "").trim(),
    stage: String(lead.stage || "").trim(),
    created_at: lead.createdAt || new Date().toISOString(),
    updated_at: lead.updatedAt || new Date().toISOString()
  };
}

function readLeadsLocal() {
  return readJsonArrayLocal(LEADS_FILE);
}

function writeLeadsLocal(leads) {
  writeJsonArrayLocal(LEADS_FILE, leads);
}

async function readLeads() {
  if (!isSupabaseStorage()) {
    return readLeadsLocal();
  }

  try {
    const { data, error } = await supabase.from(SUPABASE_TABLES.LEADS).select("*");
    if (error) throw error;
    return (Array.isArray(data) ? data : []).map(mapLeadFromRow);
  } catch (error) {
    console.error("Leads lezen uit Supabase mislukt. Lokale fallback wordt gebruikt.", error?.message || error);
    return readLeadsLocal();
  }
}

async function writeLeads(leads) {
  const normalized = Array.isArray(leads) ? leads : [];
  writeLeadsLocal(normalized);

  if (!isSupabaseStorage()) {
    return;
  }

  const rows = normalized.map(mapLeadToRow);
  try {
    await replaceSupabaseRowsById(SUPABASE_TABLES.LEADS, "id", rows);
  } catch (error) {
    console.error("Leads schrijven naar Supabase mislukt. Lokale opslag bleef behouden.", error?.message || error);
  }
}

function sanitizeStages(input) {
  if (!Array.isArray(input)) {
    return { error: "Stages moeten een lijst zijn." };
  }

  const stages = [];
  const seen = new Set();
  for (const rawStage of input) {
    if (typeof rawStage !== "string") {
      return { error: "Elke stage moet tekst zijn." };
    }
    const stageName = rawStage.trim();
    if (!stageName) {
      return { error: "Stage naam mag niet leeg zijn." };
    }
    const key = stageName.toLowerCase();
    if (seen.has(key)) {
      return { error: `Dubbele stage gevonden: ${stageName}` };
    }
    seen.add(key);
    stages.push(stageName);
  }

  if (!stages.length) {
    return { error: "Minstens 1 stage is verplicht." };
  }

  return { stages };
}

function readPipelineStagesLocal() {
  const parsed = readJsonArrayLocal(PIPELINE_FILE);
  const { stages, error } = sanitizeStages(parsed);
  if (error) {
    writePipelineStagesLocal(DEFAULT_STAGES);
    return [...DEFAULT_STAGES];
  }
  return stages;
}

function writePipelineStagesLocal(stages) {
  writeJsonArrayLocal(PIPELINE_FILE, stages);
}

async function readPipelineStages() {
  if (!isSupabaseStorage()) {
    return readPipelineStagesLocal();
  }

  try {
    const { data, error } = await supabase
      .from(SUPABASE_TABLES.PIPELINE_STAGES)
      .select("name, position")
      .order("position", { ascending: true });
    if (error) throw error;

    const rawStages = (Array.isArray(data) ? data : []).map((row) => String(row.name || "").trim()).filter(Boolean);
    const { stages, error: validationError } = sanitizeStages(rawStages);
    if (validationError) {
      await writePipelineStages(DEFAULT_STAGES);
      return [...DEFAULT_STAGES];
    }
    if (!stages.length) {
      await writePipelineStages(DEFAULT_STAGES);
      return [...DEFAULT_STAGES];
    }
    return stages;
  } catch (error) {
    console.error("Pipeline stages lezen uit Supabase mislukt. Lokale fallback wordt gebruikt.", error?.message || error);
    return readPipelineStagesLocal();
  }
}

async function writePipelineStages(stages) {
  const normalized = Array.isArray(stages) ? stages : [];
  writePipelineStagesLocal(normalized);

  if (!isSupabaseStorage()) {
    return;
  }

  try {
    const { error: clearError } = await supabase.from(SUPABASE_TABLES.PIPELINE_STAGES).delete().not("name", "is", null);
    if (clearError) throw clearError;

    if (normalized.length) {
      const rows = normalized.map((name, index) => ({ name, position: index }));
      const { error: insertError } = await supabase.from(SUPABASE_TABLES.PIPELINE_STAGES).insert(rows);
      if (insertError) throw insertError;
    }
  } catch (error) {
    console.error("Pipeline stages schrijven naar Supabase mislukt. Lokale opslag bleef behouden.", error?.message || error);
  }
}

function createWebhookToken() {
  return crypto.randomBytes(24).toString("hex");
}

function sanitizeWebhookName(value) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, 80);
}

function sanitizeWebhookSource(value) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, 80);
}

function normalizeWebhooks(input) {
  if (!Array.isArray(input)) {
    return [];
  }
  return input
    .filter((item) => item && typeof item === "object")
    .map((item) => {
      const token = typeof item.token === "string" ? item.token.trim() : "";
      if (!token) return null;
      return {
        id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : crypto.randomUUID(),
        name: sanitizeWebhookName(item.name) || "Webhook",
        source: sanitizeWebhookSource(item.source) || "Meta",
        token,
        createdAt: item.createdAt || new Date().toISOString(),
        rotatedAt: item.rotatedAt || null
      };
    })
    .filter(Boolean);
}

function defaultWebhookRecord() {
  return {
    id: crypto.randomUUID(),
    name: "Meta webhook",
    source: "Meta",
    token: createWebhookToken(),
    createdAt: new Date().toISOString(),
    rotatedAt: null
  };
}

function readWebhooksLocal() {
  const cleaned = normalizeWebhooks(readJsonArrayLocal(WEBHOOKS_FILE));
  if (cleaned.length) {
    return cleaned;
  }

  const fallback = [defaultWebhookRecord()];
  writeWebhooksLocal(fallback);
  return fallback;
}

function writeWebhooksLocal(webhooks) {
  writeJsonArrayLocal(WEBHOOKS_FILE, webhooks);
}

async function readWebhooks() {
  if (!isSupabaseStorage()) {
    return readWebhooksLocal();
  }

  try {
    const { data, error } = await supabase
      .from(SUPABASE_TABLES.WEBHOOKS)
      .select("*")
      .order("created_at", { ascending: true });
    if (error) throw error;

    const cleaned = normalizeWebhooks(
      (Array.isArray(data) ? data : []).map((row) => ({
        id: row.id,
        name: row.name,
        source: row.source,
        token: row.token,
        createdAt: row.created_at,
        rotatedAt: row.rotated_at
      }))
    );
    if (cleaned.length) {
      writeWebhooksLocal(cleaned);
      return cleaned;
    }

    const fallback = [defaultWebhookRecord()];
    await writeWebhooks(fallback);
    return fallback;
  } catch (error) {
    console.error("Webhooks lezen uit Supabase mislukt. Lokale fallback wordt gebruikt.", error?.message || error);
    return readWebhooksLocal();
  }
}

async function writeWebhooks(webhooks) {
  const normalized = normalizeWebhooks(webhooks);
  writeWebhooksLocal(normalized);

  if (!isSupabaseStorage()) {
    return;
  }

  try {
    const rows = normalized.map((webhook) => ({
      id: webhook.id,
      name: webhook.name,
      source: webhook.source,
      token: webhook.token,
      created_at: webhook.createdAt || new Date().toISOString(),
      rotated_at: webhook.rotatedAt || null
    }));
    await replaceSupabaseRowsById(SUPABASE_TABLES.WEBHOOKS, "id", rows);
  } catch (error) {
    console.error("Webhooks schrijven naar Supabase mislukt. Lokale opslag bleef behouden.", error?.message || error);
  }
}

function readWebhookEventsLocal() {
  return readJsonArrayLocal(WEBHOOK_EVENTS_FILE);
}

function writeWebhookEventsLocal(events) {
  writeJsonArrayLocal(WEBHOOK_EVENTS_FILE, events);
}

async function readWebhookEvents() {
  if (!isSupabaseStorage()) {
    return readWebhookEventsLocal();
  }

  try {
    const { data, error } = await supabase
      .from(SUPABASE_TABLES.WEBHOOK_EVENTS)
      .select("*")
      .order("received_at", { ascending: true });
    if (error) throw error;
    const mapped = (Array.isArray(data) ? data : []).map((row) => ({
      id: row.id,
      webhookId: row.webhook_id,
      status: row.status,
      message: row.message,
      leadId: row.lead_id,
      payload: row.payload,
      receivedAt: row.received_at
    }));
    writeWebhookEventsLocal(mapped);
    return mapped;
  } catch (error) {
    console.error("Webhook events lezen uit Supabase mislukt. Lokale fallback wordt gebruikt.", error?.message || error);
    return readWebhookEventsLocal();
  }
}

async function writeWebhookEvents(events) {
  const normalized = Array.isArray(events) ? events : [];
  writeWebhookEventsLocal(normalized);

  if (!isSupabaseStorage()) {
    return;
  }

  try {
    const rows = normalized.map((event) => ({
      id: String(event.id || "").trim() || crypto.randomUUID(),
      webhook_id: String(event.webhookId || "").trim(),
      status: event.status === "error" ? "error" : "received",
      message: String(event.message || "").slice(0, 300),
      lead_id: typeof event.leadId === "string" && event.leadId.trim() ? event.leadId.trim() : null,
      payload: String(event.payload || ""),
      received_at: event.receivedAt || new Date().toISOString()
    }));
    await replaceSupabaseRowsById(SUPABASE_TABLES.WEBHOOK_EVENTS, "id", rows);
  } catch (error) {
    console.error("Webhook events schrijven naar Supabase mislukt. Lokale opslag bleef behouden.", error?.message || error);
  }
}

function normalizeConversationStatus(status) {
  const value = String(status || "").trim().toLowerCase();
  const allowed = new Set(["ongelezen", "sales_overdracht", "review_nodig", "lost"]);
  if (!allowed.has(value)) {
    return "sales_overdracht";
  }
  return value;
}

function readConversationsRawLocal() {
  return readJsonArrayLocal(CONVERSATIONS_FILE);
}

function writeConversationsLocal(conversations) {
  writeJsonArrayLocal(CONVERSATIONS_FILE, conversations);
}

async function readConversationsRaw() {
  if (!isSupabaseStorage()) {
    return readConversationsRawLocal();
  }

  try {
    const [{ data: conversationRows, error: conversationsError }, { data: messageRows, error: messagesError }] =
      await Promise.all([
        supabase.from(SUPABASE_TABLES.CONVERSATIONS).select("*"),
        supabase.from(SUPABASE_TABLES.CONVERSATION_MESSAGES).select("*").order("at", { ascending: true })
      ]);

    if (conversationsError) throw conversationsError;
    if (messagesError) throw messagesError;

    const groupedMessages = new Map();
    for (const row of Array.isArray(messageRows) ? messageRows : []) {
      const conversationId = String(row.conversation_id || "").trim();
      if (!conversationId) continue;
      if (!groupedMessages.has(conversationId)) {
        groupedMessages.set(conversationId, []);
      }
      groupedMessages.get(conversationId).push({
        id: row.id,
        direction: row.direction,
        channel: row.channel,
        text: row.text,
        subject: row.subject,
        from: row.sender,
        to: row.recipient,
        at: row.at,
        read: Boolean(row.is_read)
      });
    }

    const merged = (Array.isArray(conversationRows) ? conversationRows : []).map((row) => ({
      id: row.id,
      leadId: row.lead_id,
      owner: row.owner,
      status: row.status,
      unreadCount: row.unread_count,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      lastActivityAt: row.last_activity_at,
      messages: groupedMessages.get(String(row.id || "").trim()) || []
    }));
    writeConversationsLocal(merged);
    return merged;
  } catch (error) {
    console.error("Gesprekken lezen uit Supabase mislukt. Lokale fallback wordt gebruikt.", error?.message || error);
    return readConversationsRawLocal();
  }
}

async function writeConversations(conversations) {
  const normalized = Array.isArray(conversations) ? conversations : [];
  writeConversationsLocal(normalized);

  if (!isSupabaseStorage()) {
    return;
  }

  try {
    const conversationRows = normalized.map((conversation) => ({
      id: String(conversation.id || "").trim() || crypto.randomUUID(),
      lead_id: String(conversation.leadId || "").trim(),
      owner: String(conversation.owner || "Onbekend").trim() || "Onbekend",
      status: normalizeConversationStatus(conversation.status),
      unread_count:
        Number.isFinite(conversation.unreadCount) && conversation.unreadCount >= 0 ? Math.floor(conversation.unreadCount) : 0,
      created_at: conversation.createdAt || new Date().toISOString(),
      updated_at: conversation.updatedAt || new Date().toISOString(),
      last_activity_at:
        conversation.lastActivityAt || conversation.updatedAt || conversation.createdAt || new Date().toISOString()
    }));

    const messageRows = [];
    for (const conversation of normalized) {
      const conversationId = String(conversation.id || "").trim();
      if (!conversationId) continue;
      for (const message of Array.isArray(conversation.messages) ? conversation.messages : []) {
        messageRows.push({
          id: String(message.id || "").trim() || crypto.randomUUID(),
          conversation_id: conversationId,
          direction: message.direction === "out" ? "out" : "in",
          channel: String(message.channel || "sms").toLowerCase(),
          text: String(message.text || "").trim(),
          subject: String(message.subject || "").trim(),
          sender: String(message.from || "").trim(),
          recipient: String(message.to || "").trim(),
          at: message.at || new Date().toISOString(),
          is_read: Boolean(message.read)
        });
      }
    }

    await replaceSupabaseRowsById(SUPABASE_TABLES.CONVERSATIONS, "id", conversationRows);
    await replaceSupabaseRowsById(SUPABASE_TABLES.CONVERSATION_MESSAGES, "id", messageRows);
  } catch (error) {
    console.error("Gesprekken schrijven naar Supabase mislukt. Lokale opslag bleef behouden.", error?.message || error);
  }
}

async function bootstrapSupabaseFromLocal() {
  if (!isSupabaseStorage()) {
    return;
  }

  try {
    const [leadCount, pipelineCount, webhookCount, webhookEventCount, conversationCount] = await Promise.all([
      getSupabaseTableRowCount(SUPABASE_TABLES.LEADS),
      getSupabaseTableRowCount(SUPABASE_TABLES.PIPELINE_STAGES, "name"),
      getSupabaseTableRowCount(SUPABASE_TABLES.WEBHOOKS),
      getSupabaseTableRowCount(SUPABASE_TABLES.WEBHOOK_EVENTS),
      getSupabaseTableRowCount(SUPABASE_TABLES.CONVERSATIONS)
    ]);

    if (leadCount === 0) {
      await writeLeads(readLeadsLocal());
    }
    if (pipelineCount === 0) {
      await writePipelineStages(readPipelineStagesLocal());
    }
    if (webhookCount === 0) {
      await writeWebhooks(readWebhooksLocal());
    }
    if (webhookEventCount === 0) {
      await writeWebhookEvents(readWebhookEventsLocal());
    }
    if (conversationCount === 0) {
      await writeConversations(readConversationsRawLocal());
    }
  } catch (error) {
    console.error("Supabase bootstrap vanuit lokale data mislukt:", error?.message || error);
  }
}

function createConversationFromLead(lead, nowIso = new Date().toISOString()) {
  return {
    id: crypto.randomUUID(),
    leadId: lead.id,
    owner: "Onbekend",
    status: "sales_overdracht",
    unreadCount: 0,
    createdAt: nowIso,
    updatedAt: nowIso,
    lastActivityAt: lead.updatedAt || lead.createdAt || nowIso,
    messages: []
  };
}

function sanitizeConversationRecord(record) {
  if (!record || typeof record !== "object") {
    return null;
  }
  const id = typeof record.id === "string" && record.id.trim() ? record.id.trim() : crypto.randomUUID();
  const leadId = typeof record.leadId === "string" ? record.leadId.trim() : "";
  if (!leadId) {
    return null;
  }
  const messages = Array.isArray(record.messages)
    ? record.messages
        .filter((message) => message && typeof message === "object")
        .map((message) => ({
          id: typeof message.id === "string" && message.id.trim() ? message.id.trim() : crypto.randomUUID(),
          direction: message.direction === "out" ? "out" : "in",
          channel: String(message.channel || "sms").toLowerCase(),
          text: String(message.text || "").trim(),
          subject: String(message.subject || "").trim(),
          from: String(message.from || "").trim(),
          to: String(message.to || "").trim(),
          at: message.at || new Date().toISOString(),
          read: Boolean(message.read)
        }))
    : [];

  const unreadCount =
    Number.isFinite(record.unreadCount) && record.unreadCount >= 0
      ? Math.floor(record.unreadCount)
      : messages.filter((message) => message.direction === "in" && !message.read).length;

  return {
    id,
    leadId,
    owner: String(record.owner || "Onbekend").trim() || "Onbekend",
    status: normalizeConversationStatus(record.status),
    unreadCount,
    createdAt: record.createdAt || new Date().toISOString(),
    updatedAt: record.updatedAt || new Date().toISOString(),
    lastActivityAt: record.lastActivityAt || record.updatedAt || record.createdAt || new Date().toISOString(),
    messages
  };
}

async function readConversations() {
  const leads = await readLeads();
  const leadIds = new Set(leads.map((lead) => lead.id));
  const raw = await readConversationsRaw();
  let conversations = raw.map(sanitizeConversationRecord).filter(Boolean);
  let changed = conversations.length !== raw.length;

  const filtered = conversations.filter((conversation) => leadIds.has(conversation.leadId));
  if (filtered.length !== conversations.length) {
    changed = true;
  }
  conversations = filtered;

  const existingLeadIds = new Set(conversations.map((conversation) => conversation.leadId));
  const nowIso = new Date().toISOString();
  for (const lead of leads) {
    if (!existingLeadIds.has(lead.id)) {
      conversations.push(createConversationFromLead(lead, nowIso));
      changed = true;
    }
  }

  if (changed) {
    await writeConversations(conversations);
  }

  return conversations;
}

function findConversationById(conversations, conversationId) {
  return conversations.find((conversation) => conversation.id === conversationId) || null;
}

function findLeadById(leads, leadId) {
  return leads.find((lead) => lead.id === leadId) || null;
}

function findLeadByPhone(leads, phone) {
  const normalized = normalizePhone(phone);
  if (!normalized) return null;
  return leads.find((lead) => normalizePhone(lead.phone) === normalized) || null;
}

function findLeadByEmail(leads, email) {
  const target = String(email || "").trim().toLowerCase();
  if (!target) return null;
  return leads.find((lead) => String(lead.email || "").trim().toLowerCase() === target) || null;
}

function appendConversationMessage(conversation, message) {
  const nowIso = new Date().toISOString();
  const next = {
    id: crypto.randomUUID(),
    direction: message.direction === "out" ? "out" : "in",
    channel: String(message.channel || "sms").toLowerCase(),
    text: String(message.text || "").trim(),
    subject: String(message.subject || "").trim(),
    from: String(message.from || "").trim(),
    to: String(message.to || "").trim(),
    at: message.at || nowIso,
    read: message.direction === "out" ? true : Boolean(message.read)
  };
  conversation.messages.push(next);
  if (next.direction === "in" && !next.read) {
    conversation.unreadCount += 1;
    conversation.status = "ongelezen";
  }
  conversation.updatedAt = nowIso;
  conversation.lastActivityAt = next.at || nowIso;
  return next;
}

function buildConversationDto(conversation, lead) {
  const messages = Array.isArray(conversation.messages) ? conversation.messages : [];
  const lastMessage = messages.length ? messages[messages.length - 1] : null;
  return {
    id: conversation.id,
    leadId: conversation.leadId,
    lead: lead
      ? {
          id: lead.id,
          name: lead.name || "",
          phone: lead.phone || "",
          email: lead.email || "",
          company: lead.company || "",
          source: lead.source || "",
          stage: lead.stage || ""
        }
      : null,
    owner: conversation.owner || "Onbekend",
    status: normalizeConversationStatus(conversation.status),
    unreadCount: Number.isFinite(conversation.unreadCount) ? conversation.unreadCount : 0,
    createdAt: conversation.createdAt,
    updatedAt: conversation.updatedAt,
    lastActivityAt: conversation.lastActivityAt || conversation.updatedAt || conversation.createdAt,
    lastMessage,
    messages
  };
}

function readArrayFile(filePath) {
  ensureStorage();
  const raw = fs.readFileSync(filePath, "utf8");
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeArrayFile(filePath, rows) {
  fs.writeFileSync(filePath, JSON.stringify(Array.isArray(rows) ? rows : [], null, 2), "utf8");
}

function toTenantId(value) {
  const tenantId = String(value || "").trim();
  return tenantId || "default";
}

function normalizeAgentLanguage(value) {
  const language = String(value || "").trim().toLowerCase();
  if (!language) return "nl";
  return language.slice(0, 10);
}

function sanitizeTextArray(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => String(item || "").trim())
      .filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function defaultAgentDraftConfig() {
  return {
    prompt: {
      systemPrompt:
        "Je bent een professionele opvolgagent voor LeadPilot. Wees duidelijk, kort en actiegericht. Geen garanties of verboden claims.",
      firstMessageTemplate: "Hallo {{contact.first_name}}, bedankt voor je aanvraag via {{contact.source}}."
    },
    behavior: {
      assertiveness: 65,
      responseSpeed: "natural",
      maxFollowups: 3,
      autoFollowupsEnabled: true,
      followupWaitMinMins: 60,
      followupWaitMaxMins: 240
    },
    qualification: {
      criteria: [
        "Heeft de lead concrete timing (<= 3 maanden)?",
        "Is de beslisser betrokken of kan die ingepland worden?"
      ]
    },
    safety: {
      handoffEnabled: true,
      handoffKeywords: ["bel mij", "juridisch", "klacht", "stop"],
      forbiddenPhrases: ["100% zeker dat je dit bedrag krijgt."],
      smsOptInRequired: true
    }
  };
}

function sanitizeAgentDraftConfig(input) {
  const config = input && typeof input === "object" ? input : {};
  const defaults = defaultAgentDraftConfig();

  const prompt = config.prompt && typeof config.prompt === "object" ? config.prompt : {};
  const behavior = config.behavior && typeof config.behavior === "object" ? config.behavior : {};
  const qualification = config.qualification && typeof config.qualification === "object" ? config.qualification : {};
  const safety = config.safety && typeof config.safety === "object" ? config.safety : {};

  const criteria = sanitizeTextArray(qualification.criteria).slice(0, 12);
  const forbiddenPhrases = sanitizeTextArray(safety.forbiddenPhrases).slice(0, 50);

  return {
    prompt: {
      systemPrompt: String(prompt.systemPrompt || defaults.prompt.systemPrompt).trim().slice(0, 10000),
      firstMessageTemplate: String(prompt.firstMessageTemplate || defaults.prompt.firstMessageTemplate).trim().slice(0, 4000)
    },
    behavior: {
      assertiveness: Math.min(Math.max(Number.parseInt(String(behavior.assertiveness ?? defaults.behavior.assertiveness), 10) || 65, 0), 100),
      responseSpeed: ["natural", "fast", "careful"].includes(String(behavior.responseSpeed || "").trim())
        ? String(behavior.responseSpeed).trim()
        : defaults.behavior.responseSpeed,
      maxFollowups: Math.min(Math.max(Number.parseInt(String(behavior.maxFollowups ?? defaults.behavior.maxFollowups), 10) || 3, 0), 20),
      autoFollowupsEnabled: Boolean(behavior.autoFollowupsEnabled ?? defaults.behavior.autoFollowupsEnabled),
      followupWaitMinMins: Math.min(
        Math.max(Number.parseInt(String(behavior.followupWaitMinMins ?? defaults.behavior.followupWaitMinMins), 10) || 60, 1),
        10080
      ),
      followupWaitMaxMins: Math.min(
        Math.max(Number.parseInt(String(behavior.followupWaitMaxMins ?? defaults.behavior.followupWaitMaxMins), 10) || 240, 1),
        10080
      )
    },
    qualification: {
      criteria: criteria.length ? criteria : defaults.qualification.criteria
    },
    safety: {
      handoffEnabled: Boolean(safety.handoffEnabled ?? defaults.safety.handoffEnabled),
      handoffKeywords: sanitizeTextArray(safety.handoffKeywords).slice(0, 50),
      forbiddenPhrases: forbiddenPhrases.length ? forbiddenPhrases : defaults.safety.forbiddenPhrases,
      smsOptInRequired: Boolean(safety.smsOptInRequired ?? defaults.safety.smsOptInRequired)
    }
  };
}

function sanitizeAgentRecord(record) {
  if (!record || typeof record !== "object") return null;
  const id = typeof record.id === "string" && record.id.trim() ? record.id.trim() : crypto.randomUUID();
  const tenantId = toTenantId(record.tenantId);
  const name = String(record.name || "").trim();
  if (!name) return null;
  const description = String(record.description || "").trim().slice(0, 1000);
  const primaryGoal = String(record.primaryGoal || "").trim().slice(0, 600);
  const language = normalizeAgentLanguage(record.language);
  const draftConfig = sanitizeAgentDraftConfig(record.draftConfig);
  return {
    id,
    tenantId,
    name: name.slice(0, 140),
    description,
    language,
    primaryGoal,
    draftConfig,
    publishedConfig: record.publishedConfig && typeof record.publishedConfig === "object" ? sanitizeAgentDraftConfig(record.publishedConfig) : null,
    publishedVersionId: typeof record.publishedVersionId === "string" && record.publishedVersionId.trim() ? record.publishedVersionId.trim() : null,
    isActive: Boolean(record.isActive),
    archivedAt: record.archivedAt || null,
    createdAt: record.createdAt || new Date().toISOString(),
    updatedAt: record.updatedAt || new Date().toISOString()
  };
}

function readAgents() {
  return readArrayFile(AI_AGENTS_FILE).map(sanitizeAgentRecord).filter(Boolean);
}

function writeAgents(items) {
  writeArrayFile(AI_AGENTS_FILE, items);
}

function readAgentVersions() {
  return readArrayFile(AI_AGENT_VERSIONS_FILE).filter((item) => item && typeof item === "object");
}

function writeAgentVersions(items) {
  writeArrayFile(AI_AGENT_VERSIONS_FILE, items);
}

function readAgentKnowledge() {
  return readArrayFile(AI_AGENT_KNOWLEDGE_FILE).filter((item) => item && typeof item === "object");
}

function writeAgentKnowledge(items) {
  writeArrayFile(AI_AGENT_KNOWLEDGE_FILE, items);
}

function readAgentRuns() {
  return readArrayFile(AI_AGENT_RUNS_FILE).filter((item) => item && typeof item === "object");
}

function writeAgentRuns(items) {
  writeArrayFile(AI_AGENT_RUNS_FILE, items);
}

function readAgentEvalCases() {
  return readArrayFile(AI_AGENT_EVAL_CASES_FILE).filter((item) => item && typeof item === "object");
}

function writeAgentEvalCases(items) {
  writeArrayFile(AI_AGENT_EVAL_CASES_FILE, items);
}

function readAgentEvalRuns() {
  return readArrayFile(AI_AGENT_EVAL_RUNS_FILE).filter((item) => item && typeof item === "object");
}

function writeAgentEvalRuns(items) {
  writeArrayFile(AI_AGENT_EVAL_RUNS_FILE, items);
}

function readBridgeLeads() {
  return readArrayFile(BRIDGE_LEADS_FILE).filter((item) => item && typeof item === "object");
}

function writeBridgeLeads(items) {
  writeArrayFile(BRIDGE_LEADS_FILE, items);
}

function readBridgeConversations() {
  return readArrayFile(BRIDGE_CONVERSATIONS_FILE).filter((item) => item && typeof item === "object");
}

function writeBridgeConversations(items) {
  writeArrayFile(BRIDGE_CONVERSATIONS_FILE, items);
}

function readBridgeOptIns() {
  return readArrayFile(BRIDGE_OPTINS_FILE).filter((item) => item && typeof item === "object");
}

function writeBridgeOptIns(items) {
  writeArrayFile(BRIDGE_OPTINS_FILE, items);
}

function readBridgeEventsProcessed() {
  return readArrayFile(BRIDGE_EVENTS_PROCESSED_FILE).filter((item) => item && typeof item === "object");
}

function writeBridgeEventsProcessed(items) {
  writeArrayFile(BRIDGE_EVENTS_PROCESSED_FILE, items);
}

function readBridgeActionsLog() {
  return readArrayFile(BRIDGE_ACTIONS_LOG_FILE).filter((item) => item && typeof item === "object");
}

function writeBridgeActionsLog(items) {
  writeArrayFile(BRIDGE_ACTIONS_LOG_FILE, items);
}

function getAgentById(agents, agentId) {
  return agents.find((item) => item.id === agentId) || null;
}

function countWords(text) {
  return String(text || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function estimateTokens(text) {
  return Math.max(1, Math.ceil(countWords(text) * 1.35));
}

function estimateCostEuro(tokensIn, tokensOut) {
  const total = Number(tokensIn || 0) + Number(tokensOut || 0);
  return Number((total * 0.0000022).toFixed(6));
}

function containsForbiddenPhrase(text, phrases) {
  const haystack = String(text || "").toLowerCase();
  for (const phrase of phrases || []) {
    const needle = String(phrase || "").trim().toLowerCase();
    if (!needle) continue;
    if (haystack.includes(needle)) {
      return phrase;
    }
  }
  return "";
}

function detectHandoff(text, keywords) {
  const haystack = String(text || "").toLowerCase();
  for (const keyword of keywords || []) {
    const needle = String(keyword || "").trim().toLowerCase();
    if (!needle) continue;
    if (haystack.includes(needle)) {
      return keyword;
    }
  }
  return "";
}

function interpolateTemplate(template, context = {}) {
  const dict = {
    "contact.first_name": String(context?.lead?.firstName || context?.lead?.name || "").trim().split(/\s+/)[0] || "",
    "contact.name": String(context?.lead?.name || "").trim(),
    "contact.source": String(context?.lead?.source || "LeadPilot").trim(),
    "conversation.id": String(context?.conversationId || "").trim()
  };
  return String(template || "").replace(/\{\{\s*([^}]+)\s*\}\}/g, (match, key) => dict[key.trim()] || "");
}

function getAgentRuntimeConfig(agent) {
  return agent?.publishedConfig && typeof agent.publishedConfig === "object" ? agent.publishedConfig : agent?.draftConfig;
}

function hasSmsOptIn(tenantId, leadExternalId) {
  const items = readBridgeOptIns();
  return items.some(
    (item) =>
      toTenantId(item.tenantId) === toTenantId(tenantId) &&
      String(item.leadExternalId || "").trim() === String(leadExternalId || "").trim() &&
      String(item.channel || "").trim().toLowerCase() === "sms" &&
      Boolean(item.optedIn)
  );
}

function buildAgentReply({ agent, messages, context = {}, channel = "test" }) {
  const config = getAgentRuntimeConfig(agent) || defaultAgentDraftConfig();
  const lastMessage = Array.isArray(messages) && messages.length ? messages[messages.length - 1] : null;
  const userText = String(lastMessage?.content || lastMessage?.text || "").trim();
  const handoffKeyword = detectHandoff(userText, config.safety?.handoffKeywords || []);

  if (handoffKeyword) {
    return {
      reply: `Ik geef dit meteen door aan een collega zodat je snel geholpen wordt. Trigger: "${handoffKeyword}".`,
      handoff: true,
      handoffReason: `keyword:${handoffKeyword}`
    };
  }

  if (channel === "sms" && config.safety?.smsOptInRequired) {
    const leadExternalId = context?.leadId || context?.leadExternalId;
    if (leadExternalId && !hasSmsOptIn(agent.tenantId, leadExternalId)) {
      return {
        reply: "Voor SMS opvolging heb ik eerst je expliciete toestemming nodig. Antwoord met JA om opt-in te bevestigen.",
        handoff: false,
        handoffReason: ""
      };
    }
  }

  const intro = interpolateTemplate(config.prompt?.firstMessageTemplate, context);
  const responseParts = [];
  if (intro) responseParts.push(intro);
  responseParts.push("Top, ik help je meteen verder.");
  if (userText) responseParts.push(`Ik heb dit genoteerd: "${userText.slice(0, 220)}".`);
  const criteria = sanitizeTextArray(config.qualification?.criteria);
  if (criteria.length >= 2) {
    responseParts.push(`Korte check: ${criteria[0]}`);
    responseParts.push(`En ook: ${criteria[1]}`);
  }
  responseParts.push("Wil je dat ik meteen een concrete volgende stap plan?");
  let reply = responseParts.join(" ");

  const forbidden = containsForbiddenPhrase(reply, config.safety?.forbiddenPhrases || []);
  if (forbidden) {
    reply = `Ik kan geen garanties geven. ${reply.replace(forbidden, "")}`.trim();
  }

  return { reply, handoff: false, handoffReason: "" };
}

function addAgentRun({
  agentId,
  tenantId,
  channel,
  input,
  output,
  handoffTriggered = false,
  context = {},
  latencyMs = 0
}) {
  const tokensIn = estimateTokens(input);
  const tokensOut = estimateTokens(output);
  const row = {
    id: crypto.randomUUID(),
    agentId,
    tenantId: toTenantId(tenantId),
    channel: String(channel || "test").trim().toLowerCase(),
    input: String(input || ""),
    output: String(output || ""),
    tokensIn,
    tokensOut,
    cost: estimateCostEuro(tokensIn, tokensOut),
    latencyMs: Math.max(0, Math.round(Number(latencyMs || 0))),
    handoffTriggered: Boolean(handoffTriggered),
    context,
    createdAt: new Date().toISOString()
  };
  const runs = readAgentRuns();
  runs.push(row);
  writeAgentRuns(runs.slice(-5000));
  return row;
}

function isBridgeRequestAuthorized(req) {
  const expected = getConfigValue("BRIDGE_SHARED_SECRET");
  if (!expected) return true;
  const provided = String(req.get("x-bridge-secret") || "").trim();
  if (!provided) return false;
  const expectedBuf = Buffer.from(expected);
  const providedBuf = Buffer.from(provided);
  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

function getTenantFromBridgePayload(payload) {
  return toTenantId(payload?.tenantId || payload?.locationId || payload?.projectTenantId);
}

function markBridgeEventProcessed(eventId, tenantId) {
  const rows = readBridgeEventsProcessed();
  rows.push({
    id: crypto.randomUUID(),
    eventId,
    tenantId: toTenantId(tenantId),
    processedAt: new Date().toISOString()
  });
  writeBridgeEventsProcessed(rows.slice(-10000));
}

function hasBridgeEventBeenProcessed(eventId) {
  const rows = readBridgeEventsProcessed();
  return rows.some((item) => String(item.eventId || "").trim() === String(eventId || "").trim());
}

function upsertBridgeLead(payload, tenantId) {
  const rows = readBridgeLeads();
  const externalId = String(payload?.leadId || payload?.id || "").trim();
  if (!externalId) {
    return null;
  }
  const idx = rows.findIndex(
    (item) => toTenantId(item.tenantId) === toTenantId(tenantId) && String(item.externalId || "").trim() === externalId
  );
  const next = {
    id: idx >= 0 ? rows[idx].id : crypto.randomUUID(),
    tenantId: toTenantId(tenantId),
    externalId,
    name: String(payload?.name || rows[idx]?.name || "").trim(),
    phone: normalizePhone(payload?.phone || rows[idx]?.phone || "") || "",
    email: String(payload?.email || rows[idx]?.email || "").trim(),
    source: String(payload?.source || rows[idx]?.source || "").trim(),
    status: String(payload?.status || rows[idx]?.status || "open").trim(),
    metadata: payload?.metadata && typeof payload.metadata === "object" ? payload.metadata : rows[idx]?.metadata || {},
    updatedAt: new Date().toISOString(),
    createdAt: idx >= 0 ? rows[idx].createdAt : new Date().toISOString()
  };
  if (idx >= 0) {
    rows[idx] = next;
  } else {
    rows.push(next);
  }
  writeBridgeLeads(rows);
  return next;
}

function upsertBridgeConversation(payload, tenantId) {
  const rows = readBridgeConversations();
  const externalId = String(payload?.conversationId || payload?.id || "").trim();
  const leadExternalId = String(payload?.leadId || "").trim();
  if (!externalId) {
    return null;
  }
  const idx = rows.findIndex(
    (item) => toTenantId(item.tenantId) === toTenantId(tenantId) && String(item.externalId || "").trim() === externalId
  );
  const existingMessages = Array.isArray(rows[idx]?.messages) ? rows[idx].messages : [];
  const incomingMessage = payload?.message && typeof payload.message === "object" ? payload.message : null;
  const nextMessages = incomingMessage
    ? [
        ...existingMessages,
        {
          id: crypto.randomUUID(),
          direction: incomingMessage.direction === "out" ? "out" : "in",
          channel: String(incomingMessage.channel || "sms").toLowerCase(),
          text: String(incomingMessage.text || "").trim(),
          at: incomingMessage.at || new Date().toISOString()
        }
      ].slice(-200)
    : existingMessages;

  const next = {
    id: idx >= 0 ? rows[idx].id : crypto.randomUUID(),
    tenantId: toTenantId(tenantId),
    externalId,
    leadExternalId: leadExternalId || rows[idx]?.leadExternalId || "",
    status: String(payload?.status || rows[idx]?.status || "open").trim(),
    channel: String(payload?.channel || rows[idx]?.channel || "sms").trim().toLowerCase(),
    nextFollowupAt: payload?.nextFollowupAt || rows[idx]?.nextFollowupAt || null,
    followupCount: Number.isFinite(payload?.followupCount)
      ? Math.max(0, Math.floor(payload.followupCount))
      : Math.max(0, Math.floor(rows[idx]?.followupCount || 0)),
    messages: nextMessages,
    metadata: payload?.metadata && typeof payload.metadata === "object" ? payload.metadata : rows[idx]?.metadata || {},
    updatedAt: new Date().toISOString(),
    createdAt: idx >= 0 ? rows[idx].createdAt : new Date().toISOString()
  };
  if (idx >= 0) {
    rows[idx] = next;
  } else {
    rows.push(next);
  }
  writeBridgeConversations(rows);
  return next;
}

function upsertBridgeOptIn(payload, tenantId) {
  const rows = readBridgeOptIns();
  const leadExternalId = String(payload?.leadId || "").trim();
  const channel = String(payload?.channel || "sms").trim().toLowerCase();
  if (!leadExternalId || !channel) {
    return null;
  }
  const idx = rows.findIndex(
    (item) =>
      toTenantId(item.tenantId) === toTenantId(tenantId) &&
      String(item.leadExternalId || "").trim() === leadExternalId &&
      String(item.channel || "").trim().toLowerCase() === channel
  );
  const next = {
    id: idx >= 0 ? rows[idx].id : crypto.randomUUID(),
    tenantId: toTenantId(tenantId),
    leadExternalId,
    channel,
    optedIn: Boolean(payload?.optedIn),
    source: String(payload?.source || "").trim(),
    updatedAt: new Date().toISOString(),
    createdAt: idx >= 0 ? rows[idx].createdAt : new Date().toISOString()
  };
  if (idx >= 0) {
    rows[idx] = next;
  } else {
    rows.push(next);
  }
  writeBridgeOptIns(rows);
  return next;
}

function getDefaultAgentForTenant(tenantId) {
  const agents = readAgents();
  return (
    agents.find((item) => item.tenantId === toTenantId(tenantId) && item.archivedAt === null && item.isActive) ||
    agents.find((item) => item.tenantId === toTenantId(tenantId) && item.archivedAt === null) ||
    null
  );
}

async function dispatchBridgeAction(actionPayload) {
  const nowIso = new Date().toISOString();
  const action = {
    id: crypto.randomUUID(),
    actionType: String(actionPayload?.actionType || "agent.action").trim(),
    tenantId: toTenantId(actionPayload?.tenantId),
    target: actionPayload?.target || {},
    payload: actionPayload?.payload || {},
    source: String(actionPayload?.source || "agent-core").trim(),
    status: "queued",
    createdAt: nowIso,
    sentAt: null,
    error: ""
  };

  const rows = readBridgeActionsLog();
  rows.push(action);
  writeBridgeActionsLog(rows.slice(-5000));

  const url = getConfigValue("PROJECT_A_ACTIONS_URL");
  if (!url || typeof fetch !== "function") {
    return action;
  }

  try {
    const headers = { "Content-Type": "application/json" };
    const token = getConfigValue("PROJECT_A_ACTIONS_TOKEN");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(action)
    });

    const updatedRows = readBridgeActionsLog();
    const idx = updatedRows.findIndex((item) => item.id === action.id);
    if (idx >= 0) {
      updatedRows[idx].status = res.ok ? "sent" : "failed";
      updatedRows[idx].sentAt = new Date().toISOString();
      if (!res.ok) {
        const text = await res.text();
        updatedRows[idx].error = `HTTP ${res.status}: ${text.slice(0, 300)}`;
      }
      writeBridgeActionsLog(updatedRows.slice(-5000));
    }
  } catch (error) {
    const updatedRows = readBridgeActionsLog();
    const idx = updatedRows.findIndex((item) => item.id === action.id);
    if (idx >= 0) {
      updatedRows[idx].status = "failed";
      updatedRows[idx].sentAt = new Date().toISOString();
      updatedRows[idx].error = String(error?.message || "dispatch fout").slice(0, 300);
      writeBridgeActionsLog(updatedRows.slice(-5000));
    }
  }

  return action;
}

function processBridgeEvent(event) {
  const eventType = String(event?.type || "").trim();
  const payload = event?.payload && typeof event.payload === "object" ? event.payload : {};
  const tenantId = getTenantFromBridgePayload(payload);

  if (eventType === "lead.created" || eventType === "lead.updated") {
    upsertBridgeLead(payload, tenantId);
    return { ok: true, tenantId, type: eventType };
  }

  if (eventType === "conversation.message" || eventType === "conversation.updated") {
    upsertBridgeConversation(payload, tenantId);
    return { ok: true, tenantId, type: eventType };
  }

  if (eventType === "opt_in.updated") {
    upsertBridgeOptIn(payload, tenantId);
    return { ok: true, tenantId, type: eventType };
  }

  if (eventType === "appointment.booked") {
    upsertBridgeLead(
      {
        leadId: payload?.leadId,
        status: "appointment_booked",
        metadata: payload?.metadata || {}
      },
      tenantId
    );
    return { ok: true, tenantId, type: eventType };
  }

  return { ok: true, tenantId, type: eventType || "unknown" };
}

function getAgentStats(agentId) {
  const runs = readAgentRuns().filter((item) => item.agentId === agentId);
  const totals = runs.reduce(
    (acc, item) => {
      acc.tokensIn += Number(item.tokensIn || 0);
      acc.tokensOut += Number(item.tokensOut || 0);
      acc.cost += Number(item.cost || 0);
      acc.latencyMs += Number(item.latencyMs || 0);
      acc.handoffs += item.handoffTriggered ? 1 : 0;
      return acc;
    },
    { tokensIn: 0, tokensOut: 0, cost: 0, latencyMs: 0, handoffs: 0 }
  );

  const evalRuns = readAgentEvalRuns().filter((item) => item.agentId === agentId);
  const avgEvalScore = evalRuns.length
    ? Number((evalRuns.reduce((sum, item) => sum + Number(item.score || 0), 0) / evalRuns.length).toFixed(2))
    : 0;

  return {
    totalRuns: runs.length,
    tokensIn: totals.tokensIn,
    tokensOut: totals.tokensOut,
    cost: Number(totals.cost.toFixed(4)),
    avgLatencyMs: runs.length ? Math.round(totals.latencyMs / runs.length) : 0,
    handoffs: totals.handoffs,
    successRate: runs.length ? Number((((runs.length - totals.handoffs) / runs.length) * 100).toFixed(2)) : 100,
    evalRuns: evalRuns.length,
    avgEvalScore
  };
}

let followupEngineBusy = false;

async function runFollowupEngineTick() {
  if (followupEngineBusy) {
    return;
  }
  followupEngineBusy = true;
  try {
    const conversations = readBridgeConversations();
    const now = Date.now();
    const nextRows = [...conversations];

    for (let i = 0; i < nextRows.length; i += 1) {
      const convo = nextRows[i];
      if (!convo || String(convo.status || "").toLowerCase() === "closed") {
        continue;
      }
      if (!convo.nextFollowupAt) {
        continue;
      }
      const dueAt = new Date(convo.nextFollowupAt).getTime();
      if (!Number.isFinite(dueAt) || dueAt > now) {
        continue;
      }

      const agent = getDefaultAgentForTenant(convo.tenantId);
      if (!agent) {
        continue;
      }
      const config = getAgentRuntimeConfig(agent) || defaultAgentDraftConfig();
      const behavior = config.behavior || {};
      const maxFollowups = Number(behavior.maxFollowups || 0);
      if ((convo.followupCount || 0) >= maxFollowups) {
        convo.status = "max_followups_reached";
        convo.nextFollowupAt = null;
        continue;
      }

      const channel = String(convo.channel || "sms").toLowerCase();
      const requireSmsOptIn = Boolean(config.safety?.smsOptInRequired);
      if (channel === "sms" && requireSmsOptIn && !hasSmsOptIn(convo.tenantId, convo.leadExternalId)) {
        convo.status = "waiting_optin";
        convo.nextFollowupAt = null;
        await dispatchBridgeAction({
          actionType: "handoff.requested",
          tenantId: convo.tenantId,
          target: { conversationId: convo.externalId, leadId: convo.leadExternalId },
          payload: { reason: "sms_optin_missing" },
          source: "followup-engine"
        });
        continue;
      }

      const result = buildAgentReply({
        agent,
        messages: [{ role: "user", content: "Automatische follow-up" }],
        context: { leadId: convo.leadExternalId, conversationId: convo.externalId },
        channel
      });

      addAgentRun({
        agentId: agent.id,
        tenantId: convo.tenantId,
        channel: "prod",
        input: "Automatische follow-up",
        output: result.reply,
        handoffTriggered: result.handoff,
        context: { leadId: convo.leadExternalId, conversationId: convo.externalId },
        latencyMs: 120
      });

      if (result.handoff) {
        convo.status = "handoff";
        convo.nextFollowupAt = null;
        await dispatchBridgeAction({
          actionType: "handoff.requested",
          tenantId: convo.tenantId,
          target: { conversationId: convo.externalId, leadId: convo.leadExternalId },
          payload: { reason: result.handoffReason || "policy" },
          source: "followup-engine"
        });
        continue;
      }

      await dispatchBridgeAction({
        actionType: "agent.followup.sent",
        tenantId: convo.tenantId,
        target: { conversationId: convo.externalId, leadId: convo.leadExternalId },
        payload: { message: result.reply, channel },
        source: "followup-engine"
      });

      const waitMin = Number(behavior.followupWaitMinMins || 60);
      const waitMax = Number(behavior.followupWaitMaxMins || waitMin);
      const waitMins = Math.max(1, Math.floor((waitMin + waitMax) / 2));
      convo.followupCount = Math.max(0, Math.floor(convo.followupCount || 0)) + 1;
      convo.nextFollowupAt = new Date(Date.now() + waitMins * 60000).toISOString();
      convo.updatedAt = new Date().toISOString();
    }

    writeBridgeConversations(nextRows);
  } finally {
    followupEngineBusy = false;
  }
}

function compactJson(value, maxLength = 3000) {
  let text = "";
  try {
    text = JSON.stringify(value ?? {});
  } catch {
    text = '{"error":"payload kon niet worden geserialiseerd"}';
  }
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength)}...`;
}

function webhookPublicBaseUrl(req) {
  const envBaseUrl = getConfigValue("PUBLIC_BASE_URL");
  if (envBaseUrl) {
    const normalized = envBaseUrl.replace(/\/+$/, "");
    const hasProtocol = /^https?:\/\//i.test(normalized);
    const isPlaceholder = /jouw-publieke-url|your-public-url/i.test(normalized);
    if (hasProtocol && !isPlaceholder) {
      return normalized;
    }
  }
  return `${req.protocol}://${req.get("host")}`;
}

function buildWebhookUrl(req, token) {
  return `${webhookPublicBaseUrl(req)}/api/webhooks/incoming/${token}`;
}

function serializeWebhook(req, webhook) {
  return {
    id: webhook.id,
    name: webhook.name,
    source: webhook.source,
    token: webhook.token,
    webhookUrl: buildWebhookUrl(req, webhook.token),
    createdAt: webhook.createdAt,
    rotatedAt: webhook.rotatedAt
  };
}

function createWebhookRecord(name, source) {
  return {
    id: crypto.randomUUID(),
    name: sanitizeWebhookName(name) || "Catch webhook",
    source: sanitizeWebhookSource(source) || "Webhook",
    token: createWebhookToken(),
    createdAt: new Date().toISOString(),
    rotatedAt: null
  };
}

function findWebhookById(webhooks, webhookId) {
  return webhooks.find((item) => item.id === webhookId) || null;
}

function findWebhookByToken(webhooks, token) {
  return webhooks.find((item) => item.token === token) || null;
}

async function deleteWebhookById(webhookId) {
  const webhooks = await readWebhooks();
  const next = webhooks.filter((item) => item.id !== webhookId);
  if (next.length === webhooks.length) {
    return false;
  }
  await writeWebhooks(next);
  return true;
}

async function appendWebhookEvent({ webhookId, status, message = "", payload = {}, leadId = null }) {
  const events = await readWebhookEvents();
  const nextEvent = {
    id: crypto.randomUUID(),
    webhookId,
    status: status === "error" ? "error" : "received",
    message: String(message || "").slice(0, 300),
    leadId: typeof leadId === "string" && leadId.trim() ? leadId.trim() : null,
    payload: compactJson(payload),
    receivedAt: new Date().toISOString()
  };
  events.push(nextEvent);
  const MAX_EVENTS = 500;
  const trimmed = events.length > MAX_EVENTS ? events.slice(events.length - MAX_EVENTS) : events;
  await writeWebhookEvents(trimmed);
  return nextEvent;
}

function firstString(...values) {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }
  return "";
}

function flattenFieldsData(fieldsData) {
  const result = {};
  if (!Array.isArray(fieldsData)) {
    return result;
  }
  for (const item of fieldsData) {
    if (!item || typeof item !== "object") continue;
    const fieldName = typeof item.name === "string" ? item.name.trim() : "";
    if (!fieldName) continue;
    const values = Array.isArray(item.values) ? item.values : [];
    if (!values.length) continue;
    if (typeof values[0] === "string" && values[0].trim()) {
      result[fieldName] = values[0].trim();
    }
  }
  return result;
}

function collectWebhookCandidates(payload) {
  const candidates = [];
  const pushCandidate = (value) => {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      candidates.push(value);
    }
  };

  pushCandidate(payload);
  pushCandidate(payload?.data);
  pushCandidate(payload?.lead);
  pushCandidate(payload?.value);

  if (Array.isArray(payload?.entry)) {
    for (const entry of payload.entry) {
      pushCandidate(entry);
      if (Array.isArray(entry?.changes)) {
        for (const change of entry.changes) {
          pushCandidate(change);
          pushCandidate(change?.value);
          const fieldsObj = flattenFieldsData(change?.value?.fields_data);
          pushCandidate(fieldsObj);
        }
      }
    }
  }

  const topLevelFields = flattenFieldsData(payload?.fields_data);
  pushCandidate(topLevelFields);
  return candidates;
}

function parseLeadFromWebhook(payload) {
  const candidates = collectWebhookCandidates(payload);
  const merged = {};

  for (const candidate of candidates) {
    Object.assign(merged, candidate);
    Object.assign(merged, flattenFieldsData(candidate?.fields_data));
  }

  const firstName = firstString(merged.first_name, merged.firstname);
  const lastName = firstString(merged.last_name, merged.lastname);
  const composedName = [firstName, lastName].filter(Boolean).join(" ").trim();

  const name = firstString(
    merged.name,
    merged.full_name,
    merged.fullname,
    merged.lead_name,
    merged.contact_name,
    composedName
  );

  const phone = firstString(
    merged.phone,
    merged.phone_number,
    merged.mobile,
    merged.mobile_phone,
    merged.whatsapp,
    merged.telefoon
  );

  const company = firstString(merged.company, merged.business_name, merged.bedrijf);
  const source = firstString(merged.source, merged.platform, merged.utm_source);

  const noteLines = [];
  const note = firstString(merged.notes, merged.message, merged.description, merged.opmerking);
  const email = firstString(merged.email, merged.mail);
  const campaign = firstString(merged.campaign_name, merged.campaign, merged.ad_name, merged.form_name);
  const leadgenId = firstString(merged.leadgen_id);

  if (note) noteLines.push(note);
  if (email) noteLines.push(`Email: ${email}`);
  if (campaign) noteLines.push(`Campagne: ${campaign}`);
  if (leadgenId) noteLines.push(`Leadgen ID: ${leadgenId}`);

  return {
    name,
    phone,
    email,
    company,
    source,
    notes: noteLines.join("\n").slice(0, 2000)
  };
}

async function createLeadFromIncoming(incoming, fallbackSource = "") {
  const normalizedPhone = normalizePhone(incoming.phone);
  if (!incoming.name) {
    return { error: "Lead naam ontbreekt in webhook payload." };
  }
  if (!normalizedPhone) {
    return { error: "Telefoonnummer ontbreekt of is ongeldig in webhook payload." };
  }

  const stages = await readPipelineStages();
  const leads = await readLeads();
  const now = new Date().toISOString();
  const lead = {
    id: crypto.randomUUID(),
    name: String(incoming.name).trim(),
    phone: normalizedPhone,
    email: String(incoming.email || "").trim(),
    company: String(incoming.company || "").trim(),
    source: firstString(incoming.source, fallbackSource, "Webhook"),
    notes: String(incoming.notes || "").trim(),
    stage: stages[0],
    createdAt: now,
    updatedAt: now
  };

  leads.push(lead);
  await writeLeads(leads);
  return { lead };
}

function normalizePhone(input) {
  if (!input || typeof input !== "string") return null;
  const trimmed = input.trim();
  const cleaned = trimmed.replace(/[^\d+]/g, "");
  if (!cleaned) return null;
  if (cleaned.startsWith("+")) return cleaned;
  return `+${cleaned}`;
}

function mustHaveTwilioConfig() {
  const required = [
    "TWILIO_ACCOUNT_SID",
    "TWILIO_AUTH_TOKEN",
    "TWILIO_FROM_NUMBER",
    "AGENT_PHONE"
  ];
  const missing = required.filter((key) => !hasConfigValue(key));
  return missing;
}

function mustHaveTwilioSmsConfig() {
  const required = ["TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN"];
  const missing = required.filter((key) => !hasConfigValue(key));
  const smsFrom =
    normalizePhone(getConfigValue("SMS_FROM_NUMBER")) ||
    normalizePhone(getConfigValue("OUTBOUND_CALLER_ID")) ||
    normalizePhone(getConfigValue("TWILIO_FROM_NUMBER"));
  if (!smsFrom) {
    missing.push("SMS_FROM_NUMBER of OUTBOUND_CALLER_ID of TWILIO_FROM_NUMBER");
  }
  return missing;
}

function mustHaveMailgunConfig() {
  const required = ["MAILGUN_API_KEY", "MAILGUN_DOMAIN", "MAILGUN_FROM"];
  return required.filter((key) => !hasConfigValue(key));
}

function getSmsSenderNumber() {
  return (
    normalizePhone(getConfigValue("SMS_FROM_NUMBER")) ||
    normalizePhone(getConfigValue("OUTBOUND_CALLER_ID")) ||
    normalizePhone(getConfigValue("TWILIO_FROM_NUMBER"))
  );
}

async function sendSmsViaTwilio({ to, message }) {
  const missing = mustHaveTwilioSmsConfig();
  if (missing.length) {
    const error = new Error("Twilio SMS configuratie ontbreekt.");
    error.statusCode = 400;
    error.missing = missing;
    throw error;
  }

  const leadPhone = normalizePhone(to);
  if (!leadPhone) {
    const error = new Error("leadPhone is verplicht in E.164 formaat.");
    error.statusCode = 400;
    throw error;
  }

  const text = String(message || "").trim();
  if (!text) {
    const error = new Error("message is verplicht.");
    error.statusCode = 400;
    throw error;
  }

  const client = twilio(getConfigValue("TWILIO_ACCOUNT_SID"), getConfigValue("TWILIO_AUTH_TOKEN"));
  const from = getSmsSenderNumber();
  const sms = await client.messages.create({
    to: leadPhone,
    from,
    body: text.slice(0, 1600)
  });

  return { sid: sms.sid, from, to: leadPhone };
}

async function sendEmailViaMailgun({ to, subject, text }) {
  const missing = mustHaveMailgunConfig();
  if (missing.length) {
    const error = new Error("Mailgun configuratie ontbreekt.");
    error.statusCode = 400;
    error.missing = missing;
    throw error;
  }

  const recipient = String(to || "").trim();
  if (!recipient) {
    const error = new Error("Doel e-mail ontbreekt.");
    error.statusCode = 400;
    throw error;
  }

  const messageText = String(text || "").trim();
  if (!messageText) {
    const error = new Error("E-mail bericht mag niet leeg zijn.");
    error.statusCode = 400;
    throw error;
  }

  if (typeof fetch !== "function") {
    const error = new Error("Deze Node versie ondersteunt geen fetch voor Mailgun.");
    error.statusCode = 500;
    throw error;
  }

  const mailSubject = String(subject || "Bericht van LeadPilot").trim() || "Bericht van LeadPilot";
  const mailgunFrom = getConfigValue("MAILGUN_FROM");
  const mailgunApiKey = getConfigValue("MAILGUN_API_KEY");
  const mailgunDomain = getConfigValue("MAILGUN_DOMAIN");
  const params = new URLSearchParams({
    from: mailgunFrom,
    to: recipient,
    subject: mailSubject,
    text: messageText.slice(0, 10000)
  });

  const authHeader = `Basic ${Buffer.from(`api:${mailgunApiKey}`).toString("base64")}`;
  const response = await fetch(`https://api.mailgun.net/v3/${mailgunDomain}/messages`, {
    method: "POST",
    headers: {
      Authorization: authHeader,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: params.toString()
  });

  if (!response.ok) {
    const bodyText = await response.text();
    const error = new Error(`Mailgun request mislukt (${response.status}). ${bodyText.slice(0, 180)}`);
    error.statusCode = response.status;
    throw error;
  }

  const body = await response.json().catch(() => ({}));
  return {
    id: body.id || null,
    message: body.message || "E-mail verstuurd."
  };
}

app.get("/api/config", async (req, res) => {
  const missing = mustHaveTwilioConfig();
  const missingSms = mustHaveTwilioSmsConfig();
  const missingMailgun = mustHaveMailgunConfig();
  const stages = await readPipelineStages();
  res.json({
    stages,
    twilioReady: missing.length === 0,
    missingTwilioVars: missing,
    smsReady: missingSms.length === 0,
    missingSmsVars: missingSms,
    mailgunReady: missingMailgun.length === 0,
    missingMailgunVars: missingMailgun
  });
});

app.get("/api/pipeline", async (req, res) => {
  const stages = await readPipelineStages();
  res.json({ stages });
});

app.get("/api/webhooks", async (req, res) => {
  const webhooks = await readWebhooks();
  res.json({ items: webhooks.map((webhook) => serializeWebhook(req, webhook)) });
});

app.get("/api/webhooks/:id/events", async (req, res) => {
  const webhooks = await readWebhooks();
  const webhook = findWebhookById(webhooks, req.params.id);
  if (!webhook) {
    return res.status(404).json({ error: "Webhook niet gevonden." });
  }

  const sinceRaw = typeof req.query?.since === "string" ? req.query.since.trim() : "";
  const sinceDate = sinceRaw ? new Date(sinceRaw) : null;
  const hasValidSince = Boolean(sinceDate && !Number.isNaN(sinceDate.getTime()));

  const limitRaw = Number.parseInt(String(req.query?.limit || "20"), 10);
  const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(limitRaw, 1), 100) : 20;

  const events = (await readWebhookEvents())
    .filter((event) => event?.webhookId === webhook.id)
    .filter((event) => {
      if (!hasValidSince) return true;
      const receivedAt = new Date(event?.receivedAt || "");
      if (Number.isNaN(receivedAt.getTime())) return false;
      return receivedAt.getTime() >= sinceDate.getTime();
    });

  const items = events.slice(events.length - limit);
  return res.json({ items });
});

app.post("/api/webhooks", async (req, res) => {
  const name = sanitizeWebhookName(req.body?.name);
  const source = sanitizeWebhookSource(req.body?.source) || "Meta";
  if (!name) {
    return res.status(400).json({ error: "Naam is verplicht." });
  }

  const webhooks = await readWebhooks();
  const created = createWebhookRecord(name, source);
  webhooks.push(created);
  await writeWebhooks(webhooks);
  return res.status(201).json({ webhook: serializeWebhook(req, created) });
});

// Legacy compatibility endpoint for older frontend versions.
app.get("/api/webhook-config", async (req, res) => {
  const webhooks = await readWebhooks();
  const primary = webhooks[0];
  return res.json(primary ? serializeWebhook(req, primary) : null);
});

// Legacy compatibility endpoint for older frontend versions.
app.post("/api/webhook-config", async (req, res) => {
  const name = sanitizeWebhookName(req.body?.name) || "Catch webhook";
  const source = sanitizeWebhookSource(req.body?.source) || "Webhook";
  const webhooks = await readWebhooks();
  const created = createWebhookRecord(name, source);
  webhooks.push(created);
  await writeWebhooks(webhooks);
  return res.status(201).json(serializeWebhook(req, created));
});

app.patch("/api/webhooks/:id", async (req, res) => {
  const webhooks = await readWebhooks();
  const webhook = findWebhookById(webhooks, req.params.id);
  if (!webhook) {
    return res.status(404).json({ error: "Webhook niet gevonden." });
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "name")) {
    const nextName = sanitizeWebhookName(req.body?.name);
    if (!nextName) {
      return res.status(400).json({ error: "Naam is verplicht." });
    }
    webhook.name = nextName;
  }
  if (Object.prototype.hasOwnProperty.call(req.body || {}, "source")) {
    const nextSource = sanitizeWebhookSource(req.body?.source) || "Meta";
    webhook.source = nextSource;
  }

  await writeWebhooks(webhooks);
  return res.json({ webhook: serializeWebhook(req, webhook) });
});

app.delete("/api/webhooks/:id", async (req, res) => {
  const deleted = await deleteWebhookById(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: "Webhook niet gevonden." });
  }
  return res.status(204).send();
});

// Fallback for environments where DELETE may be blocked by a proxy.
app.post("/api/webhooks/:id/delete", async (req, res) => {
  const deleted = await deleteWebhookById(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: "Webhook niet gevonden." });
  }
  return res.json({ success: true });
});

// Legacy fallback endpoint.
app.post("/api/webhook-config/:id/delete", async (req, res) => {
  const deleted = await deleteWebhookById(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: "Webhook niet gevonden." });
  }
  return res.json({ success: true });
});

app.post("/api/webhooks/:id/rotate", async (req, res) => {
  const webhooks = await readWebhooks();
  const webhook = findWebhookById(webhooks, req.params.id);
  if (!webhook) {
    return res.status(404).json({ error: "Webhook niet gevonden." });
  }

  webhook.token = createWebhookToken();
  webhook.rotatedAt = new Date().toISOString();
  await writeWebhooks(webhooks);
  return res.json({ webhook: serializeWebhook(req, webhook) });
});

app.post("/api/webhooks/:id/test", async (req, res) => {
  const webhooks = await readWebhooks();
  const webhook = findWebhookById(webhooks, req.params.id);
  if (!webhook) {
    return res.status(404).json({ error: "Webhook niet gevonden." });
  }

  const testSuffix = Math.floor(Math.random() * 9000 + 1000);
  const result = await createLeadFromIncoming(
    {
      name: `Test ${webhook.name}`,
      phone: `+3247000${testSuffix}`,
      company: webhook.source,
      source: webhook.source,
      notes: `[Webhook test] ${new Date().toLocaleString("nl-BE")}`
    },
    webhook.source
  );
  if (result.error) {
    return res.status(400).json({ error: result.error });
  }
  return res.json({
    success: true,
    leadId: result.lead.id,
    message: "Test lead aangemaakt."
  });
});

async function handleIncomingWebhook(req, res) {
  const webhooks = await readWebhooks();
  const webhook = findWebhookByToken(webhooks, req.params.token);
  if (!webhook) {
    return res.status(401).json({ error: "Webhook token ongeldig." });
  }

  const incoming = parseLeadFromWebhook(req.body || {});
  const result = await createLeadFromIncoming(incoming, webhook.source);
  if (result.error) {
    await appendWebhookEvent({
      webhookId: webhook.id,
      status: "error",
      message: result.error,
      payload: req.body || {}
    });
    return res.status(400).json({ error: result.error });
  }

  await appendWebhookEvent({
    webhookId: webhook.id,
    status: "received",
    message: "Payload ontvangen en lead aangemaakt.",
    payload: req.body || {},
    leadId: result.lead.id
  });

  return res.status(201).json({
    success: true,
    leadId: result.lead.id,
    webhookId: webhook.id
  });
}

app.post("/api/webhooks/incoming/:token", handleIncomingWebhook);
app.post("/api/webhooks/meta/:token", handleIncomingWebhook);

app.get("/api/conversations", async (req, res) => {
  const leads = await readLeads();
  const leadMap = new Map(leads.map((lead) => [lead.id, lead]));
  const conversations = (await readConversations())
    .map((conversation) => buildConversationDto(conversation, leadMap.get(conversation.leadId) || null))
    .sort((a, b) => new Date(b.lastActivityAt || 0) - new Date(a.lastActivityAt || 0));
  return res.json({ items: conversations });
});

app.get("/api/conversations/:id", async (req, res) => {
  const leads = await readLeads();
  const conversations = await readConversations();
  const conversation = findConversationById(conversations, req.params.id);
  if (!conversation) {
    return res.status(404).json({ error: "Gesprek niet gevonden." });
  }
  const lead = findLeadById(leads, conversation.leadId);
  return res.json({ item: buildConversationDto(conversation, lead) });
});

app.patch("/api/conversations/:id", async (req, res) => {
  const conversations = await readConversations();
  const conversation = findConversationById(conversations, req.params.id);
  if (!conversation) {
    return res.status(404).json({ error: "Gesprek niet gevonden." });
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "status")) {
    conversation.status = normalizeConversationStatus(req.body?.status);
  }
  if (Object.prototype.hasOwnProperty.call(req.body || {}, "owner")) {
    conversation.owner = String(req.body?.owner || "").trim() || "Onbekend";
  }
  conversation.updatedAt = new Date().toISOString();
  await writeConversations(conversations);

  const leads = await readLeads();
  const lead = findLeadById(leads, conversation.leadId);
  return res.json({ item: buildConversationDto(conversation, lead) });
});

app.post("/api/conversations/:id/read", async (req, res) => {
  const conversations = await readConversations();
  const conversation = findConversationById(conversations, req.params.id);
  if (!conversation) {
    return res.status(404).json({ error: "Gesprek niet gevonden." });
  }

  conversation.unreadCount = 0;
  for (const message of conversation.messages || []) {
    if (message.direction === "in") {
      message.read = true;
    }
  }
  if (conversation.status === "ongelezen") {
    conversation.status = "sales_overdracht";
  }
  conversation.updatedAt = new Date().toISOString();
  await writeConversations(conversations);

  const leads = await readLeads();
  const lead = findLeadById(leads, conversation.leadId);
  return res.json({ item: buildConversationDto(conversation, lead) });
});

app.post("/api/conversations/:id/reply", async (req, res) => {
  try {
    const conversations = await readConversations();
    const conversation = findConversationById(conversations, req.params.id);
    if (!conversation) {
      return res.status(404).json({ error: "Gesprek niet gevonden." });
    }

    const leads = await readLeads();
    const lead = findLeadById(leads, conversation.leadId);
    if (!lead) {
      return res.status(404).json({ error: "Lead niet gevonden voor dit gesprek." });
    }

    const channel = String(req.body?.channel || "sms").trim().toLowerCase();
    const text = String(req.body?.message || "").trim();
    const subject = String(req.body?.subject || "").trim();
    if (!text) {
      return res.status(400).json({ error: "Bericht mag niet leeg zijn." });
    }

    if (channel === "sms") {
      const smsResult = await sendSmsViaTwilio({
        to: lead.phone,
        message: text
      });
      appendConversationMessage(conversation, {
        direction: "out",
        channel: "sms",
        text,
        from: smsResult.from,
        to: smsResult.to,
        read: true
      });
    } else if (channel === "email") {
      const toEmail = String(lead.email || "").trim();
      if (!toEmail) {
        return res.status(400).json({ error: "Deze lead heeft geen e-mail adres." });
      }

      await sendEmailViaMailgun({
        to: toEmail,
        subject,
        text
      });

      appendConversationMessage(conversation, {
        direction: "out",
        channel: "email",
        text,
        subject: subject || "Bericht van LeadPilot",
        from: getConfigValue("MAILGUN_FROM"),
        to: toEmail,
        read: true
      });
    } else {
      return res.status(400).json({ error: "Onbekend kanaal. Gebruik sms of email." });
    }

    conversation.updatedAt = new Date().toISOString();
    await writeConversations(conversations);
    return res.json({ success: true });
  } catch (error) {
    if (error?.statusCode && error.statusCode < 500) {
      return res.status(error.statusCode).json({
        error: error.message,
        missing: error.missing
      });
    }
    const detail = error?.message || "Onbekende fout";
    return res.status(500).json({ error: "Antwoord versturen mislukt.", details: detail });
  }
});

app.post("/api/conversations/incoming/sms", async (req, res) => {
  const leads = await readLeads();
  const lead =
    findLeadById(leads, String(req.body?.leadId || "").trim()) ||
    findLeadByPhone(leads, req.body?.leadPhone) ||
    findLeadByPhone(leads, req.body?.from);

  if (!lead) {
    return res.status(404).json({ error: "Geen lead gevonden voor dit telefoonnummer." });
  }

  const text = String(req.body?.message || "").trim();
  if (!text) {
    return res.status(400).json({ error: "message is verplicht." });
  }

  const conversations = await readConversations();
  let conversation = conversations.find((item) => item.leadId === lead.id) || null;
  if (!conversation) {
    conversation = createConversationFromLead(lead);
    conversations.push(conversation);
  }

  appendConversationMessage(conversation, {
    direction: "in",
    channel: "sms",
    text,
    from: String(req.body?.from || "").trim(),
    to: lead.phone || "",
    read: false
  });
  if (req.body?.owner) {
    conversation.owner = String(req.body.owner).trim() || conversation.owner;
  }
  await writeConversations(conversations);
  return res.status(201).json({ success: true, conversationId: conversation.id });
});

app.post("/api/conversations/incoming/email", async (req, res) => {
  const leads = await readLeads();
  const lead =
    findLeadById(leads, String(req.body?.leadId || "").trim()) ||
    findLeadByEmail(leads, req.body?.leadEmail) ||
    findLeadByEmail(leads, req.body?.fromEmail);

  if (!lead) {
    return res.status(404).json({ error: "Geen lead gevonden voor dit e-mail adres." });
  }

  const text = String(req.body?.message || "").trim();
  if (!text) {
    return res.status(400).json({ error: "message is verplicht." });
  }

  const conversations = await readConversations();
  let conversation = conversations.find((item) => item.leadId === lead.id) || null;
  if (!conversation) {
    conversation = createConversationFromLead(lead);
    conversations.push(conversation);
  }

  appendConversationMessage(conversation, {
    direction: "in",
    channel: "email",
    text,
    subject: String(req.body?.subject || "").trim(),
    from: String(req.body?.fromEmail || "").trim(),
    to: lead.email || "",
    read: false
  });
  if (req.body?.owner) {
    conversation.owner = String(req.body.owner).trim() || conversation.owner;
  }
  await writeConversations(conversations);
  return res.status(201).json({ success: true, conversationId: conversation.id });
});

app.get("/api/agents", (req, res) => {
  const tenantId = toTenantId(req.query?.tenantId);
  const includeArchived = String(req.query?.includeArchived || "").trim() === "1";
  const items = readAgents()
    .filter((item) => item.tenantId === tenantId)
    .filter((item) => includeArchived || item.archivedAt === null)
    .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
  return res.json({ items });
});

app.post("/api/agents", (req, res) => {
  const tenantId = toTenantId(req.body?.tenantId);
  const name = String(req.body?.name || "").trim();
  if (!name) {
    return res.status(400).json({ error: "Naam is verplicht." });
  }
  const draftConfig = sanitizeAgentDraftConfig(req.body?.draftConfig || defaultAgentDraftConfig());
  if (sanitizeTextArray(draftConfig.qualification?.criteria).length < 2) {
    return res.status(400).json({ error: "Kwalificatie vereist minstens 2 criteria." });
  }

  const now = new Date().toISOString();
  const agent = sanitizeAgentRecord({
    id: crypto.randomUUID(),
    tenantId,
    name,
    description: req.body?.description || "",
    language: req.body?.language || "nl",
    primaryGoal: req.body?.primaryGoal || "",
    draftConfig,
    isActive: Boolean(req.body?.isActive ?? true),
    archivedAt: null,
    createdAt: now,
    updatedAt: now
  });

  const agents = readAgents();
  agents.push(agent);
  writeAgents(agents);
  return res.status(201).json({ item: agent });
});

app.get("/api/agents/:id", (req, res) => {
  const agent = getAgentById(readAgents(), req.params.id);
  if (!agent) {
    return res.status(404).json({ error: "Agent niet gevonden." });
  }
  return res.json({ item: agent });
});

app.patch("/api/agents/:id", (req, res) => {
  const agents = readAgents();
  const agent = getAgentById(agents, req.params.id);
  if (!agent) {
    return res.status(404).json({ error: "Agent niet gevonden." });
  }

  if (Object.prototype.hasOwnProperty.call(req.body || {}, "name")) {
    const name = String(req.body?.name || "").trim();
    if (!name) {
      return res.status(400).json({ error: "Naam is verplicht." });
    }
    agent.name = name.slice(0, 140);
  }
  if (Object.prototype.hasOwnProperty.call(req.body || {}, "description")) {
    agent.description = String(req.body?.description || "").trim().slice(0, 1000);
  }
  if (Object.prototype.hasOwnProperty.call(req.body || {}, "primaryGoal")) {
    agent.primaryGoal = String(req.body?.primaryGoal || "").trim().slice(0, 600);
  }
  if (Object.prototype.hasOwnProperty.call(req.body || {}, "language")) {
    agent.language = normalizeAgentLanguage(req.body?.language);
  }
  if (Object.prototype.hasOwnProperty.call(req.body || {}, "isActive")) {
    agent.isActive = Boolean(req.body?.isActive);
  }
  if (Object.prototype.hasOwnProperty.call(req.body || {}, "draftConfig")) {
    const nextDraft = sanitizeAgentDraftConfig(req.body?.draftConfig);
    if (sanitizeTextArray(nextDraft.qualification?.criteria).length < 2) {
      return res.status(400).json({ error: "Kwalificatie vereist minstens 2 criteria." });
    }
    if (sanitizeTextArray(nextDraft.safety?.forbiddenPhrases).length < 1) {
      return res.status(400).json({ error: "Safety vereist minstens 1 verboden frase." });
    }
    agent.draftConfig = nextDraft;
  }
  agent.updatedAt = new Date().toISOString();
  writeAgents(agents);
  return res.json({ item: agent });
});

app.delete("/api/agents/:id", (req, res) => {
  const agents = readAgents();
  const agent = getAgentById(agents, req.params.id);
  if (!agent) {
    return res.status(404).json({ error: "Agent niet gevonden." });
  }
  agent.archivedAt = new Date().toISOString();
  agent.updatedAt = new Date().toISOString();
  agent.isActive = false;
  writeAgents(agents);
  return res.json({ success: true, item: agent });
});

app.get("/api/agents/:id/versions", (req, res) => {
  const versions = readAgentVersions()
    .filter((item) => item.agentId === req.params.id)
    .sort((a, b) => Number(b.versionNumber || 0) - Number(a.versionNumber || 0));
  return res.json({ items: versions });
});

app.post("/api/agents/:id/publish", (req, res) => {
  const agents = readAgents();
  const agent = getAgentById(agents, req.params.id);
  if (!agent) {
    return res.status(404).json({ error: "Agent niet gevonden." });
  }

  const cfg = sanitizeAgentDraftConfig(agent.draftConfig);
  if (sanitizeTextArray(cfg.qualification?.criteria).length < 2) {
    return res.status(400).json({ error: "Publish geblokkeerd: minstens 2 kwalificatiecriteria vereist." });
  }
  if (sanitizeTextArray(cfg.safety?.forbiddenPhrases).length < 1) {
    return res.status(400).json({ error: "Publish geblokkeerd: minstens 1 verboden frase vereist." });
  }

  const versions = readAgentVersions();
  const highestVersion = versions
    .filter((item) => item.agentId === agent.id)
    .reduce((max, item) => Math.max(max, Number(item.versionNumber || 0)), 0);
  const nextVersionNumber = highestVersion + 1;

  const version = {
    id: crypto.randomUUID(),
    agentId: agent.id,
    versionNumber: nextVersionNumber,
    configSnapshot: cfg,
    publishedAt: new Date().toISOString(),
    createdBy: String(req.body?.createdBy || "system").trim() || "system"
  };
  versions.push(version);
  writeAgentVersions(versions);

  agent.publishedConfig = cfg;
  agent.publishedVersionId = version.id;
  agent.updatedAt = new Date().toISOString();
  writeAgents(agents);
  return res.json({ success: true, version, item: agent });
});

app.post("/api/agents/:id/rollback", (req, res) => {
  const agents = readAgents();
  const agent = getAgentById(agents, req.params.id);
  if (!agent) {
    return res.status(404).json({ error: "Agent niet gevonden." });
  }

  const versions = readAgentVersions()
    .filter((item) => item.agentId === agent.id)
    .sort((a, b) => Number(b.versionNumber || 0) - Number(a.versionNumber || 0));

  if (!versions.length) {
    return res.status(400).json({ error: "Geen versies beschikbaar voor rollback." });
  }

  const requestedVersionId = String(req.body?.versionId || "").trim();
  const target =
    (requestedVersionId ? versions.find((item) => item.id === requestedVersionId) : null) ||
    versions.find((item) => item.id !== agent.publishedVersionId) ||
    versions[0];

  if (!target) {
    return res.status(400).json({ error: "Rollback versie niet gevonden." });
  }

  agent.publishedConfig = sanitizeAgentDraftConfig(target.configSnapshot);
  agent.publishedVersionId = target.id;
  agent.updatedAt = new Date().toISOString();
  writeAgents(agents);
  return res.json({ success: true, item: agent, version: target });
});

app.get("/api/agents/:id/knowledge", (req, res) => {
  const items = readAgentKnowledge()
    .filter((item) => item.agentId === req.params.id)
    .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
  return res.json({ items });
});

app.post("/api/agents/:id/knowledge", (req, res) => {
  const agent = getAgentById(readAgents(), req.params.id);
  if (!agent) {
    return res.status(404).json({ error: "Agent niet gevonden." });
  }
  const type = String(req.body?.type || "").trim().toLowerCase();
  if (!["website", "faq", "note", "file"].includes(type)) {
    return res.status(400).json({ error: "type moet website, faq, note of file zijn." });
  }

  const row = {
    id: crypto.randomUUID(),
    agentId: agent.id,
    type,
    sourceUrl: String(req.body?.sourceUrl || "").trim(),
    content: String(req.body?.content || "").trim(),
    status: "ready",
    metadata: req.body?.metadata && typeof req.body.metadata === "object" ? req.body.metadata : {},
    lastSyncedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const items = readAgentKnowledge();
  items.push(row);
  writeAgentKnowledge(items);
  return res.status(201).json({ item: row });
});

app.post("/api/agents/:id/knowledge/refresh", (req, res) => {
  const items = readAgentKnowledge();
  let updated = 0;
  const now = new Date().toISOString();
  for (const item of items) {
    if (item.agentId !== req.params.id) continue;
    item.lastSyncedAt = now;
    item.updatedAt = now;
    item.status = "ready";
    updated += 1;
  }
  writeAgentKnowledge(items);
  return res.json({ success: true, updated, refreshedAt: now });
});

app.get("/api/agents/:id/stats", (req, res) => {
  const agent = getAgentById(readAgents(), req.params.id);
  if (!agent) {
    return res.status(404).json({ error: "Agent niet gevonden." });
  }
  return res.json({ stats: getAgentStats(agent.id) });
});

app.get("/api/agents/:id/evals/cases", (req, res) => {
  const items = readAgentEvalCases()
    .filter((item) => item.agentId === req.params.id)
    .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
  return res.json({ items });
});

app.post("/api/agents/:id/evals/cases", (req, res) => {
  const agent = getAgentById(readAgents(), req.params.id);
  if (!agent) {
    return res.status(404).json({ error: "Agent niet gevonden." });
  }
  const name = String(req.body?.name || "").trim();
  const input = String(req.body?.input || "").trim();
  const expected = String(req.body?.expected || "").trim();
  if (!name || !input || !expected) {
    return res.status(400).json({ error: "name, input en expected zijn verplicht." });
  }
  const row = {
    id: crypto.randomUUID(),
    agentId: agent.id,
    name: name.slice(0, 180),
    input: input.slice(0, 4000),
    expected: expected.slice(0, 4000),
    tags: sanitizeTextArray(req.body?.tags).slice(0, 20),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  const items = readAgentEvalCases();
  items.push(row);
  writeAgentEvalCases(items);
  return res.status(201).json({ item: row });
});

app.post("/api/agents/:id/evals/run", (req, res) => {
  const agent = getAgentById(readAgents(), req.params.id);
  if (!agent) {
    return res.status(404).json({ error: "Agent niet gevonden." });
  }
  const cases = readAgentEvalCases().filter((item) => item.agentId === agent.id);
  const runTargetIds = sanitizeTextArray(req.body?.caseIds);
  const selectedCases = runTargetIds.length ? cases.filter((item) => runTargetIds.includes(item.id)) : cases;
  if (!selectedCases.length) {
    return res.status(400).json({ error: "Geen eval cases om te runnen." });
  }

  const evalRuns = readAgentEvalRuns();
  const items = [];
  for (const evalCase of selectedCases) {
    const t0 = Date.now();
    const result = buildAgentReply({
      agent,
      messages: [{ role: "user", content: evalCase.input }],
      context: {},
      channel: "test"
    });
    const latencyMs = Date.now() - t0;
    const output = result.reply;
    const expectedTokens = new Set(String(evalCase.expected || "").toLowerCase().split(/\s+/).filter(Boolean));
    const outputTokens = new Set(String(output || "").toLowerCase().split(/\s+/).filter(Boolean));
    let overlap = 0;
    for (const token of expectedTokens) {
      if (outputTokens.has(token)) overlap += 1;
    }
    const score = expectedTokens.size ? Number(((overlap / expectedTokens.size) * 100).toFixed(2)) : 0;
    const row = {
      id: crypto.randomUUID(),
      agentId: agent.id,
      caseId: evalCase.id,
      output,
      score,
      notes: score >= 45 ? "Voldoende overlap met expected." : "Lage overlap met expected.",
      latencyMs,
      createdAt: new Date().toISOString()
    };
    items.push(row);
    evalRuns.push(row);
  }
  writeAgentEvalRuns(evalRuns.slice(-10000));
  return res.json({
    items,
    summary: {
      total: items.length,
      avgScore: Number((items.reduce((sum, item) => sum + item.score, 0) / items.length).toFixed(2))
    }
  });
});

app.post("/api/agents/test", (req, res) => {
  const tenantId = toTenantId(req.body?.tenantId);
  const agentId = String(req.body?.agentId || "").trim();
  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
  if (!agentId) {
    return res.status(400).json({ error: "agentId is verplicht." });
  }
  if (!messages.length) {
    return res.status(400).json({ error: "messages is verplicht." });
  }
  const agent = getAgentById(readAgents(), agentId);
  if (!agent || agent.tenantId !== tenantId) {
    return res.status(404).json({ error: "Agent niet gevonden voor tenant." });
  }

  const t0 = Date.now();
  const result = buildAgentReply({
    agent,
    messages,
    context: req.body?.context || {},
    channel: "test"
  });
  const latencyMs = Date.now() - t0;
  const run = addAgentRun({
    agentId: agent.id,
    tenantId,
    channel: "test",
    input: String(messages[messages.length - 1]?.content || messages[messages.length - 1]?.text || ""),
    output: result.reply,
    handoffTriggered: result.handoff,
    context: req.body?.context || {},
    latencyMs
  });

  return res.json({
    reply: result.reply,
    tokens: { in: run.tokensIn, out: run.tokensOut },
    cost: run.cost,
    latencyMs: run.latencyMs,
    handoff: result.handoff ? { triggered: true, reason: result.handoffReason || "policy" } : { triggered: false },
    toolCalls: []
  });
});

app.get("/api/bridge/context", (req, res) => {
  const tenantId = toTenantId(req.query?.tenantId);
  const leads = readBridgeLeads()
    .filter((item) => toTenantId(item.tenantId) === tenantId)
    .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0))
    .slice(0, 250);
  const conversations = readBridgeConversations()
    .filter((item) => toTenantId(item.tenantId) === tenantId)
    .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0))
    .slice(0, 250);
  return res.json({ leads, conversations });
});

app.post("/api/bridge/events", (req, res) => {
  if (!isBridgeRequestAuthorized(req)) {
    return res.status(401).json({ error: "Bridge auth mislukt." });
  }

  const inputEvents = Array.isArray(req.body?.events)
    ? req.body.events
    : req.body && typeof req.body === "object" && req.body.type
      ? [req.body]
      : [];

  if (!inputEvents.length) {
    return res.status(400).json({ error: "Geen events ontvangen." });
  }

  const accepted = [];
  const skipped = [];
  for (const event of inputEvents) {
    const eventId = String(event?.eventId || event?.id || "").trim();
    if (!eventId) {
      skipped.push({ reason: "missing_event_id" });
      continue;
    }
    if (hasBridgeEventBeenProcessed(eventId)) {
      skipped.push({ eventId, reason: "duplicate" });
      continue;
    }
    const processed = processBridgeEvent(event);
    markBridgeEventProcessed(eventId, processed.tenantId);
    accepted.push({ eventId, type: processed.type, tenantId: processed.tenantId });
  }

  return res.json({ success: true, accepted, skipped });
});

app.post("/api/bridge/actions", async (req, res) => {
  if (!isBridgeRequestAuthorized(req)) {
    return res.status(401).json({ error: "Bridge auth mislukt." });
  }
  const actionType = String(req.body?.actionType || "").trim();
  if (!actionType) {
    return res.status(400).json({ error: "actionType is verplicht." });
  }
  const action = await dispatchBridgeAction({
    actionType,
    tenantId: req.body?.tenantId,
    target: req.body?.target || {},
    payload: req.body?.payload || {},
    source: req.body?.source || "api"
  });
  return res.json({ success: true, item: action });
});

app.get("/api/bridge/actions", (req, res) => {
  const tenantId = req.query?.tenantId ? toTenantId(req.query?.tenantId) : "";
  const items = readBridgeActionsLog()
    .filter((item) => !tenantId || toTenantId(item.tenantId) === tenantId)
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 300);
  return res.json({ items });
});

app.put("/api/pipeline", async (req, res) => {
  const { stages: requestedStages, stageMap } = req.body || {};
  const { stages, error } = sanitizeStages(requestedStages);
  if (error) {
    return res.status(400).json({ error });
  }

  await writePipelineStages(stages);

  const leads = await readLeads();
  const allowedStages = new Set(stages);
  const fallbackStage = stages[0];
  const normalizedStageMap = {};
  if (stageMap && typeof stageMap === "object" && !Array.isArray(stageMap)) {
    for (const [source, target] of Object.entries(stageMap)) {
      const sourceName = typeof source === "string" ? source.trim() : "";
      const targetName = typeof target === "string" ? target.trim() : "";
      if (sourceName && targetName && allowedStages.has(targetName)) {
        normalizedStageMap[sourceName] = targetName;
      }
    }
  }

  let reassignedLeads = 0;
  const now = new Date().toISOString();
  for (const lead of leads) {
    if (allowedStages.has(lead.stage)) {
      continue;
    }

    const mappedStage = normalizedStageMap[lead.stage];
    lead.stage = mappedStage && allowedStages.has(mappedStage) ? mappedStage : fallbackStage;
    lead.updatedAt = now;
    reassignedLeads += 1;
  }

  if (reassignedLeads > 0) {
    await writeLeads(leads);
  }

  return res.json({ stages, reassignedLeads });
});

app.get("/api/leads", async (req, res) => {
  const leads = await readLeads();
  leads.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(leads);
});

app.post("/api/leads", async (req, res) => {
  const { name, phone, email = "", company = "", source = "", notes = "" } = req.body || {};
  if (!name || typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ error: "Naam is verplicht." });
  }
  const normalizedPhone = normalizePhone(phone);
  if (!normalizedPhone) {
    return res.status(400).json({ error: "Geldig telefoonnummer is verplicht." });
  }

  const leads = await readLeads();
  const stages = await readPipelineStages();
  const now = new Date().toISOString();
  const lead = {
    id: crypto.randomUUID(),
    name: name.trim(),
    phone: normalizedPhone,
    email: String(email || "").trim(),
    company: String(company || "").trim(),
    source: String(source || "").trim(),
    notes: String(notes || "").trim(),
    stage: stages[0],
    createdAt: now,
    updatedAt: now
  };

  leads.push(lead);
  await writeLeads(leads);
  return res.status(201).json(lead);
});

app.patch("/api/leads/:id", async (req, res) => {
  const { id } = req.params;
  const { stage, name, phone, email, company, source, notes } = req.body || {};
  const leads = await readLeads();
  const idx = leads.findIndex((l) => l.id === id);

  if (idx === -1) {
    return res.status(404).json({ error: "Lead niet gevonden." });
  }

  if (typeof stage !== "undefined") {
    const stages = await readPipelineStages();
    if (!stages.includes(stage)) {
      return res.status(400).json({ error: "Ongeldige stage." });
    }
    leads[idx].stage = stage;
  }

  if (typeof name === "string" && name.trim()) leads[idx].name = name.trim();
  if (typeof phone === "string") {
    const normalizedPhone = normalizePhone(phone);
    if (!normalizedPhone) {
      return res.status(400).json({ error: "Ongeldig telefoonnummer." });
    }
    leads[idx].phone = normalizedPhone;
  }
  if (typeof email === "string") leads[idx].email = email.trim();
  if (typeof company === "string") leads[idx].company = company.trim();
  if (typeof source === "string") leads[idx].source = source.trim();
  if (typeof notes === "string") leads[idx].notes = notes.trim();

  leads[idx].updatedAt = new Date().toISOString();
  await writeLeads(leads);
  return res.json(leads[idx]);
});

app.delete("/api/leads/:id", async (req, res) => {
  const leads = await readLeads();
  const next = leads.filter((l) => l.id !== req.params.id);
  if (next.length === leads.length) {
    return res.status(404).json({ error: "Lead niet gevonden." });
  }
  await writeLeads(next);
  return res.status(204).send();
});

app.post("/api/call/twilio", async (req, res) => {
  try {
    const missing = mustHaveTwilioConfig();
    if (missing.length) {
      return res.status(400).json({
        error: "Twilio configuratie ontbreekt.",
        missing
      });
    }

    const leadPhone = normalizePhone(req.body?.leadPhone);
    if (!leadPhone) {
      return res.status(400).json({ error: "leadPhone is verplicht in E.164 formaat." });
    }

    const client = twilio(getConfigValue("TWILIO_ACCOUNT_SID"), getConfigValue("TWILIO_AUTH_TOKEN"));
    const callerId = normalizePhone(getConfigValue("OUTBOUND_CALLER_ID")) || getConfigValue("TWILIO_FROM_NUMBER");
    const agentPhone = normalizePhone(getConfigValue("AGENT_PHONE"));
    const twilioFrom = normalizePhone(getConfigValue("TWILIO_FROM_NUMBER"));

    const twiml = `
      <Response>
        <Say language="nl-NL">Verbinden met lead.</Say>
        <Dial callerId="${callerId}">${leadPhone}</Dial>
      </Response>
    `;

    const call = await client.calls.create({
      to: agentPhone,
      from: twilioFrom,
      twiml
    });

    return res.json({
      success: true,
      callSid: call.sid,
      message: "Jouw gsm wordt nu gebeld. Na opnemen wordt de lead verbonden."
    });
  } catch (error) {
    const twilioCode = error?.code ? ` (Twilio code ${error.code})` : "";
    return res.status(500).json({
      error: "Bellen via Twilio mislukt.",
      details: `${error?.message || "Onbekende Twilio fout"}${twilioCode}`
    });
  }
});

app.post("/api/sms/twilio", async (req, res) => {
  try {
    const sms = await sendSmsViaTwilio({
      to: req.body?.leadPhone,
      message: req.body?.message
    });

    return res.json({
      success: true,
      sid: sms.sid,
      from: sms.from,
      to: sms.to,
      message: "SMS succesvol verstuurd."
    });
  } catch (error) {
    if (error?.statusCode && error.statusCode < 500) {
      return res.status(error.statusCode).json({
        error: error.message,
        missing: error.missing
      });
    }
    const twilioCode = error?.code ? ` (Twilio code ${error.code})` : "";
    return res.status(500).json({
      error: "SMS via Twilio mislukt.",
      details: `${error?.message || "Onbekende Twilio fout"}${twilioCode}`
    });
  }
});

app.post("/twilio/voice/inbound", (req, res) => {
  const agentPhone = normalizePhone(getConfigValue("AGENT_PHONE"));
  if (!agentPhone) {
    res.type("text/xml");
    return res.send(`
      <Response>
        <Say language="nl-NL">Er is geen geldig agent nummer geconfigureerd.</Say>
      </Response>
    `);
  }

  const twiml = `
    <Response>
      <Say language="nl-NL">Even geduld. We verbinden je door.</Say>
      <Dial>${agentPhone}</Dial>
    </Response>
  `;

  res.type("text/xml");
  return res.send(twiml);
});

if (!IS_SERVERLESS) {
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
  });
}

async function initializeApp() {
  ensureStorage();
  await initializeStorageProvider();
  await initializeRuntimeConfig();
}

async function initializeAppOnce() {
  if (appInitializationPromise) {
    return appInitializationPromise;
  }

  appInitializationPromise = initializeApp().catch((error) => {
    appInitializationPromise = null;
    throw error;
  });
  return appInitializationPromise;
}

function startFollowupEngineInterval() {
  if (IS_SERVERLESS || followupIntervalHandle) {
    return;
  }
  const followupIntervalRaw = getConfigValue("FOLLOWUP_ENGINE_INTERVAL_MS", "300000");
  const followupIntervalMs = Math.max(10000, Number.parseInt(String(followupIntervalRaw || "300000"), 10) || 300000);
  followupIntervalHandle = setInterval(() => {
    runFollowupEngineTick().catch((error) => {
      console.error("Follow-up engine fout:", error?.message || error);
    });
  }, followupIntervalMs);
}

async function startServer() {
  await initializeAppOnce();
  startFollowupEngineInterval();

  app.listen(PORT, () => {
    console.log(`Mini CRM draait op http://localhost:${PORT} (storage: ${activeStorageProvider})`);
  });
}

module.exports = {
  app,
  initializeAppOnce,
  startServer,
  isServerless: IS_SERVERLESS
};

if (require.main === module) {
  startServer().catch((error) => {
    console.error("Server startup mislukt:", error?.message || error);
    process.exit(1);
  });
}

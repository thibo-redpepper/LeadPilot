#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const { createClient } = require("@supabase/supabase-js");

dotenv.config();

const ROOT = path.join(__dirname, "..");
const DATA_DIR = path.join(ROOT, "data");
const SUPABASE_URL = String(process.env.SUPABASE_URL || "").trim();
const SUPABASE_SERVICE_ROLE_KEY = String(process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("SUPABASE_URL en SUPABASE_SERVICE_ROLE_KEY zijn verplicht.");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false }
});

function readJsonArray(fileName) {
  const filePath = path.join(DATA_DIR, fileName);
  if (!fs.existsSync(filePath)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function replaceById(table, idColumn, rows) {
  const normalized = Array.isArray(rows) ? rows : [];
  if (!normalized.length) {
    const { error } = await supabase.from(table).delete().not(idColumn, "is", null);
    if (error) throw error;
    return;
  }

  const { error: upsertError } = await supabase.from(table).upsert(normalized, { onConflict: idColumn });
  if (upsertError) throw upsertError;

  const ids = normalized
    .map((row) => String(row[idColumn] || "").trim())
    .filter(Boolean)
    .map((value) => `"${value.replace(/"/g, '\\"')}"`);

  const inFilter = `(${ids.join(",")})`;
  const { error: deleteError } = await supabase.from(table).delete().not(idColumn, "in", inFilter);
  if (deleteError) throw deleteError;
}

async function replacePipelineStages(stages) {
  const { error: clearError } = await supabase.from("pipeline_stages").delete().not("name", "is", null);
  if (clearError) throw clearError;

  if (!stages.length) return;

  const rows = stages.map((name, position) => ({ name: String(name || "").trim(), position }));
  const filtered = rows.filter((row) => row.name);
  if (!filtered.length) return;

  const { error: insertError } = await supabase.from("pipeline_stages").insert(filtered);
  if (insertError) throw insertError;
}

async function run() {
  const leads = readJsonArray("leads.json").map((lead) => ({
    id: lead.id,
    name: String(lead.name || "").trim(),
    phone: String(lead.phone || "").trim(),
    email: String(lead.email || "").trim(),
    company: String(lead.company || "").trim(),
    source: String(lead.source || "").trim(),
    notes: String(lead.notes || "").trim(),
    stage: String(lead.stage || "Leads").trim() || "Leads",
    created_at: lead.createdAt || new Date().toISOString(),
    updated_at: lead.updatedAt || new Date().toISOString()
  })).filter((lead) => lead.id && lead.name && lead.phone);

  const pipelineStages = readJsonArray("pipeline.json")
    .map((stage) => String(stage || "").trim())
    .filter(Boolean);

  const webhooks = readJsonArray("webhooks.json").map((item) => ({
    id: item.id,
    name: String(item.name || "Webhook").trim() || "Webhook",
    source: String(item.source || "Meta").trim() || "Meta",
    token: String(item.token || "").trim(),
    created_at: item.createdAt || new Date().toISOString(),
    rotated_at: item.rotatedAt || null
  })).filter((webhook) => webhook.id && webhook.token);

  const webhookEvents = readJsonArray("webhook-events.json").map((event) => ({
    id: event.id,
    webhook_id: event.webhookId,
    status: event.status === "error" ? "error" : "received",
    message: String(event.message || "").slice(0, 300),
    lead_id: typeof event.leadId === "string" && event.leadId.trim() ? event.leadId.trim() : null,
    payload: String(event.payload || ""),
    received_at: event.receivedAt || new Date().toISOString()
  })).filter((event) => event.id && event.webhook_id);

  const conversationsRaw = readJsonArray("conversations.json");
  const conversations = [];
  const messages = [];

  for (const convo of conversationsRaw) {
    if (!convo || typeof convo !== "object") continue;
    const conversationId = String(convo.id || "").trim();
    const leadId = String(convo.leadId || "").trim();
    if (!conversationId || !leadId) continue;

    conversations.push({
      id: conversationId,
      lead_id: leadId,
      owner: String(convo.owner || "Onbekend").trim() || "Onbekend",
      status: ["ongelezen", "sales_overdracht", "review_nodig", "lost"].includes(String(convo.status || "").trim().toLowerCase())
        ? String(convo.status).trim().toLowerCase()
        : "sales_overdracht",
      unread_count: Number.isFinite(convo.unreadCount) && convo.unreadCount >= 0 ? Math.floor(convo.unreadCount) : 0,
      created_at: convo.createdAt || new Date().toISOString(),
      updated_at: convo.updatedAt || new Date().toISOString(),
      last_activity_at: convo.lastActivityAt || convo.updatedAt || convo.createdAt || new Date().toISOString()
    });

    const convoMessages = Array.isArray(convo.messages) ? convo.messages : [];
    for (const message of convoMessages) {
      if (!message || typeof message !== "object") continue;
      const messageId = String(message.id || "").trim();
      if (!messageId) continue;
      messages.push({
        id: messageId,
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

  await replaceById("leads", "id", leads);
  await replacePipelineStages(pipelineStages);
  await replaceById("webhooks", "id", webhooks);
  await replaceById("webhook_events", "id", webhookEvents);
  await replaceById("conversations", "id", conversations);
  await replaceById("conversation_messages", "id", messages);

  console.log("Migratie voltooid:");
  console.log(`- leads: ${leads.length}`);
  console.log(`- pipeline stages: ${pipelineStages.length}`);
  console.log(`- webhooks: ${webhooks.length}`);
  console.log(`- webhook events: ${webhookEvents.length}`);
  console.log(`- conversations: ${conversations.length}`);
  console.log(`- messages: ${messages.length}`);
}

run().catch((error) => {
  console.error("Migratie mislukt:", error?.message || error);
  process.exit(1);
});

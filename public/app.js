const board = document.getElementById("board");
const form = document.getElementById("lead-form");
const statusEl = document.getElementById("status");
const twilioWarningEl = document.getElementById("twilio-warning");
const cardTemplate = document.getElementById("lead-card-template");
const openCallResultBtn = document.getElementById("open-call-result");
const callResultModal = document.getElementById("call-result-modal");
const callResultSubtitle = document.getElementById("call-result-subtitle");
const closeCallResultBtn = document.getElementById("close-call-result");
const outcomeButtons = Array.from(document.querySelectorAll("[data-outcome]"));
const sidebarTabs = Array.from(document.querySelectorAll(".sidebar-tab"));
const views = Array.from(document.querySelectorAll(".view"));
const pipelineListEl = document.getElementById("pipeline-list");
const pipelineStatusEl = document.getElementById("pipeline-status");
const addStageBtn = document.getElementById("add-stage-btn");
const savePipelineBtn = document.getElementById("save-pipeline-btn");
const pipelineCrmBoardEl = document.getElementById("pipeline-crm-board");
const addPipelineDealBtn = document.getElementById("add-pipeline-deal");
const togglePipelineSettingsBtn = document.getElementById("toggle-pipeline-settings");
const pipelineSettingsPanelEl = document.getElementById("pipeline-settings-panel");
const leadsTableBodyEl = document.getElementById("leads-table-body");
const leadsSearchInput = document.getElementById("leads-search");
const leadsTotalEl = document.getElementById("leads-total");
const leadsTabStatusEl = document.getElementById("leads-tab-status");
const conversationTabs = Array.from(document.querySelectorAll("[data-conversation-tab]"));
const conversationSearchInput = document.getElementById("conversation-search");
const conversationOwnerFilter = document.getElementById("conversation-owner-filter");
const conversationStatusFilter = document.getElementById("conversation-status-filter");
const conversationListEl = document.getElementById("conversation-list");
const conversationEmptyEl = document.getElementById("conversation-empty");
const conversationThreadEl = document.getElementById("conversation-thread");
const conversationThreadTitleEl = document.getElementById("conversation-thread-title");
const conversationThreadMetaEl = document.getElementById("conversation-thread-meta");
const conversationThreadStatusEl = document.getElementById("conversation-thread-status");
const conversationMarkReadBtn = document.getElementById("conversation-mark-read");
const conversationMessagesEl = document.getElementById("conversation-messages");
const conversationReplyChannelEl = document.getElementById("conversation-reply-channel");
const conversationReplySubjectEl = document.getElementById("conversation-reply-subject");
const conversationReplyMessageEl = document.getElementById("conversation-reply-message");
const conversationSendReplyBtn = document.getElementById("conversation-send-reply");
const conversationCallLeadBtn = document.getElementById("conversation-call-lead");
const conversationStatusEl = document.getElementById("conversation-status");
const conversationCountAllEl = document.getElementById("conversation-count-all");
const conversationCountOngelezenEl = document.getElementById("conversation-count-ongelezen");
const conversationCountSalesEl = document.getElementById("conversation-count-sales_overdracht");
const conversationCountReviewEl = document.getElementById("conversation-count-review_nodig");
const conversationCountLostEl = document.getElementById("conversation-count-lost");
const webhooksListEl = document.getElementById("webhooks-list");
const newWebhookNameInput = document.getElementById("new-webhook-name");
const newWebhookSourceInput = document.getElementById("new-webhook-source");
const createWebhookBtn = document.getElementById("create-webhook");
const webhookStatusEl = document.getElementById("webhook-status");
const pipelineLeadModalEl = document.getElementById("pipeline-lead-modal");
const closePipelineLeadModalBtn = document.getElementById("close-pipeline-lead-modal");
const pipelineLeadMetaEl = document.getElementById("pipeline-lead-meta");
const pipelineLeadNameEl = document.getElementById("pipeline-lead-name");
const pipelineLeadPhoneEl = document.getElementById("pipeline-lead-phone");
const pipelineLeadEmailEl = document.getElementById("pipeline-lead-email");
const pipelineLeadCompanyEl = document.getElementById("pipeline-lead-company");
const pipelineLeadSourceEl = document.getElementById("pipeline-lead-source");
const pipelineLeadStageEl = document.getElementById("pipeline-lead-stage");
const pipelineLeadNotesEl = document.getElementById("pipeline-lead-notes");
const pipelineLeadSmsEl = document.getElementById("pipeline-lead-sms");
const pipelineLeadSaveBtn = document.getElementById("pipeline-lead-save");
const pipelineLeadCallBtn = document.getElementById("pipeline-lead-call");
const pipelineLeadSmsSendBtn = document.getElementById("pipeline-lead-sms-send");
const pipelineLeadDeleteBtn = document.getElementById("pipeline-lead-delete");
const pipelineLeadStatusEl = document.getElementById("pipeline-lead-status");
const aiTenantSelectEl = document.getElementById("ai-tenant-select");
const aiRefreshBtn = document.getElementById("ai-refresh-btn");
const aiCreateAgentBtn = document.getElementById("ai-create-agent-btn");
const aiAgentsListEl = document.getElementById("ai-agents-list");
const aiAgentStatusEl = document.getElementById("ai-agent-status");
const aiStatTotalAgentsEl = document.getElementById("ai-stat-total-agents");
const aiStatActiveAgentsEl = document.getElementById("ai-stat-active-agents");
const aiStatRunsEl = document.getElementById("ai-stat-runs");
const aiStatBridgeConversationsEl = document.getElementById("ai-stat-bridge-conversations");
const aiEvalCaseNameEl = document.getElementById("ai-eval-case-name");
const aiEvalCaseInputEl = document.getElementById("ai-eval-case-input");
const aiEvalCaseExpectedEl = document.getElementById("ai-eval-case-expected");
const aiEvalAddCaseBtn = document.getElementById("ai-eval-add-case");
const aiEvalRunBtn = document.getElementById("ai-eval-run");
const aiEvalCasesListEl = document.getElementById("ai-eval-cases-list");
const aiEvalStatusEl = document.getElementById("ai-eval-status");
const aiAgentModalEl = document.getElementById("ai-agent-modal");
const closeAiAgentModalBtn = document.getElementById("close-ai-agent-modal");
const aiAgentModalTabs = Array.from(document.querySelectorAll(".ai-agent-tab-btn"));
const aiAgentTabPanels = Array.from(document.querySelectorAll("[data-ai-tab-panel]"));
const aiAgentNameEl = document.getElementById("ai-agent-name");
const aiAgentLanguageEl = document.getElementById("ai-agent-language");
const aiAgentDescriptionEl = document.getElementById("ai-agent-description");
const aiAgentPrimaryGoalEl = document.getElementById("ai-agent-primary-goal");
const aiAgentActiveEl = document.getElementById("ai-agent-active");
const aiAgentSystemPromptEl = document.getElementById("ai-agent-system-prompt");
const aiAgentFirstMessageEl = document.getElementById("ai-agent-first-message");
const aiKnowledgeTypeEl = document.getElementById("ai-knowledge-type");
const aiKnowledgeUrlEl = document.getElementById("ai-knowledge-url");
const aiKnowledgeContentEl = document.getElementById("ai-knowledge-content");
const aiKnowledgeAddBtn = document.getElementById("ai-knowledge-add");
const aiKnowledgeRefreshBtn = document.getElementById("ai-knowledge-refresh");
const aiKnowledgeListEl = document.getElementById("ai-knowledge-list");
const aiBehaviorAssertivenessEl = document.getElementById("ai-behavior-assertiveness");
const aiBehaviorSpeedEl = document.getElementById("ai-behavior-speed");
const aiBehaviorMaxFollowupsEl = document.getElementById("ai-behavior-max-followups");
const aiBehaviorAutoEl = document.getElementById("ai-behavior-auto");
const aiBehaviorWaitMinEl = document.getElementById("ai-behavior-wait-min");
const aiBehaviorWaitMaxEl = document.getElementById("ai-behavior-wait-max");
const aiQualificationCriteriaEl = document.getElementById("ai-qualification-criteria");
const aiSafetyHandoffEnabledEl = document.getElementById("ai-safety-handoff-enabled");
const aiSafetySmsOptInEl = document.getElementById("ai-safety-sms-optin");
const aiSafetyHandoffKeywordsEl = document.getElementById("ai-safety-handoff-keywords");
const aiSafetyForbiddenPhrasesEl = document.getElementById("ai-safety-forbidden-phrases");
const aiAgentVersionsListEl = document.getElementById("ai-agent-versions-list");
const aiAgentSaveBtn = document.getElementById("ai-agent-save");
const aiAgentPublishBtn = document.getElementById("ai-agent-publish");
const aiAgentRollbackBtn = document.getElementById("ai-agent-rollback");
const aiAgentTestOpenBtn = document.getElementById("ai-agent-test-open");
const aiAgentDeleteBtn = document.getElementById("ai-agent-delete");
const aiAgentModalStatusEl = document.getElementById("ai-agent-modal-status");
const aiTestModalEl = document.getElementById("ai-test-modal");
const closeAiTestModalBtn = document.getElementById("close-ai-test-modal");
const aiTestLeadContextEl = document.getElementById("ai-test-lead-context");
const aiTestConversationContextEl = document.getElementById("ai-test-conversation-context");
const aiTestMessagesEl = document.getElementById("ai-test-messages");
const aiTestInputEl = document.getElementById("ai-test-input");
const aiTestSendBtn = document.getElementById("ai-test-send");
const aiTestMetaEl = document.getElementById("ai-test-meta");
const aiTestStatusEl = document.getElementById("ai-test-status");

const PENDING_CALL_KEY = "pendingCallLeadId";

let stages = ["Leads", "Voicemail 1", "Voicemail 2", "Afspraak ingepland"];
let twilioReady = false;
let leadsCache = [];
let webhooksCache = [];
let pendingCallLeadId = localStorage.getItem(PENDING_CALL_KEY) || null;
let hasBlurredSincePending = false;
let pipelineSettingsOpen = false;
let activePipelineLeadId = null;
let draggingPipelineRow = null;
let leadsSearchQuery = "";
let smsReady = false;
let mailgunReady = false;
let missingSmsVars = [];
let missingMailgunVars = [];
let conversationsCache = [];
let activeConversationId = null;
let conversationTab = "all";
let conversationQuery = "";
let conversationOwner = "all";
let conversationStatusFilterValue = "all";
let aiTenantId = "default";
let aiAgentsCache = [];
let aiSelectedAgentId = null;
let aiKnowledgeCache = [];
let aiVersionsCache = [];
let aiBridgeContext = { leads: [], conversations: [] };
let aiEvalCasesCache = [];
let aiTestMessages = [];
const pipelineAccentPalette = ["#1992f5", "#e2ab33", "#8f97c6", "#5f8cff", "#7266d3", "#e39a4e", "#57a77b"];
const conversationStatusLabels = {
  ongelezen: "Ongelezen",
  sales_overdracht: "Sales Overdracht",
  review_nodig: "Review Nodig",
  lost: "Lost"
};

function setActiveTab(tabName) {
  const hasMatchingView = views.some((view) => view.dataset.view === tabName);
  if (!hasMatchingView) {
    return;
  }

  sidebarTabs.forEach((tab) => {
    tab.classList.toggle("is-active", tab.dataset.tab === tabName);
  });
  views.forEach((view) => {
    view.classList.toggle("is-active", view.dataset.view === tabName);
  });
}

function setPipelineStatus(message, isError = false) {
  if (!pipelineStatusEl) {
    return;
  }
  pipelineStatusEl.textContent = message || "";
  pipelineStatusEl.style.color = isError ? "#b3261e" : "#0f6d3d";
}

function setWebhookStatus(message, isError = false) {
  if (!webhookStatusEl) {
    return;
  }
  webhookStatusEl.textContent = message || "";
  webhookStatusEl.style.color = isError ? "#b3261e" : "#0f6d3d";
}

function setLeadsTabStatus(message, isError = false) {
  if (!leadsTabStatusEl) {
    return;
  }
  leadsTabStatusEl.textContent = message || "";
  leadsTabStatusEl.style.color = isError ? "#b3261e" : "#0f6d3d";
}

function setPipelineLeadStatus(message, isError = false) {
  if (!pipelineLeadStatusEl) {
    return;
  }
  pipelineLeadStatusEl.textContent = message || "";
  pipelineLeadStatusEl.style.color = isError ? "#b3261e" : "#0f6d3d";
}

function setConversationStatus(message, isError = false) {
  if (!conversationStatusEl) {
    return;
  }
  conversationStatusEl.textContent = message || "";
  conversationStatusEl.style.color = isError ? "#b3261e" : "#0f6d3d";
}

function setAiAgentStatus(message, isError = false) {
  if (!aiAgentStatusEl) return;
  aiAgentStatusEl.textContent = message || "";
  aiAgentStatusEl.style.color = isError ? "#b3261e" : "#0f6d3d";
}

function setAiEvalStatus(message, isError = false) {
  if (!aiEvalStatusEl) return;
  aiEvalStatusEl.textContent = message || "";
  aiEvalStatusEl.style.color = isError ? "#b3261e" : "#0f6d3d";
}

function setAiAgentModalStatus(message, isError = false) {
  if (!aiAgentModalStatusEl) return;
  aiAgentModalStatusEl.textContent = message || "";
  aiAgentModalStatusEl.style.color = isError ? "#b3261e" : "#0f6d3d";
}

function setAiTestStatus(message, isError = false) {
  if (!aiTestStatusEl) return;
  aiTestStatusEl.textContent = message || "";
  aiTestStatusEl.style.color = isError ? "#b3261e" : "#0f6d3d";
}

function getActivePipelineLead() {
  if (!activePipelineLeadId) {
    return null;
  }
  return findLeadById(activePipelineLeadId);
}

function populatePipelineLeadModal(lead) {
  if (!lead || !pipelineLeadNameEl) {
    return;
  }

  pipelineLeadNameEl.value = lead.name || "";
  pipelineLeadPhoneEl.value = lead.phone || "";
  pipelineLeadEmailEl.value = lead.email || "";
  pipelineLeadCompanyEl.value = lead.company || "";
  pipelineLeadSourceEl.value = lead.source || "";
  pipelineLeadNotesEl.value = lead.notes || "";

  if (pipelineLeadStageEl) {
    pipelineLeadStageEl.innerHTML = "";
    for (const stageName of stages) {
      const option = document.createElement("option");
      option.value = stageName;
      option.textContent = stageName;
      if (stageName === lead.stage) {
        option.selected = true;
      }
      pipelineLeadStageEl.appendChild(option);
    }
  }

  if (pipelineLeadMetaEl) {
    pipelineLeadMetaEl.textContent =
      `Aangemaakt: ${formatDateTime(lead.createdAt)} • Laatste update: ${formatDateTime(lead.updatedAt)} • ID: ${lead.id}`;
  }

  if (pipelineLeadCallBtn) {
    pipelineLeadCallBtn.disabled = !twilioReady;
  }

  if (pipelineLeadSmsEl) {
    pipelineLeadSmsEl.value = `Hallo ${lead.name}, we nemen contact op over je aanvraag via ${getLeadSource(lead)}.`;
  }
}

function openPipelineLeadModal(leadId) {
  if (!pipelineLeadModalEl) {
    return;
  }
  activePipelineLeadId = leadId;
  const lead = getActivePipelineLead();
  if (!lead) {
    activePipelineLeadId = null;
    return;
  }
  setPipelineLeadStatus("");
  populatePipelineLeadModal(lead);
  pipelineLeadModalEl.classList.remove("hidden");
}

function hidePipelineLeadModal() {
  if (!pipelineLeadModalEl) {
    return;
  }
  pipelineLeadModalEl.classList.add("hidden");
  activePipelineLeadId = null;
  setPipelineLeadStatus("");
}

function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("nl-BE", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
}

function formatRelativeTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "zojuist";
  if (minutes < 60) return `${minutes} min geleden`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} uur geleden`;
  const days = Math.floor(hours / 24);
  return `${days} d geleden`;
}

function leadInitials(lead) {
  const words = String(lead?.name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] || ""}${words[1][0] || ""}`.toUpperCase();
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function isHtmlPayload(raw) {
  const trimmed = String(raw || "").trim().toLowerCase();
  return trimmed.startsWith("<!doctype") || trimmed.startsWith("<html");
}

function sleep(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function extractWebhookTokenFromUrl(url) {
  const value = String(url || "").trim();
  if (!value) return "";
  const parts = value.split("/");
  return String(parts[parts.length - 1] || "").trim();
}

async function resolveWebhookId(webhook) {
  if (webhook?.id) {
    return webhook.id;
  }

  const response = await getJson("/api/webhooks");
  const items = Array.isArray(response?.items) ? response.items : [];
  const token = extractWebhookTokenFromUrl(webhook?.webhookUrl);
  const byToken = token ? items.find((item) => item?.token === token) : null;
  if (byToken?.id) {
    return byToken.id;
  }

  const byNameSource = items.find(
    (item) =>
      String(item?.name || "").trim().toLowerCase() === String(webhook?.name || "").trim().toLowerCase() &&
      String(item?.source || "").trim().toLowerCase() === String(webhook?.source || "").trim().toLowerCase()
  );
  if (byNameSource?.id) {
    return byNameSource.id;
  }

  throw new Error("Webhook niet gevonden. Ververs de pagina en probeer opnieuw.");
}

function renderWebhooks(items) {
  if (!webhooksListEl) {
    return;
  }
  webhooksListEl.innerHTML = "";
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "pipeline-empty-column";
    empty.textContent = "Nog geen webhooks aangemaakt.";
    webhooksListEl.appendChild(empty);
    return;
  }

  for (const webhook of items) {
    const card = document.createElement("article");
    card.className = "settings-webhook-item";
    card.innerHTML = `
      <div class="settings-webhook-item-grid">
        <label class="field">
          <span>Naam</span>
          <input type="text" class="webhook-name-input" value="${escapeHtml(webhook.name)}" />
        </label>
        <label class="field">
          <span>Bron</span>
          <input type="text" class="webhook-source-input" value="${escapeHtml(webhook.source)}" />
        </label>
      </div>
      <label class="field">
        <span>Webhook URL</span>
        <div class="webhook-url-row">
          <input type="text" class="webhook-url-input" readonly value="${escapeHtml(webhook.webhookUrl)}" />
          <button type="button" class="pipeline-secondary webhook-copy-btn">Kopieer</button>
        </div>
      </label>
      <div class="settings-webhook-actions">
        <button type="button" class="webhook-save-btn">Opslaan</button>
        <button type="button" class="pipeline-secondary webhook-test-btn">Test</button>
        <button type="button" class="pipeline-secondary webhook-rotate-btn">Nieuwe URL</button>
        <button type="button" class="pipeline-remove-btn webhook-delete-btn">Verwijder</button>
      </div>
      <p class="settings-webhook-meta">Aangemaakt: ${formatDateTime(webhook.createdAt)} • Laatste rotatie: ${formatDateTime(webhook.rotatedAt)}</p>
    `;

    const nameInput = card.querySelector(".webhook-name-input");
    const sourceInput = card.querySelector(".webhook-source-input");
    const urlInput = card.querySelector(".webhook-url-input");
    const saveBtn = card.querySelector(".webhook-save-btn");
    const copyBtn = card.querySelector(".webhook-copy-btn");
    const testBtn = card.querySelector(".webhook-test-btn");
    const rotateBtn = card.querySelector(".webhook-rotate-btn");
    const deleteBtn = card.querySelector(".webhook-delete-btn");

    saveBtn.addEventListener("click", async () => {
      try {
        const webhookId = await resolveWebhookId(webhook);
        await getJson(`/api/webhooks/${webhookId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: nameInput.value,
            source: sourceInput.value
          })
        });
        setWebhookStatus(`Webhook "${nameInput.value.trim() || webhook.name}" opgeslagen.`);
        await refresh();
      } catch (error) {
        setWebhookStatus(error.message, true);
      }
    });

    copyBtn.addEventListener("click", async () => {
      try {
        const copied = await copyTextToClipboard(urlInput.value);
        if (!copied) throw new Error("Kopieren is niet gelukt.");
        setWebhookStatus("Webhook URL gekopieerd.");
      } catch (error) {
        setWebhookStatus(error.message, true);
      }
    });

    testBtn.addEventListener("click", async () => {
      if (testBtn.dataset.listening === "1") {
        return;
      }
      testBtn.dataset.listening = "1";
      testBtn.textContent = "Luisteren...";
      testBtn.disabled = true;
      const startedAt = new Date().toISOString();
      setWebhookStatus(`Luisteren op "${webhook.name}" gedurende 60s. Stuur nu een payload vanuit Zapier.`);
      try {
        const webhookId = await resolveWebhookId(webhook);
        const event = await waitForWebhookEvent(webhookId, startedAt, 60000);
        if (!event) {
          setWebhookStatus(`Geen payload ontvangen op "${webhook.name}" binnen 60s.`, true);
        } else if (event.status === "error") {
          setWebhookStatus(
            `Payload ontvangen op ${formatDateTime(event.receivedAt)} maar niet verwerkt: ${event.message || "onbekende fout"}.`,
            true
          );
        } else {
          setWebhookStatus(`Payload ontvangen op ${formatDateTime(event.receivedAt)}. Lead succesvol aangemaakt.`);
          await refresh();
        }
      } catch (error) {
        setWebhookStatus(error.message, true);
      } finally {
        testBtn.dataset.listening = "0";
        testBtn.textContent = "Test";
        testBtn.disabled = false;
      }
    });

    rotateBtn.addEventListener("click", async () => {
      rotateBtn.disabled = true;
      try {
        const webhookId = await resolveWebhookId(webhook);
        await getJson(`/api/webhooks/${webhookId}/rotate`, { method: "POST" });
        setWebhookStatus("Webhook URL vernieuwd.");
        await refresh();
      } catch (error) {
        setWebhookStatus(error.message, true);
      } finally {
        rotateBtn.disabled = false;
      }
    });

    deleteBtn.addEventListener("click", async () => {
      const confirmed = window.confirm(`Webhook "${webhook.name}" verwijderen? Deze URL stopt dan met werken.`);
      if (!confirmed) {
        return;
      }
      deleteBtn.disabled = true;
      try {
        const webhookId = await resolveWebhookId(webhook);
        await deleteWebhookById(webhookId);
        setWebhookStatus(`Webhook "${webhook.name}" verwijderd.`);
        await refresh();
      } catch (error) {
        setWebhookStatus(error.message, true);
      } finally {
        deleteBtn.disabled = false;
      }
    });

    webhooksListEl.appendChild(card);
  }
}

async function copyTextToClipboard(text) {
  if (!text) return false;
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "absolute";
  helper.style.left = "-9999px";
  document.body.appendChild(helper);
  helper.select();
  const copied = document.execCommand("copy");
  helper.remove();
  return copied;
}

function setPipelineSettingsOpen(nextOpen) {
  if (!pipelineSettingsPanelEl || !togglePipelineSettingsBtn) {
    return;
  }

  pipelineSettingsOpen = Boolean(nextOpen);
  pipelineSettingsPanelEl.hidden = !pipelineSettingsOpen;
  togglePipelineSettingsBtn.classList.toggle("is-open", pipelineSettingsOpen);
  togglePipelineSettingsBtn.setAttribute("aria-expanded", String(pipelineSettingsOpen));
  togglePipelineSettingsBtn.textContent = pipelineSettingsOpen ? "Settings sluiten" : "Settings";
}

function updatePipelineRowIndexes() {
  if (!pipelineListEl) {
    return;
  }
  Array.from(pipelineListEl.querySelectorAll(".pipeline-row")).forEach((row, index) => {
    const badge = row.querySelector(".pipeline-row-index");
    if (badge) {
      badge.textContent = `Stage ${index + 1}`;
    }
  });
}

function getPipelineRowAfterPointer(container, y) {
  const rows = Array.from(container.querySelectorAll(".pipeline-row:not(.is-dragging)"));
  let closestOffset = Number.NEGATIVE_INFINITY;
  let closestRow = null;

  for (const row of rows) {
    const box = row.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closestOffset) {
      closestOffset = offset;
      closestRow = row;
    }
  }

  return closestRow;
}

function createPipelineRow(stageName = "", originalName = "") {
  const row = document.createElement("div");
  row.className = "pipeline-row";
  row.dataset.original = originalName;

  const dragHandle = document.createElement("button");
  dragHandle.type = "button";
  dragHandle.className = "pipeline-drag-handle";
  dragHandle.textContent = "⋮⋮";
  dragHandle.title = "Versleep stage";
  dragHandle.setAttribute("aria-label", "Versleep stage");
  dragHandle.draggable = true;
  dragHandle.addEventListener("dragstart", (event) => {
    draggingPipelineRow = row;
    row.classList.add("is-dragging");
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", row.dataset.original || stageName || "stage");
    }
  });
  dragHandle.addEventListener("dragend", () => {
    row.classList.remove("is-dragging");
    draggingPipelineRow = null;
    updatePipelineRowIndexes();
  });

  const stageIndex = document.createElement("span");
  stageIndex.className = "pipeline-row-index";
  stageIndex.textContent = "Stage";

  const input = document.createElement("input");
  input.type = "text";
  input.className = "pipeline-stage-input";
  input.placeholder = "Stage naam";
  input.value = stageName;

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "pipeline-remove-btn";
  removeBtn.textContent = "Verwijder";
  removeBtn.addEventListener("click", () => {
    if (!pipelineListEl) {
      return;
    }
    if (pipelineListEl.children.length <= 1) {
      setPipelineStatus("Minstens 1 stage is verplicht.", true);
      return;
    }
    row.remove();
    updatePipelineRowIndexes();
  });

  row.appendChild(dragHandle);
  row.appendChild(stageIndex);
  row.appendChild(input);
  row.appendChild(removeBtn);
  return row;
}

function renderPipelineEditor(stageList) {
  if (!pipelineListEl) {
    return;
  }
  pipelineListEl.innerHTML = "";
  for (const stage of stageList) {
    pipelineListEl.appendChild(createPipelineRow(stage, stage));
  }
  updatePipelineRowIndexes();
}

function collectPipelinePayload() {
  if (!pipelineListEl) {
    return { error: "Pipeline editor niet gevonden." };
  }

  const rows = Array.from(pipelineListEl.querySelectorAll(".pipeline-row"));
  if (!rows.length) {
    return { error: "Minstens 1 stage is verplicht." };
  }

  const stagesPayload = [];
  const stageMap = {};
  const seen = new Set();

  for (const row of rows) {
    const input = row.querySelector(".pipeline-stage-input");
    const stageName = input?.value?.trim() || "";
    const originalName = (row.dataset.original || "").trim();
    if (!stageName) {
      return { error: "Elke stage moet een naam hebben." };
    }

    const key = stageName.toLowerCase();
    if (seen.has(key)) {
      return { error: `Dubbele stage gevonden: ${stageName}` };
    }
    seen.add(key);
    stagesPayload.push(stageName);

    if (originalName && originalName !== stageName) {
      stageMap[originalName] = stageName;
    }
  }

  return { stages: stagesPayload, stageMap };
}

function getLeadSource(lead) {
  const explicitSource = String(lead.source || "").trim();
  if (explicitSource) {
    return explicitSource;
  }
  return "Meta";
}

function getLeadValue(lead) {
  if (typeof lead.value === "number" && Number.isFinite(lead.value)) {
    return lead.value;
  }
  const notes = String(lead.notes || "");
  const currencyMatch = notes.match(/(?:€|EUR)\s*([0-9]+(?:[.,][0-9]{1,2})?)/i);
  if (!currencyMatch) {
    return 0;
  }
  const normalized = currencyMatch[1].replace(",", ".");
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatEuro(value) {
  const safe = Number.isFinite(value) ? value : 0;
  return `€${safe.toFixed(2)}`;
}

function createPipelineOpportunityCard(lead, accentColor) {
  const card = document.createElement("article");
  card.className = "pipeline-opportunity";
  card.style.setProperty("--pipeline-accent", accentColor);
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `Open lead ${lead.name}`);

  const title = document.createElement("h4");
  title.className = "pipeline-opportunity-name";
  title.textContent = lead.name;

  const source = document.createElement("p");
  source.className = "pipeline-opportunity-source";
  source.textContent = getLeadSource(lead);

  card.appendChild(title);
  card.appendChild(source);
  card.addEventListener("click", () => {
    openPipelineLeadModal(lead.id);
  });
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPipelineLeadModal(lead.id);
    }
  });
  return card;
}

function renderPipelineCrmBoard(leads) {
  if (!pipelineCrmBoardEl) {
    return;
  }

  pipelineCrmBoardEl.innerHTML = "";
  for (const [index, stage] of stages.entries()) {
    const stageLeads = leads.filter((lead) => lead.stage === stage);
    const totalValue = stageLeads.reduce((sum, lead) => sum + getLeadValue(lead), 0);

    const column = document.createElement("section");
    column.className = "pipeline-crm-column";
    column.style.setProperty("--pipeline-accent", pipelineAccentPalette[index % pipelineAccentPalette.length]);

    const header = document.createElement("header");
    header.className = "pipeline-crm-head";
    const topLine = document.createElement("div");
    topLine.className = "pipeline-stage-topline";
    const stageChip = document.createElement("span");
    stageChip.className = "pipeline-stage-chip";
    stageChip.textContent = `Stage ${index + 1}`;
    const title = document.createElement("h3");
    title.className = "pipeline-stage-name";
    title.textContent = stage;
    const metrics = document.createElement("p");
    metrics.className = "pipeline-stage-metrics";
    const opportunities = document.createElement("span");
    opportunities.textContent = `${stageLeads.length} Gelegenheden`;
    const amount = document.createElement("strong");
    amount.textContent = formatEuro(totalValue);
    metrics.appendChild(opportunities);
    metrics.appendChild(amount);
    topLine.appendChild(stageChip);
    topLine.appendChild(title);
    header.appendChild(topLine);
    header.appendChild(metrics);

    const cards = document.createElement("div");
    cards.className = "pipeline-crm-cards";
    if (!stageLeads.length) {
      const emptyState = document.createElement("p");
      emptyState.className = "pipeline-empty-column";
      emptyState.textContent = "Nog geen opportunities in deze fase.";
      cards.appendChild(emptyState);
    } else {
      for (const lead of stageLeads) {
        cards.appendChild(
          createPipelineOpportunityCard(lead, pipelineAccentPalette[index % pipelineAccentPalette.length])
        );
      }
    }

    column.appendChild(header);
    column.appendChild(cards);
    pipelineCrmBoardEl.appendChild(column);
  }
}

async function getJson(url, options) {
  const res = await fetch(url, options);
  const raw = await res.text();
  let data = {};
  let parsedJson = true;
  try {
    data = raw ? JSON.parse(raw) : {};
  } catch {
    parsedJson = false;
    data = {};
  }
  if (!res.ok) {
    const fallback = raw && !data.error && !isHtmlPayload(raw) ? raw.slice(0, 180) : "";
    const detail = [data.error, data.details, fallback].filter(Boolean).join(" ");
    if (isHtmlPayload(raw)) {
      throw new Error(`Request mislukt (${res.status}). Herstart de server en refresh de pagina.`);
    }
    throw new Error(detail || `Request mislukt (${res.status}).`);
  }
  if (!parsedJson && raw) {
    const trimmed = raw.trim().toLowerCase();
    if (trimmed.startsWith("<!doctype") || trimmed.startsWith("<html")) {
      throw new Error("API antwoord is ongeldig (HTML). Herstart de server en doe een harde refresh.");
    }
    throw new Error("API antwoord is ongeldig.");
  }
  return data;
}

async function createCatchWebhook(payload) {
  const postBody = JSON.stringify(payload);
  const endpoints = ["/api/webhooks", "/api/webhook-config"];

  for (const endpoint of endpoints) {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: postBody
    });

    const raw = await res.text();
    let data = {};
    try {
      data = raw ? JSON.parse(raw) : {};
    } catch {
      data = {};
    }

    if (res.ok) {
      return data;
    }

    if (res.status === 404 && isHtmlPayload(raw)) {
      continue;
    }

    const detail = [data.error, data.details].filter(Boolean).join(" ");
    if (isHtmlPayload(raw)) {
      throw new Error(`Webhook API niet bereikbaar (${res.status}). Herstart de server en refresh.`);
    }
    throw new Error(detail || `Webhook genereren mislukt (${res.status}).`);
  }

  throw new Error("Webhook API niet gevonden. Herstart de server zodat de catch-webhook route geladen wordt.");
}

async function deleteWebhookById(webhookId) {
  const endpoints = [
    { url: `/api/webhooks/${webhookId}`, method: "DELETE" },
    { url: `/api/webhooks/${webhookId}/delete`, method: "POST" },
    { url: `/api/webhook-config/${webhookId}/delete`, method: "POST" }
  ];

  for (const endpoint of endpoints) {
    const res = await fetch(endpoint.url, { method: endpoint.method });
    const raw = await res.text();
    let data = {};
    try {
      data = raw ? JSON.parse(raw) : {};
    } catch {
      data = {};
    }

    if (res.ok) {
      return true;
    }

    if (res.status === 404 && isHtmlPayload(raw)) {
      continue;
    }

    const detail = [data.error, data.details].filter(Boolean).join(" ");
    throw new Error(detail || `Webhook verwijderen mislukt (${res.status}).`);
  }

  throw new Error("Webhook verwijderen is niet beschikbaar op deze serverversie. Herstart de server.");
}

async function waitForWebhookEvent(webhookId, sinceIso, timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const data = await getJson(
      `/api/webhooks/${webhookId}/events?since=${encodeURIComponent(sinceIso)}&limit=1`
    );
    const items = Array.isArray(data?.items) ? data.items : [];
    if (items.length) {
      return items[items.length - 1];
    }
    await sleep(2000);
  }
  return null;
}

async function saveActivePipelineLead() {
  const lead = getActivePipelineLead();
  if (!lead) {
    throw new Error("Lead niet gevonden.");
  }
  const payload = {
    name: pipelineLeadNameEl?.value || "",
    phone: pipelineLeadPhoneEl?.value || "",
    email: pipelineLeadEmailEl?.value || "",
    company: pipelineLeadCompanyEl?.value || "",
    source: pipelineLeadSourceEl?.value || "",
    stage: pipelineLeadStageEl?.value || lead.stage,
    notes: pipelineLeadNotesEl?.value || ""
  };
  await getJson(`/api/leads/${lead.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  await refresh();

  const refreshedLead = findLeadById(lead.id);
  if (refreshedLead) {
    activePipelineLeadId = refreshedLead.id;
    populatePipelineLeadModal(refreshedLead);
  }
}

async function callActivePipelineLead() {
  const lead = getActivePipelineLead();
  if (!lead) {
    throw new Error("Lead niet gevonden.");
  }
  const leadPhone = String(pipelineLeadPhoneEl?.value || lead.phone || "").trim();
  const result = await getJson("/api/call/twilio", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ leadPhone })
  });
  setPendingCallLeadId(lead.id);
  hasBlurredSincePending = false;
  return result?.message || "Gesprek gestart.";
}

async function sendSmsToActivePipelineLead() {
  const lead = getActivePipelineLead();
  if (!lead) {
    throw new Error("Lead niet gevonden.");
  }
  const leadPhone = String(pipelineLeadPhoneEl?.value || lead.phone || "").trim();
  const message = String(pipelineLeadSmsEl?.value || "").trim();
  if (!message) {
    throw new Error("SMS bericht mag niet leeg zijn.");
  }
  const result = await getJson("/api/sms/twilio", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ leadPhone, message })
  });
  return result?.message || "SMS verstuurd.";
}

async function deleteActivePipelineLead() {
  const lead = getActivePipelineLead();
  if (!lead) {
    throw new Error("Lead niet gevonden.");
  }
  const res = await fetch(`/api/leads/${lead.id}`, { method: "DELETE" });
  if (!res.ok) {
    throw new Error(`Lead verwijderen mislukt (${res.status}).`);
  }
  await refresh();
  hidePipelineLeadModal();
}

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.style.color = isError ? "#b3261e" : "#0f6d3d";
}

function setPendingCallLeadId(leadId) {
  pendingCallLeadId = leadId || null;
  if (pendingCallLeadId) {
    localStorage.setItem(PENDING_CALL_KEY, pendingCallLeadId);
  } else {
    localStorage.removeItem(PENDING_CALL_KEY);
  }
  toggleCallLogButton();
}

function toggleCallLogButton() {
  openCallResultBtn.classList.toggle("hidden", !pendingCallLeadId);
}

function findLeadById(leadId) {
  return leadsCache.find((lead) => lead.id === leadId) || null;
}

function nextPipelineStage(currentStage) {
  if (!stages.length) {
    return currentStage;
  }
  const currentIndex = stages.indexOf(currentStage);
  if (currentIndex === -1) {
    return stages[0];
  }
  if (currentIndex >= stages.length - 1) {
    return stages[currentIndex];
  }
  return stages[currentIndex + 1];
}

function lastPipelineStage() {
  if (!stages.length) {
    return null;
  }
  return stages[stages.length - 1];
}

function addCallNote(existingNotes, label) {
  const stamp = new Date().toLocaleString("nl-BE", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
  const noteLine = `[Call] ${stamp} - ${label}`;
  return existingNotes?.trim() ? `${existingNotes}\n${noteLine}` : noteLine;
}

function buildCallOutcomeUpdate(lead, outcome) {
  const base = { notes: lead.notes || "" };
  if (outcome === "voicemail") {
    return {
      ...base,
      stage: nextPipelineStage(lead.stage),
      notes: addCallNote(lead.notes, "Voicemail")
    };
  }
  if (outcome === "appointment") {
    return {
      ...base,
      stage: lastPipelineStage() || lead.stage,
      notes: addCallNote(lead.notes, "Afspraak ingepland")
    };
  }
  if (outcome === "cross") {
    return {
      ...base,
      notes: addCallNote(lead.notes, "Geen interesse (kruisje)")
    };
  }
  return {
    ...base,
    notes: addCallNote(lead.notes, "Geen gehoor")
  };
}

function getOutcomeLabel(outcome) {
  const labels = {
    voicemail: "Voicemail",
    appointment: "Afspraak",
    "no-answer": "Geen gehoor",
    cross: "Kruisje"
  };
  return labels[outcome] || outcome;
}

function hideCallResultModal() {
  callResultModal.classList.add("hidden");
}

function openCallResultModal() {
  if (!pendingCallLeadId) {
    return;
  }
  const lead = findLeadById(pendingCallLeadId);
  if (!lead) {
    setPendingCallLeadId(null);
    return;
  }
  callResultSubtitle.textContent = `${lead.name} (${lead.phone})`;
  callResultModal.classList.remove("hidden");
}

async function applyCallOutcome(outcome) {
  if (!pendingCallLeadId) {
    return;
  }

  const lead = findLeadById(pendingCallLeadId);
  if (!lead) {
    setPendingCallLeadId(null);
    hideCallResultModal();
    return;
  }

  try {
    const payload = buildCallOutcomeUpdate(lead, outcome);
    await getJson(`/api/leads/${lead.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    setStatus(`Gesprek opgeslagen: ${getOutcomeLabel(outcome)}.`);
    setPendingCallLeadId(null);
    hideCallResultModal();
    await refresh();
  } catch (error) {
    setStatus(error.message, true);
  }
}

function maybeOpenCallResultModalOnReturn() {
  if (!pendingCallLeadId || !hasBlurredSincePending) {
    return;
  }
  openCallResultModal();
  hasBlurredSincePending = false;
}

function renderBoard(leads) {
  board.innerHTML = "";

  for (const stage of stages) {
    const stageLeads = leads.filter((l) => l.stage === stage);
    const column = document.createElement("section");
    column.className = "stage-column";
    column.innerHTML = `
      <div class="stage-header">
        <h2>${stage}</h2>
        <span class="stage-count">${stageLeads.length}</span>
      </div>
      <div class="stage-leads"></div>
    `;
    const container = column.querySelector(".stage-leads");

    for (const lead of stageLeads) {
      const card = cardTemplate.content.firstElementChild.cloneNode(true);

      card.querySelector(".lead-name").textContent = lead.name;
      card.querySelector(".lead-company").textContent = lead.company || "Geen bedrijf";
      card.querySelector(".lead-notes").textContent = lead.notes || "Geen notities";

      const phoneLink = card.querySelector(".lead-phone");
      phoneLink.href = `tel:${lead.phone}`;
      phoneLink.textContent = lead.phone;

      const callBtn = card.querySelector(".call-twilio-btn");
      callBtn.disabled = !twilioReady;
      callBtn.addEventListener("click", async () => {
        try {
          callBtn.disabled = true;
          const result = await getJson("/api/call/twilio", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ leadPhone: lead.phone })
          });
          setPendingCallLeadId(lead.id);
          hasBlurredSincePending = false;
          setStatus(`${result.message || "Gesprek gestart."} Rond na afloop het gesprek af in de popup.`);
        } catch (error) {
          setStatus(error.message, true);
        } finally {
          callBtn.disabled = !twilioReady;
        }
      });

      const stageSelect = card.querySelector(".stage-select");
      for (const option of stages) {
        const el = document.createElement("option");
        el.value = option;
        el.textContent = option;
        if (option === lead.stage) el.selected = true;
        stageSelect.appendChild(el);
      }
      stageSelect.addEventListener("change", async (e) => {
        try {
          await getJson(`/api/leads/${lead.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ stage: e.target.value })
          });
          await refresh();
        } catch (error) {
          setStatus(error.message, true);
        }
      });

      const deleteBtn = card.querySelector(".delete-btn");
      deleteBtn.addEventListener("click", async () => {
        try {
          await fetch(`/api/leads/${lead.id}`, { method: "DELETE" });
          await refresh();
        } catch (error) {
          setStatus(error.message, true);
        }
      });

      container.appendChild(card);
    }

    if (!stageLeads.length) {
      const empty = document.createElement("p");
      empty.className = "stage-empty";
      empty.textContent = "Nog geen leads in deze stage.";
      container.appendChild(empty);
    }

    board.appendChild(column);
  }
}

function renderLeadsTable(leads) {
  if (!leadsTableBodyEl) {
    return;
  }

  const query = leadsSearchQuery.trim().toLowerCase();
  const filtered = leads.filter((lead) => {
    if (!query) return true;
    const haystack = [
      lead.name,
      lead.phone,
      lead.email,
      lead.company,
      lead.source,
      lead.stage
    ]
      .map((value) => String(value || "").toLowerCase())
      .join(" ");
    return haystack.includes(query);
  });

  if (leadsTotalEl) {
    leadsTotalEl.textContent = `${filtered.length} lead(s)`;
  }

  leadsTableBodyEl.innerHTML = "";
  if (!filtered.length) {
    const row = document.createElement("tr");
    row.innerHTML = `<td colspan="9" class="leads-empty-row">Geen leads gevonden.</td>`;
    leadsTableBodyEl.appendChild(row);
    return;
  }

  for (const lead of filtered) {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.innerHTML = `
      <div class="lead-name-cell">
        <span class="lead-avatar">${escapeHtml(leadInitials(lead))}</span>
        <button type="button" class="lead-row-open">${escapeHtml(lead.name || "-")}</button>
      </div>
    `;

    const phoneCell = document.createElement("td");
    phoneCell.textContent = lead.phone || "-";

    const emailCell = document.createElement("td");
    emailCell.textContent = lead.email || "-";

    const companyCell = document.createElement("td");
    companyCell.textContent = lead.company || "-";

    const sourceCell = document.createElement("td");
    sourceCell.textContent = getLeadSource(lead);

    const stageCell = document.createElement("td");
    stageCell.textContent = lead.stage || "-";

    const createdCell = document.createElement("td");
    createdCell.textContent = formatDateTime(lead.createdAt);

    const updatedCell = document.createElement("td");
    updatedCell.textContent = `${formatDateTime(lead.updatedAt)} (${formatRelativeTime(lead.updatedAt)})`;

    const actionsCell = document.createElement("td");
    actionsCell.className = "lead-actions-cell";
    actionsCell.innerHTML = `
      <button type="button" class="lead-action-open">Open</button>
      <button type="button" class="lead-action-call">Bel</button>
      <button type="button" class="lead-action-delete">Verwijder</button>
    `;

    const openBtn = nameCell.querySelector(".lead-row-open");
    const actionOpenBtn = actionsCell.querySelector(".lead-action-open");
    const actionCallBtn = actionsCell.querySelector(".lead-action-call");
    const actionDeleteBtn = actionsCell.querySelector(".lead-action-delete");

    openBtn.addEventListener("click", () => openPipelineLeadModal(lead.id));
    actionOpenBtn.addEventListener("click", () => openPipelineLeadModal(lead.id));

    actionCallBtn.disabled = !twilioReady;
    actionCallBtn.addEventListener("click", async () => {
      actionCallBtn.disabled = true;
      try {
        const result = await getJson("/api/call/twilio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ leadPhone: lead.phone })
        });
        setPendingCallLeadId(lead.id);
        hasBlurredSincePending = false;
        setLeadsTabStatus(result.message || "Gesprek gestart.");
      } catch (error) {
        setLeadsTabStatus(error.message, true);
      } finally {
        actionCallBtn.disabled = !twilioReady;
      }
    });

    actionDeleteBtn.addEventListener("click", async () => {
      const confirmed = window.confirm(`Lead "${lead.name}" verwijderen?`);
      if (!confirmed) {
        return;
      }
      actionDeleteBtn.disabled = true;
      try {
        const res = await fetch(`/api/leads/${lead.id}`, { method: "DELETE" });
        if (!res.ok) {
          throw new Error(`Lead verwijderen mislukt (${res.status}).`);
        }
        setLeadsTabStatus(`Lead "${lead.name}" verwijderd.`);
        await refresh();
      } catch (error) {
        setLeadsTabStatus(error.message, true);
      } finally {
        actionDeleteBtn.disabled = false;
      }
    });

    row.appendChild(nameCell);
    row.appendChild(phoneCell);
    row.appendChild(emailCell);
    row.appendChild(companyCell);
    row.appendChild(sourceCell);
    row.appendChild(stageCell);
    row.appendChild(createdCell);
    row.appendChild(updatedCell);
    row.appendChild(actionsCell);
    leadsTableBodyEl.appendChild(row);
  }
}

function normalizeConversationStatus(status) {
  const value = String(status || "").trim().toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(conversationStatusLabels, value)) {
    return "sales_overdracht";
  }
  return value;
}

function getConversationStatusLabel(status) {
  return conversationStatusLabels[normalizeConversationStatus(status)];
}

function isUnreadConversation(conversation) {
  return Number(conversation?.unreadCount || 0) > 0 || normalizeConversationStatus(conversation?.status) === "ongelezen";
}

function getConversationPreview(conversation) {
  const last = conversation?.lastMessage || null;
  if (!last) {
    return "Nog geen berichten.";
  }
  const directionPrefix = last.direction === "out" ? "Jij: " : "";
  const subjectPrefix = last.channel === "email" && last.subject ? `${last.subject} - ` : "";
  const body = String(last.text || "").trim();
  return `${directionPrefix}${subjectPrefix}${body}`.trim() || "Leeg bericht";
}

function formatConversationMessageMeta(message) {
  const directionLabel = message.direction === "out" ? "Uitgaand" : "Inkomend";
  const channelLabel = message.channel === "email" ? "E-mail" : "SMS";
  return `${directionLabel} • ${channelLabel} • ${formatDateTime(message.at)}`;
}

function getConversationById(conversationId) {
  return conversationsCache.find((item) => item.id === conversationId) || null;
}

function updateConversationOwnerFilter(items) {
  if (!conversationOwnerFilter) {
    return;
  }
  const owners = Array.from(
    new Set(
      items
        .map((item) => String(item?.owner || "").trim())
        .filter(Boolean)
    )
  ).sort((a, b) => a.localeCompare(b, "nl-BE"));

  const nextSelected = owners.includes(conversationOwner) ? conversationOwner : "all";
  conversationOwnerFilter.innerHTML = "";
  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "Alle eigenaars";
  conversationOwnerFilter.appendChild(allOption);
  for (const owner of owners) {
    const option = document.createElement("option");
    option.value = owner;
    option.textContent = owner;
    conversationOwnerFilter.appendChild(option);
  }
  conversationOwner = nextSelected;
  conversationOwnerFilter.value = nextSelected;
}

function filterConversations(items) {
  const query = conversationQuery.trim().toLowerCase();
  return items.filter((conversation) => {
    const status = normalizeConversationStatus(conversation.status);

    if (conversationTab !== "all") {
      if (conversationTab === "ongelezen") {
        if (!isUnreadConversation(conversation)) {
          return false;
        }
      } else if (status !== conversationTab) {
        return false;
      }
    }

    if (conversationStatusFilterValue !== "all") {
      if (conversationStatusFilterValue === "ongelezen") {
        if (!isUnreadConversation(conversation)) {
          return false;
        }
      } else if (status !== conversationStatusFilterValue) {
        return false;
      }
    }

    if (conversationOwner !== "all") {
      const owner = String(conversation.owner || "").trim();
      if (owner !== conversationOwner) {
        return false;
      }
    }

    if (!query) {
      return true;
    }

    const lead = conversation.lead || {};
    const haystack = [
      lead.name,
      lead.phone,
      lead.email,
      lead.company,
      lead.source,
      conversation.owner,
      getConversationPreview(conversation),
      ...(Array.isArray(conversation.messages) ? conversation.messages.map((message) => message.text) : [])
    ]
      .map((value) => String(value || "").toLowerCase())
      .join(" ");
    return haystack.includes(query);
  });
}

function renderConversationCounts(items) {
  if (conversationCountAllEl) {
    conversationCountAllEl.textContent = String(items.length);
  }
  if (conversationCountOngelezenEl) {
    conversationCountOngelezenEl.textContent = String(items.filter(isUnreadConversation).length);
  }
  if (conversationCountSalesEl) {
    conversationCountSalesEl.textContent = String(
      items.filter((item) => normalizeConversationStatus(item.status) === "sales_overdracht").length
    );
  }
  if (conversationCountReviewEl) {
    conversationCountReviewEl.textContent = String(
      items.filter((item) => normalizeConversationStatus(item.status) === "review_nodig").length
    );
  }
  if (conversationCountLostEl) {
    conversationCountLostEl.textContent = String(
      items.filter((item) => normalizeConversationStatus(item.status) === "lost").length
    );
  }
}

function renderConversationThread(conversation) {
  if (!conversationThreadEl || !conversationEmptyEl) {
    return;
  }

  if (!conversation) {
    conversationThreadEl.hidden = true;
    conversationEmptyEl.hidden = false;
    if (conversationMessagesEl) {
      conversationMessagesEl.innerHTML = "";
    }
    setConversationStatus("");
    return;
  }

  conversationThreadEl.hidden = false;
  conversationEmptyEl.hidden = true;

  const lead = conversation.lead || {};
  if (conversationThreadTitleEl) {
    conversationThreadTitleEl.textContent = lead.name || "Onbekende lead";
  }
  if (conversationThreadMetaEl) {
    const metaParts = [
      getLeadSource(lead),
      lead.phone ? `Tel: ${lead.phone}` : "",
      lead.email ? `E-mail: ${lead.email}` : "",
      `Eigenaar: ${conversation.owner || "Onbekend"}`,
      `Laatste activiteit: ${formatRelativeTime(conversation.lastActivityAt)}`
    ].filter(Boolean);
    conversationThreadMetaEl.textContent = metaParts.join(" • ");
  }
  if (conversationThreadStatusEl) {
    conversationThreadStatusEl.value = normalizeConversationStatus(conversation.status);
  }
  if (conversationMarkReadBtn) {
    conversationMarkReadBtn.disabled = !isUnreadConversation(conversation);
  }
  if (conversationCallLeadBtn) {
    conversationCallLeadBtn.disabled = !twilioReady || !String(lead.phone || "").trim();
  }

  if (conversationMessagesEl) {
    conversationMessagesEl.innerHTML = "";
    const messages = Array.isArray(conversation.messages) ? conversation.messages : [];
    if (!messages.length) {
      const empty = document.createElement("p");
      empty.className = "pipeline-empty-column";
      empty.textContent = "Nog geen berichten in dit gesprek.";
      conversationMessagesEl.appendChild(empty);
    } else {
      for (const message of messages) {
        const item = document.createElement("article");
        item.className = `conversation-message${message.direction === "out" ? " out" : ""}`;

        const meta = document.createElement("p");
        meta.className = "conversation-message-meta";
        meta.textContent = formatConversationMessageMeta(message);

        const text = document.createElement("div");
        text.className = "conversation-message-text";
        const subjectText =
          message.channel === "email" && String(message.subject || "").trim() ? `Onderwerp: ${message.subject}\n` : "";
        text.textContent = `${subjectText}${message.text || ""}`.trim() || "Leeg bericht";

        item.appendChild(meta);
        item.appendChild(text);
        conversationMessagesEl.appendChild(item);
      }
      conversationMessagesEl.scrollTop = conversationMessagesEl.scrollHeight;
    }
  }
}

function updateConversationReplyUi() {
  const channel = conversationReplyChannelEl?.value === "email" ? "email" : "sms";
  const isEmail = channel === "email";
  if (conversationReplySubjectEl) {
    conversationReplySubjectEl.hidden = !isEmail;
  }
  if (conversationReplyMessageEl) {
    conversationReplyMessageEl.placeholder = isEmail ? "Typ je e-mail..." : "Typ je SMS...";
  }
  if (conversationSendReplyBtn) {
    const channelReady = isEmail ? mailgunReady : smsReady;
    conversationSendReplyBtn.disabled = !activeConversationId || !channelReady;
  }
}

function renderConversations() {
  conversationTabs.forEach((tab) => {
    tab.classList.toggle("is-active", tab.dataset.conversationTab === conversationTab);
  });
  renderConversationCounts(conversationsCache);

  const filtered = filterConversations(conversationsCache);
  if (!filtered.some((conversation) => conversation.id === activeConversationId)) {
    activeConversationId = filtered[0]?.id || null;
  }

  if (conversationListEl) {
    conversationListEl.innerHTML = "";
    if (!filtered.length) {
      const empty = document.createElement("p");
      empty.className = "pipeline-empty-column";
      empty.textContent = "Geen gesprekken gevonden voor deze filters.";
      conversationListEl.appendChild(empty);
    } else {
      for (const conversation of filtered) {
        const lead = conversation.lead || {};
        const row = document.createElement("button");
        row.type = "button";
        row.className = `conversation-item${conversation.id === activeConversationId ? " is-active" : ""}`;

        const head = document.createElement("div");
        head.className = "conversation-item-head";

        const name = document.createElement("span");
        name.className = "conversation-item-name";
        name.textContent = lead.name || "Onbekende lead";

        const badge = document.createElement("span");
        badge.className = "conversation-item-badge";
        badge.textContent = getConversationStatusLabel(conversation.status);

        head.appendChild(name);
        head.appendChild(badge);

        if (isUnreadConversation(conversation)) {
          const dot = document.createElement("span");
          dot.className = "conversation-unread-dot";
          dot.title = `${conversation.unreadCount || 0} ongelezen bericht(en)`;
          head.appendChild(dot);
        }

        const preview = document.createElement("p");
        preview.className = "conversation-item-preview";
        preview.textContent = getConversationPreview(conversation);

        const time = document.createElement("p");
        time.className = "conversation-item-time";
        time.textContent = formatRelativeTime(conversation.lastActivityAt);

        row.appendChild(head);
        row.appendChild(preview);
        row.appendChild(time);
        row.addEventListener("click", () => {
          activeConversationId = conversation.id;
          setConversationStatus("");
          renderConversations();
          updateConversationReplyUi();
        });
        conversationListEl.appendChild(row);
      }
    }
  }

  renderConversationThread(getConversationById(activeConversationId));
  updateConversationReplyUi();
}

async function updateActiveConversationStatus(status) {
  const active = getConversationById(activeConversationId);
  if (!active) {
    throw new Error("Selecteer eerst een gesprek.");
  }
  await getJson(`/api/conversations/${active.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status })
  });
  await refresh();
}

async function markActiveConversationAsRead() {
  const active = getConversationById(activeConversationId);
  if (!active) {
    throw new Error("Selecteer eerst een gesprek.");
  }
  await getJson(`/api/conversations/${active.id}/read`, { method: "POST" });
  await refresh();
}

function getConversationChannelConfigError(channel) {
  if (channel === "email" && !mailgunReady) {
    const detail = missingMailgunVars.length ? ` Ontbrekend: ${missingMailgunVars.join(", ")}` : "";
    return `Mailgun is nog niet geconfigureerd.${detail}`;
  }
  if (channel === "sms" && !smsReady) {
    const detail = missingSmsVars.length ? ` Ontbrekend: ${missingSmsVars.join(", ")}` : "";
    return `SMS is nog niet geconfigureerd.${detail}`;
  }
  return "";
}

async function sendReplyToActiveConversation() {
  const active = getConversationById(activeConversationId);
  if (!active) {
    throw new Error("Selecteer eerst een gesprek.");
  }
  const channel = conversationReplyChannelEl?.value === "email" ? "email" : "sms";
  const configError = getConversationChannelConfigError(channel);
  if (configError) {
    throw new Error(configError);
  }

  const message = String(conversationReplyMessageEl?.value || "").trim();
  if (!message) {
    throw new Error("Bericht mag niet leeg zijn.");
  }

  const payload = {
    channel,
    message
  };
  if (channel === "email") {
    payload.subject = String(conversationReplySubjectEl?.value || "").trim();
  }

  await getJson(`/api/conversations/${active.id}/reply`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (conversationReplyMessageEl) {
    conversationReplyMessageEl.value = "";
  }
  await refresh();
}

async function callLeadFromActiveConversation() {
  if (!twilioReady) {
    throw new Error("Bellen is niet geconfigureerd.");
  }

  const active = getConversationById(activeConversationId);
  if (!active || !active.lead) {
    throw new Error("Lead niet gevonden voor dit gesprek.");
  }
  const leadPhone = String(active.lead.phone || "").trim();
  if (!leadPhone) {
    throw new Error("Deze lead heeft geen telefoonnummer.");
  }

  const result = await getJson("/api/call/twilio", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ leadPhone })
  });
  setPendingCallLeadId(active.lead.id || active.leadId || null);
  hasBlurredSincePending = false;
  return result?.message || "Gesprek gestart.";
}

function aiDefaultDraftConfig() {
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

function textToLines(value) {
  return String(value || "")
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function linesToText(lines) {
  return Array.isArray(lines) ? lines.filter(Boolean).join("\n") : "";
}

function getAiSelectedAgent() {
  return aiAgentsCache.find((item) => item.id === aiSelectedAgentId) || null;
}

function setAiActiveModalTab(tabName) {
  aiAgentModalTabs.forEach((tab) => {
    tab.classList.toggle("is-active", tab.dataset.aiTab === tabName);
  });
  aiAgentTabPanels.forEach((panel) => {
    panel.classList.toggle("is-active", panel.dataset.aiTabPanel === tabName);
  });
}

function buildAiAgentPayloadFromForm() {
  const draftConfig = {
    prompt: {
      systemPrompt: aiAgentSystemPromptEl?.value || "",
      firstMessageTemplate: aiAgentFirstMessageEl?.value || ""
    },
    behavior: {
      assertiveness: Number.parseInt(String(aiBehaviorAssertivenessEl?.value || "65"), 10) || 65,
      responseSpeed: aiBehaviorSpeedEl?.value || "natural",
      maxFollowups: Number.parseInt(String(aiBehaviorMaxFollowupsEl?.value || "3"), 10) || 3,
      autoFollowupsEnabled: String(aiBehaviorAutoEl?.value || "1") === "1",
      followupWaitMinMins: Number.parseInt(String(aiBehaviorWaitMinEl?.value || "60"), 10) || 60,
      followupWaitMaxMins: Number.parseInt(String(aiBehaviorWaitMaxEl?.value || "240"), 10) || 240
    },
    qualification: {
      criteria: textToLines(aiQualificationCriteriaEl?.value || "")
    },
    safety: {
      handoffEnabled: String(aiSafetyHandoffEnabledEl?.value || "1") === "1",
      handoffKeywords: textToLines(aiSafetyHandoffKeywordsEl?.value || ""),
      forbiddenPhrases: textToLines(aiSafetyForbiddenPhrasesEl?.value || ""),
      smsOptInRequired: String(aiSafetySmsOptInEl?.value || "1") === "1"
    }
  };

  return {
    tenantId: aiTenantId,
    name: String(aiAgentNameEl?.value || "").trim(),
    language: aiAgentLanguageEl?.value || "nl",
    description: aiAgentDescriptionEl?.value || "",
    primaryGoal: aiAgentPrimaryGoalEl?.value || "",
    isActive: String(aiAgentActiveEl?.value || "1") === "1",
    draftConfig
  };
}

function fillAiAgentForm(agent) {
  const target = agent || {
    name: "",
    language: "nl",
    description: "",
    primaryGoal: "",
    isActive: true,
    draftConfig: aiDefaultDraftConfig()
  };
  const draft = target.draftConfig || aiDefaultDraftConfig();
  if (aiAgentNameEl) aiAgentNameEl.value = target.name || "";
  if (aiAgentLanguageEl) aiAgentLanguageEl.value = target.language || "nl";
  if (aiAgentDescriptionEl) aiAgentDescriptionEl.value = target.description || "";
  if (aiAgentPrimaryGoalEl) aiAgentPrimaryGoalEl.value = target.primaryGoal || "";
  if (aiAgentActiveEl) aiAgentActiveEl.value = target.isActive ? "1" : "0";
  if (aiAgentSystemPromptEl) aiAgentSystemPromptEl.value = draft.prompt?.systemPrompt || "";
  if (aiAgentFirstMessageEl) aiAgentFirstMessageEl.value = draft.prompt?.firstMessageTemplate || "";
  if (aiBehaviorAssertivenessEl) aiBehaviorAssertivenessEl.value = String(draft.behavior?.assertiveness ?? 65);
  if (aiBehaviorSpeedEl) aiBehaviorSpeedEl.value = draft.behavior?.responseSpeed || "natural";
  if (aiBehaviorMaxFollowupsEl) aiBehaviorMaxFollowupsEl.value = String(draft.behavior?.maxFollowups ?? 3);
  if (aiBehaviorAutoEl) aiBehaviorAutoEl.value = draft.behavior?.autoFollowupsEnabled ? "1" : "0";
  if (aiBehaviorWaitMinEl) aiBehaviorWaitMinEl.value = String(draft.behavior?.followupWaitMinMins ?? 60);
  if (aiBehaviorWaitMaxEl) aiBehaviorWaitMaxEl.value = String(draft.behavior?.followupWaitMaxMins ?? 240);
  if (aiQualificationCriteriaEl) aiQualificationCriteriaEl.value = linesToText(draft.qualification?.criteria || []);
  if (aiSafetyHandoffEnabledEl) aiSafetyHandoffEnabledEl.value = draft.safety?.handoffEnabled ? "1" : "0";
  if (aiSafetySmsOptInEl) aiSafetySmsOptInEl.value = draft.safety?.smsOptInRequired ? "1" : "0";
  if (aiSafetyHandoffKeywordsEl) aiSafetyHandoffKeywordsEl.value = linesToText(draft.safety?.handoffKeywords || []);
  if (aiSafetyForbiddenPhrasesEl) aiSafetyForbiddenPhrasesEl.value = linesToText(draft.safety?.forbiddenPhrases || []);
}

function renderAiKnowledgeList() {
  if (!aiKnowledgeListEl) return;
  aiKnowledgeListEl.innerHTML = "";
  if (!aiKnowledgeCache.length) {
    const empty = document.createElement("p");
    empty.className = "pipeline-empty-column";
    empty.textContent = "Nog geen knowledge bronnen toegevoegd.";
    aiKnowledgeListEl.appendChild(empty);
    return;
  }
  for (const item of aiKnowledgeCache) {
    const row = document.createElement("article");
    row.className = "ai-knowledge-item";
    row.innerHTML = `
      <strong>${escapeHtml(item.type || "note")} ${item.sourceUrl ? `• ${escapeHtml(item.sourceUrl)}` : ""}</strong>
      <p>${escapeHtml((item.content || "").slice(0, 240) || "-")}</p>
      <p>Laatste sync: ${formatDateTime(item.lastSyncedAt)}</p>
    `;
    aiKnowledgeListEl.appendChild(row);
  }
}

function renderAiVersionsList() {
  if (!aiAgentVersionsListEl) return;
  aiAgentVersionsListEl.innerHTML = "";
  if (!aiVersionsCache.length) {
    const empty = document.createElement("p");
    empty.className = "pipeline-empty-column";
    empty.textContent = "Nog geen gepubliceerde versies.";
    aiAgentVersionsListEl.appendChild(empty);
    return;
  }
  for (const version of aiVersionsCache) {
    const row = document.createElement("article");
    row.className = "ai-agent-version-row";
    row.innerHTML = `
      <strong>v${escapeHtml(version.versionNumber)}</strong>
      <p>Published: ${formatDateTime(version.publishedAt)}</p>
      <p>Auteur: ${escapeHtml(version.createdBy || "system")}</p>
    `;
    aiAgentVersionsListEl.appendChild(row);
  }
}

function renderAiEvalCases() {
  if (!aiEvalCasesListEl) return;
  aiEvalCasesListEl.innerHTML = "";
  if (!aiSelectedAgentId) {
    const empty = document.createElement("p");
    empty.className = "pipeline-empty-column";
    empty.textContent = "Selecteer eerst een agent.";
    aiEvalCasesListEl.appendChild(empty);
    return;
  }
  if (!aiEvalCasesCache.length) {
    const empty = document.createElement("p");
    empty.className = "pipeline-empty-column";
    empty.textContent = "Nog geen eval cases.";
    aiEvalCasesListEl.appendChild(empty);
    return;
  }
  for (const item of aiEvalCasesCache) {
    const row = document.createElement("article");
    row.className = "ai-eval-case";
    row.innerHTML = `
      <h4>${escapeHtml(item.name || "Case")}</h4>
      <p><strong>Input:</strong> ${escapeHtml(item.input || "-")}</p>
      <p><strong>Expected:</strong> ${escapeHtml(item.expected || "-")}</p>
    `;
    aiEvalCasesListEl.appendChild(row);
  }
}

function renderAiTestMessages() {
  if (!aiTestMessagesEl) return;
  aiTestMessagesEl.innerHTML = "";
  if (!aiTestMessages.length) {
    const empty = document.createElement("p");
    empty.className = "pipeline-empty-column";
    empty.textContent = "Nog geen testberichten.";
    aiTestMessagesEl.appendChild(empty);
    return;
  }
  for (const item of aiTestMessages) {
    const row = document.createElement("article");
    row.className = `ai-test-msg${item.role === "assistant" ? " is-agent" : ""}`;
    row.innerHTML = `<strong>${item.role === "assistant" ? "Agent" : "Jij"}</strong><p>${escapeHtml(item.content)}</p>`;
    aiTestMessagesEl.appendChild(row);
  }
  aiTestMessagesEl.scrollTop = aiTestMessagesEl.scrollHeight;
}

function renderAiContextSelectors() {
  if (aiTestLeadContextEl) {
    aiTestLeadContextEl.innerHTML = `<option value="">Geen</option>`;
    for (const lead of aiBridgeContext.leads || []) {
      const option = document.createElement("option");
      option.value = String(lead.externalId || "");
      option.textContent = `${lead.name || "Lead"} (${lead.externalId || "-"})`;
      aiTestLeadContextEl.appendChild(option);
    }
  }
  if (aiTestConversationContextEl) {
    aiTestConversationContextEl.innerHTML = `<option value="">Geen</option>`;
    for (const convo of aiBridgeContext.conversations || []) {
      const option = document.createElement("option");
      option.value = String(convo.externalId || "");
      option.textContent = `${convo.externalId || "-"} • ${convo.status || "open"}`;
      aiTestConversationContextEl.appendChild(option);
    }
  }
}

function renderAiAgentsStats() {
  if (aiStatTotalAgentsEl) aiStatTotalAgentsEl.textContent = String(aiAgentsCache.length);
  if (aiStatActiveAgentsEl) aiStatActiveAgentsEl.textContent = String(aiAgentsCache.filter((item) => item.isActive).length);
  if (aiStatBridgeConversationsEl) aiStatBridgeConversationsEl.textContent = String(
    Array.isArray(aiBridgeContext.conversations) ? aiBridgeContext.conversations.length : 0
  );
  if (aiStatRunsEl) {
    aiStatRunsEl.textContent = "-";
  }
}

function renderAiAgentsList() {
  if (!aiAgentsListEl) return;
  aiAgentsListEl.innerHTML = "";
  if (!aiAgentsCache.length) {
    const empty = document.createElement("p");
    empty.className = "pipeline-empty-column";
    empty.textContent = "Nog geen agents voor deze tenant.";
    aiAgentsListEl.appendChild(empty);
    return;
  }
  for (const agent of aiAgentsCache) {
    const card = document.createElement("article");
    card.className = "ai-agent-card";
    card.innerHTML = `
      <div class="ai-agent-card-top">
        <div>
          <h3>${escapeHtml(agent.name || "Agent")}</h3>
          <p>${escapeHtml(agent.description || "Geen beschrijving.")}</p>
        </div>
        <div class="ai-agent-badges">
          <span class="ai-agent-badge">${escapeHtml((agent.language || "nl").toUpperCase())}</span>
          <span class="ai-agent-badge${agent.publishedVersionId ? " is-live" : ""}">
            ${agent.publishedVersionId ? "Published" : "Draft only"}
          </span>
          <span class="ai-agent-badge">${agent.isActive ? "Actief" : "Inactief"}</span>
        </div>
      </div>
      <div class="ai-agent-inline-metrics">
        <span>Tenant: ${escapeHtml(agent.tenantId)}</span>
        <span>Bijgewerkt: ${formatDateTime(agent.updatedAt)}</span>
      </div>
      <div class="ai-agent-actions">
        <button type="button" class="ai-agent-edit-btn">Bewerk</button>
        <button type="button" class="pipeline-secondary ai-agent-test-btn">Test chat</button>
        <button type="button" class="pipeline-secondary ai-agent-publish-btn">Publish</button>
        <button type="button" class="pipeline-secondary ai-agent-rollback-btn">Rollback</button>
      </div>
    `;

    card.querySelector(".ai-agent-edit-btn")?.addEventListener("click", () => {
      openAiAgentModal(agent.id);
    });
    card.querySelector(".ai-agent-test-btn")?.addEventListener("click", async () => {
      aiSelectedAgentId = agent.id;
      await ensureAiAgentExtraData();
      aiTestMessages = [];
      openAiTestModal();
    });
    card.querySelector(".ai-agent-publish-btn")?.addEventListener("click", async () => {
      try {
        await getJson(`/api/agents/${agent.id}/publish`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
        setAiAgentStatus(`Agent "${agent.name}" gepubliceerd.`);
        await refreshAiAgents();
      } catch (error) {
        setAiAgentStatus(error.message, true);
      }
    });
    card.querySelector(".ai-agent-rollback-btn")?.addEventListener("click", async () => {
      try {
        await getJson(`/api/agents/${agent.id}/rollback`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
        setAiAgentStatus(`Rollback uitgevoerd voor "${agent.name}".`);
        await refreshAiAgents();
      } catch (error) {
        setAiAgentStatus(error.message, true);
      }
    });
    aiAgentsListEl.appendChild(card);
  }
}

async function refreshAiAgents() {
  const tenant = aiTenantSelectEl?.value || aiTenantId || "default";
  aiTenantId = tenant;
  const [agentsResp, bridgeContextResp] = await Promise.all([
    getJson(`/api/agents?tenantId=${encodeURIComponent(tenant)}`).catch(() => ({ items: [] })),
    getJson(`/api/bridge/context?tenantId=${encodeURIComponent(tenant)}`).catch(() => ({ leads: [], conversations: [] }))
  ]);
  aiAgentsCache = Array.isArray(agentsResp?.items) ? agentsResp.items : [];
  aiBridgeContext = {
    leads: Array.isArray(bridgeContextResp?.leads) ? bridgeContextResp.leads : [],
    conversations: Array.isArray(bridgeContextResp?.conversations) ? bridgeContextResp.conversations : []
  };
  if (!aiAgentsCache.some((item) => item.id === aiSelectedAgentId)) {
    aiSelectedAgentId = aiAgentsCache[0]?.id || null;
  }
  renderAiAgentsStats();
  renderAiAgentsList();
  renderAiContextSelectors();
  await refreshSelectedAgentStatsAndEvals();
}

async function refreshSelectedAgentStatsAndEvals() {
  if (!aiSelectedAgentId) {
    aiEvalCasesCache = [];
    renderAiEvalCases();
    if (aiStatRunsEl) aiStatRunsEl.textContent = "0";
    return;
  }
  const [statsResp, casesResp] = await Promise.all([
    getJson(`/api/agents/${aiSelectedAgentId}/stats`).catch(() => ({ stats: { totalRuns: 0 } })),
    getJson(`/api/agents/${aiSelectedAgentId}/evals/cases`).catch(() => ({ items: [] }))
  ]);
  aiEvalCasesCache = Array.isArray(casesResp?.items) ? casesResp.items : [];
  if (aiStatRunsEl) {
    aiStatRunsEl.textContent = String(statsResp?.stats?.totalRuns || 0);
  }
  renderAiEvalCases();
}

async function ensureAiAgentExtraData() {
  if (!aiSelectedAgentId) {
    aiKnowledgeCache = [];
    aiVersionsCache = [];
    aiEvalCasesCache = [];
    renderAiKnowledgeList();
    renderAiVersionsList();
    renderAiEvalCases();
    return;
  }

  const [knowledgeResp, versionsResp, evalCasesResp] = await Promise.all([
    getJson(`/api/agents/${aiSelectedAgentId}/knowledge`).catch(() => ({ items: [] })),
    getJson(`/api/agents/${aiSelectedAgentId}/versions`).catch(() => ({ items: [] })),
    getJson(`/api/agents/${aiSelectedAgentId}/evals/cases`).catch(() => ({ items: [] }))
  ]);
  aiKnowledgeCache = Array.isArray(knowledgeResp?.items) ? knowledgeResp.items : [];
  aiVersionsCache = Array.isArray(versionsResp?.items) ? versionsResp.items : [];
  aiEvalCasesCache = Array.isArray(evalCasesResp?.items) ? evalCasesResp.items : [];
  renderAiKnowledgeList();
  renderAiVersionsList();
  renderAiEvalCases();
}

async function openAiAgentModal(agentId = null) {
  aiSelectedAgentId = agentId || null;
  fillAiAgentForm(getAiSelectedAgent());
  setAiActiveModalTab("general");
  setAiAgentModalStatus("");
  await ensureAiAgentExtraData();
  if (aiAgentModalEl) {
    aiAgentModalEl.classList.remove("hidden");
  }
}

function closeAiAgentModal() {
  if (aiAgentModalEl) {
    aiAgentModalEl.classList.add("hidden");
  }
}

function openAiTestModal() {
  if (aiTestModalEl) {
    aiTestModalEl.classList.remove("hidden");
  }
  setAiTestStatus("");
  renderAiTestMessages();
}

function closeAiTestModal() {
  if (aiTestModalEl) {
    aiTestModalEl.classList.add("hidden");
  }
}

async function saveAiAgent() {
  const payload = buildAiAgentPayloadFromForm();
  if (!payload.name) {
    throw new Error("Naam is verplicht.");
  }
  if (payload.draftConfig.qualification.criteria.length < 2) {
    throw new Error("Minstens 2 kwalificatiecriteria zijn verplicht.");
  }
  if (payload.draftConfig.safety.forbiddenPhrases.length < 1) {
    throw new Error("Minstens 1 verboden frase is verplicht.");
  }

  if (aiSelectedAgentId) {
    await getJson(`/api/agents/${aiSelectedAgentId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
  } else {
    const created = await getJson("/api/agents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    aiSelectedAgentId = created?.item?.id || null;
  }
  await refreshAiAgents();
}

async function addKnowledgeToSelectedAgent() {
  if (!aiSelectedAgentId) {
    throw new Error("Selecteer eerst een agent.");
  }
  await getJson(`/api/agents/${aiSelectedAgentId}/knowledge`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: aiKnowledgeTypeEl?.value || "note",
      sourceUrl: aiKnowledgeUrlEl?.value || "",
      content: aiKnowledgeContentEl?.value || ""
    })
  });
  if (aiKnowledgeUrlEl) aiKnowledgeUrlEl.value = "";
  if (aiKnowledgeContentEl) aiKnowledgeContentEl.value = "";
  await ensureAiAgentExtraData();
}

async function refreshKnowledgeForSelectedAgent() {
  if (!aiSelectedAgentId) throw new Error("Selecteer eerst een agent.");
  await getJson(`/api/agents/${aiSelectedAgentId}/knowledge/refresh`, { method: "POST" });
  await ensureAiAgentExtraData();
}

async function publishSelectedAgent() {
  if (!aiSelectedAgentId) throw new Error("Selecteer eerst een agent.");
  await getJson(`/api/agents/${aiSelectedAgentId}/publish`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ createdBy: "ui" })
  });
  await refreshAiAgents();
  await ensureAiAgentExtraData();
}

async function rollbackSelectedAgent() {
  if (!aiSelectedAgentId) throw new Error("Selecteer eerst een agent.");
  await getJson(`/api/agents/${aiSelectedAgentId}/rollback`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}"
  });
  await refreshAiAgents();
  await ensureAiAgentExtraData();
}

async function archiveSelectedAgent() {
  if (!aiSelectedAgentId) throw new Error("Selecteer eerst een agent.");
  await getJson(`/api/agents/${aiSelectedAgentId}`, { method: "DELETE" });
  aiSelectedAgentId = null;
  closeAiAgentModal();
  await refreshAiAgents();
}

async function addEvalCaseForSelectedAgent() {
  if (!aiSelectedAgentId) throw new Error("Selecteer eerst een agent.");
  await getJson(`/api/agents/${aiSelectedAgentId}/evals/cases`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: aiEvalCaseNameEl?.value || "",
      input: aiEvalCaseInputEl?.value || "",
      expected: aiEvalCaseExpectedEl?.value || ""
    })
  });
  if (aiEvalCaseNameEl) aiEvalCaseNameEl.value = "";
  if (aiEvalCaseInputEl) aiEvalCaseInputEl.value = "";
  if (aiEvalCaseExpectedEl) aiEvalCaseExpectedEl.value = "";
  await refreshSelectedAgentStatsAndEvals();
}

async function runEvalForSelectedAgent() {
  if (!aiSelectedAgentId) throw new Error("Selecteer eerst een agent.");
  const result = await getJson(`/api/agents/${aiSelectedAgentId}/evals/run`, { method: "POST" });
  const avg = result?.summary?.avgScore;
  await refreshSelectedAgentStatsAndEvals();
  return `Eval klaar. Cases: ${result?.summary?.total || 0}, gemiddelde score: ${Number(avg || 0).toFixed(2)}%.`;
}

async function sendAiTestMessage() {
  if (!aiSelectedAgentId) throw new Error("Selecteer eerst een agent.");
  const message = String(aiTestInputEl?.value || "").trim();
  if (!message) throw new Error("Bericht mag niet leeg zijn.");

  aiTestMessages.push({ role: "user", content: message });
  renderAiTestMessages();
  if (aiTestInputEl) aiTestInputEl.value = "";

  const context = {
    leadId: aiTestLeadContextEl?.value || "",
    conversationId: aiTestConversationContextEl?.value || ""
  };

  const result = await getJson("/api/agents/test", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      agentId: aiSelectedAgentId,
      tenantId: aiTenantId,
      messages: aiTestMessages,
      context
    })
  });

  aiTestMessages.push({ role: "assistant", content: result.reply || "" });
  renderAiTestMessages();
  if (aiTestMetaEl) {
    aiTestMetaEl.textContent = `Tokens in/out: ${result?.tokens?.in || 0}/${result?.tokens?.out || 0} • Cost: €${Number(result?.cost || 0).toFixed(4)} • Latency: ${result?.latencyMs || 0}ms`;
  }
}

async function refresh() {
  const [cfg, leads, webhooksResp, conversationsResp] = await Promise.all([
    getJson("/api/config"),
    getJson("/api/leads"),
    getJson("/api/webhooks").catch(() => ({ items: [] })),
    getJson("/api/conversations").catch(() => ({ items: [] }))
  ]);
  stages = cfg.stages;
  twilioReady = cfg.twilioReady;
  smsReady = Boolean(cfg.smsReady);
  mailgunReady = Boolean(cfg.mailgunReady);
  missingSmsVars = Array.isArray(cfg.missingSmsVars) ? cfg.missingSmsVars : [];
  missingMailgunVars = Array.isArray(cfg.missingMailgunVars) ? cfg.missingMailgunVars : [];
  leadsCache = leads;
  webhooksCache = Array.isArray(webhooksResp?.items) ? webhooksResp.items : [];
  conversationsCache = Array.isArray(conversationsResp?.items) ? conversationsResp.items : [];

  if (!cfg.twilioReady) {
    twilioWarningEl.textContent =
      "Twilio nog niet geconfigureerd. Bellen vanuit de CRM is uitgeschakeld. Ontbrekend: " +
      cfg.missingTwilioVars.join(", ");
  } else {
    twilioWarningEl.textContent = "";
  }

  renderBoard(leads);
  renderPipelineEditor(stages);
  renderPipelineCrmBoard(leads);
  renderLeadsTable(leads);
  updateConversationOwnerFilter(conversationsCache);
  renderConversations();
  renderWebhooks(webhooksCache);
  if (aiTenantSelectEl && !aiTenantSelectEl.value) {
    aiTenantSelectEl.value = aiTenantId;
  }
  await refreshAiAgents().catch((error) => {
    setAiAgentStatus(error.message, true);
  });
  if (pipelineLeadModalEl && !pipelineLeadModalEl.classList.contains("hidden")) {
    const activeLead = getActivePipelineLead();
    if (!activeLead) {
      hidePipelineLeadModal();
    } else {
      populatePipelineLeadModal(activeLead);
    }
  }
  if (pendingCallLeadId && !findLeadById(pendingCallLeadId)) {
    setPendingCallLeadId(null);
    hideCallResultModal();
  }
  maybeOpenCallResultModalOnReturn();
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(form);
  const payload = {
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    company: formData.get("company"),
    notes: formData.get("notes")
  };

  try {
    await getJson("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    form.reset();
    setStatus("Lead toegevoegd.");
    await refresh();
  } catch (error) {
    setStatus(error.message, true);
  }
});

openCallResultBtn.addEventListener("click", openCallResultModal);
closeCallResultBtn.addEventListener("click", hideCallResultModal);
callResultModal.addEventListener("click", (event) => {
  if (event.target === callResultModal) {
    hideCallResultModal();
  }
});

if (closePipelineLeadModalBtn) {
  closePipelineLeadModalBtn.addEventListener("click", hidePipelineLeadModal);
}

if (pipelineLeadModalEl) {
  pipelineLeadModalEl.addEventListener("click", (event) => {
    if (event.target === pipelineLeadModalEl) {
      hidePipelineLeadModal();
    }
  });
}

window.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") {
    return;
  }
  if (pipelineLeadModalEl && !pipelineLeadModalEl.classList.contains("hidden")) {
    hidePipelineLeadModal();
  }
  if (aiAgentModalEl && !aiAgentModalEl.classList.contains("hidden")) {
    closeAiAgentModal();
  }
  if (aiTestModalEl && !aiTestModalEl.classList.contains("hidden")) {
    closeAiTestModal();
  }
});

if (pipelineLeadSaveBtn) {
  pipelineLeadSaveBtn.addEventListener("click", async () => {
    pipelineLeadSaveBtn.disabled = true;
    try {
      await saveActivePipelineLead();
      setPipelineLeadStatus("Lead opgeslagen.");
    } catch (error) {
      setPipelineLeadStatus(error.message, true);
    } finally {
      pipelineLeadSaveBtn.disabled = false;
    }
  });
}

if (pipelineLeadCallBtn) {
  pipelineLeadCallBtn.addEventListener("click", async () => {
    pipelineLeadCallBtn.disabled = true;
    try {
      const message = await callActivePipelineLead();
      setPipelineLeadStatus(message);
    } catch (error) {
      setPipelineLeadStatus(error.message, true);
    } finally {
      pipelineLeadCallBtn.disabled = !twilioReady;
    }
  });
}

if (pipelineLeadSmsSendBtn) {
  pipelineLeadSmsSendBtn.addEventListener("click", async () => {
    pipelineLeadSmsSendBtn.disabled = true;
    try {
      const message = await sendSmsToActivePipelineLead();
      setPipelineLeadStatus(message);
    } catch (error) {
      setPipelineLeadStatus(error.message, true);
    } finally {
      pipelineLeadSmsSendBtn.disabled = false;
    }
  });
}

if (pipelineLeadDeleteBtn) {
  pipelineLeadDeleteBtn.addEventListener("click", async () => {
    const lead = getActivePipelineLead();
    if (!lead) {
      setPipelineLeadStatus("Lead niet gevonden.", true);
      return;
    }
    const confirmed = window.confirm(`Lead "${lead.name}" verwijderen?`);
    if (!confirmed) {
      return;
    }
    pipelineLeadDeleteBtn.disabled = true;
    try {
      await deleteActivePipelineLead();
      setStatus(`Lead "${lead.name}" verwijderd.`);
    } catch (error) {
      setPipelineLeadStatus(error.message, true);
    } finally {
      pipelineLeadDeleteBtn.disabled = false;
    }
  });
}

outcomeButtons.forEach((button) => {
  button.addEventListener("click", async () => {
    await applyCallOutcome(button.dataset.outcome);
  });
});
window.addEventListener("blur", () => {
  if (pendingCallLeadId) {
    hasBlurredSincePending = true;
  }
});
window.addEventListener("focus", maybeOpenCallResultModalOnReturn);

sidebarTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    setActiveTab(tab.dataset.tab);
    if (tab.dataset.tab === "ai-agent") {
      refreshAiAgents().catch((error) => setAiAgentStatus(error.message, true));
    }
  });
});

if (leadsSearchInput) {
  leadsSearchInput.addEventListener("input", () => {
    leadsSearchQuery = leadsSearchInput.value || "";
    renderLeadsTable(leadsCache);
  });
}

conversationTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    conversationTab = tab.dataset.conversationTab || "all";
    renderConversations();
  });
});

if (conversationSearchInput) {
  conversationSearchInput.addEventListener("input", () => {
    conversationQuery = conversationSearchInput.value || "";
    renderConversations();
  });
}

if (conversationOwnerFilter) {
  conversationOwnerFilter.addEventListener("change", () => {
    conversationOwner = conversationOwnerFilter.value || "all";
    renderConversations();
  });
}

if (conversationStatusFilter) {
  conversationStatusFilter.addEventListener("change", () => {
    conversationStatusFilterValue = conversationStatusFilter.value || "all";
    renderConversations();
  });
}

if (conversationThreadStatusEl) {
  conversationThreadStatusEl.addEventListener("change", async () => {
    try {
      await updateActiveConversationStatus(conversationThreadStatusEl.value);
      setConversationStatus("Status bijgewerkt.");
    } catch (error) {
      setConversationStatus(error.message, true);
    }
  });
}

if (conversationMarkReadBtn) {
  conversationMarkReadBtn.addEventListener("click", async () => {
    conversationMarkReadBtn.disabled = true;
    try {
      await markActiveConversationAsRead();
      setConversationStatus("Gemarkeerd als gelezen.");
    } catch (error) {
      setConversationStatus(error.message, true);
    } finally {
      renderConversations();
    }
  });
}

if (conversationReplyChannelEl) {
  conversationReplyChannelEl.addEventListener("change", () => {
    setConversationStatus("");
    updateConversationReplyUi();
  });
}

if (conversationSendReplyBtn) {
  conversationSendReplyBtn.addEventListener("click", async () => {
    conversationSendReplyBtn.disabled = true;
    try {
      await sendReplyToActiveConversation();
      setConversationStatus("Antwoord verstuurd.");
    } catch (error) {
      setConversationStatus(error.message, true);
    } finally {
      updateConversationReplyUi();
    }
  });
}

if (conversationCallLeadBtn) {
  conversationCallLeadBtn.addEventListener("click", async () => {
    conversationCallLeadBtn.disabled = true;
    try {
      const message = await callLeadFromActiveConversation();
      setConversationStatus(message);
    } catch (error) {
      setConversationStatus(error.message, true);
    } finally {
      updateConversationReplyUi();
    }
  });
}

if (aiTenantSelectEl) {
  aiTenantSelectEl.addEventListener("change", async () => {
    aiTenantId = aiTenantSelectEl.value || "default";
    try {
      await refreshAiAgents();
      setAiAgentStatus(`Tenant geladen: ${aiTenantId}`);
    } catch (error) {
      setAiAgentStatus(error.message, true);
    }
  });
}

if (aiRefreshBtn) {
  aiRefreshBtn.addEventListener("click", async () => {
    aiRefreshBtn.disabled = true;
    try {
      await refreshAiAgents();
      setAiAgentStatus("AI agents ververst.");
    } catch (error) {
      setAiAgentStatus(error.message, true);
    } finally {
      aiRefreshBtn.disabled = false;
    }
  });
}

if (aiCreateAgentBtn) {
  aiCreateAgentBtn.addEventListener("click", async () => {
    aiSelectedAgentId = null;
    aiKnowledgeCache = [];
    aiVersionsCache = [];
    aiEvalCasesCache = [];
    await openAiAgentModal(null);
  });
}

if (closeAiAgentModalBtn) {
  closeAiAgentModalBtn.addEventListener("click", closeAiAgentModal);
}

if (aiAgentModalEl) {
  aiAgentModalEl.addEventListener("click", (event) => {
    if (event.target === aiAgentModalEl) {
      closeAiAgentModal();
    }
  });
}

aiAgentModalTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    setAiActiveModalTab(tab.dataset.aiTab || "general");
  });
});

if (aiAgentSaveBtn) {
  aiAgentSaveBtn.addEventListener("click", async () => {
    aiAgentSaveBtn.disabled = true;
    try {
      await saveAiAgent();
      setAiAgentModalStatus("Agent opgeslagen.");
    } catch (error) {
      setAiAgentModalStatus(error.message, true);
    } finally {
      aiAgentSaveBtn.disabled = false;
    }
  });
}

if (aiKnowledgeAddBtn) {
  aiKnowledgeAddBtn.addEventListener("click", async () => {
    aiKnowledgeAddBtn.disabled = true;
    try {
      await addKnowledgeToSelectedAgent();
      setAiAgentModalStatus("Knowledge bron toegevoegd.");
    } catch (error) {
      setAiAgentModalStatus(error.message, true);
    } finally {
      aiKnowledgeAddBtn.disabled = false;
    }
  });
}

if (aiKnowledgeRefreshBtn) {
  aiKnowledgeRefreshBtn.addEventListener("click", async () => {
    aiKnowledgeRefreshBtn.disabled = true;
    try {
      await refreshKnowledgeForSelectedAgent();
      setAiAgentModalStatus("Knowledge bronnen gesynchroniseerd.");
    } catch (error) {
      setAiAgentModalStatus(error.message, true);
    } finally {
      aiKnowledgeRefreshBtn.disabled = false;
    }
  });
}

if (aiAgentPublishBtn) {
  aiAgentPublishBtn.addEventListener("click", async () => {
    aiAgentPublishBtn.disabled = true;
    try {
      await saveAiAgent();
      await publishSelectedAgent();
      setAiAgentModalStatus("Agent gepubliceerd.");
    } catch (error) {
      setAiAgentModalStatus(error.message, true);
    } finally {
      aiAgentPublishBtn.disabled = false;
    }
  });
}

if (aiAgentRollbackBtn) {
  aiAgentRollbackBtn.addEventListener("click", async () => {
    aiAgentRollbackBtn.disabled = true;
    try {
      await rollbackSelectedAgent();
      fillAiAgentForm(getAiSelectedAgent());
      setAiAgentModalStatus("Rollback uitgevoerd.");
    } catch (error) {
      setAiAgentModalStatus(error.message, true);
    } finally {
      aiAgentRollbackBtn.disabled = false;
    }
  });
}

if (aiAgentDeleteBtn) {
  aiAgentDeleteBtn.addEventListener("click", async () => {
    const active = getAiSelectedAgent();
    if (!active) {
      setAiAgentModalStatus("Geen agent geselecteerd.", true);
      return;
    }
    const confirmed = window.confirm(`Agent "${active.name}" archiveren?`);
    if (!confirmed) return;
    aiAgentDeleteBtn.disabled = true;
    try {
      await archiveSelectedAgent();
      setAiAgentStatus(`Agent "${active.name}" gearchiveerd.`);
    } catch (error) {
      setAiAgentModalStatus(error.message, true);
    } finally {
      aiAgentDeleteBtn.disabled = false;
    }
  });
}

if (aiAgentTestOpenBtn) {
  aiAgentTestOpenBtn.addEventListener("click", () => {
    aiTestMessages = [];
    renderAiTestMessages();
    openAiTestModal();
  });
}

if (closeAiTestModalBtn) {
  closeAiTestModalBtn.addEventListener("click", closeAiTestModal);
}

if (aiTestModalEl) {
  aiTestModalEl.addEventListener("click", (event) => {
    if (event.target === aiTestModalEl) {
      closeAiTestModal();
    }
  });
}

if (aiTestSendBtn) {
  aiTestSendBtn.addEventListener("click", async () => {
    aiTestSendBtn.disabled = true;
    try {
      await sendAiTestMessage();
      setAiTestStatus("Bericht verwerkt.");
      await refreshSelectedAgentStatsAndEvals();
    } catch (error) {
      setAiTestStatus(error.message, true);
    } finally {
      aiTestSendBtn.disabled = false;
    }
  });
}

if (aiEvalAddCaseBtn) {
  aiEvalAddCaseBtn.addEventListener("click", async () => {
    aiEvalAddCaseBtn.disabled = true;
    try {
      await addEvalCaseForSelectedAgent();
      setAiEvalStatus("Eval case toegevoegd.");
    } catch (error) {
      setAiEvalStatus(error.message, true);
    } finally {
      aiEvalAddCaseBtn.disabled = false;
    }
  });
}

if (aiEvalRunBtn) {
  aiEvalRunBtn.addEventListener("click", async () => {
    aiEvalRunBtn.disabled = true;
    try {
      const message = await runEvalForSelectedAgent();
      setAiEvalStatus(message);
    } catch (error) {
      setAiEvalStatus(error.message, true);
    } finally {
      aiEvalRunBtn.disabled = false;
    }
  });
}

if (togglePipelineSettingsBtn) {
  togglePipelineSettingsBtn.addEventListener("click", () => {
    setPipelineSettingsOpen(!pipelineSettingsOpen);
  });
}

if (pipelineListEl) {
  pipelineListEl.addEventListener("dragover", (event) => {
    if (!draggingPipelineRow) {
      return;
    }
    event.preventDefault();
    const nextRow = getPipelineRowAfterPointer(pipelineListEl, event.clientY);
    if (!nextRow) {
      pipelineListEl.appendChild(draggingPipelineRow);
      return;
    }
    if (nextRow !== draggingPipelineRow) {
      pipelineListEl.insertBefore(draggingPipelineRow, nextRow);
    }
  });

  pipelineListEl.addEventListener("drop", (event) => {
    if (!draggingPipelineRow) {
      return;
    }
    event.preventDefault();
    updatePipelineRowIndexes();
    setPipelineStatus("");
  });
}

if (addPipelineDealBtn) {
  addPipelineDealBtn.addEventListener("click", () => {
    setActiveTab("dashboard");
    const nameInput = form?.querySelector('input[name="name"]');
    if (nameInput) {
      nameInput.focus();
      nameInput.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  });
}

if (createWebhookBtn) {
  createWebhookBtn.addEventListener("click", async () => {
    const name = newWebhookNameInput?.value?.trim() || "";
    const source = newWebhookSourceInput?.value?.trim() || "";
    if (!name) {
      setWebhookStatus("Geef een naam voor de webhook.", true);
      return;
    }

    createWebhookBtn.disabled = true;
    try {
      await createCatchWebhook({ name, source });
      if (newWebhookNameInput) {
        newWebhookNameInput.value = "";
      }
      setWebhookStatus("Catch webhook aangemaakt.");
      await refresh();
    } catch (error) {
      setWebhookStatus(error.message, true);
    } finally {
      createWebhookBtn.disabled = false;
    }
  });
}

if (addStageBtn) {
  addStageBtn.addEventListener("click", () => {
    if (!pipelineListEl) {
      return;
    }
    setPipelineSettingsOpen(true);
    const newRow = createPipelineRow("", "");
    pipelineListEl.appendChild(newRow);
    updatePipelineRowIndexes();
    const input = newRow.querySelector(".pipeline-stage-input");
    input?.focus();
    setPipelineStatus("");
  });
}

if (savePipelineBtn) {
  savePipelineBtn.addEventListener("click", async () => {
    const payload = collectPipelinePayload();
    if (payload.error) {
      setPipelineStatus(payload.error, true);
      return;
    }

    savePipelineBtn.disabled = true;
    try {
      const result = await getJson("/api/pipeline", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const movedText = result.reassignedLeads
        ? ` ${result.reassignedLeads} lead(s) kregen automatisch een geldige stage.`
        : "";
      setPipelineStatus(`Pipeline opgeslagen.${movedText}`);
      await refresh();
    } catch (error) {
      setPipelineStatus(error.message, true);
    } finally {
      savePipelineBtn.disabled = false;
    }
  });
}

const defaultTab = sidebarTabs.find((tab) => tab.classList.contains("is-active"))?.dataset.tab || "dashboard";
setActiveTab(defaultTab);
setPipelineSettingsOpen(false);

toggleCallLogButton();
refresh().catch((error) => setStatus(error.message, true));

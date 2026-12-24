// src/background.js

importScripts("i18n.js", "prompts.js", "providers.js", "crypto.js");

console.log("[VSLH] background v1.7.0 started");

const ANKI_URL = "http://127.0.0.1:8765";
const SUPPORTED_HOSTS = /(^|\\.)(youtube\\.com|youtu\\.be|bilibili\\.com)$/;
const VAULTS_KEY = "vslhVaults"; // chrome.storage.local: { provider: encryptedKeyBlob }

// ---------- UI LANGUAGE ----------

function getUiLang(callback) {
  chrome.storage.sync.get({ uiLang: "en" }, (items) => {
    callback(items.uiLang || "en");
  });
}

// ---------- CONTEXT MENU (i18n, all sites; content script injected on demand) ----------

function createContextMenu() {
  getUiLang((lang) => {
    chrome.contextMenus.removeAll(() => {
      chrome.contextMenus.create({
        id: "explain-word-in-context",
        title: t("menuExplain", lang),
        contexts: ["selection", "page", "video"],
      });
    });
  });
}

chrome.runtime.onInstalled.addListener(createContextMenu);
chrome.runtime.onStartup.addListener(createContextMenu);

// Recreate the menu when the UI language changes
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === "sync" && changes.uiLang) {
    createContextMenu();
  }
});

// Ensure the menu exists on every service worker start (reloads don't fire onInstalled)
createContextMenu();

// ---------- PROMPT ----------

function buildPrompt(payload, settings, uiLang) {
  const custom = (settings.customPrompt || "").trim();
  const template = custom || PROMPTS[uiLang] || PROMPTS.en;

  const vars = {
    nativeLanguage: settings.nativeLanguage || "en-US",
    learningLanguage: settings.learningLanguage || "zh-CN",
    level: settings.level || "B1",
    selectedText: payload.selectedText || "",
    targetWord: payload.targetWord || "(none)",
    contextBefore: payload.contextBefore || "",
    contextAfter: payload.contextAfter || "",
  };

  let prompt = template.replace(/\{(\w+)\}/g, (m, k) =>
    vars[k] !== undefined ? vars[k] : m,
  );

  // Fallbacks for custom prompts that omit the placeholders:
  if (!template.includes("{selectedText}")) {
    prompt += `\n\nDATA:\n- Sentence: "${vars.selectedText}"\n- Word: "${vars.targetWord}"\n- Context: "${vars.contextBefore} [...] ${vars.contextAfter}"`;
  }
  if (!template.includes("{nativeLanguage}")) {
    prompt =
      `Native language: ${vars.nativeLanguage}. Learning language: ${vars.learningLanguage}. CEFR level: ${vars.level}.\n\n` +
      prompt;
  }

  return prompt;
}

// ---------- API KEYS (per provider, encrypted, local only) ----------

// Returns the decrypted API key for `provider`, or null if none is stored.
// Keys live in chrome.storage.local under vslhVaults[provider], encrypted at rest
// with the device key (AES-256-GCM). There is one key per provider — the key of
// provider A is never sent to provider B.
async function getApiKey(provider) {
  const local = await chrome.storage.local.get({ [VAULTS_KEY]: {} });
  const blob = (local[VAULTS_KEY] || {})[provider];
  if (!blob) return null;
  return decryptWithDeviceKey(blob);
}

function providerLabel(providerName) {
  return getProvider(providerName).label;
}

// ---------- ANKI (with patience and retries) ----------

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function ankiAction(action, params = {}) {
  const MAX_RETRIES = 30; // 30 attempts x 2 s = 60 seconds of patience

  for (let i = 0; i < MAX_RETRIES; i++) {
    try {
      const response = await fetch(ANKI_URL, {
        method: "POST",
        body: JSON.stringify({ action, version: 6, params }),
        headers: { "Content-Type": "application/json" },
      });
      const data = await response.json();

      if (!data.error) return data;

      const errorMsg = String(data.error);
      if (
        errorMsg.includes("database is locked") ||
        errorMsg.includes("busy")
      ) {
        console.log(`Anki busy (attempt ${i + 1}/${MAX_RETRIES}). Waiting...`);
        await wait(2000);
        continue;
      }

      return data;
    } catch (e) {
      // HTTP connection failed (Anki closed) — wait and retry
      console.log(`Anki connection error (attempt ${i + 1}). Waiting...`);
      await wait(2000);
    }
  }
  return { error: "timeout" };
}

// Quick check for the "Test Anki connection" button (fails fast, 3 s timeout).
async function ankiQuickCheck() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const response = await fetch(ANKI_URL, {
      method: "POST",
      body: JSON.stringify({
        action: "guiCurrentCard",
        version: 6,
        params: {},
      }),
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
    });
    const data = await response.json();
    return { ok: true, data };
  } catch (e) {
    return { ok: false, kind: "connect" };
  } finally {
    clearTimeout(timer);
  }
}

// Strip any HTML from the AI explanation and escape the rest, keeping only <br> for line breaks.
function sanitizeExplanation(text) {
  return String(text || "")
    .replace(/<[^>]*>/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/\n/g, "<br>");
}

// ---------- AI CALL (provider dispatch) ----------

async function callAI(payload, settings, lang) {
  const providerName = settings.provider || "openai";
  const provider = getProvider(providerName);
  const apiKey = await getApiKey(providerName);
  if (!apiKey) {
    throw new Error(
      formatMessage(t("noProviderApiKey", lang), {
        provider: providerLabel(providerName),
      }),
    );
  }

  const model = settings.model || provider.defaultModel;
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey}`,
  };
  if (providerName === "openrouter") {
    headers["X-Title"] = "Video Subtitle Language Helper";
  }

  const response = await fetch(provider.baseUrl + "/chat/completions", {
    method: "POST",
    headers,
    body: JSON.stringify(
      provider.buildRequest(buildPrompt(payload, settings, lang), model),
    ),
  });
  const data = await response.json();
  if (data.error)
    throw new Error(data.error.message || JSON.stringify(data.error));

  const explanation = provider.parse(data);
  if (!explanation) throw new Error("empty response");
  return explanation;
}

// ---------- MESSAGES ----------

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "SUBTITLE_METADATA") {
    if (
      !sender.tab?.id ||
      sender.frameId !== 0 ||
      !/^https:\/\/www\.(youtube|bilibili)\.com\//.test(sender.url || "")
    )
      return;
    chrome.scripting
      .executeScript({
        target: { tabId: sender.tab.id },
        world: "MAIN",
        files: ["src/player.js"],
      })
      .then(
        (results) => sendResponse(results[0]?.result || null),
        () => sendResponse(null),
      );
    return true;
  }
  if (message.type === "CALL_IA") {
    chrome.storage.sync.get(
      [
        "model",
        "provider",
        "nativeLanguage",
        "learningLanguage",
        "level",
        "customPrompt",
        "uiLang",
      ],
      async (settings) => {
        const lang = settings.uiLang || "en";
        try {
          const explanation = await callAI(message.payload, settings, lang);
          sendResponse({ explanation });
        } catch (e) {
          sendResponse({
            error: true,
            explanation: t("errorPrefix", lang) + e.message,
          });
        }
      },
    );
    return true;
  }

  if (message.type === "TEST_IA") {
    // Minimal request to the selected provider to validate its stored key.
    chrome.storage.sync.get(
      { provider: "openai", model: "", uiLang: "en" },
      async (settings) => {
        const lang = settings.uiLang || "en";
        const providerName = settings.provider || "openai";
        try {
          const provider = getProvider(providerName);
          const apiKey = await getApiKey(providerName);
          if (!apiKey) {
            throw new Error(
              formatMessage(t("noProviderApiKey", lang), {
                provider: providerLabel(providerName),
              }),
            );
          }
          const model = settings.model || provider.defaultModel;
          const response = await fetch(provider.baseUrl + "/chat/completions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              ...provider.buildRequest("ping", model),
              max_tokens: 1,
            }),
          });
          const data = await response.json();
          if (data.error)
            throw new Error(data.error.message || JSON.stringify(data.error));
          sendResponse({ ok: true, model });
        } catch (e) {
          sendResponse({ ok: false, error: e.message });
        }
      },
    );
    return true;
  }

  if (message.type === "SEND_TO_ANKI") {
    chrome.storage.sync.get(
      { uiLang: "en", ankiField: "Meaning" },
      (settings) => {
        const lang = settings.uiLang || "en";
        const field = settings.ankiField || "Meaning";
        (async () => {
          try {
            // 1. Robust note detection (Reviewer or Browser)
            let resCard = await ankiAction("guiCurrentCard");
            let noteId = resCard?.result?.note;

            if (!noteId) {
              const resSel = await ankiAction("guiSelectedNotes");
              if (resSel?.result?.length) noteId = resSel.result[0];
            }

            if (!noteId)
              return sendResponse({
                success: false,
                error: t("ankiNoNote", lang),
              });

            // 2. Get note info
            const info = await ankiAction("notesInfo", { notes: [noteId] });
            const noteFields = info.result[0].fields;
            if (!noteFields || !noteFields[field]) {
              return sendResponse({
                success: false,
                error: formatMessage(t("ankiFieldMissing", lang), { field }),
              });
            }
            const currentValue = noteFields[field].value;

            // 3. Separator with space (no green line)
            const separator = `<br><div style="margin-top:0px; padding-top:0px; color: inherit; font-family: inherit;">`;
            const newValue = `${currentValue}${separator}<strong>IA Contexto:</strong><br>${sanitizeExplanation(message.payload.explanation)}</div>`;

            // 4. Update fields
            const update = await ankiAction("updateNoteFields", {
              note: { id: noteId, fields: { [field]: newValue } },
            });

            // 5. Force refresh so other extensions don't revert the change
            await ankiAction("guiBrowse", { query: `nid:${noteId}` });

            // 6. Force sync (only if there was no error saving)
            if (!update.error) {
              await ankiAction("sync");
            }

            const errMsg =
              update.error === "timeout"
                ? t("ankiTimeout", lang)
                : update.error;
            sendResponse({ success: !update.error, error: errMsg });
          } catch (e) {
            sendResponse({ success: false, error: e.message });
          }
        })();
      },
    );
    return true;
  }

  if (message.type === "TEST_ANKI") {
    chrome.storage.sync.get({ uiLang: "en" }, (settings) => {
      (async () => {
        const check = await ankiQuickCheck();
        if (!check.ok) {
          return sendResponse({ ok: false, kind: "connect" });
        }
        let noteId = check.data?.result?.note || null;
        if (!noteId) {
          const resSel = await ankiAction("guiSelectedNotes");
          if (resSel?.result?.length) noteId = resSel.result[0];
        }
        sendResponse({ ok: true, noteId: noteId || null });
      })();
    });
    return true;
  }
});

// ---------- CONTEXT MENU CLICK ----------

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (!tab || !tab.id) return;

  const deliver = () => {
    chrome.tabs.sendMessage(tab.id, { type: "CONTEXT_MENU_CALL_IA" }, () => {
      if (chrome.runtime.lastError) {
        // No content script on this page yet (or stale page): inject on the fly.
        // Clicking the context menu item grants the activeTab permission.
        chrome.scripting.insertCSS(
          { target: { tabId: tab.id }, files: ["src/panel.css"] },
          () => {
            chrome.scripting.executeScript(
              {
                target: { tabId: tab.id },
                files: [
                  "src/i18n.js",
                  "src/subtitles.js",
                  "src/contentScript.js",
                ],
              },
              () => {
                if (chrome.runtime.lastError) return; // restricted page (chrome://, Web Store, PDF, ...)
                chrome.tabs.sendMessage(
                  tab.id,
                  { type: "CONTEXT_MENU_CALL_IA" },
                  () => {},
                );
              },
            );
          },
        );
      }
    });
  };

  // On supported video sites the content script is already injected; fallback covers the rest.
  deliver();
});

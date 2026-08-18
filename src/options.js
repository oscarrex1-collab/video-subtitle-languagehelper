// src/options.js

let uiLang = "en";
let savedSnapshot = null;
let prevProvider = "openai";

// ---------- STATUS ----------

function setStatus(text, isError) {
  const el = document.getElementById("status");
  if (!el) return;
  el.textContent = text || "";
  el.className = isError ? "err" : "ok";
  if (text)
    setTimeout(() => {
      el.textContent = "";
      el.className = "";
    }, 6000);
}

// ---------- LANGUAGE ----------

function applyLang(lang) {
  uiLang = lang;
  document.documentElement.lang = lang;
  applyLanguage(document, lang);
  populateLanguageSelect(
    document.getElementById("nativeLanguage"),
    lang,
    document.getElementById("nativeLanguage").value,
  );
  populateLanguageSelect(
    document.getElementById("learningLanguage"),
    lang,
    document.getElementById("learningLanguage").value,
  );
  updateProviderUi();
}

function getEffectivePrompt(callback) {
  // The textarea shows the effective prompt: custom if set, otherwise the default for the UI language.
  const custom = document.getElementById("customPrompt");
  chrome.storage.sync.get({ customPrompt: "" }, (items) => {
    const saved = (items.customPrompt || "").trim();
    if (saved) {
      custom.value = saved;
    } else {
      custom.value = PROMPTS[uiLang] || PROMPTS.en;
    }
    if (callback) callback();
  });
}

// ---------- PROVIDER ----------

function defaultModelFor(provider) {
  return (PROVIDERS[provider] && PROVIDERS[provider].defaultModel) || "gpt-4o";
}

function populateModelList(provider) {
  const dl = document.getElementById("modelList");
  if (!dl) return;
  dl.innerHTML = "";
  const models = (PROVIDERS[provider] && PROVIDERS[provider].models) || [];
  models.forEach((m) => {
    const option = document.createElement("option");
    option.value = m;
    dl.appendChild(option);
  });
}

function providerDisplayName(provider) {
  return (PROVIDERS[provider] && PROVIDERS[provider].label) || provider;
}

// Refresh the per-provider UI: key field label, status line, placeholder, hint.
function updateProviderUi() {
  const provider = document.getElementById("provider").value;
  const label = document.getElementById("apiKeyLabel");
  if (label)
    label.textContent = formatMessage(t("labelApiKeyProvider", uiLang), {
      provider: providerDisplayName(provider),
    });
  document.getElementById("apiKey").placeholder =
    provider === "openrouter" ? "sk-or-..." : "sk-...";

  chrome.storage.local.get({ vslhVaults: {} }, (items) => {
    const vaults = items.vslhVaults || {};
    const statusEl = document.getElementById("providerKeyStatus");
    const hintEl = document.getElementById("providerKeyHint");
    if (!statusEl) return;
    if (vaults[provider]) {
      statusEl.textContent = formatMessage(t("providerKeySaved", uiLang), {
        provider: providerDisplayName(provider),
      });
      statusEl.className = "help key-status-ok";
      if (hintEl) {
        hintEl.textContent = t("providerKeyExistsHint", uiLang);
        hintEl.style.display = "block";
      }
    } else {
      statusEl.textContent = formatMessage(t("providerKeyMissing", uiLang), {
        provider: providerDisplayName(provider),
      });
      statusEl.className = "help key-status-missing";
      if (hintEl) hintEl.style.display = "none";
    }
  });
}

function onProviderChange() {
  const provider = document.getElementById("provider").value;
  populateModelList(provider);
  const model = document.getElementById("model");
  // Keep a user-typed custom model; swap only if empty or equal to the old default.
  if (!model.value.trim() || model.value === defaultModelFor(prevProvider)) {
    model.value = defaultModelFor(provider);
  }
  prevProvider = provider;
  document.getElementById("apiKey").value = "";
  setTestKeyStatus("");
  updateProviderUi();
  updateDirtyState();
}

// ---------- UNSAVED CHANGES INDICATOR ----------

// Returns the form values exactly as saveOptions would persist them.
function getFormValues() {
  const promptText = document.getElementById("customPrompt").value.trim();
  const defaultPrompt = (PROMPTS[uiLang] || PROMPTS.en).trim();
  const customPrompt =
    promptText && promptText !== defaultPrompt ? promptText : "";
  return {
    provider: document.getElementById("provider").value,
    model:
      document.getElementById("model").value.trim() ||
      defaultModelFor(document.getElementById("provider").value),
    nativeLanguage: document.getElementById("nativeLanguage").value || "en-US",
    learningLanguage:
      document.getElementById("learningLanguage").value || "zh-CN",
    level: document.getElementById("level").value || "B1",
    ankiField: document.getElementById("ankiField").value.trim() || "Meaning",
    customPrompt,
    apiKey: document.getElementById("apiKey").value.trim(), // write-only: always "" after load/save
  };
}

function updateDirtyState() {
  if (!savedSnapshot) return;
  const current = getFormValues();
  const dirty = JSON.stringify(current) !== JSON.stringify(savedSnapshot);
  const badge = document.getElementById("dirtyBadge");
  const saveBtn = document.getElementById("save");
  if (badge) badge.hidden = !dirty;
  if (saveBtn) saveBtn.classList.toggle("dirty", dirty);
}

function takeSnapshot() {
  savedSnapshot = getFormValues();
  updateDirtyState();
}

// ---------- API KEYS (per provider, encrypted with device key, local only) ----------

async function saveProviderKey(provider, apiKey) {
  const local = await chrome.storage.local.get({ vslhVaults: {} });
  const vaults = local.vslhVaults || {};
  vaults[provider] = await encryptWithDeviceKey(apiKey);
  await chrome.storage.local.set({ vslhVaults: vaults });
}

async function removeProviderKey(provider) {
  const local = await chrome.storage.local.get({ vslhVaults: {} });
  const vaults = local.vslhVaults || {};
  delete vaults[provider];
  await chrome.storage.local.set({ vslhVaults: vaults });
}

// ---------- SAVE / RESTORE ----------

function saveOptions() {
  const provider = document.getElementById("provider").value;
  const model =
    document.getElementById("model").value.trim() || defaultModelFor(provider);
  const nativeLanguage =
    document.getElementById("nativeLanguage").value || "en-US";
  const learningLanguage =
    document.getElementById("learningLanguage").value || "zh-CN";
  const level = document.getElementById("level").value || "B1";
  const ankiField =
    document.getElementById("ankiField").value.trim() || "Meaning";

  // If the prompt is identical to the current default, store "" so it keeps following the UI language.
  const promptText = document.getElementById("customPrompt").value.trim();
  const defaultPrompt = (PROMPTS[uiLang] || PROMPTS.en).trim();
  const customPrompt =
    promptText && promptText !== defaultPrompt ? promptText : "";

  const apiKey = document.getElementById("apiKey").value.trim();

  chrome.storage.sync.set(
    {
      provider,
      model,
      nativeLanguage,
      learningLanguage,
      level,
      ankiField,
      customPrompt,
    },
    async () => {
      if (chrome.runtime.lastError) {
        setStatus(t("saveErrorQuota", uiLang), true);
        return;
      }
      let message = t("savedStatus", uiLang);
      let isError = false;

      if (apiKey) {
        // New key for the selected provider → encrypt with the device key and store locally.
        await saveProviderKey(provider, apiKey);
        await chrome.storage.sync.remove("apiKey"); // finish migration of the old synced key
        document.getElementById("apiKey").value = "";
        document.getElementById("legacyNotice").style.display = "none";
        message = formatMessage(t("providerKeySaved", uiLang), {
          provider: providerDisplayName(provider),
        });
      }

      takeSnapshot();
      updateProviderUi();
      setStatus(message, isError);
    },
  );
}

function restoreOptions() {
  chrome.storage.sync.get(
    {
      provider: "openai",
      model: "",
      nativeLanguage: "en-US",
      learningLanguage: "zh-CN",
      level: "B1",
      ankiField: "Meaning",
      customPrompt: "",
      uiLang: "en",
      apiKey: "", // legacy unencrypted key from v1.4.x — used for one-time migration
    },
    (items) => {
      uiLang = items.uiLang || "en";
      populateUiLanguageSelect(document.getElementById("uiLangSelect"), uiLang);
      applyLang(uiLang);

      prevProvider = items.provider || "openai";
      document.getElementById("provider").value = prevProvider;
      populateModelList(prevProvider);
      document.getElementById("model").value =
        items.model || defaultModelFor(prevProvider);
      document.getElementById("nativeLanguage").value =
        items.nativeLanguage || "en-US";
      document.getElementById("learningLanguage").value =
        items.learningLanguage || "zh-CN";
      document.getElementById("level").value = items.level || "B1";
      document.getElementById("ankiField").value = items.ankiField || "Meaning";

      // Migration 1: the v1.5.0 passphrase vault cannot be decrypted anymore (passphrase
      // support was removed). Discard it with a notice so the user re-enters the key.
      chrome.storage.local.get({ vslhVault: null }, (local) => {
        if (local.vslhVault) {
          chrome.storage.local.remove("vslhVault", () => {
            const notice = document.getElementById("legacyNotice");
            if (notice) {
              notice.textContent = t("legacyVaultNotice", uiLang);
              notice.style.display = "block";
            }
          });
        }
      });

      // Migration 2: an unencrypted key in sync storage (v1.4.x) is pre-filled once so the
      // user only has to save. It is never used by the background and is removed on save.
      const legacyKey = (items.apiKey || "").trim();
      if (legacyKey) {
        document.getElementById("apiKey").value = legacyKey;
        const notice = document.getElementById("legacyNotice");
        if (notice) {
          notice.textContent = t("legacyKeyNotice", uiLang);
          notice.style.display = "block";
        }
      }

      updateProviderUi();
    },
  );

  getEffectivePrompt(takeSnapshot);
  refreshSubtitlesTable();
}

function restorePromptDefault() {
  document.getElementById("customPrompt").value = PROMPTS[uiLang] || PROMPTS.en;
  setStatus(t("promptRestored", uiLang), false);
  updateDirtyState();
}

async function removeStoredKey() {
  const provider = document.getElementById("provider").value;
  if (
    !confirm(
      formatMessage(t("removeKeyConfirmProvider", uiLang), {
        provider: providerDisplayName(provider),
      }),
    )
  )
    return;
  await removeProviderKey(provider);
  document.getElementById("apiKey").value = "";
  setTestKeyStatus("");
  updateProviderUi();
  setStatus(t("keyRemoved", uiLang), false);
  takeSnapshot();
}

// ---------- KEY TEST ----------

function setTestKeyStatus(text, isError) {
  const el = document.getElementById("testKeyStatus");
  if (!el) return;
  el.textContent = text || "";
  el.className = isError ? "help key-status-missing" : "help key-status-ok";
}

function testKey() {
  setTestKeyStatus(t("testKeyRunning", uiLang), false);
  chrome.runtime.sendMessage({ type: "TEST_IA" }, (res) => {
    if (!res) {
      setTestKeyStatus(t("testKeyFail", uiLang), true);
      return;
    }
    if (!res.ok) {
      setTestKeyStatus(
        formatMessage(t("testKeyFail", uiLang), { msg: res.error || "?" }),
        true,
      );
      return;
    }
    setTestKeyStatus(
      formatMessage(t("testKeyOk", uiLang), { model: res.model }),
      false,
    );
  });
}

// ---------- SUBTITLES TABLE (safe DOM building — no innerHTML with user data) ----------

function refreshSubtitlesTable() {
  chrome.storage.local.get({ localSubtitlesMapMeta: {} }, (items) => {
    renderSubtitlesSummary(items.localSubtitlesMapMeta || {});
  });
}

function renderSubtitlesSummary(metaMap) {
  const summaryEl = document.getElementById("subsSummary");
  const container = document.getElementById("subsTableContainer");
  if (!summaryEl || !container) return;

  container.innerHTML = "";
  const keys = Object.keys(metaMap || {});

  if (!keys.length) {
    summaryEl.textContent = t("subsEmpty", uiLang);
    return;
  }

  let totalLines = 0;
  keys.forEach((k) => {
    totalLines += metaMap[k].count || 0;
  });
  summaryEl.textContent = formatMessage(t("subsSummary", uiLang), {
    n: keys.length,
    m: totalLines,
  });

  const table = document.createElement("table");
  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  [
    t("colVideo", uiLang),
    t("colLines", uiLang),
    t("colType", uiLang),
    t("colUpdated", uiLang),
    "",
  ].forEach((h) => {
    const th = document.createElement("th");
    th.textContent = h;
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = document.createElement("tbody");
  keys
    .sort((a, b) => (metaMap[b].updatedAt || 0) - (metaMap[a].updatedAt || 0))
    .forEach((key) => {
      const meta = metaMap[key] || {};
      const tr = document.createElement("tr");

      const tdKey = document.createElement("td");
      const code = document.createElement("code");
      code.textContent = key;
      tdKey.appendChild(code);

      const tdCount = document.createElement("td");
      tdCount.textContent = meta.count || 0;

      const tdType = document.createElement("td");
      tdType.textContent = meta.sourceType || t("unknownType", uiLang);

      const tdDate = document.createElement("td");
      tdDate.className = "small";
      tdDate.textContent = meta.updatedAt
        ? new Date(meta.updatedAt).toLocaleString()
        : "-";

      const tdAction = document.createElement("td");
      const delBtn = document.createElement("button");
      delBtn.className = "delete-one";
      delBtn.textContent = "🗑";
      delBtn.title = t("deleteBtnTitle", uiLang);
      delBtn.addEventListener("click", () => deleteOne(key));

      tdAction.appendChild(delBtn);
      tr.appendChild(tdKey);
      tr.appendChild(tdCount);
      tr.appendChild(tdType);
      tr.appendChild(tdDate);
      tr.appendChild(tdAction);
      tbody.appendChild(tr);
    });

  table.appendChild(tbody);
  container.appendChild(table);
}

// ---------- DELETE ----------

function deleteOne(key) {
  if (!confirm(formatMessage(t("deleteOneConfirm", uiLang), { key }))) return;
  chrome.storage.local.get(
    { localSubtitlesMap: {}, localSubtitlesMapMeta: {} },
    (items) => {
      const map = items.localSubtitlesMap || {};
      const meta = items.localSubtitlesMapMeta || {};
      delete map[key];
      delete meta[key];
      chrome.storage.local.set(
        { localSubtitlesMap: map, localSubtitlesMapMeta: meta },
        () => {
          const err = chrome.runtime.lastError;
          if (err) setStatus(t("saveErrorQuota", uiLang), true);
          else {
            setStatus(t("deletedStatus", uiLang), false);
            refreshSubtitlesTable();
          }
        },
      );
    },
  );
}

function clearAllLocalData() {
  if (!confirm(t("clearAllConfirm", uiLang))) return;
  chrome.storage.local.set(
    { localSubtitlesMap: {}, localSubtitlesMapMeta: {} },
    () => {
      const err = chrome.runtime.lastError;
      if (err) setStatus(t("saveErrorQuota", uiLang), true);
      else {
        setStatus(t("clearedStatus", uiLang), false);
        refreshSubtitlesTable();
      }
    },
  );
}

// ---------- ANKI TEST ----------

function setAnkiStatus(text, isError) {
  const el = document.getElementById("ankiStatus");
  if (!el) return;
  el.textContent = text || "";
  el.className = isError ? "err" : "ok";
  if (text)
    setTimeout(() => {
      el.textContent = "";
      el.className = "";
    }, 6000);
}

function testAnkiConnection() {
  setAnkiStatus("…", false);
  chrome.runtime.sendMessage({ type: "TEST_ANKI" }, (res) => {
    if (!res) {
      setAnkiStatus(t("ankiTestFail", uiLang), true);
      return;
    }
    if (!res.ok) {
      setAnkiStatus(t("ankiTestFail", uiLang), true);
      return;
    }
    if (!res.noteId) {
      setAnkiStatus(t("ankiTestNoNote", uiLang), false);
      return;
    }
    setAnkiStatus(
      formatMessage(t("ankiTestOk", uiLang), { id: res.noteId }),
      false,
    );
  });
}

// ---------- INIT ----------

document.addEventListener("DOMContentLoaded", () => {
  restoreOptions();

  document.getElementById("save").addEventListener("click", saveOptions);
  document
    .getElementById("restorePrompt")
    .addEventListener("click", restorePromptDefault);
  document
    .getElementById("clearAllLocalData")
    .addEventListener("click", clearAllLocalData);
  document
    .getElementById("testAnki")
    .addEventListener("click", testAnkiConnection);
  document.getElementById("testKey").addEventListener("click", testKey);
  document
    .getElementById("removeKey")
    .addEventListener("click", removeStoredKey);
  document
    .getElementById("provider")
    .addEventListener("change", onProviderChange);

  document.getElementById("uiLangSelect").addEventListener("change", (e) => {
    const lang = e.target.value;
    chrome.storage.sync.set({ uiLang: lang }, () => {
      applyLang(lang);
      getEffectivePrompt(updateDirtyState); // refresh the default prompt shown, if the user has no custom one
    });
  });

  // Unsaved-changes tracking (the Language selector saves itself and is excluded)
  ["apiKey", "model", "ankiField", "customPrompt"].forEach((id) => {
    document.getElementById(id).addEventListener("input", updateDirtyState);
  });
  ["nativeLanguage", "learningLanguage", "level"].forEach((id) => {
    document.getElementById(id).addEventListener("change", updateDirtyState);
  });

  // Live refresh when subtitles change from the popup (or get deleted)
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (
      areaName === "local" &&
      (changes.localSubtitlesMapMeta || changes.localSubtitlesMap)
    ) {
      refreshSubtitlesTable();
    }
    if (areaName === "local" && changes.vslhVaults) {
      updateProviderUi();
    }
    if (areaName === "sync" && changes.uiLang) {
      const lang = changes.uiLang.newValue || "en";
      document.getElementById("uiLangSelect").value = lang;
      applyLang(lang);
      getEffectivePrompt(updateDirtyState);
    }
  });
});

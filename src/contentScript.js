// src/contentScript.js
// Injected by the manifest on YouTube/Bilibili, and on demand (via activeTab) on any other page.

(function () {
  // Guard against double injection (manifest + on-demand executeScript)
  if (window.__vslhInjected) return;
  window.__vslhInjected = true;

  const PANEL_ID = "subtitle-ia-helper-panel";
  const MESSAGE_ID = "subtitle-ia-helper-message-toast";
  let lastDetectedText = "";
  let uiLang = "en";
  let toastTimer = null;

  // ---------- UI LANGUAGE ----------

  function getUiLang(callback) {
    chrome.storage.sync.get({ uiLang: "en" }, (items) => {
      uiLang = items.uiLang || "en";
      if (callback) callback(uiLang);
    });
  }

  // Re-translate the panel in real time when the language changes
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "sync" && changes.uiLang) {
      uiLang = changes.uiLang.newValue || "en";
      const panel = document.getElementById(PANEL_ID);
      if (panel) applyLanguage(panel, uiLang);
    }
  });

  // ---------- CONTEXT / CLICK DETECTOR ----------

  document.addEventListener(
    "contextmenu",
    (e) => {
      const path = e.composedPath();
      let foundText = "";
      const target = path[0];
      if (target) {
        if (target.nodeType === Node.TEXT_NODE)
          foundText = target.textContent.trim();
        else if (target.innerText) foundText = target.innerText.trim();
      }

      // Yomitan popup: extract only the headword term, not the whole definition
      const yomitanHeadword = path.find(
        (el) =>
          el instanceof HTMLElement &&
          (el.classList.contains("yomitan-headword") ||
            el.id === "yomitan-headword"),
      );
      if (yomitanHeadword) {
        foundText = yomitanHeadword.innerText.trim();
      } else if (!foundText || foundText.length < 50) {
        for (const el of path) {
          if (
            el instanceof HTMLElement &&
            (el.classList.contains("expression-text") ||
              el.classList.contains("headword-term-text") ||
              el.classList.contains("term-kanji") ||
              el.classList.contains("caption-text") ||
              el.classList.contains("ytp-caption-segment") ||
              el.classList.contains("furigana"))
          ) {
            foundText = el.innerText.trim();
            break;
          }
        }
      }
      if (foundText) lastDetectedText = foundText;
    },
    true,
  );

  // ---------- PANEL ----------

  function ensurePanel() {
    let panel = document.getElementById(PANEL_ID);
    if (panel) return panel;

    panel = document.createElement("div");
    panel.id = PANEL_ID;
    panel.innerHTML = `
      <div class="subtitle-ia-helper-header">
        <span class="subtitle-ia-helper-title" data-i18n="panelTitle"></span>
        <div class="subtitle-ia-helper-header-buttons">
          <button id="subtitle-ia-helper-anki-btn" type="button" data-i18n-title="ankiBtnTitle" style="background:#673ab7; color:white; border:none; padding:2px 8px; border-radius:4px; cursor:pointer; margin-right:5px;">📥 <span data-i18n="ankiBtn"></span></button>
          <button id="subtitle-ia-helper-copy-btn" type="button" data-i18n="copyBtn"></button>
          <button id="subtitle-ia-helper-close-btn" type="button">×</button>
        </div>
      </div>
      <div class="subtitle-ia-helper-body">
        <div class="subtitle-ia-helper-section">
          <div class="subtitle-ia-helper-section-title" data-i18n="sectionPhrase"></div>
          <div id="subtitle-ia-helper-original"></div>
        </div>
        <div class="subtitle-ia-helper-section" id="subtitle-ia-helper-target-section" style="display:none;">
          <div class="subtitle-ia-helper-section-title" data-i18n="sectionWord"></div>
          <div id="subtitle-ia-helper-target"></div>
        </div>
        <div class="subtitle-ia-helper-section">
          <div class="subtitle-ia-helper-section-title" data-i18n="sectionExplanation"></div>
          <div id="subtitle-ia-helper-explanation" style="white-space: pre-wrap;"></div>
        </div>
      </div>
    `;
    document.documentElement.appendChild(panel);

    panel
      .querySelector("#subtitle-ia-helper-close-btn")
      .addEventListener("click", () => {
        panel.style.display = "none";
      });
    panel
      .querySelector("#subtitle-ia-helper-copy-btn")
      .addEventListener("click", copyPanelContentToClipboard);

    panel
      .querySelector("#subtitle-ia-helper-anki-btn")
      .addEventListener("click", () => {
        const payload = {
          original: document.getElementById("subtitle-ia-helper-original")
            .textContent,
          target: document.getElementById("subtitle-ia-helper-target")
            .textContent,
          explanation: document.getElementById("subtitle-ia-helper-explanation")
            .textContent,
        };
        chrome.runtime.sendMessage({ type: "SEND_TO_ANKI", payload }, (res) => {
          if (res && res.success) {
            showTemporaryMessage(t("ankiAddedToast", uiLang));
          } else {
            showTemporaryMessage(
              formatMessage(t("ankiErrorToast", uiLang), {
                msg: res ? res.error : "Anki",
              }),
            );
          }
        });
      });

    makePanelDraggable(panel);
    return panel;
  }

  function showOrUpdatePanel(result) {
    const panel = ensurePanel();

    applyLanguage(panel, uiLang);
    panel.style.display = "block";
    document.getElementById("subtitle-ia-helper-original").textContent =
      result.fullSentence || result.selectedText || "";
    const targetElem = document.getElementById("subtitle-ia-helper-target");
    const targetSection = document.getElementById(
      "subtitle-ia-helper-target-section",
    );
    if (result.targetWord) {
      targetSection.style.display = "block";
      targetElem.textContent = result.targetWord;
    } else {
      targetSection.style.display = "none";
    }
    document.getElementById("subtitle-ia-helper-explanation").textContent =
      result.explanation || result.message || "";
  }

  function copyPanelContentToClipboard() {
    const text = `${t("sectionPhrase", uiLang)}: ${document.getElementById("subtitle-ia-helper-original").textContent}\n${t("sectionExplanation", uiLang)}: ${document.getElementById("subtitle-ia-helper-explanation").textContent}`;
    navigator.clipboard
      .writeText(text)
      .then(() => showTemporaryMessage(t("copiedToast", uiLang)));
  }

  function showTemporaryMessage(msg) {
    let toast =
      document.getElementById(MESSAGE_ID) || document.createElement("div");
    toast.id = MESSAGE_ID;
    if (!toast.parentElement) document.documentElement.appendChild(toast);
    toast.textContent = msg;
    toast.style.display = "block";
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toast.style.display = "none"), 3000);
  }

  function makePanelDraggable(panel) {
    const header = panel.querySelector(".subtitle-ia-helper-header");
    let isDragging = false,
      startX,
      startY,
      initialLeft,
      initialTop;
    header.addEventListener("mousedown", (e) => {
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      const rect = panel.getBoundingClientRect();
      initialLeft = rect.left;
      initialTop = rect.top;
      const move = (e) => {
        if (!isDragging) return;
        panel.style.left = initialLeft + e.clientX - startX + "px";
        panel.style.top = initialTop + e.clientY - startY + "px";
      };
      const stop = () => {
        isDragging = false;
        document.removeEventListener("mousemove", move);
      };
      document.addEventListener("mousemove", move);
      document.addEventListener("mouseup", stop);
    });
  }

  // ---------- SUBTITLE TIMING ----------

  function getCurrentVideoTime() {
    return document.querySelector("video")?.currentTime || null;
  }

  function getCurrentVideoKey() {
    const url = window.location.href;
    if (url.includes("youtube.com"))
      return "yt:" + new URLSearchParams(window.location.search).get("v");
    if (url.includes("youtu.be"))
      return "yt:" + (url.split("youtu.be/")[1] || "").split(/[?#]/)[0];
    if (url.includes("bilibili.com"))
      return "bv:" + url.match(/\/video\/([^\/?#]+)/)?.[1];
    return "url:" + url;
  }

  function buildContextFromLocalSubtitles(localSubtitles, selectedText) {
    if (!localSubtitles?.length) return null;
    const currentTime = getCurrentVideoTime();
    const safeSelected = (selectedText || "").trim();
    let bestIndex =
      currentTime !== null
        ? localSubtitles.findIndex(
            (s) => currentTime >= s.start && currentTime <= s.end,
          )
        : -1;

    if (
      safeSelected &&
      (bestIndex === -1 ||
        !localSubtitles[bestIndex].text.includes(safeSelected))
    ) {
      let minDistance = Infinity;
      for (let i = 0; i < localSubtitles.length; i++) {
        if (localSubtitles[i].text?.includes(safeSelected)) {
          const dist = Math.abs(localSubtitles[i].start - (currentTime || 0));
          if (dist < minDistance) {
            minDistance = dist;
            bestIndex = i;
          }
        }
      }
    }
    if (bestIndex === -1) return null;
    return {
      fullSentence: localSubtitles[bestIndex].text,
      contextBefore: localSubtitles[bestIndex - 1]?.text || "",
      contextAfter: localSubtitles[bestIndex + 1]?.text || "",
    };
  }

  // ---------- LISTENERS ----------

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "CONTEXT_MENU_CALL_IA") {
      const selection =
        window.getSelection().toString().trim() || lastDetectedText;
      if (!selection) {
        showTemporaryMessage(t("noSelectionToast", uiLang));
        return;
      }
      const videoKey = getCurrentVideoKey();
      chrome.storage.local.get({ localSubtitlesMap: {} }, (items) => {
        const localSubs = items.localSubtitlesMap[videoKey];
        const subsCtx = buildContextFromLocalSubtitles(localSubs, selection);
        const payload = {
          selectedText: subsCtx?.fullSentence || selection,
          targetWord: selection.length < 50 ? selection : "",
          contextBefore: subsCtx?.contextBefore || "",
          contextAfter: subsCtx?.contextAfter || "",
          url: window.location.href,
        };
        chrome.runtime.sendMessage({ type: "CALL_IA", payload }, (response) => {
          showOrUpdatePanel({
            ...subsCtx,
            targetWord: payload.targetWord,
            ...response,
          });
        });
      });
    }
  });

  getUiLang();
})();

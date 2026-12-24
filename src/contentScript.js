// src/contentScript.js
// Injected by the manifest on YouTube/Bilibili, and on demand (via activeTab) on any other page.

(function () {
  // Guard against double injection (manifest + on-demand executeScript)
  if (window.__vslhInjected) return;
  window.__vslhInjected = true;

  const PANEL_ID = "subtitle-ia-helper-panel";
  const MESSAGE_ID = "subtitle-ia-helper-message-toast";
  let lastClick = null;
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
      const snapshot = capture();
      const inPlayer = target?.closest?.(
        "video, .html5-video-player, .bpx-player-container, #bilibili-player, .bilibili-player, .video-js, .plyr, .jwplayer",
      );
      const caption = target?.closest?.(
        ".ytp-caption-segment, .bpx-player-subtitle-panel-text, .bilibili-player-video-subtitle-panel-text, .caption-text",
      );
      const selected = window.getSelection()?.toString().trim();
      lastClick = {
        ...snapshot,
        selection:
          selected ||
          (inPlayer && !caption && !yomitanHeadword ? "" : foundText),
      };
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

  // Capture before the browser menu opens, not after the user picks a command.
  const subs = VslhSubtitles;
  function capture() {
    const video = subs.currentVideo();
    return {
      video,
      key: subs.videoKey(location.href),
      time: video?.currentTime ?? null,
      visible: subs.visibleText(video),
      href: location.href,
    };
  }

  // At most one video in memory. Never persist auto captions or write to the
  // manual import map. Re-read the map on every request to respect edits.
  let session;
  function clearSession() {
    session?.controller.abort();
    session = null;
    lastClick = null;
  }
  function checkNavigation() {
    const key = subs.videoKey(location.href);
    if (
      (session && session.key !== key) ||
      (lastClick && lastClick.key !== key)
    )
      clearSession();
  }
  window.addEventListener("pagehide", clearSession);
  window.addEventListener("popstate", checkNavigation);
  document.addEventListener("yt-navigate-start", clearSession);
  window.navigation?.addEventListener("currententrychange", checkNavigation);
  document.addEventListener(
    "emptied",
    (e) => {
      if (e.target === session?.video || e.target === lastClick?.video)
        clearSession();
    },
    true,
  );
  chrome.storage.onChanged.addListener((changes, area) => {
    if (
      (area === "sync" && changes.learningLanguage) ||
      (area === "local" && changes.localSubtitlesMap)
    )
      clearSession();
  });

  async function automatic(snapshot, preferred) {
    const { video, key, href } = snapshot;
    if (!video) return null;
    const source = video.currentSrc;
    const showing = Array.from(video.textTracks).find(
      (t) => t.mode === "showing",
    );
    if (
      session &&
      session.video === video &&
      session.key === key &&
      session.source === source &&
      (key || session.href === href) &&
      session.preferred === preferred &&
      session.showing === showing &&
      Date.now() < session.until
    )
      return session.promise;
    session?.controller.abort();
    const controller = new AbortController();
    const entry = {
      video,
      key,
      source,
      href,
      preferred,
      showing,
      controller,
      until: Infinity,
    };
    session = entry;
    const timer = setTimeout(() => controller.abort(), 4500);
    entry.promise = subs
      .detect(video, key, preferred, controller.signal)
      .catch(() => null)
      .then((result) => {
        clearTimeout(timer);
        entry.until = Date.now() + (result?.lines && !showing ? 300000 : 3000);
        return result;
      });
    return entry.promise;
  }

  async function resolve(snapshot, word) {
    const { key, visible, time } = snapshot;
    const { localSubtitlesMap } = await chrome.storage.local.get({
      localSubtitlesMap: {},
    });
    const local = key && localSubtitlesMap[key];
    if (local?.length) {
      const ctx = subs.context(local, time, word, true);
      if (ctx || !word) return { ctx, source: "local", count: local.length };
    }
    const { learningLanguage } = await chrome.storage.sync.get({
      learningLanguage: "zh-CN",
    });
    if (!sameVideo(snapshot)) return { source: "none" };
    const track = await automatic(snapshot, learningLanguage);
    const ctx = subs.context(track?.lines, time, word);
    const clean = (s) => s.replace(/\s/g, "").toLowerCase();
    // On other sites a video can be unrelated to the selected page text.
    if (
      !key &&
      word &&
      ![visible, ctx?.fullSentence].some(
        (text) => text && clean(text).includes(clean(word)),
      )
    ) {
      return { ctx: null, source: "none" };
    }
    // Prefer a selected translation or recently switched CC language over an unrelated track.
    if (
      visible &&
      (!ctx ||
        (!clean(ctx.fullSentence).includes(clean(visible)) &&
          (!word ||
            clean(visible).includes(clean(word)) ||
            !clean(ctx.fullSentence).includes(clean(word)))))
    ) {
      return { ctx: { fullSentence: visible }, source: "visible" };
    }
    if (track?.login) return { ctx: null, source: "login" };
    if (track)
      return {
        ctx,
        source: "auto",
        count: track.lines.length,
        lang: track.lang,
      };
    return { ctx: null, source: "none" };
  }

  function sameVideo(snapshot) {
    return snapshot.key
      ? snapshot.key === subs.videoKey(location.href)
      : snapshot.href === location.href &&
          snapshot.video === subs.currentVideo();
  }

  async function explain(snapshot) {
    const selection = snapshot.selection;
    const { ctx } = await resolve(snapshot, selection);
    if (!sameVideo(snapshot)) return;
    if (!selection && !ctx?.fullSentence) {
      showTemporaryMessage(t("noSelectionToast", uiLang));
      return;
    }
    const payload = {
      selectedText: ctx?.fullSentence || selection,
      targetWord: selection.length < 50 ? selection : "",
      contextBefore: ctx?.contextBefore || "",
      contextAfter: ctx?.contextAfter || "",
      url: snapshot.href,
    };
    chrome.runtime.sendMessage({ type: "CALL_IA", payload }, (response) => {
      if (sameVideo(snapshot))
        showOrUpdatePanel({
          fullSentence: payload.selectedText,
          targetWord: payload.targetWord,
          ...response,
        });
    });
  }

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "SUBTITLE_STATUS") {
      const snapshot = capture();
      resolve(snapshot, "")
        .then(({ source, count, lang, ctx }) => {
          sendResponse(
            sameVideo(snapshot)
              ? { source, count, lang, text: ctx?.fullSentence || "" }
              : null,
          );
        })
        .catch(() => sendResponse(null));
      return true;
    }
    if (message.type === "CONTEXT_MENU_CALL_IA") {
      sendResponse({ ok: true });
      const snapshot = lastClick || {
        ...capture(),
        selection: window.getSelection()?.toString().trim() || "",
      };
      lastClick = null;
      if (sameVideo(snapshot)) explain(snapshot);
    }
  });

  getUiLang();
})();

// src/popup.js

let currentVideoKey = null;
let uiLang = "en";

const MAX_FILE_BYTES = 1024 * 1024; // 1 MB
const MAX_LINES = 5000;

function setStatus(text) {
  const el = document.getElementById("status");
  if (el) el.textContent = text || "";
}

function setVideoInfo(text) {
  const el = document.getElementById("videoInfo");
  if (el) el.textContent = text || "";
}

function applyLang(lang) {
  uiLang = lang;
  document.documentElement.lang = lang;
  applyLanguage(document, lang);
}

function parseSubtitleTimeFlexible(str) {
  const m = str.match(/(?:(\d+):)?(\d+):(\d+)[,.](\d+)/);
  if (!m) return 0;
  const h = parseInt(m[1], 10) || 0;
  const min = parseInt(m[2], 10) || 0;
  const s = parseInt(m[3], 10) || 0;
  const ms = parseInt(m[4], 10) || 0;
  return h * 3600 + min * 60 + s + ms / 1000;
}

function parseSrtOrVtt(text) {
  const norm = text.replace(/\r\n/g, "\n");
  const blocks = norm
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  const result = [];

  for (const block of blocks) {
    const lines = block.split("\n").map((l) => l.trim());
    if (!lines.length) continue;

    let idx = 0;
    if (/^\d+$/.test(lines[0])) idx = 1;

    if (idx >= lines.length) continue;

    const timeLine = lines[idx] || "";
    const m = timeLine.match(
      /((?:\d{1,3}:)?\d{2}:\d{2}[,.]\d{3})\s*-->\s*((?:\d{1,3}:)?\d{2}:\d{2}[,.]\d{3})/,
    );
    if (!m) continue;

    const start = parseSubtitleTimeFlexible(m[1]);
    const end = parseSubtitleTimeFlexible(m[2]);
    const textLines = lines
      .slice(idx + 1)
      .join(" ")
      .trim();
    if (!textLines) continue;

    result.push({ start, end, text: textLines });
  }

  return result;
}

function parseTxtPlain(text) {
  const lines = text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  return lines.map((t, idx) => ({
    start: idx,
    end: idx + 1,
    text: t,
  }));
}

function parseSubtitleText(rawText, extensionHint) {
  const text = rawText.trim();
  if (!text) return [];

  const lower = (extensionHint || "").toLowerCase();

  if (lower.endsWith(".srt") || lower.endsWith(".vtt")) {
    return parseSrtOrVtt(text);
  }
  if (lower.endsWith(".txt")) {
    return parseTxtPlain(text);
  }

  if (text.startsWith("[") || text.startsWith("{")) {
    try {
      const parsed = JSON.parse(text);
      const segments = Array.isArray(parsed) ? parsed : parsed.segments;
      if (Array.isArray(segments)) {
        return segments
          .map((item) => ({
            start: Number(item.start) || 0,
            end: Number(item.end) || 0,
            text: String(item.text || "").trim(),
          }))
          .filter((it) => it.text && it.end > it.start);
      }
    } catch (e) {
      console.warn("Invalid JSON, trying SRT/VTT/TXT…", e);
    }
  }

  if (lower.endsWith(".json")) return [];
  if (text.startsWith("WEBVTT")) {
    const body = text.split(/\n/).slice(1).join("\n");
    return parseSrtOrVtt(body);
  }

  const srtLike = parseSrtOrVtt(text);
  if (srtLike.length > 0) return srtLike;

  return parseTxtPlain(text);
}

function saveSubtitlesForCurrentVideo(text, fileName) {
  if (!currentVideoKey) {
    setStatus(t("popupNoVideoKey", uiLang));
    return;
  }

  let subs = parseSubtitleText(text, fileName || "");
  if (!subs.length) {
    setStatus(t("popupNoLines", uiLang));
    return;
  }

  let truncated = false;
  if (subs.length > MAX_LINES) {
    subs = subs.slice(0, MAX_LINES);
    truncated = true;
  }

  chrome.storage.local.get(
    {
      localSubtitlesMap: {},
      localSubtitlesMapMeta: {},
    },
    (items) => {
      const map = items.localSubtitlesMap || {};
      const meta = items.localSubtitlesMapMeta || {};

      map[currentVideoKey] = subs;
      meta[currentVideoKey] = {
        count: subs.length,
        sourceType: (fileName || "").split(".").pop() || "unknown",
        updatedAt: Date.now(),
      };

      chrome.storage.local.set(
        {
          localSubtitlesMap: map,
          localSubtitlesMapMeta: meta,
        },
        () => {
          if (chrome.runtime.lastError) {
            setStatus(t("popupStorageFull", uiLang));
            return;
          }
          detectCurrentVideo();
          setStatus(
            (truncated ? t("popupTooManyLines", uiLang) + " " : "") +
              formatMessage(t("popupSaved", uiLang), {
                count: subs.length,
                key: currentVideoKey,
              }),
          );
        },
      );
    },
  );
}

function handleFile(file) {
  if (!file) return;
  if (file.size > MAX_FILE_BYTES) {
    setStatus(t("popupTooLarge", uiLang));
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const text = String(reader.result || "");
    saveSubtitlesForCurrentVideo(text, file.name);
  };
  reader.onerror = () => {
    setStatus(t("popupReadError", uiLang));
  };
  reader.readAsText(file, "utf-8");
}

function setupDragAndDrop() {
  const dropZone = document.getElementById("dropZone");
  const fileInput = document.getElementById("fileInput");
  const pickButton = document.getElementById("pickButton");

  if (!dropZone || !fileInput || !pickButton) return;

  ["dragenter", "dragover"].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.add("dragover");
    });
  });

  ["dragleave", "drop"].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (evt === "drop") {
        dropZone.classList.remove("dragover");
        const file = e.dataTransfer.files && e.dataTransfer.files[0];
        handleFile(file);
      } else {
        dropZone.classList.remove("dragover");
      }
    });
  });

  pickButton.addEventListener("click", () => {
    fileInput.click();
  });

  fileInput.addEventListener("change", () => {
    const file = fileInput.files && fileInput.files[0];
    handleFile(file);
    fileInput.value = "";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupDragAndDrop();
  setStatus("");

  document.getElementById("optionsLink").addEventListener("click", () => {
    chrome.runtime.openOptionsPage();
  });

  document.getElementById("uiLangSelect").addEventListener("change", (e) => {
    const lang = e.target.value;
    chrome.storage.sync.set({ uiLang: lang }, () => {
      applyLang(lang);
      detectCurrentVideo(); // re-render the detected video info in the new language
    });
  });

  chrome.storage.sync.get({ uiLang: "en" }, (items) => {
    uiLang = items.uiLang || "en";
    populateUiLanguageSelect(document.getElementById("uiLangSelect"), uiLang);
    applyLang(uiLang);
    detectCurrentVideo();
  });
});

function detectCurrentVideo() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    if (!tab || !tab.url) {
      setVideoInfo(t("popupNoVideo", uiLang));
      return;
    }

    const key = VslhSubtitles.videoKey(tab.url);
    if (!key) {
      setVideoInfo(t("popupNoVideo", uiLang));
      return;
    }

    currentVideoKey = key;
    setVideoInfo(formatMessage(t("popupVideoDetected", uiLang), { key }));
    const box = document.getElementById("captions");
    box.hidden = false;
    box.textContent = t("popupDetecting", uiLang);
    chrome.tabs.sendMessage(tab.id, { type: "SUBTITLE_STATUS" }, (status) => {
      if (chrome.runtime.lastError || !status) {
        box.textContent = t("captionReload", uiLang);
        return;
      }
      const label = {
        auto: t("captionAuto", uiLang),
        visible: t("captionVisible", uiLang),
        local: t("captionLocal", uiLang),
        none: t("captionNone", uiLang),
        login: t("captionLogin", uiLang),
      }[status.source];
      box.textContent =
        [label, status.lang, status.count].filter(Boolean).join(" · ") +
        (status.text ? "\n" + status.text.slice(0, 200) : "");
    });
  });
}

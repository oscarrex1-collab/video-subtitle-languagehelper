// Shared by the popup and the isolated content script. Never writes to storage.
var VslhSubtitles = (() => {
  function videoKey(href) {
    const url = new URL(href);
    if (
      /^(?:[\w-]+\.)*youtube\.com$/.test(url.hostname) ||
      url.hostname === "youtu.be"
    ) {
      const id =
        url.hostname === "youtu.be"
          ? url.pathname.split("/")[1]
          : url.searchParams.get("v") ||
            url.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1];
      if (id) return "yt:" + id;
    }
    if (/(^|\.)bilibili\.com$/.test(url.hostname)) {
      const id = url.pathname.match(/\/video\/(\w+)/)?.[1];
      const part = Number(url.searchParams.get("p"));
      if (id)
        return (
          "bv:" + id + (Number.isInteger(part) && part > 1 ? ":p" + part : "")
        );
      const episode = url.pathname.match(/\/bangumi\/play\/(ep\d+)/)?.[1];
      if (episode) return "bili:" + episode;
    }
    return null;
  }

  function currentVideo() {
    const videos = Array.from(document.querySelectorAll("video"));
    const area = (video) => {
      const r = video.getBoundingClientRect();
      return (
        Math.max(0, Math.min(innerWidth, r.right) - Math.max(0, r.left)) *
        Math.max(0, Math.min(innerHeight, r.bottom) - Math.max(0, r.top))
      );
    };
    return videos.sort(
      (a, b) => area(b) - area(a) || Number(a.paused) - Number(b.paused),
    )[0];
  }

  function visibleText(video) {
    const root =
      video?.closest(
        ".html5-video-player, .bpx-player-container, #bilibili-player, .bilibili-player, .video-js, .plyr, .jwplayer",
      ) || video?.parentElement;
    if (!root) return "";
    const selectors = [
      ".ytp-caption-window-container .caption-visual-line, .bpx-player-subtitle-panel-text, .bilibili-player-video-subtitle-panel-text",
      ".ytp-caption-segment, .bpx-player-subtitle-panel, .bilibili-player-video-subtitle, .vjs-text-track-display, .plyr__captions, .jw-captions-text",
    ];
    for (const selector of selectors) {
      const lines = Array.from(root.querySelectorAll(selector))
        .filter(
          (el) =>
            el.getClientRects().length &&
            getComputedStyle(el).visibility !== "hidden",
        )
        .map((el) => el.innerText.trim())
        .filter(Boolean);
      if (lines.length) return lines.join(" ").slice(0, 2000);
    }
    return "";
  }

  function language(code) {
    return String(code || "")
      .toLowerCase()
      .replace(/^ai-/, "")
      .replace(/^a-/, "")
      .replaceAll("_", "-")
      .replace(/^zh-(cn|sg)$/, "zh-hans")
      .replace(/^zh-(tw|hk|mo)$/, "zh-hant");
  }

  function ranked(tracks, preferred) {
    const wanted = language(preferred);
    const score = (track) => {
      const lang = language(track.lang);
      const matches = lang.split("-")[0] === wanted.split("-")[0];
      return (
        (track.active ? 100 : 0) +
        (matches ? 10 : 0) +
        (lang === wanted ? 1 : 0) +
        (track.auto ? 0 : 2)
      );
    };
    return [...tracks].sort((a, b) => score(b) - score(a));
  }

  function clean(lines) {
    return lines
      .filter(
        (l) =>
          Number.isFinite(l.start) &&
          Number.isFinite(l.end) &&
          l.end > l.start &&
          l.start >= 0 &&
          l.text,
      )
      .sort((a, b) => a.start - b.start);
  }
  function line(start, end, text) {
    return {
      start: Number(start),
      end: Number(end),
      text: String(text || "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 2000),
    };
  }

  function parseYoutube(raw) {
    if (raw.trimStart().startsWith("<")) {
      const doc = new DOMParser().parseFromString(raw, "application/xml");
      return clean(
        Array.from(doc.querySelectorAll("text, p")).map((el) => {
          const scale = el.hasAttribute("t") ? 1000 : 1;
          const start =
            Number(el.getAttribute(scale === 1 ? "start" : "t")) / scale;
          return line(
            start,
            start + Number(el.getAttribute(scale === 1 ? "dur" : "d")) / scale,
            el.textContent,
          );
        }),
      );
    }
    const events = JSON.parse(raw).events || [];
    return clean(
      events
        .filter((e) => Array.isArray(e.segs))
        .map((e) =>
          line(
            e.tStartMs / 1000,
            (Number(e.tStartMs) + Number(e.dDurationMs)) / 1000,
            e.segs.map((s) => s.utf8 || "").join(""),
          ),
        ),
    );
  }

  function parseBili(data) {
    return clean((data.body || []).map((s) => line(s.from, s.to, s.content)));
  }

  // Use the time at right-click, including 0. ASR cues sometimes overlap.
  function context(lines, time, word, local = false) {
    if (!lines?.length) return null;
    const compact = (s) =>
      String(s || "")
        .replace(/\s/g, "")
        .toLowerCase();
    const needle = compact(word);
    let active = -1,
      match = -1,
      distance = Infinity;
    for (let i = 0; i < lines.length; i++) {
      const s = lines[i];
      const playing = time != null && time >= s.start && time < s.end;
      if (playing) active = i;
      if (!needle || !compact(s.text).includes(needle)) continue;
      const d = playing
        ? 0
        : Math.min(Math.abs(s.start - time), Math.abs(s.end - time));
      if ((local || d <= 2) && (d < distance || playing)) {
        match = i;
        distance = d;
      }
    }
    const index = match === -1 ? active : match;
    if (index === -1) return null;
    return {
      fullSentence: lines[index].text,
      contextBefore: lines[index - 1]?.text || "",
      contextAfter: lines[index + 1]?.text || "",
    };
  }

  // Only the platform's own caption endpoints are eligible for a request.
  async function get(url, signal, credentials = "same-origin") {
    const response = await fetch(url, {
      signal,
      credentials,
      cache: "no-store",
      redirect: "error",
    });
    if (
      !response.ok ||
      Number(response.headers.get("content-length")) > 5_000_000
    )
      throw Error("Subtitle unavailable");
    const text = await response.text();
    if (text.length > 5_000_000) throw Error("Subtitle too large");
    return text;
  }

  function readTranscript(id) {
    const watch = document.querySelector("ytd-watch-flexy[video-id]");
    if (!watch || watch.getAttribute("video-id") !== id) return null;
    const lines = [];
    for (const row of watch.querySelectorAll(
      "ytd-transcript-segment-renderer, transcript-segment-view-model",
    )) {
      const stamp = row
        .querySelector(
          ".segment-timestamp, .ytwTranscriptSegmentViewModelTimestamp",
        )
        ?.textContent.trim();
      const text = row
        .querySelector(".segment-text, span[role=text]")
        ?.textContent.trim();
      if (!text || !/^(?:\d+:)?\d+:\d\d$/.test(stamp)) continue;
      const start = stamp.split(":").reduce((n, s) => n * 60 + Number(s), 0);
      if (lines.length) lines.at(-1).end = start;
      lines.push(line(start, start + 5, text));
    }
    return lines.length ? { lines: clean(lines) } : null;
  }

  // Some YouTube videos expose text only through "Show transcript".
  // Leave existing panels and player settings alone. Close only the panel
  // opened by this request, and only if the user hasn't interacted with it.
  async function transcript(id, signal) {
    const loaded = readTranscript(id);
    if (loaded || signal.aborted || visibleText(currentVideo())) return loaded;
    const watch = document.querySelector("ytd-watch-flexy[video-id]");
    if (
      !watch ||
      watch.getAttribute("video-id") !== id ||
      document.fullscreenElement ||
      watch.querySelector(
        'ytd-engagement-panel-section-list-renderer[visibility="ENGAGEMENT_PANEL_VISIBILITY_EXPANDED"]',
      )
    )
      return null;
    const button = watch.querySelector(
      "ytd-video-description-transcript-section-renderer button",
    );
    if (!button || button.disabled) return null;
    let touched = false;
    const touch = () => {
      touched = true;
    };
    document.addEventListener("pointerdown", touch, true);
    document.addEventListener("keydown", touch, true);
    try {
      button.click();
      for (let i = 0; i < 24 && !signal.aborted; i++) {
        await new Promise((resolve) => setTimeout(resolve, 80));
        if (watch.getAttribute("video-id") !== id) break;
        const result = readTranscript(id);
        if (result) return result;
      }
      return null;
    } finally {
      document.removeEventListener("pointerdown", touch, true);
      document.removeEventListener("keydown", touch, true);
      if (!touched && watch.getAttribute("video-id") === id) {
        const panel = watch.querySelector(
          'ytd-engagement-panel-section-list-renderer[visibility="ENGAGEMENT_PANEL_VISIBILITY_EXPANDED"]',
        );
        if (
          panel &&
          (panel.querySelector(
            "transcript-segment-view-model, ytd-transcript-segment-renderer",
          ) ||
            /transcript/.test(panel.getAttribute("target-id")))
        ) {
          const header = panel.querySelector(
            "ytd-engagement-panel-title-header-renderer",
          );
          const buttons = header?.querySelectorAll("button");
          const close =
            header?.querySelector("#visibility-button button") ||
            (buttons?.length === 1 && buttons[0]);
          if (close) close.click();
        }
      }
    }
  }

  async function youtube(id, meta, preferred, signal) {
    const tracks =
      meta?.id === id && Array.isArray(meta.tracks) ? meta.tracks : [];
    // Prefer a URL already requested by the player, including the selected translation.
    const recent = performance
      .getEntriesByType("resource")
      .reverse()
      .find(
        (e) =>
          e.name.startsWith("https://www.youtube.com/api/timedtext?") &&
          new URL(e.name).searchParams.get("v") === id,
      );
    const candidates = ranked(tracks, preferred);
    if (recent) {
      const params = new URL(recent.name).searchParams;
      const recentTrack = {
        url: recent.name,
        lang: params.get("tlang") || params.get("lang"),
        recent: true,
      };
      if (
        params.has("tlang") ||
        !tracks.length ||
        candidates[0]?.lang === recentTrack.lang
      )
        candidates.unshift(recentTrack);
    }
    const seen = new Set();
    for (const track of candidates) {
      if (signal.aborted || seen.size >= 3) break;
      try {
        const url = new URL(track.url, location.origin);
        if (
          url.origin !== "https://www.youtube.com" ||
          url.pathname !== "/api/timedtext" ||
          url.searchParams.get("v") !== id
        )
          continue;
        if (!track.recent) url.searchParams.set("fmt", "json3");
        if (seen.has(url.href)) continue;
        seen.add(url.href);
        const lines = parseYoutube(await get(url, signal));
        if (lines.length) return { lines, lang: track.lang };
      } catch {
        /* Try the next available track. */
      }
    }
    return transcript(id, signal);
  }

  async function bilibili(key, meta, preferred, signal) {
    const [, id, suffix] = key.split(":");
    const part = Number(suffix?.slice(1)) || 1;
    const query = /^av\d+$/i.test(id)
      ? "aid=" + id.slice(2)
      : "bvid=" + encodeURIComponent(id);
    const api = async (path) =>
      JSON.parse(
        await get("https://api.bilibili.com/x/" + path, signal, "include"),
      ).data;
    let cid = meta?.id === id && meta.part === part ? meta.cid : null;
    if (!cid) {
      const view = await api("web-interface/view?" + query);
      cid = view?.pages?.[part - 1]?.cid || (part === 1 ? view?.cid : null);
    }
    if (!/^\d+$/.test(cid)) return null;
    let tracks = [];
    for (const endpoint of ["player/wbi/v2", "player/v2"]) {
      try {
        const data = await api(endpoint + "?" + query + "&cid=" + cid);
        tracks = (data?.subtitle?.subtitles || [])
          .filter((s) => s.subtitle_url)
          .map((s) => ({
            url: s.subtitle_url,
            lang: s.lan,
            auto: /^ai-/i.test(s.lan) || s.ai_type > 0,
          }));
        if (tracks.length) break;
        if (data?.need_login_subtitle) return { login: true };
        if (data?.subtitle) break;
      } catch {
        if (signal.aborted) return null;
      }
    }
    for (const track of ranked(tracks, preferred).slice(0, 3)) {
      try {
        const url = new URL(track.url, location.origin);
        if (
          url.protocol !== "https:" ||
          !/(^|\.)hdslb\.com$/.test(url.hostname) ||
          url.port
        )
          continue;
        const lines = parseBili(JSON.parse(await get(url, signal, "omit")));
        if (lines.length) return { lines, lang: track.lang };
      } catch {
        if (signal.aborted) break;
      }
    }
    return null;
  }

  async function nativeTrack(video, preferred) {
    const tracks = Array.from(video.textTracks)
      .filter((t) => ["subtitles", "captions"].includes(t.kind))
      .map((t) => ({
        track: t,
        lang: t.language,
        active: t.mode === "showing",
      }));
    for (const { track, lang } of ranked(tracks, preferred).slice(0, 3)) {
      const disabled = track.mode === "disabled";
      try {
        if (disabled) track.mode = "hidden";
        if (!track.cues?.length && disabled) {
          const element = Array.from(video.querySelectorAll("track")).find(
            (el) => el.track === track,
          );
          if (element && element.readyState < 2)
            await new Promise((resolve) => {
              const done = () => {
                clearTimeout(timer);
                element.removeEventListener("load", done);
                element.removeEventListener("error", done);
                resolve();
              };
              const timer = setTimeout(done, 700);
              element.addEventListener("load", done);
              element.addEventListener("error", done);
            });
        }
        const lines = clean(
          Array.from(track.cues || []).map((c) =>
            line(
              c.startTime,
              c.endTime,
              c.getCueAsHTML?.().textContent || c.text,
            ),
          ),
        );
        if (lines.length) return { lines, lang };
      } finally {
        if (disabled && track.mode === "hidden") track.mode = "disabled";
      }
    }
    return null;
  }

  async function detect(video, key, preferred, signal) {
    if (!video) return null;
    const native = await nativeTrack(video, preferred).catch(() => null);
    if (native || signal.aborted) return native;
    if (!(key?.startsWith("yt:") || key?.startsWith("bv:"))) return null;
    const meta = await chrome.runtime
      .sendMessage({ type: "SUBTITLE_METADATA" })
      .catch(() => null);
    return key.startsWith("yt:")
      ? youtube(key.slice(3), meta, preferred, signal)
      : bilibili(key, meta, preferred, signal);
  }

  return {
    videoKey,
    currentVideo,
    visibleText,
    context,
    detect,
    ranked,
    parseYoutube,
    parseBili,
  };
})();

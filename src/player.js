// Read only the current player's public metadata in the page world.
// No extension storage, credentials or message listeners are exposed here.
(() => {
  const url = new URL(location.href);
  if (url.hostname === "www.youtube.com") {
    const id =
      url.searchParams.get("v") ||
      url.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1];
    if (!id) return null;
    const player = document.querySelector(
      "ytd-reel-video-renderer[is-active] #movie_player, #movie_player",
    );
    const read = (fn) => {
      try {
        return fn();
      } catch {
        return null;
      }
    };
    const active = read(() => player.getOption("captions", "track"));
    const response = [
      read(() => player.getPlayerResponse()),
      window.ytInitialPlayerResponse,
    ].find(
      (r) =>
        r?.videoDetails?.videoId === id &&
        r.captions?.playerCaptionsTracklistRenderer?.captionTracks?.length,
    );
    const tracks =
      response?.captions.playerCaptionsTracklistRenderer.captionTracks || [];
    return {
      id,
      tracks: tracks.slice(0, 100).map((track) => ({
        url: track.baseUrl,
        lang: track.languageCode,
        auto: track.kind === "asr",
        active:
          !!active?.languageCode &&
          track.languageCode === active.languageCode &&
          (track.kind || "") === (active.kind || ""),
      })),
    };
  }
  if (url.hostname === "www.bilibili.com") {
    const id = url.pathname.match(/\/video\/(\w+)/)?.[1];
    const part = Number(url.searchParams.get("p")) || 1;
    const data = window.__INITIAL_STATE__?.videoData;
    if (!id || !data || (data.bvid !== id && "av" + data.aid !== id))
      return null;
    const cid =
      data.pages?.[part - 1]?.cid ||
      (part === 1 && !data.pages?.length ? data.cid : null);
    return { id, part, cid };
  }
  return null;
})();

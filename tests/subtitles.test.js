// Run with node --test tests/subtitles.test.js (no API key or network).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");

const src = (file) =>
  fs.readFileSync(path.join(__dirname, "../src", file), "utf8");
const env = { URL, document: { addEventListener() {} } };
vm.createContext(env);
for (const file of ["subtitles.js", "subtitles.js", "popup.js"])
  vm.runInContext(src(file), env);
const subs = env.VslhSubtitles;

test("stable keys and separate Bilibili parts", () => {
  for (const [url, key] of [
    ["www.bilibili.com/es/video/BVabc/?p=2", "bv:BVabc:p2"],
    ["www.bilibili.com/video/BVabc/?p=1", "bv:BVabc"],
    ["www.youtube.com/watch?v=abc&t=2", "yt:abc"],
    ["www.youtube.com/shorts/abc", "yt:abc"],
    ["youtu.be/abc?si=123", "yt:abc"],
    ["notyoutube.com/watch?v=abc", null],
  ])
    assert.equal(subs.videoKey("https://" + url), key);
});

test("active track, learning language, creator before ASR", () => {
  const tracks = [
    { lang: "fr" },
    { lang: "zh-Hans" },
    { lang: "ai-zh", auto: true },
    { lang: "en", active: true },
  ];
  assert.equal(subs.ranked(tracks, "zh-CN")[0].lang, "en");
  assert.equal(subs.ranked(tracks.slice(0, 3), "zh-CN")[0].lang, "zh-Hans");
  assert.equal(subs.ranked([tracks[0], tracks[2]], "zh-TW")[0].lang, "ai-zh");
});

test("YouTube rolling captions at zero and during overlaps", () => {
  const lines = subs.parseYoutube(
    JSON.stringify({
      events: [
        {
          tStartMs: 0,
          dDurationMs: 5000,
          segs: [{ utf8: "我" }, { utf8: "来了" }],
        },
        { tStartMs: 1000, dDurationMs: 100, segs: [{ utf8: "\n" }] },
        { tStartMs: 2000, dDurationMs: 5000, segs: [{ utf8: "好的" }] },
      ],
    }),
  );
  assert.equal(subs.context(lines, 0, "").fullSentence, "我来了");
  assert.equal(subs.context(lines, 3, "").contextBefore, "我来了");
  assert.equal(subs.context(lines, 3, "来了").contextAfter, "好的");
  assert.equal(subs.context(lines, 10, "来了"), null);
});

test("Bilibili seconds, blank rows and manual priority at a distant match", () => {
  const lines = subs.parseBili({
    body: [
      { from: 12, to: 14, content: " 晚安 " },
      { from: 0, to: 2, content: "早上好" },
      { from: 3, to: 4, content: " " },
    ],
  });
  assert.equal(lines.length, 2);
  assert.equal(subs.context(lines, 1, "").fullSentence, "早上好");
  assert.equal(subs.context(lines, 1, "晚安", true).fullSentence, "晚安");
});

test("Whisper JSON, VTT without hours and SRT", () => {
  for (const [ext, body] of [
    ["json", '{"segments":[{"start":0,"end":2,"text":" hola "}]}'],
    ["vtt", "WEBVTT\n\n00:00.000 --> 00:02.000\nhola"],
    ["srt", "1\n00:00:00,000 --> 00:00:02,000\nhola"],
  ]) {
    const lines = env.parseSubtitleText(body, "file." + ext);
    assert.equal(lines[0].end, 2);
    assert.equal(lines[0].text, "hola");
  }
});

# Video Subtitle Language Helper

Get AI explanations of words and phrases from video subtitles — right where you're watching.

A Chrome extension (Manifest V3) for language learners. Right-click any word or sentence on YouTube, Bilibili — or any website — and get a clear explanation written in your native language, adapted to your level. It also works with local subtitle files and can export explanations straight into your Anki collection.

## Features

- **Explanations anywhere**: the context menu works on every website, not just video sites.
- **Smart text capture**: grabs YouTube caption segments, Yomitan popups and plain text selections.
- **Local subtitle files** (SRT, VTT, TXT, JSON): drop a file while watching a video and the extension uses the exact subtitle line at the current playback time as context for the explanation.
- **Your choice of AI provider**: OpenAI, DeepSeek or OpenRouter (bring your own key).
- **One API key per provider** — a key is never sent to a different provider.
- **Keys stay on your computer**: encrypted at rest and stored only in `chrome.storage.local`. Nothing is synced to the cloud, nothing leaves your machine except the request you trigger to your chosen provider.
- **One-click Anki export** via AnkiConnect.
- **10 interface languages**: English, Español, 中文（简体）, Français, Deutsch, Italiano, Português (Brasil), 日本語, 한국어, Русский.
- **Editable AI prompt** with placeholders for your native language, learning language, CEFR level and context.
- **Level-aware explanations** that also break down advanced grammar structures when they appear.

## Screenshots

_Coming soon — see `assets/screenshots/README.md` for what to add._

## How it works

1. Open any video (YouTube or Bilibili) — or any page at all.
2. Select a word or phrase, or right-click on it and choose **"Explain for my notes"**.
3. A panel shows the phrase, the target word and the AI explanation in your native language.
4. Click **Anki** to append the explanation to the current note, or **Copy** to keep it.

The explanation always covers:

- the meaning of the word/expression **in this specific context** (only the relevant senses),
- a short explanation of the complete sentence,
- a grammar breakdown when the sentence contains an advanced structure (e.g. Chinese particles 了, 过, 着, 把, 被).

## Installation (developer mode)

1. Download or clone this repository.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the project folder.
4. Open the extension **Options**, pick your provider, paste your API key and click **Save**.
5. Click **Test key** to verify everything works before your first explanation.

## Getting an API key

| Provider    | Where to get a key                                   |
| ----------- | ---------------------------------------------------- |
| OpenAI      | https://platform.openai.com                          |
| DeepSeek    | https://platform.deepseek.com                        |
| OpenRouter  | https://openrouter.ai (one key, many models)         |

## Privacy & security

- Your API keys are encrypted (AES-256-GCM) with a key generated on your device and stored only in `chrome.storage.local`. They are **never synced to the cloud** and never injected into web pages.
- The only data sent to your AI provider is the prompt you trigger: the selected text, its surrounding context and your settings (native language, learning language, level).
- Imported subtitles stay in your browser's local storage.
- AnkiConnect runs on your machine (`127.0.0.1:8765`); the extension only talks to it when you click the Anki button.
- No analytics, no tracking, no remote code.

See [SECURITY.md](SECURITY.md) for the full threat model and how to report issues.

## Anki setup

1. Install the AnkiConnect add-on (https://ankiweb.net/shared/info/2055492159).
2. Open a card in the Anki Reviewer (or select a note in the Browser).
3. Click the **Anki** button in the explanation panel — the explanation is appended to the field configured in Options (default: `Meaning`).
4. Use **Test Anki connection** in Options to verify the setup.

## Development

```bash
npx prettier@3 --write "src/*.js" "src/*.html" "src/*.css" manifest.json   # format
node --check src/*.js                                                       # syntax
python verify_f8.py                                                         # full check (i18n parity, secrets, refs)
python build_zip.py                                                         # build the store zip
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to report bugs, add translations and submit fixes.

## License

[MIT](LICENSE) — see the license file.

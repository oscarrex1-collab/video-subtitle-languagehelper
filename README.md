# Video Subtitle Language Helper

Get AI explanations of words and phrases from video subtitles — right where you're watching.

A Chrome extension (Manifest V3) for language learners. Right-click any word or sentence on YouTube, Bilibili — or any website — and get a clear explanation written in your native language, adapted to your level. It also works with local subtitle files and can export explanations straight into your Anki collection.

## Features

- **Explanations anywhere**: the context menu works on every website, not just video sites.
- **Smart text capture**: grabs YouTube caption segments, Yomitan popups and plain text selections.
- **Temporary captions** from the player, including creator and automatically generated tracks. Only files you import are saved.
- **Local subtitle files** (SRT, VTT, TXT, JSON): drop a file while watching a video and the extension uses the exact subtitle line at the current playback time as context for the explanation.
- **Your choice of AI provider**: OpenAI, DeepSeek or OpenRouter (bring your own key).
- **One API key per provider** — a key is never sent to a different provider.
- **Keys stay on your computer** encrypted at rest in `chrome.storage.local`. They are used only for the provider you select.
- **One-click Anki export** via AnkiConnect.
- **10 interface languages**: English, Español, 中文（简体）, Français, Deutsch, Italiano, Português (Brasil), 日本語, 한국어, Русский.
- **Editable AI prompt** with placeholders for your native language, learning language, CEFR level and context.
- **Level-aware explanations** that also break down advanced grammar structures when they appear.

## Screenshots

![The extension in the context menu: select a word and choose "Explain for my notes"](assets/screenshots/context-menu.png)

![AI explanation panel: phrase, target word and explanation](assets/screenshots/panel.png)

![Popup: drop a local subtitle file for the current video](assets/screenshots/popup.png)

![Options: AI provider, API key and level settings](assets/screenshots/options.png)

![Options: editable prompt, Anki setup and saved subtitles](assets/screenshots/options-anki.png)

## Usage

### 1. Configure the AI

Open the extension **Options** (toolbar icon → popup → **Options**):

1. Pick your **AI provider** — OpenAI, DeepSeek or OpenRouter.
2. Paste your **API key** for that provider and click **Save**. Each provider has its own key; the extension stores them encrypted, on your computer only.
3. Click **Test key** — you should see "Key valid — model … responded."
4. Choose your **native language**, the **language you are learning** and your **CEFR level**.

### 2. Explain a word from a video

1. Open a video on **YouTube or Bilibili** — or any website at all.
2. **Select a word or phrase**, or simply right-click on it (works on YouTube captions, Yomitan popups, subtitle lines, plain text…).
3. Click **"Explain for my notes"** in the context menu.
4. A floating panel appears with:
   - **Phrase** — the subtitle line at the time of your right-click, when available,
   - **Word** — the target word you selected,
   - **Explanation** — written in your native language, adapted to your level.

The explanation always covers:

- the meaning of the word/expression **in this specific context** (only the relevant senses),
- a short explanation of the complete sentence,
- a grammar breakdown when the sentence contains an advanced structure (e.g. Chinese particles 了, 过, 着, 把, 被).

### 3. Copy or export to Anki

- **Copy** — copies the phrase and the explanation to your clipboard.
- **Anki** — appends the explanation to the current Anki note (see the Anki setup section below).

### 4. Choose the subtitle source

Open the toolbar popup to check the source, or go straight to the context menu. Detection runs on demand. A matching imported line takes priority. Otherwise the extension checks accessible HTML5 tracks, YouTube or Bilibili captions, and the text currently displayed by the player. It favors the active track and your learning language. Where possible, the previous and next lines provide context.

On YouTube, if the tracks return no text, the extension can briefly open **Show transcript** and close it again. It leaves existing panels alone. Transcript timings are approximate. If no text is available, try turning on CC or signing in to Bilibili. On other websites the context menu can use accessible HTML5 captions. The extension does not transcribe audio or read text burned into pixels.

To keep your own subtitles, drop an **SRT, VTT, TXT or JSON** file in the popup. Whisper JSON with a `segments` array is supported, as are arrays of `{start, end, text}` in seconds. Use SRT or VTT for large Whisper exports. The limits are 1 MB and 5,000 lines. Bilibili parts are keyed separately. Remove an import in Options to return to automatic detection.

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
- Imported subtitles stay in your browser's local storage. Automatically detected lines remain in tab memory for the current video. Detection can request captions from YouTube or Bilibili and its subtitle CDN using your existing access. Opening the popup does not call an AI provider.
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
node --test tests/subtitles.test.js                                         # offline subtitle tests
python build_zip.py                                                         # build the store zip
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to report bugs, add translations and submit fixes.

## License

[MIT](LICENSE) — see the license file.

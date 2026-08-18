# Screenshots & demo media

Drop the media below into this folder and reference them from the README's
"Screenshots" section. Suggested filenames:

| File                        | What to capture                                                        | Specs                    |
| --------------------------- | --------------------------------------------------------------------- | ------------------------ |
| `popup.png`                 | The toolbar popup: subtitle file upload + detected video               | PNG, ~800px wide         |
| `options.png`               | The Options page: provider selector, API key, prompt editor            | PNG, ~1280px wide        |
| `panel.png`                 | The explanation panel floating over a YouTube video with a result      | PNG, ~1280px wide        |
| `anki.png` (optional)       | An Anki card showing an appended explanation                           | PNG, ~800px wide         |
| `demo.gif` (recommended)    | 15–30 s screen recording: right-click a word → panel → Copy → Anki     | GIF ≤ 5 MB, 1280px wide  |

Capture tips (Windows):

- Screenshots: `Win + Shift + S` or the Snipping Tool.
- Recording: ShareX (free) or OBS; export as GIF (ShareX) or record MP4 and
  convert with `ffmpeg -i demo.mp4 -vf "fps=15,scale=1280:-1:flags=lanczos" demo.gif`.
- Blur or crop anything personal before publishing.

For the Chrome Web Store listing (later) you will additionally need:

- 1–5 screenshots at exactly **1280×800** (PNG),
- a promo tile **440×280**,
- a small icon **16×16** and **32×32** (already in `assets/`).

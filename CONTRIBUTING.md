# Contributing to Video Subtitle Language Helper

Thanks for wanting to help! Bug reports, translations, documentation and code fixes are all welcome.

## Reporting a bug

1. Open an issue using the **Bug report** template — it asks for the essentials (extension version, browser, OS, steps, console errors).
2. Console errors are gold: right-click the page → **Inspect** → **Console**, and paste any red messages.
3. Tell us which AI provider and model you had selected — a lot of issues are provider-specific.

## Suggesting a feature

Open an issue using the **Feature request** template. Describe the problem you're trying to solve, not just the solution you have in mind.

## Translations

The UI strings live in `src/i18n.js`. Rules:

- There are **10 language blocks** (en, es, zh-cn, fr, de, it, pt-br, ja, ko, ru) and they must all stay in sync — `python verify_f8.py` enforces key parity and fails if a block is missing keys.
- If you add a key to the `en` block, add it to **all 10 blocks**.
- UI language codes are listed in `UI_LANGUAGE_OPTIONS` (native names) and prompt templates live in `src/prompts.js` (keys match the UI codes exactly, e.g. `"zh-CN"`, `"pt-BR"`).
- New languages: add the block to `I18N`, a template to `PROMPTS`, an entry to `UI_LANGUAGE_OPTIONS`, and keep the display name in the language's own script.

## Code style

```bash
npx prettier@3 --write "src/*.js" "src/*.html" "src/*.css" manifest.json
python verify_f8.py   # must pass before opening a PR
```

`verify_f8.py` checks: JS syntax, i18n key parity across all 10 languages, a double-load regression test for `src/i18n.js` (top-level globals are `var` on purpose — the file is injected twice into the same content-script world), hardcoded UI text, secrets and manifest references.

## Submitting a pull request

1. Fork the repository and create a branch: `git checkout -b fix/short-description`.
2. Make your change, run prettier and `verify_f8.py`.
3. Open a pull request using the template. Keep PRs small and focused; reference the issue you're fixing.
4. By submitting a pull request you agree that your contribution is licensed under the same [MIT license](LICENSE) as the project.

## Never commit

- API keys, tokens or any secret (the repo has a secret scan — `verify_f8.py` and `build_zip.py` will flag them).
- `descartados/` or `*.zip` files (gitignored).

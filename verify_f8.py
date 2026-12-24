#!/usr/bin/env python3
"""F8 verification: JS syntax, JSON validity, i18n key audit (all languages), hardcoded text scan."""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "src")
errors = []

# 1. node --check on all JS files
js_files = ["i18n.js", "prompts.js", "providers.js", "crypto.js",
            "background.js", "subtitles.js", "player.js", "contentScript.js", "options.js", "popup.js"]
for f in js_files:
    p = os.path.join(SRC, f)
    r = subprocess.run(["node", "--check", p], capture_output=True, text=True)
    status = "OK" if r.returncode == 0 else "FAIL"
    print(f"node --check {f}: {status}")
    if r.returncode != 0:
        errors.append(f"{f}: {r.stderr.strip()[:300]}")

# 1b. Regression: i18n.js must survive being loaded TWICE in the same realm
# (manifest injection + on-demand executeScript both load it). `const` globals
# would throw "Identifier 'I18N' has already been declared".
double_load_script = r"""
const vm = require('vm');
const fs = require('fs');
const src = fs.readFileSync(process.argv[1], 'utf8');
const ctx = {};
vm.createContext(ctx);
try {
  vm.runInContext(src, ctx);
  vm.runInContext(src, ctx);
  console.log('DOUBLE_LOAD_OK');
} catch (e) {
  console.error('DOUBLE_LOAD_FAIL:', e.message);
  process.exit(1);
}
"""
r = subprocess.run(["node", "-e", double_load_script, os.path.join(SRC, "i18n.js")],
                   capture_output=True, text=True)
print(f"i18n double-load: {r.stdout.strip() or r.stderr.strip()}")
if r.returncode != 0:
    errors.append("i18n.js throws on double load (use var, not const, for top-level globals)")

# 2. JSON validity: manifest + _locales
for p in [os.path.join(ROOT, "manifest.json"),
          os.path.join(ROOT, "_locales", "en", "messages.json"),
          os.path.join(ROOT, "_locales", "es", "messages.json")]:
    with open(p, encoding="utf-8") as fh:
        json.load(fh)
    print(f"JSON OK: {os.path.relpath(p, ROOT)}")

# 3. i18n audit: every language block must have the SAME key set; every used key must exist.
with open(os.path.join(SRC, "i18n.js"), encoding="utf-8") as fh:
    i18n_src = fh.read()

def extract_language_blocks(src):
    """Return {lang_code: set_of_keys} for every I18N.<lang> block."""
    blocks = {}
    for m in re.finditer(r'^  "?([A-Za-z][\w-]*)"?\s*: \{', src, re.M):
        lang = m.group(1)
        end = re.search(r"^  \},?$", src[m.end():], re.M)
        if not end:
            continue
        body = src[m.end():m.end() + end.start()]
        keys = set(re.findall(r"^    (\w+):", body, re.M))
        blocks[lang] = keys
    return blocks

blocks = extract_language_blocks(i18n_src)
print(f"\ni18n languages: {len(blocks)} ({', '.join(sorted(blocks))})")

if not blocks:
    errors.append("no i18n language blocks found")
else:
    ref_keys = next(iter(blocks.values()))
    for lang, keys in blocks.items():
        if keys != ref_keys:
            missing = ref_keys - keys
            extra = keys - ref_keys
            print(f"  KEY MISMATCH in '{lang}':")
            if missing: print(f"    missing: {sorted(missing)}")
            if extra: print(f"    extra: {sorted(extra)}")
            errors.append(f"i18n key mismatch in '{lang}'")
    print(f"i18n keys per language: {len(ref_keys)} (parity OK across all languages)")

    # 3b. UI_LANGUAGE_OPTIONS codes must all have a block (case-insensitive) and a PROMPTS entry.
    ui_match = re.search(r"var UI_LANGUAGE_OPTIONS = \[(.*?)\];", i18n_src, re.S)
    ui_codes = set(re.findall(r'code: "([\w-]+)"', ui_match.group(1))) if ui_match else set()
    print(f"UI languages: {len(ui_codes)} ({', '.join(sorted(ui_codes))})")
    block_names = {k.lower() for k in blocks}
    missing_blocks = {c for c in ui_codes if c.lower() not in block_names}
    if missing_blocks:
        errors.append(f"UI languages without I18N block: {sorted(missing_blocks)}")

    with open(os.path.join(SRC, "prompts.js"), encoding="utf-8") as fh:
        prompts_src = fh.read()
    prompt_keys = set(re.findall(r'^  "?([\w-]+)"?:', prompts_src, re.M))
    missing_prompts = {c for c in ui_codes if c not in prompt_keys}
    if missing_prompts:
        errors.append(f"UI languages without PROMPTS template: {sorted(missing_prompts)}")
    print(f"PROMPTS templates: {len(prompt_keys)} ({', '.join(sorted(prompt_keys))})")

# 4. Every data-i18n / t("key") used in code/html must exist in all language blocks
used_keys = set()
for f in ["options.html", "popup.html", "subtitles.js", "player.js", "contentScript.js", "options.js", "popup.js", "background.js"]:
    p = os.path.join(SRC, f)
    with open(p, encoding="utf-8") as fh:
        src = fh.read()
    used_keys |= set(re.findall(r'data-i18n(?:-title)?="(\w+)"', src))
    used_keys |= set(re.findall(r'\bt\("(\w+)"', src))

missing = used_keys - ref_keys if blocks else used_keys
print(f"keys used in code/html: {len(used_keys)}")
if missing:
    print("  USED but NOT defined:", sorted(missing))
    errors.append("undefined i18n keys")
else:
    print("  all used keys are defined in every language block")

unused = (ref_keys - used_keys) if blocks else set()
if unused:
    print("  defined but not used:", sorted(unused))

# 5. Hardcoded Spanish / UI text scan outside i18n.js and prompts.js
spanish_words = ["vídeo", "vídeos", "configuración", "subtítulos", "explicar", "apuntes",
                 "guardar", "idioma", "palabra", "frase", "borrar", "historial", "opciones"]
for f in js_files + ["options.html", "popup.html"]:
    if f == "i18n.js" or f == "prompts.js":
        continue
    p = os.path.join(SRC, f)
    with open(p, encoding="utf-8") as fh:
        src = fh.read()
    hits = []
    for w in spanish_words:
        for m in re.finditer(w, src, re.I):
            # skip inside comments
            line_start = src.rfind("\n", 0, m.start()) + 1
            line = src[line_start:src.find("\n", m.start())]
            if "//" in line[: m.start() - line_start]:
                continue
            hits.append(w)
            break
    if hits:
        print(f"  hardcoded Spanish in {f}: {hits}")
        errors.append(f"hardcoded text in {f}: {hits}")

# 6. Secrets scan
for f in js_files:
    p = os.path.join(SRC, f)
    with open(p, encoding="utf-8") as fh:
        src = fh.read()
    if re.search(r"sk-[A-Za-z0-9]{10,}", src):
        errors.append(f"API key-like secret found in {f}")
print("\nsecret scan: clean" if not any("secret" in e for e in errors) else "\nsecret scan: PROBLEMS")

# 7. Manifest references exist
manifest = json.load(open(os.path.join(ROOT, "manifest.json"), encoding="utf-8"))
refs = []
for ico in manifest.get("icons", {}).values():
    refs.append(os.path.join(ROOT, ico))
for ico in manifest.get("action", {}).get("default_icon", {}).values():
    refs.append(os.path.join(ROOT, ico))
refs += [os.path.join(ROOT, "src", f) for f in
         ["background.js", "options.html", "popup.html", "subtitles.js", "player.js", "contentScript.js", "panel.css", "i18n.js"]]
for r in refs:
    if not os.path.exists(r):
        errors.append(f"manifest references missing file: {r}")
        print(f"  MISSING FILE: {r}")
print(f"manifest file references: {len(refs)} checked, all present" if not any("MISSING" in e for e in errors) else "manifest references: PROBLEMS")

print("\n" + ("ALL CHECKS PASSED" if not errors else f"{len(errors)} PROBLEMS:\n" + "\n".join(errors)))
sys.exit(1 if errors else 0)

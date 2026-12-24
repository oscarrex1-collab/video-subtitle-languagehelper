#!/usr/bin/env python3
"""F9: build the clean store zip + security scan.

The zip is written next to the repo folder, named after the manifest version.
"""
import json, os, re, zipfile

ROOT = os.path.dirname(os.path.abspath(__file__))
manifest = json.load(open(os.path.join(ROOT, "manifest.json"), encoding="utf-8"))
OUT = os.path.join(os.path.dirname(ROOT),
                   f"video-subtitle-language-helper-v{manifest['version']}.zip")

INCLUDE = [
    "manifest.json",
    "_locales/en/messages.json",
    "_locales/es/messages.json",
    "src/background.js",
    "src/contentScript.js",
    "src/subtitles.js",
    "src/player.js",
    "src/crypto.js",
    "src/i18n.js",
    "src/options.html",
    "src/options.js",
    "src/panel.css",
    "src/popup.html",
    "src/popup.js",
    "src/prompts.js",
    "src/providers.js",
    "assets/icon16.png",
    "assets/icon32.png",
    "assets/icon48.png",
    "assets/icon128.png",
]

if os.path.exists(OUT):
    os.remove(OUT)

with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as zf:
    for rel in INCLUDE:
        p = os.path.join(ROOT, rel)
        if not os.path.exists(p):
            raise SystemExit(f"MISSING: {rel}")
        zf.write(p, rel)

print("=== ZIP contents ===")
with zipfile.ZipFile(OUT) as zf:
    for info in zf.infolist():
        print(f"  {info.filename}  ({info.file_size} bytes)")

# Security scan on the zip content
print("\n=== Security scan ===")
problems = []
with zipfile.ZipFile(OUT) as zf:
    for name in zf.namelist():
        data = zf.read(name).decode("utf-8", errors="ignore")
        if re.search(r"sk-[A-Za-z0-9]{10,}", data):
            problems.append(f"API-key-like secret in {name}")
        if name.startswith("src/") and name not in ("src/i18n.js", "src/prompts.js"):
            for word in ["vídeo", "subtítulos", "apuntes", "configuración guardada"]:
                if re.search(word, data, re.I):
                    problems.append(f"hardcoded Spanish '{word}' in {name}")
        if name in ("src/options.html", "src/popup.html"):
            for word in ["Subtítulos del vídeo", "Elegir archivo", "Guardar configuración"]:
                if word in data:
                    problems.append(f"hardcoded Spanish '{word}' in {name}")

if problems:
    print("\n".join(problems))
else:
    print("clean: no secrets, no hardcoded UI strings outside i18n.js/prompts.js")

print(f"\nZIP ready: {OUT}")

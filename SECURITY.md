# Security Policy

## Threat model (read this first)

This extension stores your AI API keys **on your device only**, encrypted at rest with AES-256-GCM using a key generated on your device (`chrome.storage.local`). There is no passphrase — by design, the extension must be able to decrypt the keys without user interaction.

What this protects against:

- keys leaking through Chrome's **sync cloud** (they never leave your device),
- profile **backups and exports**,
- **casual disk scans** for plaintext secrets.

What it does NOT protect against:

- an attacker with **full access to your Chrome profile** — the decryption key lives on the same machine, so profile access means key access. This is the same limitation as any application that remembers your session, and it is inherent to browser extensions (there is no OS keychain API available to them).

If you need stronger protection than this, do not store keys in the extension — keep them in a proper password manager and enter them per session (a passphrase tier may be added in a future version).

## Reporting a vulnerability

Please **do not open a public issue** for security problems. Email the maintainer at **webvoicesforyou@gmail.com** instead.

Include in your report:

- extension version (shown in `chrome://extensions`),
- browser and version, operating system,
- a description of the issue and, if possible, a minimal reproduction.

You will receive a response as soon as possible. Please allow time for the fix before public disclosure.

## Scope

In scope: everything under `src/` in this repository, and the build/verify scripts.

Out of scope: AnkiConnect (third-party local service), the AI providers' APIs, and Chrome itself.

## Supported versions

Only the latest published version is supported. Updates are released through this repository.

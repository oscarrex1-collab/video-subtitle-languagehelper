// src/crypto.js
// Local API-key vault: AES-256-GCM + PBKDF2 (SHA-256).
// The API key is never stored in plain text. Only an encrypted blob (vault) lives in
// chrome.storage.local; the passphrase itself is never stored anywhere.
// Loaded by: background (importScripts), options (via <script>).

var Vault = {
  ITERATIONS: 200000,

  // Encrypt `plaintext` (the API key) with `passphrase`. Returns a serializable blob.
  async encrypt(plaintext, passphrase) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await Vault.deriveKey(passphrase, salt, ["encrypt"]);
    const ciphertext = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      new TextEncoder().encode(plaintext),
    );
    return {
      v: 1,
      iter: Vault.ITERATIONS,
      salt: bytesToBase64(salt),
      iv: bytesToBase64(iv),
      ct: bytesToBase64(new Uint8Array(ciphertext)),
    };
  },

  // Decrypt `vault` with `passphrase`. Returns the plaintext key, or null on failure.
  async decrypt(vault, passphrase) {
    try {
      const salt = base64ToBytes(vault.salt);
      const iv = base64ToBytes(vault.iv);
      const key = await Vault.deriveKey(passphrase, salt, ["decrypt"]);
      const plaintext = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv },
        key,
        base64ToBytes(vault.ct),
      );
      return new TextDecoder().decode(plaintext);
    } catch (e) {
      return null;
    }
  },

  async deriveKey(passphrase, salt, usages) {
    const material = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(passphrase),
      "PBKDF2",
      false,
      ["deriveKey"],
    );
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: Vault.ITERATIONS, hash: "SHA-256" },
      material,
      { name: "AES-GCM", length: 256 },
      false,
      usages,
    );
  },
};

function bytesToBase64(bytes) {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

// ---------- Device-key tier ----------
// API keys are encrypted at rest with a random device key that never leaves this
// machine (chrome.storage.local, never synced). No passphrase required: this tier
// protects against cloud sync, profile backups and casual disk scans. A future
// passphrase tier can reuse Vault.encrypt/decrypt with a user secret instead.

async function getDeviceKey() {
  const local = await chrome.storage.local.get({ vslhDeviceKey: "" });
  if (local.vslhDeviceKey) return local.vslhDeviceKey;
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const key = bytesToBase64(bytes);
  await chrome.storage.local.set({ vslhDeviceKey: key });
  return key;
}

async function encryptWithDeviceKey(apiKey) {
  return Vault.encrypt(apiKey, await getDeviceKey());
}

async function decryptWithDeviceKey(blob) {
  return Vault.decrypt(blob, await getDeviceKey());
}

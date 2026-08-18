// src/providers.js
// AI provider registry. Each provider describes how to build the request body and
// how to extract the answer text from the response. All current providers use the
// OpenAI-compatible /chat/completions shape; the registry keeps the door open for
// providers with different shapes (e.g. Anthropic) without touching background.js.
// Loaded by: background (importScripts), options (via <script>).

var PROVIDERS = {
  openai: {
    label: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    defaultModel: "gpt-4o",
    models: ["gpt-4o", "gpt-4o-mini", "gpt-4.1", "gpt-4.1-mini", "o3-mini"],
    buildRequest(prompt, model) {
      return { model, messages: [{ role: "user", content: prompt }] };
    },
    parse(data) {
      return data?.choices?.[0]?.message?.content ?? "";
    },
  },

  deepseek: {
    label: "DeepSeek",
    baseUrl: "https://api.deepseek.com/v1",
    defaultModel: "deepseek-chat",
    models: ["deepseek-chat", "deepseek-reasoner"],
    buildRequest(prompt, model) {
      return { model, messages: [{ role: "user", content: prompt }] };
    },
    parse(data) {
      return data?.choices?.[0]?.message?.content ?? "";
    },
  },

  openrouter: {
    label: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    defaultModel: "openai/gpt-4o",
    models: [
      "openai/gpt-4o",
      "openai/gpt-4o-mini",
      "anthropic/claude-3.5-sonnet",
      "deepseek/deepseek-chat-v3",
      "meta-llama/llama-3.3-70b-instruct",
      "mistralai/mistral-small",
    ],
    buildRequest(prompt, model) {
      return { model, messages: [{ role: "user", content: prompt }] };
    },
    parse(data) {
      const content = data?.choices?.[0]?.message?.content;
      // Some OpenRouter models return content as an array of blocks.
      if (Array.isArray(content))
        return content.map((b) => b.text || "").join("");
      return content ?? "";
    },
  },
};

function getProvider(name) {
  return PROVIDERS[name] || PROVIDERS.openai;
}

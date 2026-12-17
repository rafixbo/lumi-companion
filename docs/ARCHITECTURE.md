# Architecture

```mermaid
flowchart LR
  UI[public/index.html + app.js] --> Core[src/core.js pure logic]
  UI --> LS[(localStorage: chat/memory/diary/goals/key)]
  Core --> Demo[Offline demo brain]
  UI -->|BYOK, streaming SSE| API[Groq / Gemini / OpenRouter / custom]
  UI --> Voice[Web Speech: mic + TTS]
```

- `src/core.js` — pure, tested logic (providers, personas, memory extraction, mood, safety, prompt builder, SSE parser, demo brain, streak/search/export). Copied to `public/core.js` for the browser; keep both in sync.
- `public/` — installable PWA (manifest, service worker, relative asset paths for GitHub Pages), flagship responsive UI, dark/light, English/Bangla.
- No backend, no telemetry, no account. API keys stay in the browser and go only to the chosen provider.
- Vision: photo attach sends an OpenAI-style image_url part when a real provider is configured; demo mode acknowledges the photo.

# Lumi — AI Companion

![Lumi banner](docs/assets/banner.png)

[![CI](https://github.com/rafixbo/lumi-companion/actions/workflows/ci.yml/badge.svg)](https://github.com/rafixbo/lumi-companion/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-pink.svg)](LICENSE)
[![PWA](https://img.shields.io/badge/PWA-installable-violet.svg)](https://rafixbo.github.io/lumi-companion/)

**A friendly AI companion that remembers, listens and helps you grow — free, local-first, and usable with no key at all.**

**Live demo:** https://rafixbo.github.io/lumi-companion/

![Lumi preview](docs/assets/preview.png)
*Preview image generated from the app design; open the live demo for the real UI.*

## Why Lumi exists
Replika-style companions charge subscriptions and keep your memory in their cloud. Lumi is the opposite: your chat, memory, diary and goals stay **on your device**, the demo companion works **offline with no signup and no card**, and full AI runs on **your own free key** (Groq or Gemini AI Studio presets included). Built for students, including Bangla speakers.

## No key? Start in 10 seconds
1. Open the [live demo](https://rafixbo.github.io/lumi-companion/) — demo mode is already on.
2. Chat, set a persona, add memories, diary entries and goals.
3. Want full AI? Settings → pick **Groq (free, recommended)** or **Gemini AI Studio (free)** → tap *Get a free key* → paste the key once. Done.

Free tiers checked Dec 2026 (limits change; verify in the provider console):

| Provider | Free allowance | Card? |
|---|---|---|
| Groq | 30 req/min, 1,000/day, 200K tokens/day | No |
| Gemini AI Studio | Flash-Lite ~500 req/day per project | No |
| OpenRouter `:free` | 50 req/day | No |
| Cloudflare Workers AI | 10,000 Neurons/day | No |

Full guide: [docs/FREE-KEYS.md](docs/FREE-KEYS.md) · Research: [docs/RESEARCH.md](docs/RESEARCH.md)

## Features
- **Demo companion brain** — offline, no key, remembers facts you tell it
- **BYOK any OpenAI-compatible API** — Groq, Gemini, OpenRouter, Cloudflare, Cerebras, custom/Ollama; streaming replies (SSE)
- **Long-term memory** — auto-extracted facts/preferences, fully editable and deletable
- **Persona editor** — name, traits, tone; 5 presets (friend, study mentor, habit coach, story partner, calm listener)
- **Animated avatar + mood** — original SVG companion that reacts to conversation mood
- **Voice** — microphone input and spoken replies (Web Speech API)
- **Photo sharing** — vision input when your provider/model supports it
- **Diary/journal** with one-tap reflection chat
- **Goals & habits** with daily check-in and streak
- **Conversation starters** in English and Bangla, chat search, history
- **English / বাংলা toggle** (Noto Sans Bengali), dark/light flagship UI, mobile-first
- **Export/import JSON** (keys are never exported), delete-everything privacy control
- **Installable PWA**, offline shell, onboarding, clear AI disclosure and safety guardrails

## Run locally
```bash
npm start        # http://localhost:4173
npm test         # 52 tests
npm run lint
```
Zero runtime dependencies. Node 20+ only for the local server/tests; the app itself is static.

## Architecture
See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Pure logic lives in `src/core.js` (tested), UI in `public/`.

## Safety & privacy
Lumi is an AI companion, **not a real person**, doctor or therapist. Friendly framing only; no romantic/sexual content for minors; self-harm messages get a safe completion with local emergency guidance. No account, no telemetry, no backend — data lives in your browser, keys go only to your chosen provider.

## Roadmap
- Android APK wrapper (Capacitor/TWA) with secure key storage
- Multiple companions, group chat, reminders
- On-device small-model mode (WebGPU) for smarter offline replies
- Calendar/email context with explicit opt-in

## FAQ
**Is it really free?** Demo mode forever. Full AI uses free provider tiers; you pay nobody unless you choose a paid model.
**Where is my data?** In your browser's local storage. Export any time.
**Can Lumi be my girlfriend/boyfriend?** Lumi is a friendly AI companion and study buddy, with age-appropriate defaults — not a romantic partner for minors, and never a real person.

MIT © Nohin Tafsir Rafi (rafixbo)

# Research — Lumi AI Companion

## Logic statement
Problem: AI companion apps (Replika-style) charge subscriptions, lock memory in their cloud, and need accounts/cards — hard for students in Bangladesh with no card. User: a student/young person who wants a friendly companion that remembers, helps study, and speaks Bangla. Why now: legitimate free API tiers (Groq, Gemini AI Studio) plus local-first PWAs make a no-card, private companion feasible. Lumi works instantly in offline demo mode, then upgrades with one pasted free key.

## Demand signals
- Replika claims 42M+ users; category revenue was reported at $82M in H1 2025 (TechCrunch via companion rankings).
- Memory is the core promise across Replika/Nomi/Kindroid; editable memory is praised and often missing.
- Privacy/regulatory record is the category weak spot: Italy fined Luka (Replika) EUR 5M in 2025; Character.AI closed open-ended chat for under-18s in Nov 2025.
- Sources checked 2026-12-17: bestbots.com/replika-review, olivianight.com/best-ai-companion-apps, aicompanionpick.com, replika.com/blog/best-ai-companion-apps, ainotely.com/blog/best-ai-companion-app.

## Competitors
| App | Strength | Weakness Lumi addresses |
|---|---|---|
| Replika | One companion, memory, voice/video | Subscription, cloud memory, pricing unclear, privacy fine |
| Character.AI | Huge character library | Not one personal companion, under-18 restrictions, filters |
| Pi | Free, kind listener, voice | One fixed personality, limited memory control |
| Nomi | Deep long-term memory | Paid, adult positioning, data concerns |
| Kindroid | Custom backstory, privacy stance | No free plan, credits push cost up |
| **Lumi** | Local-first, editable memory, BYOK free tiers, Bangla, demo with no key | Demo brain is scripted; full AI needs a free key |

## Free API tiers (checked Dec 2026, limits change — verify in provider console)
| Provider | Free allowance | Card? | Verdict for Bangladesh/no-card |
|---|---|---|---|
| Groq | 30 req/min, 1,000 req/day, 200K tokens/day on gpt-oss-120b | No | **Best first key**: generous, fast, OpenAI-compatible |
| Google Gemini AI Studio | Flash-Lite about 15 req/min, 500 req/day per project; Flash about 20/day | No, Google account | **Great second**: strong Bangla; free prompts may improve Google products |
| OpenRouter :free | 20 req/min, 50 req/day (1,000/day after buying 10 credits) | No for 50/day | Good backup, roster changes |
| Cloudflare Workers AI | 10,000 Neurons/day | No on Workers Free | Good, needs account ID in URL |
| Cerebras | One-time $5 trial, 30 days | **Yes** | Skip without a card |
| Mistral / GitHub Models | Free API access removed / GitHub Models retired 2026-07-30 | — | Not usable as free API |

No accounts were created for anyone, no keys are embedded, no signup/CAPTCHA bypass. Presets only fill base URL + model; the user pastes their own free key.

## Safety design
Friendly companion framing, clear AI disclosure, no romantic/sexual content for minors, self-harm safe completion with local emergency guidance, no medical/therapy claims, editable/deletable memory, local-first data.

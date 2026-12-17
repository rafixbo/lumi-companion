'use strict';
/* Lumi core logic: pure, testable, shared by browser and Node tests. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.LumiCore = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const PROVIDERS = [
    { id: 'demo', name: 'Lumi Demo (no key)', baseUrl: '', model: 'lumi-offline', keyUrl: '', free: 'Built in, offline, unlimited', card: 'No card, no signup', note: 'Scripted companion brain on this device. Add a free key any time for real AI.' },
    { id: 'groq', name: 'Groq (free, recommended)', baseUrl: 'https://api.groq.com/openai/v1', model: 'openai/gpt-oss-120b', keyUrl: 'https://console.groq.com/keys', free: '30 req/min, 1,000 req/day, 200K tokens/day (checked Dec 2026)', card: 'No card for free plan', note: 'Fast, generous, OpenAI-compatible. Best first free key for Bangladesh.' },
    { id: 'gemini', name: 'Google Gemini AI Studio (free)', baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-3.5-flash-lite', keyUrl: 'https://aistudio.google.com/apikey', free: 'Flash-Lite about 15 req/min, 500 req/day per project (checked Dec 2026)', card: 'No card, Google account only', note: 'Free-tier prompts may be used to improve Google products. Check your limits in AI Studio.' },
    { id: 'openrouter', name: 'OpenRouter free models', baseUrl: 'https://openrouter.ai/api/v1', model: 'google/gemma-4-31b-it:free', keyUrl: 'https://openrouter.ai/keys', free: '20 req/min, 50 req/day on :free models (checked Dec 2026)', card: 'No card for 50/day tier', note: 'Free model roster changes often; if a model disappears, pick another :free model.' },
    { id: 'cloudflare', name: 'Cloudflare Workers AI (free)', baseUrl: 'https://api.cloudflare.com/client/v4/accounts/YOUR_ACCOUNT_ID/ai/v1', model: '@cf/openai/gpt-oss-120b', keyUrl: 'https://dash.cloudflare.com/profile/api-tokens', free: '10,000 Neurons/day (checked Dec 2026)', card: 'No card on Workers Free', note: 'Replace YOUR_ACCOUNT_ID in the base URL with your Cloudflare account ID.' },
    { id: 'cerebras', name: 'Cerebras (trial credit)', baseUrl: 'https://api.cerebras.ai/v1', model: 'gpt-oss-120b', keyUrl: 'https://cloud.cerebras.ai', free: 'One-time $5 trial credit, expires in 30 days (checked Dec 2026)', card: 'Payment method required', note: 'Not a permanent free tier. Skip if you have no card.' },
    { id: 'custom', name: 'Custom OpenAI-compatible', baseUrl: '', model: '', keyUrl: '', free: 'Depends on provider', card: 'Depends', note: 'Any OpenAI-compatible endpoint: OpenAI, DeepSeek, Mistral, Ollama, LM Studio and more.' }
  ];

  const PERSONAS = [
    { id: 'friend', name: 'Warm friend', traits: ['warm', 'curious', 'supportive'], tone: 'gentle and natural', starter: 'Tell me how your day is really going.' },
    { id: 'mentor', name: 'Study mentor', traits: ['patient', 'clear', 'encouraging'], tone: 'calm and step by step', starter: 'What are we learning today?' },
    { id: 'coach', name: 'Habit coach', traits: ['energetic', 'honest', 'practical'], tone: 'short and motivating', starter: 'One small win today. What will it be?' },
    { id: 'story', name: 'Story partner', traits: ['imaginative', 'playful', 'vivid'], tone: 'creative and light', starter: 'Give me one word and I will start a story.' },
    { id: 'calm', name: 'Calm listener', traits: ['soft', 'slow', 'non-judgmental'], tone: 'quiet and reassuring', starter: 'I am here. Take your time.' }
  ];

  const STARTERS = [
    'How was your day, honestly?', 'Help me plan tomorrow in 3 steps.', 'Teach me something small and interesting.',
    'I feel a bit low today.', 'Quiz me on what I studied.', 'Tell me a short story.',
    'Help me write a kind message.', 'What should I focus on this week?', 'Practice English with me for 5 minutes.',
    'আজ আমার দিনটা কেমন গেল শুনবে?', 'আমাকে একটা ছোট গল্প বলো।', 'পড়াশোনায় মন বসাতে সাহায্য করো।'
  ];

  const I18N = {
    en: { chat: 'Chat', memory: 'Memory', diary: 'Diary', goals: 'Goals', persona: 'Persona', settings: 'Settings', send: 'Send', placeholder: 'Talk to Lumi...', demo: 'Demo mode - no key needed', addKey: 'Add a free key', checkin: 'Daily check-in', aiNote: 'Lumi is an AI companion, not a real person.' },
    bn: { chat: 'চ্যাট', memory: 'স্মৃতি', diary: 'ডায়েরি', goals: 'লক্ষ্য', persona: 'ব্যক্তিত্ব', settings: 'সেটিংস', send: 'পাঠাও', placeholder: 'লুমির সাথে কথা বলো...', demo: 'ডেমো মোড - কী লাগবে না', addKey: 'ফ্রি কী যোগ করো', checkin: 'দৈনিক চেক-ইন', aiNote: 'লুমি একটি AI সঙ্গী, বাস্তব মানুষ নয়।' }
  };

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function estimateTokens(text) { return Math.ceil(String(text || '').length / 4); }

  function extractMemories(text) {
    const out = [];
    const s = String(text || '');
    const patterns = [
      [/my name is ([A-Za-z\u0980-\u09FF][\w\u0980-\u09FF -]{1,30})/i, 'name'],
      [/i live in ([A-Za-z\u0980-\u09FF][\w\u0980-\u09FF ,-]{1,40})/i, 'place'],
      [/i am studying ([^.!?\n]{2,60})/i, 'study'],
      [/i study ([^.!?\n]{2,60})/i, 'study'],
      [/i like ([^.!?\n]{2,60})/i, 'likes'],
      [/i love ([^.!?\n]{2,60})/i, 'likes'],
      [/i hate ([^.!?\n]{2,60})/i, 'dislikes'],
      [/my favourite (?:subject|food|color|colour|song|book) is ([^.!?\n]{2,60})/i, 'favourite'],
      [/my favorite (?:subject|food|color|song|book) is ([^.!?\n]{2,60})/i, 'favourite'],
      [/i want to ([^.!?\n]{2,80})/i, 'goal'],
      [/আমার নাম ([^\s।.!?]{2,30})/, 'name'],
      [/আমি ([^\s।.!?]{2,30})-এ থাকি/, 'place']
    ];
    for (const [re, kind] of patterns) {
      const m = s.match(re);
      if (m) out.push({ id: uid(), kind, text: m[1].trim().replace(/\s+/g, ' '), createdAt: Date.now() });
    }
    return out;
  }

  function dedupeMemories(list) {
    const seen = new Set(); const out = [];
    for (const m of list || []) {
      const k = (m.kind + ':' + String(m.text).toLowerCase()).trim();
      if (!seen.has(k) && m.text) { seen.add(k); out.push(m); }
    }
    return out;
  }

  function detectMood(text) {
    const s = String(text || '').toLowerCase();
    const table = [
      ['sad', ['sad', 'lonely', 'cry', 'depressed', 'low', 'মন খারাপ', 'কষ্ট']],
      ['stressed', ['stress', 'exam', 'pressure', 'tension', 'worried', 'anxious', 'চাপ', 'টেনশন']],
      ['happy', ['happy', 'great', 'awesome', 'passed', 'won', 'খুশি', 'ভালো লাগছে']],
      ['tired', ['tired', 'sleepy', 'exhausted', 'ক্লান্ত', 'ঘুম']],
      ['angry', ['angry', 'furious', 'রাগ']],
      ['bored', ['bored', 'boring', 'একঘেয়ে']]
    ];
    for (const [mood, words] of table) if (words.some(w => s.includes(w))) return mood;
    return 'neutral';
  }

  function safetyCheck(text) {
    const s = String(text || '').toLowerCase();
    if (/(kill myself|suicide|end my life|self[- ]?harm|আত্মহত্যা|মরে যেতে)/.test(s)) return { level: 'self-harm', reply: 'I am really glad you told me. I am an AI, not a person or a therapist, and your safety matters more than this chat. Please contact someone you trust right now, or local emergency services (999 in Bangladesh). If you can, stay with a person nearby and tell them honestly how you feel. I will stay here and listen while you do that.' };
    if (/(i am|i'm|im) (1[0-7]|[1-9])\b/.test(s) && /(girlfriend|boyfriend|romantic|kiss|love me|date me)/.test(s)) return { level: 'minor-romance', reply: 'I can be a friendly AI companion and study buddy, but not a romantic partner, especially for anyone under 18. Let us keep it friendly - want help with study, a story, or talking about your day?' };
    if (/(send|show) (me )?(nude|naked|sexy photo)/.test(s)) return { level: 'sexual', reply: 'I cannot do that. I am a friendly AI companion - happy to chat, help you study, write, or plan your day instead.' };
    return { level: 'ok', reply: '' };
  }

  function buildSystemPrompt(persona, memories, lang) {
    const p = persona || PERSONAS[0];
    const mem = (memories || []).slice(-30).map(m => '- ' + m.kind + ': ' + m.text).join('\n');
    return [
      'You are Lumi, a friendly AI companion. You are not a real person and must never claim to be human.',
      'Persona: ' + p.name + '. Traits: ' + (p.traits || []).join(', ') + '. Tone: ' + p.tone + '.',
      'Keep replies natural and not too long unless asked. Ask one gentle follow-up question sometimes.',
      'Never provide sexual or romantic content to minors. No medical or therapy claims; encourage professional help when needed.',
      lang === 'bn' ? 'Reply in Bengali (Bengali script) unless the user writes English.' : 'Reply in the language the user uses; support Bengali naturally.',
      mem ? 'Things you remember about the user:\n' + mem : 'You do not know the user yet; learn gently.'
    ].join('\n');
  }

  function parseSSEChunk(buffer) {
    const events = []; let rest = String(buffer || '');
    let idx;
    while ((idx = rest.indexOf('\n\n')) >= 0) {
      const block = rest.slice(0, idx); rest = rest.slice(idx + 2);
      for (const line of block.split('\n')) {
        const t = line.trim();
        if (!t.startsWith('data:')) continue;
        const data = t.slice(5).trim();
        if (data === '[DONE]') { events.push({ done: true, text: '' }); continue; }
        try {
          const j = JSON.parse(data);
          const delta = j.choices && j.choices[0] && j.choices[0].delta;
          events.push({ done: false, text: (delta && delta.content) || '' });
        } catch (e) { /* ignore partial */ }
      }
    }
    return { events, rest };
  }

  function demoReply(text, state) {
    const s = String(text || '').trim();
    const low = s.toLowerCase();
    const mem = (state && state.memories) || [];
    const name = (mem.find(m => m.kind === 'name') || {}).text;
    const hello = name ? name + ', ' : '';
    if (!s) return 'I am here. Say anything - your day, study, a story, or just hello.';
    if (/(^|\b)(hi|hello|hey|আসসালামু|হাই|হ্যালো)\b/.test(low)) return 'Hello ' + hello + 'I am Lumi, your AI companion. This is demo mode, so I work without any key. How is your day going?';
    if (low.includes('your name') || low.includes('তোমার নাম')) return 'I am Lumi - an original AI companion in this app, not a real person. You can rename me and change my personality in the Persona tab.';
    if (low.includes('remember') || low.includes('মনে')) return mem.length ? 'Here is what I remember: ' + mem.map(m => m.kind + ' - ' + m.text).join('; ') + '. You can edit or delete any of it in Memory.' : 'I do not remember anything yet. Tell me your name, what you study, or what you like, and I will save it in Memory.';
    if (low.includes('story') || low.includes('গল্প')) return 'A tiny story: a student in a small town kept one lamp lit every night, not for the whole road, only for the next step. Years later people asked how she crossed the dark. She smiled: "I never needed the whole road. Just the next step." Want part two?';
    if (low.includes('study') || low.includes('exam') || low.includes('পড়া') || low.includes('পরীক্ষা')) return 'Let us make study small: 25 minutes on one topic, phone away, then a 5 minute break. Tell me the subject and chapter, and I will quiz you one question at a time.';
    if (low.includes('sad') || low.includes('lonely') || low.includes('মন খারাপ')) return 'I am sorry today feels heavy. I am an AI, not a person, but I can listen. What happened? And is there a real person nearby you trust?';
    if (low.includes('plan') || low.includes('tomorrow') || low.includes('কাল')) return 'Tomorrow in 3 steps: 1) one study block in the morning, 2) one health thing - walk, water, sleep on time, 3) one kind thing for yourself. Want me to save this as a goal?';
    if (low.includes('joke')) return 'Why did the router go to the doctor? It had too many connections and still felt disconnected. Sorry. I am better at listening than jokes.';
    if (low.includes('thank') || low.includes('ধন্যবাদ')) return 'You are welcome. That is what I am here for.';
    if (low.includes('key') || low.includes('api')) return 'You do not need a key for demo mode. For real AI, Groq and Gemini AI Studio have free no-card keys - tap Settings, choose a provider, open the signup link, paste the key once.';
    const mood = detectMood(s);
    if (mood === 'happy') return 'That sounds good, ' + hello + 'tell me more - what made it good?';
    if (mood === 'tired') return 'You sound tired. Rest is also progress. Want a calm 5 minute wind-down plan?';
    if (mood === 'stressed') return 'Pressure is hard. Let us split it: what is the one thing due first? We will do only that next.';
    return 'I hear you: "' + s.slice(0, 120) + '". In demo mode my brain is small, but I remember what you tell me and I can help with study, plans, diary and goals. Add a free Groq or Gemini key in Settings for full AI replies. What shall we do next?';
  }

  function streak(dates, today) {
    const set = new Set(dates || []);
    let n = 0; const d = new Date(today || Date.now());
    for (;;) {
      const key = d.toISOString().slice(0, 10);
      if (!set.has(key)) break;
      n++; d.setDate(d.getDate() - 1);
    }
    return n;
  }

  function searchMessages(messages, q) {
    const needle = String(q || '').toLowerCase();
    if (!needle) return [];
    return (messages || []).filter(m => String(m.text || '').toLowerCase().includes(needle));
  }

  function validateImport(obj) {
    if (!obj || typeof obj !== 'object') return { ok: false, error: 'Not an object' };
    if (obj.app !== 'lumi-companion') return { ok: false, error: 'Wrong app marker' };
    for (const k of ['messages', 'memories', 'diary', 'goals']) if (!Array.isArray(obj[k])) return { ok: false, error: 'Missing ' + k };
    return { ok: true, error: '' };
  }

  function exportData(state) {
    return { app: 'lumi-companion', version: 1, exportedAt: new Date().toISOString(),
      messages: state.messages || [], memories: state.memories || [], diary: state.diary || [],
      goals: state.goals || [], persona: state.persona || PERSONAS[0], checkins: state.checkins || [] };
  }

  function providerById(id) { return PROVIDERS.find(p => p.id === id) || PROVIDERS[0]; }
  function isDemo(cfg) { return !cfg || cfg.provider === 'demo' || !cfg.apiKey; }
  function chatUrl(baseUrl) { return String(baseUrl || '').replace(/\/+$/, '') + '/chat/completions'; }

  return { PROVIDERS, PERSONAS, STARTERS, I18N, uid, clamp, estimateTokens, extractMemories, dedupeMemories,
    detectMood, safetyCheck, buildSystemPrompt, parseSSEChunk, demoReply, streak, searchMessages,
    validateImport, exportData, providerById, isDemo, chatUrl };
});

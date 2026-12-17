'use strict';
const C = window.LumiCore;
const $ = id => document.getElementById(id);
const KEY = 'lumi-companion-v1';
let state = load() || { messages: [], memories: [], diary: [], goals: [], checkins: [],
  persona: { ...C.PERSONAS[0], name: 'Lumi' }, cfg: { provider: 'demo', baseUrl: '', model: 'lumi-offline', apiKey: '' },
  lang: 'en', theme: 'dark', onboarded: false, mood: 'calm' };
let pendingImage = '';

function load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function renderAll() {
  document.documentElement.dataset.theme = state.theme;
  document.documentElement.lang = state.lang === 'bn' ? 'bn' : 'en';
  $('themeBtn').textContent = state.theme === 'dark' ? 'Light' : 'Dark';
  $('langBtn').textContent = state.lang === 'bn' ? 'English' : 'বাংলা';
  $('companionName').textContent = state.persona.name || 'Lumi';
  $('moodBadge').textContent = state.mood || 'calm';
  const demo = C.isDemo(state.cfg);
  $('modeLabel').textContent = demo ? C.I18N[state.lang].demo : C.providerById(state.cfg.provider).name + ' · ' + state.cfg.model;
  $('streakLine').textContent = state.checkins.length ? 'Check-in streak: ' + C.streak(state.checkins) + ' day(s) · ' + state.memories.length + ' memories · ' + state.goals.filter(g => g.done).length + '/' + state.goals.length + ' goals done' : '';
  renderMessages(); renderMemories(); renderDiary(); renderGoals(); renderPersonas(); renderProvider();
}
function renderMessages() {
  $('messages').innerHTML = state.messages.map(m =>
    '<div class="msg ' + m.role + '">' + (m.image ? '<img alt="shared photo" src="' + m.image + '">' : '') + esc(m.text) + '</div>').join('')
    || '<div class="msg lumi">Hello, I am Lumi. Demo mode works with no key. Tell me about your day, or tap a starter above.</div>';
  $('messages').lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'end' });
}
function renderMemories() {
  $('memoryList').innerHTML = state.memories.map(m =>
    '<li><span><strong>' + esc(m.kind) + ':</strong> ' + esc(m.text) + '</span><button data-del-memory="' + m.id + '" aria-label="Delete memory">Delete</button></li>').join('')
    || '<li>No memories yet. Tell Lumi your name, study or likes in chat.</li>';
}
function renderDiary() {
  $('diaryList').innerHTML = state.diary.slice().reverse().map(d =>
    '<li><span><strong>' + esc(d.title) + '</strong><br>' + esc(d.text) + '<br><span class="tiny">' + new Date(d.at).toLocaleString() + '</span></span><span><button data-reflect="' + d.id + '">Reflect</button><button data-del-diary="' + d.id + '">Delete</button></span></li>').join('')
    || '<li>No diary entries yet.</li>';
}
function renderGoals() {
  $('goalList').innerHTML = state.goals.map(g =>
    '<li><label><input type="checkbox" data-goal="' + g.id + '" ' + (g.done ? 'checked' : '') + '> ' + esc(g.text) + '</label><button data-del-goal="' + g.id + '">Delete</button></li>').join('')
    || '<li>No goals yet. Add one small win for today.</li>';
}
function renderPersonas() {
  $('personaGrid').innerHTML = C.PERSONAS.map(p =>
    '<button data-persona="' + p.id + '" class="' + (state.persona.id === p.id ? 'active' : '') + '"><strong>' + esc(p.name) + '</strong><br><span class="tiny">' + esc(p.traits.join(', ')) + '</span><br>' + esc(p.starter) + '</button>').join('');
  $('personaName').value = state.persona.name || 'Lumi';
  $('personaTraits').value = (state.persona.traits || []).join(', ');
  $('personaTone').value = state.persona.tone || '';
}
function renderProvider() {
  const sel = $('providerSelect');
  if (!sel.options.length) sel.innerHTML = C.PROVIDERS.map(p => '<option value="' + p.id + '">' + esc(p.name) + '</option>').join('');
  sel.value = state.cfg.provider;
  const p = C.providerById(state.cfg.provider);
  $('providerInfo').textContent = p.free + ' · ' + p.card + '. ' + p.note;
  $('providerLink').href = p.keyUrl || '#';
  $('providerLink').style.display = p.keyUrl ? '' : 'none';
  $('baseUrl').value = state.cfg.baseUrl || p.baseUrl;
  $('modelName').value = state.cfg.model || p.model;
  $('apiKey').value = state.cfg.apiKey || '';
}

async function askAI(text) {
  const safety = C.safetyCheck(text);
  if (safety.level !== 'ok') return safety.reply;
  if (C.isDemo(state.cfg)) { await new Promise(r => setTimeout(r, 450)); return C.demoReply(text, state); }
  const history = state.messages.slice(-20).map(m => ({ role: m.role === 'lumi' ? 'assistant' : 'user', content: m.text }));
  const content = pendingImage
    ? [{ type: 'text', text }, { type: 'image_url', image_url: { url: pendingImage } }] : text;
  const res = await fetch(C.chatUrl(state.cfg.baseUrl), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + state.cfg.apiKey },
    body: JSON.stringify({ model: state.cfg.model, stream: true, messages: [
      { role: 'system', content: C.buildSystemPrompt(state.persona, state.memories, state.lang) },
      ...history.slice(0, -1), { role: 'user', content }] })
  });
  if (!res.ok) throw new Error('Provider error ' + res.status + ': ' + (await res.text()).slice(0, 220));
  if (!res.body) { const j = await res.json(); return j.choices?.[0]?.message?.content || 'No reply.'; }
  const reader = res.body.getReader(); const dec = new TextDecoder();
  let buf = ''; let out = '';
  const bubble = document.createElement('div'); bubble.className = 'msg lumi'; $('messages').appendChild(bubble);
  for (;;) {
    const { done, value } = await reader.read(); if (done) break;
    buf += dec.decode(value, { stream: true });
    const parsed = C.parseSSEChunk(buf); buf = parsed.rest;
    for (const ev of parsed.events) { out += ev.text; bubble.textContent = out; }
  }
  bubble.remove();
  return out || 'No reply.';
}

async function send(text) {
  text = String(text || '').trim(); if (!text && !pendingImage) return;
  state.messages.push({ id: C.uid(), role: 'user', text: text || 'Look at this photo', image: pendingImage, at: Date.now() });
  const found = C.extractMemories(text);
  if (found.length) state.memories = C.dedupeMemories([...state.memories, ...found]);
  state.mood = C.detectMood(text) === 'neutral' ? 'calm' : C.detectMood(text);
  renderAll(); save();
  try {
    const reply = await askAI(text || 'Describe this photo and react warmly.');
    state.messages.push({ id: C.uid(), role: 'lumi', text: reply, at: Date.now() });
    if ($('ttsToggle').checked) speak(reply);
  } catch (e) {
    state.messages.push({ id: C.uid(), role: 'lumi', text: 'I could not reach that provider (' + e.message + '). Demo mode still works - tap Settings, then Back to demo, or check the key/model.', at: Date.now() });
  }
  pendingImage = ''; renderAll(); save();
}
function speak(text) {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(String(text).slice(0, 500));
  u.lang = state.lang === 'bn' ? 'bn-BD' : 'en-US'; u.rate = 1; speechSynthesis.speak(u);
}

document.querySelectorAll('#nav button').forEach(b => b.onclick = () => {
  document.querySelectorAll('#nav button').forEach(x => x.classList.toggle('active', x === b));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + b.dataset.view));
});
function go(view) { document.querySelector('#nav button[data-view="' + view + '"]').click(); }
$('starters').innerHTML = C.STARTERS.map(s => '<button>' + esc(s) + '</button>').join('');
$('starters').onclick = e => { if (e.target.tagName === 'BUTTON') send(e.target.textContent); };
$('chatForm').onsubmit = e => { e.preventDefault(); const v = $('chatInput').value; $('chatInput').value = ''; send(v); };
$('searchInput').oninput = e => { const n = C.searchMessages(state.messages, e.target.value).length; $('searchCount').textContent = e.target.value ? n + ' match(es)' : ''; };
$('checkinBtn').onclick = () => {
  const today = new Date().toISOString().slice(0, 10);
  if (!state.checkins.includes(today)) state.checkins.push(today);
  save(); renderAll(); send('Daily check-in: ask me how I slept, my mood, and my one goal today.');
};
$('voiceBtn').onclick = () => { speak('Hello, I am ' + (state.persona.name || 'Lumi') + '. Tap the microphone and talk to me.'); $('micBtn').click(); };
$('micBtn').onclick = () => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { alert('Voice input is not supported in this browser. Try Chrome on Android.'); return; }
  const r = new SR(); r.lang = state.lang === 'bn' ? 'bn-BD' : 'en-US';
  r.onresult = e => { $('chatInput').value = e.results[0][0].transcript; $('chatForm').requestSubmit(); };
  r.start();
};
$('photoInput').onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader(); r.onload = () => { pendingImage = r.result; send('I shared a photo.'); }; r.readAsDataURL(f);
};
$('memoryForm').onsubmit = e => { e.preventDefault(); state.memories = C.dedupeMemories([...state.memories, { id: C.uid(), kind: 'fact', text: $('memoryText').value.trim(), createdAt: Date.now() }]); $('memoryText').value = ''; save(); renderAll(); };
$('clearMemory').onclick = () => { if (confirm('Delete all memory?')) { state.memories = []; save(); renderAll(); } };
$('diaryForm').onsubmit = e => { e.preventDefault(); state.diary.push({ id: C.uid(), title: $('diaryTitle').value, text: $('diaryText').value, at: Date.now() }); e.target.reset(); save(); renderAll(); };
$('goalForm').onsubmit = e => { e.preventDefault(); state.goals.push({ id: C.uid(), text: $('goalText').value, done: false }); $('goalText').value = ''; save(); renderAll(); };
document.body.addEventListener('click', e => {
  const d = e.target.dataset;
  if (d.delMemory) state.memories = state.memories.filter(m => m.id !== d.delMemory);
  if (d.delDiary) state.diary = state.diary.filter(x => x.id !== d.delDiary);
  if (d.delGoal) state.goals = state.goals.filter(x => x.id !== d.delGoal);
  if (d.reflect) { const entry = state.diary.find(x => x.id === d.reflect); go('chat'); send('Reflect on my diary entry "' + entry.title + '": ' + entry.text); return; }
  if (d.persona) { const p = C.PERSONAS.find(x => x.id === d.persona); state.persona = { ...p, name: state.persona.name || 'Lumi' }; }
  save(); renderAll();
});
document.body.addEventListener('change', e => {
  if (e.target.dataset.goal) { const g = state.goals.find(x => x.id === e.target.dataset.goal); g.done = e.target.checked; save(); renderAll(); }
});
$('personaForm').onsubmit = e => { e.preventDefault();
  state.persona = { ...state.persona, name: $('personaName').value.trim() || 'Lumi',
    traits: $('personaTraits').value.split(',').map(s => s.trim()).filter(Boolean), tone: $('personaTone').value };
  save(); renderAll(); go('chat'); send('I updated your persona. Introduce yourself in your new style.'); };
$('providerSelect').onchange = e => { const p = C.providerById(e.target.value);
  state.cfg = { provider: p.id, baseUrl: p.baseUrl, model: p.model, apiKey: state.cfg.apiKey || '' }; renderProvider(); };
$('saveProvider').onclick = () => {
  state.cfg = { provider: $('providerSelect').value, baseUrl: $('baseUrl').value.trim(), model: $('modelName').value.trim(), apiKey: $('apiKey').value.trim() };
  save(); renderAll(); $('providerStatus').textContent = C.isDemo(state.cfg) ? 'Demo mode active. Paste a free key to enable full AI.' : 'Saved. Full AI active with ' + state.cfg.model + '.';
};
$('useDemo').onclick = () => { state.cfg = { provider: 'demo', baseUrl: '', model: 'lumi-offline', apiKey: '' }; save(); renderAll(); $('providerStatus').textContent = 'Demo mode active. No key needed.'; };
$('testProvider').onclick = async () => { $('saveProvider').click(); $('providerStatus').textContent = 'Testing...';
  try { const r = await askAI('Say hello in one short sentence.'); $('providerStatus').textContent = 'Works: ' + r.slice(0, 140); }
  catch (e) { $('providerStatus').textContent = 'Failed: ' + e.message; } };
$('freeKeyBtn').onclick = () => go('settings');
$('exportBtn').onclick = () => {
  const blob = new Blob([JSON.stringify(C.exportData(state), null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'lumi-export.json'; a.click();
};
$('importInput').onchange = e => { const f = e.target.files[0]; if (!f) return;
  f.text().then(t => { const obj = JSON.parse(t); const v = C.validateImport(obj);
    if (!v.ok) { alert('Import failed: ' + v.error); return; }
    Object.assign(state, { messages: obj.messages, memories: obj.memories, diary: obj.diary, goals: obj.goals, persona: obj.persona || state.persona, checkins: obj.checkins || [] });
    save(); renderAll(); alert('Imported. Welcome back.'); }); };
$('wipeBtn').onclick = () => { if (confirm('Delete chat, memory, diary, goals and key from this device?')) { localStorage.removeItem(KEY); location.reload(); } };
$('langBtn').onclick = () => { state.lang = state.lang === 'bn' ? 'en' : 'bn'; save(); renderAll(); };
$('themeBtn').onclick = () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; save(); renderAll(); };
$('onboardStart').onclick = () => finishOnboard(false);
$('onboardKey').onclick = () => finishOnboard(true);
function finishOnboard(toSettings) {
  const name = $('onboardName').value.trim();
  if (name) state.memories = C.dedupeMemories([...state.memories, { id: C.uid(), kind: 'name', text: name, createdAt: Date.now() }]);
  state.onboarded = true; $('onboard').hidden = true; save(); renderAll();
  if (toSettings) go('settings'); else send('Hello Lumi');
}
if (!state.onboarded) $('onboard').hidden = false;
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
renderAll();

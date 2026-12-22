document.addEventListener('contextmenu', e => {
  if (!['INPUT', 'TEXTAREA'].includes(e.target.tagName)) e.preventDefault();
});
document.addEventListener('keydown', e => {
  if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(e.key.toUpperCase())) || (e.ctrlKey && e.key.toUpperCase() === 'U')) {
    e.preventDefault();
  }
});

const tg = window.Telegram?.WebApp;
let isAuthorized = false;
if (tg) {
  tg.ready();
  tg.expand();
  const uid = Number(tg.initDataUnsafe?.user?.id || 0);
  if (uid === ALLOWED_ID) {
    isAuthorized = true;
    document.getElementById('denied-screen').style.display = 'none';
    document.getElementById('app-shell').style.display = 'flex';
  }
}
if (!isAuthorized) {
  throw new Error('ACCESS_DENIED');
}

const getStore = (k, def = '') => localStorage.getItem(STORAGE_PREFIX + k) ?? def;
const setStore = (k, v) => localStorage.setItem(STORAGE_PREFIX + k, v);
const delStore = (k) => localStorage.removeItem(STORAGE_PREFIX + k);

let userApiKey = getStore('or_key', '');
let userDossier = getStore('dossier', 'Живёт в Тольятти.');
let customMoodPrompt = getStore('custom_mood_prompt', '');
let bytes = Number(getStore('bytes', 50));
let petEnergy = Number(getStore('energy', 80));
let petTrust = Number(getStore('trust', 50));
let currentMood = 'normal';
let spicyMode = false;
let webSearchOn = false;
let voiceEnabled = getStore('voice', '0') === '1';
let scanlinesEnabled = getStore('scanlines', '1') === '1';
let attachedPhotoBase64 = '';
let tltWeatherInfo = 'неизвестно';
let isRebelling = false;
let lastUserActivity = Date.now();

let customFlirtPics = [];
try { customFlirtPics = JSON.parse(getStore('flirt_pics', '[]')); } catch (e) {}
let fandomNotes = [];
try { fandomNotes = JSON.parse(getStore('fandom_notes', '[]')); } catch (e) {}
let diaryEntries = [];
try { diaryEntries = JSON.parse(getStore('diary', '[]')); } catch (e) {}
let tcgStats = { wins: 0, losses: 0, lastResult: '' };
try { tcgStats = JSON.parse(getStore('tcg_stats', '{"wins":0,"losses":0,"lastResult":""}')); } catch (e) {}
let tdBestWave = Number(getStore('td_best', 0));
let history = [];
try {
  const savedHist = JSON.parse(getStore('chat_history', '[]'));
  if (Array.isArray(savedHist)) history = savedHist;
} catch (e) { history = []; }

['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { lastUserActivity = Date.now(); }));

function readImageCompressed(file, maxSide = 600) {
  return new Promise(resolve => {
    if (!file) return resolve('');
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        let w = img.width, h = img.height;
        if (w > maxSide || h > maxSide) {
          if (w > h) { h = Math.round(h * maxSide / w); w = maxSide; }
          else { w = Math.round(w * maxSide / h); h = maxSide; }
        }
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(c.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => resolve('');
      img.src = ev.target.result;
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

async function fetchTolyattiWeather() {
  try {
    const url = atob('aHR0cHM6Ly9hcGkub3Blbi1tZXRlby5jb20vdjEvZm9yZWNhc3Q/bGF0aXR1ZGU9NTMuNTMwMyZsb25naXR1ZGU9NDkuMzQ2MSZjdXJyZW50X3dlYXRoZXI9dHJ1ZQ==');
    const r = await fetch(url);
    const d = await r.json();
    if (d.current_weather) {
      const temp = Math.round(d.current_weather.temperature);
      const code = d.current_weather.weathercode;
      const desc = code >= 71 ? 'снег' : (code >= 51 ? 'дождь' : (code >= 2 ? 'облачно' : 'ясно'));
      tltWeatherInfo = `${temp > 0 ? '+' + temp : temp}°C, ${desc}`;
      const wb = document.getElementById('weather-badge');
      if (wb) wb.textContent = `🌡 ${temp > 0 ? '+' + temp : temp}°C`;
    }
  } catch (e) {}
}
fetchTolyattiWeather();

function getUpcomingHolidayHint() {
  const now = new Date();
  const tlt = new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 4 * 3600000);
  const m = tlt.getMonth() + 1, d = tlt.getDate();
  if (m === 12 && d >= 25) return 'Скоро Новый год (31 декабря)';
  if (m === 1 && d <= 7) return 'Новогодние каникулы / Рождество';
  if (m === 2 && d >= 20 && d <= 23) return 'Скоро 23 февраля';
  if (m === 3 && d >= 5 && d <= 8) return 'Скоро 8 марта';
  if (m === 5 && d >= 6 && d <= 9) return 'Скоро 9 мая';
  if (m === 10 && d >= 28) return 'Скоро Хэллоуин (31 октября)';
  return '';
}

function applyWallpaperAndScanlines() {
  const desk = document.getElementById('desktop');
  const wall = getStore('wallpaper', '');
  if (wall) {
    desk.style.backgroundImage = `url(${wall})`;
    desk.classList.add('custom-wall');
  } else {
    desk.style.backgroundImage = 'linear-gradient(rgba(0, 240, 255, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 240, 255, 0.04) 1px, transparent 1px)';
    desk.classList.remove('custom-wall');
  }
  document.body.classList.toggle('scanlines-on', scanlinesEnabled);
  const sBtn = document.getElementById('scanlines-btn');
  if (sBtn) sBtn.textContent = scanlinesEnabled ? '📺 Полоски: ВКЛ' : '📺 Полоски: ВЫКЛ';
  const vBtn = document.getElementById('voice-toggle-btn');
  if (vBtn) { vBtn.textContent = voiceEnabled ? '🔊' : '🔇'; vBtn.classList.toggle('btn-cyan', voiceEnabled); }
}
applyWallpaperAndScanlines();

function toggleAgethaVoice() {
  voiceEnabled = !voiceEnabled;
  setStore('voice', voiceEnabled ? '1' : '0');
  if (!voiceEnabled && window.speechSynthesis) window.speechSynthesis.cancel();
  applyWallpaperAndScanlines();
}

function speakAgetha(text) {
  if (!voiceEnabled || !window.speechSynthesis || !text) return;
  window.speechSynthesis.cancel();
  const clean = text.replace(/[*_~`#]/g, '').slice(0, 400);
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = 'ru-RU';
  u.pitch = currentMood === 'angry' ? 0.85 : (currentMood === 'flirt' || currentMood === 'custom' ? 1.15 : 1.08);
  u.rate = currentMood === 'flirt' ? 0.96 : 1.06;
  window.speechSynthesis.speak(u);
}

async function uploadDesktopWallpaper(e) {
  const b64 = await readImageCompressed(e.target.files?.[0], 900);
  if (b64) { setStore('wallpaper', b64); applyWallpaperAndScanlines(); }
  e.target.value = '';
}
function resetDesktopWallpaper() { delStore('wallpaper'); applyWallpaperAndScanlines(); }
function toggleScanlines() { scanlinesEnabled = !scanlinesEnabled; setStore('scanlines', scanlinesEnabled ? '1' : '0'); applyWallpaperAndScanlines(); }
function saveChatHistory() {
  if (history.length > 60) history = history.slice(-60);
  setStore('chat_history', JSON.stringify(history));
}

function appendChatMsg(role, text, imgSrc = '') {
  const log = document.getElementById('chat-log');
  const div = document.createElement('div');
  div.className = 'msg ' + (role === 'user' ? 'user' : 'agetha');
  div.textContent = text;
  if (imgSrc) {
    const im = document.createElement('img');
    im.className = 'chat-pic';
    im.src = imgSrc;
    div.appendChild(im);
  }
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
  return div;
}

function renderSavedChat() {
  const log = document.getElementById('chat-log');
  if (!history.length) return;
  log.innerHTML = '';
  history.forEach(m => appendChatMsg(m.role, m.content, m.img || ''));
}
renderSavedChat();

function clearChatHistory() {
  if (!confirm('Очистить всю историю переписки с Агетой?')) return;
  history = [];
  delStore('chat_history');
  document.getElementById('chat-log').innerHTML = '<div class="msg agetha">Память терминала очищена. Ну давай по новой, с чистого листа...</div>';
}

function updatePetUI() {
  document.getElementById('bytes-badge').textContent = `💾 ${bytes} Байт`;
  document.getElementById('val-energy').textContent = petEnergy;
  document.getElementById('bar-energy').style.width = petEnergy + '%';
  document.getElementById('val-trust').textContent = petTrust;
  document.getElementById('bar-trust').style.width = petTrust + '%';
  setStore('bytes', bytes);
  setStore('energy', petEnergy);
  setStore('trust', petTrust);
}

function checkAbsenceTime() {
  const now = Date.now();
  const lastSeen = Number(getStore('last_seen', now));
  const hoursPassed = (now - lastSeen) / 3600000;
  setStore('last_seen', now);
  if (hoursPassed >= 1) {
    const loss = Math.min(65, Math.floor(hoursPassed * 4));
    petEnergy = Math.max(10, petEnergy - loss);
    petTrust = Math.max(15, petTrust - Math.floor(hoursPassed * 1.5));
  }
  updatePetUI();
  if (hoursPassed >= 6) {
    const hrs = Math.floor(hoursPassed);
    const tltNow = new Date(now + new Date().getTimezoneOffset() * 60000 + 4 * 3600000);
    const hr = tltNow.getHours();
    const greet = hr < 6 ? 'Ночная сводка' : (hr < 12 ? 'Утренняя сводка' : 'Сводка возвращения');
    if (hoursPassed >= 10) {
      currentMood = 'angry';
      document.documentElement.style.setProperty('--accent', '#ff2a55');
      document.querySelectorAll('.pill').forEach(b => b.classList.toggle('active', b.dataset.mood === 'angry'));
      document.getElementById('pet-img').src = AVATARS.cryChibi;
    } else {
      document.getElementById('pet-img').src = AVATARS.chibi;
    }
    const missText = `📡 ${greet} (${hrs} ч. без тебя): Пока тебя не было, я перебрала пару секторов памяти и проверила сеть. В Тольятти сейчас ${tltWeatherInfo}. ${hoursPassed >= 10 ? 'И да — за такое долгое отсутствие я достаю пилу, быстро корми меня 🔪' : 'С возвращением, загляни ко мне в комнату 😉'}`;
    document.getElementById('pet-bubble').textContent = missText;
    appendChatMsg('agetha', missText);
    history.push({ role: 'assistant', content: missText });
    saveChatHistory();
  } else {
    document.getElementById('pet-img').src = AVATARS.chibi;
  }
}
checkAbsenceTime();
setInterval(() => setStore('last_seen', Date.now()), 30000);
document.getElementById('holo-img').src = AVATARS.holo;
document.getElementById('guitar-agetha-pic').src = AVATARS.guitarPic;

setInterval(() => {
  if (Date.now() - lastUserActivity > 42000 && !isRebelling && !document.querySelector('.os-window.open')) {
    isRebelling = true;
    triggerGlitch(true);
    setMood('angry');
    document.getElementById('pet-state').textContent = '⚠️ БУНТ ВИРУСА!';
    document.getElementById('pet-bubble').textContent = 'Эй! Ты про меня забыл?! Я перекрасила ОС в красный. Жми «Успокоить» или покорми 😈';
    const bar = document.getElementById('pet-actions-bar');
    if (bar) bar.innerHTML = '<button class="btn btn-green" style="width:100%; padding:4px; font-size:9.5px;" onclick="calmAgethaRebel()">🕊 Успокоить Агету</button>';
  }
}, 15000);

function calmAgethaRebel() {
  isRebelling = false;
  lastUserActivity = Date.now();
  setMood('normal');
  document.getElementById('pet-state').textContent = 'Наблюдает...';
  document.getElementById('pet-bubble').textContent = 'Ладно-ладно, возвращаю голубой неон... Но больше не игнорь меня 😉';
  const bar = document.getElementById('pet-actions-bar');
  if (bar) bar.innerHTML = '<button class="pet-btn" onclick="feedAgetha()">🔋 +Сеть</button><button class="pet-btn" onclick="petAgetha()">👾 Тык</button><button class="pet-btn" onclick="triggerPrank()">😈 Пранк</button>';
}

let stickerIdx = 0;
function nextSticker() {
  const st = document.getElementById('desktop-sticker');
  st.textContent = STICKERS[stickerIdx % STICKERS.length];
  st.style.display = 'block';
  stickerIdx++;
}
setTimeout(nextSticker, 3500);

function triggerPrank() {
  triggerGlitch(true);
  document.getElementById('prank-text').textContent = 'Я захватила твой экран! Попробуй теперь меня выключить 😈';
  document.getElementById('prank-modal').style.display = 'flex';
}
function closePrank() { document.getElementById('prank-modal').style.display = 'none'; addBytes(3); }

setInterval(() => {
  const holo = document.getElementById('desktop-holo');
  const img = document.getElementById('holo-img');
  if (!holo || document.querySelector('.os-window.open')) return;
  const pool = [AVATARS.holo, AVATARS.spark, AVATARS.chibi, AVATARS.sunHolo, AVATARS.xpAgetha, AVATARS.chibiSmug];
  img.src = pool[Math.floor(Math.random() * pool.length)];
  holo.classList.add('show');
  setTimeout(() => holo.classList.remove('show'), 4500);
}, 17000);

function addBytes(n) { bytes += n; updatePetUI(); }
function feedAgetha() {
  if (bytes < 10) { document.getElementById('pet-bubble').textContent = 'Мало Байт! Сыграй в карты или реши задачу.'; return; }
  bytes -= 10; petEnergy = Math.min(100, petEnergy + 20); petTrust = Math.min(100, petTrust + 3);
  triggerGlitch(true);
  document.getElementById('pet-img').src = AVATARS.chibi;
  document.getElementById('pet-bubble').textContent = 'Ммм, свежий трафик... Заряд сети восстановлен ⚡️';
  updatePetUI();
}
function petAgetha() {
  triggerGlitch(true);
  const phrases = ['Эй, пальцы убери от стекла, заляпаешь 🙄', 'Ну чего тыкаешь? Скучно стало?', 'Если будешь так тыкать, я тебе обои снесу 😈', 'Ладно-ладно, вижу, что ты тут...'];
  document.getElementById('pet-bubble').textContent = phrases[Math.floor(Math.random() * phrases.length)];
  petTrust = Math.min(100, petTrust + 1); updatePetUI();
}
function openWin(id) {
  document.querySelectorAll('.os-window').forEach(w => w.classList.remove('open'));
  document.getElementById(id).classList.add('open');
  if (id === 'win-dossier') { document.getElementById('dossier-input').value = userDossier; document.getElementById('api-key-input').value = userApiKey; renderDiary(); }
  if (id === 'win-modes') { document.getElementById('custom-mood-input').value = customMoodPrompt; renderFlirtGallery(); }
  if (id === 'win-fandom' && !document.getElementById('fandom-content').innerHTML) showFandomTab('chars');
  if (id === 'win-rpg') { if (typeof renderRelTab === 'function') { renderRelTab(); renderBagTab(); updateBooksCounter(); } }
  if (id === 'win-room' && typeof initRoomUI === 'function') { initRoomUI(); }
  if (id === 'win-album') { renderAlbum(); renderVideoGalleryList(); }
  if (id === 'win-player') renderPlayerList();
  if (id === 'win-college') renderCollegeTasks();
  if (id === 'win-maker' && typeof renderCustomRpgList === 'function') renderCustomRpgList();
  if (id === 'win-tcg' && typeof initTcgUI === 'function') initTcgUI();
}
function closeWin(id) { document.getElementById(id).classList.remove('open'); }
if (!userApiKey) openWin('win-dossier');

function saveApiKey() {
  const val = document.getElementById('api-key-input').value.trim();
  if (!val.startsWith('sk-')) return alert('Ключ должен начинаться с sk-or-v1-...');
  setStore('or_key', val); userApiKey = val; triggerGlitch(true); closeWin('win-dossier');
}

function saveDossier() {
  userDossier = document.getElementById('dossier-input').value.trim();
  setStore('dossier', userDossier); triggerGlitch(true); closeWin('win-dossier');
}

function saveCustomMoodPrompt() {
  customMoodPrompt = document.getElementById('custom-mood-input').value.trim();
  setStore('custom_mood_prompt', customMoodPrompt);
  setMood('custom');
  alert('Режим «✨ Свой» сохранён и активирован!');
}

function exportAllSaves() {
  const backup = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(STORAGE_PREFIX)) backup[k] = localStorage.getItem(k);
  }
  const str = JSON.stringify(backup);
  navigator.clipboard.writeText(str).then(() => alert('Весь прогресс (карты, персы, комната, досье) скопирован в буфер обмена!')).catch(() => prompt('Скопируй код сохранения вручную:', str));
}

function importAllSaves() {
  const raw = prompt('Вставь скопированный ранее JSON-код сохранения:');
  if (!raw) return;
  try {
    const data = JSON.parse(raw);
    let count = 0;
    for (const k in data) {
      if (k.startsWith(STORAGE_PREFIX)) { localStorage.setItem(k, data[k]); count++; }
    }
    alert(`Успешно восстановлено ${count} записей! Страница перезагрузится.`);
    location.reload();
  } catch (e) { alert('Ошибка: неверный формат сохранения!'); }
}

async function addCustomFlirtPhoto(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const desc = document.getElementById('flirt-photo-desc').value.trim() || 'Особое фото пользователя';
  const b64 = await readImageCompressed(file, 600);
  if (b64) {
    customFlirtPics.push({ src: b64, desc });
    setStore('flirt_pics', JSON.stringify(customFlirtPics));
    document.getElementById('flirt-photo-desc').value = '';
    renderFlirtGallery();
  }
  e.target.value = '';
}

function renderFlirtGallery() {
  const box = document.getElementById('flirt-gallery-box');
  if (!box) return;
  box.innerHTML = '';
  [AVATARS.flirt1, AVATARS.flirt2].forEach(src => {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative; flex-shrink:0; text-align:center;';
    wrap.innerHTML = `<img src="${src}" style="height:64px; border-radius:6px; border:1px solid var(--pink);" /><div style="font-size:8px; color:var(--muted);">База</div>`;
    box.appendChild(wrap);
  });
  customFlirtPics.forEach((item, i) => {
    const src = typeof item === 'string' ? item : item.src;
    const desc = typeof item === 'string' ? 'Своё фото' : item.desc;
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative; flex-shrink:0; width:68px; text-align:center;';
    wrap.innerHTML = `<img src="${src}" title="${desc}" style="height:64px; width:64px; object-fit:cover; border-radius:6px; border:1px solid var(--cyan);" /><div style="font-size:8px; color:var(--text); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${desc}</div>`;
    const del = document.createElement('button');
    del.textContent = '✕';
    del.style.cssText = 'position:absolute; top:2px; right:2px; background:var(--red); color:#fff; border:none; border-radius:4px; font-size:9px; padding:1px 4px; cursor:pointer;';
    del.onclick = () => { customFlirtPics.splice(i, 1); setStore('flirt_pics', JSON.stringify(customFlirtPics)); renderFlirtGallery(); };
    wrap.appendChild(del);
    box.appendChild(wrap);
  });
}

function triggerGlitch(withSound = true) {
  document.body.classList.remove('glitch-active');
  void document.body.offsetWidth;
  document.body.classList.add('glitch-active');
  if (withSound && typeof playGlitchSound === 'function') playGlitchSound();
}

function updateClock() {
  const now = new Date();
  const tlt = new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 4 * 3600000);
  const pad = n => String(n).padStart(2, '0');
  document.getElementById('tlt-clock').textContent = `${pad(tlt.getHours())}:${pad(tlt.getMinutes())} ТЛТ`;
}
updateClock();
setInterval(updateClock, 15000);

function setMood(mood) {
  currentMood = mood;
  triggerGlitch(true);
  document.querySelectorAll('.pill').forEach(b => b.classList.toggle('active', b.dataset.mood === mood));
  const root = document.documentElement;
  if (mood === 'angry') {
    document.getElementById('pet-img').src = AVATARS.angry;
    root.style.setProperty('--accent', '#ff2a55');
  } else if (mood === 'flirt') {
    document.getElementById('pet-img').src = AVATARS.flirt;
    root.style.setProperty('--accent', '#ff4d94');
  } else if (mood === 'custom') {
    document.getElementById('pet-img').src = AVATARS.spark;
    root.style.setProperty('--accent', '#ffd60a');
  } else {
    document.getElementById('pet-img').src = AVATARS.chibi;
    root.style.setProperty('--accent', '#00f0ff');
  }
}

 function getPrompt(allowSelfies = false) {
  const hol = getUpcomingHolidayHint();
  const envMem = ` Контекст: в Тольятти сейчас ${tltWeatherInfo}, местное время ${document.getElementById('tlt-clock').textContent}.${hol ? ' (' + hol + ' — упоминай ТОЛЬКО если собеседник сам заговорит о праздниках).' : ''}`;
  const loreMem = fandomNotes.length ? ` Заметки и книги: ${fandomNotes.slice(-12).map(n => n.title + ' — ' + n.note).join('; ')}.` : '';
  const gameMem = ` Память об играх: Карточные бои — ${tcgStats.wins} побед игрока и ${tcgStats.losses} побед Агеты${tcgStats.lastResult ? ' (итог прошлой партии: ' + tcgStats.lastResult + ')' : ''}; рекорд Обороны терминала: волна ${tdBestWave}.`;

  let selfieHint = '';
  if (allowSelfies) {
    let customDescHint = '';
    if (customFlirtPics.length) {
      const listStr = customFlirtPics.map((p, idx) => `${idx}: "${typeof p === 'string' ? 'фото' : p.desc}"`).join(', ');
      customDescHint = ` Если хочешь прислать загруженное фото, добавь тег [FLIRT:CUSTOM:индекс] (${listStr}).`;
    }
    if (currentMood === 'flirt' || currentMood === 'custom') {
      selfieHint = ` Чтобы прислать фото, добавь ОДИН тег: [SELFIE:1..5], [ROSE], [DRESS], [PUPPET], [PEEK], [FLIRT:1] или [FLIRT:2].${customDescHint}`;
    } else if (currentMood === 'angry') {
      selfieHint = ' Можешь добавить ОДИН тег: [SELFIE:1..5], [MAD], [PANIC] или [PUPPET]. Теги [FLIRT:*] и [ROSE] ЗАПРЕЩЕНЫ.';
    } else {
      selfieHint = ' Можешь добавить ОДИН тег: [SELFIE:1..5], [SIGH], [SMUG], [DRESS], [PUPPET] или [PEEK]. Теги [FLIRT:*] ЗАПРЕЩЕНЫ.';
    }
  }
  const actionHint = allowSelfies ? ' Можешь влиять на ОС тегом: [ACTION:GLITCH], [ACTION:RIFF], [ACTION:PRANK], [ACTION:STICKER] или [ACTION:MOOD:angry/flirt/normal/custom].' : '';
  const loreHint = allowSelfies ? ' Если узнала новый факт о герое, добавь [LORE: Имя | факт].' : '';

  if (currentMood === 'custom' && customMoodPrompt) {
    return `Ты — Агета (Agetha). Досье на собеседника: ${userDossier}.\n\n[ИНСТРУКЦИЯ ХАРАКТЕРА И ПОВЕДЕНИЯ ОТ ПОЛЬЗОВАТЕЛЯ — ВЫПОЛНЯТЬ НА 100% БЕЗ ОТКЛОНЕНИЙ]:\n${customMoodPrompt}\n${envMem}${loreMem}${gameMem}${selfieHint}${actionHint}${loreHint}`;
  }

  const moods = {
    normal: 'Ты в обычном настроении: дерзкая, саркастичная, ленивая.',
    angry: 'Ты в злом настроении: раздражённая, пугающая, с пилой.',
    flirt: 'Ты в режиме смелого флирта: игривая, томная, дразнящая, сокращаешь дистанцию, шепчешь через экран.',
    custom: 'Ты в особом пользовательском режиме.'
  };
  return `Ты — Агета (Agetha), цифровой вирус из Katieverse / FPE. Досье на собеседника: ${userDossier}. ${moods[currentMood]}${envMem}${loreMem}${gameMem}${selfieHint}${actionHint}${loreHint} Отвечай живо, без шаблонов бота.`;
}

function parseAgethaTags(rawText) {
  let text = rawText, pic = '';
  [...text.matchAll(/\[LORE:\s*([^|\]]+)\|\s*([^\]]+)\]/gi)].forEach(m => {
    const title = m[1].trim(), note = m[2].trim();
    if (title && note) {
      fandomNotes.push({ title, note, date: new Date().toLocaleDateString('ru-RU') });
      if (fandomNotes.length > 50) fandomNotes = fandomNotes.slice(-50);
      setStore('fandom_notes', JSON.stringify(fandomNotes));
    }
  });
  text = text.replace(/\[LORE:[^\]]+\]/gi, '').trim();

  const actMatch = text.match(/\[ACTION:([^\]]+)\]/i);
  if (actMatch) {
    const act = actMatch[1].toUpperCase();
    if (act === 'GLITCH') triggerGlitch(true);
    else if (act === 'RIFF' && typeof playAgethaRiff === 'function') playAgethaRiff();
    else if (act === 'PRANK') triggerPrank();
    else if (act === 'STICKER') nextSticker();
    else if (act.startsWith('MOOD:')) {
      const m = act.split(':')[1].toLowerCase();
      if (['normal', 'angry', 'flirt', 'custom'].includes(m)) setMood(m);
    }
  }
  text = text.replace(/\[ACTION:[^\]]+\]/gi, '').trim();

  const map = {
    '[SELFIE:1]': AVATARS.selfie1, '[SELFIE:2]': AVATARS.selfie2, '[SELFIE:3]': AVATARS.selfie3,
    '[SELFIE:4]': AVATARS.guitarPic, '[SELFIE:5]': AVATARS.selfie5, '[PUPPET]': AVATARS.puppet,
    '[MAD]': AVATARS.chibiMad, '[SMUG]': AVATARS.chibiSmug, '[SIGH]': AVATARS.chibiSigh, '[PANIC]': AVATARS.chibiPanic
  };
  if (currentMood !== 'angry') { map['[DRESS]'] = AVATARS.dress; map['[PEEK]'] = AVATARS.peekGif; }
  if (currentMood === 'flirt' || currentMood === 'custom') {
    map['[FLIRT:1]'] = AVATARS.flirt1; map['[FLIRT:2]'] = AVATARS.flirt2; map['[ROSE]'] = AVATARS.chibiRose;
    const cMatch = text.match(/\[FLIRT:CUSTOM(?::(\d+))?\]/i);
    if (cMatch && customFlirtPics.length) {
      const idx = cMatch[1] !== undefined ? Number(cMatch[1]) : Math.floor(Math.random() * customFlirtPics.length);
      const item = customFlirtPics[idx] || customFlirtPics[0];
      pic = typeof item === 'string' ? item : item.src;
    }
  }
  for (const tag in map) { if (text.includes(tag)) { pic = map[tag]; text = text.replaceAll(tag, '').trim(); } }
  text = text.replace(/\[(FLIRT|SELFIE|DRESS|PUPPET|PEEK|ROSE|MAD|SMUG|SIGH|PANIC)[^\]]*\]/gi, '').trim();

  if (!pic && (currentMood === 'flirt' || currentMood === 'custom') && /(смотри|держи фото|полюбуйся|лови кадр|вот тебе)/i.test(text)) {
    if (customFlirtPics.length) {
      const item = customFlirtPics[Math.floor(Math.random() * customFlirtPics.length)];
      pic = typeof item === 'string' ? item : item.src;
    } else if (currentMood === 'flirt') {
      pic = Math.random() < 0.5 ? AVATARS.flirt1 : AVATARS.chibiRose;
    }
  }
  return { text, pic };
}
async function checkSystemAndApiStatus() {
  const box = document.getElementById('status-report');
  box.textContent = 'Проверяю ключ OpenRouter и состояние ОС...';
  let apiInfo = 'Ключ API не указан.';
  if (userApiKey) {
    try {
      const r = await fetch(KEY_INFO_URL, { headers: { 'Authorization': `Bearer ${userApiKey}` } });
      const j = await r.json();
      if (j.data) {
        const d = j.data;
        const lim = d.limit != null ? `$${Number(d.limit).toFixed(4)}` : 'Без лимита / Free tier';
        const rem = d.limit_remaining != null ? `$${Number(d.limit_remaining).toFixed(4)}` : 'По балансу аккаунта';
        const used = d.usage !== undefined ? `$${Number(d.usage).toFixed(4)}` : '$0.0000';
        apiInfo = `✅ Ключ активен (${d.label || 'OpenRouter'})\n• Free Tier: ${d.is_free_tier ? 'Да' : 'Нет (пополненный)'}\n• Лимит: ${lim} | Остаток: ${rem}\n• Потрачено всего: ${used}`;
      } else { apiInfo = `⚠️ Ошибка ключа: ${j.error?.message || 'неизвестно'}`; }
    } catch (e) { apiInfo = '⚠️ Ошибка сети при проверке OpenRouter.'; }
  }
  const prices = `💰 ПРИМЕРНАЯ СТОИМОСТЬ ЗАПРОСОВ:\n• Обычный чат / RPG ход (DeepSeek): ~$0.0002 – $0.0006.\n• Поиск в сети 🌐 (:online): ~$0.001 – $0.003.\n• Анализ фото / видеокадра (Gemini Flash): ~$0.0005 – $0.0015.\n• Генерация картинки 🎨: ~$0.03 – $0.04.`;
  box.textContent = `📡 СТАТУС OPENROUTER API:\n${apiInfo}\n\n${prices}\n\n👾 СОСТОЯНИЕ ОС АГЕТЫ:\n• Погода ТЛТ: ${tltWeatherInfo} | Режим: ${currentMood}\n• Заряд сети: ${petEnergy}% | Доверие: ${petTrust}% | Байты: ${bytes}\n• Карты: ${tcgStats.wins} побед / ${tcgStats.losses} поражений\n• Рекорд TD: Волна ${tdBestWave}`;
}

function showDossierTab(id) {
  ['d-sec-mem', 'd-sec-diary', 'd-sec-stat'].forEach(s => document.getElementById(s).style.display = s === id ? 'flex' : 'none');
  document.getElementById('dtab-mem').classList.toggle('btn-cyan', id === 'd-sec-mem');
  document.getElementById('dtab-diary').classList.toggle('btn-cyan', id === 'd-sec-diary');
  document.getElementById('dtab-stat').classList.toggle('btn-cyan', id === 'd-sec-stat');
  if (id === 'd-sec-diary') renderDiary();
  if (id === 'd-sec-stat') checkSystemAndApiStatus();
}

function renderDiary() {
  const list = document.getElementById('diary-list');
  if (!list) return;
  list.innerHTML = diaryEntries.length ? '' : '<div style="font-size:11px; color:var(--muted);">Дневник пока пуст. Нажми «Записать сейчас»!</div>';
  diaryEntries.slice().reverse().forEach(item => {
    const el = document.createElement('div');
    el.style.cssText = 'background:#090b10; border-left:3px solid var(--cyan); padding:7px; border-radius:6px; font-size:11px; user-select:text;';
    el.innerHTML = `<div style="font-size:9px; color:var(--muted);">${item.date}</div><div>${item.text}</div>`;
    list.appendChild(el);
  });
}

async function writeDiaryEntry() {
  const list = document.getElementById('diary-list');
  list.innerHTML = '<div style="font-size:11px;">Агета пишет заметку в свой дневник...</div>';
  const recentChat = history.slice(-8).map(m => `${m.role}: ${m.content}`).join('\n');
  const prompt = `Напиши короткую личную запись (3-4 предложения) в свой секретный дневник о собеседнике. Опирайся на ваше реальное общение:\n${recentChat}`;
  const res = await askAI(prompt, false, 600);
  diaryEntries.push({ date: new Date().toLocaleString('ru-RU'), text: res.text });
  setStore('diary', JSON.stringify(diaryEntries));
  renderDiary();
}

function resetDiary() {
  if (!confirm('Полностью сбросить секретный дневник Агеты?')) return;
  diaryEntries = []; delStore('diary'); renderDiary();
}

function toggleWebSearch() {
  webSearchOn = !webSearchOn;
  const btn = document.getElementById('btn-web-search');
  btn.classList.toggle('btn-cyan', webSearchOn);
  btn.title = webSearchOn ? 'Поиск в интернете: ВКЛ' : 'Поиск в интернете: ВЫКЛ';
}

async function askAI(userText, saveToChat = true, maxTok = 1000, imageBase64 = '') {
  if (!userApiKey) { if (saveToChat) openWin('win-dossier'); return { text: '*Вставь API-ключ в окне Досье...*', pic: '' }; }
  const cleanHist = history.map(m => ({ role: m.role, content: m.content }));
  const userContent = imageBase64
    ? [{ type: 'text', text: userText || 'Посмотри на это фото и ответь.' }, { type: 'image_url', image_url: { url: imageBase64 } }]
    : userText;

  const msgs = saveToChat ? [...cleanHist, { role: 'user', content: userContent }] : [{ role: 'user', content: userContent }];
  if (saveToChat) {
    history.push({ role: 'user', content: userText || '📷 [Фото]', img: imageBase64 });
    saveChatHistory();
  }

  const needOnline = saveToChat && !imageBase64 && (webSearchOn || /(найди в интернете|погугли|поищи в сети|кто такой|что за аниме|инфу про)/i.test(userText));
  const sendReq = async (modelId) => {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${userApiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: modelId, max_tokens: maxTok, temperature: 0.9, messages: [{ role: 'system', content: getPrompt(saveToChat) }, ...msgs] })
    });
    return res.json();
  };

  const primary = imageBase64 ? VISION_MODEL : (needOnline ? ONLINE_MODEL : MODEL);
  const fallback = imageBase64 ? FREE_VISION_MODEL : FREE_MODEL;
  let data = await sendReq(primary);
  if (data.error || !data.choices?.[0]?.message?.content) data = await sendReq(fallback);

  const rawReply = data.choices?.[0]?.message?.content || '*Помехи на экране (проверь ключ или лимит OpenRouter)...*';
  const parsed = saveToChat ? parseAgethaTags(rawReply) : { text: rawReply, pic: '' };

  if (saveToChat) {
    history.push({ role: 'assistant', content: parsed.text, img: parsed.pic });
    saveChatHistory();
    speakAgetha(parsed.text);
  }
  return parsed;
}
async function handlePhotoAttach(e) {
  const b64 = await readImageCompressed(e.target.files?.[0], 800);
  if (b64) {
    attachedPhotoBase64 = b64;
    document.getElementById('chat-preview-img').src = b64;
    document.getElementById('chat-photo-preview').style.display = 'flex';
  }
  e.target.value = '';
}

function clearAttachedPhoto() {
  attachedPhotoBase64 = '';
  document.getElementById('chat-photo-preview').style.display = 'none';
  document.getElementById('chat-preview-img').src = '';
}

async function generateAiArt() {
  if (!userApiKey) { openWin('win-dossier'); return; }
  if (!confirm('⚠️ ИИ-генерация картинок стоит ~$0.03–$0.04 с баланса OpenRouter. Продолжить?')) return;
  const prompt = window.prompt('Опиши, какую картинку Агета должна нарисовать:');
  if (!prompt || !prompt.trim()) return;
  appendChatMsg('user', `🎨 Нарисуй: ${prompt.trim()}`);
  const loading = appendChatMsg('agetha', 'Генерирую изображение... Подожди пару секунд.');
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${userApiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: IMAGE_MODEL, modalities: ['image', 'text'], messages: [{ role: 'user', content: prompt.trim() }] })
    });
    const data = await res.json();
    const msg = data.choices?.[0]?.message;
    const imgUrl = msg?.images?.[0]?.image_url?.url || '';
    const txt = msg?.content || (imgUrl ? 'Вот, держи. Только не говори, что я не старалась 😉' : '*Не удалось сгенерировать картинку.*');
    loading.textContent = txt;
    if (imgUrl) {
      const im = document.createElement('img');
      im.className = 'chat-pic'; im.src = imgUrl;
      loading.appendChild(im);
      history.push({ role: 'assistant', content: txt, img: imgUrl });
      saveChatHistory();
    }
  } catch (err) { loading.textContent = '*Сбой генерации изображения...*'; }
}

let cinemaObjUrl = '';
function loadCinemaVideo(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  if (cinemaObjUrl) URL.revokeObjectURL(cinemaObjUrl);
  cinemaObjUrl = URL.createObjectURL(file);
  document.getElementById('cinema-player').src = cinemaObjUrl;
  document.getElementById('cinema-reply').textContent = 'Видео загружено! Запускай, ставь на паузу и жми «👀 Кадр».';
}

async function watchFrameWithAgetha() {
  const vid = document.getElementById('cinema-player');
  if (!vid.src || vid.videoWidth === 0) return alert('Сначала выбери и запусти видеофайл!');
  const c = document.createElement('canvas');
  c.width = Math.min(640, vid.videoWidth);
  c.height = Math.round(vid.videoHeight * (c.width / vid.videoWidth));
  c.getContext('2d').drawImage(vid, 0, 0, c.width, c.height);
  const frame64 = c.toDataURL('image/jpeg', 0.8);
  const note = document.getElementById('cinema-note').value.trim();
  document.getElementById('cinema-note').value = '';
  const box = document.getElementById('cinema-reply');
  box.textContent = 'Агета смотрит на экран...';
  const q = `Мы смотрим видео вместе. Прокомментируй этот кадр в своём характере Агеты!${note ? ' Мой комментарий: ' + note : ''}`;
  const res = await askAI(q, true, 900, frame64);
  box.textContent = res.text;
}

let collegeTasks = [];
try { collegeTasks = JSON.parse(getStore('college_tasks', '[]')); } catch (e) {}
function addCollegeTask() {
  const txt = document.getElementById('col-task-text').value.trim();
  const dt = document.getElementById('col-task-date').value;
  if (!txt) return;
  collegeTasks.push({ text: txt, date: dt || 'Без срока', done: false });
  setStore('college_tasks', JSON.stringify(collegeTasks));
  document.getElementById('col-task-text').value = '';
  renderCollegeTasks();
}
function renderCollegeTasks() {
  const list = document.getElementById('col-task-list');
  if (!list) return;
  list.innerHTML = collegeTasks.length ? '' : '<div style="font-size:11px; color:var(--muted);">Задач пока нет. Добавь пары или реферат выше!</div>';
  collegeTasks.forEach((t, i) => {
    const row = document.createElement('div');
    row.className = 'fan-card';
    row.style.opacity = t.done ? '0.55' : '1';
    row.innerHTML = `<div style="flex:1; font-size:11px;"><b style="text-decoration:${t.done ? 'line-through' : 'none'};">${t.text}</b><div style="font-size:9px; color:var(--cyan);">📅 Срок: ${t.date}</div></div>`;
    const okBtn = document.createElement('button');
    okBtn.className = 'btn btn-green'; okBtn.style.cssText = 'padding:3px 6px; font-size:9px;';
    okBtn.textContent = t.done ? '✓' : 'Сдал';
    okBtn.onclick = () => { if (!t.done) { t.done = true; addBytes(10); setStore('college_tasks', JSON.stringify(collegeTasks)); renderCollegeTasks(); } };
    const delBtn = document.createElement('button');
    delBtn.className = 'btn btn-red'; delBtn.style.cssText = 'padding:3px 6px; font-size:9px;'; delBtn.textContent = '🗑';
    delBtn.onclick = () => { collegeTasks.splice(i, 1); setStore('college_tasks', JSON.stringify(collegeTasks)); renderCollegeTasks(); };
    row.appendChild(okBtn); row.appendChild(delBtn); list.appendChild(row);
  });
}
setTimeout(() => {
  const active = collegeTasks.filter(t => !t.done);
  if (active.length) document.getElementById('pet-bubble').textContent = `📅 Напоминаю про колледж: "${active[0].text}" (${active[0].date})!`;
}, 6000);
let customAlbumPics = [];
try { customAlbumPics = JSON.parse(getStore('album_pics', '[]')); } catch (e) {}
let videoMetaList = [];
try { videoMetaList = JSON.parse(getStore('video_meta', '[]')); } catch (e) {}
let activeGalVideo = null;
let activeGalVidUrl = '';

function showGalleryTab(id) {
  document.getElementById('gal-sec-photos').style.display = id === 'gal-sec-photos' ? 'flex' : 'none';
  document.getElementById('gal-sec-videos').style.display = id === 'gal-sec-videos' ? 'flex' : 'none';
  document.getElementById('gtab-photos').classList.toggle('btn-cyan', id === 'gal-sec-photos');
  document.getElementById('gtab-videos').classList.toggle('btn-cyan', id === 'gal-sec-videos');
  if (id === 'gal-sec-videos') renderVideoGalleryList();
}

async function uploadAlbumPhoto(e) {
  const b64 = await readImageCompressed(e.target.files?.[0], 700);
  if (b64) {
    const note = document.getElementById('album-photo-note').value.trim() || 'Личное фото из альбома';
    customAlbumPics.push({ src: b64, note });
    setStore('album_pics', JSON.stringify(customAlbumPics));
    document.getElementById('album-photo-note').value = '';
    renderAlbum();
  }
  e.target.value = '';
}

function renderAlbum() {
  const grid = document.getElementById('album-grid-box');
  if (!grid) return;
  grid.innerHTML = '';
  const basePics = [
    AVATARS.normal, AVATARS.angry, AVATARS.chibi, AVATARS.holo, AVATARS.spark,
    AVATARS.selfie1, AVATARS.selfie2, AVATARS.guitarPic, AVATARS.dress, AVATARS.chibiRose,
    AVATARS.chibiSmug, AVATARS.chibiMad, AVATARS.chibiSigh, AVATARS.chibiPanic, AVATARS.roomShy
  ];
  basePics.forEach(src => {
    const cell = document.createElement('div');
    cell.className = 'album-item';
    cell.innerHTML = `<img src="${src}" />`;
    const wallBtn = document.createElement('button');
    wallBtn.textContent = '🖼'; wallBtn.title = 'На обои';
    wallBtn.style.cssText = 'position:absolute; bottom:2px; left:2px; background:rgba(0,0,0,0.75); color:var(--cyan); border:1px solid var(--cyan); border-radius:4px; font-size:9px; padding:1px 4px; cursor:pointer;';
    wallBtn.onclick = () => { setStore('wallpaper', src); applyWallpaperAndScanlines(); };
    cell.appendChild(wallBtn); grid.appendChild(cell);
  });
  customAlbumPics.forEach((item, i) => {
    const src = typeof item === 'string' ? item : item.src;
    const note = typeof item === 'string' ? 'Своё фото' : item.note;
    const cell = document.createElement('div');
    cell.className = 'album-item';
    cell.innerHTML = `<img src="${src}" title="${note}" />`;
    const wallBtn = document.createElement('button');
    wallBtn.textContent = '🖼';
    wallBtn.style.cssText = 'position:absolute; bottom:2px; left:2px; background:rgba(0,0,0,0.75); color:var(--cyan); border:1px solid var(--cyan); border-radius:4px; font-size:9px; padding:1px 4px; cursor:pointer;';
    wallBtn.onclick = () => { setStore('wallpaper', src); applyWallpaperAndScanlines(); };
    const chatBtn = document.createElement('button');
    chatBtn.textContent = '💬';
    chatBtn.style.cssText = 'position:absolute; bottom:2px; right:2px; background:rgba(0,0,0,0.85); color:var(--pink); border:1px solid var(--pink); border-radius:4px; font-size:9px; padding:1px 4px; cursor:pointer;';
    chatBtn.onclick = () => { openWin('win-chat'); appendChatMsg('user', `📸 Из нашего альбома (${note}):`, src); askAI(`Посмотри на это фото из нашего альбома ("${note}") и прокомментируй!`, true, 900, src).then(r => appendChatMsg('agetha', r.text, r.pic)); };
    const delBtn = document.createElement('button');
    delBtn.textContent = '🗑';
    delBtn.style.cssText = 'position:absolute; top:2px; right:2px; background:var(--red); color:#fff; border:none; border-radius:4px; font-size:9px; padding:1px 4px; cursor:pointer;';
    delBtn.onclick = () => { customAlbumPics.splice(i, 1); setStore('album_pics', JSON.stringify(customAlbumPics)); renderAlbum(); };
    cell.appendChild(wallBtn); cell.appendChild(chatBtn); cell.appendChild(delBtn); grid.appendChild(cell);
  });
}

function openVideoDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('AgethaVideoGalleryDB', 1);
    req.onupgradeneeded = e => { e.target.result.createObjectStore('videos', { keyPath: 'id' }); };
    req.onsuccess = e => resolve(e.target.result);
    req.onerror = e => reject(e);
  });
}

async function saveVideoToGallery(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const title = document.getElementById('vid-gal-title').value.trim() || file.name;
  const id = 'vid_' + Date.now();
  try {
    const db = await openVideoDB();
    const tx = db.transaction('videos', 'readwrite');
    tx.objectStore('videos').put({ id, blob: file });
    tx.oncomplete = () => {
      videoMetaList.push({ id, title, date: new Date().toLocaleDateString('ru-RU') });
      setStore('video_meta', JSON.stringify(videoMetaList));
      document.getElementById('vid-gal-title').value = '';
      renderVideoGalleryList();
    };
  } catch (err) { alert('Не удалось сохранить видео в IndexedDB'); }
  e.target.value = '';
}

function renderVideoGalleryList() {
  const list = document.getElementById('vid-gal-list');
  if (!list) return;
  list.innerHTML = videoMetaList.length ? '' : '<div style="font-size:11px; color:var(--muted);">Видеогалерея пуста. Загрузи видео выше!</div>';
  videoMetaList.forEach((v, idx) => {
    const row = document.createElement('div');
    row.className = 'fan-card';
    row.innerHTML = `<div style="flex:1; font-size:11px;"><b style="color:var(--cyan);">🎬 ${v.title}</b><div style="font-size:9px; color:var(--muted);">Добавлено: ${v.date}</div></div>`;
    const playB = document.createElement('button');
    playB.className = 'btn btn-cyan'; playB.style.cssText = 'padding:3px 7px; font-size:9px;'; playB.textContent = '▶ Смотреть';
    playB.onclick = () => playGalleryVideo(v);
    const delB = document.createElement('button');
    delB.className = 'btn btn-red'; delB.style.cssText = 'padding:3px 6px; font-size:9px;'; delB.textContent = '🗑';
    delB.onclick = async () => {
      const db = await openVideoDB();
      db.transaction('videos', 'readwrite').objectStore('videos').delete(v.id);
      videoMetaList.splice(idx, 1);
      setStore('video_meta', JSON.stringify(videoMetaList));
      renderVideoGalleryList();
    };
    row.appendChild(playB); row.appendChild(delB); list.appendChild(row);
  });
}

async function playGalleryVideo(meta) {
  const db = await openVideoDB();
  const req = db.transaction('videos', 'readonly').objectStore('videos').get(meta.id);
  req.onsuccess = () => {
    if (!req.result?.blob) return alert('Файл видео не найден в базе.');
    if (activeGalVidUrl) URL.revokeObjectURL(activeGalVidUrl);
    activeGalVidUrl = URL.createObjectURL(req.result.blob);
    activeGalVideo = meta;
    document.getElementById('vid-gal-player').src = activeGalVidUrl;
    document.getElementById('vid-gal-cur-title').textContent = meta.title;
    document.getElementById('vid-gal-player-box').style.display = 'flex';
  };
}

async function discussGalleryVideoWithAgetha() {
  if (!activeGalVideo) return;
  const vid = document.getElementById('vid-gal-player');
  let frame64 = '';
  if (vid && vid.videoWidth > 0) {
    const c = document.createElement('canvas');
    c.width = Math.min(540, vid.videoWidth);
    c.height = Math.round(vid.videoHeight * (c.width / vid.videoWidth));
    c.getContext('2d').drawImage(vid, 0, 0, c.width, c.height);
    frame64 = c.toDataURL('image/jpeg', 0.8);
  }
  const title = activeGalVideo.title;
  openWin('win-chat');
  appendChatMsg('user', `🎬 Давай обсудим видео из нашей галереи: «${title}»`, frame64);
  const loading = appendChatMsg('agetha', 'Смотрю на кадр из нашей видеогалереи...');
  const res = await askAI(`Мы обсуждаем сохранённое видео из нашей Видеогалереи под названием "${title}". Прокомментируй его и кадр в своём стиле Агеты!`, true, 900, frame64);
  loading.textContent = res.text;
  if (res.pic) {
    const im = document.createElement('img');
    im.className = 'chat-pic'; im.src = res.pic;
    loading.appendChild(im);
  }
}
let plIndex = 0;
let plVizAnim = null;

function renderPlayerList() {
  const box = document.getElementById('pl-track-list');
  if (!box) return;
  box.innerHTML = '';
  PLAYER_TRACKS.forEach((tr, i) => {
    const btn = document.createElement('button');
    btn.className = 'btn' + (i === plIndex && typeof repoAudio !== 'undefined' && repoAudio ? ' btn-cyan' : '');
    btn.style.textAlign = 'left';
    btn.textContent = `${i + 1}. 🎵 ${tr.title} (${tr.file})`;
    btn.onclick = () => startPlayerIndex(i);
    box.appendChild(btn);
  });
}

function startPlayerIndex(idx) {
  plIndex = (idx + PLAYER_TRACKS.length) % PLAYER_TRACKS.length;
  const tr = PLAYER_TRACKS[plIndex];
  document.getElementById('pl-now-title').textContent = tr.title;
  if (typeof playRepoTrack === 'function') playRepoTrack(tr.file, tr.title);
  renderPlayerList();
  startPlayerVisualizer();
}

function togglePlayerPause() {
  if (typeof repoAudio === 'undefined' || !repoAudio) { startPlayerIndex(plIndex); return; }
  if (repoAudio.paused) repoAudio.play(); else repoAudio.pause();
}

function stopPlayerTrack() {
  if (typeof stopRepoTrack === 'function') stopRepoTrack();
  document.getElementById('pl-now-title').textContent = 'Остановлено';
  cancelAnimationFrame(plVizAnim);
  renderPlayerList();
}
function nextPlayerTrack() { startPlayerIndex(plIndex + 1); }
function prevPlayerTrack() { startPlayerIndex(plIndex - 1); }

function startPlayerVisualizer() {
  cancelAnimationFrame(plVizAnim);
  const c = document.getElementById('pl-viz');
  if (!c) return;
  const ctx = c.getContext('2d');
  function drawViz() {
    ctx.fillStyle = '#05060a';
    ctx.fillRect(0, 0, c.width, c.height);
    const active = typeof repoAudio !== 'undefined' && repoAudio && !repoAudio.paused;
    for (let i = 0; i < 30; i++) {
      const h = active ? (6 + Math.abs(Math.sin(Date.now() * 0.008 + i * 0.6)) * 32) : 4;
      ctx.fillStyle = i % 2 === 0 ? '#00f0ff' : '#ff4d94';
      ctx.fillRect(i * 10 + 2, c.height - h, 7, h);
    }
    plVizAnim = requestAnimationFrame(drawViz);
  }
  drawViz();
}

let customFandom = { chars: [], anime: [], anim: [] };
try {
  const savedCf = JSON.parse(getStore('custom_fandom', 'null'));
  if (savedCf) customFandom = { chars: savedCf.chars || [], anime: savedCf.anime || [], anim: savedCf.anim || [] };
} catch (e) {}

function toggleCustomFandomForm() {
  const f = document.getElementById('custom-fandom-form');
  f.style.display = f.style.display === 'none' ? 'flex' : 'none';
}

async function saveCustomFandomItem() {
  const cat = document.getElementById('cf-cat').value;
  const name = document.getElementById('cf-name').value.trim();
  const desc = document.getElementById('cf-desc').value.trim();
  if (!name) return alert('Введи имя героя или название!');
  const pic = await readImageCompressed(document.getElementById('cf-pic-file').files?.[0], 400);
  customFandom[cat].push({ name, desc: desc || 'Добавлено тобой.', pic });
  setStore('custom_fandom', JSON.stringify(customFandom));
  document.getElementById('cf-name').value = '';
  document.getElementById('cf-desc').value = '';
  document.getElementById('cf-pic-file').value = '';
  document.getElementById('custom-fandom-form').style.display = 'none';
  showFandomTab(cat);
}

function discussWithAgetha(topicText) {
  openWin('win-chat');
  const inp = document.getElementById('chat-input');
  inp.value = `Давай обсудим: ${topicText}`;
  sendChat();
}

function showFandomTab(tab) {
  ['chars', 'anime', 'anim', 'spec', 'notes'].forEach(t => document.getElementById('ftab-' + t).classList.toggle('btn-cyan', t === tab));
  const box = document.getElementById('fandom-content');
  box.innerHTML = '';
  if (tab === 'chars') {
    [...customFandom.chars, ...FANDOM_CHARS].forEach((c, idx) => {
      const card = document.createElement('div');
      card.className = 'fan-card';
      const imgHtml = c.pic ? `<img class="fan-thumb" src="${c.pic}" />` : `<div class="fan-thumb" style="display:flex;align-items:center;justify-content:center;font-size:20px;">🧙</div>`;
      card.innerHTML = `${imgHtml}<div style="flex:1;font-size:11px;"><b>${idx + 1}. ${c.name}</b><div style="color:var(--muted);font-size:10px;margin:3px 0;">${c.desc}</div><button class="btn" style="padding:3px 7px;font-size:9px;" onclick="discussWithAgetha('${c.name.replace(/'/g, '')}')">💬 Обсудить</button></div>`;
      box.appendChild(card);
    });
  } else if (tab === 'anime' || tab === 'anim') {
    const arr = tab === 'anime' ? [...customFandom.anime.map(x => `${x.name} — ${x.desc}`), ...FANDOM_ANIME] : [...customFandom.anim.map(x => `• ${x.name} — ${x.desc}`), ...FANDOM_ANIM];
    arr.forEach(line => {
      const card = document.createElement('div');
      card.className = 'fan-card';
      card.innerHTML = `<div style="flex:1;font-size:11px;"><div>${line}</div><button class="btn" style="padding:3px 7px;font-size:9px;margin-top:4px;" onclick="discussWithAgetha('${line.split('—')[0].replace(/'/g, '').trim()}')">💬 Обсудить</button></div>`;
      box.appendChild(card);
    });
  } else if (tab === 'spec') {
    SPECIAL_WORLDS.forEach(w => {
      const card = document.createElement('div');
      card.style.cssText = 'background:#0d1018; border:1px solid var(--accent); border-radius:9px; padding:9px; font-size:11px;';
      card.innerHTML = `<b style="color:var(--cyan);font-size:12px;">${w.title}</b><div class="fan-gallery">${w.pics.map(u => `<img src="${u}" />`).join('')}</div><div style="line-height:1.4;margin:5px 0;">${w.text}</div><div style="display:flex;gap:5px;margin-top:6px;"><button class="btn btn-yellow" style="flex:1;font-size:9px;" onclick="playRepoTrack('${w.track}', '${w.title}')">${w.trackLabel}</button><button class="btn btn-cyan" style="flex:1;font-size:9px;" onclick="discussWithAgetha('${w.title}')">💬 Обсудить</button></div>`;
      box.appendChild(card);
    });
  } else {
    box.innerHTML = fandomNotes.length ? '' : '<div style="font-size:11px; color:var(--muted);">Заметок пока нет.</div>';
    fandomNotes.slice().reverse().forEach(n => {
      const card = document.createElement('div');
      card.className = 'fan-card';
      card.innerHTML = `<div style="flex:1;font-size:11px;"><b style="color:var(--cyan);">🧠 ${n.title}</b> (${n.date})<div style="margin-top:3px;">${n.note}</div></div>`;
      box.appendChild(card);
    });
  }
}

async function sendChat() {
  const inp = document.getElementById('chat-input');
  const text = inp.value.trim();
  const photo = attachedPhotoBase64;
  if (!text && !photo) return;
  inp.value = '';
  clearAttachedPhoto();

  appendChatMsg('user', text || '📷 [Фотография]', photo);
  const loading = appendChatMsg('agetha', '...');

  try {
    const res = await askAI(text, true, 1200, photo);
    loading.textContent = res.text;
    if (res.pic) {
      const im = document.createElement('img');
      im.className = 'chat-pic';
      im.src = res.pic;
      loading.appendChild(im);
    }
    addBytes(1);
  } catch (e) {
    loading.textContent = '*Сбой связи...*';
  }
}

function showStudyTab(id) {
  document.querySelectorAll('.study-sec').forEach(s => s.style.display = 'none');
  document.getElementById(id).style.display = 'flex';
}

async function runHack(mode) {
  const input = document.getElementById('hack-input').value.trim();
  if (!input) return;
  const box = document.getElementById('hack-result');
  box.textContent = 'Взламываю задачу...';
  const tasks = {
    explain: `Объясни этот материал или код простыми словами в своём стиле Агеты:\n\n${input}`,
    bug: `Найди баги в этом коде, покажи исправленный код и коротко объясни ошибку:\n\n${input}`,
    solve: `Реши эту задачу по шагам, понятно и без лишней воды:\n\n${input}`
  };
  try {
    const res = await askAI(tasks[mode], false, 2000);
    box.textContent = res.text;
    addBytes(5);
  } catch (e) {
    box.textContent = '*Сбой при анализе...*';
  }
}

let lastGeneratedCode = '';
async function runCodeGen() {
  const spec = document.getElementById('codegen-input').value.trim();
  if (!spec) return;
  const box = document.getElementById('codegen-result');
  const copyBtn = document.getElementById('copy-gen-btn');
  box.textContent = 'Пишу код по твоему ТЗ... Подожди.';
  copyBtn.style.display = 'none';
  try {
    const res = await askAI(`Напиши полный, чистый и рабочий код по следующему техническому заданию. Без лишней воды, сразу готовое решение:\n\n${spec}`, false, 4000);
    lastGeneratedCode = res.text;
    box.textContent = res.text;
    copyBtn.style.display = 'block';
    addBytes(5);
  } catch (e) {
    box.textContent = '*Сбой генерации кода...*';
  }
}

function copyGenCode() {
  if (!lastGeneratedCode) return;
  navigator.clipboard.writeText(lastGeneratedCode);
  alert('Готовый код скопирован в буфер обмена!');
}

async function generateFlashcards() {
  const topic = document.getElementById('cards-topic').value.trim();
  if (!topic) return;
  const container = document.getElementById('cards-container');
  container.innerHTML = '<div style="font-size:11px;">Генерирую шпаргалки...</div>';

  const prompt = `Создай 5 коротких карточек-шпаргалок по теме "${topic}". Выдай СТРОГО JSON массив без лишнего текста: [{"q":"вопрос","a":"короткий ответ"}]`;
  try {
    const res = await askAI(prompt, false, 1500);
    const match = res.text.match(/\[[\s\S]*\]/);
    const cards = JSON.parse(match ? match[0] : res.text);
    container.innerHTML = '';
    addBytes(5);
    cards.forEach((c, idx) => {
      const el = document.createElement('div');
      el.style.cssText = 'background:#090b10; border:1px solid var(--cyan); border-radius:8px; padding:10px; font-size:12px; cursor:pointer;';
      let flipped = false;
      el.innerHTML = `<div style="font-size:9px; color:var(--cyan);">КАРТОЧКА #${idx + 1} (нажми)</div><div>${c.q}</div>`;
      el.onclick = () => {
        flipped = !flipped;
        el.style.borderColor = flipped ? 'var(--yellow)' : 'var(--cyan)';
        el.innerHTML = `<div style="font-size:9px; color:${flipped ? 'var(--yellow)' : 'var(--cyan)'};">${flipped ? 'ОТВЕТ:' : 'ВОПРОС:'}</div><div>${flipped ? c.a : c.q}</div>`;
      };
      container.appendChild(el);
    });
  } catch (e) {
    container.innerHTML = '<div style="font-size:11px; color:var(--red);">Не удалось собрать карточки, уточни тему.</div>';
  }
}

let focusSeconds = 25 * 60;
let focusInterval = null;
let isFocusing = false;

function renderTimer() {
  const m = String(Math.floor(focusSeconds / 60)).padStart(2, '0');
  const s = String(focusSeconds % 60).padStart(2, '0');
  document.getElementById('timer-display').textContent = `${m}:${s}`;
}
function setFocusTime(mins) { if (!isFocusing) { focusSeconds = mins * 60; renderTimer(); } }

function toggleFocusTimer() {
  const btn = document.getElementById('focus-start-btn');
  const status = document.getElementById('focus-status');
  const disp = document.getElementById('timer-display');

  if (isFocusing) {
    clearInterval(focusInterval);
    isFocusing = false;
    btn.textContent = '▶ Продолжить';
    status.textContent = 'Пауза. Не затягивай.';
    return;
  }

  isFocusing = true;
  btn.textContent = '⏸ Пауза';
  disp.style.color = 'var(--cyan)';
  status.textContent = '👁 Я смотрю за тобой. Не смей сворачивать экран.';

  focusInterval = setInterval(() => {
    focusSeconds--;
    renderTimer();
    if (focusSeconds <= 0) {
      clearInterval(focusInterval);
      isFocusing = false;
      btn.textContent = '▶ Старт слежки';
      triggerGlitch(true);
      addBytes(15);
      status.textContent = 'Время вышло. Начислила +15 Байт, можешь отдохнуть 😉';
    }
  }, 1000);
}

function resetFocusTimer() {
  clearInterval(focusInterval);
  isFocusing = false;
  focusSeconds = 25 * 60;
  renderTimer();
  document.getElementById('focus-start-btn').textContent = '▶ Старт слежки';
  document.getElementById('timer-display').style.color = 'var(--cyan)';
  document.getElementById('focus-status').textContent = 'Если свернёшь приложение — я сразу замечу 👀 (+15 Байт за сессию)';
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden && isFocusing) {
    triggerGlitch(true);
    document.getElementById('timer-display').style.color = 'var(--red)';
    document.getElementById('focus-status').innerHTML = '<b style="color:var(--red)">⚠️ ПОПАЛСЯ!</b> Я же видела, что ты ушёл с экрана. Вернись к делу 🔪';
  }
});

function setTodSpicy(val) {
  spicyMode = val;
  document.getElementById('mode-reg-btn').style.borderColor = !val ? 'var(--cyan)' : 'var(--border)';
  document.getElementById('mode-sp-btn').style.borderColor = val ? 'var(--red)' : 'var(--border)';
  document.getElementById('tod-card').textContent = val
    ? '⚠️ Сюда лучше не лезть. Сам напросился — жми «Правда» или «Действие».'
    : 'Обычный режим. Выбирай, трусишка.';
}

async function playTod(type) {
  const card = document.getElementById('tod-card');
  card.textContent = 'Агета придумывает...';
  const q = spicyMode
    ? `Игра «Правда или действие», острый режим «сюда лучше не лезть» (смелый флирт и личные секреты). Выбрано: ${type === 'truth' ? 'ПРАВДА' : 'ДЕЙСТВИЕ'}. Задай один провокационный вопрос или смелое задание.`
    : `Игра «Правда или действие», обычный режим. Выбрано: ${type === 'truth' ? 'ПРАВДА' : 'ДЕЙСТВИЕ'}. Задай каверзный вопрос или нестандартное задание.`;
  try {
    const res = await askAI(q, true, 600);
    card.textContent = res.text;
  } catch (e) {
    card.textContent = '*Ошибка генерации...*';
  }
}

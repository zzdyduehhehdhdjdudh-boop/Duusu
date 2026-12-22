let customRpgChars = {};
try { customRpgChars = JSON.parse(getStore('custom_rpg_chars', '{}')); } catch (e) {}

function getAllCharsMap() {
  return { ...CHAR_DB, ...customRpgChars };
}

function findCharData(speakerName) {
  const low = (speakerName || '').toLowerCase();
  if (low.includes('агет')) return { isAgetha: true, name: 'Агета' };
  const all = getAllCharsMap();
  for (const k in all) {
    if (low.includes(k) || (all[k].name && low.includes(all[k].name.toLowerCase()))) {
      return { isAgetha: false, key: k, ...all[k] };
    }
  }
  return { isAgetha: true, name: speakerName || 'Агета' };
}

let rpgState = {
  active: false, arc: 'school', hp: 100, san: 100, hack: 3, turnCount: 0, quest: null,
  weapon: { name: 'Кулаки', dmg: 8, desc: 'Обычные удары.' },
  bag: ['🍪 Пачка Oreo', '🩹 Аптечка и энергетик'],
  affinity: {}, partner: '', partnerChat: [],
  currentSpeaker: 'Агета', currentMood: 'normal', pendingLoot: null, enemy: null, story: '', choices: [], log: []
};
try {
  const savedRpg = JSON.parse(getStore('rpg_state', 'null'));
  if (savedRpg && typeof savedRpg === 'object') rpgState = { ...rpgState, ...savedRpg };
} catch (e) {}

function saveRpgState() {
  setStore('rpg_state', JSON.stringify(rpgState));
}

function updateRpgHud() {
  document.getElementById('rpg-hp').textContent = rpgState.hp;
  document.getElementById('rpg-san').textContent = rpgState.san;
  document.getElementById('rpg-hack').textContent = rpgState.hack;
  document.getElementById('rpg-weapon').textContent = rpgState.weapon?.name || 'Кулаки';

  const qText = document.getElementById('rpg-quest-text');
  const qBtn = document.getElementById('btn-take-quest');
  if (rpgState.quest) {
    qText.textContent = `🎯 ${rpgState.quest.title} (${rpgState.quest.step}/5)`;
    qText.style.color = 'var(--yellow)';
    if (qBtn) qBtn.style.display = 'none';
  } else {
    qText.textContent = '🎯 Квест: не взят';
    qText.style.color = 'var(--muted)';
    if (qBtn) qBtn.style.display = 'inline-block';
  }

  const eBox = document.getElementById('enemy-box');
  if (rpgState.enemy && rpgState.enemy.hp > 0) {
    eBox.classList.add('active');
    document.getElementById('enemy-name').textContent = rpgState.enemy.name;
    document.getElementById('enemy-hp').textContent = rpgState.enemy.hp;
    document.getElementById('enemy-desc').textContent = rpgState.enemy.desc || 'Опасный противник!';
  } else {
    eBox.classList.remove('active');
  }
}

function takeOptionalQuest() {
  if (!rpgState.active) return alert('Сначала начни вылазку в 🏫 Школу или 🌲 Лес!');
  const pool = rpgState.arc === 'school'
    ? ['Найти ключ от учительской', 'Угостить Мисс Циркуль печеньем Oreo', 'Разгадать тайну двери Алисы']
    : ['Развести костёр на поляне', 'Приручить Безымянного оборотня', 'Собрать редкие травы в чаще'];
  rpgState.quest = { title: pool[Math.floor(Math.random() * pool.length)], step: 0 };
  updateRpgHud();
  saveRpgState();
}

function showRpgTab(tabId) {
  ['r-sec-story', 'r-sec-2d', 'r-sec-rel', 'r-sec-bag'].forEach(s => {
    document.getElementById(s).style.display = s === tabId ? 'flex' : 'none';
  });
  document.getElementById('rtab-story').classList.toggle('btn-cyan', tabId === 'r-sec-story');
  document.getElementById('rtab-2d').classList.toggle('btn-cyan', tabId === 'r-sec-2d');
  document.getElementById('rtab-rel').classList.toggle('btn-cyan', tabId === 'r-sec-rel');
  document.getElementById('rtab-bag').classList.toggle('btn-cyan', tabId === 'r-sec-bag');
  if (tabId === 'r-sec-2d') init2dWorld(); else stop2dWorld();
  if (tabId === 'r-sec-rel') renderRelTab();
  if (tabId === 'r-sec-bag') renderBagTab();
}

function showRpgCharacter(speakerName, mood = 'normal', isDanger = false) {
  rpgState.currentSpeaker = speakerName || 'Агета';
  rpgState.currentMood = mood;
  const frame = document.getElementById('rpg-portrait-frame');
  const img = document.getElementById('rpg-portrait-img');
  const nameTag = document.getElementById('rpg-speaker-name');
  const affTag = document.getElementById('rpg-aff-tag');

  const info = findCharData(speakerName);
  frame.classList.add('active');
  nameTag.textContent = info.name;

  if (info.isAgetha) {
    img.src = isDanger ? AVATARS.angry : (mood === 'soft' ? AVATARS.flirt : AVATARS.spark);
    affTag.textContent = `Доверие: ${petTrust}%`;
  } else {
    const aff = rpgState.affinity[info.key] || 0;
    const m = isDanger ? 'angry' : (aff >= 50 || mood === 'soft' ? 'soft' : (mood === 'angry' ? 'angry' : 'normal'));
    img.src = info[m] || info.normal;
    affTag.textContent = `Симпатия: ${aff > 0 ? '+' + aff : aff}`;
  }
}

function toggleCustomCharForm() {
  const f = document.getElementById('custom-char-form');
  f.style.display = f.style.display === 'none' ? 'flex' : 'none';
}

async function createCustomRpgChar() {
  const name = document.getElementById('cc-name').value.trim();
  const origin = document.getElementById('cc-fandom').value.trim();
  const loc = document.getElementById('cc-loc').value;
  const file = document.getElementById('cc-pic').files?.[0];
  if (!name) return alert('Введи имя персонажа!');
  const pic = (await readImageCompressed(file, 420)) || AVATARS.chibiSmug;
  let trait = origin ? `Герой из мира «${origin}», со своим уникальным характером.` : 'Загадочный гость мультивселенной.';
  if (userApiKey && origin) {
    try {
      const r = await askAI(`Опиши характер персонажа "${name}" (${origin}) в 1 коротком предложении для RPG.`, false, 200);
      if (r.text && !r.text.startsWith('*')) trait = r.text.trim();
    } catch (e) {}
  }
  const key = name.toLowerCase().replace(/[^a-zа-яё0-9]/gi, '') || ('hero' + Date.now());
  customRpgChars[key] = { name, loc, normal: pic, angry: pic, soft: pic, trait };
  setStore('custom_rpg_chars', JSON.stringify(customRpgChars));
  document.getElementById('cc-name').value = '';
  document.getElementById('cc-fandom').value = '';
  document.getElementById('cc-pic').value = '';
  document.getElementById('custom-char-form').style.display = 'none';
  renderRelTab();
}

function renderRelTab() {
  document.getElementById('rel-partner-label').textContent = rpgState.partner || 'Одиночка';
  const list = document.getElementById('rel-list');
  list.innerHTML = '';
  const all = getAllCharsMap();
  for (const k in all) {
    const c = all[k];
    const aff = rpgState.affinity[k] || 0;
    const isPartner = rpgState.partner === c.name;
    const card = document.createElement('div');
    card.className = 'fan-card';
    let actionBtn = '';
    if (isPartner) {
      actionBtn = `<button class="btn btn-pink" style="padding:3px 7px;font-size:9px;" onclick="openPartnerChat()">💬 Чат</button> <button class="btn btn-red" style="padding:3px 6px;font-size:9px;" onclick="toggleRomanceByKey('${k}')">💔</button>`;
    } else if (aff >= 75 && !rpgState.partner) {
      actionBtn = `<button class="btn btn-pink" style="padding:3px 7px;font-size:9px;" onclick="toggleRomanceByKey('${k}')">${k === 'оборот' ? '🐺 Союз' : '❤️ Встречаться'}</button>`;
    }
    card.innerHTML = `<img class="fan-thumb" src="${isPartner ? c.soft : c.normal}" /><div style="flex:1;font-size:11px;"><b>${c.name}</b> <span style="color:var(--yellow);">(${aff > 0 ? '+' + aff : aff}/100)</span><div style="color:var(--muted);font-size:9px;margin:2px 0;">${c.trait}</div><div>${actionBtn}</div></div>`;
    list.appendChild(card);
  }
}

function toggleRomanceByKey(key) {
  const c = getAllCharsMap()[key];
  if (!c) return;
  if (rpgState.partner === c.name) { rpgState.partner = ''; rpgState.partnerChat = []; closePartnerChat(); }
  else { rpgState.partner = c.name; rpgState.partnerChat = [{ role: 'assistant', content: `(${c.name} теперь рядом с тобой. Агета хмыкает: «Ну-ну, посмотрим...»)` }]; }
  saveRpgState(); updateRpgHud(); renderRelTab();
}

function openPartnerChat() {
  if (!rpgState.partner) return;
  document.getElementById('partner-chat-box').style.display = 'flex';
  document.getElementById('pchat-title').textContent = `💬 Чат: ${rpgState.partner} (Агета видит)`;
  renderPartnerChat();
}
function closePartnerChat() { document.getElementById('partner-chat-box').style.display = 'none'; }

function renderPartnerChat() {
  const log = document.getElementById('pchat-log');
  log.innerHTML = '';
  (rpgState.partnerChat || []).forEach(m => {
    const d = document.createElement('div');
    d.className = 'msg ' + (m.role === 'user' ? 'user' : 'agetha');
    d.textContent = m.content; log.appendChild(d);
  });
  log.scrollTop = log.scrollHeight;
}

async function sendPartnerMsg() {
  const inp = document.getElementById('pchat-input');
  const txt = inp.value.trim();
  if (!txt || !rpgState.partner) return;
  inp.value = '';
  rpgState.partnerChat.push({ role: 'user', content: txt });
  renderPartnerChat();
  const info = findCharData(rpgState.partner);
  const prompt = `Ты отыгрываешь персонажа ${rpgState.partner} (${info.trait || ''}), который состоит в отношениях с игроком. Игрок пишет: "${txt}". Ответь от лица ${rpgState.partner} (2-3 предложения), а в конце в скобках добавь короткую ревнивую реплику Агеты!`;
  const res = await askAI(prompt, false, 700);
  rpgState.partnerChat.push({ role: 'assistant', content: res.text });
  saveRpgState(); renderPartnerChat();
}

function renderBagTab() {
  document.getElementById('bag-weapon-name').textContent = `${rpgState.weapon?.name || 'Кулаки'} (урон ${rpgState.weapon?.dmg || 8})`;
  document.getElementById('bag-weapon-desc').textContent = rpgState.weapon?.desc || 'Обычные удары.';
  const list = document.getElementById('bag-items-list');
  list.innerHTML = '';
  if (!rpgState.bag || !rpgState.bag.length) { list.innerHTML = '<div style="font-size:11px; color:var(--muted);">Рюкзак пуст.</div>'; return; }
  rpgState.bag.forEach((itemName, idx) => {
    const found = LOOT_POOL.find(x => x.name === itemName);
    const card = document.createElement('div');
    card.className = 'fan-card';
    card.innerHTML = `<div style="flex:1;font-size:11px;"><b>${itemName}</b><div style="color:var(--muted);font-size:9px;">${found ? found.desc : 'Полезный предмет'}</div></div><button class="btn btn-cyan" style="padding:4px 8px;font-size:9px;" onclick="useBagItem(${idx});showRpgTab('r-sec-story');">Использовать</button>`;
    list.appendChild(card);
  });
}
function unequipWeapon() { rpgState.weapon = { name: 'Кулаки', dmg: 8, desc: 'Обычные удары.' }; updateRpgHud(); renderBagTab(); saveRpgState(); }

function useBagItem(idx) {
  const item = rpgState.bag[idx];
  if (!item || !rpgState.active) return;
  rpgState.bag.splice(idx, 1);
  if (item.includes('Аптечка')) {
    rpgState.hp = Math.min(100, rpgState.hp + 35);
    rpgState.san = Math.min(100, rpgState.san + 20);
    updateRpgHud(); saveRpgState();
    document.getElementById('dice-log').textContent = '🩹 Аптечка: +35 HP и +20 Рассудка!';
    return;
  }
  if (item.includes('Глитч')) {
    rpgState.hack += 2; updateRpgHud(); saveRpgState();
    document.getElementById('dice-log').textContent = '⚡ Заряд Агеты восстановлен (+2 взлома)!';
    return;
  }
  const info = findCharData(rpgState.currentSpeaker);
  if (!info.isAgetha) {
    let bonus = 25;
    if (item.includes('Oreo') && info.key === 'циркуль') bonus = 45;
    if (item.includes('Чертежи') && (info.key === 'эдвард' || info.key === 'блуми')) bonus = 40;
    if (item.includes('мяса') && (info.key === 'оборот' || info.key === 'фен')) bonus = 40;
    if (item.includes('мыла') && info.key === 'оливер') bonus = 45;
    if (item.includes('цветов') && (info.key === 'алис' || info.key === 'анов' || info.key === 'грейс')) bonus = 35;
    rpgState.affinity[info.key] = Math.min(100, (rpgState.affinity[info.key] || 0) + bonus);
  }
  updateRpgHud();
  processRpgStep(`Игрок дарит персонажу предмет из рюкзака: ${item}`, 18);
}

function claimLoot() {
  const loot = rpgState.pendingLoot;
  if (!loot) return;
  if (loot.type === 'weapon') rpgState.weapon = { name: loot.name, dmg: loot.dmg, desc: loot.desc };
  else rpgState.bag.push(loot.name);
  rpgState.pendingLoot = null;
  document.getElementById('loot-card').classList.remove('active');
  triggerGlitch(true); updateRpgHud(); saveRpgState();
}
function declineLoot() { rpgState.pendingLoot = null; document.getElementById('loot-card').classList.remove('active'); saveRpgState(); }
function applyRpgSceneBg(arc, isDanger = false) {
  const box = document.getElementById('rpg-scene-bg');
  if (!box) return;
  const bg = arc === 'school' ? (isDanger ? EXTRA_ART.sceneSchoolRed : EXTRA_ART.sceneSchoolNorm) : EXTRA_ART.sceneForestDark;
  box.style.backgroundImage = `linear-gradient(rgba(7,9,15,0.45), rgba(7,9,15,0.65)), url(${bg})`;
}

function restoreSavedRpg() {
  if (!rpgState.active || !rpgState.story) return;
  updateRpgHud();
  applyRpgSceneBg(rpgState.arc, Boolean(rpgState.enemy));
  showRpgCharacter(rpgState.currentSpeaker, rpgState.currentMood, Boolean(rpgState.enemy));
  document.getElementById('rpg-story').textContent = rpgState.story;
  const choicesEl = document.getElementById('rpg-choices');
  choicesEl.innerHTML = '';
  (rpgState.choices || []).forEach(c => {
    const btn = document.createElement('button');
    btn.className = 'btn'; btn.textContent = c; btn.onclick = () => makeRpgChoice(c);
    choicesEl.appendChild(btn);
  });
}
restoreSavedRpg();

async function startRpgArc(arc) {
  triggerGlitch(true);
  const keepPartner = rpgState.partner, keepAff = rpgState.affinity || {}, keepPChat = rpgState.partnerChat || [];
  rpgState = {
    active: true, arc, hp: 100, san: 100, hack: 3, turnCount: 0, quest: null,
    weapon: rpgState.weapon || { name: 'Кулаки', dmg: 8, desc: 'Обычные удары.' },
    bag: rpgState.bag || ['🍪 Пачка Oreo', '🩹 Аптечка и энергетик'],
    affinity: keepAff, partner: keepPartner, partnerChat: keepPChat,
    currentSpeaker: 'Агета', currentMood: 'normal', pendingLoot: null, enemy: null, story: '', choices: [], log: []
  };
  document.getElementById('loot-card').classList.remove('active');
  document.getElementById('rpg-event-banner').classList.remove('active');
  updateRpgHud();
  applyRpgSceneBg(arc, false);
  showRpgCharacter('Агета', 'normal', false);

  const extraNames = Object.values(customRpgChars).filter(c => c.loc === arc).map(c => c.name).join(', ');
  const introPrompt = arc === 'school'
    ? `Начни социальную RPG-новеллу в Бумажной школе (FPE). Персонажи: Мисс Циркуль, Мисс Блуми, Мисс Тавель, Мисс Грейс, Алиса, Оливер, Зип, Эдвард${extraNames ? ', ' + extraNames : ''}. Выведи живую сцену на 4-5 предложений с репликами персонажей и комментарием Агеты. Выдай ответ СТРОГО JSON: {"speaker":"Мисс Циркуль","mood":"normal","affDelta":0,"story":"текст сцены с прямой речью","enemy":null,"choices":["💬 Подойти и заговорить","🎁 Осмотреть шкафчики","⚡ Взлом Агеты"]}`
    : `Начни социальную RPG-новеллу в Опасном лесу (Dangerous Forest). Персонажи: Фен, Зистер, Миллер, Безымянный оборотень, Анова${extraNames ? ', ' + extraNames : ''}. Выведи живую сцену на 4-5 предложений с репликами персонажей и комментарием Агеты. Выдай ответ СТРОГО JSON: {"speaker":"Фен","mood":"normal","affDelta":0,"story":"текст сцены в лесу с прямой речью","enemy":null,"choices":["💬 Пойти к костру","🎁 Обыскать рюкзак у тропы","⚡ Взлом Агеты"]}`;
  await processRpgStep(introPrompt, null);
}

async function processRpgStep(actionText, diceRoll = null) {
  const storyEl = document.getElementById('rpg-story');
  const choicesEl = document.getElementById('rpg-choices');
  storyEl.textContent = 'Генерирую сцену и диалоги персонажей...';
  choicesEl.innerHTML = '';

  rpgState.turnCount = (rpgState.turnCount || 0) + 1;
  let eventPrompt = '';
  const evBanner = document.getElementById('rpg-event-banner');
  if (rpgState.turnCount % 3 === 0) {
    const evList = rpgState.arc === 'school'
      ? ['⚡ СОБЫТИЕ: Внезапная проверка директора Мисс Грейс!', '🌫 СОБЫТИЕ: Дверь комнаты Алисы приоткрылась!', '🧼 СОБЫТИЕ: Ловушка с мылом от Оливера и Зип!']
      : ['🌕 СОБЫТИЕ: Кровавая луна — инстинкты оборотня и Фен обострились!', '🔥 СОБЫТИЕ: Тихий привал у костра Зистер и Фен!', '📡 СОБЫТИЕ: Сбой сигнала на вышке в чаще!'];
    const evName = evList[Math.floor(Math.random() * evList.length)];
    evBanner.textContent = evName; evBanner.classList.add('active');
    eventPrompt = ` Вплети событие: "${evName}".`;
  } else { evBanner.classList.remove('active'); }

  if (rpgState.quest) {
    rpgState.quest.step++;
    if (rpgState.quest.step >= 5) {
      addBytes(20);
      evBanner.textContent = `🏆 КВЕСТ ВЫПОЛНЕН: ${rpgState.quest.title} (+20 Байт)!`;
      evBanner.classList.add('active'); rpgState.quest = null;
    }
  }

  const info = findCharData(rpgState.currentSpeaker);
  const curAff = info.isAgetha ? 0 : (rpgState.affinity[info.key] || 0);
  const charGuide = info.isAgetha ? '' : `Сейчас в кадре ${info.name} (${info.trait} Симпатия: ${curAff}/100).`;
  const partnerNote = rpgState.partner ? `Пара/союзник игрока: ${rpgState.partner}.` : '';
  const rollInfo = diceRoll !== null ? `Кубик d20: ${diceRoll}/20.` : '';
  const enemyInfo = rpgState.enemy ? `Враг: ${rpgState.enemy.name} (HP: ${rpgState.enemy.hp}). Оружие: ${rpgState.weapon.name} (урон ${rpgState.weapon.dmg}).` : '';
  const extraHeroes = Object.values(customRpgChars).filter(c => c.loc === rpgState.arc).map(c => c.name).join(', ');

  const prompt = `Продолжи социальную RPG-новеллу по Katieverse (${rpgState.arc === 'school' ? 'Бумажная школа' : 'Опасный лес'}).
ВАЖНО: Пиши от лица рассказчика (4-6 предложений) с ОБЯЗАТЕЛЬНОЙ прямой речью персонажей сцены${extraHeroes ? ' (доступны также: ' + extraHeroes + ')' : ''}, а Агета из телефона добавляет только 1 короткую реплику в конце. В поле "speaker" ставь имя персонажа локации!
HP=${rpgState.hp}, Рассудок=${rpgState.san}, Взлом=${rpgState.hack}. ${partnerNote} ${eventPrompt}
${charGuide} ${enemyInfo}
Действие игрока: "${actionText}". ${rollInfo}
Предыдущая сцена: ${rpgState.log.slice(-2).join(' | ')}

ОТВЕТ СТРОГО JSON без markdown:
{
  "speaker": "Имя персонажа в кадре",
  "mood": "normal или angry или soft",
  "story": "Подробный текст сцены на 4-6 предложений с диалогами персонажей",
  "affDelta": 0,
  "hpDelta": 0,
  "sanDelta": 0,
  "enemy": null,
  "choices": ["💬 Реплика/подкат", "🎁 Действие/хитрость", "⚔️ Атака (${rpgState.weapon.name}) / Побег"]
}`;

  try {
    const resObj = await askAI(prompt, false, 1600);
    const match = resObj.text.match(/\{[\s\S]*\}/);
    const data = JSON.parse(match ? match[0] : resObj.text);

    rpgState.hp = Math.max(0, Math.min(100, rpgState.hp + (Number(data.hpDelta) || 0)));
    rpgState.san = Math.max(0, Math.min(100, rpgState.san + (Number(data.sanDelta) || 0)));
    rpgState.enemy = data.enemy || null;
    rpgState.story = data.story || 'Персонажи настороженно смотрят на тебя...';
    rpgState.log.push(rpgState.story);

    const nextInfo = findCharData(data.speaker || rpgState.currentSpeaker);
    if (!nextInfo.isAgetha && data.affDelta) {
      const cur = rpgState.affinity[nextInfo.key] || 0;
      rpgState.affinity[nextInfo.key] = Math.max(-100, Math.min(100, cur + Number(data.affDelta)));
    }

    if (!rpgState.enemy && Math.random() < 0.34 && !rpgState.pendingLoot) {
      const item = LOOT_POOL[Math.floor(Math.random() * LOOT_POOL.length)];
      rpgState.pendingLoot = item;
      document.getElementById('loot-title').textContent = item.type === 'weapon' ? `⚔️ Найдено оружие: ${item.name} (+${item.dmg}, сейчас: +${rpgState.weapon.dmg})` : `🎁 Найден предмет: ${item.name}`;
      document.getElementById('loot-desc').textContent = item.desc;
      document.getElementById('loot-take-btn').textContent = item.type === 'weapon' ? 'Экипировать' : 'В рюкзак';
      document.getElementById('loot-card').classList.add('active');
    }

    const hasEnemy = Boolean(rpgState.enemy && rpgState.enemy.hp > 0);
    const speaker = hasEnemy ? rpgState.enemy.name : (data.speaker || 'Агета');
    applyRpgSceneBg(rpgState.arc, hasEnemy || data.mood === 'angry');
    showRpgCharacter(speaker, data.mood || 'normal', hasEnemy);

    if ((Number(data.hpDelta) || 0) < 0) triggerGlitch(true);
    updateRpgHud();

    if (rpgState.hp <= 0 || rpgState.san <= 0) {
      storyEl.innerHTML = `<b style="color:var(--red)">💀 КОНЕЦ ВЫЛАЗКИ:</b> ${rpgState.story}\n\n<i>Агета вздыхает: «Жми на локацию сверху, начнём заново».</i>`;
      rpgState.active = false; saveRpgState(); return;
    }

    storyEl.textContent = rpgState.story;
    rpgState.choices = data.choices || ['💬 Поговорить', '🎁 Осмотреться'];
    saveRpgState(); addBytes(3);

    rpgState.choices.forEach(choiceText => {
      const btn = document.createElement('button');
      btn.className = 'btn'; btn.textContent = choiceText; btn.onclick = () => makeRpgChoice(choiceText);
      choicesEl.appendChild(btn);
    });
  } catch (e) { storyEl.textContent = '*Помехи в симуляции...* Нажми кнопку ещё раз или впиши своё действие ниже.'; }
}

function makeRpgChoice(choiceText) {
  if (choiceText.includes('Взлом Агеты')) {
    if (rpgState.hack <= 0) { document.getElementById('dice-log').textContent = '⚠️ Кончились заряды взлома!'; return; }
    rpgState.hack--; updateRpgHud(); triggerGlitch(true);
    document.getElementById('dice-log').textContent = '⚡️ Агета взломала систему за тебя (20/20)!';
    processRpgStep(choiceText, 20); return;
  }
  const roll = Math.floor(Math.random() * 20) + 1;
  document.getElementById('dice-log').textContent = `🎲 Кубик d20: выпало ${roll} (${roll >= 15 ? 'Удача!' : roll <= 5 ? 'Провал!' : 'Норма'})`;
  processRpgStep(choiceText, roll);
}

function rpgCustomTurn() {
  const inp = document.getElementById('rpg-custom');
  const txt = inp.value.trim();
  if (!txt || !rpgState.active) return;
  inp.value = ''; makeRpgChoice(txt);
}
let customRpgScenarios = [];
try { customRpgScenarios = JSON.parse(getStore('custom_rpg_list', '[]')); } catch (e) {}
let activeCustomRpg = null;

function renderCustomRpgList() {
  const box = document.getElementById('mk-saved-list');
  if (!box) return;
  box.innerHTML = '';
  customRpgScenarios.forEach(sc => {
    const b = document.createElement('button');
    b.className = 'btn';
    b.style.cssText = 'padding:3px 7px; font-size:9px; white-space:nowrap;';
    b.textContent = `▶ ${sc.title}`;
    b.onclick = () => {
      document.getElementById('mk-title').value = sc.title;
      document.getElementById('mk-chars').value = sc.chars;
      document.getElementById('mk-intro').value = sc.intro;
      startCustomRpgPlay();
    };
    box.appendChild(b);
  });
}

function saveCustomRpgScenario() {
  const title = document.getElementById('mk-title').value.trim();
  const chars = document.getElementById('mk-chars').value.trim();
  const intro = document.getElementById('mk-intro').value.trim();
  if (!title || !intro) return alert('Заполни название и завязку!');
  customRpgScenarios.push({ title, chars, intro });
  setStore('custom_rpg_list', JSON.stringify(customRpgScenarios));
  renderCustomRpgList();
}

function startCustomRpgPlay() {
  const title = document.getElementById('mk-title').value.trim() || 'Пользовательский мир';
  const chars = document.getElementById('mk-chars').value.trim() || 'Агета';
  const intro = document.getElementById('mk-intro').value.trim() || 'Ты оказываешься в неизвестной симуляции.';
  activeCustomRpg = { title, chars, log: [intro] };
  stepCustomRpg('Начать приключение: ' + intro);
}

async function stepCustomRpg(act) {
  if (!activeCustomRpg || !act.trim()) return;
  document.getElementById('mk-custom-act').value = '';
  const box = document.getElementById('mk-story'), chBox = document.getElementById('mk-choices');
  box.textContent = 'Симуляция мира...'; chBox.innerHTML = '';
  const p = `Ты ведёшь отдельную пользовательскую RPG "${activeCustomRpg.title}". Персонажи: ${activeCustomRpg.chars}. История: ${activeCustomRpg.log.slice(-3).join(' | ')}. Ход игрока: "${act}". Ответь СТРОГО JSON: {"story":"сцена на 3-4 предложения","choices":["Вариант 1","Вариант 2","Вариант 3"]}`;
  try {
    const r = await askAI(p, false, 1100);
    const m = r.text.match(/\{[\s\S]*\}/);
    const d = JSON.parse(m ? m[0] : r.text);
    activeCustomRpg.log.push(d.story); box.textContent = d.story;
    (d.choices || []).forEach(c => {
      const btn = document.createElement('button');
      btn.className = 'btn'; btn.textContent = c; btn.onclick = () => stepCustomRpg(c);
      chBox.appendChild(btn);
    });
  } catch (e) { box.textContent = '*Сбой пользовательской симуляции...*'; }
}
let foundBooksIds = [];
try { foundBooksIds = JSON.parse(getStore('found_books', '[]')); } catch (e) {}

function updateBooksCounter() {
  const el = document.getElementById('books-count');
  if (el) el.textContent = foundBooksIds.length;
}

function showFoundBooks() {
  if (!foundBooksIds.length) return alert('Ты ещё не нашёл ни одной книги в 2D-мире! Ищи значки 📖 на карте.');
  const list = LORE_BOOKS.filter(b => foundBooksIds.includes(b.id)).map(b => `${b.title}:\n${b.fact}`).join('\n\n');
  alert(`📚 НАЙДЕННЫЕ КНИГИ (${foundBooksIds.length}/8):\n\n${list}`);
}

let w2d = {
  running: false, map: 'school', px: 180, py: 120,
  chests: [
    { id: 'c1', map: 'school', x: 115, y: 60, opened: false },
    { id: 'c2', map: 'school', x: 250, y: 145, opened: false },
    { id: 'c3', map: 'forest', x: 110, y: 145, opened: false },
    { id: 'c4', map: 'forest', x: 250, y: 80, opened: false }
  ],
  pending2dLoot: null
};
let w2dAnim = null;
const w2dImgCache = {};

function getCachedImg(url) {
  if (!url) return null;
  if (!w2dImgCache[url]) { const im = new Image(); im.src = url; w2dImgCache[url] = im; }
  return w2dImgCache[url];
}

function init2dWorld() {
  w2d.running = true;
  updateBooksCounter();
  render2dLoop();
}
function stop2dWorld() { w2d.running = false; cancelAnimationFrame(w2dAnim); }

function switch2dMap(mapName) {
  w2d.map = mapName;
  w2d.px = 180; w2d.py = 125;
  document.getElementById('w2d-loot-prompt').style.display = 'none';
  document.getElementById('w2d-comment').textContent = mapName === 'school'
    ? 'Агета: «Бумажная школа. Осторожнее у двери Алисы сверху, там вечно творится дичь...»'
    : 'Агета: «Опасный лес. Можешь погреться у костра в центре или поискать книги в кустах.»';
}

function move2d(dx, dy) {
  w2d.px = Math.max(24, Math.min(336, w2d.px + dx));
  w2d.py = Math.max(24, Math.min(196, w2d.py + dy));
  if (w2d.map === 'school' && Math.hypot(w2d.px - 180, w2d.py - 28) < 42) {
    document.getElementById('w2d-comment').textContent = 'Агета: «Эй! Это запретная дверь Алисы! Точно хочешь постучать?! 😱»';
  }
}

function get2dNpcs() {
  const all = getAllCharsMap();
  const keys = Object.keys(all).filter(k => (all[k].loc || 'school') === w2d.map);
  const spots = [{ x: 95, y: 110 }, { x: 265, y: 110 }, { x: 180, y: 175 }, { x: 140, y: 70 }, { x: 225, y: 165 }];
  return keys.slice(0, 5).map((k, idx) => ({ key: k, ...all[k], x: spots[idx].x, y: spots[idx].y }));
}
function accept2dLoot() {
  const item = w2d.pending2dLoot;
  if (!item) return;
  if (item.type === 'weapon') rpgState.weapon = { name: item.name, dmg: item.dmg, desc: item.desc };
  else rpgState.bag.push(item.name);
  w2d.pending2dLoot = null;
  document.getElementById('w2d-loot-prompt').style.display = 'none';
  triggerGlitch(true); updateRpgHud(); saveRpgState();
  document.getElementById('w2d-comment').textContent = `Агета: «Отлично, ${item.name} теперь у тебя!»`;
}

function decline2dLoot() {
  w2d.pending2dLoot = null;
  document.getElementById('w2d-loot-prompt').style.display = 'none';
  document.getElementById('w2d-comment').textContent = 'Агета: «Правильно, зачем таскать лишний хлам?»';
}

function interact2d() {
  const book = LORE_BOOKS.find(b => b.map === w2d.map && !foundBooksIds.includes(b.id) && Math.hypot(w2d.px - b.x, w2d.py - b.y) < 34);
  if (book) {
    foundBooksIds.push(book.id);
    setStore('found_books', JSON.stringify(foundBooksIds));
    fandomNotes.push({ title: book.title, note: book.fact, date: new Date().toLocaleDateString('ru-RU') });
    setStore('fandom_notes', JSON.stringify(fandomNotes));
    updateBooksCounter(); addBytes(10); triggerGlitch(true);
    document.getElementById('w2d-comment').textContent = `📖 НАЙДЕНА КНИГА: ${book.title} — ${book.fact} (+10 Байт!)`;
    return;
  }

  const chest = w2d.chests.find(c => c.map === w2d.map && !c.opened && Math.hypot(w2d.px - c.x, w2d.py - c.y) < 34);
  if (chest) {
    chest.opened = true;
    const item = LOOT_POOL[Math.floor(Math.random() * LOOT_POOL.length)];
    w2d.pending2dLoot = item;
    const pBox = document.getElementById('w2d-loot-prompt');
    const pTxt = document.getElementById('w2d-loot-text');
    pTxt.innerHTML = item.type === 'weapon'
      ? `⚔️ В тайнике оружие: <b>${item.name}</b> (Урон: <b>+${item.dmg}</b> | Твоё сейчас: <b>+${rpgState.weapon.dmg}</b>). Взять или отказаться?`
      : `🎁 В тайнике предмет: <b>${item.name}</b> (${item.desc}). Положить в рюкзак?`;
    pBox.style.display = 'block';
    return;
  }

  if (w2d.map === 'school' && Math.hypot(w2d.px - 180, w2d.py - 28) < 42) {
    rpgState.arc = 'school'; rpgState.active = true; rpgState.currentSpeaker = 'Алиса';
    rpgState.enemy = { name: 'Алиса (Запретная комната)', hp: 75, desc: 'Тени вырываются из-за двери!' };
    showRpgTab('r-sec-story');
    processRpgStep('Игрок открыл запретную дверь Алисы в 2D-коридоре! Начинается опасная стычка!', 8);
    return;
  }

  if (w2d.map === 'forest' && Math.hypot(w2d.px - 180, w2d.py - 110) < 38) {
    rpgState.hp = Math.min(100, rpgState.hp + 25);
    rpgState.san = Math.min(100, rpgState.san + 25);
    updateRpgHud(); saveRpgState();
    document.getElementById('w2d-comment').textContent = '🔥 Привал у костра: восстановлено +25 HP и +25 Рассудка!';
    return;
  }

  const npcs = get2dNpcs();
  const target = npcs.find(n => Math.hypot(w2d.px - n.x, w2d.py - n.y) < 38);
  if (target) {
    const aff = rpgState.affinity[target.key] || 0;
    const aggressive = (aff < -15) || (['циркуль', 'алис', 'фен', 'миллер'].includes(target.key) && aff < 10 && Math.random() < 0.45);
    rpgState.arc = w2d.map; rpgState.active = true; rpgState.currentSpeaker = target.name;
    if (aggressive) {
      rpgState.enemy = { name: target.name, hp: 55, desc: `${target.name} настроена враждебно и атакует!` };
      showRpgTab('r-sec-story');
      processRpgStep(`В 2D-мире персонаж ${target.name} напал на игрока! Завязывается бой!`, 9);
    } else {
      rpgState.enemy = null;
      showRpgTab('r-sec-story');
      processRpgStep(`В 2D-мире игрок подошёл к персонажу ${target.name} и начал разговор.`, 14);
    }
    return;
  }
  document.getElementById('w2d-comment').textContent = 'Агета: «Здесь пусто. Подойди ближе к персонажу, книге 📖, сундуку 🎁 или двери!»';
}

function drawTokenAvatar(ctx, imgUrl, x, y, r, borderCol, label) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.closePath();
  ctx.fillStyle = '#10131c'; ctx.fill();
  ctx.clip();
  const im = getCachedImg(imgUrl);
  if (im && im.complete && im.naturalWidth > 0) ctx.drawImage(im, x - r, y - r, r * 2, r * 2);
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = borderCol; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 8.5px Courier New'; ctx.textAlign = 'center';
  ctx.fillText(label.slice(0, 12), x, y - r - 4);
}

function render2dLoop() {
  if (!w2d.running) return;
  const canvas = document.getElementById('world2d-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 360, 220);

  if (w2d.map === 'school') {
    const fl = getCachedImg(EXTRA_ART.floorSchool);
    if (fl && fl.complete && fl.naturalWidth > 0) ctx.drawImage(fl, 0, 0, 360, 220);
    else { ctx.fillStyle = '#252830'; ctx.fillRect(0, 0, 360, 220); }
    const door = getCachedImg(EXTRA_ART.doorAlice);
    if (door && door.complete && door.naturalWidth > 0) ctx.drawImage(door, 162, 4, 36, 46);
  } else {
    ctx.fillStyle = '#0e1a14'; ctx.fillRect(0, 0, 360, 220);
    ctx.fillStyle = '#16281e';
    for (let i = 0; i < 40; i++) ctx.fillRect((i * 53) % 350, (i * 37) % 210, 12, 6);
    const cf = getCachedImg(EXTRA_ART.campfirePic);
    if (cf && cf.complete && cf.naturalWidth > 0) ctx.drawImage(cf, 162, 92, 36, 36);
  }

  LORE_BOOKS.filter(b => b.map === w2d.map && !foundBooksIds.includes(b.id)).forEach(b => {
    ctx.fillStyle = '#ffd60a'; ctx.font = '16px sans-serif'; ctx.fillText('📖', b.x - 8, b.y + 6);
  });
  w2d.chests.filter(c => c.map === w2d.map && !c.opened).forEach(c => {
    ctx.fillStyle = '#00f0ff'; ctx.font = '16px sans-serif'; ctx.fillText('🎁', c.x - 8, c.y + 6);
  });

  get2dNpcs().forEach(n => {
    const aff = rpgState.affinity[n.key] || 0;
    const col = aff >= 50 ? '#ff4d94' : (aff < 0 ? '#ff2a55' : '#ffd60a');
    drawTokenAvatar(ctx, n.normal, n.x, n.y, 16, col, n.name);
  });

  const pCol = currentMood === 'angry' ? '#ff2a55' : (currentMood === 'flirt' ? '#ff4d94' : '#00f0ff');
  drawTokenAvatar(ctx, AVATARS.chibi, w2d.px, w2d.py, 18, pCol, 'Ты (Агета)');
  w2dAnim = requestAnimationFrame(render2dLoop);
}
let roomData = {
  bg: 'cyber',
  owned: ['pc'],
  placed: { pc: 65 },
  pose: 'idle',
  ax: 180
};
try {
  const savedRoom = JSON.parse(getStore('room_state', 'null'));
  if (savedRoom && savedRoom.owned) roomData = { ...roomData, ...savedRoom };
} catch (e) {}

let roomAnim = null;
const transparentSpriteCache = {};

function getCutoutSprite(url) {
  if (!url) return null;
  if (transparentSpriteCache[url]) return transparentSpriteCache[url];
  const img = new Image();
  img.crossOrigin = 'anonymous';
  const holder = { canvas: null, fallback: getCachedImg(url) };
  transparentSpriteCache[url] = holder;
  img.onload = () => {
    try {
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const idata = ctx.getImageData(0, 0, c.width, c.height);
      const d = idata.data;
      const r0 = d[0], g0 = d[1], b0 = d[2];
      for (let i = 0; i < d.length; i += 4) {
        const dist = Math.abs(d[i] - r0) + Math.abs(d[i + 1] - g0) + Math.abs(d[i + 2] - b0);
        if (dist < 58 || (d[i] > 235 && d[i + 1] > 235 && d[i + 2] > 235)) d[i + 3] = 0;
      }
      ctx.putImageData(idata, 0, 0);
      holder.canvas = c;
    } catch (e) {}
  };
  img.src = url;
  return holder;
}

function saveRoomState(notify = false) {
  setStore('room_state', JSON.stringify(roomData));
  if (notify) {
    triggerGlitch(true);
    document.getElementById('room-comment').textContent = 'Агета: «Сохранила расстановку в память ОС! Ничего не пропадёт 😉»';
  }
}

function changeRoomBg() {
  roomData.bg = document.getElementById('room-bg-sel').value;
  saveRoomState(false);
}

function initRoomUI() {
  document.getElementById('room-bg-sel').value = roomData.bg || 'cyber';
  renderRoomShop();
  cancelAnimationFrame(roomAnim);
  renderRoomLoop();
}
function stopRoomLoop() { cancelAnimationFrame(roomAnim); }

function renderRoomShop() {
  const list = document.getElementById('room-shop-list');
  if (!list) return;
  list.innerHTML = '';
  ROOM_CATALOG.forEach(item => {
    const owned = roomData.owned.includes(item.id);
    const isPlaced = roomData.placed[item.id] !== undefined;
    const row = document.createElement('div');
    row.className = 'fan-card';
    row.style.padding = '6px';
    let btns = '';
    if (!owned) {
      btns = `<button class="btn btn-yellow" style="padding:3px 7px;font-size:9px;" onclick="buyRoomItem('${item.id}')">Купить (${item.cost}💾)</button>`;
    } else if (!isPlaced) {
      btns = `<button class="btn btn-cyan" style="padding:3px 7px;font-size:9px;" onclick="placeRoomItem('${item.id}')">➕ Поставить</button>`;
    } else {
      btns = `<button class="btn" style="padding:3px 6px;font-size:9px;" onclick="moveRoomItem('${item.id}',-16)">◀</button> <button class="btn" style="padding:3px 6px;font-size:9px;" onclick="moveRoomItem('${item.id}',16)">▶</button> <button class="btn btn-red" style="padding:3px 6px;font-size:9px;" onclick="removeRoomItem('${item.id}')">Убрать</button>`;
    }
    row.innerHTML = `<div style="flex:1;font-size:10px;"><b>${item.name}</b><div style="font-size:8.5px;color:var(--muted);">${isPlaced ? 'В комнате (X: ' + roomData.placed[item.id] + ')' : (owned ? 'На складе' : 'Не куплено')}</div></div><div style="display:flex;gap:3px;">${btns}</div>`;
    list.appendChild(row);
  });
}
function buyRoomItem(id) {
  const item = ROOM_CATALOG.find(x => x.id === id);
  if (!item || bytes < item.cost) return alert('Не хватает Байт!');
  bytes -= item.cost; updatePetUI(); triggerGlitch(true);
  roomData.owned.push(id);
  roomData.placed[id] = item.defaultX;
  saveRoomState(false); renderRoomShop();
  document.getElementById('room-comment').textContent = `Агета: «Ого, ${item.name}! Выглядит круто, можешь подвинуть стрелками ◀ ▶ если что.»`;
}

function placeRoomItem(id) {
  const item = ROOM_CATALOG.find(x => x.id === id);
  if (!item) return;
  roomData.placed[id] = item.defaultX;
  saveRoomState(false); renderRoomShop();
}

function moveRoomItem(id, dx) {
  if (roomData.placed[id] === undefined) return;
  roomData.placed[id] = Math.max(25, Math.min(335, roomData.placed[id] + dx));
  saveRoomState(false); renderRoomShop();
}

function removeRoomItem(id) {
  delete roomData.placed[id];
  if (roomData.pose === id) roomData.pose = 'idle';
  saveRoomState(false); renderRoomShop();
  document.getElementById('room-comment').textContent = 'Агета: «Убрала предмет на склад, стало просторнее.»';
}

function roomInteract(act) {
  triggerGlitch(true);
  if (act === 'pet') {
    roomData.pose = 'shy'; petTrust = Math.min(100, petTrust + 2); updatePetUI();
    document.getElementById('room-comment').textContent = 'Агета (смущённо отворачивается): «Э-эй, прекрати гладить меня по голове... я вообще-то опасный вирус! 😳»';
    return;
  }
  if (roomData.placed[act] === undefined) {
    document.getElementById('room-comment').textContent = 'Агета: «Сначала купи и поставь этот предмет в комнату из списка ниже!»';
    return;
  }
  roomData.pose = act;
  roomData.ax = roomData.placed[act];
  if (act === 'guitar') {
    playAgethaRiff();
    document.getElementById('room-comment').textContent = 'Агета: «Слушай этот рифф! Обожаю, когда ты заходишь ко мне в комнату 🎸»';
  } else if (act === 'pc') {
    addBytes(2);
    document.getElementById('room-comment').textContent = 'Агета: «Взломала пару соседних пакетов трафика — лови +2 Байта 💻»';
  } else if (act === 'bed') {
    petEnergy = Math.min(100, petEnergy + 10); updatePetUI();
    document.getElementById('room-comment').textContent = 'Агета: «Ммм... немного поваляюсь, заодно заряд сети подрос (+10%) 🌹»';
  }
}

function drawProceduralFurniture(ctx, id, x, floorY) {
  ctx.save();
  if (id === 'rug') {
    ctx.fillStyle = 'rgba(255, 77, 148, 0.25)'; ctx.strokeStyle = '#00f0ff'; ctx.lineWidth = 1.5;
    ctx.fillRect(x - 65, floorY - 8, 130, 18); ctx.strokeRect(x - 65, floorY - 8, 130, 18);
  } else if (id === 'pc') {
    ctx.fillStyle = '#141926'; ctx.fillRect(x - 32, floorY - 26, 64, 26);
    ctx.strokeStyle = '#00f0ff'; ctx.strokeRect(x - 32, floorY - 26, 64, 26);
    ctx.fillStyle = '#070b14'; ctx.fillRect(x - 28, floorY - 50, 26, 20); ctx.fillRect(x + 2, floorY - 50, 26, 20);
    ctx.strokeStyle = '#ff4d94'; ctx.strokeRect(x - 28, floorY - 50, 26, 20); ctx.strokeRect(x + 2, floorY - 50, 26, 20);
  } else if (id === 'server') {
    ctx.fillStyle = '#0b0e17'; ctx.fillRect(x - 18, floorY - 72, 36, 72);
    ctx.strokeStyle = '#00f0ff'; ctx.strokeRect(x - 18, floorY - 72, 36, 72);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = (Math.floor(Date.now() / 300) + i) % 2 === 0 ? '#00e676' : '#ff2a55';
      ctx.fillRect(x - 10, floorY - 64 + i * 11, 6, 4);
    }
  } else if (id === 'amp') {
    ctx.fillStyle = '#181c28'; ctx.fillRect(x - 16, floorY - 32, 32, 32);
    ctx.strokeStyle = '#ffd60a'; ctx.strokeRect(x - 16, floorY - 32, 32, 32);
    ctx.beginPath(); ctx.arc(x, floorY - 16, 10, 0, Math.PI * 2); ctx.stroke();
  } else if (id === 'totem') {
    const floatY = Math.sin(Date.now() * 0.005) * 4;
    ctx.fillStyle = 'rgba(0, 240, 255, 0.35)'; ctx.strokeStyle = '#00f0ff';
    ctx.beginPath(); ctx.moveTo(x, floorY - 56 + floatY); ctx.lineTo(x + 14, floorY - 34 + floatY); ctx.lineTo(x, floorY - 12 + floatY); ctx.lineTo(x - 14, floorY - 34 + floatY); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (id === 'roseholo') {
    ctx.strokeStyle = '#ff4d94'; ctx.beginPath(); ctx.moveTo(x, floorY); ctx.lineTo(x, floorY - 34); ctx.stroke();
    ctx.fillStyle = '#ff2a55'; ctx.beginPath(); ctx.arc(x, floorY - 38, 8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function renderRoomLoop() {
  const canvas = document.getElementById('room-canvas');
  if (!canvas || !document.getElementById('win-room').classList.contains('open')) return;
  const ctx = canvas.getContext('2d');
  const bgUrl = roomData.bg === 'scifi' ? EXTRA_ART.roomScifiBg : EXTRA_ART.roomCyberBg;
  const bgImg = getCachedImg(bgUrl);
  if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) ctx.drawImage(bgImg, 0, 0, 360, 210);
  else { ctx.fillStyle = '#07090f'; ctx.fillRect(0, 0, 360, 210); }

  const floorY = 188;
  if (roomData.placed.rug !== undefined) drawProceduralFurniture(ctx, 'rug', roomData.placed.rug, floorY);
  for (const id in roomData.placed) {
    if (id === 'rug') continue;
    const x = roomData.placed[id];
    if (id === 'bed') {
      const sp = getCutoutSprite(EXTRA_ART.roomBed);
      if (sp?.canvas) ctx.drawImage(sp.canvas, x - 40, floorY - 62, 80, 62);
      else if (sp?.fallback?.complete) ctx.drawImage(sp.fallback, x - 40, floorY - 62, 80, 62);
    } else if (id === 'guitar') {
      const sp = getCutoutSprite(EXTRA_ART.roomGuitarItem);
      if (sp?.canvas) ctx.drawImage(sp.canvas, x - 22, floorY - 58, 44, 58);
      else if (sp?.fallback?.complete) ctx.drawImage(sp.fallback, x - 22, floorY - 58, 44, 58);
    } else {
      drawProceduralFurniture(ctx, id, x, floorY);
    }
  }

  if (roomData.pose === 'idle' && Math.random() < 0.02) roomData.ax = Math.max(55, Math.min(305, roomData.ax + (Math.random() - 0.5) * 40));
  const ax = roomData.ax || 180;
  if (roomData.pose === 'bed') {
    const sp = getCutoutSprite(AVATARS.chibiRose);
    if (sp?.canvas) ctx.drawImage(sp.canvas, ax - 42, floorY - 68, 84, 56);
  } else if (roomData.pose === 'shy') {
    const sp = getCutoutSprite(AVATARS.roomShy);
    if (sp?.canvas) ctx.drawImage(sp.canvas, ax - 34, floorY - 76, 68, 76);
  } else if (roomData.pose === 'guitar') {
    const gUrl = Math.floor(Date.now() / 350) % 2 === 0 ? AVATARS.roomGuitar1 : AVATARS.roomGuitar2;
    const im = getCachedImg(gUrl);
    if (im && im.complete) {
      ctx.strokeStyle = '#ff4d94'; ctx.lineWidth = 2; ctx.strokeRect(ax - 32, floorY - 82, 64, 80);
      ctx.drawImage(im, ax - 31, floorY - 81, 62, 78);
    }
  } else if (roomData.pose === 'pc') {
    const im = getCachedImg(AVATARS.errWin);
    if (im && im.complete) {
      ctx.strokeStyle = '#00f0ff'; ctx.lineWidth = 2; ctx.strokeRect(ax - 34, floorY - 86, 68, 84);
      ctx.drawImage(im, ax - 33, floorY - 85, 66, 82);
    }
  } else {
    const im = getCachedImg(AVATARS.chibi);
    if (im && im.complete) {
      ctx.beginPath(); ctx.arc(ax, floorY - 38, 32, 0, Math.PI * 2); ctx.strokeStyle = '#00f0ff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.arc(ax, floorY - 38, 31, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(im, ax - 31, floorY - 69, 62, 62); ctx.restore();
    }
  }
  roomAnim = requestAnimationFrame(renderRoomLoop);
}
let customTcgCards = [];
try { customTcgCards = JSON.parse(getStore('custom_tcg_cards', '[]')); } catch (e) {}
let cardArtOverrides = {};
try { cardArtOverrides = JSON.parse(getStore('card_art_overrides', '{}')); } catch (e) {}

function getAllTcgCards() {
  const merged = [...BASE_TCG_CARDS, ...EXTRA_ANIME_CARDS, ...customTcgCards];
  return merged.map(c => cardArtOverrides[c.id] ? { ...c, pic: cardArtOverrides[c.id] } : c);
}

let tcgOwned = ['claire', 'engel', 'oliver', 'circle', 'zister', 'wolf', 'fen', 'riko', 'nanachi', 'reg', 'uzi', 'n_butler', 'cyn', 'ichigo', 'naruto', 'pikachu'];
let tcgDeck = ['claire', 'oliver', 'circle', 'zister', 'wolf', 'fen', 'riko', 'reg', 'uzi', 'cyn', 'ichigo', 'naruto'];
try {
  const sOwned = JSON.parse(getStore('tcg_owned', 'null'));
  const sDeck = JSON.parse(getStore('tcg_deck', 'null'));
  if (Array.isArray(sOwned) && sOwned.length) tcgOwned = sOwned;
  if (Array.isArray(sDeck) && sDeck.length) tcgDeck = sDeck;
} catch (e) {}

let tcgHardMode = getStore('tcg_hard', '0') === '1';
let tcgBattle = {
  active: false, mode: 'deck', cols: 3, turn: 1, pHp: 25, eHp: 25,
  pMana: 2, pMaxMana: 2, eMana: 2, eHackUsed: false,
  hand: [], pBoard: [null, null, null], eBoard: [null, null, null], selHandIdx: -1
};

function toggleTcgDifficulty() {
  tcgHardMode = !tcgHardMode;
  setStore('tcg_hard', tcgHardMode ? '1' : '0');
  const btn = document.getElementById('tcg-diff-btn');
  if (btn) {
    btn.textContent = tcgHardMode ? '🧠 Сложность: СЛОЖНАЯ 🔥' : '🧠 Сложность: Обычная';
    btn.classList.toggle('btn-red', tcgHardMode);
  }
  setAgethaTcgReaction(tcgHardMode ? 'mad' : 'smug', tcgHardMode
    ? 'Ого, включил Сложный режим? Теперь я буду перекрывать твоих лучших бойцов и копить на эволюции 😈'
    : 'Ладно, играем на расслабоне — но всё равно не поддамся 😉');
}

function showTcgTab(id) {
  ['tcg-sec-play', 'tcg-sec-deck', 'tcg-sec-create', 'tcg-sec-pack'].forEach(s => document.getElementById(s).style.display = s === id ? 'flex' : 'none');
  document.getElementById('tcgtab-play').classList.toggle('btn-cyan', id === 'tcg-sec-play');
  document.getElementById('tcgtab-deck').classList.toggle('btn-cyan', id === 'tcg-sec-deck');
  document.getElementById('tcgtab-create').classList.toggle('btn-cyan', id === 'tcg-sec-create');
  document.getElementById('tcgtab-pack').classList.toggle('btn-cyan', id === 'tcg-sec-pack');
  if (id === 'tcg-sec-deck') renderTcgDeckBuilder();
}

function changeTcgArenaBg() {
  const val = document.getElementById('tcg-arena-bg').value;
  const box = document.getElementById('tcg-arena-box');
  box.classList.remove('proc-bg');
  if (val === 'forest') box.style.backgroundImage = `linear-gradient(rgba(5,7,12,0.58), rgba(5,7,12,0.68)), url(${EXTRA_ART.bgForest})`;
  else if (val === 'cyber') box.style.backgroundImage = `linear-gradient(rgba(5,7,12,0.55), rgba(5,7,12,0.68)), url(${EXTRA_ART.bgCyber})`;
  else { box.style.backgroundImage = ''; box.classList.add('proc-bg'); }
}

function setAgethaTcgReaction(mood, text) {
  const face = document.getElementById('tcg-agetha-face');
  const map = { smug: AVATARS.chibiSmug, mad: AVATARS.chibiMad, panic: AVATARS.chibiPanic, cry: AVATARS.chibiCry };
  if (face) face.src = map[mood] || AVATARS.chibiSmug;
  const c = document.getElementById('tcg-comment');
  if (c) c.textContent = text;
}

function initTcgUI() {
  changeTcgArenaBg();
  const btn = document.getElementById('tcg-diff-btn');
  if (btn) {
    btn.textContent = tcgHardMode ? '🧠 Сложность: СЛОЖНАЯ 🔥' : '🧠 Сложность: Обычная';
    btn.classList.toggle('btn-red', tcgHardMode);
  }
  if (!tcgBattle.active) {
    setAgethaTcgReaction('smug', 'Выбирай режим дуэли сверху! Посмотрим, кто кого 😏');
    renderTcgBoard();
  }
}

function createCardInstance(cardId) {
  const all = getAllTcgCards();
  const base = all.find(c => c.id === cardId) || all[0];
  return {
    ...base, curHp: base.hp, curAtk: base.atk, turnsAlive: 0,
    stunned: false, dodgeReady: base.id === 'claire', shield: base.id === 'bondrewd_evo'
  };
}

function drawCardForPlayer() {
  const maxHand = tcgBattle.mode === 'megachaos' ? 6 : 5;
  if (tcgBattle.hand.length >= maxHand) return;
  const all = getAllTcgCards();
  if (tcgBattle.mode === 'random' || tcgBattle.mode === 'megachaos') {
    const rnd = all[Math.floor(Math.random() * all.length)];
    tcgBattle.hand.push(createCardInstance(rnd.id));
  } else {
    const pool = tcgDeck.length ? tcgDeck : tcgOwned;
    const rndId = pool[Math.floor(Math.random() * pool.length)];
    tcgBattle.hand.push(createCardInstance(rndId));
  }
}

function startTcgBattle(mode) {
  triggerGlitch(true);
  const cols = mode === 'megachaos' ? 4 : 3;
  const startHp = mode === 'megachaos' ? 35 : 25;
  tcgBattle = {
    active: true, mode, cols, turn: 1, pHp: startHp, eHp: startHp,
    pMana: 2, pMaxMana: 2, eMana: 2, eHackUsed: false,
    hand: [], pBoard: Array(cols).fill(null), eBoard: Array(cols).fill(null), selHandIdx: -1
  };
  const initDraw = mode === 'megachaos' ? 4 : 3;
  for (let i = 0; i < initDraw; i++) drawCardForPlayer();

  const all = getAllTcgCards();
  const firstPool = (mode === 'random' || mode === 'megachaos')
    ? all.filter(c => c.cost <= 4)
    : all.filter(c => ['claire', 'oliver', 'zister', 'riko', 'ichigo', 'naruto', 'pikachu'].includes(c.id));
  const pick = firstPool[Math.floor(Math.random() * firstPool.length)];
  tcgBattle.eBoard[1] = createCardInstance(pick.id);

  const evTxt = mode === 'megachaos'
    ? '🔥 МЕГА-ХАОС 4×4: расширенный стол + все миры (Блич, Наруто, Дроны, Ван Пис, HxH)!'
    : (mode === 'random' ? '🎲 РЕЖИМ ХАОСА: случайные карты из всех миров!' : '🛡 ОСНОВНОЙ РЕЖИМ: твоя собранная колода');
  document.getElementById('tcg-event-line').textContent = evTxt;
  setAgethaTcgReaction('smug', mode === 'megachaos'
    ? 'Четыре слота в ряд и полный кроссовер?! Вот это я понимаю мясорубка 😈'
    : 'Ну давай, выкладывай свои карты, я готова!');
  renderTcgBoard();
}

function selectTcgHandCard(idx) {
  if (!tcgBattle.active) return;
  tcgBattle.selHandIdx = tcgBattle.selHandIdx === idx ? -1 : idx;
  renderTcgBoard();
}

function applyOnPlayEffects(card, slotIdx, isPlayer) {
  const myBoard = isPlayer ? tcgBattle.pBoard : tcgBattle.eBoard;
  const oppBoard = isPlayer ? tcgBattle.eBoard : tcgBattle.pBoard;
  const cols = tcgBattle.cols;

  if (card.id === 'riko') {
    if (isPlayer) tcgBattle.pHp = Math.min(35, tcgBattle.pHp + 3); else tcgBattle.eHp = Math.min(35, tcgBattle.eHp + 3);
  }
  if (card.id === 'orihime') {
    if (isPlayer) tcgBattle.pHp = Math.min(35, tcgBattle.pHp + 4); else tcgBattle.eHp = Math.min(35, tcgBattle.eHp + 4);
    myBoard.forEach((c, idx) => { if (c && idx !== slotIdx) c.curHp += 1; });
  }
  if ((card.id === 'uzi' || card.id === 'pikachu') && oppBoard[slotIdx]) {
    oppBoard[slotIdx].curHp -= (card.id === 'uzi' ? 4 : 3);
    if (oppBoard[slotIdx].curHp <= 0) oppBoard[slotIdx] = null;
  }
  if ((card.id === 'alice' || card.id === 'killua' || card.id === 'sasuke') && oppBoard[slotIdx]) {
    oppBoard[slotIdx].curHp -= (card.id === 'alice' ? 3 : 2);
    if (oppBoard[slotIdx].curHp <= 0) oppBoard[slotIdx] = null;
  }
  if (card.id === 'reg_white') {
    for (let i = 0; i < cols; i++) {
      if (oppBoard[i]) { oppBoard[i].curHp -= 3; if (oppBoard[i].curHp <= 0) oppBoard[i] = null; }
    }
  }
  if (card.id === 'doll') {
    let hits = 0;
    for (let i = 0; i < cols && hits < 2; i++) {
      if (oppBoard[i]) { oppBoard[i].curHp -= 2; if (oppBoard[i].curHp <= 0) oppBoard[i] = null; hits++; }
    }
  }
  if (card.id === 'zoro') {
    [slotIdx - 1, slotIdx + 1].forEach(idx => {
      if (idx >= 0 && idx < cols && oppBoard[idx]) {
        oppBoard[idx].curHp -= 2;
        if (oppBoard[idx].curHp <= 0) oppBoard[idx] = null;
      }
    });
  }
  if (card.id === 'grace') myBoard.forEach(c => { if (c && c.world === 'fpe') { c.curAtk += 1; c.curHp += 1; } });
  if (card.id === 'nanachi') myBoard.forEach(c => { if (c && c.world === 'abyss') c.curHp += 2; });
  if (card.id === 'j_final') myBoard.forEach(c => { if (c && c.world === 'drones' && c !== card) c.curAtk += 2; });
  if (card.id === 'tessa') myBoard.forEach(c => { if (c && c.world === 'drones') c.curHp += 2; });
  if ((card.id === 'oliver' || card.id === 'rukia') && oppBoard[slotIdx]) oppBoard[slotIdx].stunned = true;
  if (card.id === 'itachi' && oppBoard[slotIdx]) oppBoard[slotIdx].curAtk = 1;
  if (card.id === 'cyn_solver' && oppBoard[slotIdx]) {
    const t = oppBoard[slotIdx].curHp;
    oppBoard[slotIdx].curHp = oppBoard[slotIdx].curAtk;
    oppBoard[slotIdx].curAtk = Math.max(1, t);
  }
}

function playCardToSlot(slotIdx) {
  if (!tcgBattle.active || tcgBattle.selHandIdx < 0 || tcgBattle.pBoard[slotIdx]) return;
  const card = tcgBattle.hand[tcgBattle.selHandIdx];
  if (!card) return;
  if (tcgBattle.pMana < card.cost) {
    setAgethaTcgReaction('smug', `Не хватает энергии (нужно ${card.cost}⚡️), не жульничай 😉`);
    return;
  }
  tcgBattle.pMana -= card.cost;
  tcgBattle.hand.splice(tcgBattle.selHandIdx, 1);
  tcgBattle.selHandIdx = -1;
  tcgBattle.pBoard[slotIdx] = card;

  applyOnPlayEffects(card, slotIdx, true);

  if (card.isEvo || card.cost >= 5) {
    const reacts = [
      `ЭЙ! Сразу ${card.name} на стол?! Это вообще законно?! 😱`,
      `Ого, тяжёлая артиллерия пошла (${card.name})... Ладно, сейчас придумаю контр-ход 🔪`,
      `Ты где такого монстра откопал?! Убери ${card.name} от моего стола!`
    ];
    setAgethaTcgReaction('panic', reacts[Math.floor(Math.random() * reacts.length)]);
  } else if (['bleach', 'naruto', 'onepiece', 'hxh'].includes(card.world)) {
    setAgethaTcgReaction('smug', `О, ${card.name} в деле! Посмотрим, как он справится с моими картами 😏`);
  }
  renderTcgBoard();
}

function tcgHackDraw() {
  if (!tcgBattle.active) return;
  const maxHand = tcgBattle.mode === 'megachaos' ? 6 : 5;
  if (tcgBattle.pMana < 1) { setAgethaTcgReaction('smug', 'Нет 1⚡️ энергии для взлома колоды!'); return; }
  if (tcgBattle.hand.length >= maxHand) { setAgethaTcgReaction('smug', 'Рука полная!'); return; }
  tcgBattle.pMana -= 1;
  const all = getAllTcgCards();
  const rnd = all[Math.floor(Math.random() * all.length)];
  tcgBattle.hand.push(createCardInstance(rnd.id));
  triggerGlitch(true);
  setAgethaTcgReaction('panic', `Эй, ты вытянул ${rnd.name} из случайного сектора кода!`);
  renderTcgBoard();
}
function tcgEndTurn() {
  if (!tcgBattle.active) return;
  const cols = tcgBattle.cols;

  for (let i = 0; i < cols; i++) {
    const pCard = tcgBattle.pBoard[i];
    if (!pCard) continue;
    let atk = pCard.curAtk;
    if ((pCard.id === 'miller' || pCard.id === 'kenpachi') && pCard.curHp < pCard.hp) atk += (pCard.id === 'kenpachi' ? 3 : 2);
    if (pCard.id === 'wolf' && tcgBattle.pHp < 15) atk += 2;
    if (pCard.id === 'ichigo_bankai') atk *= 2;

    const eCard = tcgBattle.eBoard[i];
    if (eCard) {
      let dmg = atk;
      if (pCard.id === 'circle' && eCard.cost <= 2) dmg += 2;
      const ignoreDef = pCard.id === 'sasuke';
      if (!ignoreDef && eCard.dodgeReady && Math.random() < 0.5) eCard.dodgeReady = false;
      else if (!ignoreDef && eCard.shield) eCard.shield = false;
      else eCard.curHp -= dmg;
      if (eCard.curHp <= 0) {
        tcgBattle.eBoard[i] = null;
        setAgethaTcgReaction('mad', `Минус моя ${eCard.name}... Ладно, запомню это 🔪`);
      }
    } else {
      tcgBattle.eHp -= (pCard.id === 'faputa' ? atk + 3 : atk);
    }
    if (pCard.id === 'n_murder') pCard.curHp = Math.min(pCard.hp, pCard.curHp + 2);
    if (pCard.id === 'zister') pCard.curHp = Math.min(pCard.hp, pCard.curHp + 1);
    if (pCard.id === 'ulquiorra_evo') pCard.curHp = Math.min(pCard.hp, pCard.curHp + 2);
    if (pCard.id === 'naruto_baryon') tcgBattle.eHp -= 2;
  }

  if (tcgBattle.eHp <= 0) {
    tcgBattle.active = false;
    tcgStats.wins++;
    const mLabel = tcgBattle.mode === 'megachaos' ? 'Мега-Хаос 4×4' : (tcgBattle.mode === 'random' ? 'Хаос' : 'Моя колода');
    tcgStats.lastResult = `Победа игрока (${mLabel}, сложность: ${tcgHardMode ? 'Сложная' : 'Обычная'})`;
    setStore('tcg_stats', JSON.stringify(tcgStats));
    addBytes(tcgHardMode ? 40 : 25);
    setAgethaTcgReaction('cry', `ЧТО?! Я проиграла?! Ладно, держи +${tcgHardMode ? 40 : 25} Байт, в следующий раз не поддамся 😭`);
    renderTcgBoard(); return;
  }

  tcgBattle.eMana = Math.min(tcgHardMode ? 7 : 6, tcgBattle.turn + (tcgHardMode ? 2 : 1));
  const all = getAllTcgCards();

  if (tcgHardMode && tcgBattle.eHp <= 10 && !tcgBattle.eHackUsed) {
    tcgBattle.eHackUsed = true;
    tcgBattle.eMana += 2;
    triggerGlitch(true);
    setAgethaTcgReaction('mad', 'Думаешь, прижал меня?! Активирую свой Взлом Системы (+2⚡️)! 😈');
  }

  let slotOrder = Array.from({ length: cols }, (_, idx) => idx);
  if (tcgHardMode) {
    slotOrder.sort((a, b) => (tcgBattle.pBoard[b]?.curAtk || 0) - (tcgBattle.pBoard[a]?.curAtk || 0));
  }

  for (const s of slotOrder) {
    if (tcgBattle.eBoard[s]) continue;
    let pool = all.filter(c => c.cost <= tcgBattle.eMana && (tcgBattle.mode !== 'deck' || !c.isEvo));
    if (!pool.length) continue;
    if (tcgHardMode) pool.sort((a, b) => (b.cost + b.atk) - (a.cost + a.atk));
    const pick = tcgHardMode ? pool[0] : pool[Math.floor(Math.random() * pool.length)];
    tcgBattle.eMana -= pick.cost;
    const inst = createCardInstance(pick.id);
    tcgBattle.eBoard[s] = inst;
    applyOnPlayEffects(inst, s, false);
    if (pick.cost >= 5 || pick.isEvo) {
      setAgethaTcgReaction('smug', `Ха! Получай ${pick.name} прямо на стол! Посмотрим, как выкрутишься 😈`);
    }
    if (!tcgHardMode) break;
  }

  for (let i = 0; i < cols; i++) {
    const eCard = tcgBattle.eBoard[i];
    if (!eCard) continue;
    if (eCard.stunned) { eCard.stunned = false; continue; }
    let eAtk = eCard.curAtk;
    if ((eCard.id === 'miller' || eCard.id === 'kenpachi') && eCard.curHp < eCard.hp) eAtk += 2;
    if (eCard.id === 'ichigo_bankai') eAtk *= 2;
    const pCard = tcgBattle.pBoard[i];
    if (pCard) {
      if (pCard.dodgeReady && Math.random() < 0.5) pCard.dodgeReady = false;
      else if (pCard.shield) pCard.shield = false;
      else pCard.curHp -= eAtk;
      if (pCard.curHp <= 0) tcgBattle.pBoard[i] = null;
    } else {
      tcgBattle.pHp -= eAtk;
    }
  }

  if (tcgBattle.pHp <= 0) {
    tcgBattle.active = false;
    tcgStats.losses++;
    tcgStats.lastResult = `Победа Агеты (${tcgHardMode ? 'Сложная' : 'Обычная'} сложность)`;
    setStore('tcg_stats', JSON.stringify(tcgStats));
    setAgethaTcgReaction('smug', 'Ха-ха! Разгромила тебя всухую! Потренируйся ещё 😉');
    renderTcgBoard(); return;
  }

  if (tcgBattle.pHp <= 8 && tcgBattle.eHp > tcgBattle.pHp + 6) {
    setAgethaTcgReaction('smug', `У тебя всего ${tcgBattle.pHp} HP осталось... Ещё один ход и ты мой 😏`);
  }

  tcgBattle.turn++;
  tcgBattle.pMaxMana = Math.min(6, tcgBattle.turn + 1);
  tcgBattle.pMana = tcgBattle.pMaxMana;
  drawCardForPlayer();

  for (let i = 0; i < cols; i++) {
    const c = tcgBattle.pBoard[i];
    if (!c) continue;
    c.turnsAlive++;
    if (c.evoTo && c.turnsAlive >= 2) {
      tcgBattle.pBoard[i] = createCardInstance(c.evoTo);
      triggerGlitch(true);
      setAgethaTcgReaction('panic', `ЭВОЛЮЦИЯ?! Твой ${c.name} превратился в ${tcgBattle.pBoard[i].name}!!`);
    }
  }
  renderTcgBoard();
}
function renderTcgBoard() {
  document.getElementById('tcg-p-hp').textContent = Math.max(0, tcgBattle.pHp);
  document.getElementById('tcg-e-hp').textContent = Math.max(0, tcgBattle.eHp);
  document.getElementById('tcg-p-mana').textContent = tcgBattle.pMana;
  document.getElementById('tcg-p-maxmana').textContent = tcgBattle.pMaxMana;
  document.getElementById('tcg-e-mana').textContent = tcgBattle.eMana;

  const cols = tcgBattle.cols || 3;
  const eRow = document.getElementById('tcg-enemy-row'), pRow = document.getElementById('tcg-player-row');
  eRow.classList.toggle('cols-4', cols === 4);
  pRow.classList.toggle('cols-4', cols === 4);
  eRow.innerHTML = ''; pRow.innerHTML = '';

  for (let i = 0; i < cols; i++) {
    const ec = tcgBattle.eBoard[i];
    const eSlot = document.createElement('div');
    eSlot.className = 'tcg-slot';
    eSlot.innerHTML = ec
      ? `<div class="tcg-card enemy-c"><img src="${ec.pic}" /><div style="font-size:7.5px;text-align:center;font-weight:bold;padding:1px;overflow:hidden;white-space:nowrap;">${ec.name}</div><div class="tcg-stats"><span style="color:var(--red)">⚔️${ec.curAtk}</span><span style="color:var(--green)">❤️${ec.curHp}</span></div></div>`
      : `<img src="${EXTRA_ART.cardBack}" style="width:100%;height:76px;object-fit:cover;border-radius:6px;opacity:0.35;" />`;
    eRow.appendChild(eSlot);

    const pc = tcgBattle.pBoard[i];
    const pSlot = document.createElement('div');
    pSlot.className = 'tcg-slot';
    pSlot.onclick = () => playCardToSlot(i);
    pSlot.innerHTML = pc
      ? `<div class="tcg-card ${pc.isEvo ? 'evo' : ''}"><img src="${pc.pic}" /><div style="font-size:7.5px;text-align:center;font-weight:bold;padding:1px;overflow:hidden;white-space:nowrap;">${pc.name}</div><div class="tcg-stats"><span style="color:var(--yellow)">⚔️${pc.curAtk}</span><span style="color:var(--green)">❤️${pc.curHp}</span></div></div>`
      : `<span style="font-size:8.5px;color:var(--muted);">+ Слот ${i + 1}</span>`;
    pRow.appendChild(pSlot);
  }

  const handBox = document.getElementById('tcg-hand');
  handBox.innerHTML = '';
  tcgBattle.hand.forEach((c, idx) => {
    const hCard = document.createElement('div');
    hCard.className = 'tcg-hand-card' + (tcgBattle.selHandIdx === idx ? ' selected' : '');
    hCard.onclick = () => selectTcgHandCard(idx);
    hCard.innerHTML = `<div style="font-size:8px;color:var(--cyan);font-weight:bold;overflow:hidden;white-space:nowrap;">⚡️${c.cost} ${c.name}</div><img src="${c.pic}" style="width:100%;height:40px;object-fit:cover;border-radius:4px;margin:2px 0;" /><div style="font-size:7px;color:var(--muted);line-height:1.1;max-height:22px;overflow:hidden;">${c.skill}</div><div style="display:flex;justify-content:space-between;font-size:8.5px;font-weight:bold;"><span style="color:var(--yellow)">⚔️${c.atk}</span><span style="color:var(--green)">❤️${c.hp}</span></div>`;
    handBox.appendChild(hCard);
  });
}

let replacingCardId = '';
function triggerCardArtReplace(cardId) {
  replacingCardId = cardId;
  document.getElementById('card-art-upload').click();
}

async function handleCardArtReplace(e) {
  const file = e.target.files?.[0];
  if (!file || !replacingCardId) return;
  const b64 = await readImageCompressed(file, 360);
  if (b64) {
    cardArtOverrides[replacingCardId] = b64;
    setStore('card_art_overrides', JSON.stringify(cardArtOverrides));
    renderTcgDeckBuilder();
  }
  e.target.value = '';
}

function renderTcgDeckBuilder() {
  document.getElementById('tcg-deck-count').textContent = tcgDeck.length;
  const list = document.getElementById('tcg-collection-list');
  list.innerHTML = '';
  getAllTcgCards().filter(c => !c.isEvo).forEach(c => {
    const owned = tcgOwned.includes(c.id), inDeck = tcgDeck.includes(c.id);
    const row = document.createElement('div');
    row.className = 'fan-card';
    row.style.opacity = owned ? '1' : '0.45';
    const evoNote = c.evoTo ? ' (Эволюционирует!)' : '';
    row.innerHTML = `<img class="fan-thumb" src="${c.pic}" /><div style="flex:1;font-size:10px;"><b>⚡️${c.cost} ${c.name}${evoNote}</b> [⚔️${c.atk}/❤️${c.hp}]<div style="color:var(--muted);font-size:9px;">${c.skill}</div></div>`;
    const artBtn = document.createElement('button');
    artBtn.className = 'btn'; artBtn.style.cssText = 'padding:4px 6px;font-size:9px;'; artBtn.textContent = '🖼';
    artBtn.title = 'Заменить картинку карты';
    artBtn.onclick = () => triggerCardArtReplace(c.id);
    row.appendChild(artBtn);

    if (owned) {
      const btn = document.createElement('button');
      btn.className = inDeck ? 'btn btn-green' : 'btn';
      btn.style.cssText = 'padding:4px 7px;font-size:9px;';
      btn.textContent = inDeck ? '✓' : '+';
      btn.onclick = () => {
        if (inDeck) tcgDeck = tcgDeck.filter(id => id !== c.id);
        else if (tcgDeck.length < 12) tcgDeck.push(c.id);
        setStore('tcg_deck', JSON.stringify(tcgDeck)); renderTcgDeckBuilder();
      };
      row.appendChild(btn);
    }
    list.appendChild(row);
  });
}

async function createCustomTcgCard() {
  const name = document.getElementById('cc-card-name').value.trim();
  const fandom = document.getElementById('cc-card-fandom').value.trim();
  const file = document.getElementById('cc-card-pic').files?.[0];
  if (!name) return alert('Введи имя персонажа для карты!');
  const btn = document.getElementById('cc-card-btn');
  btn.textContent = '⏳ Создаю...';
  const pic = (await readImageCompressed(file, 360)) || AVATARS.spark;

  let cost = Math.floor(Math.random() * 4) + 2;
  let atk = cost + Math.floor(Math.random() * 2);
  let hp = cost + Math.floor(Math.random() * 2) + 1;
  const offlineSkills = [
    `Удар (${fandom || 'Особый'}): мощная атака по врагу напротив`,
    `Защита (${fandom || 'Особый'}): повышенная стойкость на поле боя`,
    `Импульс (${fandom || 'Особый'}): усиливает давление на линию`
  ];
  let skill = offlineSkills[Math.floor(Math.random() * offlineSkills.length)];

  if (userApiKey) {
    try {
      const prompt = `Придумай статы для коллекционной карты "${name}" (откуда: "${fandom || 'не указано'}"). Выдай СТРОГО JSON: {"cost":3,"atk":4,"hp":4,"skill":"короткое описание способности"}`;
      const res = await askAI(prompt, false, 250);
      const m = res.text.match(/\{[\s\S]*\}/);
      if (m) {
        const d = JSON.parse(m[0]);
        cost = Math.max(1, Math.min(6, Number(d.cost) || cost));
        atk = Math.max(1, Math.min(8, Number(d.atk) || atk));
        hp = Math.max(1, Math.min(9, Number(d.hp) || hp));
        if (d.skill) skill = d.skill;
      }
    } catch (e) {}
  }

  const newId = 'custom_' + Date.now();
  const newCard = { id: newId, name, world: 'custom', cost, atk, hp, pic, skill, evoTo: null };
  customTcgCards.push(newCard);
  tcgOwned.push(newId);
  if (tcgDeck.length < 12) tcgDeck.push(newId);
  setStore('custom_tcg_cards', JSON.stringify(customTcgCards));
  setStore('tcg_owned', JSON.stringify(tcgOwned));
  setStore('tcg_deck', JSON.stringify(tcgDeck));

  btn.textContent = '🃏 Сгенерировать карту';
  document.getElementById('cc-card-name').value = '';
  document.getElementById('cc-card-fandom').value = '';
  document.getElementById('cc-card-pic').value = '';
  document.getElementById('cc-card-preview').innerHTML = `<div class="fan-card"><img class="fan-thumb" src="${pic}" /><div style="font-size:10.5px;"><b style="color:var(--cyan);">✅ Добавлена: ⚡️${cost} ${name} [⚔️${atk}/❤️${hp}]</b><div style="color:var(--muted);font-size:9px;">${skill}</div></div></div>`;
  triggerGlitch(true);
}

function buyTcgBooster() {
  if (bytes < 25) return alert('Не хватает Байт (нужно 25 Байт)!');
  bytes -= 25; updatePetUI(); triggerGlitch(true);
  const resBox = document.getElementById('tcg-pack-result');
  resBox.innerHTML = '';
  const basePool = getAllTcgCards().filter(c => !c.isEvo);
  for (let i = 0; i < 3; i++) {
    const drop = basePool[Math.floor(Math.random() * basePool.length)];
    const isNew = !tcgOwned.includes(drop.id);
    if (isNew) tcgOwned.push(drop.id);
    const card = document.createElement('div');
    card.className = 'fan-card';
    card.innerHTML = `<img class="fan-thumb" src="${drop.pic}" /><div style="flex:1;font-size:10.5px;"><b>${drop.name}</b> ${isNew ? '<span style="color:var(--yellow);">[НОВАЯ!]</span>' : '<span style="color:var(--muted);">[Дубль +5 Байт]</span>'}<div style="font-size:9px;color:var(--muted);">${drop.skill}</div></div>`;
    if (!isNew) addBytes(5);
    resBox.appendChild(card);
  }
  setStore('tcg_owned', JSON.stringify(tcgOwned));
}
const tdImages = {};
Object.keys(TD_UNITS).forEach(k => {
  const im = new Image(); im.src = TD_UNITS[k].pic; tdImages[k] = im;
});
const tdBgImg = new Image();
tdBgImg.src = EXTRA_ART.tdGridBg;

const tdBossImgs = {
  zip: Object.assign(new Image(), { src: CHAR_DB['зип'].angry }),
  alice: Object.assign(new Image(), { src: CHAR_DB['алис'].angry }),
  circle: Object.assign(new Image(), { src: CHAR_DB['циркуль'].angry })
};

let tdState = {
  running: false, coreHp: 100, energy: 100, wave: 1, selected: 'miner',
  grid: [], enemies: [], bullets: [], frame: 0, spawnTimer: 0, spawnedInWave: 0, ultCd: 0
};
let tdAnimId = null;

function selectTdUnit(type, btnEl) {
  tdState.selected = type;
  document.querySelectorAll('#td-shop-bar button').forEach(b => b.classList.remove('btn-cyan'));
  if (btnEl) btnEl.classList.add('btn-cyan');
}

function stopTdGame() {
  tdState.running = false;
  cancelAnimationFrame(tdAnimId);
}

function triggerTdAgethaUlt() {
  if (!tdState.running || tdState.ultCd > 0) return;
  tdState.ultCd = 900;
  triggerGlitch(true);
  tdState.enemies.forEach(e => { e.hp -= 90; e.slowTimer = 150; });
  tdState.enemies = tdState.enemies.filter(e => e.hp > 0);
  document.getElementById('td-status').textContent = '💥 Агета нанесла 90 глитч-урона всем вирусам!';
}

function startTdGame() {
  stopTdGame();
  triggerGlitch(true);
  tdState = {
    running: true, coreHp: 100, energy: 100, wave: 1, selected: tdState.selected || 'miner',
    grid: Array.from({ length: 5 }, () => Array(8).fill(null)),
    enemies: [], bullets: [], frame: 0, spawnTimer: 60, spawnedInWave: 0, ultCd: 0
  };
  const canvas = document.getElementById('td-canvas');
  canvas.onpointerdown = (ev) => {
    if (!tdState.running) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const col = Math.floor(((ev.clientX - rect.left) * scaleX) / 45);
    const row = Math.floor(((ev.clientY - rect.top) * scaleY) / 45);
    if (row < 0 || row >= 5 || col < 0 || col >= 8) return;
    if (tdState.grid[row][col]) {
      document.getElementById('td-status').textContent = 'Эта клетка уже занята!';
      return;
    }
    const cfg = TD_UNITS[tdState.selected];
    if (!cfg || tdState.energy < cfg.cost) {
      document.getElementById('td-status').textContent = `Нужно ${cfg ? cfg.cost : 40}⚡️ трафика!`;
      return;
    }
    tdState.energy -= cfg.cost;
    tdState.grid[row][col] = { type: tdState.selected, hp: cfg.hp, maxHp: cfg.hp, cd: 30 };
    document.getElementById('td-status').textContent = `Призван: ${cfg.name}!`;
  };
  tdLoop();
}

function spawnTdEnemy() {
  const row = Math.floor(Math.random() * 5);
  const w = tdState.wave;
  tdState.spawnedInWave++;
  let kind = 'bug', hp = 45 + w * 18, spd = 0.42 + w * 0.03, dmg = 12, reward = 15, bossKey = null;
  if (tdState.spawnedInWave % 6 === 0) {
    const bosses = [
      { k: 'zip', hp: 130 + w * 35, spd: 0.65, dmg: 22 },
      { k: 'alice', hp: 220 + w * 50, spd: 0.35, dmg: 30 },
      { k: 'circle', hp: 280 + w * 65, spd: 0.32, dmg: 38 }
    ];
    const b = bosses[w % 3];
    kind = 'boss'; bossKey = b.k; hp = b.hp; spd = b.spd; dmg = b.dmg; reward = 45;
  }
  tdState.enemies.push({ row, x: 355, hp, maxHp: hp, spd, dmg, reward, kind, bossKey, slowTimer: 0 });
}

function tdLoop() {
  if (!tdState.running) return;
  const canvas = document.getElementById('td-canvas');
  const ctx = canvas.getContext('2d');
  tdState.frame++;

  if (tdState.frame % 90 === 0) tdState.energy += 10;
  if (tdState.ultCd > 0) tdState.ultCd--;
  const ultBtn = document.getElementById('td-ult-btn');
  if (ultBtn) ultBtn.textContent = tdState.ultCd > 0 ? `⏳ Взлом (${Math.ceil(tdState.ultCd / 60)}с)` : '💥 Взлом Агеты';

  tdState.spawnTimer--;
  if (tdState.spawnTimer <= 0) {
    spawnTdEnemy();
    tdState.spawnTimer = Math.max(55, 165 - tdState.wave * 12);
    if (tdState.spawnedInWave >= 6 + tdState.wave * 2) {
      tdState.wave++;
      tdState.spawnedInWave = 0;
      addBytes(8);
      if (tdState.wave > tdBestWave) { tdBestWave = tdState.wave; setStore('td_best', tdBestWave); }
    }
  }

  ctx.fillStyle = '#060913';
  ctx.fillRect(0, 0, 360, 225);
  if (tdBgImg.complete && tdBgImg.naturalWidth > 0) {
    ctx.globalAlpha = 0.28;
    ctx.drawImage(tdBgImg, 0, 0, 360, 225);
    ctx.globalAlpha = 1;
  }
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.16)';
  ctx.lineWidth = 1;
  for (let r = 0; r <= 5; r++) { ctx.beginPath(); ctx.moveTo(0, r * 45); ctx.lineTo(360, r * 45); ctx.stroke(); }
  for (let c = 0; c <= 8; c++) { ctx.beginPath(); ctx.moveTo(c * 45, 0); ctx.lineTo(c * 45, 225); ctx.stroke(); }

  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 8; c++) {
      const u = tdState.grid[r][c];
      if (!u) continue;
      const cfg = TD_UNITS[u.type];
      const x = c * 45 + 4, y = r * 45 + 4;
      ctx.strokeStyle = cfg.color;
      ctx.strokeRect(x, y, 37, 37);
      const im = tdImages[u.type];
      if (im && im.complete) ctx.drawImage(im, x + 2, y + 2, 33, 33);
      ctx.fillStyle = '#00e676';
      ctx.fillRect(x, y - 3, 37 * (u.hp / u.maxHp), 2);

      u.cd--;
      if (u.cd <= 0) {
        u.cd = cfg.rate;
        if (u.type === 'miner') {
          tdState.energy += 25;
        } else if (u.type === 'fen') {
          tdState.enemies.forEach(e => {
            if (e.row === r && Math.abs(e.x - (c * 45 + 22)) < 48) e.hp -= cfg.dmg;
          });
        } else {
          const hasTarget = tdState.enemies.some(e => e.row === r && e.x > c * 45);
          if (hasTarget) {
            tdState.bullets.push({ row: r, x: c * 45 + 36, dmg: cfg.dmg, color: cfg.color, slow: u.type === 'oliver' || u.type === 'edward', pierce: u.type === 'reg' });
          }
        }
      }
    }
  }

  for (let i = tdState.bullets.length - 1; i >= 0; i--) {
    const b = tdState.bullets[i];
    b.x += 5.5;
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, b.row * 45 + 19, b.pierce ? 18 : 8, 5);
    let hit = false;
    for (const e of tdState.enemies) {
      if (e.row === b.row && Math.abs(e.x - b.x) < 16) {
        e.hp -= b.dmg;
        if (b.slow) e.slowTimer = 90;
        hit = true;
        if (!b.pierce) break;
      }
    }
    if ((hit && !b.pierce) || b.x > 365) tdState.bullets.splice(i, 1);
  }

  for (let i = tdState.enemies.length - 1; i >= 0; i--) {
    const e = tdState.enemies[i];
    if (e.hp <= 0) {
      tdState.energy += e.reward;
      addBytes(e.kind === 'boss' ? 6 : 1);
      tdState.enemies.splice(i, 1);
      continue;
    }
    const col = Math.floor(e.x / 45);
    const blocker = (col >= 0 && col < 8) ? tdState.grid[e.row][col] : null;
    if (blocker) {
      if (tdState.frame % 35 === 0) {
        blocker.hp -= e.dmg;
        if (blocker.hp <= 0) tdState.grid[e.row][col] = null;
      }
    } else {
      const mult = e.slowTimer > 0 ? 0.45 : 1;
      if (e.slowTimer > 0) e.slowTimer--;
      e.x -= e.spd * mult;
    }

    const ey = e.row * 45 + 6;
    if (e.bossKey && tdBossImgs[e.bossKey]?.complete) {
      ctx.drawImage(tdBossImgs[e.bossKey], e.x - 16, ey, 34, 34);
    } else {
      ctx.fillStyle = e.slowTimer > 0 ? '#00f0ff' : '#ff2a55';
      ctx.fillRect(e.x - 12, ey + 4, 24, 24);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 9px Courier New';
      ctx.fillText('ERR', e.x - 10, ey + 19);
    }
    ctx.fillStyle = '#ff2a55';
    ctx.fillRect(e.x - 14, ey - 3, 28 * Math.max(0, e.hp / e.maxHp), 2);

    if (e.x <= 4) {
      tdState.coreHp = Math.max(0, tdState.coreHp - 20);
      triggerGlitch(true);
      if (tg?.HapticFeedback) tg.HapticFeedback.notificationOccurred('error');
      tdState.enemies.splice(i, 1);
    }
  }

  document.getElementById('td-core-hp').textContent = tdState.coreHp;
  document.getElementById('td-energy').textContent = tdState.energy;
  document.getElementById('td-wave').textContent = tdState.wave;

  if (tdState.coreHp <= 0) {
    tdState.running = false;
    ctx.fillStyle = 'rgba(5,0,2,0.85)';
    ctx.fillRect(0, 0, 360, 225);
    ctx.fillStyle = '#ff2a55';
    ctx.font = 'bold 14px Courier New';
    ctx.fillText(`ЯДРО ВЗЛОМАНО! Рекорд: Волна ${tdBestWave}`, 24, 115);
    return;
  }
  tdAnimId = requestAnimationFrame(tdLoop);
}
function showGameTab(id) {
  document.getElementById('g-sec-guitar').style.display = id === 'g-sec-guitar' ? 'flex' : 'none';
  document.getElementById('g-sec-circus').style.display = id === 'g-sec-circus' ? 'flex' : 'none';
  document.getElementById('gtab-guitar').classList.toggle('btn-cyan', id === 'g-sec-guitar');
  document.getElementById('gtab-circus').classList.toggle('btn-cyan', id === 'g-sec-circus');
}

let repoAudio = null;
function stopRepoTrack() {
  if (repoAudio) { repoAudio.pause(); repoAudio.currentTime = 0; repoAudio = null; }
  const st = document.getElementById('track-status');
  const gBtn = document.getElementById('global-stop-btn');
  if (st) st.textContent = '⏹ Остановлено';
  if (gBtn) gBtn.style.display = 'none';
}

function playRepoTrack(fileName, title) {
  const st = document.getElementById('track-status');
  const gBtn = document.getElementById('global-stop-btn');
  if (repoAudio) { repoAudio.pause(); repoAudio = null; }
  repoAudio = new Audio(fileName);
  if (st) st.textContent = `⏳ Загрузка: ${title}...`;
  repoAudio.onended = () => {
    if (st) st.textContent = 'Плеер готов';
    if (gBtn) gBtn.style.display = 'none';
  };
  repoAudio.play()
    .then(() => {
      if (st) st.textContent = `🔊 Играет: ${title}`;
      if (gBtn) gBtn.style.display = 'inline-block';
    })
    .catch(() => {
      if (st) st.textContent = `⚠️ Файл ${fileName} не найден — играю синтезатор!`;
      if (gBtn) gBtn.style.display = 'none';
      playAgethaRiff();
    });
}

let audioCtx = null;
let guitarTone = 'dist';

function getAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function setGuitarTone(tone) {
  guitarTone = tone;
  document.getElementById('g-tone-dist').classList.toggle('btn-cyan', tone === 'dist');
  document.getElementById('g-tone-glitch').classList.toggle('btn-cyan', tone === 'glitch');
}

function makeDistortionCurve(amount) {
  const n = 44100, curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

function playGlitchSound() {
  try {
    const ctx = getAudio();
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(45, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.15);
  } catch (e) {}
}

function playGuitarNote(freq) {
  try {
    const ctx = getAudio();
    const osc = ctx.createOscillator(), osc2 = ctx.createOscillator();
    const gain = ctx.createGain(), shaper = ctx.createWaveShaper();

    if (guitarTone === 'dist') {
      osc.type = 'sawtooth'; osc2.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc2.frequency.setValueAtTime(freq * 1.498, ctx.currentTime);
      shaper.curve = makeDistortionCurve(85);
      gain.gain.setValueAtTime(0.16, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.95);
      osc.connect(shaper); osc2.connect(shaper);
      shaper.connect(gain); gain.connect(ctx.destination);
    } else {
      osc.type = 'square'; osc2.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc2.frequency.setValueAtTime(freq * 2, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.98, ctx.currentTime + 0.5);
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
      osc.connect(gain); osc2.connect(gain);
      gain.connect(ctx.destination);
    }
    osc.start(); osc2.start();
    osc.stop(ctx.currentTime + 1.0); osc2.stop(ctx.currentTime + 1.0);
  } catch (e) {}
}

let riffCooldown = false;
function playAgethaRiff() {
  const notes = [110, 110, 130.81, 146.83, 110, 164.81, 146.83, 130.81];
  notes.forEach((f, i) => setTimeout(() => playGuitarNote(f), i * 190));
  if (!riffCooldown) { riffCooldown = true; addBytes(1); setTimeout(() => riffCooldown = false, 8000); }
}

let circusAnim = null;
function startCircusGame() {
  cancelAnimationFrame(circusAnim);
  const canvas = document.getElementById('circus-canvas');
  const ctx = canvas.getContext('2d');
  let playerY = 118, velY = 0, jumping = false;
  let obsX = 330, speed = 4.2, score = 0, alive = true, frame = 0;

  canvas.onpointerdown = () => { if (!jumping && alive) { velY = -10.8; jumping = true; } };

  function drawAgetha(x, y) {
    ctx.shadowColor = '#00f0ff'; ctx.shadowBlur = 8;
    ctx.fillStyle = '#2d2438'; ctx.fillRect(x + 2, y + 2, 20, 16);
    ctx.fillStyle = '#ff6b4a'; ctx.fillRect(x + 2, y + 2, 8, 6);
    ctx.fillStyle = '#3a86ff'; ctx.fillRect(x + 14, y + 2, 8, 6);
    ctx.fillStyle = '#181d2b'; ctx.fillRect(x + 5, y + 6, 14, 11);
    ctx.fillStyle = '#00f0ff'; ctx.fillRect(x + 7, y + 10, 4, 3); ctx.fillRect(x + 13, y + 10, 4, 3);
    ctx.fillStyle = '#141722'; ctx.fillRect(x + 4, y + 18, 16, 12);
    ctx.strokeStyle = '#ff4d94'; ctx.lineWidth = 1.5; ctx.strokeRect(x + 4, y + 18, 16, 12);
    const step = Math.floor(frame / 5) % 2 === 0 ? 0 : 3;
    ctx.fillStyle = '#e8ecf4'; ctx.fillRect(x + 6, y + 30, 4, 6 - step); ctx.fillRect(x + 14, y + 30, 4, 3 + step);
    ctx.shadowBlur = 0;
  }

  function drawMissCircle(x) {
    const y = 106;
    ctx.shadowColor = '#ff2a55'; ctx.shadowBlur = 8;
    ctx.fillStyle = '#090a0f'; ctx.fillRect(x + 4, y + 4, 20, 44);
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 6); ctx.lineTo(x + 1, y - 8); ctx.lineTo(x + 11, y + 4);
    ctx.moveTo(x + 18, y + 6); ctx.lineTo(x + 25, y - 8); ctx.lineTo(x + 15, y + 4);
    ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 7, y + 8, 12, 11);
    ctx.fillStyle = '#ff2a55'; ctx.fillRect(x + 8, y + 12, 4, 3);
    ctx.fillStyle = '#141722'; ctx.fillRect(x + 6, y + 20, 14, 22);
    ctx.fillStyle = '#cfd8dc'; ctx.beginPath(); ctx.moveTo(x + 8, y + 24); ctx.lineTo(x - 14, y + 46); ctx.lineTo(x + 4, y + 32); ctx.fill();
    ctx.fillStyle = '#ff2a55'; ctx.fillRect(x - 15, y + 44, 4, 4);
    ctx.shadowBlur = 0;
  }

  function loop() {
    if (!alive) return;
    frame++;
    ctx.fillStyle = '#050608'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#262d40'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 154); ctx.lineTo(canvas.width, 154); ctx.stroke();

    playerY += velY; velY += 0.55;
    if (playerY >= 118) { playerY = 118; velY = 0; jumping = false; }
    drawAgetha(36, playerY);

    obsX -= speed;
    if (obsX < -28) {
      obsX = 320 + Math.random() * 90;
      score++; speed += 0.16;
      document.getElementById('c-score').textContent = score;
      addBytes(2);
    }
    drawMissCircle(obsX);

    if (obsX - 10 < 56 && obsX + 20 > 38 && playerY + 34 > 112) {
      alive = false; triggerGlitch(true);
      ctx.fillStyle = '#ff2a55'; ctx.font = 'bold 13px Courier New';
      ctx.fillText('ПОЙМАЛА! Мисс Циркуль довольна...', 18, 70);
      return;
    }
    circusAnim = requestAnimationFrame(loop);
  }
  loop();
}

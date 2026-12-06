(function (global) {
  "use strict";

  const ACH_KEY = "chess-achievements";
  const RATING_KEY = "chess-local-rating";
  const SEASON_KEY = "chess-season";
  const VOICE_KEY = "chess-voice-on";

  const ACHIEVEMENTS = [
    { id: "first_win", title: "Первая победа", desc: "Выиграй любую партию" },
    { id: "fork", title: "Мастер вилок", desc: "Поставь вилку в партии" },
    { id: "scholar", title: "Детский мат", desc: "Поставь или отрази детский мат" },
    { id: "magnus", title: "Против Магнуса", desc: "Сыграй с уровнем 8" },
    { id: "network", title: "По сети", desc: "Сыграй онлайн-партию" },
    { id: "daily", title: "Челендж дня", desc: "Пройди ежедневный челлендж" },
    { id: "hintless", title: "Без подсказок", desc: "Выиграй партию без подсказки" },
    { id: "styles", title: "Модник", desc: "Смени стиль фигур" },
    { id: "mate1", title: "Мат в 1", desc: "Реши пазл «мат в один ход»" },
    { id: "boss_snow", title: "Таяние", desc: "Победи Снеговика" },
    { id: "boss_nut", title: "Щелчок", desc: "Победи Щелкунчика" },
    { id: "boss_frost", title: "Морозный чемпион", desc: "Победи Деда Мороза" },
    { id: "combo3", title: "Комбо x3", desc: "Возьми 3 фигуры подряд" },
    { id: "streak3", title: "В ударе", desc: "Выиграй 3 партии подряд" },
    { id: "level5", title: "Ученик", desc: "Достигни 5 уровня" },
    { id: "level10", title: "Мастер ёлки", desc: "Достигни 10 уровня" },
    { id: "campaign", title: "Сказка пройдена", desc: "Пройди всю кампанию" },
    { id: "arcade50", title: "Аркадный герой", desc: "Набери 50 очков в аркаде" },
    { id: "wheel", title: "Счастливчик", desc: "Крутани колесо удачи" },
    { id: "chaos", title: "Хаос принят", desc: "Выиграй партию в хаос-режиме" },
    { id: "memory", title: "Карточная память", desc: "Пройди мини-игру «Найди пару»" },
    { id: "loot", title: "Сундучный маг", desc: "Открой 3 сундука" },
  ];

  const XP_KEY = "chess-xp";
  const CAMPAIGN_KEY = "chess-campaign";
  const WHEEL_KEY = "chess-wheel-day";
  const PET_KEY = "chess-pet";
  const ARCADE_KEY = "chess-arcade-best";

  const CAMPAIGN = [
    { id: "c1", title: "Первый снег", blurb: "Бот ур. 1 — разминка", type: "bot", level: 1, xp: 35 },
    { id: "c2", title: "Урок мата", blurb: "Реши мат в 1 ход", type: "mate", xp: 45 },
    { id: "c3", title: "Снеговик", blurb: "Победи босса-снеговика", type: "boss", bossId: "snowman", xp: 70 },
    { id: "c4", title: "Вилка", blurb: "Найди вилку в пазле", type: "fork", xp: 50 },
    { id: "c5", title: "Щелкунчик", blurb: "Строгий босс ур. 4", type: "boss", bossId: "nutcracker", xp: 90 },
    { id: "c6", title: "Шторм", blurb: "Бот ур. 5 без подсказок духа", type: "bot", level: 5, xp: 80 },
    { id: "c7", title: "Дед Мороз", blurb: "Финальный босс сказки", type: "boss", bossId: "frost", xp: 120 },
    { id: "c8", title: "Эпилог", blurb: "Победа над ботом ур. 6", type: "bot", level: 6, xp: 100 },
  ];

  const WHEEL_PRIZES = [
    { id: "xp30", label: "+30 XP", kind: "xp", amount: 30 },
    { id: "xp60", label: "+60 XP", kind: "xp", amount: 60 },
    { id: "xp100", label: "+100 XP", kind: "xp", amount: 100 },
    { id: "treat", label: "Лакомство питомцу", kind: "treat", amount: 1 },
    { id: "powers", label: "Все суперсилы заново", kind: "powers", amount: 1 },
    { id: "xp40", label: "+40 XP", kind: "xp", amount: 40 },
  ];

  const PETS = [
    { id: "fox", emoji: "🦊", title: "Снежный лис" },
    { id: "owl", emoji: "🦉", title: "Мудрая сова" },
    { id: "dragon", emoji: "🐲", title: "Ёлочный дракончик" },
  ];

  const BOSSES = [
    {
      id: "snowman",
      name: "Снеговик",
      emoji: "⛄",
      level: 2,
      blurb: "Мягкий босс для разминки. Любит пешки и шутки про морковку.",
      intro: "Хо-хо! Сразимся на льду? Я не таю… почти.",
      taunt: "Холодно? Это я так хожу!",
      winLine: "Ой, растаял! Ты круче морковки.",
      loseLine: "Снежный нокаут! Ещё разок?",
      ach: "boss_snow",
      accent: "#7dd3fc",
    },
    {
      id: "nutcracker",
      name: "Щелкунчик",
      emoji: "🪙",
      level: 4,
      blurb: "Строгий солдат. Ценит порядок и внезапные шахи.",
      intro: "Смирно! Шахматная стража не прощает зевок.",
      taunt: "Щёлк! Твоя фигура под ударом.",
      winLine: "Достойно. Стража склоняет шпагу.",
      loseLine: "Дисциплина победила. Тренируйся!",
      ach: "boss_nut",
      accent: "#fbbf24",
    },
    {
      id: "frost",
      name: "Дед Мороз",
      emoji: "🎅",
      level: 7,
      blurb: "Финальный босс праздника. Почти как Магнус в валенках.",
      intro: "С Новым годом! Подарков не будет — только мат.",
      taunt: "Мешок полный ходов. Успеешь ответить?",
      winLine: "Вот это подарок! Ты — чемпион ёлки.",
      loseLine: "Мороз крепчает… Попробуй ещё!",
      ach: "boss_frost",
      accent: "#f87171",
    },
  ];

  const POWERUPS = [
    {
      id: "freeze",
      title: "Заморозка",
      emoji: "❄️",
      help: "Следующий ход бота — слабый и очень медленный",
    },
    {
      id: "golden",
      title: "Золотой ход",
      emoji: "✨",
      help: "Сыграть лучший ход за тебя один раз",
    },
    {
      id: "fanfare",
      title: "Салют",
      emoji: "🎆",
      help: "Праздничный взрыв и подбадривание",
    },
  ];

  const STREAK_KEY = "chess-win-streak";
  const QUEST_KEY = "chess-daily-quest";

  const TIME_CONTROLS = [
    { id: "off", label: "Без часов", base: 0, inc: 0 },
    { id: "5+0", label: "5+0", base: 300, inc: 0 },
    { id: "10+5", label: "10+5", base: 600, inc: 5 },
  ];

  // goodTo — клетка, куда нужно пойти (r=0 сверху = 8-я горизонталь).
  const MATE_IN_ONE = [
    {
      id: "m1",
      fen: "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
      goal: "Мат в 1 ход ладьёй на 8-ю.",
      goodTo: [{ r: 0, c: 4 }],
    },
    {
      id: "m2",
      fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1",
      goal: "Детский мат: ударь ферзём на f7.",
      goodTo: [{ r: 1, c: 5 }],
    },
    {
      id: "m3",
      fen: "2r3k1/5ppp/8/8/8/8/5PPP/1R4K1 w - - 0 1",
      goal: "Мат в 1: ладья на 8-ю горизонталь.",
      goodTo: [{ r: 0, c: 1 }],
    },
    {
      id: "m4",
      fen: "6k1/6P1/6K1/8/8/8/8/8 w - - 0 1",
      goal: "Мат превращением пешки (в ферзя или ладью).",
      goodTo: [{ r: 0, c: 6 }],
    },
    {
      id: "m5",
      fen: "7k/6pp/8/8/8/8/6PP/3Q2K1 w - - 0 1",
      goal: "Мат ферзём на d8.",
      goodTo: [{ r: 0, c: 3 }],
    },
    {
      id: "m6",
      fen: "5k2/8/5K2/8/8/8/8/7R w - - 0 1",
      goal: "Мат ладьёй на краю доски.",
      goodTo: [{ r: 0, c: 7 }],
    },
    {
      id: "m7",
      fen: "6k1/3R1ppp/8/8/8/8/5PPP/6K1 w - - 0 1",
      goal: "Мат ладьёй на 8-й горизонтали.",
      goodTo: [{ r: 0, c: 3 }],
    },
    {
      id: "m8",
      fen: "2k5/2P5/2K5/8/8/8/8/8 w - - 0 1",
      goal: "Мат превращением пешки на c8.",
      goodTo: [{ r: 0, c: 2 }],
    },
    {
      id: "m9",
      fen: "4k3/8/4K3/8/8/8/8/4R3 w - - 0 1",
      goal: "Мат ладьёй: отрежь короля на краю.",
      goodTo: [{ r: 0, c: 4 }],
    },
    {
      id: "m10",
      fen: "6k1/5ppp/8/8/8/8/5PPP/4Q1K1 w - - 0 1",
      goal: "Мат ферзём на e8.",
      goodTo: [{ r: 0, c: 4 }],
    },
  ];

  const PIECE_CARDS = [
    { id: "k", title: "Король", text: "Ходит на 1 клетку в любую сторону. Самая важная фигура — её нельзя отдавать." },
    { id: "q", title: "Ферзь", text: "Ходит как ладья и слон вместе — далеко по линиям и диагоналям." },
    { id: "r", title: "Ладья", text: "Ходит по вертикали и горизонтали на любое число клеток." },
    { id: "b", title: "Слон", text: "Ходит только по диагонали. Остаётся на клетках одного цвета." },
    { id: "n", title: "Конь", text: "Прыгает буквой Г: 2 клетки прямо и 1 вбок. Перепрыгивает фигуры." },
    { id: "p", title: "Пешка", text: "Вперёд на 1 (сначала можно на 2). Бьёт по диагонали. На краю превращается." },
  ];

  const FORK_PUZZLES = [
    {
      id: "fork1",
      fen: "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 1",
      goal: "Найди сильный удар ферзём (цель — давление / детский мат).",
      goodTo: [{ r: 1, c: 5 }],
    },
    {
      id: "fork2",
      fen: "rnbqkbnr/ppp2ppp/8/3pp3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 1",
      goal: "Конём ударь так, чтобы бить две цели (вилка).",
      goodTo: [{ r: 4, c: 4 }, { r: 5, c: 2 }],
    },
  ];

  const SEASONS = [
    { id: "newyear", label: "Новый год", bodyClass: "" },
    { id: "classic", label: "Обычный", bodyClass: "season-classic" },
    { id: "halloween", label: "Хэллоуин", bodyClass: "season-halloween" },
    { id: "summer", label: "Лето", bodyClass: "season-summer" },
  ];

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getAchievements() {
    return loadJson(ACH_KEY, {});
  }

  function unlockAchievement(id) {
    const map = getAchievements();
    if (map[id]) return null;
    map[id] = Date.now();
    saveJson(ACH_KEY, map);
    const meta = ACHIEVEMENTS.find((a) => a.id === id);
    return meta || { id, title: id, desc: "" };
  }

  function listAchievements() {
    const map = getAchievements();
    return ACHIEVEMENTS.map((a) => ({
      ...a,
      unlocked: Boolean(map[a.id]),
      at: map[a.id] || null,
    }));
  }

  function getRating() {
    const r = loadJson(RATING_KEY, { wins: 0, losses: 0, draws: 0, name: "Игрок", elo: 1000 });
    if (typeof r.elo !== "number") r.elo = 1000 + r.wins * 12 - r.losses * 10 + r.draws;
    return r;
  }

  function bumpRating(result) {
    const r = getRating();
    if (result === "win") {
      r.wins += 1;
      r.elo += 14;
    } else if (result === "loss") {
      r.losses += 1;
      r.elo = Math.max(100, r.elo - 10);
    } else {
      r.draws += 1;
      r.elo += 2;
    }
    saveJson(RATING_KEY, r);
    return r;
  }

  function setRatingName(name) {
    const r = getRating();
    r.name = String(name || "Игрок").slice(0, 20);
    saveJson(RATING_KEY, r);
    return r;
  }

  function daySeed() {
    const d = new Date();
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }

  function getDailyChallenge() {
    const seed = daySeed();
    const level = 1 + (seed % 6);
    return {
      seed,
      level,
      side: "w",
      title: "Челлендж дня",
      blurb: "Сыграй с ботом уровня " + level + " и постарайся победить.",
    };
  }

  function getStreak() {
    const data = loadJson(STREAK_KEY, { n: 0, best: 0 });
    return data;
  }

  function bumpStreak(won) {
    const data = getStreak();
    if (won) {
      data.n += 1;
      if (data.n > data.best) data.best = data.n;
    } else {
      data.n = 0;
    }
    saveJson(STREAK_KEY, data);
    return data;
  }

  function questCatalog() {
    return [
      { id: "win_any", title: "Победи в партии", target: 1, event: "win" },
      { id: "win2", title: "Выиграй 2 партии", target: 2, event: "win" },
      { id: "boss", title: "Победи босса", target: 1, event: "boss" },
      { id: "mate", title: "Реши «мат в 1»", target: 1, event: "mate" },
      { id: "combo", title: "Комбо взятий x2", target: 1, event: "combo" },
      { id: "arcade", title: "Сыграй в аркаду", target: 1, event: "arcade" },
      { id: "campaign", title: "Пройди этап кампании", target: 1, event: "campaign" },
    ];
  }

  function getDailyQuests() {
    const seed = daySeed();
    const catalog = questCatalog();
    const picks = [];
    for (let i = 0; i < 3; i++) {
      picks.push(catalog[(seed + i * 3) % catalog.length]);
    }
    const stored = loadJson(QUEST_KEY, { seed: 0, items: {} });
    const items = stored.seed === seed ? stored.items || {} : {};
    return picks.map((q) => {
      const st = items[q.id] || { progress: 0, done: false };
      return {
        ...q,
        seed,
        progress: st.progress || 0,
        done: Boolean(st.done),
      };
    });
  }

  function getDailyQuest() {
    return getDailyQuests()[0];
  }

  function progressDailyQuest(eventId) {
    const seed = daySeed();
    const list = getDailyQuests();
    const stored = loadJson(QUEST_KEY, { seed: 0, items: {} });
    const items = stored.seed === seed ? { ...(stored.items || {}) } : {};
    let changed = null;
    list.forEach((q) => {
      if (q.event !== eventId || q.done) return;
      const prev = (items[q.id] && items[q.id].progress) || 0;
      const progress = Math.min(q.target, prev + 1);
      const done = progress >= q.target;
      items[q.id] = { progress, done };
      changed = { ...q, progress, done };
    });
    saveJson(QUEST_KEY, { seed, items });
    return changed;
  }

  function xpToLevel(xp) {
    let level = 1;
    let need = 80;
    let left = Math.max(0, xp || 0);
    while (left >= need && level < 99) {
      left -= need;
      level += 1;
      need = 70 + level * 25;
    }
    return { level, into: left, need, xp: xp || 0 };
  }

  function getProgress() {
    const raw = loadJson(XP_KEY, { xp: 0 });
    return xpToLevel(raw.xp || 0);
  }

  function addXp(amount) {
    const raw = loadJson(XP_KEY, { xp: 0 });
    const before = xpToLevel(raw.xp || 0);
    raw.xp = (raw.xp || 0) + Math.max(0, amount || 0);
    saveJson(XP_KEY, raw);
    const after = xpToLevel(raw.xp);
    return {
      ...after,
      gained: amount || 0,
      leveled: after.level > before.level,
      fromLevel: before.level,
    };
  }

  function getCampaignState() {
    return loadJson(CAMPAIGN_KEY, { cleared: {} });
  }

  function listCampaign() {
    const st = getCampaignState();
    return CAMPAIGN.map((stage, index) => {
      const cleared = Boolean(st.cleared[stage.id]);
      const prevOk = index === 0 || Boolean(st.cleared[CAMPAIGN[index - 1].id]);
      return { ...stage, cleared, locked: !prevOk && !cleared };
    });
  }

  function clearCampaignStage(id) {
    const st = getCampaignState();
    st.cleared[id] = true;
    saveJson(CAMPAIGN_KEY, st);
    const allDone = CAMPAIGN.every((s) => st.cleared[s.id]);
    return { id, allDone, stages: listCampaign() };
  }

  function canSpinWheel() {
    const st = loadJson(WHEEL_KEY, { day: 0 });
    return st.day !== daySeed();
  }

  function spinWheel() {
    if (!canSpinWheel()) return null;
    const prize = WHEEL_PRIZES[Math.floor(Math.random() * WHEEL_PRIZES.length)];
    saveJson(WHEEL_KEY, { day: daySeed(), prize: prize.id });
    let xpResult = null;
    if (prize.kind === "xp") xpResult = addXp(prize.amount);
    if (prize.kind === "treat") feedPet(1);
    return { prize, xpResult };
  }

  function getPet() {
    const raw = loadJson(PET_KEY, {
      id: "fox",
      name: "Снежок",
      happiness: 40,
      treats: 0,
    });
    const meta = PETS.find((p) => p.id === raw.id) || PETS[0];
    const mood =
      raw.happiness >= 80
        ? "в восторге"
        : raw.happiness >= 50
          ? "доволен"
          : raw.happiness >= 25
            ? "скучает"
            : "голоден";
    return { ...raw, emoji: meta.emoji, title: meta.title, mood };
  }

  function feedPet(n) {
    const pet = getPet();
    pet.treats = (pet.treats || 0) + (n || 0);
    pet.happiness = Math.min(100, (pet.happiness || 0) + 12 * (n || 0));
    saveJson(PET_KEY, {
      id: pet.id,
      name: pet.name,
      happiness: pet.happiness,
      treats: pet.treats,
    });
    return getPet();
  }

  function patPet() {
    const pet = getPet();
    if ((pet.treats || 0) > 0) {
      pet.treats -= 1;
      pet.happiness = Math.min(100, (pet.happiness || 0) + 20);
    } else {
      pet.happiness = Math.min(100, (pet.happiness || 0) + 5);
    }
    saveJson(PET_KEY, {
      id: pet.id,
      name: pet.name,
      happiness: pet.happiness,
      treats: pet.treats || 0,
    });
    return getPet();
  }

  function petCheer(won) {
    const pet = getPet();
    pet.happiness = Math.max(
      0,
      Math.min(100, (pet.happiness || 0) + (won ? 8 : -6))
    );
    saveJson(PET_KEY, {
      id: pet.id,
      name: pet.name,
      happiness: pet.happiness,
      treats: pet.treats || 0,
    });
    return getPet();
  }

  function setPetName(name) {
    const pet = getPet();
    pet.name = String(name || pet.name).slice(0, 16);
    saveJson(PET_KEY, {
      id: pet.id,
      name: pet.name,
      happiness: pet.happiness,
      treats: pet.treats || 0,
    });
    return getPet();
  }

  function cyclePet() {
    const pet = getPet();
    const idx = PETS.findIndex((p) => p.id === pet.id);
    const next = PETS[(idx + 1) % PETS.length];
    saveJson(PET_KEY, {
      id: next.id,
      name: pet.name,
      happiness: pet.happiness,
      treats: pet.treats || 0,
    });
    return getPet();
  }

  function getArcadeBest() {
    return loadJson(ARCADE_KEY, { best: 0 }).best || 0;
  }

  function setArcadeBest(score) {
    const best = Math.max(getArcadeBest(), score || 0);
    saveJson(ARCADE_KEY, { best });
    return best;
  }

  function getBoss(id) {
    return BOSSES.find((b) => b.id === id) || BOSSES[0];
  }

  function shareText(payload) {
    const p = payload || {};
    return (
      (p.title || "Я играю в шахматы на сайте Арсения!") +
      " " +
      (p.detail || "") +
      " Заходи и брось вызов: " +
      (p.url || (typeof location !== "undefined" ? location.href : ""))
    );
  }

  function getForkPuzzle() {
    const seed = daySeed();
    return FORK_PUZZLES[seed % FORK_PUZZLES.length];
  }

  function getMatePuzzle(index) {
    const list = MATE_IN_ONE;
    if (typeof index === "number") return list[((index % list.length) + list.length) % list.length];
    return list[daySeed() % list.length];
  }

  function listMatePuzzles() {
    return MATE_IN_ONE.slice();
  }

  function getTimeControl(id) {
    return TIME_CONTROLS.find((t) => t.id === id) || TIME_CONTROLS[0];
  }

  function formatClock(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m + ":" + String(s).padStart(2, "0");
  }

  function movesToPgn(gameLog, meta) {
    const headers = [];
    const info = meta || {};
    headers.push('[Event "' + (info.event || "Партия") + '"]');
    headers.push('[Site "Арсений Chess"]');
    headers.push('[Date "' + (info.date || new Date().toISOString().slice(0, 10).replace(/-/g, ".")) + '"]');
    headers.push('[White "' + (info.white || "White") + '"]');
    headers.push('[Black "' + (info.black || "Black") + '"]');
    headers.push('[Result "' + (info.result || "*") + '"]');
    const parts = [];
    (gameLog || []).forEach((entry, i) => {
      const from = global.ChessGame
        ? ChessGame.sq(entry.from.r, entry.from.c)
        : "";
      const to = global.ChessGame ? ChessGame.sq(entry.to.r, entry.to.c) : "";
      let san = from + to;
      if (entry.promotion) san += "=" + String(entry.promotion).toUpperCase();
      if (i % 2 === 0) parts.push(Math.floor(i / 2) + 1 + ". " + san);
      else parts.push(san);
    });
    return headers.join("\n") + "\n\n" + parts.join(" ") + " " + (info.result || "*");
  }

  function getSeason() {
    return localStorage.getItem(SEASON_KEY) || "newyear";
  }

  function setSeason(id) {
    const ok = SEASONS.some((s) => s.id === id);
    localStorage.setItem(SEASON_KEY, ok ? id : "newyear");
    return getSeason();
  }

  function getSeasonTheme() {
    const id = getSeason();
    return SEASONS.find((s) => s.id === id) || SEASONS[0];
  }

  let voiceOn = localStorage.getItem(VOICE_KEY) === "1";

  function setVoiceOn(on) {
    voiceOn = Boolean(on);
    localStorage.setItem(VOICE_KEY, voiceOn ? "1" : "0");
    return voiceOn;
  }

  function isVoiceOn() {
    return voiceOn;
  }

  let cachedVoice = null;
  let voicesReady = false;

  function pickTeacherVoice() {
    if (!window.speechSynthesis) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    const ru = voices.filter((v) => /^ru\b/i.test(v.lang) || /russian|русский/i.test(v.name));
    const pool = ru.length ? ru : voices;
    const prefer = [
      /milena|irina|tanya|ksenia|oksana|katya|alena|lera/i,
      /female|женщин/i,
      /google.*ru|yandex|premium|enhanced|neural|natural/i,
    ];
    for (let i = 0; i < prefer.length; i++) {
      const found = pool.find((v) => prefer[i].test(v.name));
      if (found) return found;
    }
    return pool[0] || null;
  }

  function ensureVoices() {
    if (!window.speechSynthesis) return;
    const apply = () => {
      cachedVoice = pickTeacherVoice();
      voicesReady = Boolean(cachedVoice) || (window.speechSynthesis.getVoices() || []).length > 0;
    };
    apply();
    if (typeof window.speechSynthesis.addEventListener === "function") {
      window.speechSynthesis.addEventListener("voiceschanged", apply, { once: true });
    } else {
      window.speechSynthesis.onvoiceschanged = apply;
    }
  }

  ensureVoices();

  function speak(text) {
    if (!voiceOn || !text || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      if (!cachedVoice) cachedVoice = pickTeacherVoice();
      const u = new SpeechSynthesisUtterance(String(text).slice(0, 180));
      u.lang = "ru-RU";
      u.rate = 0.92;
      u.pitch = 1.08;
      u.volume = 0.95;
      if (cachedVoice) u.voice = cachedVoice;
      // небольшая пауза после отмены, иначе на части браузеров голос «ломается»
      setTimeout(() => {
        try {
          window.speechSynthesis.speak(u);
        } catch (_) {}
      }, 40);
    } catch (_) {}
  }

  global.ChessExtras = {
    ACHIEVEMENTS,
    PIECE_CARDS,
    FORK_PUZZLES,
    MATE_IN_ONE,
    TIME_CONTROLS,
    SEASONS,
    BOSSES,
    POWERUPS,
    CAMPAIGN,
    WHEEL_PRIZES,
    PETS,
    unlockAchievement,
    listAchievements,
    getRating,
    bumpRating,
    setRatingName,
    getDailyChallenge,
    getForkPuzzle,
    getMatePuzzle,
    listMatePuzzles,
    getTimeControl,
    formatClock,
    movesToPgn,
    getSeason,
    setSeason,
    getSeasonTheme,
    setVoiceOn,
    isVoiceOn,
    speak,
    getStreak,
    bumpStreak,
    getDailyQuest,
    getDailyQuests,
    progressDailyQuest,
    getBoss,
    shareText,
    getProgress,
    addXp,
    listCampaign,
    clearCampaignStage,
    canSpinWheel,
    spinWheel,
    getPet,
    feedPet,
    patPet,
    petCheer,
    setPetName,
    cyclePet,
    getArcadeBest,
    setArcadeBest,
  };
})(typeof window !== "undefined" ? window : globalThis);

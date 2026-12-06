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

  function getForkPuzzle() {
    const seed = daySeed();
    return FORK_PUZZLES[seed % FORK_PUZZLES.length];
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

  function speak(text) {
    if (!voiceOn || !text || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text).slice(0, 180));
      u.lang = "ru-RU";
      u.rate = 1.05;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  global.ChessExtras = {
    ACHIEVEMENTS,
    PIECE_CARDS,
    FORK_PUZZLES,
    SEASONS,
    unlockAchievement,
    listAchievements,
    getRating,
    bumpRating,
    setRatingName,
    getDailyChallenge,
    getForkPuzzle,
    getSeason,
    setSeason,
    getSeasonTheme,
    setVoiceOn,
    isVoiceOn,
    speak,
  };
})(typeof window !== "undefined" ? window : globalThis);

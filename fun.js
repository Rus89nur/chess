(function (global) {
  "use strict";

  const LOOT_KEY = "chess-loot";
  const RANK_KEY = "chess-rank-points";

  const CHAOS_MODS = [
    {
      id: "fog",
      emoji: "🌫️",
      title: "Туман войны",
      text: "Фигуры соперника скрыты, пока не рядом и не в шахе.",
    },
    {
      id: "treasure",
      emoji: "💎",
      title: "Клад",
      text: "Встань на сверкающую клетку — бонус XP!",
    },
    {
      id: "blitz",
      emoji: "⏱️",
      title: "Блиц",
      text: "Только 2 минуты на партию.",
    },
    {
      id: "powered",
      emoji: "🔋",
      title: "Полный заряд",
      text: "Все суперсилы доступны с первого хода.",
    },
    {
      id: "xp2",
      emoji: "✨",
      title: "Двойной опыт",
      text: "Победа даёт x2 XP.",
    },
    {
      id: "jester",
      emoji: "🃏",
      title: "Шут",
      text: "Соперник подшучивает, а ход иногда слабее.",
    },
  ];

  const TITLES = [
    { id: "newbie", label: "Новичок ёлки", unlock: "start" },
    { id: "chaos", label: "Хаос-пилот", unlock: "chaos_win" },
    { id: "collector", label: "Коллекционер", unlock: "titles3" },
    { id: "memory", label: "Гений памяти", unlock: "memory" },
    { id: "legend", label: "Легенда двора", unlock: "rank_legend" },
    { id: "chest", label: "Охотник за сундуками", unlock: "chests5" },
  ];

  const BOARD_SKINS = [
    { id: "default", label: "Классика", className: "" },
    { id: "candy", label: "Конфетти", className: "board-skin-candy" },
    { id: "ice", label: "Лёд", className: "board-skin-ice" },
    { id: "night", label: "Ночь", className: "board-skin-night" },
    { id: "gold", label: "Золото", className: "board-skin-gold" },
  ];

  const RANKS = [
    { id: "bronze", label: "Бронза", min: 0, emoji: "🥉" },
    { id: "silver", label: "Серебро", min: 80, emoji: "🥈" },
    { id: "gold", label: "Золото", min: 180, emoji: "🥇" },
    { id: "crystal", label: "Кристалл", min: 320, emoji: "💎" },
    { id: "legend", label: "Легенда", min: 500, emoji: "👑" },
  ];

  const EVENTS = [
    { id: "xp2", title: "Снегопад XP", text: "Весь день победы дают +50% опыта", kind: "xp_bonus", value: 1.5 },
    { id: "chaos", title: "День хаоса", text: "В хаос-режиме +1 сундук к награде", kind: "chaos_chest", value: 1 },
    { id: "memory", title: "День памяти", text: "Мини-игра «Найди пару» даёт больше XP", kind: "memory_xp", value: 2 },
    { id: "pet", title: "День питомца", text: "Питомец получает двойную радость", kind: "pet", value: 2 },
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

  function daySeed() {
    const d = new Date();
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }

  function getLoot() {
    return loadJson(LOOT_KEY, {
      titles: ["newbie"],
      boards: ["default"],
      activeTitle: "newbie",
      activeBoard: "default",
      chestsOpened: 0,
      keys: 1,
    });
  }

  function saveLoot(data) {
    saveJson(LOOT_KEY, data);
    return data;
  }

  function unlockTitle(id) {
    const loot = getLoot();
    if (loot.titles.indexOf(id) >= 0) return null;
    loot.titles.push(id);
    saveLoot(loot);
    const meta = TITLES.find((t) => t.id === id);
    return meta || { id, label: id };
  }

  function unlockBoard(id) {
    const loot = getLoot();
    if (loot.boards.indexOf(id) >= 0) return null;
    loot.boards.push(id);
    saveLoot(loot);
    return BOARD_SKINS.find((b) => b.id === id) || { id, label: id };
  }

  function setActiveTitle(id) {
    const loot = getLoot();
    if (loot.titles.indexOf(id) < 0) return loot;
    loot.activeTitle = id;
    return saveLoot(loot);
  }

  function setActiveBoard(id) {
    const loot = getLoot();
    if (loot.boards.indexOf(id) < 0) return loot;
    loot.activeBoard = id;
    return saveLoot(loot);
  }

  function addChestKeys(n) {
    const loot = getLoot();
    loot.keys = Math.max(0, (loot.keys || 0) + (n || 0));
    return saveLoot(loot);
  }

  function openChest() {
    const loot = getLoot();
    if ((loot.keys || 0) < 1) return { ok: false, reason: "no_key" };
    loot.keys -= 1;
    loot.chestsOpened = (loot.chestsOpened || 0) + 1;
    const roll = Math.random();
    let reward;
    if (roll < 0.35) {
      const locked = TITLES.filter((t) => loot.titles.indexOf(t.id) < 0 && t.unlock !== "start");
      if (locked.length) {
        const pick = locked[Math.floor(Math.random() * locked.length)];
        loot.titles.push(pick.id);
        reward = { kind: "title", item: pick };
      }
    }
    if (!reward && roll < 0.7) {
      const locked = BOARD_SKINS.filter((b) => loot.boards.indexOf(b.id) < 0);
      if (locked.length) {
        const pick = locked[Math.floor(Math.random() * locked.length)];
        loot.boards.push(pick.id);
        reward = { kind: "board", item: pick };
      }
    }
    if (!reward) {
      reward = { kind: "xp", amount: 25 + Math.floor(Math.random() * 40) };
    }
    saveLoot(loot);
    if (loot.titles.length >= 3) unlockTitle("collector");
    if (loot.chestsOpened >= 5) unlockTitle("chest");
    return { ok: true, reward, loot: getLoot() };
  }

  function rollChaosMods(count) {
    const pool = CHAOS_MODS.slice();
    const out = [];
    const n = Math.max(1, Math.min(count || 2, pool.length));
    for (let i = 0; i < n; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      out.push(pool.splice(idx, 1)[0]);
    }
    return out;
  }

  function pickTreasureSquare() {
    // avoid edges a bit: ranks 2-5 files b-g in 0-index => r 2..5, c 1..6
    return {
      r: 2 + Math.floor(Math.random() * 4),
      c: 1 + Math.floor(Math.random() * 6),
    };
  }

  function getRankPoints() {
    return loadJson(RANK_KEY, { pts: 0 }).pts || 0;
  }

  function bumpRankPoints(delta) {
    const pts = Math.max(0, getRankPoints() + (delta || 0));
    saveJson(RANK_KEY, { pts });
    const rank = getRank();
    if (rank.id === "legend") unlockTitle("legend");
    return rank;
  }

  function getRank() {
    const pts = getRankPoints();
    let current = RANKS[0];
    for (let i = 0; i < RANKS.length; i++) {
      if (pts >= RANKS[i].min) current = RANKS[i];
    }
    const next = RANKS.find((r) => r.min > pts) || null;
    return {
      ...current,
      pts,
      nextLabel: next ? next.label : null,
      nextAt: next ? next.min : null,
    };
  }

  function getDailyEvent() {
    const seed = daySeed();
    return EVENTS[seed % EVENTS.length];
  }

  function memoryDeck() {
    const faces = ["♔", "♕", "♖", "♗", "♘", "♙", "♚", "♛"];
    const pick = faces.slice(0, 6);
    const cards = pick.concat(pick).map((face, i) => ({
      id: i + "-" + face,
      face,
      key: face,
    }));
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = cards[i];
      cards[i] = cards[j];
      cards[j] = tmp;
    }
    return cards;
  }

  global.ChessFun = {
    CHAOS_MODS,
    TITLES,
    BOARD_SKINS,
    RANKS,
    rollChaosMods,
    pickTreasureSquare,
    getLoot,
    unlockTitle,
    unlockBoard,
    setActiveTitle,
    setActiveBoard,
    addChestKeys,
    openChest,
    getRank,
    bumpRankPoints,
    getDailyEvent,
    memoryDeck,
  };
})(typeof window !== "undefined" ? window : globalThis);

(function (global) {
  "use strict";

  const ACCOUNTS_KEY = "chess-accounts-v1";
  const SESSION_KEY = "chess-session-email";

  function normalizeEmail(email) {
    return String(email || "")
      .trim()
      .toLowerCase();
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  async function hashPassword(password, salt) {
    const data = new TextEncoder().encode(salt + "::" + password);
    const buf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  function loadAll() {
    try {
      const raw = localStorage.getItem(ACCOUNTS_KEY);
      const data = raw ? JSON.parse(raw) : {};
      return data && typeof data === "object" ? data : {};
    } catch (_) {
      return {};
    }
  }

  function saveAll(all) {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(all));
  }

  function defaultProgress() {
    return {
      wins: 0,
      losses: 0,
      draws: 0,
      firstWinCelebrated: false,
      pieceStyle: null,
      difficulty: null,
    };
  }

  function getSessionEmail() {
    return localStorage.getItem(SESSION_KEY) || "";
  }

  function setSessionEmail(email) {
    if (email) localStorage.setItem(SESSION_KEY, email);
    else localStorage.removeItem(SESSION_KEY);
  }

  function currentUser() {
    const email = getSessionEmail();
    if (!email) return null;
    const all = loadAll();
    const acc = all[email];
    if (!acc) {
      setSessionEmail("");
      return null;
    }
    return {
      email: acc.email,
      progress: { ...defaultProgress(), ...(acc.progress || {}) },
    };
  }

  async function register(email, password) {
    const normalized = normalizeEmail(email);
    if (!isValidEmail(normalized)) {
      throw new Error("Введите корректную почту");
    }
    if (String(password || "").length < 4) {
      throw new Error("Пароль не короче 4 символов");
    }
    const all = loadAll();
    if (all[normalized]) {
      throw new Error("Такой аккаунт уже есть — войдите");
    }
    const salt = crypto.getRandomValues(new Uint32Array(2)).join("-");
    const passHash = await hashPassword(password, salt);
    all[normalized] = {
      email: normalized,
      salt,
      passHash,
      progress: defaultProgress(),
      createdAt: Date.now(),
    };
    saveAll(all);
    setSessionEmail(normalized);
    return currentUser();
  }

  async function login(email, password) {
    const normalized = normalizeEmail(email);
    const all = loadAll();
    const acc = all[normalized];
    if (!acc) throw new Error("Аккаунт не найден");
    const passHash = await hashPassword(password, acc.salt);
    if (passHash !== acc.passHash) throw new Error("Неверный пароль");
    setSessionEmail(normalized);
    return currentUser();
  }

  function logout() {
    setSessionEmail("");
  }

  function updateProgress(patch) {
    const email = getSessionEmail();
    if (!email) return null;
    const all = loadAll();
    const acc = all[email];
    if (!acc) return null;
    acc.progress = {
      ...defaultProgress(),
      ...(acc.progress || {}),
      ...patch,
    };
    all[email] = acc;
    saveAll(all);
    return currentUser();
  }

  function recordWin() {
    const user = currentUser();
    if (!user) return { user: null, firstWin: false };
    const wins = (user.progress.wins || 0) + 1;
    const firstWin = !user.progress.firstWinCelebrated;
    const updated = updateProgress({
      wins,
      firstWinCelebrated: true,
    });
    return { user: updated, firstWin };
  }

  function recordLoss() {
    const user = currentUser();
    if (!user) return null;
    return updateProgress({ losses: (user.progress.losses || 0) + 1 });
  }

  function recordDraw() {
    const user = currentUser();
    if (!user) return null;
    return updateProgress({ draws: (user.progress.draws || 0) + 1 });
  }

  global.ChessAccounts = {
    currentUser,
    register,
    login,
    logout,
    updateProgress,
    recordWin,
    recordLoss,
    recordDraw,
    isValidEmail,
  };
})(typeof window !== "undefined" ? window : globalThis);

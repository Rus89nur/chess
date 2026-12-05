(function (global) {
  "use strict";

  const ACCOUNTS_KEY = "chess-accounts-v1";
  const SESSION_KEY = "chess-session-email";
  const PENDING_KEY = "chess-pending-register";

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

  function makeCode() {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  function emailConfig() {
    return global.CHESS_EMAIL || {};
  }

  function emailConfigured() {
    const cfg = emailConfig();
    return Boolean(cfg.publicKey && cfg.serviceId && cfg.templateId);
  }

  async function sendCodeEmail(email, code) {
    const cfg = emailConfig();
    if (!emailConfigured()) {
      throw new Error(
        "Почта не настроена. Откройте email-config.js и вставьте ключи EmailJS (инструкция в файле)."
      );
    }
    if (typeof emailjs === "undefined") {
      throw new Error("Библиотека EmailJS не загрузилась. Проверьте интернет.");
    }
    emailjs.init({ publicKey: cfg.publicKey });
    await emailjs.send(cfg.serviceId, cfg.templateId, {
      to_email: email,
      email: email,
      code: code,
      site: "Шахматы — Проект Арсений",
    });
  }

  async function startRegistration(email) {
    const normalized = normalizeEmail(email);
    if (!isValidEmail(normalized)) {
      throw new Error("Введите корректную почту");
    }
    const all = loadAll();
    if (all[normalized]) {
      throw new Error("Такой аккаунт уже есть — войдите");
    }
    if (!emailConfigured()) {
      throw new Error(
        "Почта не настроена. Откройте email-config.js и вставьте ключи EmailJS (инструкция в файле)."
      );
    }

    const code = makeCode();
    const salt = crypto.getRandomValues(new Uint32Array(2)).join("-");
    const codeHash = await hashPassword(code, salt);

    // Сначала отправляем письмо. Код на экран не возвращаем и не сохраняем открытым текстом.
    await sendCodeEmail(normalized, code);

    sessionStorage.setItem(
      PENDING_KEY,
      JSON.stringify({
        email: normalized,
        salt,
        codeHash,
        expiresAt: Date.now() + 15 * 60 * 1000,
        verified: false,
      })
    );

    return { email: normalized };
  }

  function getPending() {
    try {
      const raw = sessionStorage.getItem(PENDING_KEY);
      if (!raw) return null;
      const pending = JSON.parse(raw);
      if (!pending || !pending.email) return null;
      if (Date.now() > pending.expiresAt) {
        sessionStorage.removeItem(PENDING_KEY);
        return null;
      }
      return pending;
    } catch (_) {
      return null;
    }
  }

  async function verifyRegistrationCode(code) {
    const pending = getPending();
    if (!pending) {
      throw new Error("Сначала запросите код на почту");
    }
    const entered = String(code || "").trim();
    if (!/^\d{6}$/.test(entered)) {
      throw new Error("Введите 6-значный код из письма");
    }
    const codeHash = await hashPassword(entered, pending.salt);
    if (codeHash !== pending.codeHash) {
      throw new Error("Неверный код");
    }
    pending.verified = true;
    sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending));
    return { email: pending.email };
  }

  async function completeRegistration(password) {
    const pending = getPending();
    if (!pending || !pending.verified) {
      throw new Error("Сначала подтвердите код с почты");
    }
    if (String(password || "").length < 4) {
      throw new Error("Пароль не короче 4 символов");
    }
    const all = loadAll();
    if (all[pending.email]) {
      sessionStorage.removeItem(PENDING_KEY);
      throw new Error("Такой аккаунт уже есть — войдите");
    }
    const salt = crypto.getRandomValues(new Uint32Array(2)).join("-");
    const passHash = await hashPassword(password, salt);
    all[pending.email] = {
      email: pending.email,
      salt,
      passHash,
      progress: defaultProgress(),
      createdAt: Date.now(),
    };
    saveAll(all);
    sessionStorage.removeItem(PENDING_KEY);
    setSessionEmail(pending.email);
    return currentUser();
  }

  function clearPendingRegistration() {
    sessionStorage.removeItem(PENDING_KEY);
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
    startRegistration,
    verifyRegistrationCode,
    completeRegistration,
    clearPendingRegistration,
    login,
    logout,
    updateProgress,
    recordWin,
    recordLoss,
    recordDraw,
    isValidEmail,
    emailConfigured,
  };
})(typeof window !== "undefined" ? window : globalThis);

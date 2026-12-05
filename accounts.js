(function (global) {
  "use strict";

  const ACCOUNTS_KEY = "chess-accounts-v1";
  const SESSION_KEY = "chess-session-email";
  const PROFILES_KEY = "chess-known-profiles-v1";

  function normalizeEmail(email) {
    return String(email || "")
      .trim()
      .toLowerCase();
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function displayName(email) {
    const e = normalizeEmail(email);
    if (!e) return "Игрок";
    return e.split("@")[0] || e;
  }

  function peerIdForEmail(email) {
    const e = normalizeEmail(email);
    let h = 5381;
    for (let i = 0; i < e.length; i++) {
      h = (h * 33) ^ e.charCodeAt(i);
    }
    const hex = (h >>> 0).toString(16).padStart(8, "0");
    let h2 = 0;
    for (let i = 0; i < e.length; i++) {
      h2 = (h2 * 31 + e.charCodeAt(i)) >>> 0;
    }
    return "arschess-u-" + hex + h2.toString(16).padStart(8, "0");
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

  function defaultSocial() {
    return {
      matchHistory: [],
      friends: [],
      incomingRequests: [],
      outgoingRequests: [],
    };
  }

  function ensureAccountShape(acc) {
    if (!acc) return acc;
    acc.progress = { ...defaultProgress(), ...(acc.progress || {}) };
    acc.social = { ...defaultSocial(), ...(acc.social || {}) };
    acc.social.matchHistory = Array.isArray(acc.social.matchHistory)
      ? acc.social.matchHistory
      : [];
    acc.social.friends = Array.isArray(acc.social.friends) ? acc.social.friends : [];
    acc.social.incomingRequests = Array.isArray(acc.social.incomingRequests)
      ? acc.social.incomingRequests
      : [];
    acc.social.outgoingRequests = Array.isArray(acc.social.outgoingRequests)
      ? acc.social.outgoingRequests
      : [];
    return acc;
  }

  function getSessionEmail() {
    return localStorage.getItem(SESSION_KEY) || "";
  }

  function setSessionEmail(email) {
    if (email) localStorage.setItem(SESSION_KEY, email);
    else localStorage.removeItem(SESSION_KEY);
  }

  function loadKnownProfiles() {
    try {
      const raw = localStorage.getItem(PROFILES_KEY);
      const data = raw ? JSON.parse(raw) : {};
      return data && typeof data === "object" ? data : {};
    } catch (_) {
      return {};
    }
  }

  function saveKnownProfiles(map) {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(map));
  }

  function rememberProfile(profile) {
    if (!profile || !profile.email) return;
    const email = normalizeEmail(profile.email);
    if (!isValidEmail(email)) return;
    const map = loadKnownProfiles();
    map[email] = {
      email,
      wins: Number(profile.wins) || 0,
      losses: Number(profile.losses) || 0,
      draws: Number(profile.draws) || 0,
      updatedAt: Date.now(),
    };
    saveKnownProfiles(map);
  }

  function getKnownProfile(email) {
    const map = loadKnownProfiles();
    return map[normalizeEmail(email)] || null;
  }

  function publicSnapshot(user) {
    if (!user) return null;
    return {
      email: user.email,
      wins: user.progress.wins || 0,
      losses: user.progress.losses || 0,
      draws: user.progress.draws || 0,
    };
  }

  function currentUser() {
    const email = getSessionEmail();
    if (!email) return null;
    const all = loadAll();
    const acc = ensureAccountShape(all[email]);
    if (!acc) {
      setSessionEmail("");
      return null;
    }
    all[email] = acc;
    saveAll(all);
    return {
      email: acc.email,
      progress: { ...defaultProgress(), ...(acc.progress || {}) },
      social: { ...defaultSocial(), ...(acc.social || {}) },
    };
  }

  function mutateCurrent(mutator) {
    const email = getSessionEmail();
    if (!email) return null;
    const all = loadAll();
    const acc = ensureAccountShape(all[email]);
    if (!acc) return null;
    mutator(acc);
    all[email] = acc;
    saveAll(all);
    return currentUser();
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
    all[normalized] = ensureAccountShape({
      email: normalized,
      salt,
      passHash,
      progress: defaultProgress(),
      social: defaultSocial(),
      createdAt: Date.now(),
    });
    saveAll(all);
    setSessionEmail(normalized);
    return currentUser();
  }

  async function login(email, password) {
    const normalized = normalizeEmail(email);
    const all = loadAll();
    const acc = ensureAccountShape(all[normalized]);
    if (!acc) throw new Error("Аккаунт не найден");
    const passHash = await hashPassword(password, acc.salt);
    if (passHash !== acc.passHash) throw new Error("Неверный пароль");
    all[normalized] = acc;
    saveAll(all);
    setSessionEmail(normalized);
    return currentUser();
  }

  function logout() {
    setSessionEmail("");
  }

  function updateProgress(patch) {
    return mutateCurrent((acc) => {
      acc.progress = {
        ...defaultProgress(),
        ...(acc.progress || {}),
        ...patch,
      };
    });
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

  function recordMatch(entry) {
    const opponentEmail = normalizeEmail(entry && entry.opponentEmail);
    if (!opponentEmail) return currentUser();
    return mutateCurrent((acc) => {
      const item = {
        id: String(Date.now()) + "-" + Math.random().toString(16).slice(2, 8),
        at: Date.now(),
        opponentEmail,
        result: entry.result || "draw",
        mode: entry.mode || "network",
      };
      acc.social.matchHistory = [item, ...acc.social.matchHistory].slice(0, 50);
    });
  }

  function getMatchHistory() {
    const user = currentUser();
    return user ? user.social.matchHistory.slice() : [];
  }

  function getFriends() {
    const user = currentUser();
    return user ? user.social.friends.slice() : [];
  }

  function getIncomingRequests() {
    const user = currentUser();
    return user ? user.social.incomingRequests.slice() : [];
  }

  function getOutgoingRequests() {
    const user = currentUser();
    return user ? user.social.outgoingRequests.slice() : [];
  }

  function friendStatus(email) {
    const user = currentUser();
    const target = normalizeEmail(email);
    if (!user || !target) return "none";
    if (user.email === target) return "self";
    if (user.social.friends.includes(target)) return "friends";
    if (user.social.incomingRequests.some((r) => r.from === target)) {
      return "incoming";
    }
    if (user.social.outgoingRequests.some((r) => r.to === target && r.status === "pending")) {
      return "outgoing";
    }
    return "none";
  }

  function addOutgoingRequest(toEmail) {
    const to = normalizeEmail(toEmail);
    const user = currentUser();
    if (!user) throw new Error("Войдите в аккаунт");
    if (!isValidEmail(to)) throw new Error("Некорректная почта");
    if (to === user.email) throw new Error("Нельзя добавить себя");
    const status = friendStatus(to);
    if (status === "friends") throw new Error("Вы уже друзья");
    if (status === "outgoing") throw new Error("Запрос уже отправлен");
    if (status === "incoming") throw new Error("У вас уже есть входящий запрос — примите его");
    mutateCurrent((acc) => {
      acc.social.outgoingRequests = [
        { to, at: Date.now(), status: "pending" },
        ...acc.social.outgoingRequests.filter((r) => r.to !== to),
      ];
    });
    return currentUser();
  }

  function receiveIncomingRequest(fromEmail) {
    const from = normalizeEmail(fromEmail);
    const user = currentUser();
    if (!user || !isValidEmail(from) || from === user.email) return currentUser();
    if (user.social.friends.includes(from)) return currentUser();
    mutateCurrent((acc) => {
      const exists = acc.social.incomingRequests.some((r) => r.from === from);
      if (!exists) {
        acc.social.incomingRequests = [
          { from, at: Date.now() },
          ...acc.social.incomingRequests,
        ];
      }
      acc.social.outgoingRequests = acc.social.outgoingRequests.filter(
        (r) => !(r.to === from && r.status === "pending")
      );
    });
    return currentUser();
  }

  function acceptFriendRequest(fromEmail) {
    const from = normalizeEmail(fromEmail);
    const user = currentUser();
    if (!user) throw new Error("Войдите в аккаунт");
    if (!user.social.incomingRequests.some((r) => r.from === from)) {
      throw new Error("Запрос не найден");
    }
    mutateCurrent((acc) => {
      acc.social.incomingRequests = acc.social.incomingRequests.filter(
        (r) => r.from !== from
      );
      if (!acc.social.friends.includes(from)) {
        acc.social.friends = [from, ...acc.social.friends];
      }
      acc.social.outgoingRequests = acc.social.outgoingRequests.filter(
        (r) => r.to !== from
      );
    });
    return currentUser();
  }

  function rejectFriendRequest(fromEmail) {
    const from = normalizeEmail(fromEmail);
    return mutateCurrent((acc) => {
      acc.social.incomingRequests = acc.social.incomingRequests.filter(
        (r) => r.from !== from
      );
    });
  }

  function markOutgoingAccepted(toEmail) {
    const to = normalizeEmail(toEmail);
    return mutateCurrent((acc) => {
      acc.social.outgoingRequests = acc.social.outgoingRequests.filter(
        (r) => r.to !== to
      );
      if (!acc.social.friends.includes(to)) {
        acc.social.friends = [to, ...acc.social.friends];
      }
    });
  }

  function removeOutgoingRequest(toEmail) {
    const to = normalizeEmail(toEmail);
    return mutateCurrent((acc) => {
      acc.social.outgoingRequests = acc.social.outgoingRequests.filter(
        (r) => r.to !== to
      );
    });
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
    recordMatch,
    getMatchHistory,
    getFriends,
    getIncomingRequests,
    getOutgoingRequests,
    friendStatus,
    addOutgoingRequest,
    receiveIncomingRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    markOutgoingAccepted,
    removeOutgoingRequest,
    rememberProfile,
    getKnownProfile,
    publicSnapshot,
    displayName,
    peerIdForEmail,
    normalizeEmail,
    isValidEmail,
  };
})(typeof window !== "undefined" ? window : globalThis);

(function () {
  "use strict";

  const STYLES = {
    classic: {
      id: "classic",
      title: "Классический",
      glyphs: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" },
    },
    military: {
      id: "military",
      title: "Военный",
      glyphs: {
        k: "🤴",
        q: "👸",
        r: "🏰",
        b: "🪖",
        n: "🐴",
        p: "💂",
      },
    },
  };

  const ANIM_MS = 280;
  const FALL_MS = 700;
  const LEVEL_KEY = "chess-bot-level";
  const STYLE_KEY = "chess-piece-style";
  const STYLE_PANEL_KEY = "chess-style-panel-open";

  const home = document.getElementById("screen-home");
  const modeScreen = document.getElementById("screen-mode");
  const difficultyScreen = document.getElementById("screen-difficulty");
  const boardScreen = document.getElementById("screen-board");
  const boardEl = document.getElementById("board");
  const statusEl = document.getElementById("board-status");
  const btnPlay = document.getElementById("btn-play");
  const btnBack = document.getElementById("btn-back");
  const btnTeacher = document.getElementById("btn-teacher");
  const btnModeBot = document.getElementById("btn-mode-bot");
  const btnModeHotseat = document.getElementById("btn-mode-hotseat");
  const btnModeBack = document.getElementById("btn-mode-back");
  const btnModeNetwork = document.getElementById("btn-mode-network");
  const networkScreen = document.getElementById("screen-network");
  const btnNetCreate = document.getElementById("btn-net-create");
  const btnNetJoin = document.getElementById("btn-net-join");
  const btnNetBack = document.getElementById("btn-net-back");
  const netCodeInput = document.getElementById("net-code-input");
  const netCodeDisplay = document.getElementById("net-code-display");
  const netStatus = document.getElementById("net-status");
  const netTimeMine = document.getElementById("net-time-mine");
  const netTimeOpp = document.getElementById("net-time-opp");
  const clocksEl = document.getElementById("clocks");
  const clockWhite = document.getElementById("clock-white");
  const clockBlack = document.getElementById("clock-black");
  const clockWhiteTime = document.getElementById("clock-white-time");
  const clockBlackTime = document.getElementById("clock-black-time");
  const btnDiffStart = document.getElementById("btn-diff-start");
  const btnDiffBack = document.getElementById("btn-diff-back");
  const teacherPanel = document.getElementById("teacher-panel");
  const teacherText = document.getElementById("teacher-text");
  const teacherHint = document.getElementById("teacher-hint");
  const levelGrid = document.getElementById("level-grid");
  const levelName = document.getElementById("level-name");
  const levelSelect = document.getElementById("level-select");
  const boardMeta = document.querySelector(".board-meta");
  const infoLink = document.getElementById("info-link");
  const infoPopover = document.getElementById("info-popover");
  const styleOptions = document.getElementById("style-options");
  const stylePanel = document.getElementById("style-panel");
  const styleToggle = document.getElementById("style-toggle");
  const stylePreview = document.getElementById("style-preview");
  const accountBtn = document.getElementById("account-btn");
  const accountModal = document.getElementById("account-modal");
  const accountNote = document.getElementById("account-note");
  const accountGuestView = document.getElementById("account-guest-view");
  const accountUserView = document.getElementById("account-user-view");
  const accountEmail = document.getElementById("account-email");
  const accountPassword = document.getElementById("account-password");
  const accountError = document.getElementById("account-error");
  const accountStats = document.getElementById("account-stats");
  const accountLogin = document.getElementById("account-login");
  const accountRegister = document.getElementById("account-register");
  const accountCancel = document.getElementById("account-cancel");
  const accountLogout = document.getElementById("account-logout");
  const accountCancelUser = document.getElementById("account-cancel-user");
  const accountLoginPanel = document.getElementById("account-login-panel");
  const accountRegisterPanel = document.getElementById("account-register-panel");
  const regEmail = document.getElementById("reg-email");
  const regError = document.getElementById("reg-error");
  const regBackLogin = document.getElementById("reg-back-login");
  const regPassword = document.getElementById("reg-password");
  const regPassword2 = document.getElementById("reg-password2");
  const regFinish = document.getElementById("reg-finish");
  const matchHistoryList = document.getElementById("match-history-list");
  const incomingBtn = document.getElementById("incoming-btn");
  const incomingModal = document.getElementById("incoming-modal");
  const incomingList = document.getElementById("incoming-list");
  const incomingClose = document.getElementById("incoming-close");
  const profileModal = document.getElementById("profile-modal");
  const profileTitle = document.getElementById("profile-title");
  const profileEmail = document.getElementById("profile-email");
  const profileStats = document.getElementById("profile-stats");
  const profileError = document.getElementById("profile-error");
  const profileAddFriend = document.getElementById("profile-add-friend");
  const profileClose = document.getElementById("profile-close");
  const challengeModal = document.getElementById("challenge-modal");
  const challengeText = document.getElementById("challenge-text");
  const challengeAccept = document.getElementById("challenge-accept");
  const challengeDecline = document.getElementById("challenge-decline");
  const btnModeFriend = document.getElementById("btn-mode-friend");
  const friendsScreen = document.getElementById("screen-friends");
  const friendsList = document.getElementById("friends-list");
  const friendsStatus = document.getElementById("friends-status");
  const btnFriendsBack = document.getElementById("btn-friends-back");

  let game = null;
  let selected = null;
  let legalTargets = [];
  let lastMove = null;
  let botTimer = null;
  let busy = false;
  let teacherOn = false;
  let difficulty = 3;
  let vsBot = true;
  let playMode = "bot"; // bot | hotseat | network
  let myColor = null; // w | b | null
  let network = ChessNetwork.createNetwork();
  let social = ChessSocial.createSocial();
  let applyingNetworkMove = false;
  let networkOpponentEmail = null;
  let profileViewEmail = null;
  let pendingChallenge = null;
  let clockTimer = null;
  let clockEndsAt = 0;
  let perMove = { w: 60, b: 60 };
  let remaining = { w: 60, b: 60 };
  let gameOverByTime = false;
  let mateEffect = null;
  let pieceStyle = "classic";
  let previewStyle = null;



  function refreshAccountButton() {
    const user = ChessAccounts.currentUser();
    if (!user) {
      accountBtn.textContent = "аккаунт";
      accountBtn.title = "Войти по почте";
      if (incomingBtn) incomingBtn.hidden = true;
      return;
    }
    accountBtn.textContent = ChessAccounts.displayName(user.email);
    accountBtn.title = user.email + " · " + (user.progress.wins || 0) + " побед";
    refreshIncomingButton();
  }

  function refreshIncomingButton() {
    if (!incomingBtn) return;
    const user = ChessAccounts.currentUser();
    if (!user) {
      incomingBtn.hidden = true;
      return;
    }
    const n = ChessAccounts.getIncomingRequests().length;
    incomingBtn.hidden = false;
    incomingBtn.classList.toggle("has-new", n > 0);
    incomingBtn.innerHTML =
      "входящие" +
      (n > 0 ? '<span class="incoming-badge">' + n + "</span>" : "");
  }

  function requireAccount(message) {
    if (ChessAccounts.currentUser()) return true;
    openAccountModal();
    accountNote.textContent =
      message || "Для игры по сети нужен аккаунт. Войдите или создайте.";
    return false;
  }

  function showLoginPanel() {
    accountLoginPanel.hidden = false;
    accountRegisterPanel.hidden = true;
    accountNote.textContent =
      "Войдите по почте, чтобы сохранять прогресс и играть по сети.";
    accountError.textContent = "";
    if (regError) regError.textContent = "";
  }

  function showRegisterPanel() {
    accountLoginPanel.hidden = true;
    accountRegisterPanel.hidden = false;
    accountNote.textContent = "Создайте аккаунт: почта и пароль.";
    if (regError) regError.textContent = "";
    if (accountEmail.value && regEmail && !regEmail.value) {
      regEmail.value = accountEmail.value;
    }
  }

  function resultLabel(result) {
    if (result === "win") return '<span class="result-win">победа</span>';
    if (result === "loss") return '<span class="result-loss">поражение</span>';
    return '<span class="result-draw">ничья</span>';
  }

  function formatMatchTime(at) {
    try {
      return new Date(at).toLocaleString("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (_) {
      return "";
    }
  }

  function renderMatchHistory() {
    if (!matchHistoryList) return;
    matchHistoryList.innerHTML = "";
    const history = ChessAccounts.getMatchHistory();
    if (!history.length) {
      matchHistoryList.innerHTML =
        '<p class="muted-line">Пока нет сетевых партий. Сыграйте по сети — соперник появится здесь.</p>';
      return;
    }
    history.forEach((item) => {
      const row = document.createElement("div");
      row.className = "match-item";
      row.innerHTML =
        '<div class="match-item-title">' +
        ChessAccounts.displayName(item.opponentEmail) +
        "</div><div class=\"match-item-meta\">" +
        resultLabel(item.result) +
        " · " +
        formatMatchTime(item.at) +
        "</div>";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-tool";
      btn.textContent = "Профиль";
      btn.addEventListener("click", () => openOpponentProfile(item.opponentEmail));
      row.appendChild(btn);
      matchHistoryList.appendChild(row);
    });
  }

  function renderAccountModal() {
    const user = ChessAccounts.currentUser();
    accountError.textContent = "";
    if (!user) {
      accountGuestView.hidden = false;
      accountUserView.hidden = true;
      showLoginPanel();
      return;
    }
    accountGuestView.hidden = true;
    accountUserView.hidden = false;
    accountNote.textContent = "Вы вошли как " + user.email;
    const p = user.progress;
    accountStats.innerHTML =
      "<div>Победы: <b>" +
      (p.wins || 0) +
      "</b></div><div>Поражения: <b>" +
      (p.losses || 0) +
      "</b></div><div>Ничьи: <b>" +
      (p.draws || 0) +
      "</b></div><div>Друзья: <b>" +
      (user.social.friends.length || 0) +
      "</b></div>";
    renderMatchHistory();
  }

  function openAccountModal() {
    renderAccountModal();
    accountModal.hidden = false;
  }

  function closeAccountModal() {
    accountModal.hidden = true;
    accountError.textContent = "";
    if (regError) regError.textContent = "";
    if (accountPassword) accountPassword.value = "";
    if (regPassword) regPassword.value = "";
    if (regPassword2) regPassword2.value = "";
  }

  function applyAccountProgress(user) {
    if (!user || !user.progress) return;
    if (user.progress.pieceStyle && STYLES[user.progress.pieceStyle]) {
      pieceStyle = user.progress.pieceStyle;
      localStorage.setItem(STYLE_KEY, pieceStyle);
    }
    if (
      typeof user.progress.difficulty === "number" &&
      user.progress.difficulty >= 1 &&
      user.progress.difficulty <= 8
    ) {
      difficulty = user.progress.difficulty;
      localStorage.setItem(LEVEL_KEY, String(difficulty));
    }
    applyPieceStyle();
    syncLevelUI();
  }

  function startSocialSession() {
    social.start();
    refreshIncomingButton();
  }

  function stopSocialSession() {
    social.stop();
    refreshIncomingButton();
  }

  // Два PeerJS сразу (профиль + комната) ломают облачный сервер — на время партии профиль глушим.
  function pauseSocialForNetwork() {
    social.stop();
  }

  function resumeSocialAfterNetwork() {
    if (ChessAccounts.currentUser()) social.start();
  }

  async function handleAccountLogin() {
    try {
      const user = await ChessAccounts.login(
        accountEmail.value,
        accountPassword.value
      );
      applyAccountProgress(user);
      refreshAccountButton();
      startSocialSession();
      renderAccountModal();
    } catch (err) {
      accountError.textContent = err.message || "Ошибка входа";
    }
  }

  function handleAccountRegister() {
    showRegisterPanel();
  }

  async function handleRegFinish() {
    if (regError) regError.textContent = "";
    if (regPassword.value !== regPassword2.value) {
      regError.textContent = "Пароли не совпадают";
      return;
    }
    try {
      const user = await ChessAccounts.register(regEmail.value, regPassword.value);
      ChessAccounts.updateProgress({
        pieceStyle,
        difficulty,
      });
      applyAccountProgress(user);
      refreshAccountButton();
      startSocialSession();
      renderAccountModal();
      accountNote.textContent = "Аккаунт создан. Добро пожаловать!";
    } catch (err) {
      regError.textContent = err.message || "Не удалось создать аккаунт";
    }
  }

  function handleAccountLogout() {
    stopSocialSession();
    ChessAccounts.logout();
    refreshAccountButton();
    renderAccountModal();
  }

  function openOpponentProfile(email) {
    profileViewEmail = ChessAccounts.normalizeEmail(email);
    const known = ChessAccounts.getKnownProfile(profileViewEmail) || {
      email: profileViewEmail,
      wins: 0,
      losses: 0,
      draws: 0,
    };
    profileTitle.textContent = ChessAccounts.displayName(profileViewEmail);
    profileEmail.textContent = profileViewEmail;
    profileStats.innerHTML =
      "Победы: <b>" +
      (known.wins || 0) +
      "</b> · Поражения: <b>" +
      (known.losses || 0) +
      "</b> · Ничьи: <b>" +
      (known.draws || 0) +
      "</b>";
    profileError.textContent = "";
    const status = ChessAccounts.friendStatus(profileViewEmail);
    if (status === "friends") {
      profileAddFriend.textContent = "Уже в друзьях";
      profileAddFriend.disabled = true;
    } else if (status === "outgoing") {
      profileAddFriend.textContent = "Запрос отправлен";
      profileAddFriend.disabled = true;
    } else if (status === "incoming") {
      profileAddFriend.textContent = "Есть входящий запрос";
      profileAddFriend.disabled = true;
    } else {
      profileAddFriend.textContent = "Добавить в друзья";
      profileAddFriend.disabled = false;
    }
    profileModal.hidden = false;
  }

  function closeOpponentProfile() {
    profileModal.hidden = true;
    profileViewEmail = null;
    profileError.textContent = "";
  }

  async function handleAddFriend() {
    if (!profileViewEmail) return;
    profileError.textContent = "";
    try {
      const result = await social.sendFriendRequest(profileViewEmail);
      profileAddFriend.textContent = "Запрос отправлен";
      profileAddFriend.disabled = true;
      if (!result.delivered) {
        profileError.textContent =
          "Запрос сохранён. Он дойдёт, когда игрок будет на сайте.";
      }
      refreshIncomingButton();
    } catch (err) {
      profileError.textContent = err.message || "Не удалось отправить";
    }
  }

  function renderIncomingList() {
    incomingList.innerHTML = "";
    const list = ChessAccounts.getIncomingRequests();
    if (!list.length) {
      incomingList.innerHTML = '<p class="muted-line">Нет входящих запросов</p>';
      return;
    }
    list.forEach((req) => {
      const row = document.createElement("div");
      row.className = "incoming-item";
      row.innerHTML =
        '<div class="match-item-title">' +
        ChessAccounts.displayName(req.from) +
        '</div><div class="match-item-meta">' +
        req.from +
        "</div>";
      const actions = document.createElement("div");
      actions.className = "incoming-actions account-actions";
      const accept = document.createElement("button");
      accept.type = "button";
      accept.className = "btn btn-play";
      accept.textContent = "Принять";
      accept.addEventListener("click", async () => {
        try {
          await social.acceptRequest(req.from);
          renderIncomingList();
          refreshIncomingButton();
          if (!accountModal.hidden) renderAccountModal();
        } catch (err) {
          alert(err.message || "Ошибка");
        }
      });
      const reject = document.createElement("button");
      reject.type = "button";
      reject.className = "btn btn-tool";
      reject.textContent = "Отклонить";
      reject.addEventListener("click", () => {
        ChessAccounts.rejectFriendRequest(req.from);
        renderIncomingList();
        refreshIncomingButton();
      });
      actions.appendChild(accept);
      actions.appendChild(reject);
      row.appendChild(actions);
      incomingList.appendChild(row);
    });
  }

  function openIncomingModal() {
    if (!requireAccount("Войдите, чтобы видеть входящие запросы.")) return;
    renderIncomingList();
    incomingModal.hidden = false;
  }

  function closeIncomingModal() {
    incomingModal.hidden = true;
  }

  function setFriendsStatus(text, isError) {
    if (!friendsStatus) return;
    friendsStatus.textContent = text || "";
    friendsStatus.classList.toggle("is-error", Boolean(isError));
  }

  function renderFriendsList() {
    friendsList.innerHTML = "";
    const friends = ChessAccounts.getFriends();
    if (!friends.length) {
      friendsList.innerHTML =
        '<p class="muted-line">Пока нет друзей. Сыграйте по сети, откройте профиль соперника в истории матчей и отправьте запрос.</p>';
      return;
    }
    friends.forEach((email) => {
      const row = document.createElement("div");
      row.className = "friend-item";
      row.innerHTML =
        '<div class="friend-item-title">' +
        ChessAccounts.displayName(email) +
        '</div><div class="match-item-meta">' +
        email +
        "</div>";
      const actions = document.createElement("div");
      actions.className = "friend-actions account-actions";
      const challenge = document.createElement("button");
      challenge.type = "button";
      challenge.className = "btn btn-play";
      challenge.textContent = "Вызвать";
      challenge.addEventListener("click", () => challengeFriend(email));
      actions.appendChild(challenge);
      row.appendChild(actions);
      friendsList.appendChild(row);
    });
  }

  function showFriends() {
    if (!requireAccount("Для игры с другом нужен аккаунт.")) return;
    clearBotTimer();
    hideAllScreens();
    friendsScreen.hidden = false;
    setFriendsStatus("");
    renderFriendsList();
  }

  async function challengeFriend(email) {
    setFriendsStatus("Создаём комнату и отправляем вызов…", false);
    try {
      const user = ChessAccounts.currentUser();
      pauseSocialForNetwork();
      const room = await network.createRoom({
        whiteSec: 60,
        blackSec: 60,
        profile: ChessAccounts.publicSnapshot(user),
      });
      resumeSocialAfterNetwork();
      const ready = await social.whenReady(5000);
      if (!ready) {
        throw new Error("Не удалось подключить профиль для вызова. Попробуйте ещё раз.");
      }
      await social.sendChallenge(email, room.roomCode, {
        whiteSec: 60,
        blackSec: 60,
      });
      setFriendsStatus(
        "Вызов отправлен " +
          ChessAccounts.displayName(email) +
          ". Код комнаты: " +
          room.roomCode +
          ". Ждём ответа…",
        false
      );
    } catch (err) {
      disconnectNetwork();
      resumeSocialAfterNetwork();
      setFriendsStatus(err.message || "Не удалось вызвать", true);
    }
  }

  function showChallenge(payload) {
    pendingChallenge = payload;
    challengeText.textContent =
      ChessAccounts.displayName(payload.from) +
      " вызывает вас на партию. Принять?";
    challengeModal.hidden = false;
  }

  async function acceptChallenge() {
    if (!pendingChallenge) return;
    const code = pendingChallenge.roomCode;
    challengeModal.hidden = true;
    pendingChallenge = null;
    if (!requireAccount()) return;
    showNetwork();
    setNetStatus("Подключаемся к вызову…", false);
    try {
      const user = ChessAccounts.currentUser();
      await network.joinRoom(code, {
        profile: ChessAccounts.publicSnapshot(user),
      });
    } catch (err) {
      setNetStatus(err.message || "Не удалось принять вызов", true);
    }
  }

  function declineChallenge() {
    pendingChallenge = null;
    challengeModal.hidden = true;
  }

  function recordNetworkMatchResult(kind, loserColor) {
    if (playMode !== "network" || !networkOpponentEmail) return;
    let result = "draw";
    if (kind === "draw") result = "draw";
    else if (kind === "win") result = "win";
    else if (kind === "loss") result = "loss";
    else if (didPlayerWin(loserColor)) result = "win";
    else if (didPlayerLose(loserColor)) result = "loss";
    else result = "draw";
    ChessAccounts.recordMatch({
      opponentEmail: networkOpponentEmail,
      result,
      mode: "network",
    });
  }

  function didPlayerWin(loserColor) {
    if (playMode === "bot") return loserColor === "b";
    if (playMode === "network") return Boolean(myColor) && loserColor !== myColor;
    if (playMode === "hotseat") return true;
    return false;
  }

  function didPlayerLose(loserColor) {
    if (playMode === "bot") return loserColor === "w";
    if (playMode === "network") return Boolean(myColor) && loserColor === myColor;
    return false;
  }

  async function handleGameEnd(kind, loserColor) {
    recordNetworkMatchResult(kind, loserColor);
    if (kind === "draw") {
      ChessAccounts.recordDraw();
      refreshAccountButton();
      return;
    }
    let won = false;
    let lost = false;
    if (kind === "win") won = true;
    else if (kind === "loss") lost = true;
    else {
      won = didPlayerWin(loserColor);
      lost = didPlayerLose(loserColor);
    }
    if (won) {
      const result = ChessAccounts.recordWin();
      refreshAccountButton();
      if (result && result.firstWin) {
        await ChessCelebrate.showFirstWinCelebration();
      }
      return;
    }
    if (lost) {
      ChessAccounts.recordLoss();
      refreshAccountButton();
    }
  }


  function activeStyleId() {
    return previewStyle || pieceStyle;
  }

  function currentGlyphs() {
    return (STYLES[activeStyleId()] || STYLES.classic).glyphs;
  }

  function glyphFor(piece) {
    if (!piece) return "";
    return currentGlyphs()[piece.type] || "";
  }

  function renderStylePreview(styleId) {
    const id = styleId || activeStyleId();
    const style = STYLES[id] || STYLES.classic;
    const glyphs = style.glyphs;
    // мини-поле 4x4: чёрные сверху, белые снизу
    const rows = [
      [
        { t: "r", c: "b" },
        { t: "n", c: "b" },
        { t: "b", c: "b" },
        { t: "q", c: "b" },
      ],
      [
        { t: "p", c: "b" },
        { t: "p", c: "b" },
        { t: "k", c: "b" },
        { t: "p", c: "b" },
      ],
      [
        { t: "p", c: "w" },
        { t: "k", c: "w" },
        { t: "p", c: "w" },
        { t: "p", c: "w" },
      ],
      [
        { t: "q", c: "w" },
        { t: "b", c: "w" },
        { t: "n", c: "w" },
        { t: "r", c: "w" },
      ],
    ];

    stylePreview.className = "style-preview preview-" + id;
    stylePreview.replaceChildren();
    rows.forEach((row, r) => {
      row.forEach((cell, c) => {
        const sq = document.createElement("div");
        sq.className = "pq " + ((r + c) % 2 === 0 ? "light" : "dark");
        const icon = document.createElement("span");
        icon.className = "picon " + (cell.c === "w" ? "white" : "black");
        icon.textContent = glyphs[cell.t] || "";
        sq.appendChild(icon);
        stylePreview.appendChild(sq);
      });
    });
  }

  function applyPieceStyle() {
    const id = activeStyleId();
    document.body.classList.toggle("piece-style-military", id === "military");
    document.body.classList.toggle("piece-style-classic", id === "classic");
    styleOptions.querySelectorAll(".style-btn").forEach((btn) => {
      const on = btn.dataset.style === pieceStyle;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    renderStylePreview(id);
    if (game) renderBoard();
  }

  function setStylePreview(id) {
    previewStyle = id;
    applyPieceStyle();
  }

  function clearStylePreview() {
    previewStyle = null;
    applyPieceStyle();
  }

  function savePieceStyle(id) {
    if (!STYLES[id]) return;
    pieceStyle = id;
    localStorage.setItem(STYLE_KEY, id);
    applyPieceStyle();
    if (ChessAccounts.currentUser()) {
      ChessAccounts.updateProgress({ pieceStyle: id });
    }
  }

  function loadPieceStyle() {
    const raw = localStorage.getItem(STYLE_KEY);
    if (raw && STYLES[raw]) pieceStyle = raw;
  }


  function setStylePanelOpen(open) {
    stylePanel.classList.toggle("is-collapsed", !open);
    styleToggle.setAttribute("aria-expanded", open ? "true" : "false");
    styleToggle.textContent = open ? "стиль ▾" : "стиль ▸";
    localStorage.setItem(STYLE_PANEL_KEY, open ? "1" : "0");
  }

  function loadStylePanelOpen() {
    const raw = localStorage.getItem(STYLE_PANEL_KEY);
    // по умолчанию скрыт, чтобы не мешал
    const open = raw === "1";
    setStylePanelOpen(open);
  }

  function buildStyleUI() {
    styleOptions.replaceChildren();
    Object.values(STYLES).forEach((style) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "style-btn";
      btn.dataset.style = style.id;
      btn.textContent = style.title;
      btn.addEventListener("click", () => savePieceStyle(style.id));
      btn.addEventListener("mouseenter", () => setStylePreview(style.id));
      btn.addEventListener("mouseleave", clearStylePreview);
      btn.addEventListener("focus", () => setStylePreview(style.id));
      btn.addEventListener("blur", clearStylePreview);
      styleOptions.appendChild(btn);
    });
    applyPieceStyle();
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function loadDifficulty() {
    const raw = Number(localStorage.getItem(LEVEL_KEY));
    if (raw >= 1 && raw <= 8) difficulty = raw;
  }

  function saveDifficulty(level) {
    difficulty = level;
    localStorage.setItem(LEVEL_KEY, String(level));
    syncLevelUI();
    if (ChessAccounts.currentUser()) {
      ChessAccounts.updateProgress({ difficulty: level });
    }
  }

  function levelTitle(id) {
    const found = ChessBot.LEVELS.find((l) => l.id === id);
    return found ? found.title : "Уровень " + id;
  }

  function syncLevelUI() {
    const title = levelTitle(difficulty);
    levelName.textContent = title;
    levelName.classList.toggle("is-magnus", difficulty === 8);
    levelGrid.querySelectorAll(".level-btn").forEach((btn) => {
      const on = Number(btn.dataset.level) === difficulty;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (levelSelect) {
      levelSelect.value = String(difficulty);
      levelSelect.classList.toggle("is-magnus", difficulty === 8);
    }
  }

  function buildLevelUI() {
    levelGrid.replaceChildren();
    levelSelect.replaceChildren();
    ChessBot.LEVELS.forEach((level) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "level-btn" + (level.accent === "magnus" ? " level-btn-magnus" : "");
      btn.dataset.level = String(level.id);
      btn.textContent = level.title;
      btn.title = level.title;
      btn.addEventListener("click", () => saveDifficulty(level.id));
      levelGrid.appendChild(btn);

      const opt = document.createElement("option");
      opt.value = String(level.id);
      opt.textContent = level.title;
      if (level.accent === "magnus") opt.className = "opt-magnus";
      levelSelect.appendChild(opt);
    });
    levelSelect.addEventListener("change", () => {
      saveDifficulty(Number(levelSelect.value));
    });
    syncLevelUI();
  }

  function hideAllScreens() {
    home.hidden = true;
    modeScreen.hidden = true;
    difficultyScreen.hidden = true;
    networkScreen.hidden = true;
    if (friendsScreen) friendsScreen.hidden = true;
    boardScreen.hidden = true;
  }

  function showHome() {
    clearBotTimer();
    disconnectNetwork();
    resumeSocialAfterNetwork();
    hideAllScreens();
    home.hidden = false;
  }

  function showMode() {
    clearBotTimer();
    disconnectNetwork();
    resumeSocialAfterNetwork();
    hideAllScreens();
    modeScreen.hidden = false;
  }


  function formatClock(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ":" + String(r).padStart(2, "0");
  }

  function stopClock() {
    if (clockTimer) {
      clearInterval(clockTimer);
      clockTimer = null;
    }
  }

  function updateClockUI() {
    if (!clocksEl) return;
    const state = game ? game.getState() : null;
    const turn = state ? state.turn : "w";
    clockWhiteTime.textContent = formatClock(remaining.w);
    clockBlackTime.textContent = formatClock(remaining.b);
    clockWhite.classList.toggle("is-active", turn === "w" && playMode === "network" && !gameOverByTime);
    clockBlack.classList.toggle("is-active", turn === "b" && playMode === "network" && !gameOverByTime);
    clockWhite.classList.toggle("is-mine", myColor === "w");
    clockBlack.classList.toggle("is-mine", myColor === "b");
    clockWhite.classList.toggle("is-low", remaining.w <= 10);
    clockBlack.classList.toggle("is-low", remaining.b <= 10);
  }

  function armClockForTurn() {
    stopClock();
    if (playMode !== "network" || !game || gameOverByTime) {
      if (clocksEl) clocksEl.hidden = true;
      return;
    }
    const state = game.getState();
    if (state.status === "checkmate" || state.status === "stalemate") {
      if (clocksEl) clocksEl.hidden = false;
      updateClockUI();
      return;
    }
    clocksEl.hidden = false;
    const turn = state.turn;
    remaining[turn] = perMove[turn];
    clockEndsAt = Date.now() + remaining[turn] * 1000;
    updateClockUI();

    clockTimer = setInterval(() => {
      const left = (clockEndsAt - Date.now()) / 1000;
      remaining[turn] = Math.max(0, left);
      updateClockUI();
      if (left > 0) return;
      stopClock();
      handleTimeout(turn);
    }, 100);
  }

  function handleTimeout(loserColor) {
    if (gameOverByTime || playMode !== "network") return;
    gameOverByTime = true;
    busy = true;
    clearSelection();
    if (myColor === loserColor && network) {
      network.sendTimeout(loserColor);
    }
    finishByTimeout(loserColor);
  }

  function finishByTimeout(loserColor) {
    gameOverByTime = true;
    stopClock();
    busy = true;
    clearSelection();
    const iLost = myColor === loserColor;
    statusEl.textContent = iLost
      ? "Время вышло. Поражение"
      : "У соперника вышло время. Победа!";
    updateClockUI();
    animateCheckmateDefeat(loserColor)
      .then(() => handleGameEnd(iLost ? "loss" : "win", loserColor))
      .finally(() => {
        busy = false;
        renderBoard();
        statusEl.textContent = iLost
          ? "Время вышло. Поражение"
          : "У соперника вышло время. Победа!";
        updateClockUI();
      });
  }

  function setNetStatus(text, isError) {
    netStatus.textContent = text || "";
    netStatus.classList.toggle("is-error", Boolean(isError));
  }

  function disconnectNetwork() {
    stopClock();
    if (network) network.disconnect();
    myColor = null;
    networkOpponentEmail = null;
    gameOverByTime = false;
    if (netCodeDisplay) {
      netCodeDisplay.hidden = true;
      netCodeDisplay.textContent = "";
    }
    setNetStatus("");
  }

  function showNetwork() {
    if (!requireAccount("Играть по сети можно только с аккаунтом.")) return;
    clearBotTimer();
    pauseSocialForNetwork();
    hideAllScreens();
    networkScreen.hidden = false;
    networkOpponentEmail = null;
    setNetStatus("");
    if (netTimeMine) netTimeMine.disabled = false;
    if (netTimeOpp) netTimeOpp.disabled = false;
    if (netCodeInput) netCodeInput.value = "";
    if (netCodeDisplay) {
      netCodeDisplay.hidden = true;
      netCodeDisplay.textContent = "";
    }
  }

  function showDifficulty() {
    clearBotTimer();
    hideAllScreens();
    difficultyScreen.hidden = false;
    syncLevelUI();
  }

  function showBoard() {
    hideAllScreens();
    boardScreen.hidden = false;
    if (boardMeta) boardMeta.hidden = playMode !== "bot";
  }

  function clearBotTimer() {
    if (botTimer) {
      clearTimeout(botTimer);
      botTimer = null;
    }
  }

  function squareEl(r, c) {
    return boardEl.querySelector(`[data-r="${r}"][data-c="${c}"]`);
  }

  function findKingSquare(board, color) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.type === "k" && p.color === color) return { r, c };
      }
    }
    return null;
  }

  function animateCheckmateDefeat(loserColor) {
    return new Promise((resolve) => {
      const state = game.getState();
      const pos = findKingSquare(state.board, loserColor);
      if (!pos) {
        resolve();
        return;
      }

      const square = squareEl(pos.r, pos.c);
      const king = square && square.querySelector(".piece");
      if (!king) {
        resolve();
        return;
      }

      king.classList.add("king-falling");

      const box = square.getBoundingClientRect();
      const sword = document.createElement("div");
      sword.className = "sword-drop";
      sword.textContent = "⚔️";
      sword.setAttribute("aria-hidden", "true");
      sword.style.left = box.left + box.width * 0.35 + "px";
      sword.style.top = box.top + box.height * 0.15 + "px";
      document.body.appendChild(sword);

      const finish = () => {
        sword.remove();
        mateEffect = { r: pos.r, c: pos.c, color: loserColor };
        renderBoard();
        resolve();
      };

      setTimeout(finish, 1050);
    });
  }


  function collectMoves() {
    const { board, turn } = game.getState();
    const list = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (piece && piece.color === turn) {
          list.push(...game.movesFrom(r, c));
        }
      }
    }
    return list;
  }

  function statusText(state) {
    if (state.status === "checkmate") {
      if (playMode === "bot") {
        return state.turn === "w" ? "Мат. Победил бот" : "Мат. Вы победили!";
      }
      if (playMode === "network" && myColor) {
        return state.turn === myColor ? "Мат. Поражение" : "Мат. Победа!";
      }
      return state.turn === "w" ? "Мат. Победили чёрные" : "Мат. Победили белые";
    }
    if (state.status === "stalemate") return "Пат — ничья";

    if (playMode === "bot") {
      if (busy || state.turn === "b") {
        return difficulty === 8 ? "Магнус считает…" : "Ход бота…";
      }
      if (state.status === "check") return "Шах! Ваш ход";
      return difficulty === 8
        ? "Ваш ход · Магнус"
        : "Ваш ход · ур. " + difficulty;
    }

    if (playMode === "network") {
      const mine = state.turn === myColor;
      const side = state.turn === "w" ? "белых" : "чёрных";
      if (state.status === "check") {
        return mine ? "Шах! Ваш ход" : "Шах! Ход соперника (" + side + ")";
      }
      return mine ? "Ваш ход (" + side + ")" : "Ход соперника (" + side + ")";
    }

    const side = state.turn === "w" ? "белых" : "чёрных";
    if (state.status === "check") return "Шах! Ход " + side;
    return "Ход " + side;
  }

  function setTeacherComment(review) {
    if (!teacherOn) return;
    teacherText.innerHTML = "";
    if (review) {
      const grade = document.createElement("span");
      grade.className = "teacher-grade " + review.grade;
      grade.textContent = review.gradeLabel;
      teacherText.appendChild(grade);
      teacherText.appendChild(document.createTextNode(" " + review.text));
      teacherHint.textContent = review.hint || "";
    } else {
      teacherText.textContent =
        playMode === "bot"
          ? "Включено. Буду честно разносить слабые ходы и хвалить сильные."
          : playMode === "network"
            ? "Включено. Оцениваю ходы в сетевой партии."
            : "Включено. Оцениваю ходы белых и чёрных на одном экране.";
      teacherHint.textContent = "";
    }
  }

  function renderBoard() {
    const state = game.getState();
    statusEl.textContent = statusText(state);
    boardEl.replaceChildren();

    const targetKeys = new Set(
      legalTargets.map((m) => m.to.r + "," + m.to.c)
    );

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const square = document.createElement("div");
        const piece = state.board[r][c];
        const key = r + "," + c;
        const classes = ["square", (r + c) % 2 === 0 ? "light" : "dark"];

        if (selected && selected.r === r && selected.c === c) {
          classes.push("selected");
        }
        if (
          lastMove &&
          ((lastMove.from.r === r && lastMove.from.c === c) ||
            (lastMove.to.r === r && lastMove.to.c === c))
        ) {
          classes.push("last-move");
        }
        if (targetKeys.has(key)) {
          classes.push("movable");
          if (piece) classes.push("has-piece");
        }

        square.className = classes.join(" ");
        square.setAttribute("role", "gridcell");
        square.dataset.r = String(r);
        square.dataset.c = String(c);

        if (piece) {
          const span = document.createElement("span");
          span.className = "piece " + (piece.color === "w" ? "white" : "black");
          span.textContent = glyphFor(piece) || "";
          if (
            mateEffect &&
            piece.type === "k" &&
            mateEffect.r === r &&
            mateEffect.c === c &&
            mateEffect.color === piece.color
          ) {
            span.classList.add("king-fallen");
            const sword = document.createElement("span");
            sword.className = "sword-rest";
            sword.textContent = "⚔️";
            sword.setAttribute("aria-hidden", "true");
            square.appendChild(sword);
          }
          square.appendChild(span);
        }

        square.addEventListener("click", onSquareClick);
        boardEl.appendChild(square);
      }
    }
    if (playMode === "network") updateClockUI();
  }

  function clearSelection() {
    selected = null;
    legalTargets = [];
  }

  function animatePiece(from, to, piece) {
    return new Promise((resolve) => {
      const fromSquare = squareEl(from.r, from.c);
      const toSquare = squareEl(to.r, to.c);
      if (!fromSquare || !toSquare || !piece) {
        resolve();
        return;
      }

      const fromPiece = fromSquare.querySelector(".piece");
      if (fromPiece) fromPiece.classList.add("animating");

      const fromBox = fromSquare.getBoundingClientRect();
      const toBox = toSquare.getBoundingClientRect();
      const fly = document.createElement("div");
      fly.className = "fly-piece " + (piece.color === "w" ? "white" : "black");
      fly.textContent = glyphFor(piece) || "";
      fly.style.left = fromBox.left + "px";
      fly.style.top = fromBox.top + "px";
      fly.style.width = fromBox.width + "px";
      fly.style.height = fromBox.height + "px";
      fly.style.display = "grid";
      fly.style.placeItems = "center";
      fly.style.fontSize = getComputedStyle(fromSquare).fontSize;
      document.body.appendChild(fly);

      const dx = toBox.left - fromBox.left;
      const dy = toBox.top - fromBox.top;

      fly.style.transform = "translate(0px, 0px) scale(1.14)";
      requestAnimationFrame(() => {
        fly.style.transform =
          "translate(" + dx + "px, " + dy + "px) scale(1.14)";
      });

      const done = () => {
        fly.remove();
        resolve();
      };
      fly.addEventListener("transitionend", done, { once: true });
      setTimeout(done, ANIM_MS + 80);
    });
  }


  function animateCaptureFall(squarePos, capturedPiece) {
    return new Promise((resolve) => {
      const square = squareEl(squarePos.r, squarePos.c);
      const pieceEl = square && square.querySelector(".piece");
      if (!square || !pieceEl || !capturedPiece) {
        resolve();
        return;
      }

      pieceEl.classList.add("piece-falling");
      setTimeout(() => {
        pieceEl.classList.add("animating");
        resolve();
      }, FALL_MS);
    });
  }

  function reviewAndShow(before, move, side, alternatives) {
    if (!teacherOn) return;
    const after = game.getState();
    const review = ChessTeacher.commentMove({
      before,
      after,
      move,
      side,
      game,
      alternatives,
      vsBot: playMode === "bot",
    });
    setTeacherComment(review);
  }

  async function performMove(move, side, alternatives) {
    const before = game.getState();
    const piece = before.board[move.from.r][move.from.c];
    const alts = alternatives || collectMoves();
    let captured = before.board[move.to.r][move.to.c];
    let captureSquare = { r: move.to.r, c: move.to.c };
    if (move.enPassant) {
      captureSquare = {
        r: piece.color === "w" ? move.to.r + 1 : move.to.r - 1,
        c: move.to.c,
      };
      captured = before.board[captureSquare.r][captureSquare.c];
    }
    busy = true;
    clearSelection();
    renderBoard();
    if (captured) {
      await animateCaptureFall(captureSquare, captured);
    }
    await animatePiece(move.from, move.to, piece);

    const result = game.move(move.from, move.to, "q");
    if (!result || result === false) {
      busy = false;
      renderBoard();
      return false;
    }

    lastMove = { from: { ...move.from }, to: { ...move.to } };
    reviewAndShow(before, move, side, alts);
    renderBoard();

    if (
      playMode === "network" &&
      !applyingNetworkMove &&
      network &&
      network.isConnected()
    ) {
      network.sendMove(move);
    }

    if (result.status === "checkmate") {
      stopClock();
      const loser = game.getState().turn;
      await animateCheckmateDefeat(loser);
      await handleGameEnd("mate", loser);
    } else if (result.status === "stalemate") {
      stopClock();
      await handleGameEnd("draw");
    } else if (playMode === "network" && !gameOverByTime) {
      armClockForTurn();
    }

    busy = false;
    renderBoard();
    if (playMode === "network") updateClockUI();
    return result;
  }

  function scheduleBotMove() {
    if (!vsBot) return;
    clearBotTimer();
    const state = game.getState();
    if (
      state.turn !== "b" ||
      state.status === "checkmate" ||
      state.status === "stalemate"
    ) {
      busy = false;
      renderBoard();
      return;
    }

    busy = true;
    renderBoard();

    const thinkMs = difficulty === 8 ? 900 : 220 + difficulty * 70;
    botTimer = setTimeout(async () => {
      botTimer = null;
      const now = game.getState();
      if (now.turn !== "b") {
        busy = false;
        renderBoard();
        return;
      }

      const moves = collectMoves();
      if (!moves.length) {
        busy = false;
        renderBoard();
        return;
      }

      const choice = ChessBot.pickMove(game, moves, difficulty);
      await performMove(choice, "b", moves);
    }, thinkMs);
  }

  async function onSquareClick(event) {
    if (!game || busy || gameOverByTime) return;

    const state = game.getState();
    if (state.status === "checkmate" || state.status === "stalemate") return;

    if (playMode === "bot" && state.turn !== "w") return;
    if (playMode === "network" && myColor && state.turn !== myColor) return;

    const turn = state.turn;
    const r = Number(event.currentTarget.dataset.r);
    const c = Number(event.currentTarget.dataset.c);
    const piece = state.board[r][c];

    if (selected) {
      const move = legalTargets.find((m) => m.to.r === r && m.to.c === c);
      if (move) {
        const alternatives = collectMoves();
        const result = await performMove(move, turn, alternatives);
        if (result && result.ok && playMode === "bot") scheduleBotMove();
        return;
      }
    }

    if (piece && piece.color === turn) {
      if (playMode === "network" && myColor && piece.color !== myColor) return;
      selected = { r, c };
      legalTargets = game.movesFrom(r, c);
      renderBoard();
      return;
    }

    clearSelection();
    renderBoard();
  }

  function toggleTeacher() {
    teacherOn = !teacherOn;
    btnTeacher.classList.toggle("is-on", teacherOn);
    btnTeacher.setAttribute("aria-pressed", teacherOn ? "true" : "false");
    teacherPanel.hidden = !teacherOn;
    if (teacherOn) setTeacherComment(null);
  }

  function startGame(mode, options) {
    clearBotTimer();
    stopClock();
    playMode = mode;
    vsBot = mode === "bot";
    myColor = options && options.myColor ? options.myColor : null;
    gameOverByTime = false;
    perMove = {
      w: Math.max(5, Number(options && options.whiteSec) || 60),
      b: Math.max(5, Number(options && options.blackSec) || 60),
    };
    remaining = { w: perMove.w, b: perMove.b };
    game = ChessGame.createGame();
    clearSelection();
    lastMove = null;
    mateEffect = null;
    busy = false;
    renderBoard();
    showBoard();
    if (clocksEl) clocksEl.hidden = playMode !== "network";
    if (playMode === "network") armClockForTurn();
    else updateClockUI();
    if (teacherOn) setTeacherComment(null);
  }

  async function onNetworkMove(data) {
    if (!game || playMode !== "network") return;
    const move = {
      from: data.from,
      to: data.to,
      promotion: Boolean(data.promotion),
      enPassant: Boolean(data.enPassant),
    };
    applyingNetworkMove = true;
    try {
      const alternatives = collectMoves();
      await performMove(move, game.getState().turn, alternatives);
    } finally {
      applyingNetworkMove = false;
    }
  }

  function setupNetworkHandlers() {
    network.on("status", (text) => setNetStatus(text, false));
    network.on("error", (text) => setNetStatus(text, true));
    network.on("ready", ({ roomCode, whiteSec, blackSec }) => {
      netTimeMine.disabled = true;
      netTimeOpp.disabled = true;
      netCodeDisplay.hidden = false;
      netCodeDisplay.textContent = roomCode;
      setNetStatus(
        "Код для друга: " +
          roomCode +
          ". Твой ход " +
          formatClock(whiteSec) +
          ", соперник " +
          formatClock(blackSec),
        false
      );
    });
    network.on("connected", ({ myColor: color, whiteSec, blackSec, opponent }) => {
      if (opponent && opponent.email) {
        networkOpponentEmail = opponent.email;
        ChessAccounts.rememberProfile(opponent);
      }
      setNetStatus("Друг подключился! Начинаем…", false);
      startGame("network", {
        myColor: color,
        whiteSec,
        blackSec,
      });
    });
    network.on("opponent", (profile) => {
      if (profile && profile.email) {
        networkOpponentEmail = profile.email;
        ChessAccounts.rememberProfile(profile);
      }
    });
    network.on("move", (data) => {
      onNetworkMove(data);
    });
    network.on("timeout", (data) => {
      if (!data || gameOverByTime) return;
      finishByTimeout(data.loser === "w" || data.loser === "b" ? data.loser : "w");
    });
    network.on("closed", () => {
      stopClock();
      if (playMode === "network" && !boardScreen.hidden) {
        statusEl.textContent = "Соперник отключился";
      }
      setNetStatus("Связь разорвана", true);
    });
  }


  loadDifficulty();
  loadPieceStyle();
  const sessionUser = ChessAccounts.currentUser();
  if (sessionUser) {
    applyAccountProgress(sessionUser);
    startSocialSession();
  }
  buildLevelUI();
  buildStyleUI();
  loadStylePanelOpen();
  refreshAccountButton();

  setupNetworkHandlers();
  setupSocialHandlers();

  btnPlay.addEventListener("click", showMode);
  btnModeBack.addEventListener("click", showHome);
  btnModeBot.addEventListener("click", showDifficulty);
  btnModeHotseat.addEventListener("click", () => startGame("hotseat"));
  btnModeNetwork.addEventListener("click", showNetwork);
  if (btnModeFriend) btnModeFriend.addEventListener("click", showFriends);
  if (btnFriendsBack) {
    btnFriendsBack.addEventListener("click", () => {
      disconnectNetwork();
      resumeSocialAfterNetwork();
      showMode();
    });
  }
  btnDiffStart.addEventListener("click", () => startGame("bot"));
  btnDiffBack.addEventListener("click", showMode);
  btnNetBack.addEventListener("click", () => {
    disconnectNetwork();
    resumeSocialAfterNetwork();
    showMode();
  });
  btnNetCreate.addEventListener("click", async () => {
    if (!requireAccount("Играть по сети можно только с аккаунтом.")) return;
    setNetStatus("Создаём комнату…", false);
    try {
      const user = ChessAccounts.currentUser();
      await network.createRoom({
        whiteSec: Number(netTimeMine.value),
        blackSec: Number(netTimeOpp.value),
        profile: ChessAccounts.publicSnapshot(user),
      });
    } catch (err) {
      setNetStatus(err.message || "Ошибка", true);
    }
  });
  btnNetJoin.addEventListener("click", async () => {
    if (!requireAccount("Играть по сети можно только с аккаунтом.")) return;
    setNetStatus("Подключаемся…", false);
    try {
      const user = ChessAccounts.currentUser();
      await network.joinRoom(netCodeInput.value, {
        profile: ChessAccounts.publicSnapshot(user),
      });
    } catch (err) {
      setNetStatus(err.message || "Ошибка", true);
    }
  });
  netCodeInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") btnNetJoin.click();
  });
  btnBack.addEventListener("click", () => {
    if (playMode === "network") {
      disconnectNetwork();
      showNetwork();
      return;
    }
    if (playMode === "bot") showDifficulty();
    else showMode();
  });
  btnTeacher.addEventListener("click", toggleTeacher);

  function toggleInfo(event) {
    event.stopPropagation();
    infoPopover.hidden = !infoPopover.hidden;
  }

  styleToggle.addEventListener("click", () => {
    const open = stylePanel.classList.contains("is-collapsed");
    setStylePanelOpen(open);
  });

  function setupSocialHandlers() {
    social.on("request", () => {
      refreshIncomingButton();
    });
    social.on("accepted", () => {
      refreshIncomingButton();
      if (!accountModal.hidden) renderAccountModal();
      if (friendsScreen && !friendsScreen.hidden) renderFriendsList();
    });
    social.on("challenge", (payload) => {
      showChallenge(payload);
    });
  }

  accountBtn.addEventListener("click", openAccountModal);
  accountCancel.addEventListener("click", closeAccountModal);
  accountCancelUser.addEventListener("click", closeAccountModal);
  accountLogin.addEventListener("click", handleAccountLogin);
  accountRegister.addEventListener("click", handleAccountRegister);
  accountLogout.addEventListener("click", handleAccountLogout);
  regFinish.addEventListener("click", handleRegFinish);
  regBackLogin.addEventListener("click", showLoginPanel);
  accountModal.addEventListener("click", (event) => {
    if (event.target === accountModal) closeAccountModal();
  });
  if (incomingBtn) incomingBtn.addEventListener("click", openIncomingModal);
  if (incomingClose) incomingClose.addEventListener("click", closeIncomingModal);
  if (incomingModal) {
    incomingModal.addEventListener("click", (event) => {
      if (event.target === incomingModal) closeIncomingModal();
    });
  }
  if (profileAddFriend) profileAddFriend.addEventListener("click", handleAddFriend);
  if (profileClose) profileClose.addEventListener("click", closeOpponentProfile);
  if (profileModal) {
    profileModal.addEventListener("click", (event) => {
      if (event.target === profileModal) closeOpponentProfile();
    });
  }
  if (challengeAccept) challengeAccept.addEventListener("click", acceptChallenge);
  if (challengeDecline) challengeDecline.addEventListener("click", declineChallenge);

  infoLink.addEventListener("click", toggleInfo);
  document.addEventListener("click", (event) => {
    if (infoPopover.hidden) return;
    if (event.target === infoLink || infoPopover.contains(event.target)) return;
    infoPopover.hidden = true;
  });
})();

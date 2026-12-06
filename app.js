(function () {
  "use strict";

  const PIECE_NAMES = {
    k: "король",
    q: "ферзь",
    r: "ладья",
    b: "слон",
    n: "конь",
    p: "пешка",
  };
  const PIECE_ORDER = ["k", "q", "r", "b", "n", "p"];

  const STYLES = {
    classic: {
      id: "classic",
      title: "Классический",
      themed: false,
      board: { light: "#e8edf5", dark: "#4a6fa5" },
      glyphs: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" },
      hints: {
        k: "король",
        q: "ферзь",
        r: "ладья",
        b: "слон",
        n: "конь",
        p: "пешка",
      },
    },
    military: {
      id: "military",
      title: "Военный",
      board: { light: "#c8e6c9", dark: "#2e5a3c" },
      glyphs: { k: "🤴", q: "👸", r: "🏰", b: "🪖", n: "🐴", p: "💂" },
      hints: {
        k: "принц",
        q: "принцесса",
        r: "крепость",
        b: "шлем",
        n: "лошадь",
        p: "гвардеец",
      },
    },
    fantasy: {
      id: "fantasy",
      title: "Фэнтези",
      board: { light: "#ede7f6", dark: "#5e35b1" },
      glyphs: { k: "🧙", q: "🧝", r: "🏯", b: "🔮", n: "🐉", p: "⚔️" },
      hints: {
        k: "маг",
        q: "эльф",
        r: "замок",
        b: "шар",
        n: "дракон",
        p: "меч",
      },
    },
    space: {
      id: "space",
      title: "Космос",
      board: { light: "#e3f2fd", dark: "#1a237e" },
      glyphs: { k: "🛸", q: "👽", r: "🛰️", b: "🚀", n: "☄️", p: "⭐" },
      hints: {
        k: "тарелка",
        q: "пришелец",
        r: "спутник",
        b: "ракета",
        n: "комета",
        p: "звезда",
      },
    },
    ocean: {
      id: "ocean",
      title: "Океан",
      board: { light: "#e0f7fa", dark: "#00695c" },
      glyphs: { k: "🐋", q: "🧜", r: "🪸", b: "🐙", n: "🐬", p: "🐟" },
      hints: {
        k: "кит",
        q: "русалка",
        r: "коралл",
        b: "осьминог",
        n: "дельфин",
        p: "рыба",
      },
    },
    sweets: {
      id: "sweets",
      title: "Сладости",
      board: { light: "#ffe0f0", dark: "#ad1457" },
      glyphs: { k: "🍰", q: "🧁", r: "🍫", b: "🍪", n: "🍩", p: "🍬" },
      hints: {
        k: "торт",
        q: "кекс",
        r: "шоколад",
        b: "печенье",
        n: "пончик",
        p: "конфета",
      },
    },
    zoo: {
      id: "zoo",
      title: "Зоопарк",
      board: { light: "#fff3e0", dark: "#ef6c00" },
      glyphs: { k: "🦁", q: "🐯", r: "🦒", b: "🐘", n: "🐴", p: "🐰" },
      hints: {
        k: "лев",
        q: "тигр",
        r: "жираф",
        b: "слон",
        n: "лошадь",
        p: "кролик",
      },
    },
    sports: {
      id: "sports",
      title: "Спорт",
      board: { light: "#e8f5e9", dark: "#2e7d32" },
      glyphs: { k: "🏆", q: "🥇", r: "🥅", b: "🏀", n: "⚽", p: "🎾" },
      hints: {
        k: "кубок",
        q: "медаль",
        r: "ворота",
        b: "мяч",
        n: "футбол",
        p: "теннис",
      },
    },
    robots: {
      id: "robots",
      title: "Роботы",
      board: { light: "#eceff1", dark: "#455a64" },
      glyphs: { k: "🤖", q: "💻", r: "🖥️", b: "⚙️", n: "🚗", p: "🔋" },
      hints: {
        k: "робот",
        q: "ноутбук",
        r: "монитор",
        b: "шестерёнка",
        n: "машина",
        p: "батарея",
      },
    },
    farm: {
      id: "farm",
      title: "Ферма",
      board: { light: "#f1f8e9", dark: "#558b2f" },
      glyphs: { k: "👨‍🌾", q: "👩‍🌾", r: "🏠", b: "🌾", n: "🐄", p: "🐣" },
      hints: {
        k: "фермер",
        q: "фермерша",
        r: "дом",
        b: "колос",
        n: "корова",
        p: "цыплёнок",
      },
    },
    verity: {
      id: "verity",
      title: "Верити",
      board: { light: "#fff8dc", dark: "#3d2b1f" },
      images: {
        k: "assets/verity/k.png",
        q: "assets/verity/q.png",
        r: "assets/verity/r.png",
        b: "assets/verity/b.png",
        n: "assets/verity/n.png",
        p: "assets/verity/p.png",
      },
      glyphs: { k: "😀", q: "💗", r: "😈", b: "💙", n: "😼", p: "🙂" },
      hints: {
        k: "Верити-король",
        q: "Lovity",
        r: "Cruelty",
        b: "Falsity",
        n: "ушастый Верити",
        p: "Верити",
      },
    },
    newyear: {
      id: "newyear",
      title: "Новый год",
      board: { light: "#fff4e5", dark: "#1b4d3e" },
      glyphs: { k: "🎅", q: "🤶", r: "🎁", b: "❄️", n: "🦌", p: "⛄" },
      hints: {
        k: "Дед Мороз",
        q: "Снегурочка",
        r: "подарок",
        b: "снежинка",
        n: "олень",
        p: "снеговик",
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
  const bossesScreen = document.getElementById("screen-bosses");
  const campaignScreen = document.getElementById("screen-campaign");
  const arcadeScreen = document.getElementById("screen-arcade");
  const wheelScreen = document.getElementById("screen-wheel");
  const chaosScreen = document.getElementById("screen-chaos");
  const collectionScreen = document.getElementById("screen-collection");
  const memoryScreen = document.getElementById("screen-memory");
  const boardScreen = document.getElementById("screen-board");
  const boardEl = document.getElementById("board");
  const promoOverlay = document.getElementById("promo-overlay");
  const promoChoices = document.getElementById("promo-choices");
  const statusEl = document.getElementById("board-status");
  const PROMO_TYPES = ["q", "r", "b", "n"];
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
  const btnDiffStart = document.getElementById("btn-diff-start");
  const btnDiffBack = document.getElementById("btn-diff-back");
  const teacherPanel = document.getElementById("teacher-panel");
  const teacherText = document.getElementById("teacher-text");
  const teacherHint = document.getElementById("teacher-hint");
  const levelGrid = document.getElementById("level-grid");
  const levelName = document.getElementById("level-name");
  const levelSelect = document.getElementById("level-select");
  const boardMeta = document.querySelector(".board-meta");
  const levelMeta = document.getElementById("level-meta");
  const btnAnalyze = document.getElementById("btn-analyze");
  const analyzeBar = document.getElementById("analyze-bar");
  const btnAnalyzePrev = document.getElementById("btn-analyze-prev");
  const btnAnalyzeNext = document.getElementById("btn-analyze-next");
  const btnAnalyzeExit = document.getElementById("btn-analyze-exit");
  const analyzePos = document.getElementById("analyze-pos");
  const infoLink = document.getElementById("info-link");
  const infoPopover = document.getElementById("info-popover");
  const helpLink = document.getElementById("help-link");
  const helpModal = document.getElementById("help-modal");
  const helpClose = document.getElementById("help-close");
  const styleOptions = document.getElementById("style-options");
  const stylePanel = document.getElementById("style-panel");
  const styleToggle = document.getElementById("style-toggle");
  const stylePreview = document.getElementById("style-preview");
  const styleLegend = document.getElementById("style-legend");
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

  let game = null;
  let selected = null;
  let legalTargets = [];
  let lastMove = null;
  let botTimer = null;
  let busy = false;
  let teacherOn = false;
  let difficulty = 3;
  let vsBot = true;
  let playMode = "bot"; // bot | hotseat | network | puzzle
  let myColor = null; // w | b | null
  let network = ChessNetwork.createNetwork();
  let hintUsed = false;
  let usedHintThisGame = false;
  let puzzleMode = null;
  let gameOver = false;
  let rematchPending = false;
  let customFen = null;
  let preferredColor = "w";
  let timeControlId = "off";
  let clock = null; // { w, b, base, inc, active, lastTick }
  let clockTimer = null;
  let matePuzzleIndex = 0;
  let lastPuzzleKind = "fork";
  let applyingNetworkMove = false;
  let activeBoss = null;
  let captureCombo = 0;
  let powers = { freeze: true, golden: true, fanfare: true };
  let freezeNextBot = false;
  let campaignStage = null;
  let arcade = null; // { score, left, timer }
  let arcadeMode = false;
  let bonusPowerRefill = false;
  let chaosMods = [];
  let treasureSquare = null;
  let treasureClaimed = false;
  let memoryState = null;
  let mateEffect = null;
  let pieceStyle = "classic";
  let previewStyle = null;
  let gameLog = [];
  let analyzeMode = false;
  let analyzeReviews = [];
  let analyzeIndex = -1;
  let analyzeSourceMode = "bot";



  function refreshAccountButton() {
    const user = ChessAccounts.currentUser();
    if (!user) {
      accountBtn.textContent = "аккаунт";
      accountBtn.title = "Войти по почте";
      return;
    }
    accountBtn.textContent = user.email.split("@")[0] || user.email;
    accountBtn.title = user.email + " · " + (user.progress.wins || 0) + " побед";
  }

  function showLoginPanel() {
    accountLoginPanel.hidden = false;
    accountRegisterPanel.hidden = true;
    accountNote.textContent =
      "Войдите по почте, чтобы сохранять прогресс на этом устройстве.";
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
      "</b></div>";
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

  async function handleAccountLogin() {
    try {
      const user = await ChessAccounts.login(
        accountEmail.value,
        accountPassword.value
      );
      applyAccountProgress(user);
      refreshAccountButton();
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
      renderAccountModal();
      accountNote.textContent = "Аккаунт создан. Добро пожаловать!";
    } catch (err) {
      regError.textContent = err.message || "Не удалось создать аккаунт";
    }
  }

  function handleAccountLogout() {
    ChessAccounts.logout();
    refreshAccountButton();
    renderAccountModal();
  }

  function playerSide() {
    if (playMode === "bot" || playMode === "puzzle") return myColor || "w";
    if (playMode === "network") return myColor;
    return null;
  }

  function botSide() {
    return playerSide() === "b" ? "w" : "b";
  }

  function didPlayerWin(loserColor) {
    if (playMode === "bot") return loserColor === botSide();
    if (playMode === "network") return Boolean(myColor) && loserColor !== myColor;
    if (playMode === "hotseat") return true;
    return false;
  }

  function didPlayerLose(loserColor) {
    if (playMode === "bot") return loserColor === playerSide();
    if (playMode === "network") return Boolean(myColor) && loserColor === myColor;
    return false;
  }

  async function handleGameEnd(kind, loserColor) {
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
    if (kind === "draw") {
      ChessExtras.bumpRating("draw");
      refreshExtrasPanel();
      return;
    }
    if (won) {
      const result = ChessAccounts.recordWin();
      ChessExtras.bumpRating("win");
      const streak = ChessExtras.bumpStreak(true);
      ChessExtras.petCheer(true);
      let xpGain = 28 + Math.min(40, (difficulty || 1) * 4);
      if (activeBoss) xpGain += 40;
      if (streak.n >= 2) xpGain += 10;
      grantXp(xpGain, "win");
      ChessFun.bumpRankPoints(12 + (activeBoss ? 10 : 0) + (chaosMods.length ? 8 : 0));
      ChessFun.addChestKeys(1);
      if (chaosMods.length) {
        const ev = ChessFun.getDailyEvent();
        if (ev && ev.kind === "chaos_chest") ChessFun.addChestKeys(1);
        ChessFun.unlockTitle("chaos");
        toastAchievement(ChessExtras.unlockAchievement("chaos"));
      }
      toastAchievement(ChessExtras.unlockAchievement("first_win"));
      if (!usedHintThisGame) {
        toastAchievement(ChessExtras.unlockAchievement("hintless"));
      }
      if (streak.n >= 3) {
        toastAchievement(ChessExtras.unlockAchievement("streak3"));
      }
      const qWin = ChessExtras.progressDailyQuest("win");
      if (qWin && qWin.done) {
        toastAchievement({ title: "Квест дня!", desc: qWin.title });
        grantXp(20);
      }
      if (activeBoss) {
        toastAchievement(ChessExtras.unlockAchievement(activeBoss.ach));
        const qBoss = ChessExtras.progressDailyQuest("boss");
        if (qBoss && qBoss.done) {
          toastAchievement({ title: "Квест дня!", desc: qBoss.title });
          grantXp(20);
        }
      }
      if (campaignStage && (campaignStage.type === "bot" || campaignStage.type === "boss")) {
        completeCampaignStage(campaignStage);
      }
      refreshAccountButton();
      refreshExtrasPanel();
      refreshHomeMeta();
      if (activeBoss) {
        await ChessCelebrate.showCelebration({
          title: activeBoss.emoji + " " + activeBoss.winLine,
          subtitle: "Победа над боссом «" + activeBoss.name + "»!",
          shareText: ChessExtras.shareText({
            title: "Я победил босса «" + activeBoss.name + "» на сайте Арсения!",
            detail: "Серия побед: " + streak.n + ".",
          }),
        });
      } else if (result && result.firstWin) {
        await ChessCelebrate.showFirstWinCelebration();
      } else if (streak.n >= 2) {
        await ChessCelebrate.showCelebration({
          title: "Серия x" + streak.n + "!",
          subtitle: seasonWinSub(),
          shareText: ChessExtras.shareText({
            title: "У меня серия из " + streak.n + " побед в шахматах Арсения!",
          }),
        });
      }
      return;
    }
    if (lost) {
      ChessAccounts.recordLoss();
      ChessExtras.bumpRating("loss");
      ChessExtras.bumpStreak(false);
      ChessExtras.petCheer(false);
      ChessFun.bumpRankPoints(-4);
      grantXp(6);
      if (activeBoss) {
        statusEl.textContent = activeBoss.emoji + " " + activeBoss.loseLine;
        ChessExtras.speak(activeBoss.loseLine);
      }
      refreshAccountButton();
      refreshExtrasPanel();
      refreshHomeMeta();
    }
  }

  function completeCampaignStage(stage) {
    if (!stage) return;
    const res = ChessExtras.clearCampaignStage(stage.id);
    grantXp(stage.xp || 40);
    ChessExtras.progressDailyQuest("campaign");
    toastAchievement({ title: "Этап пройден!", desc: stage.title });
    if (res.allDone) {
      toastAchievement(ChessExtras.unlockAchievement("campaign"));
      grantXp(150);
    }
    campaignStage = null;
  }

  function seasonWinSub() {
    return "Мы рады, что вы выбрали наш сайт";
  }


  function activeStyleId() {
    return previewStyle || pieceStyle;
  }

  function currentStyle() {
    return STYLES[activeStyleId()] || STYLES.classic;
  }

  function currentGlyphs() {
    return currentStyle().glyphs;
  }

  function glyphFor(piece) {
    if (!piece) return "";
    return currentGlyphs()[piece.type] || "";
  }

  function imageFor(pieceOrType) {
    const style = currentStyle();
    if (!style.images) return "";
    const type =
      typeof pieceOrType === "string" ? pieceOrType : pieceOrType && pieceOrType.type;
    return (type && style.images[type]) || "";
  }

  function fillPieceVisual(el, pieceOrType, color) {
    const type =
      typeof pieceOrType === "string" ? pieceOrType : pieceOrType && pieceOrType.type;
    const imgSrc = imageFor(type);
    el.replaceChildren();
    el.classList.toggle("has-image", Boolean(imgSrc));
    if (imgSrc) {
      const img = document.createElement("img");
      img.src = imgSrc;
      img.alt = (PIECE_NAMES[type] || type || "") + "";
      img.draggable = false;
      el.appendChild(img);
    } else {
      el.textContent =
        (typeof pieceOrType === "string"
          ? currentGlyphs()[pieceOrType]
          : glyphFor(pieceOrType)) || "";
    }
    if (color) {
      el.classList.toggle("white", color === "w");
      el.classList.toggle("black", color === "b");
    }
  }

  function renderStylePreview(styleId) {
    const id = styleId || activeStyleId();
    const style = STYLES[id] || STYLES.classic;
    const glyphs = style.glyphs;
    const board = style.board || STYLES.classic.board;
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

    stylePreview.className =
      "style-preview" +
      (style.themed === false ? " preview-classic" : " preview-themed") +
      (style.images ? " preview-images" : "");
    stylePreview.style.setProperty("--preview-light", board.light);
    stylePreview.style.setProperty("--preview-dark", board.dark);
    stylePreview.replaceChildren();
    rows.forEach((row, r) => {
      row.forEach((cell, c) => {
        const sq = document.createElement("div");
        sq.className = "pq " + ((r + c) % 2 === 0 ? "light" : "dark");
        const icon = document.createElement("span");
        icon.className = "picon " + (cell.c === "w" ? "white" : "black");
        if (style.images && style.images[cell.t]) {
          icon.classList.add("has-image");
          const img = document.createElement("img");
          img.src = style.images[cell.t];
          img.alt = "";
          img.draggable = false;
          icon.appendChild(img);
        } else {
          icon.textContent = glyphs[cell.t] || "";
        }
        sq.appendChild(icon);
        stylePreview.appendChild(sq);
      });
    });
  }

  function renderStyleLegend(styleId) {
    if (!styleLegend) return;
    const style = STYLES[styleId || activeStyleId()] || STYLES.classic;
    styleLegend.replaceChildren();
    const title = document.createElement("p");
    title.className = "style-legend-title";
    title.textContent = "Справка";
    styleLegend.appendChild(title);

    PIECE_ORDER.forEach((key) => {
      const row = document.createElement("div");
      row.className = "style-legend-row";

      const icon = document.createElement("span");
      icon.className = "style-legend-icon";
      if (style.images && style.images[key]) {
        icon.classList.add("has-image");
        const img = document.createElement("img");
        img.src = style.images[key];
        img.alt = "";
        img.draggable = false;
        icon.appendChild(img);
      } else {
        icon.textContent = style.glyphs[key] || "";
      }

      const text = document.createElement("span");
      text.className = "style-legend-text";
      const hint = (style.hints && style.hints[key]) || "";
      const piece = PIECE_NAMES[key];
      text.textContent =
        style.themed === false || hint === piece
          ? "это " + piece
          : hint + " — это " + piece;

      row.appendChild(icon);
      row.appendChild(text);
      styleLegend.appendChild(row);
    });
  }

  function applyPieceStyle() {
    const id = activeStyleId();
    const style = STYLES[id] || STYLES.classic;
    const board = style.board || STYLES.classic.board;

    document.body.classList.toggle("piece-style-themed", style.themed !== false);
    document.body.classList.toggle("piece-style-images", Boolean(style.images));
    document.body.style.setProperty("--light-sq", board.light);
    document.body.style.setProperty("--dark-sq", board.dark);

    styleOptions.querySelectorAll(".style-btn").forEach((btn) => {
      const on = btn.dataset.style === pieceStyle;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    renderStylePreview(id);
    renderStyleLegend(id);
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
    toastAchievement(ChessExtras.unlockAchievement("styles"));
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

  function hidePromotion() {
    if (promoOverlay) promoOverlay.hidden = true;
    if (promoChoices) promoChoices.replaceChildren();
  }

  function setLobbyLayout(onBoard) {
    document.body.classList.toggle("on-board", Boolean(onBoard));
    document.body.classList.toggle("lobby-home", !onBoard);
  }

  function hideAllScreens() {
    hidePromotion();
    home.hidden = true;
    modeScreen.hidden = true;
    difficultyScreen.hidden = true;
    networkScreen.hidden = true;
    if (bossesScreen) bossesScreen.hidden = true;
    if (campaignScreen) campaignScreen.hidden = true;
    if (arcadeScreen) arcadeScreen.hidden = true;
    if (wheelScreen) wheelScreen.hidden = true;
    if (chaosScreen) chaosScreen.hidden = true;
    if (collectionScreen) collectionScreen.hidden = true;
    if (memoryScreen) memoryScreen.hidden = true;
    boardScreen.hidden = true;
  }

  function toastXp(gain, leveled) {
    if (!gain) return;
    const el = document.createElement("div");
    el.className = "xp-toast";
    el.textContent = leveled
      ? "⬆ Новый уровень! +" + gain + " XP"
      : "+" + gain + " XP";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1400);
  }

  function grantXp(amount, reason) {
    let gain = amount || 0;
    const ev = ChessFun.getDailyEvent();
    if (ev && ev.kind === "xp_bonus") gain = Math.round(gain * ev.value);
    if (chaosHas("xp2") && reason === "win") gain = Math.round(gain * 2);
    const res = ChessExtras.addXp(gain);
    toastXp(res.gained, res.leveled);
    if (res.leveled) {
      ChessExtras.speak("Новый уровень " + res.level + "!");
      if (res.level >= 5) toastAchievement(ChessExtras.unlockAchievement("level5"));
      if (res.level >= 10) toastAchievement(ChessExtras.unlockAchievement("level10"));
      confettiBurst();
    }
    refreshHomeMeta();
    return res;
  }

  function refreshHomeMeta() {
    const streak = ChessExtras.getStreak();
    const pill = document.getElementById("streak-pill");
    if (pill) {
      if (streak.n > 0) {
        pill.hidden = false;
        pill.textContent =
          "🔥 Серия: " + streak.n + (streak.best > streak.n ? " · рекорд " + streak.best : "");
      } else if (streak.best > 0) {
        pill.hidden = false;
        pill.textContent = "🔥 Рекорд серии: " + streak.best;
      } else {
        pill.hidden = true;
      }
    }

    const prog = ChessExtras.getProgress();
    const lvl = document.getElementById("xp-level-label");
    const nums = document.getElementById("xp-numbers");
    const fill = document.getElementById("xp-fill");
    if (lvl) lvl.textContent = "Ур. " + prog.level;
    if (nums) nums.textContent = prog.into + " / " + prog.need;
    if (fill) {
      fill.style.width =
        Math.max(4, Math.min(100, (prog.into / Math.max(1, prog.need)) * 100)) + "%";
    }

    const pet = ChessExtras.getPet();
    const petEmoji = document.getElementById("pet-emoji");
    const petName = document.getElementById("pet-name");
    const petMood = document.getElementById("pet-mood");
    if (petEmoji) petEmoji.textContent = pet.emoji;
    if (petName) petName.textContent = pet.name;
    if (petMood) {
      petMood.textContent =
        pet.title + " · " + pet.mood + " · ♥ " + pet.happiness;
    }

    const quests = ChessExtras.getDailyQuests();
    const homeQuest = document.getElementById("home-quest");
    if (homeQuest) {
      homeQuest.hidden = false;
      homeQuest.innerHTML =
        "<strong>Квесты дня</strong><br>" +
        quests
          .map(
            (q) =>
              (q.done ? "✓ " : "○ ") +
              q.title +
              " (" +
              q.progress +
              "/" +
              q.target +
              ")"
          )
          .join("<br>");
    }
    const questList = document.getElementById("quest-panel-list");
    if (questList) {
      questList.innerHTML = "";
      quests.forEach((q) => {
        const li = document.createElement("li");
        li.textContent =
          (q.done ? "✓ " : "○ ") +
          q.title +
          " (" +
          q.progress +
          "/" +
          q.target +
          ")";
        questList.appendChild(li);
      });
    }

    const best = document.getElementById("arcade-best");
    if (best) best.textContent = String(ChessExtras.getArcadeBest());

    const rank = ChessFun.getRank();
    const rankPill = document.getElementById("rank-pill");
    if (rankPill) {
      rankPill.textContent =
        rank.emoji +
        " " +
        rank.label +
        " · " +
        rank.pts +
        (rank.nextAt != null ? " → " + rank.nextAt : "");
    }
    const ev = ChessFun.getDailyEvent();
    const banner = document.getElementById("event-banner");
    if (banner && ev) {
      banner.textContent = "📅 " + ev.title + ": " + ev.text;
    }
    const loot = ChessFun.getLoot();
    const titleMeta = ChessFun.TITLES.find((t) => t.id === loot.activeTitle);
    const nyTag = document.querySelector(".ny-tag");
    if (nyTag && titleMeta) {
      nyTag.textContent = titleMeta.label + " · Шахматы";
    }
  }

  function chaosHas(id) {
    return chaosMods.some((m) => m.id === id);
  }

  function syncChaosBanner() {
    const el = document.getElementById("chaos-banner");
    if (!el) return;
    if (!chaosMods.length) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    el.hidden = false;
    el.textContent = chaosMods
      .map((m) => m.emoji + " " + m.title)
      .join(" · ");
  }

  function applyBoardSkin() {
    if (!boardEl) return;
    ChessFun.BOARD_SKINS.forEach((s) => {
      if (s.className) boardEl.classList.remove(s.className);
    });
    const loot = ChessFun.getLoot();
    const skin = ChessFun.BOARD_SKINS.find((b) => b.id === loot.activeBoard);
    if (skin && skin.className) boardEl.classList.add(skin.className);
  }

  function showChaosLobby() {
    clearBotTimer();
    stopClockTicker();
    stopArcadeTimer();
    hideAllScreens();
    setLobbyLayout(false);
    if (chaosScreen) chaosScreen.hidden = false;
  }

  function startChaosGame() {
    chaosMods = ChessFun.rollChaosMods(2);
    treasureSquare = chaosHas("treasure") ? ChessFun.pickTreasureSquare() : null;
    treasureClaimed = false;
    const level = 2 + Math.floor(Math.random() * 5);
    difficulty = level;
    syncLevelUI();
    const opts = {
      myColor: "w",
      timeControlId: chaosHas("blitz") ? "5+0" : "off",
      chaos: true,
    };
    // blitz uses 5+0 as closest available; we'll shrink after start if needed
    startGame("bot", opts);
    if (chaosHas("blitz") && clock) {
      clock.w = 120000;
      clock.b = 120000;
      renderClocks();
    }
    if (chaosHas("powered")) {
      powers = { freeze: true, golden: true, fanfare: true };
      syncPowerBar();
    }
    syncChaosBanner();
    statusEl.textContent =
      "Хаос: " + chaosMods.map((m) => m.title).join(" + ");
    ChessExtras.speak("Хаос-режим! " + chaosMods.map((m) => m.title).join(" и "));
    toastAchievement({ title: "Хаос!", desc: statusEl.textContent });
  }

  function showCollection() {
    hideAllScreens();
    setLobbyLayout(false);
    if (collectionScreen) collectionScreen.hidden = false;
    renderCollection();
  }

  function renderCollection() {
    const loot = ChessFun.getLoot();
    const keys = document.getElementById("collection-keys");
    if (keys) keys.textContent = "Ключи от сундуков: " + (loot.keys || 0);
    const titles = document.getElementById("title-list");
    const boards = document.getElementById("board-skin-list");
    if (titles) {
      titles.innerHTML = "";
      ChessFun.TITLES.forEach((t) => {
        const owned = loot.titles.indexOf(t.id) >= 0;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = (owned ? "" : "🔒 ") + t.label;
        btn.disabled = !owned;
        btn.className = loot.activeTitle === t.id ? "is-on" : "";
        if (owned) {
          btn.addEventListener("click", () => {
            ChessFun.setActiveTitle(t.id);
            renderCollection();
            refreshHomeMeta();
          });
        }
        titles.appendChild(btn);
      });
    }
    if (boards) {
      boards.innerHTML = "";
      ChessFun.BOARD_SKINS.forEach((b) => {
        const owned = loot.boards.indexOf(b.id) >= 0;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = (owned ? "" : "🔒 ") + b.label;
        btn.disabled = !owned;
        btn.className = loot.activeBoard === b.id ? "is-on" : "";
        if (owned) {
          btn.addEventListener("click", () => {
            ChessFun.setActiveBoard(b.id);
            renderCollection();
            applyBoardSkin();
          });
        }
        boards.appendChild(btn);
      });
    }
  }

  function openChestFlow() {
    const res = ChessFun.openChest();
    if (!res.ok) {
      statusEl && (statusEl.textContent = "Нужен ключ! Выигрывай партии.");
      ChessExtras.speak("Нужен ключ от сундука");
      toastAchievement({ title: "Нет ключа", desc: "Победи, чтобы получить ключ" });
      return;
    }
    const loot = ChessFun.getLoot();
    if (loot.chestsOpened >= 3) {
      toastAchievement(ChessExtras.unlockAchievement("loot"));
    }
    let text = "Сундук пуст?";
    if (res.reward.kind === "xp") {
      grantXp(res.reward.amount);
      text = "Внутри +" + res.reward.amount + " XP!";
    } else if (res.reward.kind === "title") {
      text = "Новый титул: " + res.reward.item.label;
      toastAchievement({ title: "Титул!", desc: res.reward.item.label });
    } else if (res.reward.kind === "board") {
      text = "Новая доска: " + res.reward.item.label;
      toastAchievement({ title: "Доска!", desc: res.reward.item.label });
    }
    const wrap = document.createElement("div");
    wrap.className = "chest-modal";
    wrap.innerHTML =
      '<div class="chest-card"><div class="big">🧰</div><h2>Сундук!</h2><p>' +
      text +
      '</p><button type="button" class="btn btn-play-hero" id="chest-ok">Ура</button></div>';
    document.body.appendChild(wrap);
    confettiBurst();
    ChessExtras.speak(text);
    wrap.querySelector("#chest-ok").addEventListener("click", () => {
      wrap.remove();
      refreshHomeMeta();
    });
  }

  function showMemory() {
    hideAllScreens();
    setLobbyLayout(false);
    if (memoryScreen) memoryScreen.hidden = false;
    startMemoryGame();
  }

  function startMemoryGame() {
    const grid = document.getElementById("memory-grid");
    const status = document.getElementById("memory-status");
    if (!grid) return;
    const deck = ChessFun.memoryDeck();
    memoryState = {
      deck,
      open: [],
      locked: false,
      left: deck.length / 2,
      moves: 0,
    };
    grid.innerHTML = "";
    if (status) status.textContent = "Найди все пары фигур";
    deck.forEach((card, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "memory-card";
      btn.textContent = "❓";
      btn.addEventListener("click", () => onMemoryFlip(index, btn));
      grid.appendChild(btn);
    });
  }

  function onMemoryFlip(index, btn) {
    if (!memoryState || memoryState.locked) return;
    const card = memoryState.deck[index];
    if (!card || card.done || memoryState.open.some((o) => o.index === index)) return;
    btn.textContent = card.face;
    btn.classList.add("is-open");
    memoryState.open.push({ index, key: card.key, btn });
    if (memoryState.open.length < 2) return;
    memoryState.locked = true;
    memoryState.moves += 1;
    const [a, b] = memoryState.open;
    if (a.key === b.key) {
      memoryState.deck[a.index].done = true;
      memoryState.deck[b.index].done = true;
      a.btn.classList.add("is-done");
      b.btn.classList.add("is-done");
      a.btn.disabled = true;
      b.btn.disabled = true;
      memoryState.open = [];
      memoryState.locked = false;
      memoryState.left -= 1;
      ChessSfx.play("check");
      if (memoryState.left <= 0) {
        const ev = ChessFun.getDailyEvent();
        const mult = ev && ev.kind === "memory_xp" ? ev.value : 1;
        grantXp(Math.round(35 * mult));
        ChessFun.unlockTitle("memory");
        toastAchievement(ChessExtras.unlockAchievement("memory"));
        const status = document.getElementById("memory-status");
        if (status) status.textContent = "Победа! Ходов: " + memoryState.moves;
        ChessExtras.speak("Все пары найдены!");
        confettiBurst();
      }
      return;
    }
    setTimeout(() => {
      a.btn.textContent = "❓";
      b.btn.textContent = "❓";
      a.btn.classList.remove("is-open");
      b.btn.classList.remove("is-open");
      memoryState.open = [];
      memoryState.locked = false;
    }, 650);
  }

  function showCampaign() {
    clearBotTimer();
    stopClockTicker();
    stopArcadeTimer();
    clock = null;
    hideAllScreens();
    setLobbyLayout(false);
    if (campaignScreen) campaignScreen.hidden = false;
    buildCampaignList();
  }

  function buildCampaignList() {
    const list = document.getElementById("campaign-list");
    if (!list) return;
    list.innerHTML = "";
    ChessExtras.listCampaign().forEach((stage, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "campaign-item" + (stage.cleared ? " is-done" : "");
      btn.disabled = stage.locked;
      btn.innerHTML =
        "<strong>" +
        (i + 1) +
        ". " +
        stage.title +
        (stage.cleared ? " ✓" : "") +
        "</strong><small>" +
        (stage.locked ? "Сначала пройди предыдущий этап" : stage.blurb) +
        " · +" +
        stage.xp +
        " XP</small>";
      if (!stage.locked) {
        btn.addEventListener("click", () => startCampaignStage(stage));
      }
      list.appendChild(btn);
    });
  }

  function startCampaignStage(stage) {
    campaignStage = stage;
    if (stage.type === "bot") {
      difficulty = stage.level;
      syncLevelUI();
      startGame("bot", { myColor: "w", timeControlId: "off", campaign: stage });
      return;
    }
    if (stage.type === "boss") {
      startBossFight(stage.bossId);
      campaignStage = stage;
      return;
    }
    if (stage.type === "mate") {
      lastPuzzleKind = "mate";
      const p = ChessExtras.getMatePuzzle(0);
      startGame("puzzle", {
        fen: p.fen,
        puzzle: { goodTo: p.goodTo, goal: p.goal, kind: "mate" },
        myColor: "w",
        timeControlId: "off",
        campaign: stage,
      });
      return;
    }
    if (stage.type === "fork") {
      lastPuzzleKind = "fork";
      const p = ChessExtras.getForkPuzzle();
      startGame("puzzle", {
        fen: p.fen,
        puzzle: { goodTo: p.goodTo, goal: p.goal, kind: "fork" },
        myColor: "w",
        timeControlId: "off",
        campaign: stage,
      });
    }
  }

  function showArcadeLobby() {
    clearBotTimer();
    stopClockTicker();
    stopArcadeTimer();
    clock = null;
    hideAllScreens();
    setLobbyLayout(false);
    if (arcadeScreen) arcadeScreen.hidden = false;
    refreshHomeMeta();
  }

  function showWheel() {
    clearBotTimer();
    stopClockTicker();
    hideAllScreens();
    setLobbyLayout(false);
    if (wheelScreen) wheelScreen.hidden = false;
    const hint = document.getElementById("wheel-hint");
    const spinBtn = document.getElementById("btn-wheel-spin");
    const result = document.getElementById("wheel-result");
    const can = ChessExtras.canSpinWheel();
    if (hint) {
      hint.textContent = can
        ? "Бесплатно 1 раз в день — крутани!"
        : "Уже крутили сегодня. Завтра будет новое!";
    }
    if (spinBtn) spinBtn.disabled = !can;
    if (result) result.textContent = "";
    const stage = document.getElementById("wheel-stage");
    if (stage) stage.style.transform = "rotate(0deg)";
  }

  function stopArcadeTimer() {
    if (arcade && arcade.timer) {
      clearInterval(arcade.timer);
      arcade.timer = null;
    }
  }

  function syncArcadeHud() {
    const hud = document.getElementById("arcade-hud");
    const t = document.getElementById("arcade-time");
    const s = document.getElementById("arcade-score");
    if (!hud) return;
    if (!arcade) {
      hud.hidden = true;
      return;
    }
    hud.hidden = false;
    if (t) t.textContent = String(Math.max(0, arcade.left));
    if (s) s.textContent = String(arcade.score);
  }

  function endArcade() {
    if (!arcade) return;
    stopArcadeTimer();
    const score = arcade.score;
    const best = ChessExtras.setArcadeBest(score);
    gameOver = true;
    arcade = null;
    syncArcadeHud();
    grantXp(15 + score * 2);
    ChessExtras.progressDailyQuest("arcade");
    if (score >= 50) toastAchievement(ChessExtras.unlockAchievement("arcade50"));
    ChessCelebrate.showCelebration({
      title: "Аркада: " + score + " очков!",
      subtitle: "Рекорд: " + best,
      shareText: ChessExtras.shareText({
        title: "Набрал " + score + " в шахматной аркаде Арсения!",
      }),
    });
    showRematchButton(true);
    statusEl.textContent = "Время! Счёт: " + score;
  }

  function loadNextArcadePuzzle() {
    const list = ChessExtras.listMatePuzzles();
    const p = list[Math.floor(Math.random() * list.length)];
    puzzleMode = { goodTo: p.goodTo, goal: p.goal, kind: "mate", arcade: true };
    game = ChessGame.createGame(p.fen);
    gameLog = [];
    lastMove = null;
    mateEffect = null;
    clearSelection();
    gameOver = false;
    busy = false;
    renderBoard();
    renderMoveLog();
    statusEl.textContent = p.goal;
  }

  function startArcadeRun() {
    campaignStage = null;
    activeBoss = null;
    arcadeMode = true;
    stopArcadeTimer();
    arcade = { score: 0, left: 60, timer: null };
    playMode = "puzzle";
    vsBot = false;
    myColor = "w";
    powers = { freeze: false, golden: false, fanfare: false };
    startClock("off");
    showBoard();
    syncPowerBar();
    syncArcadeHud();
    loadNextArcadePuzzle();
    arcade.timer = setInterval(() => {
      if (!arcade) return;
      arcade.left -= 1;
      syncArcadeHud();
      if (arcade.left <= 0) endArcade();
    }, 1000);
    ChessExtras.speak("Аркада! Шестьдесят секунд.");
  }

  function onWheelSpin() {
    if (!ChessExtras.canSpinWheel()) return;
    const stage = document.getElementById("wheel-stage");
    const spinBtn = document.getElementById("btn-wheel-spin");
    const resultEl = document.getElementById("wheel-result");
    if (spinBtn) spinBtn.disabled = true;
    const turns = 4 + Math.floor(Math.random() * 3);
    const angle = turns * 360 + Math.floor(Math.random() * 360);
    if (stage) stage.style.transform = "rotate(" + angle + "deg)";
    setTimeout(() => {
      const res = ChessExtras.spinWheel();
      if (!res) return;
      toastAchievement(ChessExtras.unlockAchievement("wheel"));
      if (res.prize.kind === "powers") {
        bonusPowerRefill = true;
        powers = { freeze: true, golden: true, fanfare: true };
      }
      if (res.xpResult && res.xpResult.leveled) {
        if (res.xpResult.level >= 5) {
          toastAchievement(ChessExtras.unlockAchievement("level5"));
        }
        if (res.xpResult.level >= 10) {
          toastAchievement(ChessExtras.unlockAchievement("level10"));
        }
      }
      if (resultEl) resultEl.textContent = "Приз: " + res.prize.label + "!";
      ChessExtras.speak("Приз: " + res.prize.label);
      confettiBurst();
      refreshHomeMeta();
      const hint = document.getElementById("wheel-hint");
      if (hint) hint.textContent = "Уже крутили сегодня. Завтра будет новое!";
    }, 2500);
  }

  function showBosses() {
    clearBotTimer();
    stopClockTicker();
    clock = null;
    hideAllScreens();
    setLobbyLayout(false);
    if (bossesScreen) bossesScreen.hidden = false;
    buildBossGrid();
  }

  function buildBossGrid() {
    const grid = document.getElementById("boss-grid");
    if (!grid || grid.dataset.ready === "1") return;
    grid.dataset.ready = "1";
    ChessExtras.BOSSES.forEach((boss) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "boss-card";
      btn.style.boxShadow = "inset 0 0 0 1px " + boss.accent + "55";
      btn.innerHTML =
        '<span class="boss-emoji" aria-hidden="true">' +
        boss.emoji +
        "</span><h3>" +
        boss.name +
        '</h3><span class="boss-meta">ур. ' +
        boss.level +
        "</span><p>" +
        boss.blurb +
        "</p>";
      btn.addEventListener("click", () => startBossFight(boss.id));
      grid.appendChild(btn);
    });
  }

  function showBossIntro(boss) {
    return new Promise((resolve) => {
      const wrap = document.createElement("div");
      wrap.className = "boss-intro";
      wrap.innerHTML =
        '<div class="boss-intro-card"><div class="boss-emoji">' +
        boss.emoji +
        "</div><h2>" +
        boss.name +
        "</h2><p>" +
        boss.intro +
        '</p><button type="button" class="btn btn-play-hero" id="boss-intro-go">В бой!</button></div>';
      document.body.appendChild(wrap);
      ChessExtras.speak(boss.name + ". " + boss.intro);
      const go = wrap.querySelector("#boss-intro-go");
      const done = () => {
        wrap.remove();
        resolve();
      };
      go.addEventListener("click", done);
      setTimeout(done, 5000);
    });
  }

  async function startBossFight(bossId) {
    const keptCampaign = campaignStage;
    const boss = ChessExtras.getBoss(bossId);
    activeBoss = boss;
    difficulty = boss.level;
    syncLevelUI();
    await showBossIntro(boss);
    campaignStage = keptCampaign;
    startGame("bot", {
      myColor: "w",
      timeControlId: "off",
      boss: boss,
      campaign: keptCampaign || undefined,
    });
    statusEl.textContent = boss.emoji + " " + boss.name + " · ур. " + boss.level;
  }

  function syncPowerBar() {
    const bar = document.getElementById("power-bar");
    if (!bar) return;
    const show = playMode === "bot" && !analyzeMode;
    bar.hidden = !show;
    ["freeze", "golden", "fanfare"].forEach((id) => {
      const btn = document.getElementById("power-" + id);
      if (btn) btn.disabled = !powers[id];
    });
  }

  function showComboFloat(n) {
    const el = document.createElement("div");
    el.className = "combo-float";
    el.textContent = "КОМБО x" + n + "!";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }

  function confettiBurst() {
    for (let i = 0; i < 14; i++) {
      const flake = document.createElement("span");
      flake.className = "emoji-float";
      flake.textContent = ["🎆", "✨", "❄", "⭐", "🎉"][i % 5];
      flake.style.left = 20 + Math.random() * 60 + "%";
      flake.style.top = 30 + Math.random() * 40 + "%";
      flake.style.fontSize = 1.2 + Math.random() * 1.6 + "rem";
      document.body.appendChild(flake);
      setTimeout(() => flake.remove(), 1100);
    }
  }

  async function usePower(id) {
    if (!powers[id] || playMode !== "bot" || gameOver || analyzeMode || busy) return;
    if (id === "freeze") {
      powers.freeze = false;
      freezeNextBot = true;
      statusEl.textContent = "❄️ Заморозка! Бот замедлен и ослаблен";
      ChessExtras.speak("Заморозка! Бот замешкался.");
      showEmojiBurst("❄️");
    } else if (id === "golden") {
      const state = game.getState();
      if (state.turn !== playerSide()) {
        statusEl.textContent = "Золотой ход только в свой ход";
        return;
      }
      powers.golden = false;
      const moves = collectMoves();
      if (!moves.length) return;
      const best = ChessBot.pickMove(game, moves, Math.max(difficulty, 6)) || moves[0];
      statusEl.textContent = "✨ Золотой ход!";
      ChessExtras.speak("Золотой ход!");
      showEmojiBurst("✨");
      syncPowerBar();
      const result = await performMove(best, state.turn, moves, best.promotion ? "q" : null);
      if (result && result.ok) scheduleBotMove();
      return;
    } else if (id === "fanfare") {
      powers.fanfare = false;
      confettiBurst();
      ChessSfx.play("mate");
      const line = activeBoss
        ? activeBoss.taunt
        : "Ты справишься! Давай ещё один сильный ход.";
      statusEl.textContent = "🎆 " + line;
      ChessExtras.speak(line);
    }
    syncPowerBar();
  }

  function showHome() {
    stopClockTicker();
    stopArcadeTimer();
    arcade = null;
    arcadeMode = false;
    chaosMods = [];
    treasureSquare = null;
    clock = null;
    clearBotTimer();
    disconnectNetwork();
    activeBoss = null;
    campaignStage = null;
    hideAllScreens();
    setLobbyLayout(false);
    home.hidden = false;
    refreshHomeMeta();
  }

  function showMode() {
    clearBotTimer();
    stopClockTicker();
    clock = null;
    hideAllScreens();
    setLobbyLayout(false);
    modeScreen.hidden = false;
    refreshHomeMeta();
  }


  function setNetStatus(text, isError) {
    netStatus.textContent = text || "";
    netStatus.classList.toggle("is-error", Boolean(isError));
  }

  function disconnectNetwork() {
    if (network) network.disconnect();
    stopClockTicker();
    clock = null;
    myColor = null;
    if (netCodeDisplay) {
      netCodeDisplay.hidden = true;
      netCodeDisplay.textContent = "";
    }
    setNetStatus("");
  }

  function showNetwork() {
    clearBotTimer();
    hideAllScreens();
    setLobbyLayout(false);
    networkScreen.hidden = false;
    setNetStatus("");
    if (netCodeInput) netCodeInput.value = "";
    if (netCodeDisplay) {
      netCodeDisplay.hidden = true;
      netCodeDisplay.textContent = "";
    }
  }

  function showDifficulty() {
    clearBotTimer();
    stopClockTicker();
    clock = null;
    hideAllScreens();
    setLobbyLayout(false);
    difficultyScreen.hidden = false;
    syncLevelUI();
  }

  function showBoard() {
    hideAllScreens();
    setLobbyLayout(true);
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

  function boardFlipped() {
    return myColor === "b";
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
    if (analyzeMode) return "Анализ партии";
    if (state.status === "checkmate") {
      if (playMode === "bot") {
        return state.turn === playerSide()
          ? "Мат. Победил бот"
          : "Мат. Вы победили!";
      }
      if (playMode === "network" && myColor) {
        return state.turn === myColor ? "Мат. Поражение" : "Мат. Победа!";
      }
      return state.turn === "w" ? "Мат. Победили чёрные" : "Мат. Победили белые";
    }
    if (state.status === "stalemate") return "Пат — ничья";

    if (playMode === "bot") {
      const mine = state.turn === playerSide();
      if (busy || !mine) {
        return difficulty === 8 ? "Магнус считает…" : "Ход бота…";
      }
      if (state.status === "check") return "Шах! Ваш ход";
      return difficulty === 8
        ? "Ваш ход · Магнус"
        : "Ваш ход · ур. " + difficulty;
    }

    if (playMode === "puzzle") {
      if (puzzleMode && puzzleMode.goal) return puzzleMode.goal;
      return state.status === "check" ? "Шах! Найди ход" : "Найди лучший ход";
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
    if (!teacherOn && !analyzeMode) return;
    teacherText.innerHTML = "";
    let speakText = "";
    if (review) {
      const grade = document.createElement("span");
      grade.className = "teacher-grade " + review.grade;
      grade.textContent = review.gradeLabel;
      teacherText.appendChild(grade);
      teacherText.appendChild(document.createTextNode(" " + review.text));
      teacherHint.textContent = review.hint || "";
      speakText = (review.gradeLabel || "") + ". " + (review.text || "");
      if (review.grade === "good" && /вилк/i.test(review.text || "")) {
        toastAchievement(ChessExtras.unlockAchievement("fork"));
      }
      if (/детск/i.test(review.text || "")) {
        toastAchievement(ChessExtras.unlockAchievement("scholar"));
      }
    } else {
      teacherText.textContent = analyzeMode
        ? "Листай ходы — разберу партию."
        : playMode === "bot"
          ? "Включено. Смотрю вилки, детский мат и зевки."
          : playMode === "network"
            ? "Включено. Оцениваю ходы в сетевой партии."
            : "Включено. Оцениваю ходы белых и чёрных на одном экране.";
      teacherHint.textContent = "";
    }
    if (speakText) ChessExtras.speak(speakText);
  }

  function toastAchievement(meta) {
    if (!meta) return;
    const el = document.createElement("div");
    el.className = "toast-ach";
    el.textContent = "🏆 " + meta.title;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
    refreshExtrasPanel();
  }

  function renderMoveLog() {
    const logEl = document.getElementById("move-log");
    if (!logEl) return;
    const lines = [];
    for (let i = 0; i < gameLog.length; i += 2) {
      const n = Math.floor(i / 2) + 1;
      const w = gameLog[i] ? moveLabel(gameLog[i], i).replace(/^\d+\.?\s*/, "") : "";
      const b = gameLog[i + 1]
        ? moveLabel(gameLog[i + 1], i + 1).replace(/^\d+\.+\s*/, "")
        : "";
      lines.push(n + ". " + w + (b ? "  " + b : ""));
    }
    logEl.textContent = lines.length ? lines.join("\n") : "Ходов пока нет";
  }

  function isChaosFogged(piece, r, c, state) {
    if (!chaosHas("fog") || !piece) return false;
    const mine = playerSide() || "w";
    if (piece.color === mine) return false;
    if (piece.type === "k" && state.status === "check") return false;
    if (
      lastMove &&
      ((lastMove.to.r === r && lastMove.to.c === c) ||
        (lastMove.from.r === r && lastMove.from.c === c))
    ) {
      return false;
    }
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const rr = r + dr;
        const cc = c + dc;
        if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
        const n = state.board[rr][cc];
        if (n && n.color === mine) return false;
      }
    }
    return true;
  }

  function renderBoard() {
    const state = game.getState();
    if (!(arcade && puzzleMode && puzzleMode.arcade)) {
      statusEl.textContent = statusText(state);
    }
    boardEl.replaceChildren();
    boardEl.classList.toggle("flipped", boardFlipped());
    applyBoardSkin();

    const targetKeys = new Set(
      legalTargets.map((m) => m.to.r + "," + m.to.c)
    );

    const order = boardFlipped()
      ? [7, 6, 5, 4, 3, 2, 1, 0]
      : [0, 1, 2, 3, 4, 5, 6, 7];

    for (let ri = 0; ri < 8; ri++) {
      for (let ci = 0; ci < 8; ci++) {
        const r = order[ri];
        const c = order[ci];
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
        if (
          treasureSquare &&
          !treasureClaimed &&
          treasureSquare.r === r &&
          treasureSquare.c === c
        ) {
          classes.push("is-treasure");
        }

        square.className = classes.join(" ");
        square.setAttribute("role", "gridcell");
        square.dataset.r = String(r);
        square.dataset.c = String(c);

        if (piece) {
          const span = document.createElement("span");
          span.className = "piece " + (piece.color === "w" ? "white" : "black");
          fillPieceVisual(span, piece, piece.color);
          if (isChaosFogged(piece, r, c, state)) {
            span.classList.add("is-fogged");
          }
          if (
            state.status === "check" &&
            piece.type === "k" &&
            piece.color === state.turn
          ) {
            span.classList.add("in-check");
          }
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
      fillPieceVisual(fly, piece, piece.color);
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

  function moveLabel(entry, index) {
    const n = Math.floor(index / 2) + 1;
    const piece = entry.piece || "";
    const from = ChessGame.sq(entry.from.r, entry.from.c);
    const to = ChessGame.sq(entry.to.r, entry.to.c);
    const prefix = entry.side === "w" ? n + ". " : n + "... ";
    return prefix + (piece ? piece + " " : "") + from + "→" + to;
  }

  function syncAnalyzeButton() {
    if (!btnAnalyze) return;
    btnAnalyze.hidden = analyzeMode || gameLog.length < 1;
  }

  function reviewAndShow(before, move, side, alternatives) {
    if (analyzeMode) return;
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
      moveIndex: gameLog.length,
    });
    setTeacherComment(review);
  }

  function recordMove(move, side, beforePiece, promotionType) {
    gameLog.push({
      from: { r: move.from.r, c: move.from.c },
      to: { r: move.to.r, c: move.to.c },
      promotion: move.promotion ? promotionType || "q" : null,
      enPassant: Boolean(move.enPassant),
      castle: Boolean(move.castle),
      side,
      piece: beforePiece ? ChessTeacher.NAMES[beforePiece.type] : "",
      vsBot: playMode === "bot",
    });
    syncAnalyzeButton();
  }

  function promotionTypeOf(entry) {
    if (!entry || !entry.promotion) return undefined;
    if (typeof entry.promotion === "string") return entry.promotion;
    return "q";
  }

  function askPromotion(color) {
    return new Promise((resolve) => {
      if (!promoOverlay || !promoChoices) {
        resolve("q");
        return;
      }
      const style = currentStyle();
      promoChoices.replaceChildren();
      PROMO_TYPES.forEach((type) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "promo-btn";
        btn.dataset.type = type;
        btn.setAttribute("aria-label", PIECE_NAMES[type] || type);
        if (style.images && style.images[type]) {
          btn.classList.add("has-image");
          const img = document.createElement("img");
          img.src = style.images[type];
          img.alt = "";
          img.draggable = false;
          if (color === "b") {
            img.style.filter =
              "brightness(0.48) saturate(0.85) contrast(1.2)";
          }
          btn.appendChild(img);
        } else {
          btn.textContent = (style.glyphs && style.glyphs[type]) || type;
        }
        btn.addEventListener("click", () => {
          promoOverlay.hidden = true;
          promoChoices.replaceChildren();
          resolve(type);
        });
        promoChoices.appendChild(btn);
      });
      promoOverlay.hidden = false;
    });
  }

  function showAnalyzeAt(index) {
    if (!analyzeReviews.length) return;
    analyzeIndex = Math.max(-1, Math.min(index, analyzeReviews.length - 1));
    game = ChessGame.createGame();
    lastMove = null;
    mateEffect = null;
    clearSelection();

    for (let i = 0; i <= analyzeIndex; i++) {
      const m = gameLog[i];
      game.move(m.from, m.to, promotionTypeOf(m));
      if (i === analyzeIndex) {
        lastMove = { from: { ...m.from }, to: { ...m.to } };
      }
    }

    if (analyzePos) {
      analyzePos.textContent =
        analyzeIndex < 0
          ? "Старт"
          : moveLabel(gameLog[analyzeIndex], analyzeIndex) +
            " · " +
            (analyzeIndex + 1) +
            "/" +
            analyzeReviews.length;
    }
    if (btnAnalyzePrev) btnAnalyzePrev.disabled = analyzeIndex < 0;
    if (btnAnalyzeNext) {
      btnAnalyzeNext.disabled = analyzeIndex >= analyzeReviews.length - 1;
    }

    renderBoard();
    teacherOn = true;
    btnTeacher.classList.add("is-on");
    btnTeacher.setAttribute("aria-pressed", "true");
    teacherPanel.hidden = false;
    if (analyzeIndex < 0) {
      setTeacherComment({
        grade: "ok",
        gradeLabel: "Старт",
        text: "Начало партии. Листай ходы — разберу вилки, детский мат и ошибки.",
        hint: "Ищи вилки конём и не зевай f7 — классика детского мата.",
      });
    } else {
      setTeacherComment(analyzeReviews[analyzeIndex]);
    }
  }

  function enterAnalyze() {
    if (gameLog.length < 1) return;
    clearBotTimer();
    analyzeSourceMode = playMode;
    analyzeMode = true;
    busy = false;
    const result = ChessTeacher.analyzeGame(gameLog);
    analyzeReviews = result.reviews || [];
    if (analyzeBar) analyzeBar.hidden = false;
    if (btnAnalyze) btnAnalyze.hidden = true;
    if (levelMeta) levelMeta.hidden = true;
    showAnalyzeAt(analyzeReviews.length - 1);
  }

  function exitAnalyze() {
    analyzeMode = false;
    if (analyzeBar) analyzeBar.hidden = true;
    if (levelMeta) levelMeta.hidden = playMode !== "bot";
    syncAnalyzeButton();
    // восстановить финальную позицию партии
    game = ChessGame.createGame();
    lastMove = null;
    for (let i = 0; i < gameLog.length; i++) {
      const m = gameLog[i];
      game.move(m.from, m.to, promotionTypeOf(m));
      lastMove = { from: { ...m.from }, to: { ...m.to } };
    }
    clearSelection();
    renderBoard();
    if (teacherOn) {
      setTeacherComment({
        grade: "ok",
        gradeLabel: "Разбор",
        text: "Анализ закрыт. Можно снова листать партию кнопкой «Анализ партии».",
        hint: "",
      });
    }
  }

  async function performMove(move, side, alternatives, forcedPromotion) {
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

    let promotionType = forcedPromotion || null;
    if (move.promotion && !promotionType) {
      busy = true;
      clearSelection();
      renderBoard();
      promotionType = await askPromotion(piece ? piece.color : side);
    }
    if (move.promotion && !promotionType) promotionType = "q";

    busy = true;
    clearSelection();
    renderBoard();
    if (captured) {
      await animateCaptureFall(captureSquare, captured);
    }
    await animatePiece(move.from, move.to, piece);

    const result = game.move(move.from, move.to, promotionType);
    if (!result || result === false || result.needsPromotion) {
      busy = false;
      renderBoard();
      return false;
    }

    lastMove = { from: { ...move.from }, to: { ...move.to } };
    if (!analyzeMode) {
      recordMove(move, side, piece, promotionType);
      reviewAndShow(before, move, side, alts);
      renderMoveLog();
    }
    renderBoard();

    if (captured) ChessSfx.play("capture");
    else ChessSfx.play("move");
    if (result.status === "check") ChessSfx.play("check");
    onMoveClock(side);

    if (!analyzeMode && side === playerSide()) {
      if (captured) {
        captureCombo += 1;
        if (captureCombo >= 2) {
          showComboFloat(captureCombo);
          ChessSfx.play("check");
          if (captureCombo === 2) {
            const q = ChessExtras.progressDailyQuest("combo");
            if (q && q.done) toastAchievement({ title: "Квест дня!", desc: q.title });
          }
          if (captureCombo >= 3) {
            toastAchievement(ChessExtras.unlockAchievement("combo3"));
          }
        }
      } else {
        captureCombo = 0;
      }
    } else if (!analyzeMode && side !== playerSide()) {
      captureCombo = 0;
    }

    if (activeBoss && side === botSide() && Math.random() < 0.28) {
      statusEl.textContent = activeBoss.emoji + " " + activeBoss.taunt;
    }
    if (chaosHas("jester") && side === botSide() && Math.random() < 0.35) {
      const jokes = [
        "🃏 Упс, а так можно было?",
        "🃏 Я перепутал коня с ёлкой!",
        "🃏 Хаос одобряет этот ход!",
      ];
      statusEl.textContent = jokes[Math.floor(Math.random() * jokes.length)];
    }
    if (
      !analyzeMode &&
      side === playerSide() &&
      treasureSquare &&
      !treasureClaimed &&
      move.to.r === treasureSquare.r &&
      move.to.c === treasureSquare.c
    ) {
      treasureClaimed = true;
      grantXp(40);
      confettiBurst();
      showEmojiBurst("💎");
      ChessExtras.speak("Клад найден!");
      statusEl.textContent = "💎 Клад! +40 XP";
    }

    if (
      playMode === "network" &&
      !applyingNetworkMove &&
      network &&
      network.isConnected()
    ) {
      network.sendMove(move, promotionType);
    }

    if (puzzleMode && puzzleMode.goodTo) {
      const hit = puzzleMode.goodTo.some(
        (t) => t.r === move.to.r && t.c === move.to.c
      );
      if (hit) {
        if (arcade && puzzleMode.arcade) {
          arcade.score += 10;
          syncArcadeHud();
          ChessSfx.play("mate");
          showComboFloat(Math.floor(arcade.score / 10));
          statusEl.textContent = "Ещё! +10";
          busy = false;
          loadNextArcadePuzzle();
          return result;
        }
        statusEl.textContent = "Верно! Задание выполнено.";
        ChessExtras.speak("Отлично! Задание выполнено.");
        if (puzzleMode.kind === "mate") {
          toastAchievement(ChessExtras.unlockAchievement("mate1"));
          const q = ChessExtras.progressDailyQuest("mate");
          if (q && q.done) toastAchievement({ title: "Квест дня!", desc: q.title });
          grantXp(22);
        } else {
          toastAchievement(ChessExtras.unlockAchievement("fork"));
          grantXp(18);
        }
        if (
          campaignStage &&
          (campaignStage.type === "mate" || campaignStage.type === "fork")
        ) {
          completeCampaignStage(campaignStage);
        }
        puzzleMode = null;
        gameOver = true;
        showRematchButton(true);
      } else if (puzzleMode.kind === "mate" && !(arcade && puzzleMode.arcade)) {
        statusEl.textContent = "Не мат. Попробуй другой ход (Отменить).";
        ChessExtras.speak("Не мат. Попробуй другой ход.");
      }
    }

    if (result.status === "checkmate") {
      const loser = game.getState().turn;
      gameOver = true;
      ChessSfx.play("mate");
      await animateCheckmateDefeat(loser);
      await handleGameEnd("mate", loser);
      showRematchButton(true);
      syncAnalyzeButton();
    } else if (result.status === "stalemate") {
      gameOver = true;
      await handleGameEnd("draw");
      showRematchButton(true);
      syncAnalyzeButton();
    }

    busy = false;
    renderBoard();
    return result;
  }

  function showRematchButton(show) {
    const btn = document.getElementById("btn-rematch");
    if (btn) btn.hidden = !show;
  }

  function stopClockTicker() {
    if (clockTimer) {
      clearInterval(clockTimer);
      clockTimer = null;
    }
  }

  function renderClocks() {
    const bar = document.getElementById("clock-bar");
    const elW = document.getElementById("clock-w");
    const elB = document.getElementById("clock-b");
    if (!bar || !elW || !elB) return;
    if (!clock) {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    elW.textContent = ChessExtras.formatClock(clock.w);
    elB.textContent = ChessExtras.formatClock(clock.b);
    elW.classList.toggle("is-active", clock.active === "w");
    elB.classList.toggle("is-active", clock.active === "b");
    elW.classList.toggle("is-low", clock.w <= 20000);
    elB.classList.toggle("is-low", clock.b <= 20000);
  }

  function tickClock() {
    if (!clock || gameOver || analyzeMode) return;
    const now = Date.now();
    const dt = now - clock.lastTick;
    clock.lastTick = now;
    if (!clock.active) return;
    clock[clock.active] -= dt;
    if (clock[clock.active] <= 0) {
      clock[clock.active] = 0;
      renderClocks();
      const loser = clock.active;
      gameOver = true;
      stopClockTicker();
      statusEl.textContent =
        loser === "w" ? "Время белых вышло" : "Время чёрных вышло";
      ChessSfx.play("mate");
      handleGameEnd("mate", loser);
      showRematchButton(true);
      renderBoard();
      return;
    }
    renderClocks();
  }

  function startClock(tcId) {
    stopClockTicker();
    const tc = ChessExtras.getTimeControl(tcId || timeControlId);
    if (!tc || !tc.base) {
      clock = null;
      renderClocks();
      return;
    }
    const ms = tc.base * 1000;
    clock = {
      w: ms,
      b: ms,
      base: tc.base,
      inc: tc.inc,
      active: "w",
      lastTick: Date.now(),
    };
    renderClocks();
    clockTimer = setInterval(tickClock, 200);
  }

  function onMoveClock(sideMoved) {
    if (!clock || gameOver) return;
    if (clock.inc > 0) clock[sideMoved] += clock.inc * 1000;
    const state = game.getState();
    if (state.status === "checkmate" || state.status === "stalemate") {
      clock.active = null;
      stopClockTicker();
      renderClocks();
      return;
    }
    clock.active = state.turn;
    clock.lastTick = Date.now();
    renderClocks();
  }

  function scheduleBotMove() {
    if (!vsBot || analyzeMode) return;
    clearBotTimer();
    const state = game.getState();
    const bot = botSide();
    if (
      state.turn !== bot ||
      state.status === "checkmate" ||
      state.status === "stalemate"
    ) {
      busy = false;
      renderBoard();
      return;
    }

    busy = true;
    renderBoard();

    const frozen = freezeNextBot;
    if (frozen) freezeNextBot = false;
    // пауза «думает», чтобы ход не выглядел мгновенным
    let thinkMs =
      difficulty === 8
        ? 1100 + Math.floor(Math.random() * 700)
        : 650 + difficulty * 90 + Math.floor(Math.random() * 450);
    if (frozen) thinkMs += 2200;
    let botLevel = frozen ? 1 : difficulty;
    if (chaosHas("jester") && Math.random() < 0.45) botLevel = 1;
    botTimer = setTimeout(async () => {
      botTimer = null;
      const now = game.getState();
      if (now.turn !== bot) {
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

      const choice = ChessBot.pickMove(game, moves, botLevel);
      await performMove(choice, bot, moves, choice.promotion ? "q" : null);
    }, thinkMs);
  }

  async function onSquareClick(event) {
    if (!game || busy || analyzeMode || gameOver) return;

    const state = game.getState();
    if (state.status === "checkmate" || state.status === "stalemate") return;

    if (
      (playMode === "bot" || playMode === "puzzle") &&
      state.turn !== playerSide()
    ) {
      return;
    }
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
      ChessSfx.play("select");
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
    stopClockTicker();
    if (analyzeMode) exitAnalyze();
    hidePromotion();
    playMode = mode;
    vsBot = mode === "bot";
    if (mode === "bot") {
      myColor =
        options && options.myColor
          ? options.myColor
          : preferredColor === "b"
            ? "b"
            : "w";
    } else {
      myColor = options && options.myColor ? options.myColor : null;
    }
    customFen = options && options.fen ? options.fen : null;
    puzzleMode = options && options.puzzle ? options.puzzle : null;
    game = ChessGame.createGame(customFen || ChessGame.START_FEN);
    gameLog = [];
    analyzeReviews = [];
    analyzeIndex = -1;
    clearSelection();
    lastMove = null;
    mateEffect = null;
    busy = false;
    gameOver = false;
    rematchPending = false;
    hintUsed = false;
    usedHintThisGame = false;
    captureCombo = 0;
    freezeNextBot = false;
    powers = { freeze: true, golden: true, fanfare: true };
    if (options && options.boss) activeBoss = options.boss;
    else if (!(options && options.rematchBoss)) activeBoss = null;
    if (options && options.campaign) campaignStage = options.campaign;
    else if (!(options && options.rematchBoss)) campaignStage = null;
    if (!(arcade && playMode === "puzzle")) {
      stopArcadeTimer();
      if (!(options && options.keepArcade)) arcade = null;
    }
    if (!(options && options.chaos)) {
      chaosMods = [];
      treasureSquare = null;
      treasureClaimed = false;
    }
    if (bonusPowerRefill) {
      powers = { freeze: true, golden: true, fanfare: true };
      bonusPowerRefill = false;
    }

    showRematchButton(false);
    if (levelMeta) levelMeta.hidden = mode !== "bot";
    if (analyzeBar) analyzeBar.hidden = true;
    const btnUndo = document.getElementById("btn-undo");
    if (btnUndo) btnUndo.hidden = mode === "network";
    const netChat = document.getElementById("net-chat");
    if (netChat) netChat.hidden = mode !== "network";
    const chatLog = document.getElementById("chat-log");
    if (chatLog) chatLog.textContent = "";
    const tc =
      options && options.timeControlId != null
        ? options.timeControlId
        : mode === "puzzle"
          ? "off"
          : timeControlId;
    startClock(tc);
    syncAnalyzeButton();
    syncPowerBar();
    syncArcadeHud();
    syncChaosBanner();
    renderBoard();
    renderMoveLog();
    showBoard();
    if (teacherOn) setTeacherComment(null);
    if (mode === "network") toastAchievement(ChessExtras.unlockAchievement("network"));
    if (mode === "bot" && difficulty === 8 && !activeBoss) {
      toastAchievement(ChessExtras.unlockAchievement("magnus"));
    }
    if (options && options.daily) {
      toastAchievement(ChessExtras.unlockAchievement("daily"));
    }
    if (puzzleMode && puzzleMode.goal) {
      statusEl.textContent = puzzleMode.goal;
      ChessExtras.speak(puzzleMode.goal);
    }
    if (activeBoss) {
      statusEl.textContent =
        activeBoss.emoji + " " + activeBoss.name + " · ур. " + activeBoss.level;
    }
    if (mode === "bot" && myColor === "b") {
      scheduleBotMove();
    }
  }

  function undoMove() {
    if (!game || analyzeMode || gameOver) return;
    if (playMode === "network") return;
    if (!game.historyLength()) return;
    clearBotTimer();
    busy = false;
    hidePromotion();
    const steps =
      playMode === "bot" && gameLog.length >= 2 && gameLog[gameLog.length - 1].side === botSide()
        ? 2
        : 1;
    for (let i = 0; i < steps; i++) {
      if (!game.undo()) break;
      gameLog.pop();
      analyzeReviews.pop();
    }
    lastMove = gameLog.length
      ? {
          from: { ...gameLog[gameLog.length - 1].from },
          to: { ...gameLog[gameLog.length - 1].to },
        }
      : null;
    mateEffect = null;
    clearSelection();
    if (clock && clock.inc >= 0) {
      // после отмены просто продолжаем активные часы текущего хода
      clock.active = game.getState().turn;
      clock.lastTick = Date.now();
    }
    syncAnalyzeButton();
    renderMoveLog();
    renderBoard();
    renderClocks();
    statusEl.textContent = "Ход отменён";
  }

  function exportPgn() {
    if (!gameLog.length) {
      statusEl.textContent = "Пока нет ходов для PGN";
      return;
    }
    let result = "*";
    if (gameOver) {
      const st = game && game.getState();
      if (st && st.status === "checkmate") {
        result = st.turn === "w" ? "0-1" : "1-0";
      } else if (st && st.status === "stalemate") {
        result = "1/2-1/2";
      }
    }
    const pgn = ChessExtras.movesToPgn(gameLog, {
      event: playMode === "network" ? "Сеть" : playMode === "bot" ? "Бот" : "Партия",
      white: playMode === "bot" && myColor === "b" ? "Бот" : "Игрок",
      black: playMode === "bot" && myColor === "b" ? "Игрок" : playMode === "bot" ? "Бот" : "Игрок 2",
      result,
    });
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(pgn).then(
        () => {
          statusEl.textContent = "PGN скопирован";
        },
        () => {
          window.prompt("Скопируй PGN:", pgn);
        }
      );
    } else {
      window.prompt("Скопируй PGN:", pgn);
    }
  }

  function showEmojiBurst(emoji) {
    const el = document.createElement("div");
    el.className = "emoji-float";
    el.textContent = emoji;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  async function onNetworkMove(data) {
    if (!game || playMode !== "network") return;
    const promo =
      typeof data.promotion === "string" && data.promotion
        ? data.promotion
        : data.promotion
          ? "q"
          : null;
    const move = {
      from: data.from,
      to: data.to,
      promotion: Boolean(promo),
      enPassant: Boolean(data.enPassant),
    };
    applyingNetworkMove = true;
    try {
      const alternatives = collectMoves();
      await performMove(move, game.getState().turn, alternatives, promo);
    } finally {
      applyingNetworkMove = false;
    }
  }

  function appendChatLine(who, text) {
    const log = document.getElementById("chat-log");
    if (!log) return;
    const line = document.createElement("div");
    line.textContent = who + ": " + text;
    log.appendChild(line);
    log.scrollTop = log.scrollHeight;
  }

  function setupNetworkHandlers() {
    network.on("status", (text) => setNetStatus(text, false));
    network.on("error", (text) => setNetStatus(text, true));
    network.on("ready", ({ roomCode }) => {
      netCodeDisplay.hidden = false;
      netCodeDisplay.textContent = roomCode;
      setNetStatus("Код для друга: " + roomCode, false);
    });
    network.on("connected", ({ myColor: color }) => {
      setNetStatus("Друг подключился! Начинаем…", false);
      startGame("network", { myColor: color, timeControlId });
    });
    network.on("move", (data) => {
      onNetworkMove(data);
    });
    network.on("chat", ({ text }) => {
      appendChatLine("Друг", text);
    });
    network.on("react", ({ emoji }) => {
      showEmojiBurst(emoji);
      appendChatLine("Друг", emoji);
    });
    network.on("resign", () => {
      if (gameOver) return;
      gameOver = true;
      statusEl.textContent = "Соперник сдался. Ты победил!";
      ChessExtras.speak("Соперник сдался. Ты победил!");
      handleGameEnd("mate", myColor === "w" ? "b" : "w");
      showRematchButton(true);
    });
    network.on("drawOffer", () => {
      const ok = window.confirm("Соперник предлагает ничью. Принять?");
      network.sendDrawReply(!!ok);
      if (ok) {
        gameOver = true;
        statusEl.textContent = "Ничья по соглашению";
        handleGameEnd("draw");
        showRematchButton(true);
      }
    });
    network.on("drawReply", ({ accepted }) => {
      if (accepted) {
        gameOver = true;
        statusEl.textContent = "Ничья по соглашению";
        handleGameEnd("draw");
        showRematchButton(true);
      } else {
        statusEl.textContent = "Соперник отклонил ничью";
      }
    });
    network.on("rematch", () => {
      rematchPending = true;
      statusEl.textContent = "Соперник хочет реванш!";
      showRematchButton(true);
    });
    network.on("closed", () => {
      if (playMode === "network" && !boardScreen.hidden) {
        statusEl.textContent = "Соперник отключился";
      }
      setNetStatus("Связь разорвана", true);
    });
  }

  function refreshExtrasPanel() {
    const season = ChessExtras.getSeasonTheme();
    ["season-classic", "season-halloween", "season-summer"].forEach((cls) =>
      document.body.classList.remove(cls)
    );
    if (season.bodyClass) document.body.classList.add(season.bodyClass);

    const seasonSelect = document.getElementById("season-select");
    if (seasonSelect) {
      if (!seasonSelect.dataset.ready) {
        seasonSelect.dataset.ready = "1";
        ChessExtras.SEASONS.forEach((s) => {
          const opt = document.createElement("option");
          opt.value = s.id;
          opt.textContent = s.label;
          seasonSelect.appendChild(opt);
        });
        seasonSelect.addEventListener("change", () => {
          ChessExtras.setSeason(seasonSelect.value);
          refreshExtrasPanel();
        });
      }
      seasonSelect.value = season.id;
    }

    const rating = ChessExtras.getRating();
    const ratingEl = document.getElementById("rating-text");
    if (ratingEl) {
      ratingEl.textContent =
        rating.name +
        " · Elo " +
        rating.elo +
        " · " +
        rating.wins +
        "П / " +
        rating.losses +
        "Пр / " +
        rating.draws +
        "Н";
    }
    const ratingName = document.getElementById("rating-name");
    if (ratingName && ratingName.value !== rating.name) {
      ratingName.placeholder = rating.name;
    }

    const voiceBtn = document.getElementById("voice-toggle");
    if (voiceBtn) {
      voiceBtn.textContent = ChessExtras.isVoiceOn()
        ? "Голос: вкл"
        : "Голос: выкл";
    }

    const list = document.getElementById("achievements-list");
    if (list) {
      list.innerHTML = "";
      ChessExtras.listAchievements().forEach((a) => {
        const li = document.createElement("li");
        li.textContent = (a.unlocked ? "✓ " : "○ ") + a.title;
        if (!a.unlocked) li.style.opacity = "0.55";
        list.appendChild(li);
      });
    }

    const cards = document.getElementById("piece-cards");
    const cardText = document.getElementById("piece-card-text");
    if (cards && !cards.dataset.ready) {
      cards.dataset.ready = "1";
      ChessExtras.PIECE_CARDS.forEach((card) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "piece-card-btn";
        btn.textContent = card.title;
        btn.addEventListener("click", () => {
          if (cardText) cardText.textContent = card.title + ": " + card.text;
          teacherOn = true;
          teacherPanel.hidden = false;
          btnTeacher.setAttribute("aria-pressed", "true");
          teacherText.textContent = card.title + ": " + card.text;
          teacherHint.textContent = "";
          ChessExtras.speak(card.title + ". " + card.text);
        });
        cards.appendChild(btn);
      });
    }
  }

  function showHint() {
    if (!game || gameOver) return;
    const state = game.getState();
    if (playMode === "network" && myColor && state.turn !== myColor) return;
    if (
      (playMode === "bot" || playMode === "puzzle") &&
      state.turn !== playerSide()
    ) {
      return;
    }
    const moves = collectMoves();
    if (!moves.length) return;
    const best =
      ChessBot.pickMove(game, moves, Math.max(4, Math.min(difficulty || 4, 6))) ||
      moves[0];
    selected = { r: best.from.r, c: best.from.c };
    legalTargets = moves
      .filter((m) => m.from.r === best.from.r && m.from.c === best.from.c)
      .map((m) => ({ r: m.to.r, c: m.to.c, promotion: m.promotion }));
    hintUsed = true;
    usedHintThisGame = true;
    ChessSfx.play("hint");
    renderBoard();
    statusEl.textContent = "Подсказка: подумай про этот ход";
    ChessExtras.speak("Подсказка: подумай про этот ход");
  }

  function resignGame() {
    if (!game || gameOver || analyzeMode) return;
    if (!window.confirm("Сдаться?")) return;
    gameOver = true;
    ChessSfx.play("mate");
    if (playMode === "network" && network.isConnected()) {
      network.sendResign();
    }
    const loser = myColor || game.getState().turn;
    statusEl.textContent = "Ты сдался";
    handleGameEnd("mate", loser);
    showRematchButton(true);
  }

  function offerDraw() {
    if (!game || gameOver || analyzeMode) return;
    if (playMode === "network" && network.isConnected()) {
      network.sendDrawOffer();
      statusEl.textContent = "Предложение ничьи отправлено…";
      return;
    }
    if (window.confirm("Завершить партию ничьей?")) {
      gameOver = true;
      statusEl.textContent = "Ничья";
      handleGameEnd("draw");
      showRematchButton(true);
    }
  }

  function rematchGame() {
    if (arcadeMode) {
      startArcadeRun();
      return;
    }
    if (chaosMods.length) {
      startChaosGame();
      return;
    }
    if (playMode === "network") {
      if (network.isConnected()) network.sendRematch();
      rematchPending = false;
      startGame("network", { myColor, timeControlId });
      return;
    }
    if (playMode === "bot") {
      if (activeBoss) {
        startGame("bot", {
          myColor: "w",
          timeControlId: "off",
          boss: activeBoss,
          rematchBoss: true,
        });
      } else {
        startGame(
          "bot",
          customFen
            ? { fen: customFen, daily: true, myColor }
            : { myColor }
        );
      }
    } else if (playMode === "hotseat") startGame("hotseat", { timeControlId });
    else if (playMode === "puzzle") {
      if (lastPuzzleKind === "mate") startMatePuzzle();
      else startForkPuzzle();
    }
  }

  function startDailyChallenge() {
    const daily = ChessExtras.getDailyChallenge();
    difficulty = daily.level;
    syncLevelUI();
    startGame("bot", { daily: true });
    statusEl.textContent = daily.title + " — " + daily.blurb;
    ChessExtras.speak(daily.title + ". " + daily.blurb);
  }

  function startForkPuzzle() {
    lastPuzzleKind = "fork";
    const p = ChessExtras.getForkPuzzle();
    startGame("puzzle", {
      fen: p.fen,
      puzzle: { goodTo: p.goodTo, goal: p.goal, kind: "fork" },
      myColor: "w",
      timeControlId: "off",
    });
    statusEl.textContent = p.goal;
  }

  function startMatePuzzle() {
    lastPuzzleKind = "mate";
    const list = ChessExtras.listMatePuzzles();
    const p = list[matePuzzleIndex % list.length];
    matePuzzleIndex = (matePuzzleIndex + 1) % list.length;
    startGame("puzzle", {
      fen: p.fen,
      puzzle: { goodTo: p.goodTo, goal: p.goal, kind: "mate" },
      myColor: "w",
      timeControlId: "off",
    });
    statusEl.textContent = p.goal;
  }

  function loadPrefs() {
    const c = localStorage.getItem("chess-pref-color");
    if (c === "w" || c === "b") preferredColor = c;
    const t = localStorage.getItem("chess-pref-time");
    if (t && ChessExtras.getTimeControl(t)) timeControlId = t;
    const colorSelect = document.getElementById("color-select");
    const timeSelect = document.getElementById("time-select");
    if (colorSelect) colorSelect.value = preferredColor;
    if (timeSelect) timeSelect.value = timeControlId;
    const netTime = document.getElementById("net-time-select");
    if (netTime) netTime.value = timeControlId;
  }

  function savePrefs() {
    localStorage.setItem("chess-pref-color", preferredColor);
    localStorage.setItem("chess-pref-time", timeControlId);
  }


  function startNySnow() {
    const layer = document.getElementById("ny-snow");
    const drift = document.getElementById("ny-drift");
    const scene = document.querySelector(".ny-scene");
    const cardTree = document.querySelector(".ny-card-tree");
    const cardDrift = document.getElementById("ny-card-drift");
    if (!layer || layer.dataset.ready === "1") return;
    layer.dataset.ready = "1";

    const cols = 48;
    const heights = new Array(cols).fill(56);
    let settledCount = 0;
    const settledMax = 420;
    let cardH = 16;
    const cardMax = 36;

    function syncDrift() {
      const maxH = Math.max.apply(null, heights);
      const avg =
        heights.reduce((sum, h) => sum + h, 0) / Math.max(1, heights.length);
      const driftH = Math.round(maxH * 0.72 + avg * 0.28);
      if (drift) drift.style.setProperty("--drift-h", driftH + "px");
      if (scene) scene.style.setProperty("--drift-h", driftH + "px");
      document.documentElement.style.setProperty("--drift-h", driftH + "px");
    }

    function landYForX(x) {
      const w = window.innerWidth || 1;
      const idx = Math.max(0, Math.min(cols - 1, Math.floor((x / w) * cols)));
      return window.innerHeight - heights[idx] + 4;
    }

    function settleFlake(x, size) {
      if (settledCount >= settledMax) return;
      const w = window.innerWidth || 1;
      const idx = Math.max(0, Math.min(cols - 1, Math.floor((x / w) * cols)));
      heights[idx] = Math.min(
        Math.round(window.innerHeight * 0.34),
        heights[idx] + 1.2 + size * 0.35
      );
      // соседние столбцы чуть поднимаются — куча выглядит мягче
      if (idx > 0) heights[idx - 1] = Math.min(heights[idx - 1] + 0.45, heights[idx]);
      if (idx < cols - 1) {
        heights[idx + 1] = Math.min(heights[idx + 1] + 0.45, heights[idx]);
      }

      const settled = document.createElement("span");
      settled.className = "ny-flake is-settled";
      settled.textContent = Math.random() > 0.55 ? "•" : "❄";
      settled.style.fontSize = 0.35 + size * 0.55 + "rem";
      settled.style.opacity = String(0.75 + Math.random() * 0.25);
      const y = window.innerHeight - heights[idx] + 2 + Math.random() * 8;
      settled.style.transform =
        "translate(" + x + "px, " + y + "px) rotate(" + (Math.random() * 50 - 25) + "deg)";
      layer.appendChild(settled);
      settledCount += 1;
      syncDrift();

      if (cardDrift && cardH < cardMax && Math.random() > 0.55) {
        cardH = Math.min(cardMax, cardH + 0.35);
        cardDrift.style.setProperty("--card-drift-h", cardH + "px");
      }
    }

    function spawnFlake() {
      const size = 0.45 + Math.random() * 0.9;
      const x = Math.random() * window.innerWidth;
      const startY = -20 - Math.random() * 40;
      const driftX = (Math.random() - 0.5) * 70;
      const duration = 4200 + Math.random() * 5200;
      const flake = document.createElement("span");
      flake.className = "ny-flake";
      flake.textContent = Math.random() > 0.65 ? "❄" : "•";
      flake.style.fontSize = size + "rem";
      flake.style.opacity = String(0.7 + Math.random() * 0.3);
      flake.style.transform = "translate(" + x + "px, " + startY + "px)";
      layer.appendChild(flake);

      const started = performance.now();
      function frame(now) {
        const t = Math.min(1, (now - started) / duration);
        const ease = t * t * (3 - 2 * t);
        const y = startY + (landYForX(x + driftX * ease) - startY) * ease;
        const curX = x + driftX * ease;
        flake.style.transform =
          "translate(" + curX + "px, " + y + "px) rotate(" + t * 180 + "deg)";
        if (t < 1) {
          requestAnimationFrame(frame);
          return;
        }
        flake.remove();
        settleFlake(curX, size);
      }
      requestAnimationFrame(frame);
    }

    syncDrift();
    if (cardDrift) cardDrift.style.setProperty("--card-drift-h", cardH + "px");

    const mobile = window.matchMedia("(max-width: 640px)").matches;
    const spawnEvery = mobile ? 220 : 140;
    setInterval(spawnFlake, spawnEvery);
    for (let i = 0; i < (mobile ? 8 : 14); i++) {
      setTimeout(spawnFlake, i * 90);
    }

    // снег на маленькую ёлку на табличке
    if (cardTree) {
      setInterval(() => {
        if (cardH >= cardMax) return;
        cardH = Math.min(cardMax, cardH + 0.5);
        if (cardDrift) cardDrift.style.setProperty("--card-drift-h", cardH + "px");
      }, 1200);
    }
  }

  const musicPlayer = ChessMusic.createMusicPlayer(
    document.getElementById("bg-music"),
    document.getElementById("music-toggle"),
    document.getElementById("music-track")
  );

  function unlockMusicOnce() {
    musicPlayer.unlock();
  }

  loadDifficulty();
  loadPrefs();
  loadPieceStyle();
  const sessionUser = ChessAccounts.currentUser();
  if (sessionUser) applyAccountProgress(sessionUser);
  buildLevelUI();
  buildStyleUI();
  loadStylePanelOpen();
  refreshAccountButton();
  setLobbyLayout(false);
  startNySnow();
  document.addEventListener("pointerdown", unlockMusicOnce, { once: true });
  document.addEventListener("keydown", unlockMusicOnce, { once: true });

  setupNetworkHandlers();

  btnPlay.addEventListener("click", () => {
    musicPlayer.unlock();
    showMode();
  });
  btnModeBack.addEventListener("click", showHome);
  btnModeBot.addEventListener("click", showDifficulty);
  const btnModeBoss = document.getElementById("btn-mode-boss");
  if (btnModeBoss) btnModeBoss.addEventListener("click", showBosses);
  const btnBossBack = document.getElementById("btn-boss-back");
  if (btnBossBack) btnBossBack.addEventListener("click", showMode);
  const btnBossOpen = document.getElementById("btn-boss-open");
  if (btnBossOpen) {
    btnBossOpen.addEventListener("click", () => {
      const extrasPanel = document.getElementById("extras-panel");
      if (extrasPanel) extrasPanel.hidden = true;
      showBosses();
    });
  }
  const btnModeCampaign = document.getElementById("btn-mode-campaign");
  if (btnModeCampaign) btnModeCampaign.addEventListener("click", showCampaign);
  const btnModeArcade = document.getElementById("btn-mode-arcade");
  if (btnModeArcade) btnModeArcade.addEventListener("click", showArcadeLobby);
  const btnHomeCampaign = document.getElementById("btn-home-campaign");
  if (btnHomeCampaign) btnHomeCampaign.addEventListener("click", showCampaign);
  const btnHomeArcade = document.getElementById("btn-home-arcade");
  if (btnHomeArcade) btnHomeArcade.addEventListener("click", showArcadeLobby);
  const btnHomeWheel = document.getElementById("btn-home-wheel");
  if (btnHomeWheel) btnHomeWheel.addEventListener("click", showWheel);
  const btnHomeChaos = document.getElementById("btn-home-chaos");
  if (btnHomeChaos) btnHomeChaos.addEventListener("click", showChaosLobby);
  const btnModeChaos = document.getElementById("btn-mode-chaos");
  if (btnModeChaos) btnModeChaos.addEventListener("click", showChaosLobby);
  const btnChaosStart = document.getElementById("btn-chaos-start");
  if (btnChaosStart) btnChaosStart.addEventListener("click", startChaosGame);
  const btnChaosBack = document.getElementById("btn-chaos-back");
  if (btnChaosBack) btnChaosBack.addEventListener("click", showMode);
  const btnHomeMemory = document.getElementById("btn-home-memory");
  if (btnHomeMemory) btnHomeMemory.addEventListener("click", showMemory);
  const btnMemoryBack = document.getElementById("btn-memory-back");
  if (btnMemoryBack) btnMemoryBack.addEventListener("click", showHome);
  const btnMemoryRestart = document.getElementById("btn-memory-restart");
  if (btnMemoryRestart) btnMemoryRestart.addEventListener("click", startMemoryGame);
  const btnHomeCollection = document.getElementById("btn-home-collection");
  if (btnHomeCollection) btnHomeCollection.addEventListener("click", showCollection);
  const btnCollectionBack = document.getElementById("btn-collection-back");
  if (btnCollectionBack) btnCollectionBack.addEventListener("click", showHome);
  const btnHomeChest = document.getElementById("btn-home-chest");
  if (btnHomeChest) btnHomeChest.addEventListener("click", openChestFlow);
  const btnCampaignBack = document.getElementById("btn-campaign-back");
  if (btnCampaignBack) btnCampaignBack.addEventListener("click", showMode);
  const btnArcadeBack = document.getElementById("btn-arcade-back");
  if (btnArcadeBack) btnArcadeBack.addEventListener("click", showMode);
  const btnArcadeStart = document.getElementById("btn-arcade-start");
  if (btnArcadeStart) btnArcadeStart.addEventListener("click", startArcadeRun);
  const btnWheelBack = document.getElementById("btn-wheel-back");
  if (btnWheelBack) btnWheelBack.addEventListener("click", showHome);
  const btnWheelSpin = document.getElementById("btn-wheel-spin");
  if (btnWheelSpin) btnWheelSpin.addEventListener("click", onWheelSpin);
  const petCard = document.getElementById("pet-card");
  if (petCard) {
    petCard.addEventListener("click", () => {
      ChessExtras.cyclePet();
      refreshHomeMeta();
      ChessSfx.play("select");
    });
  }
  const btnPetFeed = document.getElementById("btn-pet-feed");
  if (btnPetFeed) {
    btnPetFeed.addEventListener("click", () => {
      const bumped = ChessExtras.patPet();
      refreshHomeMeta();
      showEmojiBurst(bumped.emoji);
      ChessExtras.speak(bumped.name + " радуется!");
    });
  }
  const btnPetCycle = document.getElementById("btn-pet-cycle");
  if (btnPetCycle) {
    btnPetCycle.addEventListener("click", () => {
      ChessExtras.cyclePet();
      refreshHomeMeta();
    });
  }
  const powerBar = document.getElementById("power-bar");
  if (powerBar) {
    powerBar.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-power]");
      if (!btn) return;
      usePower(btn.getAttribute("data-power"));
    });
  }
  btnModeHotseat.addEventListener("click", () =>
    startGame("hotseat", { timeControlId })
  );
  btnModeNetwork.addEventListener("click", showNetwork);
  btnDiffStart.addEventListener("click", () => {
    const colorSelect = document.getElementById("color-select");
    const timeSelect = document.getElementById("time-select");
    if (colorSelect) preferredColor = colorSelect.value === "b" ? "b" : "w";
    if (timeSelect) timeControlId = timeSelect.value || "off";
    savePrefs();
    startGame("bot", { myColor: preferredColor, timeControlId });
  });
  btnDiffBack.addEventListener("click", showMode);
  const colorSelectEl = document.getElementById("color-select");
  const timeSelectEl = document.getElementById("time-select");
  if (colorSelectEl) {
    colorSelectEl.addEventListener("change", () => {
      preferredColor = colorSelectEl.value === "b" ? "b" : "w";
      savePrefs();
    });
  }
  if (timeSelectEl) {
    timeSelectEl.addEventListener("change", () => {
      timeControlId = timeSelectEl.value || "off";
      savePrefs();
      const netTime = document.getElementById("net-time-select");
      if (netTime) netTime.value = timeControlId;
    });
  }
  const netTimeSelect = document.getElementById("net-time-select");
  if (netTimeSelect) {
    netTimeSelect.addEventListener("change", () => {
      timeControlId = netTimeSelect.value || "off";
      savePrefs();
      if (timeSelectEl) timeSelectEl.value = timeControlId;
    });
  }
  btnNetBack.addEventListener("click", () => {
    disconnectNetwork();
    showMode();
  });
  btnNetCreate.addEventListener("click", async () => {
    btnNetCreate.disabled = true;
    btnNetJoin.disabled = true;
    setNetStatus("Создаём комнату…", false);
    try {
      await network.createRoom();
    } catch (err) {
      setNetStatus((err && err.message) || "Ошибка", true);
    } finally {
      btnNetCreate.disabled = false;
      btnNetJoin.disabled = false;
    }
  });
  btnNetJoin.addEventListener("click", async () => {
    btnNetCreate.disabled = true;
    btnNetJoin.disabled = true;
    setNetStatus("Подключаемся…", false);
    try {
      await network.joinRoom(netCodeInput.value);
    } catch (err) {
      setNetStatus((err && err.message) || "Ошибка", true);
    } finally {
      btnNetCreate.disabled = false;
      btnNetJoin.disabled = false;
    }
  });
  netCodeInput.addEventListener("input", () => {
    netCodeInput.value = netCodeInput.value.replace(/\D/g, "").slice(0, 6);
  });
  netCodeInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") btnNetJoin.click();
  });
  btnBack.addEventListener("click", () => {
    if (analyzeMode) {
      exitAnalyze();
      return;
    }
    if (playMode === "network") {
      disconnectNetwork();
      showNetwork();
      return;
    }
    if (arcadeMode) {
      stopArcadeTimer();
      arcade = null;
      arcadeMode = false;
      syncArcadeHud();
      showArcadeLobby();
      return;
    }
    if (playMode === "bot") {
      if (activeBoss) showBosses();
      else if (campaignStage) showCampaign();
      else showDifficulty();
      return;
    }
    if (campaignStage) {
      showCampaign();
      return;
    }
    showMode();
  });
  btnTeacher.addEventListener("click", () => {
    if (analyzeMode) return;
    toggleTeacher();
  });
  if (btnAnalyze) btnAnalyze.addEventListener("click", enterAnalyze);
  if (btnAnalyzePrev) {
    btnAnalyzePrev.addEventListener("click", () => showAnalyzeAt(analyzeIndex - 1));
  }
  if (btnAnalyzeNext) {
    btnAnalyzeNext.addEventListener("click", () => showAnalyzeAt(analyzeIndex + 1));
  }
  if (btnAnalyzeExit) btnAnalyzeExit.addEventListener("click", exitAnalyze);

  function toggleInfo(event) {
    event.stopPropagation();
    if (helpModal) helpModal.hidden = true;
    infoPopover.hidden = !infoPopover.hidden;
  }

  function openHelp() {
    if (infoPopover) infoPopover.hidden = true;
    if (helpModal) helpModal.hidden = false;
  }

  function closeHelp() {
    if (helpModal) helpModal.hidden = true;
  }

  styleToggle.addEventListener("click", () => {
    const open = stylePanel.classList.contains("is-collapsed");
    setStylePanelOpen(open);
  });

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

  infoLink.addEventListener("click", toggleInfo);
  if (helpLink) helpLink.addEventListener("click", openHelp);
  if (helpClose) helpClose.addEventListener("click", closeHelp);
  if (helpModal) {
    helpModal.addEventListener("click", (event) => {
      if (event.target === helpModal) closeHelp();
    });
  }
  document.addEventListener("click", (event) => {
    if (infoPopover.hidden) return;
    if (event.target === infoLink || infoPopover.contains(event.target)) return;
    infoPopover.hidden = true;
  });

  const btnSfxToggle = document.getElementById("sfx-toggle");
  if (btnSfxToggle) {
    const syncSfx = () => {
      const on = ChessSfx.isEnabled();
      btnSfxToggle.textContent = on ? "🔊 звуки" : "🔇 звуки";
      btnSfxToggle.setAttribute("aria-pressed", on ? "true" : "false");
      btnSfxToggle.classList.toggle("is-on", on);
    };
    syncSfx();
    btnSfxToggle.addEventListener("click", () => {
      ChessSfx.unlock();
      ChessSfx.setEnabled(!ChessSfx.isEnabled());
      syncSfx();
      if (ChessSfx.isEnabled()) ChessSfx.play("move");
    });
  }

  const btnResign = document.getElementById("btn-resign");
  const btnDraw = document.getElementById("btn-draw");
  const btnRematch = document.getElementById("btn-rematch");
  const btnHint = document.getElementById("btn-hint");
  const btnUndo = document.getElementById("btn-undo");
  const btnPgn = document.getElementById("btn-pgn");
  if (btnResign) btnResign.addEventListener("click", resignGame);
  if (btnDraw) btnDraw.addEventListener("click", offerDraw);
  if (btnRematch) btnRematch.addEventListener("click", rematchGame);
  if (btnHint) btnHint.addEventListener("click", showHint);
  if (btnUndo) btnUndo.addEventListener("click", undoMove);
  if (btnPgn) btnPgn.addEventListener("click", exportPgn);

  const emojiRow = document.getElementById("emoji-row");
  if (emojiRow) {
    emojiRow.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-emoji]");
      if (!btn || !network.isConnected()) return;
      const emoji = btn.getAttribute("data-emoji");
      network.sendReact(emoji);
      showEmojiBurst(emoji);
      appendChatLine("Ты", emoji);
    });
  }

  const chatInput = document.getElementById("chat-input");
  const chatSend = document.getElementById("btn-chat-send");
  function sendChat() {
    if (!chatInput || !network.isConnected()) return;
    const text = chatInput.value.trim();
    if (!text) return;
    network.sendChat(text);
    appendChatLine("Ты", text);
    ChessSfx.play("chat");
    chatInput.value = "";
  }
  if (chatSend) chatSend.addEventListener("click", sendChat);
  if (chatInput) {
    chatInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") sendChat();
    });
  }

  const btnExtras = document.getElementById("extras-toggle");
  const extrasPanel = document.getElementById("extras-panel");
  if (btnExtras && extrasPanel) {
    btnExtras.addEventListener("click", () => {
      extrasPanel.hidden = !extrasPanel.hidden;
      btnExtras.textContent = extrasPanel.hidden ? "ещё ▸" : "ещё ▾";
      refreshExtrasPanel();
    });
  }
  const btnVoice = document.getElementById("voice-toggle");
  if (btnVoice) {
    btnVoice.addEventListener("click", () => {
      ChessExtras.setVoiceOn(!ChessExtras.isVoiceOn());
      refreshExtrasPanel();
      if (ChessExtras.isVoiceOn()) ChessExtras.speak("Голос учителя включён");
    });
  }
  const ratingNameInput = document.getElementById("rating-name");
  if (ratingNameInput) {
    ratingNameInput.addEventListener("change", () => {
      ChessExtras.setRatingName(ratingNameInput.value);
      ratingNameInput.value = "";
      refreshExtrasPanel();
    });
  }
  const btnDaily = document.getElementById("btn-daily");
  if (btnDaily) {
    btnDaily.addEventListener("click", () => {
      if (extrasPanel) extrasPanel.hidden = true;
      startDailyChallenge();
    });
  }
  const btnFork = document.getElementById("btn-fork-puzzle");
  if (btnFork) {
    btnFork.addEventListener("click", () => {
      if (extrasPanel) extrasPanel.hidden = true;
      startForkPuzzle();
    });
  }

  const modeDaily = document.getElementById("btn-mode-daily");
  if (modeDaily) {
    modeDaily.addEventListener("click", () => startDailyChallenge());
  }
  const modePuzzle = document.getElementById("btn-mode-puzzle");
  if (modePuzzle) {
    modePuzzle.addEventListener("click", () => startForkPuzzle());
  }
  const modeMate = document.getElementById("btn-mode-mate");
  if (modeMate) {
    modeMate.addEventListener("click", () => startMatePuzzle());
  }
  const btnMate = document.getElementById("btn-mate-puzzle");
  if (btnMate) {
    btnMate.addEventListener("click", () => {
      if (extrasPanel) extrasPanel.hidden = true;
      startMatePuzzle();
    });
  }

  document.addEventListener("pointerdown", () => ChessSfx.unlock(), { once: true });
  refreshExtrasPanel();
  refreshHomeMeta();
})();

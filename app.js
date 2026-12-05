(function () {
  "use strict";

  const PIECE_GLYPH = {
    k: "♚",
    q: "♛",
    r: "♜",
    b: "♝",
    n: "♞",
    p: "♟",
  };

  const ANIM_MS = 280;
  const LEVEL_KEY = "chess-bot-level";

  const home = document.getElementById("screen-home");
  const boardScreen = document.getElementById("screen-board");
  const boardEl = document.getElementById("board");
  const statusEl = document.getElementById("board-status");
  const btnPlay = document.getElementById("btn-play");
  const btnBack = document.getElementById("btn-back");
  const btnTeacher = document.getElementById("btn-teacher");
  const teacherPanel = document.getElementById("teacher-panel");
  const teacherText = document.getElementById("teacher-text");
  const teacherHint = document.getElementById("teacher-hint");
  const levelGrid = document.getElementById("level-grid");
  const levelName = document.getElementById("level-name");
  const levelSelect = document.getElementById("level-select");
  const infoLink = document.getElementById("info-link");
  const infoPopover = document.getElementById("info-popover");

  let game = null;
  let selected = null;
  let legalTargets = [];
  let lastMove = null;
  let botTimer = null;
  let busy = false;
  let teacherOn = false;
  let difficulty = 3;

  function loadDifficulty() {
    const raw = Number(localStorage.getItem(LEVEL_KEY));
    if (raw >= 1 && raw <= 8) difficulty = raw;
  }

  function saveDifficulty(level) {
    difficulty = level;
    localStorage.setItem(LEVEL_KEY, String(level));
    syncLevelUI();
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
      btn.className = "level-btn" + (level.accent === "magnus" ? " level-btn-magnus" : "");
      btn.dataset.level = String(level.id);
      btn.textContent = level.id === 8 ? "M" : String(level.id);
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

  function showHome() {
    clearBotTimer();
    boardScreen.hidden = true;
    home.hidden = false;
  }

  function showBoard() {
    home.hidden = true;
    boardScreen.hidden = false;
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
      return state.turn === "w" ? "Мат. Победил бот" : "Мат. Вы победили!";
    }
    if (state.status === "stalemate") return "Пат — ничья";
    if (busy || state.turn === "b") {
      return difficulty === 8 ? "Магнус считает…" : "Ход бота…";
    }
    if (state.status === "check") return "Шах! Ваш ход";
    return difficulty === 8 ? "Ваш ход · Магнус" : "Ваш ход · ур. " + difficulty;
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
        "Включено. Буду честно разносить слабые ходы и хвалить сильные.";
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
          span.textContent = PIECE_GLYPH[piece.type] || "";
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
      fly.textContent = PIECE_GLYPH[piece.type] || "";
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
    });
    setTeacherComment(review);
  }

  async function performMove(move, side, alternatives) {
    const before = game.getState();
    const piece = before.board[move.from.r][move.from.c];
    const alts = alternatives || collectMoves();
    busy = true;
    clearSelection();
    renderBoard();
    await animatePiece(move.from, move.to, piece);

    const result = game.move(move.from, move.to, "q");
    if (!result || result === false) {
      busy = false;
      renderBoard();
      return false;
    }

    lastMove = { from: { ...move.from }, to: { ...move.to } };
    reviewAndShow(before, move, side, alts);
    busy = false;
    renderBoard();
    return result;
  }

  function scheduleBotMove() {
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
    if (!game || busy) return;

    const state = game.getState();
    if (
      state.turn !== "w" ||
      state.status === "checkmate" ||
      state.status === "stalemate"
    ) {
      return;
    }

    const r = Number(event.currentTarget.dataset.r);
    const c = Number(event.currentTarget.dataset.c);
    const piece = state.board[r][c];

    if (selected) {
      const move = legalTargets.find((m) => m.to.r === r && m.to.c === c);
      if (move) {
        const alternatives = collectMoves();
        const result = await performMove(move, "w", alternatives);
        if (result && result.ok) scheduleBotMove();
        return;
      }
    }

    if (piece && piece.color === "w") {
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

  function startGame() {
    clearBotTimer();
    game = ChessGame.createGame();
    clearSelection();
    lastMove = null;
    busy = false;
    renderBoard();
    showBoard();
    if (teacherOn) setTeacherComment(null);
  }

  loadDifficulty();
  buildLevelUI();

  btnPlay.addEventListener("click", startGame);
  btnBack.addEventListener("click", showHome);
  btnTeacher.addEventListener("click", toggleTeacher);

  function toggleInfo(event) {
    event.stopPropagation();
    infoPopover.hidden = !infoPopover.hidden;
  }

  infoLink.addEventListener("click", toggleInfo);
  document.addEventListener("click", (event) => {
    if (infoPopover.hidden) return;
    if (event.target === infoLink || infoPopover.contains(event.target)) return;
    infoPopover.hidden = true;
  });
})();

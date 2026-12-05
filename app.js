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

  const PIECE_VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const ANIM_MS = 280;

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

  let game = null;
  let selected = null;
  let legalTargets = [];
  let lastMove = null;
  let botTimer = null;
  let busy = false;
  let teacherOn = false;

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
    if (busy || state.turn === "b") return "Ход бота…";
    if (state.status === "check") return "Шах! Ваш ход";
    return "Ваш ход";
  }

  function setTeacherComment(review) {
    if (!teacherOn) return;
    teacherText.innerHTML = "";
    if (review) {
      const grade = document.createElement("span");
      grade.className = "teacher-grade " + review.grade;
      grade.textContent = review.gradeLabel;
      teacherText.appendChild(grade);
      teacherText.appendChild(document.createTextNode(review.text));
      teacherHint.textContent = review.hint || "";
    } else {
      teacherText.textContent = "Жду ход — оценю и коротко объясню.";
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

  function reviewAndShow(before, move, side) {
    if (!teacherOn) return;
    const after = game.getState();
    const review = ChessTeacher.commentMove({
      before,
      after,
      move,
      side,
      game,
    });
    setTeacherComment(review);
  }

  async function performMove(move, side) {
    const before = game.getState();
    const piece = before.board[move.from.r][move.from.c];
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
    reviewAndShow(before, move, side);
    busy = false;
    renderBoard();
    return result;
  }

  function pickBotMove(moves, board) {
    let best = -Infinity;
    const choices = [];

    for (const move of moves) {
      let score = 0;
      const target = board[move.to.r][move.to.c];
      if (target) score += 10 * (PIECE_VALUE[target.type] || 0);
      if (move.enPassant) score += 10;
      score += (3.5 - Math.abs(move.to.c - 3.5)) * 0.05;
      score += (3.5 - Math.abs(move.to.r - 3.5)) * 0.03;

      if (score > best) {
        best = score;
        choices.length = 0;
        choices.push(move);
      } else if (score === best) {
        choices.push(move);
      }
    }

    return choices[Math.floor(Math.random() * choices.length)];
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

      const choice = pickBotMove(moves, now.board);
      await performMove(choice, "b");
    }, 380);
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
        const result = await performMove(move, "w");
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
    if (teacherOn) {
      setTeacherComment(null);
    }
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

  btnPlay.addEventListener("click", startGame);
  btnBack.addEventListener("click", showHome);
  btnTeacher.addEventListener("click", toggleTeacher);
})();

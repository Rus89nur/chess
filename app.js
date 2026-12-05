(function () {
  "use strict";

  // Залитые глифы для обеих сторон — цвет задаёт CSS.
  const PIECE_GLYPH = {
    k: "♚",
    q: "♛",
    r: "♜",
    b: "♝",
    n: "♞",
    p: "♟",
  };

  const PIECE_VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

  const home = document.getElementById("screen-home");
  const boardScreen = document.getElementById("screen-board");
  const boardEl = document.getElementById("board");
  const statusEl = document.getElementById("board-status");
  const btnPlay = document.getElementById("btn-play");
  const btnBack = document.getElementById("btn-back");

  let game = null;
  let selected = null;
  let legalTargets = [];
  let botTimer = null;
  let busy = false;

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
          span.setAttribute(
            "aria-label",
            (piece.color === "w" ? "белая " : "чёрная ") + piece.type
          );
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

  function applyPlayerMove(from, to) {
    const result = game.move(from, to, "q");
    if (!result || result === false) return false;
    if (result.needsPromotion) {
      return game.move(from, to, "q");
    }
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
    if (state.turn !== "b" || state.status === "checkmate" || state.status === "stalemate") {
      busy = false;
      renderBoard();
      return;
    }

    busy = true;
    renderBoard();

    botTimer = setTimeout(() => {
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
      game.move(choice.from, choice.to, "q");
      busy = false;
      clearSelection();
      renderBoard();
    }, 450);
  }

  function onSquareClick(event) {
    if (!game || busy) return;

    const state = game.getState();
    if (state.turn !== "w" || state.status === "checkmate" || state.status === "stalemate") {
      return;
    }

    const r = Number(event.currentTarget.dataset.r);
    const c = Number(event.currentTarget.dataset.c);
    const piece = state.board[r][c];

    if (selected) {
      const move = legalTargets.find((m) => m.to.r === r && m.to.c === c);
      if (move) {
        const result = applyPlayerMove(selected, { r, c });
        clearSelection();
        if (result && result.ok) {
          renderBoard();
          scheduleBotMove();
        } else {
          renderBoard();
        }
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

  function startGame() {
    clearBotTimer();
    game = ChessGame.createGame();
    clearSelection();
    busy = false;
    renderBoard();
    showBoard();
  }

  btnPlay.addEventListener("click", startGame);
  btnBack.addEventListener("click", showHome);
})();

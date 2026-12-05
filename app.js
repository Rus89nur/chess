(function () {
  "use strict";

  const PIECE_GLYPH = {
    wk: "♔",
    wq: "♕",
    wr: "♖",
    wb: "♗",
    wn: "♘",
    wp: "♙",
    bk: "♚",
    bq: "♛",
    br: "♜",
    bb: "♝",
    bn: "♞",
    bp: "♟",
  };

  const home = document.getElementById("screen-home");
  const boardScreen = document.getElementById("screen-board");
  const boardEl = document.getElementById("board");
  const btnPlay = document.getElementById("btn-play");
  const btnBack = document.getElementById("btn-back");

  let game = null;

  function showHome() {
    boardScreen.hidden = true;
    home.hidden = false;
  }

  function showBoard() {
    home.hidden = true;
    boardScreen.hidden = false;
  }

  function renderBoard() {
    const { board } = game.getState();
    boardEl.replaceChildren();

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const square = document.createElement("div");
        square.className = "square " + ((r + c) % 2 === 0 ? "light" : "dark");
        square.setAttribute("role", "gridcell");
        square.dataset.r = String(r);
        square.dataset.c = String(c);

        const piece = board[r][c];
        if (piece) {
          const span = document.createElement("span");
          const key = piece.color + piece.type;
          span.className = "piece " + (piece.color === "w" ? "white" : "black");
          span.textContent = PIECE_GLYPH[key] || "";
          span.setAttribute("aria-label", key);
          square.appendChild(span);
        }

        boardEl.appendChild(square);
      }
    }
  }

  function startGame() {
    game = ChessGame.createGame();
    renderBoard();
    showBoard();
  }

  btnPlay.addEventListener("click", startGame);
  btnBack.addEventListener("click", showHome);
})();

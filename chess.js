/**
 * Правила шахмат: ходы, шах/мат/пат, рокировка, en passant, превращение.
 */
(function (global) {
  "use strict";

  const FILES = "abcdefgh";
  const START_FEN =
    "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

  const PIECE_MOVES = {
    n: [
      [1, 2],
      [2, 1],
      [2, -1],
      [1, -2],
      [-1, -2],
      [-2, -1],
      [-2, 1],
      [-1, 2],
    ],
    b: [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ],
    r: [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ],
    q: [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ],
    k: [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ],
  };

  function emptyBoard() {
    return Array.from({ length: 8 }, () => Array(8).fill(null));
  }

  function cloneBoard(board) {
    return board.map((row) => row.map((p) => (p ? { ...p } : null)));
  }

  function inBounds(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
  }

  function sq(r, c) {
    return FILES[c] + (8 - r);
  }

  function parseSq(name) {
    const file = FILES.indexOf(name[0]);
    const rank = Number(name[1]);
    return { r: 8 - rank, c: file };
  }

  function colorOf(piece) {
    return piece.color;
  }

  function opposite(color) {
    return color === "w" ? "b" : "w";
  }

  function parseFen(fen) {
    const [placement, active, castling, ep] = fen.split(" ");
    const board = emptyBoard();
    const rows = placement.split("/");
    for (let r = 0; r < 8; r++) {
      let c = 0;
      for (const ch of rows[r]) {
        if (/\d/.test(ch)) {
          c += Number(ch);
          continue;
        }
        board[r][c] = {
          type: ch.toLowerCase(),
          color: ch === ch.toUpperCase() ? "w" : "b",
        };
        c += 1;
      }
    }
    return {
      board,
      turn: active,
      castling: {
        wK: castling.includes("K"),
        wQ: castling.includes("Q"),
        bK: castling.includes("k"),
        bQ: castling.includes("q"),
      },
      ep: ep === "-" ? null : parseSq(ep),
      halfmove: 0,
      fullmove: 1,
    };
  }

  function findKing(board, color) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.type === "k" && p.color === color) return { r, c };
      }
    }
    return null;
  }

  function isAttacked(board, r, c, byColor) {
    // Pawns
    const dir = byColor === "w" ? 1 : -1;
    for (const dc of [-1, 1]) {
      const pr = r + dir;
      const pc = c + dc;
      if (inBounds(pr, pc)) {
        const p = board[pr][pc];
        if (p && p.type === "p" && p.color === byColor) return true;
      }
    }

    // Knights
    for (const [dr, dc] of PIECE_MOVES.n) {
      const nr = r + dr;
      const nc = c + dc;
      if (!inBounds(nr, nc)) continue;
      const p = board[nr][nc];
      if (p && p.type === "n" && p.color === byColor) return true;
    }

    // King
    for (const [dr, dc] of PIECE_MOVES.k) {
      const nr = r + dr;
      const nc = c + dc;
      if (!inBounds(nr, nc)) continue;
      const p = board[nr][nc];
      if (p && p.type === "k" && p.color === byColor) return true;
    }

    // Sliding: bishop/queen diagonals, rook/queen orthogonals
    const rays = [
      { dirs: PIECE_MOVES.b, types: ["b", "q"] },
      { dirs: PIECE_MOVES.r, types: ["r", "q"] },
    ];
    for (const { dirs, types } of rays) {
      for (const [dr, dc] of dirs) {
        let nr = r + dr;
        let nc = c + dc;
        while (inBounds(nr, nc)) {
          const p = board[nr][nc];
          if (p) {
            if (p.color === byColor && types.includes(p.type)) return true;
            break;
          }
          nr += dr;
          nc += dc;
        }
      }
    }
    return false;
  }

  function isInCheck(board, color) {
    const king = findKing(board, color);
    if (!king) return false;
    return isAttacked(board, king.r, king.c, opposite(color));
  }

  function pushSlide(moves, board, r, c, color, dirs) {
    for (const [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      while (inBounds(nr, nc)) {
        const target = board[nr][nc];
        if (!target) {
          moves.push({ from: { r, c }, to: { r: nr, c: nc } });
        } else {
          if (target.color !== color) {
            moves.push({ from: { r, c }, to: { r: nr, c: nc }, capture: true });
          }
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  }

  function pseudoMoves(state, r, c) {
    const board = state.board;
    const piece = board[r][c];
    if (!piece) return [];
    const { type, color } = piece;
    const moves = [];

    if (type === "p") {
      const dir = color === "w" ? -1 : 1;
      const startRank = color === "w" ? 6 : 1;
      const promoRank = color === "w" ? 0 : 7;
      const fr = r + dir;
      if (inBounds(fr, c) && !board[fr][c]) {
        const move = { from: { r, c }, to: { r: fr, c } };
        if (fr === promoRank) move.promotion = true;
        moves.push(move);
        const fr2 = r + 2 * dir;
        if (r === startRank && inBounds(fr2, c) && !board[fr2][c]) {
          moves.push({ from: { r, c }, to: { r: fr2, c }, doublePawn: true });
        }
      }
      for (const dc of [-1, 1]) {
        const tc = c + dc;
        if (!inBounds(fr, tc)) continue;
        const target = board[fr][tc];
        if (target && target.color !== color) {
          const move = {
            from: { r, c },
            to: { r: fr, c: tc },
            capture: true,
          };
          if (fr === promoRank) move.promotion = true;
          moves.push(move);
        }
        if (
          state.ep &&
          state.ep.r === fr &&
          state.ep.c === tc &&
          !target
        ) {
          moves.push({
            from: { r, c },
            to: { r: fr, c: tc },
            capture: true,
            enPassant: true,
          });
        }
      }
      return moves;
    }

    if (type === "n") {
      for (const [dr, dc] of PIECE_MOVES.n) {
        const nr = r + dr;
        const nc = c + dc;
        if (!inBounds(nr, nc)) continue;
        const target = board[nr][nc];
        if (!target || target.color !== color) {
          moves.push({
            from: { r, c },
            to: { r: nr, c: nc },
            capture: Boolean(target),
          });
        }
      }
      return moves;
    }

    if (type === "b") {
      pushSlide(moves, board, r, c, color, PIECE_MOVES.b);
      return moves;
    }
    if (type === "r") {
      pushSlide(moves, board, r, c, color, PIECE_MOVES.r);
      return moves;
    }
    if (type === "q") {
      pushSlide(moves, board, r, c, color, PIECE_MOVES.q);
      return moves;
    }

    if (type === "k") {
      for (const [dr, dc] of PIECE_MOVES.k) {
        const nr = r + dr;
        const nc = c + dc;
        if (!inBounds(nr, nc)) continue;
        const target = board[nr][nc];
        if (!target || target.color !== color) {
          moves.push({
            from: { r, c },
            to: { r: nr, c: nc },
            capture: Boolean(target),
          });
        }
      }
      // Castling
      const enemy = opposite(color);
      if (!isInCheck(board, color)) {
        const rank = color === "w" ? 7 : 0;
        if (r === rank && c === 4) {
          const canK = color === "w" ? state.castling.wK : state.castling.bK;
          const canQ = color === "w" ? state.castling.wQ : state.castling.bQ;
          if (
            canK &&
            !board[rank][5] &&
            !board[rank][6] &&
            board[rank][7]?.type === "r" &&
            board[rank][7]?.color === color &&
            !isAttacked(board, rank, 5, enemy) &&
            !isAttacked(board, rank, 6, enemy)
          ) {
            moves.push({
              from: { r, c },
              to: { r: rank, c: 6 },
              castle: "K",
            });
          }
          if (
            canQ &&
            !board[rank][1] &&
            !board[rank][2] &&
            !board[rank][3] &&
            board[rank][0]?.type === "r" &&
            board[rank][0]?.color === color &&
            !isAttacked(board, rank, 3, enemy) &&
            !isAttacked(board, rank, 2, enemy)
          ) {
            moves.push({
              from: { r, c },
              to: { r: rank, c: 2 },
              castle: "Q",
            });
          }
        }
      }
      return moves;
    }

    return moves;
  }

  function applyMove(state, move, promotionType) {
    const next = {
      board: cloneBoard(state.board),
      turn: opposite(state.turn),
      castling: { ...state.castling },
      ep: null,
      halfmove: state.halfmove + 1,
      fullmove: state.fullmove + (state.turn === "b" ? 1 : 0),
    };
    const { from, to } = move;
    const piece = next.board[from.r][from.c];

    if (move.enPassant) {
      const capR = state.turn === "w" ? to.r + 1 : to.r - 1;
      next.board[capR][to.c] = null;
    }

    if (move.castle === "K") {
      next.board[to.r][5] = next.board[to.r][7];
      next.board[to.r][7] = null;
    }
    if (move.castle === "Q") {
      next.board[to.r][3] = next.board[to.r][0];
      next.board[to.r][0] = null;
    }

    next.board[to.r][to.c] = piece;
    next.board[from.r][from.c] = null;

    if (move.promotion) {
      next.board[to.r][to.c] = {
        type: promotionType || "q",
        color: piece.color,
      };
    }

    if (piece.type === "p" || move.capture || move.enPassant) {
      next.halfmove = 0;
    }

    if (move.doublePawn) {
      next.ep = { r: (from.r + to.r) / 2, c: from.c };
    }

    // Update castling rights
    if (piece.type === "k") {
      if (piece.color === "w") {
        next.castling.wK = false;
        next.castling.wQ = false;
      } else {
        next.castling.bK = false;
        next.castling.bQ = false;
      }
    }
    if (piece.type === "r") {
      if (from.r === 7 && from.c === 0) next.castling.wQ = false;
      if (from.r === 7 && from.c === 7) next.castling.wK = false;
      if (from.r === 0 && from.c === 0) next.castling.bQ = false;
      if (from.r === 0 && from.c === 7) next.castling.bK = false;
    }
    if (to.r === 7 && to.c === 0) next.castling.wQ = false;
    if (to.r === 7 && to.c === 7) next.castling.wK = false;
    if (to.r === 0 && to.c === 0) next.castling.bQ = false;
    if (to.r === 0 && to.c === 7) next.castling.bK = false;

    return next;
  }

  function legalMovesFrom(state, r, c) {
    const piece = state.board[r][c];
    if (!piece || piece.color !== state.turn) return [];
    return pseudoMoves(state, r, c).filter((move) => {
      const next = applyMove(state, move, "q");
      return !isInCheck(next.board, state.turn);
    });
  }

  function allLegalMoves(state) {
    const list = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        list.push(...legalMovesFrom(state, r, c));
      }
    }
    return list;
  }

  function gameStatus(state) {
    const moves = allLegalMoves(state);
    const check = isInCheck(state.board, state.turn);
    if (moves.length === 0) {
      return check ? "checkmate" : "stalemate";
    }
    return check ? "check" : "playing";
  }

  /** Куда бьёт фигура (для вилок/тактики), без проверки шаха. */
  function attackSquares(board, r, c) {
    const piece = board[r][c];
    if (!piece) return [];
    const fake = {
      board,
      turn: piece.color,
      castling: { wK: false, wQ: false, bK: false, bQ: false },
      ep: null,
    };
    return pseudoMoves(fake, r, c)
      .filter((m) => piece.type !== "p" || m.capture || m.enPassant)
      .map((m) => ({ r: m.to.r, c: m.to.c }));
  }

  function createGame(fen = START_FEN) {
    let state = parseFen(fen);
    const history = [];

    return {
      getState() {
        return {
          board: cloneBoard(state.board),
          turn: state.turn,
          castling: { ...state.castling },
          ep: state.ep ? { ...state.ep } : null,
          status: gameStatus(state),
        };
      },
      movesFrom(r, c) {
        return legalMovesFrom(state, r, c);
      },
      move(from, to, promotionType) {
        const options = legalMovesFrom(state, from.r, from.c);
        const found = options.find(
          (m) => m.to.r === to.r && m.to.c === to.c
        );
        if (!found) return false;
        if (found.promotion && !promotionType) {
          return { needsPromotion: true, move: found };
        }
        history.push(structuredClone(state));
        state = applyMove(state, found, promotionType);
        return { ok: true, status: gameStatus(state) };
      },
      undo() {
        if (!history.length) return false;
        state = history.pop();
        return true;
      },
      reset(newFen = START_FEN) {
        state = parseFen(newFen);
        history.length = 0;
      },
      historyLength() {
        return history.length;
      },
      sq,
    };
  }

  global.ChessGame = {
    createGame,
    sq,
    parseSq,
    FILES,
    START_FEN,
    applyMove,
    attackSquares,
  };
})(typeof window !== "undefined" ? window : globalThis);

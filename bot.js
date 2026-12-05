(function (global) {
  "use strict";

  const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

  const LEVELS = [
    { id: 1, title: "1 · Новичок", blunderChance: 0.85, depth: 0, noise: 12, candidates: 99 },
    { id: 2, title: "2 · Очень легко", blunderChance: 0.55, depth: 0, noise: 8, candidates: 8 },
    { id: 3, title: "3 · Легко", blunderChance: 0.3, depth: 0, noise: 4, candidates: 5 },
    { id: 4, title: "4 · Нормально", blunderChance: 0.12, depth: 1, noise: 2, candidates: 6 },
    { id: 5, title: "5 · Сложнее", blunderChance: 0.05, depth: 1, noise: 0.8, candidates: 8 },
    { id: 6, title: "6 · Трудно", blunderChance: 0.02, depth: 2, noise: 0.25, candidates: 8 },
    { id: 7, title: "7 · Мастер", blunderChance: 0, depth: 2, noise: 0, candidates: 10 },
  ];

  function materialBalance(board) {
    let score = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p) continue;
        const v = VALUE[p.type] || 0;
        score += p.color === "w" ? v : -v;
      }
    }
    return score;
  }

  function centerScore(r, c) {
    return 3.5 - Math.abs(r - 3.5) + (3.5 - Math.abs(c - 3.5));
  }

  function staticMoveScore(board, move) {
    let score = 0;
    const target = board[move.to.r][move.to.c];
    if (target) score += 10 * (VALUE[target.type] || 0);
    if (move.enPassant) score += 10;
    if (move.castle) score += 2.5;
    if (move.promotion) score += 80;
    score += centerScore(move.to.r, move.to.c) * 0.15;
    return score;
  }

  function listMoves(game, color) {
    const { board } = game.getState();
    const list = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.color === color) list.push(...game.movesFrom(r, c));
      }
    }
    return list;
  }

  function search(game, depth, maximizingBlack) {
    const state = game.getState();
    if (state.status === "checkmate") {
      // чьей очереди нет ходов — тот проиграл
      return state.turn === "b" ? -10000 : 10000;
    }
    if (state.status === "stalemate") return 0;
    if (depth <= 0) {
      // оценка для чёрных
      return -materialBalance(state.board) * 10;
    }

    const moves = listMoves(game, state.turn);
    if (!moves.length) return 0;

    if ((state.turn === "b") === maximizingBlack) {
      let best = -Infinity;
      for (const move of moves) {
        game.move(move.from, move.to, "q");
        const val = search(game, depth - 1, maximizingBlack);
        game.undo();
        if (val > best) best = val;
      }
      return best;
    }

    let best = Infinity;
    for (const move of moves) {
      game.move(move.from, move.to, "q");
      const val = search(game, depth - 1, maximizingBlack);
      game.undo();
      if (val < best) best = val;
    }
    return best;
  }

  function deepScore(game, move, depth) {
    const before = game.getState();
    let score = staticMoveScore(before.board, move);
    game.move(move.from, move.to, "q");
    const after = game.getState();
    if (after.status === "checkmate") score += 1000;
    else if (after.status === "check") score += 4;
    score += -materialBalance(after.board) * 9;
    if (depth > 0) score += search(game, depth, true) * 0.4;
    game.undo();
    return score;
  }

  function pickMove(game, moves, levelId) {
    const level = LEVELS.find((l) => l.id === levelId) || LEVELS[3];
    if (!moves.length) return null;

    if (level.id === 1) {
      return moves[Math.floor(Math.random() * moves.length)];
    }

    const board = game.getState().board;
    const prelim = moves
      .map((move) => ({
        move,
        score: staticMoveScore(board, move) + Math.random() * level.noise,
      }))
      .sort((a, b) => b.score - a.score);

    const poolSize = Math.min(level.candidates, prelim.length);
    const pool = prelim.slice(0, poolSize);

    if (level.depth <= 0) {
      if (Math.random() < level.blunderChance) {
        return pool[Math.floor(Math.random() * pool.length)].move;
      }
      return pool[0].move;
    }

    const ranked = pool
      .map((item) => ({
        move: item.move,
        score:
          deepScore(game, item.move, level.depth) +
          (Math.random() * 2 - 1) * level.noise,
      }))
      .sort((a, b) => b.score - a.score);

    if (Math.random() < level.blunderChance) {
      const weak = ranked.slice(0, Math.min(3, ranked.length));
      return weak[Math.floor(Math.random() * weak.length)].move;
    }

    return ranked[0].move;
  }

  global.ChessBot = { LEVELS, pickMove };
})(typeof window !== "undefined" ? window : globalThis);

(function (global) {
  "use strict";

  const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

  const LEVELS = [
    { id: 1, title: "1 · Новичок", blunderChance: 0.85, depth: 0, noise: 12, candidates: 99, accent: null },
    { id: 2, title: "2 · Очень легко", blunderChance: 0.55, depth: 0, noise: 8, candidates: 8, accent: null },
    { id: 3, title: "3 · Легко", blunderChance: 0.3, depth: 0, noise: 4, candidates: 5, accent: null },
    { id: 4, title: "4 · Нормально", blunderChance: 0.12, depth: 1, noise: 2, candidates: 6, accent: null },
    { id: 5, title: "5 · Сложнее", blunderChance: 0.05, depth: 1, noise: 0.8, candidates: 8, accent: null },
    { id: 6, title: "6 · Трудно", blunderChance: 0.02, depth: 2, noise: 0.25, candidates: 8, accent: null },
    { id: 7, title: "7 · Мастер", blunderChance: 0, depth: 2, noise: 0, candidates: 10, accent: null },
    {
      id: 8,
      title: "Магнус",
      blunderChance: 0,
      depth: 5,
      noise: 0,
      candidates: 8,
      accent: "magnus",
      branch: 5,
    },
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

  function mobilityBonus(game, color) {
    let n = 0;
    const { board } = game.getState();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.color === color) n += game.movesFrom(r, c).length;
      }
    }
    return n;
  }

  function evaluateForBlack(game) {
    const state = game.getState();
    if (state.status === "checkmate") {
      return state.turn === "b" ? -20000 : 20000;
    }
    if (state.status === "stalemate") return 0;

    let score = -materialBalance(state.board) * 100;
    score += (mobilityBonus(game, "b") - mobilityBonus(game, "w")) * 2;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = state.board[r][c];
        if (!p) continue;
        const center = centerScore(r, c);
        score += p.color === "b" ? center : -center;
      }
    }
    if (state.status === "check") {
      score += state.turn === "w" ? 35 : -35;
    }
    return score;
  }

  function staticMoveScore(board, move) {
    let score = 0;
    const target = board[move.to.r][move.to.c];
    if (target) score += 10 * (VALUE[target.type] || 0);
    if (move.enPassant) score += 10;
    if (move.castle) score += 2.5;
    if (move.promotion) score += 80;
    score += centerScore(move.to.r, move.to.c) * 0.15;

    // Угроза детского мата: ферзь на h4
    const piece = board[move.from.r][move.from.c];
    if (piece && piece.type === "q" && move.to.r === 4 && move.to.c === 7) {
      score += 6;
    }
    // Слон на c5 — подготовка к удару на f2
    if (piece && piece.type === "b" && move.to.r === 3 && move.to.c === 2) {
      score += 2.5;
    }
    // Защита f2 конём на f6 при ферзе белых на h5 — для чёрных
    if (piece && piece.type === "n" && move.to.r === 2 && move.to.c === 5) {
      score += 1.5;
    }
    return score;
  }

  /** Белые могут прямо сейчас дать детский мат Qxf7#? (ход белых) */
  function whiteCanScholarsMateNow(game) {
    const state = game.getState();
    if (state.turn !== "w") return false;
    const moves = listMoves(game, "w");
    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      const piece = state.board[m.from.r][m.from.c];
      if (!piece || piece.type !== "q") continue;
      if (m.to.r !== 1 || m.to.c !== 5) continue; // f7
      game.move(m.from, m.to, "q");
      const mate = game.getState().status === "checkmate";
      game.undo();
      if (mate) return true;
    }
    return false;
  }

  /** После нашего хода белые сразу ставят детский мат? */
  function allowsScholarsMate(game, move) {
    const ok = game.move(move.from, move.to, "q");
    if (!ok || ok === false) return false;
    const danger = whiteCanScholarsMateNow(game);
    game.undo();
    return danger;
  }

  /** Типичные защиты чёрных от ферзя на h5 / удара на f7. */
  function scholarsDefenseBonus(board, move, levelId) {
    if (levelId < 5) return 0;
    const piece = board[move.from.r][move.from.c];
    if (!piece || piece.color !== "b") return 0;

    let whiteQueenOnH5 = false;
    let whiteBishopOnC4 = false;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p || p.color !== "w") continue;
        if (p.type === "q" && r === 3 && c === 7) whiteQueenOnH5 = true;
        if (p.type === "b" && r === 4 && c === 2) whiteBishopOnC4 = true;
      }
    }
    if (!whiteQueenOnH5 && !whiteBishopOnC4) return 0;

    // g7 → g6 — главная защита от Qh5
    if (
      piece.type === "p" &&
      move.from.r === 1 &&
      move.from.c === 6 &&
      move.to.r === 2 &&
      move.to.c === 6
    ) {
      return 220;
    }
    // Ферзь на e7 — защищает f7
    if (
      piece.type === "q" &&
      move.to.r === 1 &&
      move.to.c === 4
    ) {
      return 180;
    }
    // Конь на f6 — бьёт ферзя на h5
    if (
      piece.type === "n" &&
      move.to.r === 2 &&
      move.to.c === 5
    ) {
      return whiteQueenOnH5 ? 160 : 40;
    }
    return 0;
  }

  function tacticsBonus(game, move, levelId) {
    if (levelId <= 2) return 0;
    let bonus = 0;
    if (typeof ChessTeacher !== "undefined" && ChessTeacher.forkBonusForMove) {
      const fork = ChessTeacher.forkBonusForMove(game, move);
      // слабые боты реже «видят» вилку
      if (fork) {
        if (levelId >= 6) bonus += fork;
        else if (levelId >= 4) bonus += fork * 0.7;
        else bonus += fork * 0.35;
      }
    }
    bonus += scholarsDefenseBonus(game.getState().board, move, levelId);

    // Детский мат / мат ферзём на f2
    game.move(move.from, move.to, "q");
    const after = game.getState();
    if (after.status === "checkmate") {
      bonus += 500;
    } else if (
      move.to.r === 6 &&
      move.to.c === 5 &&
      after.board[6][5] &&
      after.board[6][5].type === "q"
    ) {
      bonus += levelId >= 4 ? 40 : 10;
    }
    // Уровни 5+: никогда не оставлять белым Qxf7#
    if (levelId >= 5 && after.turn === "w" && whiteCanScholarsMateNow(game)) {
      bonus -= 100000;
    }
    game.undo();
    return bonus;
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

  function orderedMoves(game, color, branchLimit) {
    const board = game.getState().board;
    const moves = listMoves(game, color)
      .map((move) => ({ move, score: staticMoveScore(board, move) }))
      .sort((a, b) => b.score - a.score)
      .map((x) => x.move);
    if (branchLimit && moves.length > branchLimit) {
      return moves.slice(0, branchLimit);
    }
    return moves;
  }

  function alphabeta(game, depth, alpha, beta, maximizingBlack, branch) {
    const state = game.getState();
    if (state.status === "checkmate" || state.status === "stalemate" || depth <= 0) {
      return evaluateForBlack(game);
    }

    const moves = orderedMoves(game, state.turn, branch);
    if (!moves.length) return evaluateForBlack(game);

    const maximize = state.turn === "b";

    if (maximize) {
      let best = -Infinity;
      for (const move of moves) {
        game.move(move.from, move.to, "q");
        const val = alphabeta(game, depth - 1, alpha, beta, maximizingBlack, branch);
        game.undo();
        if (val > best) best = val;
        if (val > alpha) alpha = val;
        if (beta <= alpha) break;
      }
      return best;
    }

    let best = Infinity;
    for (const move of moves) {
      game.move(move.from, move.to, "q");
      const val = alphabeta(game, depth - 1, alpha, beta, maximizingBlack, branch);
      game.undo();
      if (val < best) best = val;
      if (val < beta) beta = val;
      if (beta <= alpha) break;
    }
    return best;
  }

  function deepScore(game, move, depth, branch) {
    game.move(move.from, move.to, "q");
    const after = game.getState();
    let score;
    if (after.status === "checkmate") {
      // мат нашим ходом — лучший результат для чёрных, если ходили чёрные
      score = after.turn === "w" ? 100000 : -100000;
    } else if (depth <= 1) {
      score = evaluateForBlack(game);
    } else {
      // ход уже сделан = 1-й шаг; дальше ещё depth-1
      const limit = branch || (depth >= 5 ? 4 : depth >= 3 ? 5 : 8);
      score = alphabeta(
        game,
        depth - 1,
        -Infinity,
        Infinity,
        true,
        limit
      );
    }
    game.undo();
    return score;
  }

  function pickMove(game, moves, levelId) {
    const level = LEVELS.find((l) => l.id === levelId) || LEVELS[3];
    if (!moves.length) return null;

    if (level.id === 1) {
      return moves[Math.floor(Math.random() * moves.length)];
    }

    // Уровни 5–8: сначала отсекаем ходы, после которых возможен детский мат
    let candidateMoves = moves;
    if (level.id >= 5) {
      const safe = [];
      for (let i = 0; i < moves.length; i++) {
        if (!allowsScholarsMate(game, moves[i])) safe.push(moves[i]);
      }
      if (safe.length) candidateMoves = safe;
    }

    const board = game.getState().board;
    const prelim = candidateMoves
      .map((move) => ({
        move,
        score:
          staticMoveScore(board, move) +
          tacticsBonus(game, move, level.id) * (level.depth <= 0 ? 0.5 : 1) +
          Math.random() * level.noise,
      }))
      .sort((a, b) => b.score - a.score);

    const poolSize = Math.min(level.candidates, prelim.length);
    const pool = prelim.slice(0, poolSize);

    if (level.depth <= 0) {
      if (level.id < 5 && Math.random() < level.blunderChance) {
        return pool[Math.floor(Math.random() * pool.length)].move;
      }
      return pool[0].move;
    }

    const ranked = pool
      .map((item) => ({
        move: item.move,
        score:
          deepScore(game, item.move, level.depth, level.branch) +
          tacticsBonus(game, item.move, level.id) +
          (Math.random() * 2 - 1) * level.noise,
      }))
      .sort((a, b) => b.score - a.score);

    // На 5+ не «зеваем» защиту случайным блефом
    if (level.id < 5 && Math.random() < level.blunderChance) {
      const weak = ranked.slice(0, Math.min(3, ranked.length));
      return weak[Math.floor(Math.random() * weak.length)].move;
    }

    return ranked[0].move;
  }

  global.ChessBot = { LEVELS, pickMove };
})(typeof window !== "undefined" ? window : globalThis);

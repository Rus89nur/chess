(function (global) {
  "use strict";

  const NAMES = {
    k: "король",
    q: "ферзь",
    r: "ладья",
    b: "слон",
    n: "конь",
    p: "пешка",
  };

  const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };

  function sqName(r, c) {
    return ChessGame.FILES[c] + (8 - r);
  }

  function material(board, color) {
    let sum = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.color === color) sum += VALUE[p.type] || 0;
      }
    }
    return sum;
  }

  function centerBonus(r, c) {
    const center = (r === 3 || r === 4) && (c === 3 || c === 4);
    const extended = r >= 2 && r <= 5 && c >= 2 && c <= 5;
    if (center) return 2;
    if (extended) return 1;
    return 0;
  }

  function bestMissedCapture(before, alternatives, played) {
    let best = null;
    for (const m of alternatives || []) {
      const target = before.board[m.to.r][m.to.c];
      if (!target) continue;
      const same =
        played &&
        m.from.r === played.from.r &&
        m.from.c === played.from.c &&
        m.to.r === played.to.r &&
        m.to.c === played.to.c;
      if (same) continue;
      const v = VALUE[target.type] || 0;
      if (!best || v > best.value) {
        best = { move: m, value: v, name: NAMES[target.type] || "фигура" };
      }
    }
    return best;
  }

  function opponentCanTakeOn(game, r, c) {
    const state = game.getState();
    for (let er = 0; er < 8; er++) {
      for (let ec = 0; ec < 8; ec++) {
        const p = state.board[er][ec];
        if (!p || p.color !== state.turn) continue;
        const moves = game.movesFrom(er, ec);
        if (moves.some((m) => m.to.r === r && m.to.c === c)) return true;
      }
    }
    return false;
  }

  function commentMove({ before, after, move, side, game, alternatives, vsBot = true }) {
    const from = move.from;
    const to = move.to;
    const moved = before.board[from.r][from.c];
    const captured = before.board[to.r][to.c];
    const who = vsBot
      ? side === "w"
        ? "Ты"
        : "Бот"
      : side === "w"
        ? "Белые"
        : "Чёрные";
    const pieceName = NAMES[moved?.type] || "фигура";
    const fromSq = sqName(from.r, from.c);
    const toSq = sqName(to.r, to.c);

    let score = 0;
    const notes = [];
    notes.push(`${who}: ${pieceName} ${fromSq} → ${toSq}.`);

    if (captured) {
      const capName = NAMES[captured.type] || "фигура";
      score += (VALUE[captured.type] || 0) * 3;
      if ((VALUE[captured.type] || 0) >= 5) {
        notes.push(`Сильно — забрал ${capName}.`);
      } else {
        notes.push(`Взял ${capName}.`);
      }
    }

    if (move.castle) {
      score += 4;
      notes.push("Рокировка — вот это уже похоже на шахматы.");
    }

    if (move.promotion || (moved?.type === "p" && (to.r === 0 || to.r === 7))) {
      score += 8;
      notes.push("Превращение пешки — мощно!");
    }

    const center = centerBonus(to.r, to.c);
    if (center === 2 && moved?.type !== "k") {
      score += 2;
      notes.push("Центр занят — хорошо.");
    }

    if (moved?.type === "n" || moved?.type === "b") {
      const back = side === "w" ? 7 : 0;
      if (from.r === back) {
        score += 2;
        notes.push("Фигура вышла в игру — правильно.");
      }
    }

    if (after.status === "checkmate") {
      score += 50;
      notes.push(
        side === "w"
          ? "Мат! Вот это удар."
          : "Мат. Король брошен — разбор полётов обязателен."
      );
    } else if (after.status === "check") {
      score += 3;
      notes.push(side === "w" ? "Шах — давление есть." : "Бот поставил шах.");
    } else if (after.status === "stalemate") {
      notes.push("Пат. Ничья — иногда так бывает.");
    }

    const matBefore = material(before.board, "w") - material(before.board, "b");
    const matAfter = material(after.board, "w") - material(after.board, "b");
    const matDelta = matAfter - matBefore;

    // Провисание фигуры после хода
    let hanging = false;
    if (game && after.board[to.r][to.c] && after.board[to.r][to.c].color === side) {
      hanging = opponentCanTakeOn(game, to.r, to.c);
    }

    if (side === "w") {
      if (hanging && !captured) {
        score -= 12;
        notes.push(
          `Ужасный ход: ${pieceName} теперь висит на ${toSq} — соперник может просто забрать.`
        );
      } else if (hanging && captured && (VALUE[captured.type] || 0) < (VALUE[moved.type] || 0)) {
        score -= 10;
        notes.push(
          `Ужасный размен: отдал ${pieceName} ради более слабой фигуры. Это подарок.`
        );
      }

      if (matDelta <= -5) {
        score -= 10;
        notes.push("Кошмар по материалу: столько фигур на ветер.");
      } else if (matDelta <= -3) {
        score -= 7;
        notes.push("Плохо: зря потерял силу. Так партии не выигрывают.");
      }

      const missed = bestMissedCapture(before, alternatives, move);
      if (missed && missed.value >= 3 && (!captured || (VALUE[captured.type] || 0) < missed.value)) {
        score -= 6 + missed.value;
        notes.push(
          `Ужасно: можно было взять ${missed.name} на ${sqName(missed.move.to.r, missed.move.to.c)}, а ты прошёл мимо.`
        );
      }

      // король сам гуляет в начале
      if (moved?.type === "k" && !move.castle && before.board[7][4]?.type === "k") {
        // only if king moved from e1 early-ish - rough
        score -= 4;
        notes.push("Короля рано таскать по доске — это слабо и опасно.");
      }
    } else if (vsBot) {
      if (matDelta >= 5) {
        notes.push("Бот зевнул материал — пользуйся, не зевай в ответ.");
      }
      if (hanging) {
        notes.push("Бот подставил фигуру. Накажи взятием, если можно.");
      }
    } else {
      if (hanging) {
        notes.push("Фигура висит — второй игрок может забрать.");
      }
    }

    let grade = "ok";
    let gradeLabel = "Серенько";
    if (score >= 8) {
      grade = "good";
      gradeLabel = "Сильный ход";
    } else if (score <= -10) {
      grade = "terrible";
      gradeLabel = "Ужасный ход";
    } else if (score <= -3) {
      grade = "bad";
      gradeLabel = "Плохой ход";
    }

    if (notes.length === 1) {
      if (side === "w") {
        score -= 1;
        notes.push("Ничего острого. Слишком робко — ищи удар или развитие.");
      } else {
        notes.push("Обычный ход бота.");
      }
    }

    const hint =
      grade === "terrible"
        ? "Запомни: не зевай фигуры и не проходи мимо взятий. Смотри, что бьётся."
        : grade === "bad"
          ? "Перед ходом спроси: меня бьют? Могу ли я взять что-то ценное?"
          : grade === "good"
            ? "Вот так и надо: активно и по делу."
            : "Чаще бери центр, развивай коней и слонов, не зевай.";

    return {
      grade,
      gradeLabel,
      text: notes[0] + " " + notes.slice(1).join(" "),
      hint,
    };
  }

  global.ChessTeacher = { commentMove, NAMES, VALUE };
})(typeof window !== "undefined" ? window : globalThis);

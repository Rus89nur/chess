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

  /** Вилка: фигура бьёт сразу две (или больше) чужие. */
  function findFork(board, r, c) {
    const piece = board[r][c];
    if (!piece) return null;
    const attacks = ChessGame.attackSquares(board, r, c);
    const hits = [];
    for (let i = 0; i < attacks.length; i++) {
      const sq = attacks[i];
      const t = board[sq.r][sq.c];
      if (t && t.color !== piece.color) {
        hits.push({
          type: t.type,
          r: sq.r,
          c: sq.c,
          name: NAMES[t.type] || "фигура",
          value: VALUE[t.type] || 0,
        });
      }
    }
    if (hits.length < 2) return null;

    const hasKing = hits.some((h) => h.type === "k");
    const strong = hits.filter((h) => h.type !== "p");
    if (hasKing) {
      return {
        kind: "royal",
        piece: piece.type,
        hits,
        label:
          piece.type === "n"
            ? "королевская вилка конём"
            : "вилка на короля",
      };
    }
    if (strong.length >= 2) {
      return {
        kind: "fork",
        piece: piece.type,
        hits: strong,
        label: piece.type === "n" ? "вилка конём" : "вилка",
      };
    }
    if (hits.length >= 2 && hits.some((h) => h.value >= 3)) {
      return {
        kind: "fork",
        piece: piece.type,
        hits,
        label: "вилка",
      };
    }
    return null;
  }

  function forkBonusForMove(game, move) {
    const before = game.getState();
    const piece = before.board[move.from.r][move.from.c];
    if (!piece) return 0;
    const result = game.move(move.from, move.to, "q");
    if (!result || result === false) return 0;
    const after = game.getState();
    const fork = findFork(after.board, move.to.r, move.to.c);
    game.undo();
    if (!fork) return 0;
    if (fork.kind === "royal") return 80;
    if (piece.type === "n") return 45;
    return 30;
  }

  /** Детский мат / угроза детского мата. */
  function scholarsMateInfo(before, after, move, side, moveIndex) {
    const movedBefore = before.board[move.from.r][move.from.c];
    const early = typeof moveIndex === "number" ? moveIndex < 10 : true;
    const f7 = side === "w" ? { r: 1, c: 5 } : { r: 6, c: 5 };
    const hFileQueen =
      movedBefore &&
      movedBefore.type === "q" &&
      ((side === "w" && move.to.r === 3 && move.to.c === 7) ||
        (side === "b" && move.to.r === 4 && move.to.c === 7));
    const bishopToC4 =
      movedBefore &&
      movedBefore.type === "b" &&
      ((side === "w" && move.to.r === 4 && move.to.c === 2) ||
        (side === "b" && move.to.r === 3 && move.to.c === 2));

    if (after.status === "checkmate") {
      const onF =
        move.to.r === f7.r &&
        move.to.c === f7.c &&
        movedBefore &&
        movedBefore.type === "q";
      if (onF || (early && movedBefore && movedBefore.type === "q")) {
        return {
          kind: "mate",
          text:
            side === "w"
              ? "Это детский мат! Классика: ферзь бьёт на f7, король без защиты."
              : "Детский мат! Ферзь ударил на f2 — король не успел спастись.",
        };
      }
    }

    if (early && hFileQueen) {
      return {
        kind: "threat",
        text:
          side === "w"
            ? "Угроза детского мата: ферзь на h5 целится в f7. Если соперник зевает — будет мат."
            : "Угроза детского мата: ферзь на h4 целится в f2.",
      };
    }

    if (early && bishopToC4) {
      return {
        kind: "setup",
        text:
          side === "w"
            ? "Слон на c4 — типичная подготовка к детскому мату (удар по f7)."
            : "Слон на c5 смотрит на f2 — схема детского мата.",
      };
    }

    // Защита от детского мата: конь на f6 / ферзь на e7 и т.п. при ферзе на h5
    if (early && side === "b") {
      const wQ = findPiece(before.board, "w", "q");
      if (
        wQ &&
        wQ.r === 3 &&
        wQ.c === 7 &&
        movedBefore &&
        ((movedBefore.type === "n" && move.to.r === 2 && move.to.c === 5) ||
          (movedBefore.type === "q" && move.to.r === 1 && move.to.c === 4))
      ) {
        return {
          kind: "defend",
          text: "Правильная защита от детского мата: закрыл угрозу f7. Так и надо!",
        };
      }
    }
    if (early && side === "w") {
      const bQ = findPiece(before.board, "b", "q");
      if (
        bQ &&
        bQ.r === 4 &&
        bQ.c === 7 &&
        movedBefore &&
        ((movedBefore.type === "n" && move.to.r === 5 && move.to.c === 5) ||
          (movedBefore.type === "q" && move.to.r === 6 && move.to.c === 4))
      ) {
        return {
          kind: "defend",
          text: "Защита от детского мата: угроза f2 снята. Молодец!",
        };
      }
    }

    return null;
  }

  function findPiece(board, color, type) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.color === color && p.type === type) return { r, c };
      }
    }
    return null;
  }

  function describeFork(fork) {
    const names = fork.hits.map((h) => h.name).join(" и ");
    if (fork.kind === "royal") {
      return (
        "Вилка на короля! " +
        (fork.piece === "n" ? "Конь" : "Фигура") +
        " бьёт короля и ещё " +
        names.replace("король и ", "").replace("король", "другую фигуру") +
        "."
      );
    }
    return (
      "Вилка" +
      (fork.piece === "n" ? " конём" : "") +
      ": сразу под боем " +
      names +
      ". Соперник потеряет одну из фигур."
    );
  }

  function commentMove({
    before,
    after,
    move,
    side,
    game,
    alternatives,
    vsBot = true,
    moveIndex = null,
  }) {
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

    const scholars = scholarsMateInfo(before, after, move, side, moveIndex);
    if (scholars) {
      if (scholars.kind === "mate") {
        score += 60;
        notes.push(scholars.text);
      } else if (scholars.kind === "defend") {
        score += 10;
        notes.push(scholars.text);
      } else if (scholars.kind === "threat") {
        score += 6;
        notes.push(scholars.text);
      } else {
        score += 3;
        notes.push(scholars.text);
      }
    }

    const fork = findFork(after.board, to.r, to.c);
    if (fork) {
      score += fork.kind === "royal" ? 20 : 12;
      notes.push(describeFork(fork));
    }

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

    if (after.status === "checkmate" && !scholars) {
      score += 50;
      notes.push(
        side === "w"
          ? "Мат! Вот это удар."
          : "Мат. Король брошен — разбор полётов обязателен."
      );
    } else if (after.status === "check" && !fork) {
      score += 3;
      notes.push(side === "w" ? "Шах — давление есть." : "Бот поставил шах.");
    } else if (after.status === "stalemate") {
      notes.push("Пат. Ничья — иногда так бывает.");
    }

    const matBefore = material(before.board, "w") - material(before.board, "b");
    const matAfter = material(after.board, "w") - material(after.board, "b");
    const matDelta = matAfter - matBefore;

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
      } else if (
        hanging &&
        captured &&
        (VALUE[captured.type] || 0) < (VALUE[moved.type] || 0)
      ) {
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
      if (
        missed &&
        missed.value >= 3 &&
        (!captured || (VALUE[captured.type] || 0) < missed.value)
      ) {
        score -= 6 + missed.value;
        notes.push(
          `Ужасно: можно было взять ${missed.name} на ${sqName(
            missed.move.to.r,
            missed.move.to.c
          )}, а ты прошёл мимо.`
        );
      }

      if (moved?.type === "k" && !move.castle && before.board[7][4]?.type === "k") {
        score -= 4;
        notes.push("Короля рано таскать по доске — это слабо и опасно.");
      }

      // Пропущенная вилка среди альтернатив (не в начале детского мата)
      if (game && !fork && !(scholars && scholars.kind !== "defend")) {
        const missedFork = findMissedFork(game, before, move, alternatives);
        if (missedFork) {
          score -= 8;
          notes.push(
            "Эх, была вилка: " +
              describeFork(missedFork).replace(/^Вилка/, "можно было поставить вилку")
          );
        }
      }
    } else if (vsBot) {
      if (matDelta >= 5) {
        notes.push("Бот зевнул материал — пользуйся, не зевай в ответ.");
      }
      if (hanging) {
        notes.push("Бот подставил фигуру. Накажи взятием, если можно.");
      }
    } else if (hanging) {
      notes.push("Фигура висит — второй игрок может забрать.");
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

    if (fork && fork.kind === "royal") {
      grade = "good";
      gradeLabel = "Тактика!";
    }
    if (scholars && scholars.kind === "mate") {
      grade = "good";
      gradeLabel = "Детский мат";
    }
    if (scholars && scholars.kind === "defend") {
      grade = "good";
      gradeLabel = "Защита";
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
        ? "Запомни: не зевай фигуры. Смотри вилки конём и удар на f7 — детский мат."
        : grade === "bad"
          ? "Перед ходом спроси: меня бьют? Есть ли вилка? Не зеваю ли я f7/f2?"
          : fork
            ? "Вилка — сильный приём. Ищи такие удары чаще, особенно конём."
            : scholars && scholars.kind === "mate"
              ? "Детский мат знают все новички. Сам так не зевай и чужой ошибкой пользуйся."
              : grade === "good"
                ? "Вот так и надо: активно и по делу."
                : "Чаще бери центр, развивай коней и слонов, смотри вилки и не зевай f7.";

    return {
      grade,
      gradeLabel,
      text: notes[0] + " " + notes.slice(1).join(" "),
      hint,
      tags: {
        fork: Boolean(fork),
        scholars: scholars ? scholars.kind : null,
      },
    };
  }

  function findMissedFork(game, before, played, alternatives) {
    // Воспроизвести before нельзя напрямую; пробуем через undo текущего хода если game уже после хода
    // В reviewAndShow вызывается ПОСЛЕ хода — game уже after.
    // Откатываем, пробуем альтернативы, возвращаем.
    if (!game || !alternatives || !alternatives.length) return null;
    if (!game.undo()) return null;
    let best = null;
    for (const alt of alternatives) {
      const same =
        alt.from.r === played.from.r &&
        alt.from.c === played.from.c &&
        alt.to.r === played.to.r &&
        alt.to.c === played.to.c;
      if (same) continue;
      const ok = game.move(alt.from, alt.to, "q");
      if (!ok || ok === false) continue;
      const fork = findFork(game.getState().board, alt.to.r, alt.to.c);
      game.undo();
      if (!fork) continue;
      const weight = fork.kind === "royal" ? 3 : fork.piece === "n" ? 2 : 1;
      if (!best || weight > best.weight) best = { fork, weight };
    }
    // вернуть позицию after
    game.move(played.from, played.to, "q");
    return best ? best.fork : null;
  }

  /** Полный разбор записанной партии (массив ходов). */
  function analyzeGame(moveList) {
    const game = ChessGame.createGame();
    const reviews = [];
    for (let i = 0; i < moveList.length; i++) {
      const entry = moveList[i];
      const before = game.getState();
      const alternatives = [];
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = before.board[r][c];
          if (p && p.color === before.turn) {
            alternatives.push(...game.movesFrom(r, c));
          }
        }
      }
      const promoType =
        typeof entry.promotion === "string" && entry.promotion
          ? entry.promotion
          : entry.promotion
            ? "q"
            : undefined;
      const move = {
        from: entry.from,
        to: entry.to,
        promotion: Boolean(promoType),
        enPassant: entry.enPassant,
        castle: entry.castle,
      };
      const result = game.move(move.from, move.to, promoType);
      if (!result || result === false) {
        reviews.push({
          index: i,
          side: entry.side,
          grade: "bad",
          gradeLabel: "Ошибка записи",
          text: "Не удалось разобрать ход.",
          hint: "",
          move,
        });
        break;
      }
      const after = game.getState();
      const review = commentMove({
        before,
        after,
        move,
        side: entry.side,
        game,
        alternatives,
        vsBot: entry.vsBot !== false,
        moveIndex: i,
      });
      reviews.push({
        index: i,
        side: entry.side,
        move,
        ...review,
      });
    }
    return { reviews, finalStatus: game.getState().status };
  }

  global.ChessTeacher = {
    commentMove,
    analyzeGame,
    findFork,
    forkBonusForMove,
    scholarsMateInfo,
    NAMES,
    VALUE,
  };
})(typeof window !== "undefined" ? window : globalThis);

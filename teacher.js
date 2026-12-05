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

  function commentMove({ before, after, move, side, game }) {
    const from = move.from;
    const to = move.to;
    const moved = before.board[from.r][from.c];
    const captured = before.board[to.r][to.c];
    const who = side === "w" ? "Ты" : "Бот";
    const pieceName = NAMES[moved?.type] || "фигура";
    const fromSq = sqName(from.r, from.c);
    const toSq = sqName(to.r, to.c);

    let score = 0;
    const notes = [];

    notes.push(`${who} сходил: ${pieceName} ${fromSq} → ${toSq}.`);

    if (captured) {
      const capName = NAMES[captured.type] || "фигура";
      score += (VALUE[captured.type] || 0) * 3;
      notes.push(`Отлично — взята ${capName}!`);
    }

    if (move.castle) {
      score += 4;
      notes.push("Рокировка — король в безопасности, ладья входит в игру.");
    }

    if (move.promotion || (moved?.type === "p" && (to.r === 0 || to.r === 7))) {
      score += 8;
      notes.push("Пешка превратилась — сильный ход!");
    }

    const center = centerBonus(to.r, to.c);
    if (center === 2 && moved?.type !== "k") {
      score += 2;
      notes.push("Хороший контроль центра.");
    } else if (center === 1 && moved?.type === "p") {
      score += 1;
      notes.push("Пешка двигается к центру — полезно.");
    }

    if (moved?.type === "n" || moved?.type === "b") {
      const back = side === "w" ? 7 : 0;
      if (from.r === back) {
        score += 2;
        notes.push("Развитие фигуры с задней линии — правильно.");
      }
    }

    if (after.status === "checkmate") {
      score += 50;
      notes.push(side === "w" ? "Мат! Красивая победа!" : "Мат от бота. В следующий раз защити короля.");
    } else if (after.status === "check") {
      score += 3;
      notes.push(side === "w" ? "Шах королю соперника — давление!" : "Бот объявил шах — защити короля.");
    } else if (after.status === "stalemate") {
      notes.push("Пат — игра закончилась ничьёй.");
    }

    // Простая «цена» хода: не ушёл ли ферзь под бой пешкой/лёгкой фигурой без защиты
    const matBefore =
      material(before.board, "w") - material(before.board, "b");
    const matAfter =
      material(after.board, "w") - material(after.board, "b");
    const matDelta = matAfter - matBefore;
    if (side === "w" && matDelta < -3) {
      score -= 6;
      notes.push("Потерял много материала — смотри, не оставляй фигуры без защиты.");
    } else if (side === "b" && matDelta > 3) {
      score -= 2;
      notes.push("Бот отдал материал — можно этим пользоваться.");
    } else if (side === "w" && matDelta > 0) {
      score += 2;
    }


    let grade = "ok";
    let gradeLabel = "Нормально";
    if (score >= 6) {
      grade = "good";
      gradeLabel = "Сильный ход";
    } else if (score <= -3) {
      grade = "bad";
      gradeLabel = "Слабый ход";
    }

    if (notes.length === 1) {
      notes.push("Спокойный ход. Думай, куда поставить фигуру в следующий раз.");
    }

    return {
      grade,
      gradeLabel,
      text: notes[0] + " " + notes.slice(1).join(" "),
      hint:
        grade === "bad"
          ? "Совет: перед ходом спроси себя — бьют ли мою фигуру и могу ли я взять что-то ценное."
          : grade === "good"
            ? "Так держать! Ищи такие активные ходы дальше."
            : "Попробуй чаще занимать центр и развивать коней и слонов.",
    };
  }

  global.ChessTeacher = { commentMove, NAMES, VALUE };
})(typeof window !== "undefined" ? window : globalThis);

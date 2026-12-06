(function (global) {
  "use strict";

  function burst(ctx, x, y, color) {
    const particles = [];
    for (let i = 0; i < 28; i++) {
      const angle = (Math.PI * 2 * i) / 28 + Math.random() * 0.2;
      const speed = 2.2 + Math.random() * 4.5;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        color,
        size: 2 + Math.random() * 3,
      });
    }
    return particles;
  }

  function seasonFinaleMessage() {
    const season =
      (global.ChessExtras && ChessExtras.getSeason && ChessExtras.getSeason()) ||
      "newyear";
    if (season === "halloween") return "Жутко красивая победа! 🎃";
    if (season === "summer") return "Солнечная победа! ☀️";
    if (season === "classic") return "Отличная партия!";
    return "Новогодняя победа! 🎄";
  }

  function showCelebration(options) {
    const opts = options || {};
    return new Promise((resolve) => {
      const overlay = document.createElement("div");
      overlay.className = "win-overlay";
      const shareBtn = opts.shareText
        ? '<button type="button" class="btn btn-tool win-share">Поделиться</button>'
        : "";
      overlay.innerHTML =
        '<canvas class="win-fireworks" aria-hidden="true"></canvas>' +
        '<p class="win-banner">' +
        (opts.title || seasonFinaleMessage()) +
        "</p>" +
        '<p class="win-sub">' +
        (opts.subtitle || "Мы рады, что вы выбрали наш сайт") +
        "</p>" +
        '<div class="win-actions">' +
        shareBtn +
        '<button type="button" class="btn btn-play-hero win-close">Отлично</button>' +
        "</div>";
      document.body.appendChild(overlay);

      if (opts.shareText) {
        const share = overlay.querySelector(".win-share");
        if (share) {
          share.addEventListener("click", async () => {
            const text = opts.shareText;
            try {
              if (navigator.share) {
                await navigator.share({ text: text });
              } else if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
                share.textContent = "Скопировано!";
              } else {
                window.prompt("Скопируй:", text);
              }
            } catch (_) {}
          });
        }
      }

      const canvas = overlay.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      let particles = [];
      let raf = 0;
      let alive = true;

      function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
      resize();
      window.addEventListener("resize", resize);

      const colors = ["#22c55e", "#38bdf8", "#fbbf24", "#f472b6", "#a78bfa", "#f87171"];
      let spawnAcc = 0;

      function frame() {
        if (!alive) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        spawnAcc += 1;
        if (spawnAcc % 18 === 0) {
          const x = canvas.width * (0.15 + Math.random() * 0.7);
          const y = canvas.height * (0.15 + Math.random() * 0.45);
          particles = particles.concat(
            burst(ctx, x, y, colors[Math.floor(Math.random() * colors.length)])
          );
        }
        particles.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.04;
          p.life -= 0.012;
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
        particles = particles.filter((p) => p.life > 0);
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);

      function close() {
        if (!alive) return;
        alive = false;
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", resize);
        overlay.remove();
        resolve();
      }

      overlay.querySelector(".win-close").addEventListener("click", close);
      setTimeout(close, 10000);
    });
  }

  function showFirstWinCelebration() {
    return showCelebration({
      title: seasonFinaleMessage(),
      subtitle: "Мы рады, что вы выбрали наш сайт",
    });
  }

  global.ChessCelebrate = { showFirstWinCelebration, showCelebration };
})(typeof window !== "undefined" ? window : globalThis);

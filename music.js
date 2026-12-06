(function (global) {
  "use strict";

  const STORAGE_KEY = "chess-music-on";
  const DEFAULT_VOLUME = 0.45;

  function createMusicPlayer(audioEl, buttonEl) {
    if (!audioEl || !buttonEl) {
      return { unlock() {}, isOn() { return false; } };
    }

    let unlocked = false;
    let wantedOn = localStorage.getItem(STORAGE_KEY) !== "0";

    audioEl.loop = true;
    audioEl.preload = "auto";
    audioEl.volume = DEFAULT_VOLUME;

    function syncButton() {
      const on = wantedOn && !audioEl.paused;
      buttonEl.classList.toggle("is-on", wantedOn);
      buttonEl.setAttribute("aria-pressed", wantedOn ? "true" : "false");
      buttonEl.textContent = wantedOn ? "♪ музыка" : "♪ тихо";
      buttonEl.title = wantedOn ? "Выключить музыку" : "Включить музыку";
    }

    function tryPlay() {
      if (!wantedOn) {
        audioEl.pause();
        syncButton();
        return Promise.resolve(false);
      }
      const p = audioEl.play();
      if (p && typeof p.then === "function") {
        return p
          .then(() => {
            unlocked = true;
            syncButton();
            return true;
          })
          .catch(() => {
            syncButton();
            return false;
          });
      }
      unlocked = true;
      syncButton();
      return Promise.resolve(true);
    }

    function setOn(on) {
      wantedOn = Boolean(on);
      localStorage.setItem(STORAGE_KEY, wantedOn ? "1" : "0");
      if (!wantedOn) {
        audioEl.pause();
        syncButton();
        return Promise.resolve(false);
      }
      return tryPlay();
    }

    function unlock() {
      if (unlocked && wantedOn && !audioEl.paused) return Promise.resolve(true);
      return tryPlay();
    }

    buttonEl.addEventListener("click", () => {
      setOn(!wantedOn);
    });

    syncButton();

    return {
      unlock,
      setOn,
      isOn: () => wantedOn,
    };
  }

  global.ChessMusic = { createMusicPlayer };
})(typeof window !== "undefined" ? window : globalThis);

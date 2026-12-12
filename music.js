(function (global) {
  "use strict";

  const STORAGE_KEY = "chess-music-on";
  const DEFAULT_VOLUME = 0.38;

  function createMusicPlayer(audioEl, buttonEl) {
    if (!audioEl || !buttonEl) {
      return {
        unlock() {},
        setOn() {},
        isOn() {
          return false;
        },
        pause() {},
        sync() {},
      };
    }

    let unlocked = false;
    let wantedOn = localStorage.getItem(STORAGE_KEY) !== "0";
    const extraButtons = [];

    audioEl.loop = true;
    audioEl.preload = "auto";
    audioEl.volume = DEFAULT_VOLUME;

    function labelFor(on) {
      return on ? "♪ музыка вкл" : "♪ музыка выкл";
    }

    function syncButton(el) {
      if (!el) return;
      el.classList.toggle("is-on", wantedOn);
      el.setAttribute("aria-pressed", wantedOn ? "true" : "false");
      el.textContent = labelFor(wantedOn);
      el.title = wantedOn ? "Выключить музыку" : "Включить музыку";
    }

    function syncAll() {
      syncButton(buttonEl);
      extraButtons.forEach(syncButton);
    }

    function tryPlay() {
      if (!wantedOn) {
        audioEl.pause();
        syncAll();
        return Promise.resolve(false);
      }
      const p = audioEl.play();
      if (p && typeof p.then === "function") {
        return p
          .then(() => {
            unlocked = true;
            syncAll();
            return true;
          })
          .catch(() => {
            syncAll();
            return false;
          });
      }
      unlocked = true;
      syncAll();
      return Promise.resolve(true);
    }

    function setOn(on) {
      wantedOn = Boolean(on);
      localStorage.setItem(STORAGE_KEY, wantedOn ? "1" : "0");
      if (!wantedOn) {
        audioEl.pause();
        syncAll();
        return Promise.resolve(false);
      }
      return tryPlay();
    }

    function unlock() {
      if (unlocked && wantedOn && !audioEl.paused) return Promise.resolve(true);
      return tryPlay();
    }

    function pause() {
      audioEl.pause();
      syncAll();
    }

    function bindToggle(el) {
      if (!el) return;
      if (el !== buttonEl) extraButtons.push(el);
      el.addEventListener("click", () => {
        setOn(!wantedOn);
      });
      syncButton(el);
    }

    bindToggle(buttonEl);

    return {
      unlock,
      setOn,
      isOn: () => wantedOn,
      pause,
      sync: syncAll,
      bindToggle,
    };
  }

  global.ChessMusic = { createMusicPlayer };
})(typeof window !== "undefined" ? window : globalThis);

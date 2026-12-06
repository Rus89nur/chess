(function (global) {
  "use strict";

  const ON_KEY = "chess-music-on";
  const TRACK_KEY = "chess-music-track";
  const DEFAULT_VOLUME = 0.45;

  const TRACKS = [
    {
      id: "jingle",
      title: "Jingle Bells",
      src: "assets/audio/jingle-bells.m4a",
    },
    {
      id: "its-time",
      title: "It's Tiiiime (Dance)",
      src: "assets/audio/its-time.m4a",
    },
  ];

  function createMusicPlayer(audioEl, buttonEl, selectEl) {
    if (!audioEl || !buttonEl) {
      return { unlock() {}, isOn() { return false; }, setTrack() {} };
    }

    let unlocked = false;
    let wantedOn = localStorage.getItem(ON_KEY) !== "0";
    let trackId = localStorage.getItem(TRACK_KEY) || TRACKS[0].id;
    if (!TRACKS.some((t) => t.id === trackId)) trackId = TRACKS[0].id;

    audioEl.loop = true;
    audioEl.preload = "auto";
    audioEl.volume = DEFAULT_VOLUME;

    function currentTrack() {
      return TRACKS.find((t) => t.id === trackId) || TRACKS[0];
    }

    function applySource(shouldPlay) {
      const track = currentTrack();
      const wasPlaying = !audioEl.paused;
      audioEl.pause();
      // clear old sources
      while (audioEl.firstChild) audioEl.removeChild(audioEl.firstChild);
      const source = document.createElement("source");
      source.src = track.src;
      source.type = "audio/mp4";
      audioEl.appendChild(source);
      audioEl.load();
      if (shouldPlay && wantedOn) return tryPlay();
      if (wasPlaying && wantedOn) return tryPlay();
      syncButton();
      return Promise.resolve(false);
    }

    function syncSelect() {
      if (!selectEl) return;
      selectEl.value = trackId;
    }

    function syncButton() {
      const on = wantedOn && !audioEl.paused;
      buttonEl.classList.toggle("is-on", wantedOn);
      buttonEl.setAttribute("aria-pressed", wantedOn ? "true" : "false");
      buttonEl.textContent = wantedOn ? "♪ музыка" : "♪ тихо";
      buttonEl.title = wantedOn ? "Выключить музыку" : "Включить музыку";
      syncSelect();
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
      localStorage.setItem(ON_KEY, wantedOn ? "1" : "0");
      if (!wantedOn) {
        audioEl.pause();
        syncButton();
        return Promise.resolve(false);
      }
      return tryPlay();
    }

    function setTrack(id) {
      if (!TRACKS.some((t) => t.id === id)) return Promise.resolve(false);
      trackId = id;
      localStorage.setItem(TRACK_KEY, trackId);
      return applySource(true);
    }

    function unlock() {
      if (unlocked && wantedOn && !audioEl.paused) return Promise.resolve(true);
      return tryPlay();
    }

    buttonEl.addEventListener("click", () => {
      setOn(!wantedOn);
    });

    if (selectEl) {
      TRACKS.forEach((track) => {
        const opt = document.createElement("option");
        opt.value = track.id;
        opt.textContent = track.title;
        selectEl.appendChild(opt);
      });
      selectEl.addEventListener("change", () => {
        setTrack(selectEl.value).then(() => unlock());
      });
    }

    applySource(false);
    syncButton();

    return {
      unlock,
      setOn,
      setTrack,
      isOn: () => wantedOn,
      getTrackId: () => trackId,
      tracks: TRACKS.slice(),
    };
  }

  global.ChessMusic = { createMusicPlayer, TRACKS };
})(typeof window !== "undefined" ? window : globalThis);

(function (global) {
  "use strict";

  const KEY = "chess-sfx-on";
  let ctx = null;
  let on = localStorage.getItem(KEY) !== "0";

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when) {
    const c = ac();
    if (!c || !on) return;
    const t0 = (when || 0) + c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || "sine";
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.08, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  function play(kind) {
    if (!on) return;
    if (kind === "move") tone(420, 0.07, "triangle", 0.06);
    else if (kind === "capture") {
      tone(220, 0.09, "square", 0.05);
      tone(140, 0.12, "sawtooth", 0.04, 0.04);
    } else if (kind === "check") {
      tone(660, 0.1, "square", 0.07);
      tone(880, 0.12, "square", 0.05, 0.08);
    } else if (kind === "mate") {
      tone(523, 0.15, "triangle", 0.07);
      tone(659, 0.15, "triangle", 0.07, 0.12);
      tone(784, 0.22, "triangle", 0.08, 0.24);
    } else if (kind === "select") tone(520, 0.04, "sine", 0.035);
    else if (kind === "hint") {
      tone(740, 0.08, "sine", 0.05);
      tone(990, 0.1, "sine", 0.04, 0.07);
    } else if (kind === "chat") tone(600, 0.05, "sine", 0.04);
  }

  function setEnabled(v) {
    on = Boolean(v);
    localStorage.setItem(KEY, on ? "1" : "0");
    if (on) ac();
  }

  function isEnabled() {
    return on;
  }

  function unlock() {
    ac();
  }

  global.ChessSfx = {
    play,
    setEnabled,
    isEnabled,
    setOn: setEnabled,
    isOn: isEnabled,
    unlock,
  };
})(typeof window !== "undefined" ? window : globalThis);

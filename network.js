(function (global) {
  "use strict";

  const PREFIX = "arschess-";
  const CREATE_TRIES = 4;
  const JOIN_TRIES = 3;
  const OPEN_TIMEOUT_MS = 15000;
  const CONNECT_TIMEOUT_MS = 25000;

  const PEER_OPTS = {
    debug: 0,
    config: {
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" },
        { urls: "stun:stun.cloudflare.com:3478" },
        { urls: "stun:freeturn.net:3478" },
        {
          urls: "turn:freeturn.net:3478",
          username: "free",
          credential: "free",
        },
        {
          urls: "turn:freeturn.net:3478?transport=tcp",
          username: "free",
          credential: "free",
        },
        {
          urls: "turns:freeturn.net:5349",
          username: "free",
          credential: "free",
        },
      ],
    },
  };

  function randomCode() {
    let out = "";
    for (let i = 0; i < 6; i++) {
      out += String(Math.floor(Math.random() * 10));
    }
    return out;
  }

  function roomIdFromCode(code) {
    return PREFIX + normalizeCode(code);
  }

  function normalizeCode(code) {
    return String(code || "")
      .trim()
      .replace(/\D/g, "");
  }

  function peerErrorMessage(err, fallback) {
    const type = err && err.type;
    if (type === "unavailable-id") return "Код занят, пробуем другой…";
    if (type === "peer-unavailable") {
      return "Комната не найдена. Создатель должен ждать на экране «По сети».";
    }
    if (type === "browser-incompatible") {
      return "Браузер не поддерживает игру по сети. Попробуйте Chrome.";
    }
    if (
      type === "network" ||
      type === "server-error" ||
      type === "socket-error" ||
      type === "socket-closed" ||
      type === "disconnected"
    ) {
      return "Связь прервалась. Нажмите ещё раз.";
    }
    if (err && err.message) return err.message;
    return fallback || "Не получилось подключиться. Нажмите ещё раз.";
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function loadPeerJs() {
    return new Promise((resolve, reject) => {
      if (typeof Peer !== "undefined") {
        resolve();
        return;
      }
      const existing = document.querySelector("script[data-peerjs]");
      if (existing) {
        existing.addEventListener("load", () => resolve());
        existing.addEventListener("error", () =>
          reject(new Error("Не загрузилась библиотека связи"))
        );
        return;
      }
      const script = document.createElement("script");
      script.src =
        "https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.5/peerjs.min.js";
      script.async = true;
      script.dataset.peerjs = "1";
      script.onload = () => resolve();
      script.onerror = () =>
        reject(new Error("Не загрузилась библиотека связи. Проверьте интернет."));
      document.head.appendChild(script);
    });
  }

  function createNetwork() {
    let peer = null;
    let conn = null;
    let role = null;
    let roomCode = null;
    let connected = false;
    let hostStarted = false;
    let generation = 0;
    const handlers = {
      ready: null,
      connected: null,
      move: null,
      chat: null,
      react: null,
      resign: null,
      drawOffer: null,
      drawReply: null,
      rematch: null,
      status: null,
      error: null,
      closed: null,
    };

    function emit(name, payload) {
      if (typeof handlers[name] === "function") handlers[name](payload);
    }

    function on(event, fn) {
      handlers[event] = fn;
    }

    function cleanup() {
      generation += 1;
      connected = false;
      hostStarted = false;
      try {
        if (conn) conn.close();
      } catch (_) {}
      try {
        if (peer) peer.destroy();
      } catch (_) {}
      conn = null;
      peer = null;
    }

    function markConnected(color) {
      if (connected) return;
      connected = true;
      emit("status", "Связь есть! Начинаем…");
      emit("connected", { role, roomCode, myColor: color });
    }

    function wireConnection(connection, asHost, gen) {
      conn = connection;

      conn.on("open", () => {
        if (gen !== generation) return;
        emit("status", "Канал открыт…");
        if (asHost) {
          conn.send({ type: "start", v: 1 });
          if (!hostStarted) {
            hostStarted = true;
            markConnected("w");
          }
        }
      });

      conn.on("data", (data) => {
        if (gen !== generation) return;
        if (!data || typeof data !== "object") return;
        if (data.type === "start" && role === "guest") {
          markConnected("b");
        }
        if (data.type === "hello" && role === "host" && conn && conn.open) {
          conn.send({ type: "start", v: 1 });
          if (!hostStarted) {
            hostStarted = true;
            markConnected("w");
          }
        }
        if (data.type === "move") emit("move", data);
        if (data.type === "chat") emit("chat", data);
        if (data.type === "react") emit("react", data);
        if (data.type === "resign") emit("resign", data);
        if (data.type === "drawOffer") emit("drawOffer", data);
        if (data.type === "drawReply") emit("drawReply", data);
        if (data.type === "rematch") emit("rematch", data);
      });

      conn.on("close", () => {
        if (gen !== generation) return;
        connected = false;
        emit("status", "Связь разорвана");
        emit("closed");
      });

      conn.on("error", (err) => {
        if (gen !== generation) return;
        emit("error", peerErrorMessage(err, "Ошибка связи"));
      });
    }

    function openPeer(idOrNull, gen) {
      return new Promise((resolve, reject) => {
        let settled = false;
        const next =
          idOrNull == null ? new Peer(PEER_OPTS) : new Peer(idOrNull, PEER_OPTS);
        peer = next;

        const timer = setTimeout(() => {
          if (settled || gen !== generation) return;
          settled = true;
          try {
            next.destroy();
          } catch (_) {}
          reject(Object.assign(new Error("timeout"), { type: "network" }));
        }, OPEN_TIMEOUT_MS);

        next.on("open", (openedId) => {
          if (settled || gen !== generation) return;
          settled = true;
          clearTimeout(timer);
          resolve(openedId || next.id);
        });

        next.on("error", (err) => {
          if (settled || gen !== generation) return;
          settled = true;
          clearTimeout(timer);
          try {
            next.destroy();
          } catch (_) {}
          reject(err || Object.assign(new Error("peer"), { type: "network" }));
        });
      });
    }

    async function createRoom() {
      await loadPeerJs();
      cleanup();
      const gen = generation;
      role = "host";
      let lastError = null;

      for (let attempt = 0; attempt < CREATE_TRIES; attempt++) {
        if (gen !== generation) throw new Error("Отменено");
        roomCode = randomCode();
        emit(
          "status",
          attempt === 0
            ? "Создаём комнату…"
            : "Ещё попытка создать комнату… (" +
                (attempt + 1) +
                "/" +
                CREATE_TRIES +
                ")"
        );

        try {
          await openPeer(roomIdFromCode(roomCode), gen);
          if (gen !== generation) throw new Error("Отменено");

          peer.on("connection", (connection) => {
            if (gen !== generation) {
              connection.close();
              return;
            }
            if (conn && conn.open) {
              connection.close();
              return;
            }
            emit("status", "Друг стучится, соединяем…");
            wireConnection(connection, true, gen);
          });

          peer.on("error", (err) => {
            if (gen !== generation || connected) return;
            emit("status", "Сервер моргает, комната ещё ждёт. Код: " + roomCode);
            if (err && err.type === "network") {
              // не рвём уже показанный код
            }
          });

          emit("ready", { roomCode, role: "host" });
          emit("status", "Ждём друга… Код: " + roomCode);
          return { roomCode };
        } catch (err) {
          lastError = err;
          try {
            if (peer) peer.destroy();
          } catch (_) {}
          peer = null;
          await wait(350 + attempt * 300);
        }
      }

      const msg = peerErrorMessage(
        lastError,
        "Не получилось создать комнату. Нажмите ещё раз."
      );
      emit("error", msg);
      throw new Error(msg);
    }

    async function joinRoom(code) {
      await loadPeerJs();
      const normalized = normalizeCode(code);
      if (normalized.length < 4) {
        throw new Error("Введите код комнаты");
      }

      cleanup();
      const gen = generation;
      role = "guest";
      roomCode = normalized;
      const hostId = roomIdFromCode(roomCode);
      let lastError = null;

      for (let attempt = 0; attempt < JOIN_TRIES; attempt++) {
        if (gen !== generation) throw new Error("Отменено");
        emit(
          "status",
          attempt === 0
            ? "Подключаемся…"
            : "Ещё попытка входа… (" + (attempt + 1) + "/" + JOIN_TRIES + ")"
        );

        try {
          emit("status", "Выходим на сервер связи…");
          await openPeer(null, gen);
          if (gen !== generation) throw new Error("Отменено");

          emit("status", "Ищем комнату " + roomCode + "…");
          const connection = peer.connect(hostId, {
            reliable: true,
            serialization: "json",
          });
          wireConnection(connection, false, gen);

          await new Promise((resolve, reject) => {
            let settled = false;
            const startedAt = Date.now();

            const failTimer = setTimeout(() => {
              if (settled || gen !== generation) return;
              settled = true;
              reject(
                Object.assign(
                  new Error(
                    "Не удалось войти за 25 секунд. Проверьте код — создатель должен ждать на «По сети»."
                  ),
                  { type: "peer-unavailable" }
                )
              );
            }, CONNECT_TIMEOUT_MS);

            const progress = setInterval(() => {
              if (settled || gen !== generation) {
                clearInterval(progress);
                return;
              }
              const sec = Math.floor((Date.now() - startedAt) / 1000);
              if (!connection.open) {
                emit(
                  "status",
                  "Стучимся в комнату " + roomCode + "… (" + sec + " сек)"
                );
              } else if (!connected) {
                emit("status", "Комната найдена, ждём старт… (" + sec + " сек)");
                try {
                  connection.send({ type: "hello", v: 1 });
                } catch (_) {}
              }
            }, 1000);

            connection.on("open", () => {
              if (gen !== generation) return;
              emit("status", "Комната найдена, синхронизация…");
              try {
                connection.send({ type: "hello", v: 1 });
              } catch (_) {}
              // если start уже пришёл через data — connected станет true
            });

            const check = setInterval(() => {
              if (settled || gen !== generation) {
                clearInterval(check);
                return;
              }
              if (connected) {
                settled = true;
                clearTimeout(failTimer);
                clearInterval(progress);
                clearInterval(check);
                resolve();
              }
            }, 100);

            connection.on("error", (err) => {
              if (settled || gen !== generation) return;
              settled = true;
              clearTimeout(failTimer);
              clearInterval(progress);
              clearInterval(check);
              reject(err || Object.assign(new Error("connect"), { type: "network" }));
            });

            peer.on("error", (err) => {
              if (settled || gen !== generation) return;
              // peer-unavailable часто приходит, если хост ещё не готов — дадим шанс ретраю
              settled = true;
              clearTimeout(failTimer);
              clearInterval(progress);
              clearInterval(check);
              reject(err || Object.assign(new Error("peer"), { type: "network" }));
            });
          });

          return { roomCode };
        } catch (err) {
          lastError = err;
          try {
            if (peer) peer.destroy();
          } catch (_) {}
          peer = null;
          conn = null;
          connected = false;
          if (err && err.type === "peer-unavailable" && attempt === JOIN_TRIES - 1) {
            break;
          }
          await wait(500 + attempt * 400);
        }
      }

      const msg = peerErrorMessage(
        lastError,
        "Не получилось войти. Проверьте код и нажмите ещё раз."
      );
      emit("error", msg);
      throw new Error(msg);
    }

    function sendMove(move, promotionType) {
      if (!conn || !conn.open) return false;
      const promo =
        promotionType ||
        (typeof move.promotion === "string" ? move.promotion : null) ||
        (move.promotion ? "q" : null);
      conn.send({
        type: "move",
        from: move.from,
        to: move.to,
        promotion: promo || undefined,
        enPassant: Boolean(move.enPassant),
      });
      return true;
    }

    function sendPayload(payload) {
      if (!conn || !conn.open) return false;
      try {
        conn.send(payload);
        return true;
      } catch (_) {
        return false;
      }
    }

    function sendChat(text) {
      const msg = String(text || "").trim().slice(0, 120);
      if (!msg) return false;
      return sendPayload({ type: "chat", text: msg, from: role });
    }

    function sendReact(emoji) {
      const e = String(emoji || "").slice(0, 8);
      if (!e) return false;
      return sendPayload({ type: "react", emoji: e, from: role });
    }

    function sendResign() {
      return sendPayload({ type: "resign", from: role });
    }

    function sendDrawOffer() {
      return sendPayload({ type: "drawOffer", from: role });
    }

    function sendDrawReply(accepted) {
      return sendPayload({ type: "drawReply", accepted: Boolean(accepted), from: role });
    }

    function sendRematch() {
      return sendPayload({ type: "rematch", from: role });
    }

    function disconnect() {
      cleanup();
      role = null;
      roomCode = null;
      emit("status", "");
    }

    function isConnected() {
      return Boolean(connected && conn && conn.open);
    }

    return {
      on,
      createRoom,
      joinRoom,
      sendMove,
      sendChat,
      sendReact,
      sendResign,
      sendDrawOffer,
      sendDrawReply,
      sendRematch,
      disconnect,
      isConnected,
      getRoomCode: () => roomCode,
      getRole: () => role,
    };
  }

  global.ChessNetwork = { createNetwork, roomIdFromCode };
})(typeof window !== "undefined" ? window : globalThis);

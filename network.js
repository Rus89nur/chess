(function (global) {
  "use strict";

  const PREFIX = "arschess-";
  const CREATE_TRIES = 4;
  const JOIN_TRIES = 3;
  const OPEN_TIMEOUT_MS = 12000;

  const ICE_SERVERS = [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    {
      urls: "turn:openrelay.metered.ca:80",
      username: "openrelayproject",
      credential: "openrelayproject",
    },
    {
      urls: "turn:openrelay.metered.ca:443",
      username: "openrelayproject",
      credential: "openrelayproject",
    },
    {
      urls: "turn:openrelay.metered.ca:443?transport=tcp",
      username: "openrelayproject",
      credential: "openrelayproject",
    },
  ];

  const PEER_SERVERS = [
    { host: "0.peerjs.com", port: 443, path: "/", secure: true },
    { host: "0.peerjs.com", port: 443, path: "/", secure: true, key: "peerjs" },
  ];

  function peerOptions(serverIndex) {
    const server = PEER_SERVERS[serverIndex % PEER_SERVERS.length];
    return {
      debug: 0,
      host: server.host,
      port: server.port,
      path: server.path,
      secure: server.secure,
      key: server.key || "peerjs",
      config: { iceServers: ICE_SERVERS },
    };
  }

  function randomCode() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "";
    for (let i = 0; i < 6; i++) {
      out += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    return out;
  }

  function roomIdFromCode(code) {
    return (
      PREFIX +
      String(code || "")
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
    );
  }

  function normalizeJoinTarget(code) {
    const raw = String(code || "").trim();
    if (!raw) return "";
    if (/^arschess-/i.test(raw)) return raw;
    const compact = raw.replace(/\s+/g, "");
    // Короткий код комнаты (4–8 символов) → arschess-XXXX
    if (/^[A-Za-z0-9]{4,8}$/.test(compact)) return roomIdFromCode(compact);
    // Запасной режим: полный id от PeerJS
    return compact;
  }

  function isRetryablePeerError(err) {
    const type = err && err.type;
    return (
      type === "network" ||
      type === "server-error" ||
      type === "socket-error" ||
      type === "socket-closed" ||
      type === "disconnected" ||
      type === "unavailable-id"
    );
  }

  function peerErrorMessage(err, fallback) {
    const type = err && err.type;
    if (type === "unavailable-id") return "Код занят, пробуем другой…";
    if (type === "peer-unavailable") {
      return "Комната не найдена. Проверьте код — создатель должен ждать на экране «По сети».";
    }
    if (type === "browser-incompatible") {
      return "Браузер не поддерживает игру по сети. Попробуйте Chrome или Safari.";
    }
    if (
      type === "network" ||
      type === "server-error" ||
      type === "socket-error" ||
      type === "socket-closed" ||
      type === "disconnected"
    ) {
      return "Не удалось связаться сейчас. Нажмите ещё раз — обычно со второго раза получается.";
    }
    if (err && err.message) return err.message;
    return fallback || "Не получилось подключиться. Нажмите ещё раз.";
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function createNetwork() {
    let peer = null;
    let conn = null;
    let role = null;
    let roomCode = null;
    let timeConfig = { whiteSec: 60, blackSec: 60 };
    let hostStarted = false;
    let generation = 0;
    const handlers = {
      ready: null,
      connected: null,
      move: null,
      timeout: null,
      status: null,
      error: null,
      closed: null,
    };

    function emit(name, payload) {
      if (typeof handlers[name] === "function") handlers[name](payload);
    }

    function cleanupPeer() {
      generation += 1;
      try {
        if (conn) conn.close();
      } catch (_) {}
      try {
        if (peer) peer.destroy();
      } catch (_) {}
      conn = null;
      peer = null;
      hostStarted = false;
    }

    function emitHostConnected() {
      if (hostStarted || role !== "host") return;
      hostStarted = true;
      emit("connected", {
        role,
        roomCode,
        myColor: "w",
        whiteSec: timeConfig.whiteSec,
        blackSec: timeConfig.blackSec,
      });
    }

    function wireConnection(connection, asHost, gen) {
      conn = connection;
      conn.on("open", () => {
        if (gen !== generation) return;
        emit("status", "Связь установлена");
        if (asHost) {
          conn.send({
            type: "start",
            whiteSec: timeConfig.whiteSec,
            blackSec: timeConfig.blackSec,
          });
          emitHostConnected();
        }
      });
      conn.on("data", (data) => {
        if (gen !== generation) return;
        if (!data || typeof data !== "object") return;
        if (data.type === "start" && role === "guest") {
          timeConfig = {
            whiteSec: Number(data.whiteSec) || 60,
            blackSec: Number(data.blackSec) || 60,
          };
          emit("connected", {
            role,
            roomCode,
            myColor: "b",
            whiteSec: timeConfig.whiteSec,
            blackSec: timeConfig.blackSec,
          });
        }
        if (data.type === "move") emit("move", data);
        if (data.type === "timeout") emit("timeout", data);
      });
      conn.on("close", () => {
        if (gen !== generation) return;
        emit("status", "Связь разорвана");
        emit("closed");
      });
      conn.on("error", (err) => {
        if (gen !== generation) return;
        emit("error", peerErrorMessage(err, "Ошибка связи"));
      });
    }

    function on(event, fn) {
      handlers[event] = fn;
    }

    function openPeer(idOrNull, serverIndex, gen) {
      return new Promise((resolve, reject) => {
        if (typeof Peer === "undefined") {
          reject(new Error("Библиотека связи не загрузилась. Обновите страницу."));
          return;
        }
        let settled = false;
        const opts = peerOptions(serverIndex);
        const nextPeer =
          idOrNull == null ? new Peer(opts) : new Peer(idOrNull, opts);
        peer = nextPeer;

        const timer = setTimeout(() => {
          if (settled || gen !== generation) return;
          settled = true;
          try {
            nextPeer.destroy();
          } catch (_) {}
          reject(Object.assign(new Error("timeout"), { type: "network" }));
        }, OPEN_TIMEOUT_MS);

        nextPeer.on("open", (openedId) => {
          if (settled || gen !== generation) return;
          settled = true;
          clearTimeout(timer);
          resolve(openedId || nextPeer.id);
        });

        nextPeer.on("error", (err) => {
          if (settled || gen !== generation) return;
          settled = true;
          clearTimeout(timer);
          try {
            nextPeer.destroy();
          } catch (_) {}
          reject(err || Object.assign(new Error("peer-error"), { type: "network" }));
        });
      });
    }

    async function createRoom(options) {
      if (typeof Peer === "undefined") {
        throw new Error("Библиотека связи не загрузилась. Обновите страницу.");
      }
      cleanupPeer();
      timeConfig = {
        whiteSec: Math.max(5, Number(options && options.whiteSec) || 60),
        blackSec: Math.max(5, Number(options && options.blackSec) || 60),
      };
      role = "host";
      let lastError = null;

      for (let attempt = 0; attempt < CREATE_TRIES; attempt++) {
        const gen = generation;
        const useAutoId = attempt === CREATE_TRIES - 1;
        roomCode = useAutoId ? null : randomCode();
        const peerId = useAutoId ? null : roomIdFromCode(roomCode);
        emit(
          "status",
          attempt === 0
            ? "Создаём комнату…"
            : "Связь капризничает, пробуем ещё раз… (" +
                (attempt + 1) +
                "/" +
                CREATE_TRIES +
                ")"
        );

        try {
          const openedId = await openPeer(peerId, attempt, gen);
          if (gen !== generation) {
            throw Object.assign(new Error("cancelled"), { type: "disconnected" });
          }
          // Запасной режим: показываем полный id, друг вводит его как код
          if (useAutoId) roomCode = String(openedId || "");
          if (!roomCode) roomCode = randomCode();

          peer.on("error", (err) => {
            if (gen !== generation) return;
            emit(
              "status",
              "Связь с сервером моргает, но комната ещё жива. Код: " + roomCode
            );
            if (err && err.type) {
              // не рвём уже созданную комнату из‑за позднего шума облака
            }
          });

          peer.on("connection", (connection) => {
            if (gen !== generation) {
              connection.close();
              return;
            }
            if (conn && conn.open) {
              connection.close();
              return;
            }
            wireConnection(connection, true, gen);
          });

          emit("ready", {
            roomCode,
            role: "host",
            whiteSec: timeConfig.whiteSec,
            blackSec: timeConfig.blackSec,
          });
          emit("status", "Ждём друга… Код: " + roomCode);
          return { roomCode, ...timeConfig };
        } catch (err) {
          lastError = err;
          if (gen !== generation) {
            throw new Error("Создание комнаты отменено");
          }
          try {
            if (peer) peer.destroy();
          } catch (_) {}
          peer = null;
          if (!isRetryablePeerError(err) && attempt < CREATE_TRIES - 1) {
            // всё равно повторим пару раз — облако часто врёт типом ошибки
          }
          await wait(400 + attempt * 350);
        }
      }

      const msg = peerErrorMessage(
        lastError,
        "Не получилось создать комнату. Нажмите «Создать комнату» ещё раз."
      );
      emit("error", msg);
      throw new Error(msg);
    }

    async function joinRoom(code) {
      if (typeof Peer === "undefined") {
        throw new Error("Библиотека связи не загрузилась. Обновите страницу.");
      }
      const hostId = normalizeJoinTarget(code);
      if (!hostId || hostId.replace(PREFIX, "").length < 4) {
        throw new Error("Введите код комнаты");
      }
      cleanupPeer();
      roomCode = String(code || "")
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9_-]/g, "");
      if (hostId.indexOf(PREFIX) !== 0 && /[a-z]/.test(hostId)) {
        roomCode = hostId;
      } else if (hostId.indexOf(PREFIX) === 0) {
        roomCode = hostId.slice(PREFIX.length).toUpperCase();
      }
      role = "guest";
      let lastError = null;

      for (let attempt = 0; attempt < JOIN_TRIES; attempt++) {
        const gen = generation;
        emit(
          "status",
          attempt === 0
            ? "Подключаемся…"
            : "Ещё попытка подключения… (" + (attempt + 1) + "/" + JOIN_TRIES + ")"
        );

        try {
          await openPeer(null, attempt, gen);
          if (gen !== generation) {
            throw Object.assign(new Error("cancelled"), { type: "disconnected" });
          }

          const result = await new Promise((resolve, reject) => {
            let settled = false;
            const connection = peer.connect(hostId, {
              reliable: true,
              serialization: "json",
            });
            wireConnection(connection, false, gen);

            const failTimer = setTimeout(() => {
              if (settled || gen !== generation) return;
              settled = true;
              reject(
                Object.assign(
                  new Error(
                    "Не удалось подключиться за 20 секунд. Проверьте код и что друг ждёт на экране «По сети»."
                  ),
                  { type: "peer-unavailable" }
                )
              );
            }, 20000);

            connection.on("open", () => {
              if (settled || gen !== generation) return;
              settled = true;
              clearTimeout(failTimer);
              resolve({ roomCode });
            });

            connection.on("error", (err) => {
              if (settled || gen !== generation) return;
              settled = true;
              clearTimeout(failTimer);
              reject(err || Object.assign(new Error("connect"), { type: "network" }));
            });

            peer.on("error", (err) => {
              if (settled || gen !== generation) return;
              settled = true;
              clearTimeout(failTimer);
              reject(err || Object.assign(new Error("peer"), { type: "network" }));
            });
          });

          return result;
        } catch (err) {
          lastError = err;
          if (gen !== generation) {
            throw new Error("Подключение отменено");
          }
          try {
            if (peer) peer.destroy();
          } catch (_) {}
          peer = null;
          conn = null;
          if (err && err.type === "peer-unavailable") break;
          await wait(400 + attempt * 350);
        }
      }

      const msg = peerErrorMessage(
        lastError,
        "Не получилось войти в комнату. Проверьте код и нажмите «Войти» ещё раз."
      );
      emit("error", msg);
      throw new Error(msg);
    }

    function sendMove(move) {
      if (!conn || !conn.open) return false;
      conn.send({
        type: "move",
        from: move.from,
        to: move.to,
        promotion: move.promotion ? "q" : undefined,
        enPassant: Boolean(move.enPassant),
      });
      return true;
    }

    function sendTimeout(loserColor) {
      if (!conn || !conn.open) return false;
      conn.send({ type: "timeout", loser: loserColor });
      return true;
    }

    function disconnect() {
      cleanupPeer();
      role = null;
      roomCode = null;
      emit("status", "");
    }

    function isConnected() {
      return Boolean(conn && conn.open);
    }

    return {
      on,
      createRoom,
      joinRoom,
      sendMove,
      sendTimeout,
      disconnect,
      isConnected,
      getRoomCode: () => roomCode,
      getRole: () => role,
      getTimeConfig: () => ({ ...timeConfig }),
    };
  }

  global.ChessNetwork = { createNetwork, roomIdFromCode };
})(typeof window !== "undefined" ? window : globalThis);

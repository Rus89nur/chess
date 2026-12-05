(function (global) {
  "use strict";

  const PREFIX = "arschess-";

  const PEER_OPTS = {
    debug: 0,
    config: {
      iceServers: [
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
      ],
    },
  };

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

  function peerErrorMessage(err, fallback) {
    const type = err && err.type;
    if (type === "unavailable-id") return "Код занят, попробуйте ещё раз";
    if (type === "peer-unavailable") {
      return "Комната не найдена. Проверьте код — создатель должен ждать на экране.";
    }
    if (
      type === "network" ||
      type === "server-error" ||
      type === "socket-error" ||
      type === "disconnected"
    ) {
      return "Сервер связи временно недоступен. Попробуйте ещё раз.";
    }
    if (err && err.message) return err.message;
    return fallback || "Ошибка связи";
  }

  function createNetwork() {
    let peer = null;
    let conn = null;
    let role = null;
    let roomCode = null;
    let timeConfig = { whiteSec: 60, blackSec: 60 };
    let hostStarted = false;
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

    function wireConnection(connection, asHost) {
      conn = connection;
      conn.on("open", () => {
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
        emit("status", "Связь разорвана");
        emit("closed");
      });
      conn.on("error", (err) => {
        emit("error", peerErrorMessage(err, "Ошибка связи"));
      });
    }

    function on(event, fn) {
      handlers[event] = fn;
    }

    function createRoom(options) {
      return new Promise((resolve, reject) => {
        if (typeof Peer === "undefined") {
          reject(new Error("PeerJS не загрузился. Проверьте интернет."));
          return;
        }
        cleanupPeer();
        timeConfig = {
          whiteSec: Math.max(5, Number(options && options.whiteSec) || 60),
          blackSec: Math.max(5, Number(options && options.blackSec) || 60),
        };
        roomCode = randomCode();
        role = "host";
        const id = roomIdFromCode(roomCode);
        let settled = false;
        emit("status", "Создаём комнату…");
        peer = new Peer(id, PEER_OPTS);

        peer.on("open", () => {
          emit("ready", {
            roomCode,
            role: "host",
            whiteSec: timeConfig.whiteSec,
            blackSec: timeConfig.blackSec,
          });
          emit("status", "Ждём друга… Код: " + roomCode);
          if (!settled) {
            settled = true;
            resolve({ roomCode, ...timeConfig });
          }
        });

        peer.on("connection", (connection) => {
          if (conn && conn.open) {
            connection.close();
            return;
          }
          wireConnection(connection, true);
        });

        peer.on("error", (err) => {
          const msg = peerErrorMessage(err, "Не удалось создать комнату");
          if (settled) return;
          settled = true;
          emit("error", msg);
          reject(new Error(msg));
        });
      });
    }

    function joinRoom(code) {
      return new Promise((resolve, reject) => {
        if (typeof Peer === "undefined") {
          reject(new Error("PeerJS не загрузился. Проверьте интернет."));
          return;
        }
        const normalized = String(code || "")
          .trim()
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, "");
        if (normalized.length < 4) {
          reject(new Error("Введите код комнаты"));
          return;
        }
        cleanupPeer();
        roomCode = normalized;
        role = "guest";
        const hostId = roomIdFromCode(roomCode);
        let settled = false;
        emit("status", "Подключаемся…");
        peer = new Peer(undefined, PEER_OPTS);

        const failTimer = setTimeout(() => {
          if (settled) return;
          settled = true;
          const msg =
            "Не удалось подключиться за 20 секунд. Проверьте код и что друг ждёт на экране «По сети».";
          emit("error", msg);
          cleanupPeer();
          reject(new Error(msg));
        }, 20000);

        peer.on("open", () => {
          const connection = peer.connect(hostId, {
            reliable: true,
            serialization: "json",
          });
          wireConnection(connection, false);
          connection.on("open", () => {
            if (settled) return;
            settled = true;
            clearTimeout(failTimer);
            resolve({ roomCode });
          });
          connection.on("error", (err) => {
            if (settled) return;
            settled = true;
            clearTimeout(failTimer);
            const msg = peerErrorMessage(err, "Не удалось подключиться");
            emit("error", msg);
            reject(new Error(msg));
          });
        });

        peer.on("error", (err) => {
          if (settled) return;
          settled = true;
          clearTimeout(failTimer);
          const msg = peerErrorMessage(err, "Не удалось подключиться");
          emit("error", msg);
          reject(new Error(msg));
        });
      });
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

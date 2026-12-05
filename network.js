(function (global) {
  "use strict";

  const PREFIX = "arschess-";

  function randomCode() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "";
    for (let i = 0; i < 6; i++) {
      out += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    return out;
  }

  function roomIdFromCode(code) {
    return PREFIX + String(code || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
  }

  function peerErrorMessage(err, fallback) {
    const type = err && err.type;
    if (type === "unavailable-id") return "Код занят, попробуйте ещё раз";
    if (type === "peer-unavailable") return "Комната не найдена. Проверьте код.";
    if (
      type === "network" ||
      type === "server-error" ||
      type === "socket-error" ||
      type === "disconnected"
    ) {
      return "Сервер связи временно недоступен. Нажмите ещё раз через пару секунд.";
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
    let myProfile = null;
    let opponentProfile = null;
    let hostStarted = false;
    let roomReady = false;
    const handlers = {
      ready: null,
      connected: null,
      move: null,
      timeout: null,
      status: null,
      error: null,
      closed: null,
      opponent: null,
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
      opponentProfile = null;
      hostStarted = false;
      roomReady = false;
    }

    function noteOpponent(profile) {
      if (!profile || !profile.email) return;
      opponentProfile = profile;
      if (typeof ChessAccounts !== "undefined") {
        ChessAccounts.rememberProfile(profile);
      }
      emit("opponent", profile);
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
        opponent: opponentProfile,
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
            profile: myProfile,
          });
          setTimeout(emitHostConnected, 1200);
        } else if (myProfile) {
          conn.send({ type: "hello", profile: myProfile });
        }
      });
      conn.on("data", (data) => {
        if (!data || typeof data !== "object") return;
        if (data.type === "hello" && data.profile) {
          noteOpponent(data.profile);
          if (asHost) emitHostConnected();
        }
        if (data.type === "start" && role === "guest") {
          timeConfig = {
            whiteSec: Number(data.whiteSec) || 60,
            blackSec: Number(data.blackSec) || 60,
          };
          if (data.profile) noteOpponent(data.profile);
          if (myProfile) {
            conn.send({ type: "hello", profile: myProfile });
          }
          emit("connected", {
            role,
            roomCode,
            myColor: "b",
            whiteSec: timeConfig.whiteSec,
            blackSec: timeConfig.blackSec,
            opponent: opponentProfile,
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
        myProfile = options && options.profile ? options.profile : null;
        roomCode = randomCode();
        role = "host";
        const id = roomIdFromCode(roomCode);
        let settled = false;
        emit("status", "Создаём комнату…");
        peer = new Peer(id, { debug: 0 });

        peer.on("open", () => {
          roomReady = true;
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
          // После успешного создания не затираем код красной ошибкой от шума PeerJS
          if (settled || roomReady) {
            emit("status", "Ждём друга… Код: " + roomCode);
            return;
          }
          settled = true;
          emit("error", msg);
          reject(new Error(msg));
        });
      });
    }

    function joinRoom(code, options) {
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
        myProfile = options && options.profile ? options.profile : null;
        roomCode = normalized;
        role = "guest";
        const hostId = roomIdFromCode(roomCode);
        let settled = false;
        emit("status", "Подключаемся…");
        peer = new Peer(undefined, { debug: 0 });

        peer.on("open", () => {
          const connection = peer.connect(hostId, {
            reliable: true,
            serialization: "json",
          });
          wireConnection(connection, false);
          connection.on("open", () => {
            roomReady = true;
            if (!settled) {
              settled = true;
              resolve({ roomCode });
            }
          });
        });

        peer.on("error", (err) => {
          const msg = peerErrorMessage(err, "Не удалось подключиться");
          if (settled) return;
          settled = true;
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
      myProfile = null;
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
      getOpponent: () => opponentProfile,
    };
  }

  global.ChessNetwork = { createNetwork, roomIdFromCode };
})(typeof window !== "undefined" ? window : globalThis);

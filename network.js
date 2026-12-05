(function (global) {
  "use strict";

  const PREFIX = "arschess-";

  const PEER_OPTS = {
    debug: 0,
    config: {
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" },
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

  function createNetwork() {
    let peer = null;
    let conn = null;
    let role = null;
    let roomCode = null;
    let started = false;
    const handlers = {
      ready: null,
      connected: null,
      move: null,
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
      started = false;
    }

    function startGameOnce() {
      if (started) return;
      started = true;
      emit("status", "Связь установлена");
      emit("connected", {
        role,
        roomCode,
        myColor: role === "host" ? "w" : "b",
      });
    }

    function wireConnection(connection) {
      conn = connection;
      conn.on("open", () => {
        startGameOnce();
        if (role === "host") {
          try {
            conn.send({ type: "hello", role: "host" });
          } catch (_) {}
        }
      });
      conn.on("data", (data) => {
        if (!data || typeof data !== "object") return;
        if (data.type === "hello") {
          startGameOnce();
          emit("status", "Друг в комнате");
        }
        if (data.type === "move") emit("move", data);
      });
      conn.on("close", () => {
        emit("status", "Связь разорвана");
        emit("closed");
      });
      conn.on("error", (err) => {
        emit("error", err && err.message ? err.message : "Ошибка связи");
      });
    }

    function on(event, fn) {
      handlers[event] = fn;
    }

    function createRoom() {
      return new Promise((resolve, reject) => {
        if (typeof Peer === "undefined") {
          reject(new Error("PeerJS не загрузился. Проверьте интернет."));
          return;
        }
        cleanupPeer();
        roomCode = randomCode();
        role = "host";
        const id = roomIdFromCode(roomCode);
        let settled = false;
        emit("status", "Создаём комнату…");
        peer = new Peer(id, PEER_OPTS);

        peer.on("open", () => {
          emit("ready", { roomCode, role: "host" });
          emit("status", "Ждём друга… Код: " + roomCode);
          if (!settled) {
            settled = true;
            resolve({ roomCode });
          }
        });

        peer.on("connection", (connection) => {
          if (conn && conn.open) {
            connection.close();
            return;
          }
          wireConnection(connection);
        });

        peer.on("error", (err) => {
          if (settled) return;
          settled = true;
          const msg =
            err && err.type === "unavailable-id"
              ? "Код занят, попробуйте ещё раз"
              : err && err.message
                ? err.message
                : "Не удалось создать комнату";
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

        peer.on("open", () => {
          const connection = peer.connect(hostId, {
            reliable: true,
            serialization: "json",
          });
          wireConnection(connection);
          connection.on("open", () => {
            if (settled) return;
            settled = true;
            resolve({ roomCode });
          });
          connection.on("error", (err) => {
            if (settled) return;
            settled = true;
            const msg = err && err.message ? err.message : "Не удалось подключиться";
            emit("error", msg);
            reject(new Error(msg));
          });
        });

        peer.on("error", (err) => {
          if (settled) return;
          settled = true;
          const msg =
            err && err.type === "peer-unavailable"
              ? "Комната не найдена. Проверьте код."
              : err && err.message
                ? err.message
                : "Не удалось подключиться";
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
      disconnect,
      isConnected,
      getRoomCode: () => roomCode,
      getRole: () => role,
    };
  }

  global.ChessNetwork = { createNetwork, roomIdFromCode };
})(typeof window !== "undefined" ? window : globalThis);

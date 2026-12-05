(function (global) {
  "use strict";

  const APP_ID = "arseny-chess-v17";
  const PREFIX = "arschess-";
  const JOIN_TIMEOUT_MS = 45000;

  const TRYSTERO_URLS = [
    "https://esm.sh/trystero@0.21.6/nostr",
    "https://esm.sh/trystero@0.21.6/torrent",
  ];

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

  let trysteroMod = null;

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

  function normalizeCode(code) {
    return String(code || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
  }

  async function loadTrystero() {
    if (trysteroMod) return trysteroMod;
    let lastErr = null;
    for (let i = 0; i < TRYSTERO_URLS.length; i++) {
      try {
        trysteroMod = await import(TRYSTERO_URLS[i]);
        if (trysteroMod && typeof trysteroMod.joinRoom === "function") {
          return trysteroMod;
        }
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error("Не удалось загрузить модуль связи");
  }

  function createNetwork() {
    let room = null;
    let role = null;
    let roomCode = null;
    let peerId = null;
    let connected = false;
    let generation = 0;
    let sendMoveAction = null;
    let sendStartAction = null;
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

    function on(event, fn) {
      handlers[event] = fn;
    }

    function cleanup() {
      generation += 1;
      connected = false;
      peerId = null;
      sendMoveAction = null;
      sendStartAction = null;
      try {
        if (room && typeof room.leave === "function") room.leave();
      } catch (_) {}
      room = null;
    }

    function wireRoom(nextRoom, gen) {
      room = nextRoom;
      const moveAction = room.makeAction("chessMove");
      const startAction = room.makeAction("chessStart");
      sendMoveAction = moveAction[0];
      sendStartAction = startAction[0];
      const onMove = moveAction[1];
      const onStart = startAction[1];

      onMove((data) => {
        if (gen !== generation) return;
        if (!data || typeof data !== "object") return;
        emit("move", data);
      });

      onStart((data, fromPeer) => {
        if (gen !== generation) return;
        if (role !== "guest" || connected) return;
        connected = true;
        peerId = fromPeer;
        emit("status", "Связь установлена");
        emit("connected", { role, roomCode, myColor: "b" });
      });

      room.onPeerJoin = (id) => {
        if (gen !== generation) return;
        peerId = id;
        emit("status", "Друг найден, соединяемся…");
        if (role === "host" && !connected) {
          connected = true;
          try {
            sendStartAction({ type: "start", v: 1 }, { target: id });
          } catch (_) {
            sendStartAction({ type: "start", v: 1 });
          }
          emit("status", "Связь установлена");
          emit("connected", { role, roomCode, myColor: "w" });
        }
      };

      room.onPeerLeave = () => {
        if (gen !== generation) return;
        connected = false;
        peerId = null;
        emit("status", "Связь разорвана");
        emit("closed");
      };
    }

    async function createRoom() {
      cleanup();
      const gen = generation;
      role = "host";
      roomCode = randomCode();
      emit("status", "Создаём комнату…");

      try {
        const { joinRoom } = await loadTrystero();
        if (gen !== generation) throw new Error("Отменено");

        const nextRoom = joinRoom(
          {
            appId: APP_ID,
            rtcConfig: { iceServers: ICE_SERVERS },
          },
          roomIdFromCode(roomCode)
        );
        if (gen !== generation) {
          try {
            nextRoom.leave();
          } catch (_) {}
          throw new Error("Отменено");
        }

        wireRoom(nextRoom, gen);
        emit("ready", { roomCode, role: "host" });
        emit("status", "Ждём друга… Код: " + roomCode);
        return { roomCode };
      } catch (err) {
        cleanup();
        const msg =
          (err && err.message) ||
          "Не получилось создать комнату. Проверьте интернет и нажмите ещё раз.";
        emit("error", msg);
        throw new Error(msg);
      }
    }

    async function joinRoomByCode(code) {
      const normalized = normalizeCode(code);
      if (normalized.length < 4) {
        throw new Error("Введите код комнаты");
      }

      cleanup();
      const gen = generation;
      role = "guest";
      roomCode = normalized;
      emit("status", "Подключаемся…");

      try {
        const { joinRoom } = await loadTrystero();
        if (gen !== generation) throw new Error("Отменено");

        const nextRoom = joinRoom(
          {
            appId: APP_ID,
            rtcConfig: { iceServers: ICE_SERVERS },
          },
          roomIdFromCode(roomCode)
        );
        if (gen !== generation) {
          try {
            nextRoom.leave();
          } catch (_) {}
          throw new Error("Отменено");
        }

        wireRoom(nextRoom, gen);

        await new Promise((resolve, reject) => {
          const started = Date.now();
          const timer = setInterval(() => {
            if (gen !== generation) {
              clearInterval(timer);
              reject(new Error("Подключение отменено"));
              return;
            }
            if (connected) {
              clearInterval(timer);
              resolve();
              return;
            }
            if (Date.now() - started > JOIN_TIMEOUT_MS) {
              clearInterval(timer);
              reject(
                new Error(
                  "Не удалось подключиться. Проверьте код и что друг ждёт с экраном «По сети»."
                )
              );
            }
          }, 250);
        });

        return { roomCode };
      } catch (err) {
        if (gen === generation) cleanup();
        const msg =
          (err && err.message) ||
          "Не получилось войти в комнату. Проверьте код и нажмите ещё раз.";
        emit("error", msg);
        throw new Error(msg);
      }
    }

    function sendMove(move) {
      if (!sendMoveAction || !connected) return false;
      const payload = {
        type: "move",
        from: move.from,
        to: move.to,
        promotion: move.promotion ? "q" : undefined,
        enPassant: Boolean(move.enPassant),
      };
      try {
        if (peerId) sendMoveAction(payload, { target: peerId });
        else sendMoveAction(payload);
        return true;
      } catch (_) {
        return false;
      }
    }

    function disconnect() {
      cleanup();
      role = null;
      roomCode = null;
      emit("status", "");
    }

    function isConnected() {
      return connected;
    }

    return {
      on,
      createRoom,
      joinRoom: joinRoomByCode,
      sendMove,
      disconnect,
      isConnected,
      getRoomCode: () => roomCode,
      getRole: () => role,
    };
  }

  global.ChessNetwork = { createNetwork, roomIdFromCode };
})(typeof window !== "undefined" ? window : globalThis);

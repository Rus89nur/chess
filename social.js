(function (global) {
  "use strict";

  function createSocial() {
    let peer = null;
    let email = null;
    let reconnectTimer = null;
    const handlers = {
      request: null,
      accepted: null,
      challenge: null,
      status: null,
      error: null,
    };

    function emit(name, payload) {
      if (typeof handlers[name] === "function") handlers[name](payload);
    }

    function on(event, fn) {
      handlers[event] = fn;
    }

    function destroyPeer() {
      try {
        if (peer) peer.destroy();
      } catch (_) {}
      peer = null;
    }

    function handlePayload(data) {
      if (!data || typeof data !== "object") return;
      if (data.type === "friend_request" && data.from) {
        ChessAccounts.receiveIncomingRequest(data.from);
        if (data.profile) ChessAccounts.rememberProfile(data.profile);
        emit("request", { from: data.from });
      }
      if (data.type === "friend_accept" && data.from) {
        ChessAccounts.markOutgoingAccepted(data.from);
        if (data.profile) ChessAccounts.rememberProfile(data.profile);
        emit("accepted", { from: data.from });
      }
      if (data.type === "challenge" && data.from && data.roomCode) {
        if (data.profile) ChessAccounts.rememberProfile(data.profile);
        emit("challenge", {
          from: data.from,
          roomCode: data.roomCode,
          whiteSec: data.whiteSec,
          blackSec: data.blackSec,
        });
      }
    }

    function wireIncoming(conn) {
      conn.on("data", handlePayload);
      conn.on("open", () => {
        // keep open briefly for one-shot messages
      });
    }

    function connectPresence() {
      const user = ChessAccounts.currentUser();
      if (!user) return;
      if (typeof Peer === "undefined") {
        emit("error", "PeerJS не загрузился");
        return;
      }
      destroyPeer();
      email = user.email;
      const id = ChessAccounts.peerIdForEmail(email);
      emit("status", "Подключаем профиль…");
      peer = new Peer(id, { debug: 0 });

      peer.on("open", () => {
        emit("status", "Профиль в сети");
        flushOutgoing();
      });

      peer.on("connection", (conn) => {
        wireIncoming(conn);
      });

      peer.on("error", (err) => {
        const type = err && err.type;
        if (type === "unavailable-id") {
          emit("status", "Профиль уже открыт в другой вкладке");
          return;
        }
        emit("error", err && err.message ? err.message : "Ошибка профиля");
        scheduleReconnect();
      });

      peer.on("disconnected", () => {
        scheduleReconnect();
      });
    }

    function scheduleReconnect() {
      if (reconnectTimer) return;
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        if (ChessAccounts.currentUser()) connectPresence();
      }, 2500);
    }

    function sendToUser(targetEmail, payload, timeoutMs) {
      return new Promise((resolve) => {
        if (!peer || peer.destroyed || !peer.open) {
          resolve(false);
          return;
        }
        const targetId = ChessAccounts.peerIdForEmail(targetEmail);
        let settled = false;
        const finish = (ok) => {
          if (settled) return;
          settled = true;
          try {
            conn.close();
          } catch (_) {}
          resolve(ok);
        };
        let conn;
        try {
          conn = peer.connect(targetId, { reliable: true, serialization: "json" });
        } catch (_) {
          resolve(false);
          return;
        }
        const timer = setTimeout(() => finish(false), timeoutMs || 4000);
        conn.on("open", () => {
          try {
            conn.send(payload);
            clearTimeout(timer);
            setTimeout(() => finish(true), 120);
          } catch (_) {
            clearTimeout(timer);
            finish(false);
          }
        });
        conn.on("error", () => {
          clearTimeout(timer);
          finish(false);
        });
      });
    }

    async function flushOutgoing() {
      const user = ChessAccounts.currentUser();
      if (!user) return;
      const profile = ChessAccounts.publicSnapshot(user);
      const outgoing = ChessAccounts.getOutgoingRequests().filter(
        (r) => r.status === "pending"
      );
      for (const req of outgoing) {
        await sendToUser(req.to, {
          type: "friend_request",
          from: user.email,
          profile,
        });
      }
    }

    async function sendFriendRequest(toEmail) {
      const user = ChessAccounts.currentUser();
      if (!user) throw new Error("Войдите в аккаунт");
      ChessAccounts.addOutgoingRequest(toEmail);
      const ok = await sendToUser(toEmail, {
        type: "friend_request",
        from: user.email,
        profile: ChessAccounts.publicSnapshot(user),
      });
      return { delivered: ok };
    }

    async function acceptRequest(fromEmail) {
      const user = ChessAccounts.currentUser();
      if (!user) throw new Error("Войдите в аккаунт");
      ChessAccounts.acceptFriendRequest(fromEmail);
      const ok = await sendToUser(fromEmail, {
        type: "friend_accept",
        from: user.email,
        profile: ChessAccounts.publicSnapshot(user),
      });
      return { delivered: ok };
    }

    async function sendChallenge(toEmail, roomCode, times) {
      const user = ChessAccounts.currentUser();
      if (!user) throw new Error("Войдите в аккаунт");
      if (ChessAccounts.friendStatus(toEmail) !== "friends") {
        throw new Error("Вызов можно слать только другу");
      }
      const ok = await sendToUser(toEmail, {
        type: "challenge",
        from: user.email,
        roomCode,
        whiteSec: times && times.whiteSec,
        blackSec: times && times.blackSec,
        profile: ChessAccounts.publicSnapshot(user),
      });
      if (!ok) {
        throw new Error("Друг сейчас не в сети. Попросите его открыть сайт.");
      }
      return { delivered: true };
    }

    function start() {
      if (!ChessAccounts.currentUser()) return;
      connectPresence();
    }

    function stop() {
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      destroyPeer();
      email = null;
    }

    function whenReady(timeoutMs) {
      return new Promise((resolve) => {
        if (peer && peer.open) {
          resolve(true);
          return;
        }
        const started = Date.now();
        const timer = setInterval(() => {
          if (peer && peer.open) {
            clearInterval(timer);
            resolve(true);
            return;
          }
          if (Date.now() - started > (timeoutMs || 5000)) {
            clearInterval(timer);
            resolve(false);
          }
        }, 100);
      });
    }

    return {
      on,
      start,
      stop,
      whenReady,
      sendFriendRequest,
      acceptRequest,
      sendChallenge,
      flushOutgoing,
      isOnline: () => Boolean(peer && peer.open),
    };
  }

  global.ChessSocial = { createSocial };
})(typeof window !== "undefined" ? window : globalThis);

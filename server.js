const path = require("path");
const http = require("http");
const express = require("express");
const { Server } = require("socket.io");

const app = express();
const PORT = process.env.PORT || 3000;

// Serve everything in /public at the site root
app.use(express.static(path.join(__dirname, "public")));

const httpServer = http.createServer(app);

const io = new Server(httpServer);

const rooms = new Map(); // roomCode -> { hostId, players, state }

function randomRoomCode() {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let code = "";
  for (let i = 0; i < 4; i += 1) {
    code += letters[Math.floor(Math.random() * letters.length)];
  }
  return code;
}

function createUniqueRoomCode() {
  for (let attempt = 0; attempt < 2000; attempt += 1) {
    const code = randomRoomCode();
    if (!rooms.has(code)) return code;
  }
  return null;
}

function getPlayersForRoom(room) {
  return Array.from(room.players.entries()).map(([id, player]) => ({
    id,
    name: player.name,
    isHost: id === room.hostId,
  }));
}

function publicRoomState(roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return null;
  return {
    roomCode,
    hostId: room.hostId,
    players: getPlayersForRoom(room),
    state: room.state,
  };
}

function broadcastPlayers(roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;
  const update = publicRoomState(roomCode);
  io.to(roomCode).emit("room:update", update);
  // Back-compat for Phase 3 clients
  io.to(roomCode).emit("room:players", {
    roomCode,
    players: update.players,
    hostId: update.hostId,
  });
}

io.on("connection", (socket) => {
  console.log(`[socket] connected: ${socket.id}`);

  socket.on("room:create", ({ name } = {}, ack) => {
    const trimmedName = String(name || "").trim().slice(0, 20);
    if (!trimmedName) {
      ack?.({ ok: false, error: "Name is required." });
      return;
    }

    const roomCode = createUniqueRoomCode();
    if (!roomCode) {
      ack?.({ ok: false, error: "Could not create a room. Try again." });
      return;
    }

    const room = {
      hostId: socket.id,
      players: new Map([[socket.id, { name: trimmedName }]]),
      state: {
        phase: "lobby",
        started: false,
      },
    };
    rooms.set(roomCode, room);

    socket.join(roomCode);
    console.log(`[room] created ${roomCode} by ${socket.id}`);

    ack?.({ ok: true, ...publicRoomState(roomCode) });

    broadcastPlayers(roomCode);
  });

  socket.on("room:join", ({ name, roomCode } = {}, ack) => {
    const trimmedName = String(name || "").trim().slice(0, 20);
    const code = String(roomCode || "").trim().toUpperCase();

    if (!trimmedName) {
      ack?.({ ok: false, error: "Name is required." });
      return;
    }

    if (!/^[A-Z]{4}$/.test(code)) {
      ack?.({ ok: false, error: "Room code must be 4 letters." });
      return;
    }

    const room = rooms.get(code);
    if (!room) {
      ack?.({ ok: false, error: `Room ${code} not found.` });
      return;
    }

    room.players.set(socket.id, { name: trimmedName });
    socket.join(code);
    console.log(`[room] ${socket.id} joined ${code}`);

    ack?.({ ok: true, ...publicRoomState(code) });

    broadcastPlayers(code);
  });

  socket.on("room:start", ({ roomCode } = {}, ack) => {
    const code = String(roomCode || "").trim().toUpperCase();
    const room = rooms.get(code);
    if (!room) {
      ack?.({ ok: false, error: `Room ${code} not found.` });
      return;
    }

    if (socket.id !== room.hostId) {
      ack?.({ ok: false, error: "Only the host can start the game." });
      return;
    }

    if (room.state.started) {
      ack?.({ ok: false, error: "Game already started." });
      return;
    }

    room.state.started = true;
    room.state.phase = "starting";
    console.log(`[room] ${code} started by host ${socket.id}`);

    ack?.({ ok: true, ...publicRoomState(code) });
    broadcastPlayers(code);
  });

  socket.on("disconnect", (reason) => {
    console.log(`[socket] disconnected: ${socket.id} (${reason})`);

    for (const [roomCode, room] of rooms.entries()) {
      if (!room.players.has(socket.id)) continue;

      room.players.delete(socket.id);
      const wasHost = room.hostId === socket.id;

      if (room.players.size === 0) {
        rooms.delete(roomCode);
        console.log(`[room] deleted ${roomCode} (empty)`);
        continue;
      }

      if (wasHost) {
        const nextHostId = room.players.keys().next().value;
        room.hostId = nextHostId;
        console.log(`[room] ${roomCode} new host ${room.hostId}`);
      }

      broadcastPlayers(roomCode);
    }
  });
});

httpServer.listen(PORT, () => {
  console.log(`Quippy server running on http://localhost:${PORT}`);
});

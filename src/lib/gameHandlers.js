"use strict";
// Server-authoritative game state machine for Quippy

const PROMPTS = [
  "A bad thing to say at a funeral",
  "Something you'd find in a wizard's trash can",
  "The worst name for a baby",
  "A rejected superhero power",
  "What the WiFi password probably is in hell",
  "A terrible tagline for a dentist",
  "Something a robot would put on their dating profile",
  "The worst thing to say to your boss on day one",
  "A bad ingredient to put in a birthday cake",
  "What aliens think humans do all day",
  "A rejected Olympic sport",
  "The worst fortune cookie message",
  "Something you shouldn't Google at work",
  "A terrible name for a children's toy",
  "What ghosts do when they're bored",
  "A bad career choice for someone who hates people",
  "The least helpful thing a GPS could say",
  "A terrible slogan for a hospital",
  "Something you'd say to end a friendship fast",
  "The worst gift you could give a king",
  "A bad thing to name your pet",
  "Something that sounds healthy but definitely isn't",
  "A job that definitely doesn't exist but should",
  "The worst plot twist in history",
  "A terrible pickup line that involves vegetables",
  "Something a pirate would complain about",
  "A bad reason to call 911",
  "The lamest supervillain origin story",
  "Something written on the world's saddest trophy",
  "A product that nobody asked for but exists anyway",
];

const PHASE_TIMERS = {
  answering: 60,  // seconds to submit answers
  voting: 30,     // seconds to vote per prompt pair
  results: 8,     // seconds to show results per prompt
  roundSummary: 8,
};

const POINTS_PER_VOTE = 100;
const QUIPLASH_BONUS = 200; // all votes on one answer

const MAX_PLAYERS = 16;
const MIN_PLAYERS = 2;
const PROMPTS_PER_ROUND = 3; // prompts each player answers per round
const TOTAL_ROUNDS = 3;

// roomCode -> room object
const rooms = new Map();

// --- Utility ---

function randomRoomCode() {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let code = "";
  for (let i = 0; i < 4; i++) code += letters[Math.floor(Math.random() * letters.length)];
  return code;
}

function createUniqueRoomCode() {
  for (let i = 0; i < 2000; i++) {
    const code = randomRoomCode();
    if (!rooms.has(code)) return code;
  }
  return null;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickPrompts(count) {
  return shuffle(PROMPTS).slice(0, count);
}

// Build public-safe player list
function getPublicPlayers(room) {
  return Array.from(room.players.entries()).map(([id, p]) => ({
    id,
    name: p.name,
    isHost: id === room.hostId,
    score: p.score,
    connected: p.connected,
  }));
}

// Build a public snapshot for a specific player (playerId can be null for non-player-specific data)
function publicSnapshot(roomCode, forPlayerId = null) {
  const room = rooms.get(roomCode);
  if (!room) return null;

  const snap = {
    roomCode,
    hostId: room.hostId,
    players: getPublicPlayers(room),
    phase: room.phase,
    round: room.round,
    totalRounds: room.totalRounds,
  };

  if (room.phase === "answering") {
    snap.prompt = room.currentPromptText;
    snap.timeLeft = room.timeLeft;
    snap.submitted = Array.from(room.answers.keys());
  }

  if (room.phase === "voting") {
    snap.votePrompt = room.votePrompt;
    snap.timeLeft = room.timeLeft;
    snap.votes = Array.from(room.votes.keys()); // who voted (socket IDs)
    // Strip realId — send only anonId and text
    // Also tell each player their own anonId so they can block self-votes
    const myAnonId = forPlayerId && room.anonMap
      ? [...room.anonMap.entries()].find(([, rid]) => rid === forPlayerId)?.[0] ?? null
      : null;
    snap.myAnonId = myAnonId;
    snap.voteOptions = (room.voteOptions || []).map((o) => ({ id: o.id, text: o.text }));
  }

  if (room.phase === "results") {
    snap.votePrompt = room.votePrompt;
    snap.voteResults = room.voteResults;
    snap.timeLeft = room.timeLeft;
  }

  if (room.phase === "roundSummary") {
    snap.timeLeft = room.timeLeft;
    snap.roundScores = getPublicPlayers(room)
      .map((p) => ({ name: p.name, score: p.score }))
      .sort((a, b) => b.score - a.score);
  }

  if (room.phase === "gameOver") {
    snap.finalScores = getPublicPlayers(room)
      .map((p) => ({ name: p.name, score: p.score }))
      .sort((a, b) => b.score - a.score);
  }

  return snap;
}

// Broadcast per-player snapshots (so each player gets their own myAnonId)
function broadcast(io, roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;
  for (const [playerId] of room.players) {
    const snap = publicSnapshot(roomCode, playerId);
    io.to(playerId).emit("room:update", snap);
  }
}

// --- Timer management ---

function clearRoomTimer(room) {
  if (room._timerId) {
    clearInterval(room._timerId);
    room._timerId = null;
  }
}

function startTimer(io, roomCode, seconds, onExpire) {
  const room = rooms.get(roomCode);
  if (!room) return;
  clearRoomTimer(room);
  room.timeLeft = seconds;

  room._timerId = setInterval(() => {
    const r = rooms.get(roomCode);
    if (!r) { clearInterval(room._timerId); return; }
    r.timeLeft = Math.max(0, r.timeLeft - 1);
    broadcast(io, roomCode);
    if (r.timeLeft <= 0) {
      clearRoomTimer(r);
      onExpire();
    }
  }, 1000);
}

// --- Phase transitions ---

function startAnsweringPhase(io, roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;

  // Pick a fresh prompt
  if (room.promptQueue.length === 0) {
    // All prompts for this round done — go to round summary
    startRoundSummary(io, roomCode);
    return;
  }

  const prompt = room.promptQueue.shift();
  room.currentPromptText = prompt;
  room.answers = new Map(); // playerId -> answerText
  room.phase = "answering";
  room.timeLeft = PHASE_TIMERS.answering;

  broadcast(io, roomCode);
  startTimer(io, roomCode, PHASE_TIMERS.answering, () => {
    startVotingPhase(io, roomCode);
  });
}

function startVotingPhase(io, roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;

  // Build vote options — shuffle so order doesn't reveal authorship
  const entries = Array.from(room.answers.entries()); // [playerId, text]

  // If nobody answered, skip to next prompt
  if (entries.length === 0) {
    startAnsweringPhase(io, roomCode);
    return;
  }

  // Create anonymous option IDs so clients can't infer authorship from socket IDs
  // anonId -> real playerId mapping kept server-side only
  room.anonMap = new Map(); // anonId -> realPlayerId
  const options = shuffle(entries.map(([playerId, text]) => {
    const anonId = Math.random().toString(36).slice(2, 10);
    room.anonMap.set(anonId, playerId);
    return { id: anonId, realId: playerId, text };
  }));

  room.phase = "voting";
  room.votePrompt = room.currentPromptText;
  room.voteOptions = options; // full options with anonId + realId (server only)
  room.votes = new Map(); // voterId -> anonId
  room.timeLeft = PHASE_TIMERS.voting;

  broadcast(io, roomCode);
  startTimer(io, roomCode, PHASE_TIMERS.voting, () => {
    resolveVoting(io, roomCode);
  });
}

function resolveVoting(io, roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;

  // votes: voterId -> anonId. Tally by anonId.
  const tally = new Map(); // anonId -> voteCount
  for (const [, anonId] of room.votes) {
    tally.set(anonId, (tally.get(anonId) || 0) + 1);
  }

  const totalVotes = room.votes.size;
  const isQuiplash = tally.size === 1 && totalVotes > 0;
  const quiplashAnonId = isQuiplash ? tally.keys().next().value : null;

  const results = room.voteOptions.map((opt) => {
    const realAuthorId = room.anonMap?.get(opt.id) ?? null;
    const voteCount = tally.get(opt.id) || 0;
    const voters = Array.from(room.votes.entries())
      .filter(([, aid]) => aid === opt.id)
      .map(([vid]) => room.players.get(vid)?.name ?? "?");

    let points = voteCount * POINTS_PER_VOTE;
    if (isQuiplash && opt.id === quiplashAnonId) points += QUIPLASH_BONUS;

    // Award points to real author
    const author = realAuthorId ? room.players.get(realAuthorId) : null;
    if (author) author.score = (author.score || 0) + points;

    return {
      optionId: opt.id,
      text: opt.text,
      votes: voteCount,
      voters,
      authorName: author ? author.name : "Anonymous",
      points,
      isQuiplash: isQuiplash && opt.id === quiplashAnonId,
    };
  });

  room.phase = "results";
  room.voteResults = results.sort((a, b) => b.votes - a.votes);
  room.timeLeft = PHASE_TIMERS.results;

  broadcast(io, roomCode);
  startTimer(io, roomCode, PHASE_TIMERS.results, () => {
    startAnsweringPhase(io, roomCode); // next prompt or round summary
  });
}

function startRoundSummary(io, roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;

  room.phase = "roundSummary";
  room.timeLeft = PHASE_TIMERS.roundSummary;

  broadcast(io, roomCode);
  startTimer(io, roomCode, PHASE_TIMERS.roundSummary, () => {
    if (room.round >= room.totalRounds) {
      startGameOver(io, roomCode);
    } else {
      room.round += 1;
      startNewRound(io, roomCode);
    }
  });
}

function startGameOver(io, roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;
  clearRoomTimer(room);
  room.phase = "gameOver";
  broadcast(io, roomCode);
}

function startNewRound(io, roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;

  // Each player gets PROMPTS_PER_ROUND prompts; since it's show-all format
  // (everyone sees + answers the same prompt), we pick total prompts = players * PROMPTS_PER_ROUND / 2
  // but for simplicity: everyone answers the same prompt, we do N prompts per round
  const playerCount = room.players.size;
  const promptCount = Math.max(2, Math.min(PROMPTS_PER_ROUND, playerCount));
  room.promptQueue = pickPrompts(promptCount);
  room.currentPromptText = null;
  room.answers = new Map();
  room.votes = new Map();
  room.voteResults = null;

  startAnsweringPhase(io, roomCode);
}

// --- Socket handlers ---

function createGameHandlers(io) {
  io.on("connection", (socket) => {
    console.log(`[socket] connected: ${socket.id}`);

    // ── room:create ──────────────────────────────────────────────────────────
    socket.on("room:create", ({ name } = {}, ack) => {
      const trimmedName = String(name || "").trim().slice(0, 20);
      if (!trimmedName) return ack?.({ ok: false, error: "Name is required." });

      const roomCode = createUniqueRoomCode();
      if (!roomCode) return ack?.({ ok: false, error: "Server full. Try again." });

      const room = {
        hostId: socket.id,
        players: new Map([[socket.id, { name: trimmedName, score: 0, connected: true }]]),
        phase: "lobby",
        round: 1,
        totalRounds: TOTAL_ROUNDS,
        promptQueue: [],
        currentPromptText: null,
        answers: new Map(),
        votes: new Map(),
        voteOptions: [],
        voteResults: null,
        votePrompt: null,
        timeLeft: 0,
        _timerId: null,
      };

      rooms.set(roomCode, room);
      socket.join(roomCode);
      socket.data.roomCode = roomCode;
      console.log(`[room] created ${roomCode} by ${socket.id} (${trimmedName})`);

      ack?.({ ok: true, ...publicSnapshot(roomCode, socket.id) });
      broadcast(io, roomCode);
    });

    // ── room:join ────────────────────────────────────────────────────────────
    socket.on("room:join", ({ name, roomCode } = {}, ack) => {
      const trimmedName = String(name || "").trim().slice(0, 20);
      const code = String(roomCode || "").trim().toUpperCase();

      if (!trimmedName) return ack?.({ ok: false, error: "Name is required." });
      if (!/^[A-Z]{4}$/.test(code)) return ack?.({ ok: false, error: "Room code must be 4 letters." });

      const room = rooms.get(code);
      if (!room) return ack?.({ ok: false, error: `Room ${code} not found.` });
      if (room.phase !== "lobby") return ack?.({ ok: false, error: "Game already in progress." });
      if (room.players.size >= MAX_PLAYERS) return ack?.({ ok: false, error: "Room is full." });

      room.players.set(socket.id, { name: trimmedName, score: 0, connected: true });
      socket.join(code);
      socket.data.roomCode = code;
      console.log(`[room] ${socket.id} (${trimmedName}) joined ${code}`);

      ack?.({ ok: true, ...publicSnapshot(code, socket.id) });
      broadcast(io, code);
    });

    // ── room:start ───────────────────────────────────────────────────────────
    socket.on("room:start", ({ roomCode } = {}, ack) => {
      const code = String(roomCode || "").trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) return ack?.({ ok: false, error: `Room ${code} not found.` });
      if (socket.id !== room.hostId) return ack?.({ ok: false, error: "Only the host can start." });
      if (room.phase !== "lobby") return ack?.({ ok: false, error: "Game already started." });
      if (room.players.size < MIN_PLAYERS) return ack?.({ ok: false, error: `Need at least ${MIN_PLAYERS} players.` });

      console.log(`[room] ${code} started by host`);
      ack?.({ ok: true });
      startNewRound(io, code);
    });

    // ── game:answer ──────────────────────────────────────────────────────────
    socket.on("game:answer", ({ roomCode, answer } = {}, ack) => {
      const code = String(roomCode || "").trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) return ack?.({ ok: false, error: "Room not found." });
      if (room.phase !== "answering") return ack?.({ ok: false, error: "Not answering phase." });
      if (!room.players.has(socket.id)) return ack?.({ ok: false, error: "Not in this room." });

      const text = String(answer || "").trim().slice(0, 200);
      if (!text) return ack?.({ ok: false, error: "Answer cannot be empty." });

      room.answers.set(socket.id, text);
      console.log(`[answer] ${socket.id} answered in ${code}`);
      ack?.({ ok: true });

      // Broadcast updated submitted list
      broadcast(io, code);

      // If everyone answered, advance early
      const connectedPlayers = Array.from(room.players.values()).filter((p) => p.connected);
      if (room.answers.size >= connectedPlayers.length) {
        clearRoomTimer(room);
        startVotingPhase(io, code);
      }
    });

    // ── game:vote ────────────────────────────────────────────────────────────
    socket.on("game:vote", ({ roomCode, optionId } = {}, ack) => {
      const code = String(roomCode || "").trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) return ack?.({ ok: false, error: "Room not found." });
      if (room.phase !== "voting") return ack?.({ ok: false, error: "Not voting phase." });
      if (!room.players.has(socket.id)) return ack?.({ ok: false, error: "Not in this room." });
      if (room.votes.has(socket.id)) return ack?.({ ok: false, error: "Already voted." });

      // Validate optionId is a real (anon) option
      const valid = room.voteOptions.some((o) => o.id === optionId);
      if (!valid) return ack?.({ ok: false, error: "Invalid option." });

      // Can't vote for your own answer — compare via anonMap
      const realAuthorId = room.anonMap?.get(optionId);
      if (realAuthorId === socket.id) return ack?.({ ok: false, error: "Can't vote for your own answer." });

      room.votes.set(socket.id, optionId);
      console.log(`[vote] ${socket.id} voted in ${code}`);
      ack?.({ ok: true });

      broadcast(io, code);

      // Resolve early if all connected players have voted
      const connectedCount = Array.from(room.players.values()).filter((p) => p.connected).length;
      if (room.votes.size >= connectedCount) {
        clearRoomTimer(room);
        resolveVoting(io, code);
      }
    });

    // ── room:restart ─────────────────────────────────────────────────────────
    socket.on("room:restart", ({ roomCode } = {}, ack) => {
      const code = String(roomCode || "").trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) return ack?.({ ok: false, error: "Room not found." });
      if (socket.id !== room.hostId) return ack?.({ ok: false, error: "Only host can restart." });

      clearRoomTimer(room);
      // Reset scores
      for (const p of room.players.values()) p.score = 0;
      room.phase = "lobby";
      room.round = 1;
      room.promptQueue = [];
      room.currentPromptText = null;
      room.answers = new Map();
      room.votes = new Map();
      room.voteResults = null;

      ack?.({ ok: true });
      broadcast(io, code);
    });

    // ── disconnect ───────────────────────────────────────────────────────────
    socket.on("disconnect", (reason) => {
      console.log(`[socket] disconnected: ${socket.id} (${reason})`);
      const roomCode = socket.data?.roomCode;
      if (!roomCode) return;

      const room = rooms.get(roomCode);
      if (!room) return;

      const player = room.players.get(socket.id);
      if (!player) return;

      player.connected = false;
      const wasHost = room.hostId === socket.id;

      // Check if anyone is still connected
      const stillConnected = Array.from(room.players.values()).filter((p) => p.connected);

      if (stillConnected.length === 0) {
        clearRoomTimer(room);
        rooms.delete(roomCode);
        console.log(`[room] deleted ${roomCode} (empty)`);
        return;
      }

      // Migrate host if needed
      if (wasHost) {
        const nextHost = Array.from(room.players.entries()).find(([, p]) => p.connected);
        if (nextHost) {
          room.hostId = nextHost[0];
          console.log(`[room] ${roomCode} new host: ${nextHost[1].name}`);
        }
      }

      broadcast(io, roomCode);

      // If in answering/voting and everyone remaining has acted, advance
      if (room.phase === "answering") {
        const connectedPlayers = Array.from(room.players.values()).filter((p) => p.connected);
        if (room.answers.size >= connectedPlayers.length) {
          clearRoomTimer(room);
          startVotingPhase(io, roomCode);
        }
      } else if (room.phase === "voting") {
        const connectedCount = Array.from(room.players.values()).filter((p) => p.connected).length;
        if (room.votes.size >= connectedCount) {
          clearRoomTimer(room);
          resolveVoting(io, roomCode);
        }
      }
    });
  });
}

module.exports = { createGameHandlers };

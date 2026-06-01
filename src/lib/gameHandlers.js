"use strict";
// Server-authoritative game state machine for Quippy
// Supports: Classic Mode and Quiplash Mode

const { getAvailablePrompts, PACK_LABELS } = require("./prompts");

// ─── Constants ───────────────────────────────────────────────────────────────

const POINTS_PER_VOTE = 100;
const QUIPLASH_BONUS = 200;
const MAX_PLAYERS = 16;
const MIN_PLAYERS = 2;

const DEFAULT_CONFIG = {
  gameMode: "classic",   // "classic" | "quiplash"
  totalRounds: 3,
  answerTimer: 60,
  votingTimer: 30,
  promptPack: "general",
};

const RESULTS_DURATION = 8;
const ROUND_SUMMARY_DURATION = 8;

// ─── Storage ──────────────────────────────────────────────────────────────────

// roomCode -> room object
const rooms = new Map();

// roomCode -> setTimeout handle — grace period before deleting an empty room
const emptyRoomTimers = new Map();

// reconnect token -> { roomCode, socketId (current), stableId }
// We keep a per-player stable ID separate from socket.id so reconnect works
const playerTokens = new Map(); // token -> { roomCode, stableId }
const stableToSocket = new Map(); // stableId -> current socketId
const socketToStable = new Map(); // socketId -> stableId

// ─── Utilities ────────────────────────────────────────────────────────────────

function generateId(len = 12) {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let id = "";
  for (let i = 0; i < len; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}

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

function pickPrompts(room, count) {
  const available = getAvailablePrompts(room.promptPack, room.usedPrompts);
  const shuffled = shuffle(available);
  const picked = shuffled.slice(0, count);
  picked.forEach((p) => room.usedPrompts.add(p));
  return picked;
}

// ─── Player utilities ─────────────────────────────────────────────────────────

function getStableId(socketId) {
  return socketToStable.get(socketId) ?? null;
}

function getPublicPlayers(room) {
  return Array.from(room.players.entries()).map(([id, p]) => ({
    id,
    name: p.name,
    isHost: id === room.hostId,
    score: p.score,
    connected: p.connected,
  }));
}

function connectedPlayers(room) {
  return Array.from(room.players.entries()).filter(([, p]) => p.connected);
}

function connectedIds(room) {
  return connectedPlayers(room).map(([id]) => id);
}

// ─── Public snapshot ──────────────────────────────────────────────────────────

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
    gameMode: room.gameMode,
    promptPack: room.promptPack,
    answerTimerTotal: room.answerTimer,
    votingTimerTotal: room.votingTimer,
    packLabel: PACK_LABELS[room.promptPack] || room.promptPack,
    paused: room.paused ?? false,
  };

  // ── Classic answering ──
  if (room.phase === "answering" && room.gameMode === "classic") {
    snap.prompt = room.currentPromptText;
    snap.timeLeft = room.timeLeft;
    snap.submitted = Array.from(room.answers.keys());
  }

  // ── Quiplash answering ──
  if (room.phase === "answering" && room.gameMode === "quiplash") {
    snap.timeLeft = room.timeLeft;
    // Every player sees only their own matchup prompt
    if (forPlayerId && room.matchups) {
      const myMatchup = room.matchups.find((m) => m.playerIds.includes(forPlayerId));
      snap.myPrompt = myMatchup?.promptText ?? null;
    } else {
      snap.myPrompt = null;
    }
    // Who has already submitted (across all matchups)
    const submitted = [];
    if (room.matchups) {
      for (const m of room.matchups) {
        for (const pid of m.answers.keys()) submitted.push(pid);
      }
    }
    snap.submitted = submitted;
  }

  // ── Voting (Classic or Quiplash) ──
  if (room.phase === "voting") {
    snap.timeLeft = room.timeLeft;

    if (room.gameMode === "classic") {
      snap.votePrompt = room.votePrompt;
      snap.voteOptions = (room.voteOptions || []).map((o) => ({ id: o.id, text: o.text }));
      snap.votes = Array.from(room.votes.keys());
      const myAnonId = forPlayerId && room.anonMap
        ? [...room.anonMap.entries()].find(([, rid]) => rid === forPlayerId)?.[0] ?? null
        : null;
      snap.myAnonId = myAnonId;
    }

    if (room.gameMode === "quiplash" && room.matchups) {
      const matchup = room.matchups[room.currentMatchupIndex];
      if (matchup) {
        snap.votePrompt = matchup.promptText;
        snap.currentMatchup = room.currentMatchupIndex + 1;
        snap.totalMatchups = room.matchups.length;
        snap.matchupPlayerNames = matchup.playerIds
          .map((pid) => room.players.get(pid)?.name ?? "?");
        snap.voteOptions = (matchup.voteOptions || []).map((o) => ({ id: o.id, text: o.text }));
        snap.votes = Array.from(matchup.votes.keys());
        const myAnonId = forPlayerId && matchup.anonMap
          ? [...matchup.anonMap.entries()].find(([, rid]) => rid === forPlayerId)?.[0] ?? null
          : null;
        snap.myAnonId = myAnonId;
      }
    }
  }

  // ── Results (Classic or Quiplash) ──
  if (room.phase === "results") {
    snap.timeLeft = room.timeLeft;

    if (room.gameMode === "classic") {
      snap.votePrompt = room.votePrompt;
      snap.voteResults = room.voteResults;
    }

    if (room.gameMode === "quiplash" && room.matchups) {
      const matchup = room.matchups[room.currentMatchupIndex];
      if (matchup) {
        snap.votePrompt = matchup.promptText;
        snap.voteResults = matchup.voteResults;
        snap.currentMatchup = room.currentMatchupIndex + 1;
        snap.totalMatchups = room.matchups.length;
        snap.matchupPlayerNames = matchup.playerIds
          .map((pid) => room.players.get(pid)?.name ?? "?");
      }
    }
  }

  // ── Round summary ──
  if (room.phase === "roundSummary") {
    snap.timeLeft = room.timeLeft;
    snap.roundScores = getPublicPlayers(room)
      .map((p) => ({ name: p.name, score: p.score }))
      .sort((a, b) => b.score - a.score);
  }

  // ── Game over ──
  if (room.phase === "gameOver") {
    snap.finalScores = getPublicPlayers(room)
      .map((p) => ({ name: p.name, score: p.score }))
      .sort((a, b) => b.score - a.score);
  }

  return snap;
}

// Broadcast per-player snapshots
function broadcast(io, roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;
  for (const [playerId] of room.players) {
    const snap = publicSnapshot(roomCode, playerId);
    io.to(playerId).emit("room:update", snap);
  }
}

// ─── Timer management ─────────────────────────────────────────────────────────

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
    if (r.paused) return;
    r.timeLeft = Math.max(0, r.timeLeft - 1);
    broadcast(io, roomCode);
    if (r.timeLeft <= 0) {
      clearRoomTimer(r);
      onExpire();
    }
  }, 1000);
}

// ─── Classic Mode phase transitions ───────────────────────────────────────────

function startClassicAnsweringPhase(io, roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;

  if (room.promptQueue.length === 0) {
    startRoundSummary(io, roomCode);
    return;
  }

  const prompt = room.promptQueue.shift();
  room.currentPromptText = prompt;
  room.answers = new Map();
  room.phase = "answering";
  room.timeLeft = room.answerTimer;

  broadcast(io, roomCode);
  startTimer(io, roomCode, room.answerTimer, () => {
    startClassicVotingPhase(io, roomCode);
  });
}

function startClassicVotingPhase(io, roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;

  const entries = Array.from(room.answers.entries());
  if (entries.length === 0) {
    startClassicAnsweringPhase(io, roomCode);
    return;
  }

  room.anonMap = new Map();
  const options = shuffle(entries.map(([playerId, text]) => {
    const anonId = generateId(8);
    room.anonMap.set(anonId, playerId);
    return { id: anonId, realId: playerId, text };
  }));

  room.phase = "voting";
  room.votePrompt = room.currentPromptText;
  room.voteOptions = options;
  room.votes = new Map();
  room.timeLeft = room.votingTimer;

  broadcast(io, roomCode);
  startTimer(io, roomCode, room.votingTimer, () => {
    resolveClassicVoting(io, roomCode);
  });
}

function resolveClassicVoting(io, roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;

  const tally = new Map();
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
    const isWinner = isQuiplash && opt.id === quiplashAnonId;
    if (isWinner) points += QUIPLASH_BONUS;

    const author = realAuthorId ? room.players.get(realAuthorId) : null;
    if (author) author.score = (author.score || 0) + points;

    return {
      optionId: opt.id,
      text: opt.text,
      votes: voteCount,
      voters,
      authorName: author ? author.name : "Anonymous",
      points,
      isQuiplash: isWinner,
    };
  });

  room.phase = "results";
  room.voteResults = results.sort((a, b) => b.votes - a.votes);
  room.timeLeft = RESULTS_DURATION;

  broadcast(io, roomCode);
  startTimer(io, roomCode, RESULTS_DURATION, () => {
    startClassicAnsweringPhase(io, roomCode);
  });
}

// ─── Quiplash Mode phase transitions ──────────────────────────────────────────

/**
 * Generate matchup pairings from an array of player IDs.
 * Even count: N/2 pairs.
 * Odd count: one 3-player matchup + remaining pairs.
 * Returns: [[pid, pid], [pid, pid, pid], ...]
 */
function generateMatchups(playerIds) {
  const shuffled = shuffle([...playerIds]);
  const matchups = [];
  let i = 0;

  if (shuffled.length % 2 !== 0 && shuffled.length >= 3) {
    matchups.push(shuffled.slice(0, 3));
    i = 3;
  }

  while (i < shuffled.length) {
    matchups.push(shuffled.slice(i, i + 2));
    i += 2;
  }

  return matchups;
}

function startQuiplashAnsweringPhase(io, roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;

  const connected = connectedIds(room);
  if (connected.length < MIN_PLAYERS) {
    startRoundSummary(io, roomCode);
    return;
  }

  const pairings = generateMatchups(connected);
  // Pick one prompt per matchup
  const prompts = pickPrompts(room, pairings.length);

  room.matchups = pairings.map((playerIds, i) => ({
    promptText: prompts[i] || prompts[0],
    playerIds,
    answers: new Map(),
    anonMap: null,
    voteOptions: null,
    votes: new Map(),
    voteResults: null,
  }));
  room.currentMatchupIndex = 0;
  room.phase = "answering";
  room.timeLeft = room.answerTimer;

  broadcast(io, roomCode);
  startTimer(io, roomCode, room.answerTimer, () => {
    startMatchupVoting(io, roomCode);
  });
}

function checkQuiplashAllAnswered(room) {
  const connected = new Set(connectedIds(room));
  for (const matchup of room.matchups) {
    for (const pid of matchup.playerIds) {
      if (connected.has(pid) && !matchup.answers.has(pid)) return false;
    }
  }
  return true;
}

function startMatchupVoting(io, roomCode) {
  const room = rooms.get(roomCode);
  if (!room || !room.matchups) return;

  const matchup = room.matchups[room.currentMatchupIndex];
  if (!matchup) {
    startRoundSummary(io, roomCode);
    return;
  }

  const entries = Array.from(matchup.answers.entries());
  if (entries.length === 0) {
    // Nobody answered this matchup — skip to next
    advanceMatchup(io, roomCode);
    return;
  }

  matchup.anonMap = new Map();
  matchup.votes = new Map();
  const options = shuffle(entries.map(([playerId, text]) => {
    const anonId = generateId(8);
    matchup.anonMap.set(anonId, playerId);
    return { id: anonId, realId: playerId, text };
  }));

  matchup.voteOptions = options;
  room.phase = "voting";
  room.timeLeft = room.votingTimer;

  broadcast(io, roomCode);
  startTimer(io, roomCode, room.votingTimer, () => {
    resolveMatchupVoting(io, roomCode);
  });
}

function resolveMatchupVoting(io, roomCode) {
  const room = rooms.get(roomCode);
  if (!room || !room.matchups) return;

  const matchup = room.matchups[room.currentMatchupIndex];
  if (!matchup) return;

  const tally = new Map();
  for (const [, anonId] of matchup.votes) {
    tally.set(anonId, (tally.get(anonId) || 0) + 1);
  }

  const totalVotes = matchup.votes.size;
  const isQuiplash = tally.size === 1 && totalVotes > 0;
  const quiplashAnonId = isQuiplash ? tally.keys().next().value : null;

  const results = matchup.voteOptions.map((opt) => {
    const realAuthorId = matchup.anonMap?.get(opt.id) ?? null;
    const voteCount = tally.get(opt.id) || 0;
    const voters = Array.from(matchup.votes.entries())
      .filter(([, aid]) => aid === opt.id)
      .map(([vid]) => room.players.get(vid)?.name ?? "?");

    let points = voteCount * POINTS_PER_VOTE;
    const isWinner = isQuiplash && opt.id === quiplashAnonId;
    if (isWinner) points += QUIPLASH_BONUS;

    const author = realAuthorId ? room.players.get(realAuthorId) : null;
    if (author) author.score = (author.score || 0) + points;

    return {
      optionId: opt.id,
      text: opt.text,
      votes: voteCount,
      voters,
      authorName: author ? author.name : "Anonymous",
      points,
      isQuiplash: isWinner,
    };
  });

  matchup.voteResults = results.sort((a, b) => b.votes - a.votes);
  room.phase = "results";
  room.timeLeft = RESULTS_DURATION;

  broadcast(io, roomCode);
  startTimer(io, roomCode, RESULTS_DURATION, () => {
    advanceMatchup(io, roomCode);
  });
}

function advanceMatchup(io, roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;

  room.currentMatchupIndex += 1;

  if (room.currentMatchupIndex < room.matchups.length) {
    startMatchupVoting(io, roomCode);
  } else {
    startRoundSummary(io, roomCode);
  }
}

// ─── Shared transitions ───────────────────────────────────────────────────────

function startRoundSummary(io, roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;

  if (room.round >= room.totalRounds) {
    startGameOver(io, roomCode);
    return;
  }

  room.phase = "roundSummary";
  room.timeLeft = ROUND_SUMMARY_DURATION;

  broadcast(io, roomCode);
  startTimer(io, roomCode, ROUND_SUMMARY_DURATION, () => {
    room.round += 1;
    startNewRound(io, roomCode);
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

  room.answers = new Map();
  room.votes = new Map();
  room.voteResults = null;
  room.matchups = null;
  room.currentMatchupIndex = 0;

  if (room.gameMode === "quiplash") {
    startQuiplashAnsweringPhase(io, roomCode);
  } else {
    // Classic mode: 3 prompts per round regardless of player count
    room.promptQueue = pickPrompts(room, 3);
    room.currentPromptText = null;
    startClassicAnsweringPhase(io, roomCode);
  }
}

// ─── Socket handlers ──────────────────────────────────────────────────────────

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
        ...DEFAULT_CONFIG,
        promptQueue: [],
        currentPromptText: null,
        answers: new Map(),
        votes: new Map(),
        voteOptions: [],
        voteResults: null,
        votePrompt: null,
        matchups: null,
        currentMatchupIndex: 0,
        usedPrompts: new Set(),
        timeLeft: 0,
        paused: false,
        _timerId: null,
      };

      rooms.set(roomCode, room);
      socket.join(roomCode);
      socket.data.roomCode = roomCode;

      // Assign reconnect token
      const stableId = generateId(12);
      const token = generateId(20);
      socketToStable.set(socket.id, stableId);
      stableToSocket.set(stableId, socket.id);
      playerTokens.set(token, { roomCode, stableId });

      console.log(`[room] created ${roomCode} by ${socket.id} (${trimmedName})`);
      ack?.({ ok: true, token, ...publicSnapshot(roomCode, socket.id) });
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

      // Prevent duplicate names
      const nameExists = Array.from(room.players.values()).some(
        (p) => p.name.toLowerCase() === trimmedName.toLowerCase()
      );
      if (nameExists) return ack?.({ ok: false, error: "Name already taken in this room." });

      room.players.set(socket.id, { name: trimmedName, score: 0, connected: true });
      socket.join(code);
      socket.data.roomCode = code;

      const stableId = generateId(12);
      const token = generateId(20);
      socketToStable.set(socket.id, stableId);
      stableToSocket.set(stableId, socket.id);
      playerTokens.set(token, { roomCode: code, stableId });

      console.log(`[room] ${socket.id} (${trimmedName}) joined ${code}`);
      ack?.({ ok: true, token, ...publicSnapshot(code, socket.id) });
      broadcast(io, code);
    });

    // ── room:configure ───────────────────────────────────────────────────────
    socket.on("room:configure", ({ roomCode, config } = {}, ack) => {
      const code = String(roomCode || "").trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) return ack?.({ ok: false, error: "Room not found." });
      if (socket.id !== room.hostId) return ack?.({ ok: false, error: "Only the host can configure." });
      if (room.phase !== "lobby") return ack?.({ ok: false, error: "Cannot configure mid-game." });

      const { gameMode, totalRounds, answerTimer, votingTimer, promptPack } = config || {};

      if (gameMode && ["classic", "quiplash"].includes(gameMode)) room.gameMode = gameMode;
      if ([1, 3, 5, 7].includes(Number(totalRounds))) room.totalRounds = Number(totalRounds);
      if ([30, 60, 90].includes(Number(answerTimer))) room.answerTimer = Number(answerTimer);
      if ([15, 30, 45].includes(Number(votingTimer))) room.votingTimer = Number(votingTimer);
      if (promptPack && ["general", "internet", "school", "gaming", "movies", "tech", "egypt", "tiktok", "everything"].includes(promptPack)) {
        room.promptPack = promptPack;
      }

      console.log(`[room] ${code} configured by host: ${JSON.stringify({ gameMode: room.gameMode, totalRounds: room.totalRounds })}`);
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

      console.log(`[room] ${code} started (mode: ${room.gameMode})`);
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

      if (room.gameMode === "classic") {
        if (room.answers.has(socket.id)) return ack?.({ ok: false, error: "Already answered." });
        room.answers.set(socket.id, text);
        ack?.({ ok: true });
        broadcast(io, code);

        const connected = connectedPlayers(room);
        if (room.answers.size >= connected.length) {
          clearRoomTimer(room);
          startClassicVotingPhase(io, code);
        }
      } else {
        // Quiplash: find the matchup this player belongs to
        const matchup = room.matchups?.find((m) => m.playerIds.includes(socket.id));
        if (!matchup) return ack?.({ ok: false, error: "You are not assigned to a matchup." });
        if (matchup.answers.has(socket.id)) return ack?.({ ok: false, error: "Already answered." });

        matchup.answers.set(socket.id, text);
        ack?.({ ok: true });
        broadcast(io, code);

        if (checkQuiplashAllAnswered(room)) {
          clearRoomTimer(room);
          startMatchupVoting(io, code);
        }
      }
    });

    // ── game:vote ────────────────────────────────────────────────────────────
    socket.on("game:vote", ({ roomCode, optionId } = {}, ack) => {
      const code = String(roomCode || "").trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) return ack?.({ ok: false, error: "Room not found." });
      if (room.phase !== "voting") return ack?.({ ok: false, error: "Not voting phase." });
      if (!room.players.has(socket.id)) return ack?.({ ok: false, error: "Not in this room." });

      if (room.gameMode === "classic") {
        if (room.votes.has(socket.id)) return ack?.({ ok: false, error: "Already voted." });
        const valid = room.voteOptions.some((o) => o.id === optionId);
        if (!valid) return ack?.({ ok: false, error: "Invalid option." });
        const realAuthorId = room.anonMap?.get(optionId);
        if (realAuthorId === socket.id) return ack?.({ ok: false, error: "Can't vote for your own answer." });

        room.votes.set(socket.id, optionId);
        ack?.({ ok: true });
        broadcast(io, code);

        const connected = connectedPlayers(room);
        if (room.votes.size >= connected.length) {
          clearRoomTimer(room);
          resolveClassicVoting(io, code);
        }
      } else {
        // Quiplash
        const matchup = room.matchups?.[room.currentMatchupIndex];
        if (!matchup) return ack?.({ ok: false, error: "No active matchup." });
        if (matchup.votes.has(socket.id)) return ack?.({ ok: false, error: "Already voted." });
        const valid = matchup.voteOptions?.some((o) => o.id === optionId);
        if (!valid) return ack?.({ ok: false, error: "Invalid option." });
        const realAuthorId = matchup.anonMap?.get(optionId);
        if (realAuthorId === socket.id) return ack?.({ ok: false, error: "Can't vote for your own answer." });

        matchup.votes.set(socket.id, optionId);
        ack?.({ ok: true });
        broadcast(io, code);

        const connected = connectedPlayers(room);
        if (matchup.votes.size >= connected.length) {
          clearRoomTimer(room);
          resolveMatchupVoting(io, code);
        }
      }
    });

    // ── room:restart ─────────────────────────────────────────────────────────
    socket.on("room:restart", ({ roomCode } = {}, ack) => {
      const code = String(roomCode || "").trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) return ack?.({ ok: false, error: "Room not found." });
      if (socket.id !== room.hostId) return ack?.({ ok: false, error: "Only host can restart." });

      clearRoomTimer(room);
      // Remove players who are no longer connected
      for (const [id, p] of room.players.entries()) {
        if (!p.connected) room.players.delete(id);
      }
      // If host disconnected, pick a new one from remaining players
      if (!room.players.has(room.hostId)) {
        const first = room.players.keys().next().value;
        if (first) {
          room.hostId = first;
          room.players.get(first).isHost = true;
        }
      }
      for (const p of room.players.values()) p.score = 0;
      room.phase = "lobby";
      room.round = 1;
      room.promptQueue = [];
      room.currentPromptText = null;
      room.answers = new Map();
      room.votes = new Map();
      room.voteResults = null;
      room.matchups = null;
      room.currentMatchupIndex = 0;
      room.usedPrompts = new Set();

      ack?.({ ok: true });
      broadcast(io, code);
    });

    // ── room:reconnect ───────────────────────────────────────────────────────
    socket.on("room:reconnect", ({ token } = {}, ack) => {
      const info = playerTokens.get(token);
      if (!info) return ack?.({ ok: false, error: "Invalid or expired session." });

      const { roomCode, stableId } = info;
      const oldSocketId = stableToSocket.get(stableId);
      const room = rooms.get(roomCode);

      if (!room) {
        playerTokens.delete(token);
        return ack?.({ ok: false, error: "Room no longer exists." });
      }

      if (!oldSocketId || !room.players.has(oldSocketId)) {
        // Player entry already cleaned up
        playerTokens.delete(token);
        return ack?.({ ok: false, error: "Session expired." });
      }

      const player = room.players.get(oldSocketId);

      // Migrate socket ID across all room data structures
      room.players.delete(oldSocketId);
      player.connected = true;
      room.players.set(socket.id, player);

      if (room.hostId === oldSocketId) room.hostId = socket.id;

      // Classic mode maps
      if (room.answers?.has(oldSocketId)) {
        const ans = room.answers.get(oldSocketId);
        room.answers.delete(oldSocketId);
        room.answers.set(socket.id, ans);
      }
      if (room.votes?.has(oldSocketId)) {
        const v = room.votes.get(oldSocketId);
        room.votes.delete(oldSocketId);
        room.votes.set(socket.id, v);
      }
      if (room.anonMap) {
        for (const [anonId, realId] of room.anonMap) {
          if (realId === oldSocketId) room.anonMap.set(anonId, socket.id);
        }
      }

      // Quiplash matchup maps
      if (room.matchups) {
        for (const matchup of room.matchups) {
          const idx = matchup.playerIds.indexOf(oldSocketId);
          if (idx !== -1) matchup.playerIds[idx] = socket.id;
          if (matchup.answers?.has(oldSocketId)) {
            const ans = matchup.answers.get(oldSocketId);
            matchup.answers.delete(oldSocketId);
            matchup.answers.set(socket.id, ans);
          }
          if (matchup.votes?.has(oldSocketId)) {
            const v = matchup.votes.get(oldSocketId);
            matchup.votes.delete(oldSocketId);
            matchup.votes.set(socket.id, v);
          }
          if (matchup.anonMap) {
            for (const [anonId, realId] of matchup.anonMap) {
              if (realId === oldSocketId) matchup.anonMap.set(anonId, socket.id);
            }
          }
        }
      }

      // Update token/stable maps
      stableToSocket.set(stableId, socket.id);
      socketToStable.delete(oldSocketId);
      socketToStable.set(socket.id, stableId);
      playerTokens.delete(token);

      // Issue new token
      const newToken = generateId(20);
      playerTokens.set(newToken, { roomCode, stableId });

      // Cancel empty-room grace timer if it was running
      if (emptyRoomTimers.has(roomCode)) {
        clearTimeout(emptyRoomTimers.get(roomCode));
        emptyRoomTimers.delete(roomCode);
      }

      socket.join(roomCode);
      socket.data.roomCode = roomCode;

      console.log(`[room] ${roomCode} player ${player.name} reconnected (${oldSocketId} → ${socket.id})`);
      ack?.({ ok: true, token: newToken, ...publicSnapshot(roomCode, socket.id) });
      broadcast(io, roomCode);

      // If phase can advance early after reconnect (e.g. everyone answered), trigger
      if (room.phase === "answering" && room.gameMode === "classic") {
        const connected = connectedPlayers(room);
        if (room.answers.size >= connected.length) {
          clearRoomTimer(room);
          startClassicVotingPhase(io, roomCode);
        }
      } else if (room.phase === "answering" && room.gameMode === "quiplash") {
        if (checkQuiplashAllAnswered(room)) {
          clearRoomTimer(room);
          startMatchupVoting(io, roomCode);
        }
      } else if (room.phase === "voting") {
        const connected = connectedPlayers(room);
        if (room.gameMode === "classic") {
          if (room.votes.size >= connected.length) {
            clearRoomTimer(room);
            resolveClassicVoting(io, roomCode);
          }
        } else {
          const matchup = room.matchups?.[room.currentMatchupIndex];
          if (matchup && matchup.votes.size >= connected.length) {
            clearRoomTimer(room);
            resolveMatchupVoting(io, roomCode);
          }
        }
      }
    });

    // ── room:pause ───────────────────────────────────────────────────────────
    socket.on("room:pause", ({ roomCode } = {}) => {
      const code = String(roomCode || "").trim().toUpperCase();
      const room = rooms.get(code);
      if (!room || socket.id !== room.hostId) return;
      if (room.phase === "lobby" || room.phase === "gameOver") return;
      room.paused = true;
      broadcast(io, code);
    });

    // ── room:resume ──────────────────────────────────────────────────────────
    socket.on("room:resume", ({ roomCode } = {}) => {
      const code = String(roomCode || "").trim().toUpperCase();
      const room = rooms.get(code);
      if (!room || socket.id !== room.hostId) return;
      room.paused = false;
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

      const stillConnected = Array.from(room.players.values()).filter((p) => p.connected);

      if (stillConnected.length === 0) {
        clearRoomTimer(room);
        const t = setTimeout(() => {
          if (rooms.has(roomCode)) {
            rooms.delete(roomCode);
            emptyRoomTimers.delete(roomCode);
            console.log(`[room] deleted ${roomCode} (empty after grace period)`);
          }
        }, 30_000);
        emptyRoomTimers.set(roomCode, t);
        console.log(`[room] ${roomCode} empty — grace period started`);
        return;
      }

      if (wasHost) {
        const nextHost = Array.from(room.players.entries()).find(([, p]) => p.connected);
        if (nextHost) {
          room.hostId = nextHost[0];
          console.log(`[room] ${roomCode} new host: ${nextHost[1].name}`);
        }
      }

      broadcast(io, roomCode);

      // End game if insufficient players remain mid-game
      if (
        stillConnected.length < MIN_PLAYERS &&
        room.phase !== "lobby" &&
        room.phase !== "gameOver"
      ) {
        clearRoomTimer(room);
        room.paused = false;
        room.phase = "gameOver";
        room.finalScores = Array.from(room.players.values())
          .sort((a, b) => b.score - a.score)
          .map((p) => ({ name: p.name, score: p.score }));
        broadcast(io, roomCode);
        return;
      }

      // Try to advance if remaining players have all acted
      if (room.phase === "answering") {
        if (room.gameMode === "classic") {
          const connected = connectedPlayers(room);
          if (room.answers.size >= connected.length) {
            clearRoomTimer(room);
            startClassicVotingPhase(io, roomCode);
          }
        } else {
          if (checkQuiplashAllAnswered(room)) {
            clearRoomTimer(room);
            startMatchupVoting(io, roomCode);
          }
        }
      } else if (room.phase === "voting") {
        const connected = connectedPlayers(room);
        if (room.gameMode === "classic") {
          if (room.votes.size >= connected.length) {
            clearRoomTimer(room);
            resolveClassicVoting(io, roomCode);
          }
        } else {
          const matchup = room.matchups?.[room.currentMatchupIndex];
          if (matchup && matchup.votes.size >= connected.length) {
            clearRoomTimer(room);
            resolveMatchupVoting(io, roomCode);
          }
        }
      }
    });
  });
}

module.exports = { createGameHandlers };

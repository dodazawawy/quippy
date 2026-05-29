const form = document.getElementById("join-form");
const message = document.getElementById("message");
const nameInput = document.getElementById("name");
const roomInput = document.getElementById("room");
const createBtn = document.getElementById("create-btn");
const lobby = document.getElementById("lobby");
const lobbyRoomCode = document.getElementById("lobby-room-code");
const playerList = document.getElementById("player-list");
const card = document.querySelector(".card");
const hostControls = document.getElementById("host-controls");
const startGameBtn = document.getElementById("start-game-btn");
const roomPhase = document.getElementById("room-phase");

const socket = io();
let currentRoomCode = null;
let hostId = null;

// --- Background canvas (simple animated “party” blobs) ---
const bgCanvas = document.getElementById("bg-canvas");
const bgCtx = bgCanvas?.getContext("2d");

function resizeBackgroundCanvas() {
  if (!bgCanvas) return;
  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  bgCanvas.width = Math.floor(window.innerWidth * dpr);
  bgCanvas.height = Math.floor(window.innerHeight * dpr);
  bgCanvas.style.width = "100%";
  bgCanvas.style.height = "100%";
  if (bgCtx) bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resizeBackgroundCanvas();
window.addEventListener("resize", resizeBackgroundCanvas);
window.addEventListener("resize", () => {
  confetti = makeConfettiPieces();
  doodles = makeDoodles();
});

const blobs = [
  { x: 120, y: 120, r: 150, vx: 0.18, vy: 0.12, c: "rgba(255,77,216,0.18)" },
  { x: 520, y: 180, r: 180, vx: -0.14, vy: 0.16, c: "rgba(77,215,255,0.16)" },
  { x: 260, y: 520, r: 220, vx: 0.12, vy: -0.15, c: "rgba(124,92,255,0.16)" },
  { x: 820, y: 560, r: 170, vx: -0.16, vy: -0.11, c: "rgba(251,191,36,0.10)" },
];

let pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
window.addEventListener("pointermove", (e) => {
  pointer = { x: e.clientX, y: e.clientY };
});

function makeConfettiPieces() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const colors = ["#ff4dd8", "#4dd7ff", "#fbbf24", "#7c5cff", "#22c55e"];
  return Array.from({ length: 48 }, (_, i) => ({
    x: Math.random() * w,
    y: Math.random() * h,
    size: 5 + (i % 6),
    speed: 0.35 + (i % 7) * 0.05,
    drift: 0.6 + (i % 5) * 0.12,
    rot: (i % 12) * 0.3,
    color: colors[i % colors.length],
  }));
}

let confetti = makeConfettiPieces();

function makeDoodles() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const colors = ["#ff4dd8", "#4dd7ff", "#fbbf24", "#7c5cff", "#22c55e"];

  return Array.from({ length: 9 }, (_, i) => {
    const baseX = Math.random() * w;
    const baseY = Math.random() * h;
    const width = 220 + Math.random() * 260;
    const height = 38 + Math.random() * 34;
    const speed = 0.12 + Math.random() * 0.12;
    const driftY = 0.05 + Math.random() * 0.08;
    const driftX = (Math.random() - 0.5) * (0.16 + Math.random() * 0.18);

    // Control points as normalized positions across the squiggle.
    const knots = Array.from({ length: 6 }, (__, k) => ({
      t: k / 5,
      phase: Math.random() * Math.PI * 2,
      amp: 0.6 + Math.random() * 0.6,
    }));

    return {
      x: baseX,
      y: baseY,
      width,
      height,
      speed,
      driftY,
      driftX,
      color: colors[i % colors.length],
      knots,
      seed: Math.random() * 1000,
      vx: (Math.random() < 0.5 ? -1 : 1) * (0.22 + Math.random() * 0.22),
      vy: (Math.random() < 0.5 ? -1 : 1) * (0.18 + Math.random() * 0.18),
    };
  });
}

let doodles = makeDoodles();

function drawBackground(timeMs) {
  if (!bgCtx || !bgCanvas) return;

  const w = window.innerWidth;
  const h = window.innerHeight;
  bgCtx.clearRect(0, 0, w, h);

  // Base gradient (matches CSS direction-ish)
  const g = bgCtx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#1b1145");
  g.addColorStop(1, "#2a1b6a");
  bgCtx.fillStyle = g;
  bgCtx.fillRect(0, 0, w, h);

  // Soft blobs
  const px = pointer.x / Math.max(1, w) - 0.5;
  const py = pointer.y / Math.max(1, h) - 0.5;

  for (const b of blobs) {
    b.x += b.vx;
    b.y += b.vy;
    if (b.x < -b.r) b.x = w + b.r;
    if (b.x > w + b.r) b.x = -b.r;
    if (b.y < -b.r) b.y = h + b.r;
    if (b.y > h + b.r) b.y = -b.r;

    const ox = px * 18;
    const oy = py * 18;
    const radial = bgCtx.createRadialGradient(
      b.x + ox,
      b.y + oy,
      0,
      b.x + ox,
      b.y + oy,
      b.r
    );
    radial.addColorStop(0, b.c);
    radial.addColorStop(1, "rgba(0,0,0,0)");
    bgCtx.fillStyle = radial;
    bgCtx.beginPath();
    bgCtx.arc(b.x + ox, b.y + oy, b.r, 0, Math.PI * 2);
    bgCtx.fill();
  }

  // Background doodles (subtle, behind confetti)
  bgCtx.save();
  bgCtx.globalCompositeOperation = "overlay";
  bgCtx.globalAlpha = 0.35;

  for (const s of doodles) {
    s.x += s.vx + Math.sin(timeMs / 1500 + s.seed) * s.speed;
    s.y += s.vy + Math.cos(timeMs / 1800 + s.seed) * 0.04;

    const halfW = s.width / 2;
    const pad = 40;

    if (s.x - halfW < -pad) {
      s.x = -pad + halfW;
      s.vx *= -1;
    } else if (s.x + halfW > w + pad) {
      s.x = w + pad - halfW;
      s.vx *= -1;
    }

    if (s.y - s.height < -pad) {
      s.y = -pad + s.height;
      s.vy *= -1;
    } else if (s.y + s.height > h + pad) {
      s.y = h + pad - s.height;
      s.vy *= -1;
    }

    const t = timeMs / 1000;
    const x0 = s.x - s.width / 2;
    const y0 = s.y;

    bgCtx.lineWidth = 7;
    bgCtx.lineCap = "round";
    bgCtx.lineJoin = "round";
    bgCtx.strokeStyle = s.color;

    bgCtx.beginPath();
    for (let i = 0; i < s.knots.length; i += 1) {
      const k = s.knots[i];
      const x = x0 + k.t * s.width;
      const wave =
        Math.sin(t * 1.2 + k.phase) * (s.height * 0.55) * k.amp +
        Math.sin(t * 0.7 + k.phase * 1.7) * (s.height * 0.25);
      const y = y0 + wave;

      if (i === 0) {
        bgCtx.moveTo(x, y);
      } else {
        // Midpoint smoothing: actually changes curvature/length over time.
        const prev = s.knots[i - 1];
        const px = x0 + prev.t * s.width;
        const pwave =
          Math.sin(t * 1.2 + prev.phase) * (s.height * 0.55) * prev.amp +
          Math.sin(t * 0.7 + prev.phase * 1.7) * (s.height * 0.25);
        const py = y0 + pwave;

        const mx = (px + x) / 2;
        const my = (py + y) / 2;
        bgCtx.quadraticCurveTo(px, py, mx, my);
      }
    }
    bgCtx.stroke();
  }
  bgCtx.restore();

  // Confetti drift (simple shapes)
  bgCtx.save();
  bgCtx.globalAlpha = 0.55;
  for (const p of confetti) {
    p.y += p.speed;
    if (p.y > h + 20) p.y = -20;
    const sway = Math.sin(timeMs / 700 + p.x * 0.01) * p.drift;
    const x = (p.x + sway + w) % w;

    bgCtx.save();
    bgCtx.translate(x, p.y);
    bgCtx.rotate(Math.sin(timeMs / 900 + p.rot) * 0.6);
    bgCtx.fillStyle = p.color;
    bgCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.55);
    bgCtx.restore();
  }
  bgCtx.restore();

  // A tiny bit of grain to reduce “computer perfect”
  const grainCount = Math.floor((w * h) / 18000);
  bgCtx.fillStyle = "rgba(255,255,255,0.05)";
  for (let i = 0; i < grainCount; i += 1) {
    const x = (Math.sin(i * 999 + timeMs / 900) * 0.5 + 0.5) * w;
    const y = (Math.cos(i * 777 + timeMs / 800) * 0.5 + 0.5) * h;
    bgCtx.fillRect(x, y, 1, 1);
  }

  requestAnimationFrame(drawBackground);
}

requestAnimationFrame(drawBackground);

socket.on("connect", () => {
  console.log("[socket] connected", socket.id);
});

socket.on("disconnect", (reason) => {
  console.log("[socket] disconnected", reason);
});

socket.on("connect_error", (err) => {
  console.log("[socket] connect_error", err.message);
});

function normalizeRoomCode(value) {
  return value.trim().toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
}

function setLobbyVisible(visible) {
  lobby.classList.toggle("hidden", !visible);
  form.classList.toggle("hidden", visible);
  card?.classList.toggle("in-lobby", visible);
}

function playJoinAnimation() {
  if (!card) return;
  card.classList.remove("is-joining");
  // Force reflow so the animation restarts.
  // eslint-disable-next-line no-unused-expressions
  card.offsetHeight;
  card.classList.add("is-joining");
  window.setTimeout(() => card.classList.remove("is-joining"), 700);

  lobby.classList.remove("enter");
  // eslint-disable-next-line no-unused-expressions
  lobby.offsetHeight;
  lobby.classList.add("enter");
}

function renderPlayers(players) {
  playerList.innerHTML = "";

  for (const player of players) {
    const li = document.createElement("li");
    li.className = "player";

    const nameEl = document.createElement("span");
    nameEl.className = "player-name";
    nameEl.textContent = player.name;

    li.appendChild(nameEl);

    if (player.isHost) {
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = "HOST";
      li.appendChild(badge);
    }

    playerList.appendChild(li);
  }
}

function setRoomUiFromUpdate(update) {
  hostId = update?.hostId || hostId;

  if (typeof update?.state?.phase === "string") {
    roomPhase.textContent = `Phase: ${update.state.phase}`;
  } else {
    roomPhase.textContent = "";
  }

  const isHost = hostId && socket.id && hostId === socket.id;
  hostControls.classList.toggle("hidden", !isHost);
  startGameBtn.disabled = Boolean(update?.state?.started) || !isHost;
}

roomInput.addEventListener("input", () => {
  const normalized = normalizeRoomCode(roomInput.value);
  if (roomInput.value !== normalized) roomInput.value = normalized;
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const playerName = nameInput.value.trim();
  const roomCode = normalizeRoomCode(roomInput.value);

  if (!playerName) {
    message.textContent = "Please enter a username.";
    nameInput.focus();
    return;
  }

  if (roomCode.length !== 4) {
    message.textContent = "Room code must be 4 letters.";
    roomInput.focus();
    return;
  }

  message.textContent = `Joining room ${roomCode}...`;

  socket.emit("room:join", { name: playerName, roomCode }, (response) => {
    if (!response?.ok) {
      message.textContent = response?.error || "Could not join room.";
      return;
    }

    currentRoomCode = response.roomCode;
    hostId = response.hostId;
    lobbyRoomCode.textContent = currentRoomCode;
    renderPlayers(response.players || []);
    setRoomUiFromUpdate(response);
    setLobbyVisible(true);
    playJoinAnimation();
    message.textContent = "";
  });
});

createBtn.addEventListener("click", () => {
  const playerName = nameInput.value.trim();
  if (!playerName) {
    message.textContent = "Please enter a username.";
    nameInput.focus();
    return;
  }

  message.textContent = "Creating room...";

  socket.emit("room:create", { name: playerName }, (response) => {
    if (!response?.ok) {
      message.textContent = response?.error || "Could not create room.";
      return;
    }

    currentRoomCode = response.roomCode;
    hostId = response.hostId;
    lobbyRoomCode.textContent = currentRoomCode;
    renderPlayers(response.players || []);
    setRoomUiFromUpdate(response);
    setLobbyVisible(true);
    playJoinAnimation();
    message.textContent = "";
    roomInput.value = currentRoomCode;
  });
});

startGameBtn.addEventListener("click", () => {
  if (!currentRoomCode) return;
  message.textContent = "Starting game...";

  socket.emit("room:start", { roomCode: currentRoomCode }, (response) => {
    if (!response?.ok) {
      message.textContent = response?.error || "Could not start game.";
      return;
    }
    setRoomUiFromUpdate(response);
    message.textContent = "";
  });
});

socket.on("room:update", (payload) => {
  if (!payload?.roomCode) return;
  if (payload.roomCode !== currentRoomCode) return;
  renderPlayers(payload.players || []);
  setRoomUiFromUpdate(payload);
});

// Back-compat (in case the server is still sending the Phase 3 event name)
socket.on("room:players", (payload) => {
  if (!payload?.roomCode) return;
  if (payload.roomCode !== currentRoomCode) return;
  renderPlayers(payload.players || []);
  setRoomUiFromUpdate({
    roomCode: payload.roomCode,
    hostId: payload.hostId,
    players: payload.players,
    state: { phase: "lobby", started: false },
  });
});

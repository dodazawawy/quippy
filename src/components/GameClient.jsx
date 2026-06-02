"use client";
import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { playCountdown, playGameStart, playTick } from "../lib/sounds";

function ConfettiBurst() {
  const colors = ["#ff4dd8", "#4dd7ff", "#fbbf24", "#7c5cff", "#22c55e", "#f97316"];
  const pieces = useMemo(() => Array.from({ length: 60 }, (_, i) => ({
    id: i,
    color: colors[i % colors.length],
    tx: `${(Math.random() - 0.5) * 520}px`,
    ty: `${-(80 + Math.random() * 320)}px`,
    tr: `${(Math.random() - 0.5) * 720}deg`,
    delay: `${Math.random() * 0.45}s`,
    size: 6 + Math.floor(Math.random() * 9),
  })), []);
  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {pieces.map((p) => (
        <div key={p.id} style={{
          position: "absolute",
          left: `calc(50% - ${p.size / 2}px)`,
          top: "50%",
          width: p.size,
          height: p.size * 0.6,
          background: p.color,
          "--tx": p.tx, "--ty": p.ty, "--tr": p.tr,
          animation: `confetti-fly 1.3s ${p.delay} ease-out both`,
        }} />
      ))}
    </div>
  );
}
import { getSocket } from "../lib/socket";

function LobbySidebar({ players, socketId }) {
  const prevIdsRef = useRef(new Set());
  const newIds = new Set();
  for (const p of players) {
    if (!prevIdsRef.current.has(p.id)) newIds.add(p.id);
  }
  useEffect(() => {
    prevIdsRef.current = new Set(players.map((p) => p.id));
  });

  return (
    <div
      className="bg-paper border-4 border-ink rounded-[18px] shadow-[10px_10px_0_rgba(0,0,0,0.55)] card-grain animate-floaty animate-card-warp overflow-hidden
        w-full px-4 py-3
        sm:w-[190px] sm:shrink-0 sm:pt-4 sm:pb-5"
      style={{ rotate: "0.3deg", animationDelay: "0.15s" }}
    >
      <div>
        <h3 className="font-bungee text-sm text-ink/60 mb-2 sm:mb-3 tracking-wide">
          Players <span className="text-ink/40">{players.length}/16</span>
        </h3>

        {/* Mobile: compact horizontal chips */}
        <div className="flex flex-wrap gap-1.5 sm:hidden">
          {players.map((p) => (
            <span
              key={p.id}
              className={[
                "font-fredoka font-bold text-xs px-2.5 py-1 rounded-full border-2 border-ink/50 bg-white/60 flex items-center gap-1",
                newIds.has(p.id) ? "animate-player-join" : "",
              ].join(" ")}
            >
              {p.name}
              {!p.connected && <span className="text-[10px] text-ink/40">(away)</span>}
              {p.isHost && <span className="badge-host text-[10px]">HOST</span>}
              {p.id === socketId && !p.isHost && <span className="badge-you text-[10px]">YOU</span>}
            </span>
          ))}
          {players.length < 2 && (
            <span className="font-fredoka font-semibold text-xs text-ink/40 blink">Waiting for player...</span>
          )}
        </div>

        {/* Desktop: vertical list */}
        <ul className="hidden sm:grid gap-1.5 p-0 pr-1 pb-1 list-none">
          {players.map((p) => (
            <li
              key={p.id}
              className={["player-row py-1.5 px-3 text-xs min-w-0 overflow-hidden", newIds.has(p.id) ? "animate-player-join" : ""].join(" ")}
            >
              <span className="font-fredoka font-bold text-sm text-ink flex-1 truncate min-w-0">
                {p.name}
                {!p.connected && <span className="ml-1 text-xs font-normal text-ink/40">(away)</span>}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                {p.isHost && <span className="badge-host">HOST</span>}
                {p.id === socketId && !p.isHost && <span className="badge-you">YOU</span>}
              </div>
            </li>
          ))}
          {Array.from({ length: Math.max(0, 2 - players.length) }).map((_, i) => (
            <li key={`empty-${i}`} className="player-row py-1.5 px-3 justify-center opacity-40">
              <span className="font-fredoka font-semibold text-xs text-ink blink">Waiting...</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
import BackgroundCanvas from "./BackgroundCanvas";
import Card from "./Card";
import Timer from "./Timer";
import LeaveButton from "./LeaveButton";
import SettingsButton from "./SettingsButton";
import { getSettings, onSettingsChange } from "../lib/audioSettings";
import LandingScreen from "./phases/LandingScreen";
import LobbyScreen from "./phases/LobbyScreen";
import AnsweringScreen from "./phases/AnsweringScreen";
import QuiplashAnsweringScreen from "./phases/QuiplashAnsweringScreen";
import VotingScreen from "./phases/VotingScreen";
import ResultsScreen from "./phases/ResultsScreen";
import RoundSummaryScreen from "./phases/RoundSummaryScreen";
import GameOverScreen from "./phases/GameOverScreen";

const SESSION_TOKEN_KEY = "quippy_session_token";

export default function GameClient() {
  const [socketId, setSocketId] = useState(null);
  const [connected, setConnected] = useState(false);
  const [roomState, setRoomState] = useState(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null); // { message, id }
  const [countdown, setCountdown] = useState(null); // 3 | 2 | 1 | null
  const [showBurst, setShowBurst] = useState(false);
  const socketRef = useRef(null);
  const prevPlayersRef = useRef([]);
  const prevPhaseRef = useRef(null);
  const prevCountdownRef = useRef(null);
  const toastTimerRef = useRef(null);
  const countdownTimerRef = useRef(null);
  const burstTimerRef = useRef(null);
  const musicRef = useRef(null);

  // Background music — switches track based on whether in a room
  useEffect(() => {
    const track = roomState === null ? "/music/wild-deal.mp3" : "/music/jackpot-fracture.mp3";
    const current = musicRef.current;
    if (current && current._track === track) return;

    if (current) { current.pause(); current.src = ""; }

    const audio = new Audio(track);
    audio._track = track;
    audio.loop = true;

    const play = () => {
      const { musicVol, muted } = getSettings();
      audio.volume = muted ? 0 : musicVol;
      if (!muted) audio.play().catch(() => {});
    };
    play();
    // Retry on first interaction if autoplay was blocked
    document.addEventListener("click", play, { once: true });
    document.addEventListener("touchstart", play, { once: true });

    musicRef.current = audio;
    return () => { audio.pause(); audio.src = ""; };
  }, [roomState === null]);

  // Sync music volume when settings change
  useEffect(() => {
    return onSettingsChange(({ musicVol, muted }) => {
      const audio = musicRef.current;
      if (!audio) return;
      audio.volume = muted ? 0 : musicVol;
      // Start playback if unmuting and audio hasn't started yet
      if (!muted && audio.paused) audio.play().catch(() => {});
    });
  }, []);

  // Confetti burst on join/create
  useEffect(() => {
    if (roomState?.roomCode) {
      setShowBurst(true);
      clearTimeout(burstTimerRef.current);
      burstTimerRef.current = setTimeout(() => setShowBurst(false), 2000);
    }
  }, [roomState?.roomCode]);

  // Countdown sounds (3-2-1) + game start fanfare
  useEffect(() => {
    if (countdown !== null) {
      playCountdown(countdown);
    } else if (prevCountdownRef.current !== null) {
      playGameStart();
    }
    prevCountdownRef.current = countdown;
  }, [countdown]);

  // Timer tick for last 10 seconds
  useEffect(() => {
    const t = roomState?.timeLeft;
    const phase = roomState?.phase;
    if (t > 0 && t <= 10 && (phase === "answering" || phase === "voting")) {
      playTick(t <= 3);
    }
  }, [roomState?.timeLeft]);

  const widePhases = ["answering", "voting", "results", "roundSummary", "gameOver"];
  const isWide = roomState && widePhases.includes(roomState.phase);

  // Save reconnect token to sessionStorage
  function saveToken(token) {
    if (token && typeof sessionStorage !== "undefined") {
      sessionStorage.setItem(SESSION_TOKEN_KEY, token);
    }
  }
  function clearToken() {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem(SESSION_TOKEN_KEY);
    }
  }
  function getToken() {
    if (typeof sessionStorage === "undefined") return null;
    return sessionStorage.getItem(SESSION_TOKEN_KEY) || null;
  }

  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;

    function onConnect() {
      setSocketId(socket.id);
      setConnected(true);

      // Attempt to reconnect with stored session token
      const token = getToken();
      if (token) {
        socket.emit("room:reconnect", { token }, (res) => {
          if (res?.ok) {
            saveToken(res.token);
            prevPlayersRef.current = res.players || [];
            prevPhaseRef.current = res.phase;
            setRoomState(res);
            setError("");
          } else {
            // Token invalid/expired — clear it, let user re-join
            clearToken();
          }
        });
      }
    }

    function onDisconnect() {
      setConnected(false);
    }

    function onRoomUpdate(snapshot) {
      const prev = prevPlayersRef.current;
      const next = snapshot.players || [];

      // Detect player leave (connected → false) or new join
      const prevMap = new Map(prev.map((p) => [p.id, p]));
      let msg = null;
      for (const p of next) {
        const was = prevMap.get(p.id);
        const myId = socketRef.current?.id;
        if (!was && snapshot.phase === "lobby" && myId && p.id !== myId) {
          msg = `${p.name} joined!`;
        } else if (was && was.connected && !p.connected) {
          msg = `${p.name} left the game`;
        }
      }
      if (msg) {
        clearTimeout(toastTimerRef.current);
        setToast({ message: msg, id: Date.now() });
        toastTimerRef.current = setTimeout(() => setToast(null), 3000);
      }

      // Detect lobby → answering transition for 3-2-1 countdown
      const wasLobby = prevPhaseRef.current === "lobby";
      const nowAnswering = snapshot.phase === "answering";
      if (wasLobby && nowAnswering) {
        let n = 3;
        setCountdown(n);
        clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = setInterval(() => {
          n -= 1;
          if (n <= 0) {
            clearInterval(countdownTimerRef.current);
            setCountdown(null);
          } else {
            setCountdown(n);
          }
        }, 900);
      }
      prevPhaseRef.current = snapshot.phase;

      prevPlayersRef.current = next;
      setRoomState(snapshot);
      setError("");
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("room:update", onRoomUpdate);

    if (socket.connected) {
      setSocketId(socket.id);
      setConnected(true);
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("room:update", onRoomUpdate);
    };
  }, []);

  const handleJoin = useCallback((name, roomCode) => {
    if (!name) { setError("Please enter a username."); return; }
    if (roomCode.length !== 4) { setError("Room code must be 4 letters."); return; }
    setError("");
    socketRef.current?.emit("room:join", { name, roomCode }, (res) => {
      if (!res?.ok) { setError(res?.error || "Could not join room."); return; }
      saveToken(res.token);
      // Seed so first room:update doesn't toast all existing players as "new"
      prevPlayersRef.current = res.players || [];
      prevPhaseRef.current = res.phase;
      setRoomState(res);
    });
  }, []);

  const handleCreate = useCallback((name) => {
    if (!name) { setError("Please enter a username."); return; }
    setError("");
    socketRef.current?.emit("room:create", { name }, (res) => {
      if (!res?.ok) { setError(res?.error || "Could not create room."); return; }
      saveToken(res.token);
      prevPlayersRef.current = res.players || [];
      prevPhaseRef.current = res.phase;
      setRoomState(res);
    });
  }, []);

  const handleConfigure = useCallback((config) => {
    if (!roomState?.roomCode) return;
    socketRef.current?.emit("room:configure", { roomCode: roomState.roomCode, config }, (res) => {
      if (!res?.ok) setError(res?.error || "Could not update settings.");
      else setRoomState(res);
    });
  }, [roomState?.roomCode]);

  const handleStart = useCallback(() => {
    if (!roomState?.roomCode) return;
    socketRef.current?.emit("room:start", { roomCode: roomState.roomCode }, (res) => {
      if (!res?.ok) setError(res?.error || "Could not start game.");
    });
  }, [roomState?.roomCode]);

  const handleAnswer = useCallback((answer, onSuccess) => {
    if (!roomState?.roomCode) return;
    socketRef.current?.emit("game:answer", { roomCode: roomState.roomCode, answer }, (res) => {
      if (!res?.ok) { setError(res?.error || "Could not submit answer."); return; }
      onSuccess?.();
    });
  }, [roomState?.roomCode]);

  const handleVote = useCallback((optionId, onSuccess) => {
    if (!roomState?.roomCode) return;
    socketRef.current?.emit("game:vote", { roomCode: roomState.roomCode, optionId }, (res) => {
      if (!res?.ok) { setError(res?.error || "Could not submit vote."); return; }
      onSuccess?.();
    });
  }, [roomState?.roomCode]);

  const handleRestart = useCallback(() => {
    if (!roomState?.roomCode) return;
    socketRef.current?.emit("room:restart", { roomCode: roomState.roomCode }, (res) => {
      if (!res?.ok) setError(res?.error || "Could not restart.");
    });
  }, [roomState?.roomCode]);

  const handleLeave = useCallback(() => {
    clearToken();
    setRoomState(null);
    setError("");
    socketRef.current?.disconnect();
    setTimeout(() => socketRef.current?.connect(), 100);
  }, []);

  const handlePause = useCallback(() => {
    if (!roomState?.roomCode) return;
    socketRef.current?.emit("room:pause", { roomCode: roomState.roomCode });
  }, [roomState?.roomCode]);

  const handleResume = useCallback(() => {
    if (!roomState?.roomCode) return;
    socketRef.current?.emit("room:resume", { roomCode: roomState.roomCode });
  }, [roomState?.roomCode]);

  function renderPhase() {
    if (!roomState) {
      return <LandingScreen onJoin={handleJoin} onCreate={handleCreate} error={error} />;
    }

    const phase = roomState.phase;
    const isQuiplash = roomState.gameMode === "quiplash";

    if (phase === "lobby") {
      return (
        <LobbyScreen
          state={roomState}
          socketId={socketId}
          onStart={handleStart}
          onConfigure={handleConfigure}
          onLeave={handleLeave}
          error={error}
        />
      );
    }

    if (phase === "answering") {
      if (isQuiplash) {
        return (
          <QuiplashAnsweringScreen
            key={roomState.round}
            state={roomState}
            socketId={socketId}
            onSubmit={handleAnswer}
            onPause={handlePause}
            onResume={handleResume}
          />
        );
      }
      return (
        <AnsweringScreen
          key={roomState.prompt}
          state={roomState}
          socketId={socketId}
          onSubmit={handleAnswer}
          onPause={handlePause}
          onResume={handleResume}
        />
      );
    }

    if (phase === "voting") {
      return (
        <VotingScreen
          key={isQuiplash ? `${roomState.round}-${roomState.currentMatchup}` : roomState.votePrompt}
          state={roomState}
          socketId={socketId}
          onVote={handleVote}
          onPause={handlePause}
          onResume={handleResume}
        />
      );
    }

    if (phase === "results") {
      return (
        <ResultsScreen
          key={isQuiplash ? `${roomState.round}-${roomState.currentMatchup}` : roomState.votePrompt}
          state={roomState}
          onPause={handlePause}
          onResume={handleResume}
        />
      );
    }

    if (phase === "roundSummary") {
      return <RoundSummaryScreen state={roomState} socketId={socketId} onPause={handlePause} onResume={handleResume} />;
    }

    if (phase === "gameOver") {
      return (
        <GameOverScreen
          state={roomState}
          socketId={socketId}
          onRestart={handleRestart}
          onLeave={handleLeave}
        />
      );
    }

    return (
      <div className="text-center py-8">
        <p className="font-bold text-ink/60">Phase: {phase}</p>
        <p className="text-ink/40 text-sm mt-1">Waiting...</p>
      </div>
    );
  }

  const timedPhases = ["answering", "voting", "results", "roundSummary"];
  const showTimer = roomState && timedPhases.includes(roomState.phase);
  const showOutsideLeave = roomState && !["lobby", "gameOver"].includes(roomState.phase);
  const timerTotal = roomState?.phase === "answering"
    ? (roomState.answerTimerTotal ?? 60)
    : roomState?.phase === "voting"
    ? (roomState.votingTimerTotal ?? 30)
    : 8;

  return (
    <>
      {/* Global SVG filter defs — must come before Card so url(#wobble-card) resolves */}
      <svg style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }} aria-hidden="true">
        <defs>
          <filter id="wobble-card" x="-3%" y="-3%" width="106%" height="106%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="1" seed="3" stitchTiles="stitch" result="noise">
              <animate attributeName="baseFrequency" dur="5s" values="0.004;0.01;0.004" repeatCount="indefinite" />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G">
              <animate attributeName="scale" dur="4s" values="0;3;0" repeatCount="indefinite" />
            </feDisplacementMap>
          </filter>
        </defs>
      </svg>

      <BackgroundCanvas />
      {showBurst && <ConfettiBurst />}
      <SettingsButton />

      {/* Host pause/resume — fixed bottom-center, only in-game */}
      {roomState?.hostId === socketId && roomState?.phase && roomState.phase !== "lobby" && roomState.phase !== "gameOver" && (
        <button
          onClick={roomState.paused ? handleResume : handlePause}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 font-bungee text-sm px-6 py-2.5 rounded-full border-4 border-ink bg-ink text-paper shadow-[0_6px_0_rgba(0,0,0,0.5)] hover:bg-ink/80 active:translate-y-1 transition-transform select-none"
        >
          {roomState.paused ? "RESUME" : "PAUSE"}
        </button>
      )}

      {!connected && (
        <div
          className="fixed top-3 left-1/2 -translate-x-1/2 z-50 bg-red-600 text-white text-sm font-bungee px-5 py-2.5 rounded-full border-4 border-red-900 shadow-[0_4px_0_rgba(0,0,0,0.4)] blink tracking-wide"
          style={{ filter: "url(#wobble-text)" }}
        >
          RECONNECTING...
        </div>
      )}

      {toast && (
        <div key={toast.id} className="toast-pill">
          {toast.message}
        </div>
      )}

      {/* Fullscreen pause overlay — sits BELOW the card content (z-30 < z-50) */}
      {roomState?.paused && (
        <div className="fixed inset-0 z-30 flex items-center justify-center pointer-events-none bg-black/30">
          <span
            className="font-bungee-inline text-[18vw] leading-none text-quippy-yellow arcade-title animate-stamp"
            style={{ WebkitTextStroke: "6px #0b0b12", textShadow: "10px 10px 0 rgba(0,0,0,0.5)", filter: "url(#wobble-text)" }}
          >
            PAUSED
          </span>
        </div>
      )}

      {/* 3-2-1 countdown overlay */}
      {countdown !== null && (
        <div className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none bg-black/75">
          <span
            key={countdown}
            className="font-bungee-inline text-[22vw] leading-none text-quippy-yellow arcade-title animate-stamp"
            style={{ WebkitTextStroke: "6px #0b0b12", textShadow: "10px 10px 0 rgba(0,0,0,0.5)", filter: "url(#wobble-text)" }}
          >
            {countdown}
          </span>
        </div>
      )}

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-6 gap-4">
        {roomState?.phase === "lobby" ? (
          <div className="flex flex-col sm:flex-row sm:items-start gap-4 w-full" style={{ maxWidth: "740px" }}>
            <LobbySidebar players={roomState.players || []} socketId={socketId} />
            <Card className="w-full sm:flex-1 sm:min-w-0">{renderPhase()}</Card>
          </div>
        ) : (
          <>
            {/* Outside-card timer */}
            {showTimer && !countdown && (
              <Timer seconds={roomState.timeLeft ?? timerTotal} total={timerTotal} />
            )}
            <Card wide={isWide}>
              {renderPhase()}
            </Card>
          </>
        )}
      </div>

      {/* Leave button outside card, fixed bottom-right in a pill card */}
      {showOutsideLeave && (
        <div className="fixed bottom-5 right-5 z-30 bg-paper border-4 border-ink rounded-full px-4 py-2 shadow-[5px_5px_0_rgba(0,0,0,0.45)] rotate-[0.4deg] animate-floaty" style={{ animationDelay: "0.6s" }}>
          <LeaveButton onLeave={handleLeave} />
        </div>
      )}
    </>
  );
}

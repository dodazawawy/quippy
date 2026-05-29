"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { getSocket } from "../lib/socket";
import BackgroundCanvas from "./BackgroundCanvas";
import Card from "./Card";
import LandingScreen from "./phases/LandingScreen";
import LobbyScreen from "./phases/LobbyScreen";
import AnsweringScreen from "./phases/AnsweringScreen";
import VotingScreen from "./phases/VotingScreen";
import ResultsScreen from "./phases/ResultsScreen";
import RoundSummaryScreen from "./phases/RoundSummaryScreen";
import GameOverScreen from "./phases/GameOverScreen";

export default function GameClient() {
  const [socketId, setSocketId] = useState(null);
  const [connected, setConnected] = useState(false);
  const [roomState, setRoomState] = useState(null); // full public snapshot from server
  const [error, setError] = useState("");
  const socketRef = useRef(null);

  // Phases that need a wider card
  const widePhases = ["answering", "voting", "results", "roundSummary", "gameOver"];
  const isWide = roomState && widePhases.includes(roomState.phase);

  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;

    function onConnect() {
      setSocketId(socket.id);
      setConnected(true);
    }

    function onDisconnect() {
      setConnected(false);
      // Don't clear roomState — let user see they disconnected
    }

    function onRoomUpdate(snapshot) {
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
      setRoomState(res);
    });
  }, []);

  const handleCreate = useCallback((name) => {
    if (!name) { setError("Please enter a username."); return; }
    setError("");
    socketRef.current?.emit("room:create", { name }, (res) => {
      if (!res?.ok) { setError(res?.error || "Could not create room."); return; }
      setRoomState(res);
    });
  }, []);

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
    setRoomState(null);
    setError("");
    // Socket stays connected; server handles disconnect cleanup
    socketRef.current?.disconnect();
    // Reconnect so user can join a new room
    setTimeout(() => {
      socketRef.current?.connect();
    }, 100);
  }, []);

  function renderPhase() {
    if (!roomState) {
      return (
        <LandingScreen
          onJoin={handleJoin}
          onCreate={handleCreate}
          error={error}
        />
      );
    }

    const phase = roomState.phase;

    if (phase === "lobby") {
      return (
        <LobbyScreen
          state={roomState}
          socketId={socketId}
          onStart={handleStart}
          onLeave={handleLeave}
          error={error}
        />
      );
    }

    if (phase === "answering") {
      return (
        <AnsweringScreen
          key={roomState.prompt}
          state={roomState}
          socketId={socketId}
          onSubmit={handleAnswer}
          onLeave={handleLeave}
        />
      );
    }

    if (phase === "voting") {
      return (
        <VotingScreen
          key={roomState.votePrompt}
          state={roomState}
          socketId={socketId}
          onVote={handleVote}
          onLeave={handleLeave}
        />
      );
    }

    if (phase === "results") {
      return <ResultsScreen state={roomState} onLeave={handleLeave} />;
    }

    if (phase === "roundSummary") {
      return <RoundSummaryScreen state={roomState} onLeave={handleLeave} />;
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

    // Fallback for unknown phase
    return (
      <div className="text-center py-8">
        <p className="font-bold text-ink/60">Phase: {phase}</p>
        <p className="text-ink/40 text-sm mt-1">Waiting...</p>
      </div>
    );
  }

  return (
    <>
      <BackgroundCanvas />

      {!connected && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 bg-red-600 text-white text-sm font-bungee px-5 py-2.5 rounded-full border-4 border-red-900 shadow-[0_4px_0_rgba(0,0,0,0.4)] blink tracking-wide">
          ⚡ RECONNECTING...
        </div>
      )}

      <div className="relative z-10 min-h-screen grid place-items-center p-6">
        <Card wide={isWide}>
          {renderPhase()}
        </Card>
      </div>
    </>
  );
}

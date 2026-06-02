"use client";
import { useState } from "react";
import Button from "../Button";
import type { RoomState } from "../../types";

const PACK_OPTIONS = [
  { value: "general", label: "General" },
  { value: "internet", label: "Internet" },
  { value: "school", label: "School" },
  { value: "gaming", label: "Gaming" },
  { value: "movies", label: "Movies" },
  { value: "tech", label: "Tech" },
  { value: "egypt", label: "Egypt" },
  { value: "tiktok", label: "TikTok Brainrot" },
  { value: "everything", label: "Everything" },
];

interface SettingOption {
  value: string | number;
  label: string;
}

interface SettingRowProps {
  label: string;
  value: string | number;
  onChange: (v: string | number) => void;
  options: SettingOption[];
}

function SettingRow({ label, value, onChange, options }: SettingRowProps) {
  return (
    <div>
      <p className="font-fredoka font-bold text-sm text-ink/60 mb-1.5">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={[
              "px-3 py-1.5 rounded-full border-4 font-fredoka font-bold text-sm transition-all",
              value === opt.value
                ? "bg-[#7c5cff] text-white border-ink shadow-[0_4px_0_rgba(0,0,0,0.5)]"
                : "bg-white/70 text-ink border-ink/40 hover:border-ink/70",
            ].join(" ")}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

interface Props {
  state: RoomState;
  socketId: string | null;
  onStart: () => void;
  onConfigure?: (config: Record<string, unknown>) => void;
  onLeave: () => void;
  error?: string;
}

export default function LobbyScreen({ state, socketId, onStart, onConfigure, onLeave, error }: Props) {
  const isHost = state.hostId === socketId;
  const playerCount = state.players?.length || 0;
  const canStart = isHost && playerCount >= 2;
  const [settingsOpen, setSettingsOpen] = useState(false);

  const gameMode = state.gameMode || "classic";
  const totalRounds = state.totalRounds || 3;
  const answerTimer = state.answerTimerTotal || 60;
  const votingTimer = state.votingTimerTotal || 30;
  const promptPack = state.promptPack || "general";

  function configure(patch: Record<string, unknown>) {
    onConfigure?.({ gameMode, totalRounds, answerTimer, votingTimer, promptPack, ...patch });
  }

  return (
    <div className="animate-lobby-in">
      {/* ── Header ── */}
      <div className="text-center mb-4">
        <div className="inline-flex items-center gap-2 font-fredoka font-bold text-sm text-ink/78 border-4 border-ink/40 rounded-full px-4 py-1.5 bg-white/60 mb-2">
          Room: <span className="font-bungee tracking-[0.2em] text-ink ml-1">{state.roomCode}</span>
        </div>
        <h2 className="font-bungee text-[22px] tracking-[0.4px] leading-tight">Lobby</h2>
      </div>

      {/* ── Mode badge ── */}
      <div className="text-center mb-4">
        <span className={[
          "font-fredoka font-bold text-sm px-3 py-1 rounded-full border-4 border-ink shadow-[3px_3px_0_rgba(0,0,0,0.2)]",
          gameMode === "quiplash" ? "bg-quippy-pink text-white" : "bg-quippy-purple text-white",
        ].join(" ")}>
          {gameMode === "quiplash" ? "Quiplash" : "Classic"} · {totalRounds} rounds
        </span>
      </div>

      {error && (
        <p className="font-fredoka font-semibold text-red-600 text-sm mb-3 bg-red-50 border-4 border-red-200 rounded-2xl px-3 py-2" role="alert">
          {error}
        </p>
      )}

      {/* ── Host settings ── */}
      {isHost && (
        <div className="mb-4">
          <button
            type="button"
            onClick={() => setSettingsOpen((o) => !o)}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-full border-4 border-ink/30 bg-white/50 hover:bg-white/70 font-fredoka font-bold text-sm text-ink/60 transition-all"
          >
            <span>Game Settings</span>
            <span>{settingsOpen ? "▲" : "▼"}</span>
          </button>

          {settingsOpen && (
            <div className="mt-2 p-4 rounded-2xl border-4 border-ink/15 bg-white/50 grid gap-4 animate-slide-up">
              <SettingRow
                label="Game Mode"
                value={gameMode}
                onChange={(v) => configure({ gameMode: v })}
                options={[
                  { value: "classic", label: "Classic" },
                  { value: "quiplash", label: "Quiplash" },
                ]}
              />
              <SettingRow
                label="Rounds"
                value={totalRounds}
                onChange={(v) => configure({ totalRounds: v })}
                options={[{ value: 1, label: "1" }, { value: 3, label: "3" }, { value: 5, label: "5" }, { value: 7, label: "7" }]}
              />
              <SettingRow
                label="Answer Timer"
                value={answerTimer}
                onChange={(v) => configure({ answerTimer: v })}
                options={[{ value: 30, label: "30s" }, { value: 60, label: "60s" }, { value: 90, label: "90s" }]}
              />
              <SettingRow
                label="Voting Timer"
                value={votingTimer}
                onChange={(v) => configure({ votingTimer: v })}
                options={[{ value: 15, label: "15s" }, { value: 30, label: "30s" }, { value: 45, label: "45s" }]}
              />
              <SettingRow
                label="Prompt Pack"
                value={promptPack}
                onChange={(v) => configure({ promptPack: v })}
                options={PACK_OPTIONS}
              />
              {gameMode === "quiplash" && (
                <p className="font-fredoka font-semibold text-xs text-ink/50 bg-quippy-pink/10 border-2 border-quippy-pink/30 rounded-xl px-3 py-2">
                  Each pair of players answers a private prompt. Everyone votes on each matchup.
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── Controls ── */}
      {isHost ? (
        <div className="grid gap-2.5">
          <Button onClick={onStart} disabled={!canStart} className="w-full">
            {canStart
              ? "Start Game"
              : `Need ${2 - playerCount} more player${2 - playerCount === 1 ? "" : "s"}`}
          </Button>
          <p className="font-fredoka font-semibold text-xs text-ink/40 text-center">
            Share the room code · Up to 16 players
          </p>
          <div className="flex justify-center">
            <button
              onClick={onLeave}
              className="font-fredoka font-bold text-xs text-ink/40 hover:text-red-500 transition-colors underline underline-offset-2"
            >
              Disband room
            </button>
          </div>
        </div>
      ) : (
        <div className="text-center">
          <p className="font-fredoka font-semibold text-ink/60 text-sm mb-3 blink">
            Waiting for host to start...
          </p>
          <button
            onClick={onLeave}
            className="font-fredoka font-bold text-xs text-ink/40 hover:text-red-500 transition-colors underline underline-offset-2"
          >
            Leave room
          </button>
        </div>
      )}
    </div>
  );
}

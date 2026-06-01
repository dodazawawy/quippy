"use client";
import { useState, useEffect, useRef } from "react";
import { getSettings, updateSettings, onSettingsChange } from "../lib/audioSettings";

export default function SettingsButton() {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(() => getSettings());
  const panelRef = useRef(null);

  useEffect(() => onSettingsChange(setSettings), []);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function onDown(e) {
      if (!panelRef.current?.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [open]);

  return (
    <div ref={panelRef} className="fixed top-4 right-4 z-50">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Settings"
        className="w-11 h-11 flex items-center justify-center rounded-full border-4 border-ink bg-paper shadow-[4px_4px_0_rgba(0,0,0,0.45)] text-xl hover:-translate-y-0.5 active:translate-y-1 transition-transform select-none"
      >
        ⚙
      </button>

      {open && (
        <div className="absolute top-14 right-0 w-64 bg-paper border-4 border-ink rounded-2xl p-4 shadow-[6px_6px_0_rgba(0,0,0,0.45)] animate-slide-up">
          <p className="font-bungee text-sm text-ink mb-4 tracking-wide">SETTINGS</p>

          {/* Music volume */}
          <div className="mb-4">
            <div className="flex justify-between font-fredoka font-bold text-sm text-ink/70 mb-1.5">
              <span>🎵 Music</span>
              <span>{settings.muted ? "—" : `${Math.round(settings.musicVol * 100)}%`}</span>
            </div>
            <input
              type="range" min="0" max="1" step="0.05"
              value={settings.musicVol}
              disabled={settings.muted}
              onChange={(e) => updateSettings({ musicVol: +e.target.value })}
              className="w-full accent-quippy-purple disabled:opacity-40"
            />
          </div>

          {/* SFX volume */}
          <div className="mb-4">
            <div className="flex justify-between font-fredoka font-bold text-sm text-ink/70 mb-1.5">
              <span>🔔 SFX</span>
              <span>{settings.muted ? "—" : `${Math.round(settings.sfxVol * 100)}%`}</span>
            </div>
            <input
              type="range" min="0" max="1" step="0.05"
              value={settings.sfxVol}
              disabled={settings.muted}
              onChange={(e) => updateSettings({ sfxVol: +e.target.value })}
              className="w-full accent-quippy-purple disabled:opacity-40"
            />
          </div>

          {/* Mute toggle */}
          <button
            onClick={() => updateSettings({ muted: !settings.muted })}
            className={[
              "w-full font-fredoka font-bold text-sm py-2 rounded-full border-4 border-ink transition-colors",
              settings.muted
                ? "bg-ink text-paper"
                : "bg-white/70 text-ink hover:bg-white/90",
            ].join(" ")}
          >
            {settings.muted ? "🔇 Unmute" : "🔊 Mute All"}
          </button>
        </div>
      )}
    </div>
  );
}

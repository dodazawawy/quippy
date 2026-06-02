import type { AudioSettings } from "../types";

const KEY = "quippy_audio";
const DEFAULTS: AudioSettings = { musicVol: 0.5, sfxVol: 0.7, muted: false };

type Listener = (s: AudioSettings) => void;
const _listeners = new Set<Listener>();
let _settings: AudioSettings | null = null;

function load(): AudioSettings {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") } as AudioSettings;
  } catch {
    return { ...DEFAULTS };
  }
}

export function getSettings(): AudioSettings {
  if (typeof window === "undefined") return { ...DEFAULTS };
  if (!_settings) _settings = load();
  return _settings;
}

export function updateSettings(patch: Partial<AudioSettings>): void {
  _settings = { ...getSettings(), ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(_settings)); } catch {}
  _listeners.forEach((fn) => fn(_settings!));
}

export function onSettingsChange(fn: Listener): () => void {
  _listeners.add(fn);
  return () => _listeners.delete(fn);
}

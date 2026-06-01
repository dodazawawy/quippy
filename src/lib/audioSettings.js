const KEY = "quippy_audio";
const DEFAULTS = { musicVol: 0.5, sfxVol: 0.7, muted: false };

const _listeners = new Set();
let _settings = null;

function load() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch { return { ...DEFAULTS }; }
}

export function getSettings() {
  if (typeof window === "undefined") return { ...DEFAULTS };
  if (!_settings) _settings = load();
  return _settings;
}

export function updateSettings(patch) {
  _settings = { ...getSettings(), ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(_settings)); } catch {}
  _listeners.forEach((fn) => fn(_settings));
}

export function onSettingsChange(fn) {
  _listeners.add(fn);
  return () => _listeners.delete(fn);
}

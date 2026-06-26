export const STORAGE_KEYS = {
  TASKS: "jarvis_tasks",
  GOALS: "jarvis_goals",
  NOTES: "jarvis_notes",
  CHAT_HISTORY: "jarvis_chat_history",
  PLANNER_HISTORY: "jarvis_planner_history",
  VOICE_SETTINGS: "jarvis_voice_settings",
  VOICE_HISTORY: "jarvis_voice_history",
} as const;

export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota or private mode — fail silently
  }
}

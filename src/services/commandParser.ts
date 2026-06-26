import { VOICE_ERROR_MESSAGES } from "@/lib/voice/constants";
import type { ParsedCommand } from "@/types/voice";

function normalize(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

function captureAfter(prefix: RegExp, text: string): string | null {
  const match = text.match(prefix);
  return match?.[1]?.trim() ?? null;
}

const NAV_PATTERNS: { pattern: RegExp; path: string; label: string }[] = [
  { pattern: /^open (the )?dashboard$/i, path: "/", label: "dashboard" },
  { pattern: /^open (the )?tasks?$/i, path: "/tasks", label: "tasks" },
  { pattern: /^open (the )?goals?$/i, path: "/goals", label: "goals" },
  { pattern: /^open (the )?notes?$/i, path: "/notes", label: "notes" },
  { pattern: /^open (the )?(ai )?planner$/i, path: "/planner", label: "AI planner" },
  { pattern: /^open (the )?voice( assistant)?$/i, path: "/voice", label: "voice assistant" },
  { pattern: /^start voice( assistant)?$/i, path: "/voice", label: "voice assistant" },
];

export function parseVoiceCommand(rawTranscript: string): ParsedCommand {
  const transcript = normalize(rawTranscript);
  if (!transcript) {
    return { type: "fallback", transcript: "" };
  }

  for (const nav of NAV_PATTERNS) {
    if (nav.pattern.test(transcript)) {
      return { type: "navigate", path: nav.path, label: nav.label };
    }
  }

  if (/^open (the )?(ai )?assistant$/i.test(transcript)) {
    return { type: "open-assistant" };
  }

  const taskCreate = captureAfter(/^create task (.+)$/i, transcript);
  if (taskCreate) return { type: "task-create", title: taskCreate };

  if (/^show (my )?tasks?$/i.test(transcript)) {
    return { type: "task-show" };
  }

  const taskComplete = captureAfter(/^(?:complete|finish|mark) task (.+)$/i, transcript);
  if (taskComplete) return { type: "task-complete", query: taskComplete };

  const taskDelete = captureAfter(/^delete task (.+)$/i, transcript);
  if (taskDelete) return { type: "task-delete", query: taskDelete };

  const goalCreate = captureAfter(/^create goal (.+)$/i, transcript);
  if (goalCreate) return { type: "goal-create", title: goalCreate };

  if (/^show (my )?goals?$/i.test(transcript)) {
    return { type: "goal-show" };
  }

  const goalUpdateMatch = transcript.match(
    /^(?:update|set) goal (.+?) (?:progress )?to (\d{1,3})(?:\s*(?:percent|%))?$/i
  );
  if (goalUpdateMatch) {
    return {
      type: "goal-update",
      query: goalUpdateMatch[1].trim(),
      progress: Math.min(100, Math.max(0, Number(goalUpdateMatch[2]))),
    };
  }

  if (/^update goal progress$/i.test(transcript)) {
    return { type: "goal-update", query: "", progress: -1 };
  }

  const noteCreate = captureAfter(/^create note (.+)$/i, transcript);
  if (noteCreate) return { type: "note-create", title: noteCreate };

  if (/^read (my )?notes?$/i.test(transcript)) {
    return { type: "note-read" };
  }

  if (/^show (my )?notes?$/i.test(transcript)) {
    return { type: "note-show" };
  }

  return { type: "fallback", transcript };
}

export function mapSpeechError(error: string): string {
  switch (error) {
    case "not-allowed":
    case "service-not-allowed":
      return VOICE_ERROR_MESSAGES.PERMISSION_DENIED;
    case "no-speech":
      return VOICE_ERROR_MESSAGES.NO_SPEECH;
    case "network":
      return VOICE_ERROR_MESSAGES.NETWORK;
    case "aborted":
      return VOICE_ERROR_MESSAGES.ABORTED;
    default:
      return `Speech recognition error: ${error}`;
  }
}

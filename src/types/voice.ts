export type VoiceStatus = "idle" | "listening" | "processing" | "speaking" | "error";

export type VoiceSettings = {
  enabled: boolean;
  autoSpeak: boolean;
  rate: number;
  pitch: number;
  voiceURI: string | null;
};

export type VoiceTurn = {
  id: string;
  userTranscript: string;
  assistantResponse: string;
  source: "command" | "gemini";
  createdAt: string;
};

export type VoiceConversationHistory = {
  turns: VoiceTurn[];
  updatedAt: string;
};

export type ParsedCommand =
  | { type: "navigate"; path: string; label: string }
  | { type: "open-assistant" }
  | { type: "task-create"; title: string }
  | { type: "task-show" }
  | { type: "task-complete"; query: string }
  | { type: "task-delete"; query: string }
  | { type: "goal-create"; title: string }
  | { type: "goal-show" }
  | { type: "goal-update"; query: string; progress: number }
  | { type: "note-create"; title: string }
  | { type: "note-show" }
  | { type: "note-read" }
  | { type: "fallback"; transcript: string };

export type CommandExecutionResult = {
  response: string;
  source: "command" | "gemini";
  navigatedTo?: string;
};

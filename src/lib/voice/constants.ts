import type { VoiceSettings } from "@/types/voice";

export const DEFAULT_VOICE_SETTINGS: VoiceSettings = {
  enabled: true,
  autoSpeak: true,
  rate: 1,
  pitch: 1,
  voiceURI: null,
};

export const VOICE_ERROR_MESSAGES = {
  NOT_SUPPORTED: "Speech recognition is not supported in this browser. Try Chrome or Edge.",
  SYNTHESIS_NOT_SUPPORTED: "Text-to-speech is not supported in this browser.",
  PERMISSION_DENIED: "Microphone access was denied. Please allow microphone permission in your browser settings.",
  NO_SPEECH: "No speech was detected. Please try again.",
  EMPTY_TRANSCRIPT: "I didn't catch that. Please speak clearly and try again.",
  NETWORK: "Network error during speech recognition. Check your connection.",
  ABORTED: "Speech recognition was aborted.",
  DISABLED: "Voice assistant is disabled. Enable it in voice settings.",
  GEMINI_ERROR: "JARVIS couldn't reach the AI service. Please try again.",
  SYNTHESIS_ERROR: "Unable to speak the response. Check your audio settings.",
} as const;

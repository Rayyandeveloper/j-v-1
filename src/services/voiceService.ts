import { VOICE_ERROR_MESSAGES } from "@/lib/voice/constants";
import type { SpeechRecognitionConstructor } from "@/lib/voice/speech-types";

export function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionConstructor() !== null;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSynthesisSupported()) return [];
  return window.speechSynthesis.getVoices();
}

export function findVoiceByURI(voiceURI: string | null): SpeechSynthesisVoice | undefined {
  if (!voiceURI) return undefined;
  return getAvailableVoices().find((voice) => voice.voiceURI === voiceURI);
}

export function getDefaultEnglishVoice(): SpeechSynthesisVoice | undefined {
  const voices = getAvailableVoices();
  return (
    voices.find((v) => v.lang.startsWith("en") && v.default) ??
    voices.find((v) => v.lang.startsWith("en")) ??
    voices[0]
  );
}

export function stripMarkdownForSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, " code block ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\n{2,}/g, ". ")
    .replace(/\n/g, " ")
    .trim();
}

export function getUnsupportedMessage(): string {
  if (!isSpeechRecognitionSupported()) {
    return VOICE_ERROR_MESSAGES.NOT_SUPPORTED;
  }
  if (!isSpeechSynthesisSupported()) {
    return VOICE_ERROR_MESSAGES.SYNTHESIS_NOT_SUPPORTED;
  }
  return "";
}

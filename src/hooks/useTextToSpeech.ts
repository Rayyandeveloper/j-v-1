"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  findVoiceByURI,
  getAvailableVoices,
  getDefaultEnglishVoice,
  isSpeechSynthesisSupported,
  stripMarkdownForSpeech,
} from "@/services/voiceService";
import { VOICE_ERROR_MESSAGES } from "@/lib/voice/constants";
import type { VoiceSettings } from "@/types/voice";

export function useTextToSpeech(settings: VoiceSettings) {
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [error, setError] = useState<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const isSupported = isSpeechSynthesisSupported();

  useEffect(() => {
    if (!isSupported) return;

    const loadVoices = () => setVoices(getAvailableVoices());
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
  }, [isSupported]);

  const resolveVoice = useCallback(() => {
    return (
      findVoiceByURI(settings.voiceURI) ??
      getDefaultEnglishVoice()
    );
  }, [settings.voiceURI]);

  const stopSpeaking = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
    utteranceRef.current = null;
  }, [isSupported]);

  const pauseSpeaking = useCallback(() => {
    if (!isSupported || !speaking) return;
    window.speechSynthesis.pause();
    setPaused(true);
  }, [isSupported, speaking]);

  const resumeSpeaking = useCallback(() => {
    if (!isSupported || !paused) return;
    window.speechSynthesis.resume();
    setPaused(false);
  }, [isSupported, paused]);

  const speak = useCallback(
    (text: string): Promise<void> => {
      return new Promise((resolve, reject) => {
        if (!isSupported) {
          setError(VOICE_ERROR_MESSAGES.SYNTHESIS_NOT_SUPPORTED);
          reject(new Error(VOICE_ERROR_MESSAGES.SYNTHESIS_NOT_SUPPORTED));
          return;
        }

        if (!text.trim()) {
          resolve();
          return;
        }

        stopSpeaking();

        const utterance = new SpeechSynthesisUtterance(stripMarkdownForSpeech(text));
        const voice = resolveVoice();
        if (voice) utterance.voice = voice;
        utterance.rate = settings.rate;
        utterance.pitch = settings.pitch;

        utterance.onstart = () => {
          setSpeaking(true);
          setPaused(false);
          setError(null);
        };

        utterance.onend = () => {
          setSpeaking(false);
          setPaused(false);
          utteranceRef.current = null;
          resolve();
        };

        utterance.onerror = () => {
          setSpeaking(false);
          setPaused(false);
          setError(VOICE_ERROR_MESSAGES.SYNTHESIS_ERROR);
          utteranceRef.current = null;
          reject(new Error(VOICE_ERROR_MESSAGES.SYNTHESIS_ERROR));
        };

        utteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      });
    },
    [isSupported, resolveVoice, settings.pitch, settings.rate, stopSpeaking]
  );

  return {
    speaking,
    paused,
    voices,
    isSupported,
    error,
    speak,
    stopSpeaking,
    pauseSpeaking,
    resumeSpeaking,
  };
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { mapSpeechError } from "@/services/commandParser";
import {
  getSpeechRecognitionConstructor,
  isSpeechRecognitionSupported,
} from "@/services/voiceService";
import type {
  SpeechRecognitionErrorEventLike,
  SpeechRecognitionEventLike,
  SpeechRecognitionInstance,
} from "@/lib/voice/speech-types";

type UseSpeechRecognitionOptions = {
  lang?: string;
  continuous?: boolean;
};

export function useSpeechRecognition(options: UseSpeechRecognitionOptions = {}) {
  const { lang = "en-US", continuous = true } = options;

  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSupported] = useState(() => isSpeechRecognitionSupported());

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const transcriptRef = useRef("");
  const onEndRef = useRef<((text: string) => void) | null>(null);

  const resetTranscript = useCallback(() => {
    transcriptRef.current = "";
    setTranscript("");
    setInterimTranscript("");
    setError(null);
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const startListening = useCallback(
    (onEnd?: (text: string) => void) => {
      if (!isSupported) {
        setError(mapSpeechError("not-allowed"));
        return;
      }

      const Constructor = getSpeechRecognitionConstructor();
      if (!Constructor) {
        setError(mapSpeechError("not-allowed"));
        return;
      }

      onEndRef.current = onEnd ?? null;
      setError(null);
      transcriptRef.current = "";
      setTranscript("");
      setInterimTranscript("");

      const recognition = new Constructor();
      recognition.continuous = continuous;
      recognition.interimResults = true;
      recognition.lang = lang;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setListening(true);
        setError(null);
      };

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let interim = "";
        let sessionFinal = transcriptRef.current;

        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result[0]?.transcript ?? "";

          if (result.isFinal) {
            sessionFinal = appendText(sessionFinal, text);
          } else {
            interim += text;
          }
        }

        transcriptRef.current = sessionFinal;
        setTranscript(sessionFinal);
        setInterimTranscript(interim);
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        if (event.error !== "aborted") {
          setError(mapSpeechError(event.error));
        }
        setListening(false);
      };

      recognition.onend = () => {
        setListening(false);
        setInterimTranscript("");
        const finalText = appendText(transcriptRef.current, "");
        onEndRef.current?.(finalText);
        onEndRef.current = null;
      };

      recognitionRef.current = recognition;

      try {
        recognition.start();
      } catch {
        setError("Unable to start speech recognition. Please try again.");
        setListening(false);
      }
    },
    [continuous, isSupported, lang]
  );

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  const fullTranscript = [transcript, interimTranscript].filter(Boolean).join(" ").trim();

  return {
    transcript: fullTranscript,
    finalTranscript: transcript.trim(),
    interimTranscript: interimTranscript.trim(),
    listening,
    isSupported,
    error,
    startListening,
    stopListening,
    resetTranscript,
  };
}

function appendText(existing: string, next: string): string {
  const trimmed = next.trim();
  if (!trimmed) return existing.trim();
  if (!existing.trim()) return trimmed;
  return `${existing.trim()} ${trimmed}`;
}

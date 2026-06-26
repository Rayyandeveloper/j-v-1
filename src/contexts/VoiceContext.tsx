"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useGemini } from "@/contexts/GeminiContext";
import { useGoals } from "@/contexts/GoalsContext";
import { useNotes } from "@/contexts/NotesContext";
import { useTasks } from "@/contexts/TasksContext";
import { useToast } from "@/contexts/ToastContext";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useTextToSpeech } from "@/hooks/useTextToSpeech";
import { sendChatMessage } from "@/lib/ai/client";
import { generateId } from "@/lib/id";
import { DEFAULT_VOICE_SETTINGS, VOICE_ERROR_MESSAGES } from "@/lib/voice/constants";
import { STORAGE_KEYS } from "@/lib/storage";
import { parseVoiceCommand } from "@/services/commandParser";
import {
  getUnsupportedMessage,
  isSpeechRecognitionSupported,
} from "@/services/voiceService";
import type { Goal } from "@/types/goal";
import type { Note } from "@/types/note";
import type { Task } from "@/types/task";
import type {
  CommandExecutionResult,
  ParsedCommand,
  VoiceConversationHistory,
  VoiceSettings,
  VoiceStatus,
  VoiceTurn,
} from "@/types/voice";

const EMPTY_HISTORY: VoiceConversationHistory = {
  turns: [],
  updatedAt: new Date().toISOString(),
};

type VoiceContextValue = {
  status: VoiceStatus;
  settings: VoiceSettings;
  isSettingsLoaded: boolean;
  isHistoryLoaded: boolean;
  transcript: string;
  interimTranscript: string;
  finalTranscript: string;
  listening: boolean;
  speaking: boolean;
  paused: boolean;
  voices: SpeechSynthesisVoice[];
  currentResponse: string;
  history: VoiceTurn[];
  error: string | null;
  isSupported: boolean;
  updateSettings: (patch: Partial<VoiceSettings>) => void;
  resetSettings: () => void;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
  processTranscript: (text: string) => Promise<void>;
  speakResponse: (text: string) => Promise<void>;
  stopSpeaking: () => void;
  pauseSpeaking: () => void;
  resumeSpeaking: () => void;
  clearHistory: () => void;
  clearError: () => void;
};

const VoiceContext = createContext<VoiceContextValue | null>(null);

function findByQuery<T extends { title: string }>(items: T[], query: string): T | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  return (
    items.find((item) => item.title.toLowerCase() === q) ??
    items.find((item) => item.title.toLowerCase().includes(q))
  );
}

function defaultDueDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  return date.toISOString().split("T")[0];
}

function defaultDeadline(): string {
  const date = new Date();
  date.setMonth(date.getMonth() + 3);
  return date.toISOString().split("T")[0];
}

function summarizeTasks(tasks: Task[]): string {
  const pending = tasks.filter((t) => !t.completed);
  if (!pending.length) return "You have no pending tasks. Great job!";
  const top = pending.slice(0, 5);
  const list = top.map((t) => t.title).join(", ");
  const suffix = pending.length > 5 ? ` and ${pending.length - 5} more` : "";
  return `You have ${pending.length} pending task${pending.length === 1 ? "" : "s"}: ${list}${suffix}.`;
}

function summarizeGoals(goals: Goal[]): string {
  if (!goals.length) return "You have no goals yet.";
  const active = goals.filter((g) => g.status !== "completed");
  if (!active.length) return "All your goals are completed. Excellent work!";
  const list = active
    .slice(0, 5)
    .map((g) => `${g.title} at ${g.progress} percent`)
    .join(", ");
  return `You have ${active.length} active goal${active.length === 1 ? "" : "s"}: ${list}.`;
}

function summarizeNotes(notes: Note[]): string {
  if (!notes.length) return "You have no notes yet.";
  const list = notes
    .slice(0, 5)
    .map((n) => n.title)
    .join(", ");
  return `You have ${notes.length} note${notes.length === 1 ? "" : "s"}: ${list}.`;
}

function readNotes(notes: Note[]): string {
  if (!notes.length) return "You have no notes to read.";
  return notes
    .slice(0, 3)
    .map((note) => {
      const preview = note.content.trim().slice(0, 120);
      return `${note.title}. ${preview || "No content yet."}`;
    })
    .join(" Next note: ");
}

export function VoiceProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { openChat } = useGemini();
  const { tasks, createTask, toggleComplete, deleteTask } = useTasks();
  const { goals, createGoal, updateProgress } = useGoals();
  const { notes, createNote } = useNotes();
  const { success, error: toastError } = useToast();

  const [settings, setSettings, isSettingsLoaded] = useLocalStorage<VoiceSettings>(
    STORAGE_KEYS.VOICE_SETTINGS,
    DEFAULT_VOICE_SETTINGS
  );
  const [conversation, setConversation, isHistoryLoaded] = useLocalStorage<VoiceConversationHistory>(
    STORAGE_KEYS.VOICE_HISTORY,
    EMPTY_HISTORY
  );

  const [status, setStatus] = useState<VoiceStatus>("idle");
  const [currentResponse, setCurrentResponse] = useState("");
  const [error, setError] = useState<string | null>(null);
  const processingRef = useRef(false);

  const {
    transcript,
    finalTranscript,
    interimTranscript,
    listening,
    isSupported: recognitionSupported,
    error: recognitionError,
    startListening: startRecognition,
    stopListening: stopRecognition,
    resetTranscript,
  } = useSpeechRecognition({ continuous: true, lang: "en-US" });

  const {
    speaking,
    paused,
    voices,
    isSupported: synthesisSupported,
    error: synthesisError,
    speak,
    stopSpeaking,
    pauseSpeaking,
    resumeSpeaking,
  } = useTextToSpeech(settings);

  const isSupported =
    recognitionSupported &&
    synthesisSupported &&
    isSpeechRecognitionSupported();

  const executeCommand = useCallback(
    async (command: ParsedCommand): Promise<CommandExecutionResult> => {
      switch (command.type) {
        case "navigate":
          router.push(command.path);
          return {
            response: `Opening ${command.label}.`,
            source: "command",
            navigatedTo: command.path,
          };

        case "open-assistant":
          openChat();
          return {
            response: "Opening the AI assistant.",
            source: "command",
          };

        case "task-create": {
          createTask({
            title: command.title,
            priority: "medium",
            dueDate: defaultDueDate(),
          });
          return {
            response: `Created task: ${command.title}.`,
            source: "command",
          };
        }

        case "task-show":
          return {
            response: summarizeTasks(tasks),
            source: "command",
          };

        case "task-complete": {
          const task = findByQuery(tasks, command.query);
          if (!task) {
            return {
              response: `I couldn't find a task matching "${command.query}".`,
              source: "command",
            };
          }
          if (!task.completed) toggleComplete(task.id);
          return {
            response: `Marked "${task.title}" as complete.`,
            source: "command",
          };
        }

        case "task-delete": {
          const task = findByQuery(tasks, command.query);
          if (!task) {
            return {
              response: `I couldn't find a task matching "${command.query}".`,
              source: "command",
            };
          }
          deleteTask(task.id);
          return {
            response: `Deleted task "${task.title}".`,
            source: "command",
          };
        }

        case "goal-create": {
          createGoal({
            title: command.title,
            category: "learning",
            deadline: defaultDeadline(),
            progress: 0,
          });
          return {
            response: `Created goal: ${command.title}.`,
            source: "command",
          };
        }

        case "goal-show":
          return {
            response: summarizeGoals(goals),
            source: "command",
          };

        case "goal-update": {
          if (command.progress === -1) {
            return {
              response:
                'Please say "update goal" followed by the goal name and progress, for example: update goal learn Next.js to 50 percent.',
              source: "command",
            };
          }
          const goal = findByQuery(goals, command.query);
          if (!goal) {
            return {
              response: `I couldn't find a goal matching "${command.query}".`,
              source: "command",
            };
          }
          updateProgress(goal.id, command.progress);
          return {
            response: `Updated "${goal.title}" progress to ${command.progress} percent.`,
            source: "command",
          };
        }

        case "note-create": {
          createNote({ title: command.title, content: "" });
          return {
            response: `Created note: ${command.title}.`,
            source: "command",
          };
        }

        case "note-show":
          return {
            response: summarizeNotes(notes),
            source: "command",
          };

        case "note-read":
          return {
            response: readNotes(notes),
            source: "command",
          };

        case "fallback": {
          const result = await sendChatMessage({
            messages: [{ role: "user", content: command.transcript }],
            provider: "gemini",
          });
          return {
            response: result.message.content,
            source: "gemini",
          };
        }
      }
    },
    [
      createGoal,
      createNote,
      createTask,
      deleteTask,
      goals,
      notes,
      openChat,
      router,
      tasks,
      toggleComplete,
      updateProgress,
    ]
  );

  const appendTurn = useCallback(
    (turn: Omit<VoiceTurn, "id" | "createdAt">) => {
      const entry: VoiceTurn = {
        id: generateId(),
        createdAt: new Date().toISOString(),
        ...turn,
      };
      setConversation((prev) => ({
        turns: [entry, ...prev.turns].slice(0, 50),
        updatedAt: new Date().toISOString(),
      }));
      return entry;
    },
    [setConversation]
  );

  const speakResponse = useCallback(
    async (text: string) => {
      if (!settings.autoSpeak || !text.trim()) return;
      setStatus("speaking");
      try {
        await speak(text);
        setStatus("idle");
      } catch {
        setStatus("error");
      }
    },
    [settings.autoSpeak, speak]
  );

  const processTranscript = useCallback(
    async (text: string) => {
      if (processingRef.current) return;

      const trimmed = text.trim();
      if (!trimmed) {
        setError(VOICE_ERROR_MESSAGES.EMPTY_TRANSCRIPT);
        setStatus("error");
        return;
      }

      if (!settings.enabled) {
        setError(VOICE_ERROR_MESSAGES.DISABLED);
        setStatus("error");
        return;
      }

      processingRef.current = true;
      setStatus("processing");
      setError(null);
      setCurrentResponse("");

      try {
        const command = parseVoiceCommand(trimmed);
        const result = await executeCommand(command);
        setCurrentResponse(result.response);
        appendTurn({
          userTranscript: trimmed,
          assistantResponse: result.response,
          source: result.source,
        });
        setStatus("idle");
        await speakResponse(result.response);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : VOICE_ERROR_MESSAGES.GEMINI_ERROR;
        setError(message);
        setStatus("error");
        toastError(message);
      } finally {
        processingRef.current = false;
      }
    },
    [appendTurn, executeCommand, settings.enabled, speakResponse, toastError]
  );

  const startListening = useCallback(() => {
    if (!settings.enabled) {
      setError(VOICE_ERROR_MESSAGES.DISABLED);
      setStatus("error");
      return;
    }

    const unsupported = getUnsupportedMessage();
    if (unsupported) {
      setError(unsupported);
      setStatus("error");
      return;
    }

    setError(null);
    setCurrentResponse("");
    stopSpeaking();
    resetTranscript();

    startRecognition((finalText) => {
      setStatus("idle");
      if (finalText.trim()) {
        void processTranscript(finalText);
      }
    });

    setStatus("listening");
  }, [
    processTranscript,
    resetTranscript,
    settings.enabled,
    startRecognition,
    stopSpeaking,
  ]);

  const stopListening = useCallback(() => {
    stopRecognition();
  }, [stopRecognition]);

  const updateSettings = useCallback(
    (patch: Partial<VoiceSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }));
    },
    [setSettings]
  );

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_VOICE_SETTINGS);
    success("Voice settings reset");
  }, [setSettings, success]);

  const clearHistory = useCallback(() => {
    setConversation(EMPTY_HISTORY);
    setCurrentResponse("");
    success("Voice conversation cleared");
  }, [setConversation, success]);

  const clearError = useCallback(() => {
    setError(null);
    if (status === "error") setStatus("idle");
  }, [status]);

  const activeError = error ?? recognitionError ?? synthesisError;

  const derivedStatus: VoiceStatus = listening
    ? "listening"
    : speaking
      ? "speaking"
      : status;

  const value = useMemo(
    () => ({
      status: derivedStatus,
      settings,
      isSettingsLoaded,
      isHistoryLoaded,
      transcript,
      interimTranscript,
      finalTranscript,
      listening,
      speaking,
      paused,
      voices,
      currentResponse,
      history: conversation.turns,
      error: activeError,
      isSupported,
      updateSettings,
      resetSettings,
      startListening,
      stopListening,
      resetTranscript,
      processTranscript,
      speakResponse,
      stopSpeaking,
      pauseSpeaking,
      resumeSpeaking,
      clearHistory,
      clearError,
    }),
    [
      derivedStatus,
      settings,
      isSettingsLoaded,
      isHistoryLoaded,
      transcript,
      interimTranscript,
      finalTranscript,
      listening,
      speaking,
      paused,
      voices,
      currentResponse,
      conversation.turns,
      isSupported,
      updateSettings,
      resetSettings,
      startListening,
      stopListening,
      resetTranscript,
      processTranscript,
      speakResponse,
      stopSpeaking,
      pauseSpeaking,
      resumeSpeaking,
      clearHistory,
      clearError,
    ]
  );

  return <VoiceContext.Provider value={value}>{children}</VoiceContext.Provider>;
}

export function useVoiceAssistant() {
  const ctx = useContext(VoiceContext);
  if (!ctx) {
    throw new Error("useVoiceAssistant must be used within VoiceProvider");
  }
  return ctx;
}

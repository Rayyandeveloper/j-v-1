"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { useToast } from "@/contexts/ToastContext";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { generatePlan, streamChatMessage } from "@/lib/ai/client";
import { generateId } from "@/lib/id";
import { STORAGE_KEYS } from "@/lib/storage";
import type { ChatHistoryState, ChatMessage, PlannerRequest, PlannerResponse } from "@/types/ai";

const EMPTY_HISTORY: ChatHistoryState = {
  messages: [],
  updatedAt: new Date().toISOString(),
};

type GeminiContextValue = {
  messages: ChatMessage[];
  isLoaded: boolean;
  isLoading: boolean;
  isStreaming: boolean;
  error: string | null;
  chatOpen: boolean;
  plannerHistory: PlannerResponse[];
  sendMessage: (content: string) => Promise<void>;
  clearHistory: () => void;
  openChat: () => void;
  closeChat: () => void;
  toggleChat: () => void;
  generatePlanner: (request: PlannerRequest) => Promise<PlannerResponse | null>;
  clearPlannerHistory: () => void;
};

const GeminiContext = createContext<GeminiContextValue | null>(null);

export function GeminiProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory, isLoaded] = useLocalStorage<ChatHistoryState>(
    STORAGE_KEYS.CHAT_HISTORY,
    EMPTY_HISTORY
  );
  const [plannerHistory, setPlannerHistory, plannerLoaded] = useLocalStorage<PlannerResponse[]>(
    STORAGE_KEYS.PLANNER_HISTORY,
    []
  );

  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const { error: toastError, success } = useToast();

  const messages = history.messages;

  const persistMessages = useCallback(
    (nextMessages: ChatMessage[]) => {
      setHistory({
        messages: nextMessages,
        updatedAt: new Date().toISOString(),
      });
    },
    [setHistory]
  );

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmed = content.trim();
      if (!trimmed || isLoading || isStreaming) return;

      setError(null);
      setIsLoading(true);
      setIsStreaming(true);

      const userMessage: ChatMessage = {
        id: generateId(),
        role: "user",
        content: trimmed,
        createdAt: new Date().toISOString(),
      };

      const assistantId = generateId();
      const assistantMessage: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        createdAt: new Date().toISOString(),
      };

      const nextMessages = [...messages, userMessage, assistantMessage];
      persistMessages(nextMessages);

      try {
        await streamChatMessage(
          {
            messages: [...messages, userMessage].map(({ role, content: text }) => ({
              role,
              content: text,
            })),
            stream: true,
            provider: "gemini",
          },
          (streamedText) => {
            persistMessages(
              nextMessages.map((msg) =>
                msg.id === assistantId ? { ...msg, content: streamedText } : msg
              )
            );
          }
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to send message";
        setError(message);
        toastError(message);
        persistMessages(messages.filter((m) => m.id !== assistantId));
      } finally {
        setIsLoading(false);
        setIsStreaming(false);
      }
    },
    [isLoading, isStreaming, messages, persistMessages, toastError]
  );

  const clearHistory = useCallback(() => {
    persistMessages([]);
    setError(null);
    success("Chat history cleared");
  }, [persistMessages, success]);

  const openChat = useCallback(() => setChatOpen(true), []);
  const closeChat = useCallback(() => setChatOpen(false), []);
  const toggleChat = useCallback(() => setChatOpen((prev) => !prev), []);

  const generatePlanner = useCallback(
    async (request: PlannerRequest): Promise<PlannerResponse | null> => {
      setError(null);
      setIsLoading(true);

      try {
        const result = await generatePlan({ ...request, provider: "gemini" });
        setPlannerHistory((prev) => [result, ...prev].slice(0, 20));
        success("Plan generated successfully");
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to generate plan";
        setError(message);
        toastError(message);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [setPlannerHistory, success, toastError]
  );

  const clearPlannerHistory = useCallback(() => {
    setPlannerHistory([]);
    success("Planner history cleared");
  }, [setPlannerHistory, success]);

  const value = useMemo(
    () => ({
      messages,
      isLoaded: isLoaded && plannerLoaded,
      isLoading,
      isStreaming,
      error,
      chatOpen,
      plannerHistory,
      sendMessage,
      clearHistory,
      openChat,
      closeChat,
      toggleChat,
      generatePlanner,
      clearPlannerHistory,
    }),
    [
      messages,
      isLoaded,
      plannerLoaded,
      isLoading,
      isStreaming,
      error,
      chatOpen,
      plannerHistory,
      sendMessage,
      clearHistory,
      openChat,
      closeChat,
      toggleChat,
      generatePlanner,
      clearPlannerHistory,
    ]
  );

  return <GeminiContext.Provider value={value}>{children}</GeminiContext.Provider>;
}

export function useGemini() {
  const ctx = useContext(GeminiContext);
  if (!ctx) {
    throw new Error("useGemini must be used within GeminiProvider");
  }
  return ctx;
}

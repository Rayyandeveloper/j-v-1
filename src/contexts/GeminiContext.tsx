"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { generatePlan, streamChatMessage } from "@/lib/ai/client";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseErrorMessage, subscribeToTable } from "@/lib/supabase/realtime";
import {
  deleteChatHistory,
  fetchChatMessages,
  insertChatMessage,
  updateChatMessage,
} from "@/repositories/chat.repository";
import { createRoadmap, deleteRoadmap, fetchRoadmaps } from "@/repositories/roadmaps.repository";
import type { ChatMessage, PlannerRequest, PlannerResponse } from "@/types/ai";

const PLANNER_TITLES: Record<PlannerRequest["type"], string> = {
  "learning-roadmap": "Learning Roadmap",
  "project-plan": "Project Plan",
  "goal-breakdown": "Goal Breakdown",
  "weekly-action-plan": "Weekly Action Plan",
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
  const { user } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [plannerHistory, setPlannerHistory] = useState<PlannerResponse[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const { error: toastError, success } = useToast();

  const refreshChat = useCallback(async () => {
    if (!user) {
      setMessages([]);
      setIsLoaded(true);
      return;
    }

    const { messages: nextMessages, error: fetchError } = await fetchChatMessages(
      supabase,
      user.id
    );

    if (fetchError) {
      toastError(getSupabaseErrorMessage(fetchError, "Failed to load chat history"));
    } else {
      setMessages(nextMessages);
    }
    setIsLoaded(true);
  }, [supabase, toastError, user]);

  const refreshPlannerHistory = useCallback(async () => {
    if (!user) {
      setPlannerHistory([]);
      return;
    }

    const { roadmaps, error: fetchError } = await fetchRoadmaps(supabase, user.id);
    if (fetchError) {
      toastError(getSupabaseErrorMessage(fetchError, "Failed to load planner history"));
      return;
    }

    setPlannerHistory(
      roadmaps.slice(0, 20).map((roadmap) => ({
        type: "learning-roadmap" as const,
        content: roadmap.content,
        provider: "gemini" as const,
        generatedAt: roadmap.createdAt,
      }))
    );
  }, [supabase, toastError, user]);

  useEffect(() => {
    setIsLoaded(false);
    void refreshChat();
    void refreshPlannerHistory();
  }, [refreshChat, refreshPlannerHistory]);

  const isStreamingRef = useRef(isStreaming);

  useEffect(() => {
    isStreamingRef.current = isStreaming;
  }, [isStreaming]);

  useEffect(() => {
    if (!user) return;

    const chatChannel = subscribeToTable(supabase, "chat_history", user.id, () => {
      if (!isStreamingRef.current) void refreshChat();
    });

    const roadmapChannel = subscribeToTable(supabase, "roadmaps", user.id, () => {
      void refreshPlannerHistory();
    });

    return () => {
      void supabase.removeChannel(chatChannel);
      void supabase.removeChannel(roadmapChannel);
    };
  }, [refreshChat, refreshPlannerHistory, supabase, user]);

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmed = content.trim();
      if (!trimmed || isLoading || isStreaming || !user) return;

      setError(null);
      setIsLoading(true);
      setIsStreaming(true);

      const priorMessages = messages;

      const { message: userMessage, error: userError } = await insertChatMessage(
        supabase,
        user.id,
        { role: "user", content: trimmed }
      );

      if (userError || !userMessage) {
        toastError(getSupabaseErrorMessage(userError, "Failed to save message"));
        setIsLoading(false);
        setIsStreaming(false);
        return;
      }

      const { message: assistantMessage, error: assistantInsertError } =
        await insertChatMessage(supabase, user.id, { role: "assistant", content: "" });

      if (assistantInsertError || !assistantMessage) {
        toastError(getSupabaseErrorMessage(assistantInsertError, "Failed to start response"));
        setIsLoading(false);
        setIsStreaming(false);
        return;
      }

      setMessages((prev) => [...prev, userMessage, assistantMessage]);

      try {
        const fullResponse = await streamChatMessage(
          {
            messages: [...priorMessages, userMessage].map(({ role, content: text }) => ({
              role,
              content: text,
            })),
            stream: true,
            provider: "gemini",
          },
          (streamedText) => {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMessage.id ? { ...msg, content: streamedText } : msg
              )
            );
          }
        );

        await updateChatMessage(supabase, assistantMessage.id, fullResponse);
        await refreshChat();
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to send message";
        setError(message);
        toastError(message);
      } finally {
        setIsLoading(false);
        setIsStreaming(false);
      }
    },
    [isLoading, isStreaming, messages, refreshChat, supabase, toastError, user]
  );

  const clearHistory = useCallback(async () => {
    if (!user) return;

    const { error: clearError } = await deleteChatHistory(supabase, user.id);
    if (clearError) {
      toastError(getSupabaseErrorMessage(clearError, "Failed to clear chat"));
      return;
    }

    setMessages([]);
    setError(null);
    success("Chat history cleared");
  }, [success, supabase, toastError, user]);

  const openChat = useCallback(() => setChatOpen(true), []);
  const closeChat = useCallback(() => setChatOpen(false), []);
  const toggleChat = useCallback(() => setChatOpen((prev) => !prev), []);

  const generatePlanner = useCallback(
    async (request: PlannerRequest): Promise<PlannerResponse | null> => {
      if (!user) {
        toastError("You must be signed in to generate plans");
        return null;
      }

      setError(null);
      setIsLoading(true);

      try {
        const result = await generatePlan({ ...request, provider: "gemini" });

        await createRoadmap(supabase, user.id, {
          title: PLANNER_TITLES[request.type],
          content: result.content,
        });

        await refreshPlannerHistory();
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
    [refreshPlannerHistory, success, supabase, toastError, user]
  );

  const clearPlannerHistory = useCallback(async () => {
    if (!user) return;

    const { roadmaps } = await fetchRoadmaps(supabase, user.id);
    await Promise.all(roadmaps.map((roadmap) => deleteRoadmap(supabase, roadmap.id)));
    setPlannerHistory([]);
    success("Planner history cleared");
  }, [success, supabase, user]);

  const value = useMemo(
    () => ({
      messages,
      isLoaded,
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

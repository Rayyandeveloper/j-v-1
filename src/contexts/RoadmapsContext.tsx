"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseErrorMessage, subscribeToTable } from "@/lib/supabase/realtime";
import {
  createRoadmap,
  deleteRoadmap,
  fetchRoadmaps,
} from "@/repositories/roadmaps.repository";
import type { CreateRoadmapInput, Roadmap } from "@/types/roadmap";

type RoadmapsContextValue = {
  roadmaps: Roadmap[];
  isLoaded: boolean;
  createRoadmap: (input: CreateRoadmapInput) => Promise<Roadmap | null>;
  deleteRoadmap: (id: string) => Promise<void>;
  refreshRoadmaps: () => Promise<void>;
};

const RoadmapsContext = createContext<RoadmapsContextValue | null>(null);

export function RoadmapsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const { success, error: toastError } = useToast();

  const refreshRoadmaps = useCallback(async () => {
    if (!user) {
      setRoadmaps([]);
      setIsLoaded(true);
      return;
    }

    const { roadmaps: nextRoadmaps, error } = await fetchRoadmaps(supabase, user.id);
    if (error) {
      toastError(getSupabaseErrorMessage(error, "Failed to load roadmaps"));
    } else {
      setRoadmaps(nextRoadmaps);
    }
    setIsLoaded(true);
  }, [supabase, toastError, user]);

  useEffect(() => {
    setIsLoaded(false);
    void refreshRoadmaps();
  }, [refreshRoadmaps]);

  useEffect(() => {
    if (!user) return;

    const channel = subscribeToTable(supabase, "roadmaps", user.id, () => {
      void refreshRoadmaps();
    });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase, user, refreshRoadmaps]);

  const createRoadmapEntry = useCallback(
    async (input: CreateRoadmapInput) => {
      if (!user) {
        toastError("You must be signed in to save roadmaps");
        return null;
      }

      const { roadmap, error } = await createRoadmap(supabase, user.id, input);
      if (error || !roadmap) {
        toastError(getSupabaseErrorMessage(error, "Failed to save roadmap"));
        return null;
      }

      success("Roadmap saved");
      await refreshRoadmaps();
      return roadmap;
    },
    [refreshRoadmaps, success, supabase, toastError, user]
  );

  const deleteRoadmapEntry = useCallback(
    async (id: string) => {
      if (!user) return;

      const { error } = await deleteRoadmap(supabase, id);
      if (error) {
        toastError(getSupabaseErrorMessage(error, "Failed to delete roadmap"));
        return;
      }

      success("Roadmap deleted");
      await refreshRoadmaps();
    },
    [refreshRoadmaps, success, supabase, toastError, user]
  );

  const value = useMemo(
    () => ({
      roadmaps,
      isLoaded,
      createRoadmap: createRoadmapEntry,
      deleteRoadmap: deleteRoadmapEntry,
      refreshRoadmaps,
    }),
    [roadmaps, isLoaded, createRoadmapEntry, deleteRoadmapEntry, refreshRoadmaps]
  );

  return <RoadmapsContext.Provider value={value}>{children}</RoadmapsContext.Provider>;
}

export function useRoadmaps() {
  const ctx = useContext(RoadmapsContext);
  if (!ctx) throw new Error("useRoadmaps must be used within RoadmapsProvider");
  return ctx;
}

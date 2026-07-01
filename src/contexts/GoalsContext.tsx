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
  createGoal as createGoalRepo,
  deleteGoal as deleteGoalRepo,
  fetchGoals,
  updateGoal as updateGoalRepo,
} from "@/repositories/goals.repository";
import type { CreateGoalInput, Goal, GoalStatus, UpdateGoalInput } from "@/types/goal";

function deriveStatus(progress: number, status?: GoalStatus): GoalStatus {
  if (status) return status;
  if (progress >= 100) return "completed";
  if (progress > 0) return "in-progress";
  return "not-started";
}

type GoalsContextValue = {
  goals: Goal[];
  isLoaded: boolean;
  stats: { total: number; active: number; completed: number };
  overallProgress: number;
  activeGoals: Goal[];
  createGoal: (input: CreateGoalInput) => Goal | null;
  updateGoal: (id: string, input: UpdateGoalInput) => boolean;
  updateProgress: (id: string, progress: number) => void;
  deleteGoal: (id: string) => void;
  refreshGoals: () => Promise<void>;
};

const GoalsContext = createContext<GoalsContextValue | null>(null);

export function GoalsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const { success, error: toastError } = useToast();

  const refreshGoals = useCallback(async () => {
    if (!user) {
      setGoals([]);
      setIsLoaded(true);
      return;
    }

    const { goals: nextGoals, error } = await fetchGoals(supabase, user.id);
    if (error) {
      toastError(getSupabaseErrorMessage(error, "Failed to load goals"));
    } else {
      setGoals(nextGoals);
    }
    setIsLoaded(true);
  }, [supabase, toastError, user]);

  useEffect(() => {
    setIsLoaded(false);
    void refreshGoals();
  }, [refreshGoals]);

  useEffect(() => {
    if (!user) return;

    const channel = subscribeToTable(supabase, "goals", user.id, () => {
      void refreshGoals();
    });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase, user, refreshGoals]);

  const createGoal = useCallback(
    (input: CreateGoalInput) => {
      if (!user) {
        toastError("You must be signed in to create goals");
        return null;
      }

      if (!input.title.trim()) {
        toastError("Goal title is required");
        return null;
      }

      const progress = Math.min(100, Math.max(0, input.progress ?? 0));

      void (async () => {
        const { error } = await createGoalRepo(supabase, user.id, {
          ...input,
          title: input.title.trim(),
          description: input.description?.trim() ?? "",
          progress,
          status: deriveStatus(progress, input.status),
        });

        if (error) {
          toastError(getSupabaseErrorMessage(error, "Failed to create goal"));
          return;
        }

        success("Goal created successfully");
        await refreshGoals();
      })();

      return null;
    },
    [refreshGoals, success, supabase, toastError, user]
  );

  const updateGoal = useCallback(
    (id: string, input: UpdateGoalInput) => {
      if (!user) return false;

      void (async () => {
        const progress =
          input.progress !== undefined
            ? Math.min(100, Math.max(0, input.progress))
            : undefined;

        const { error } = await updateGoalRepo(supabase, id, {
          ...input,
          title: input.title?.trim(),
          description: input.description?.trim(),
          progress,
          status:
            progress !== undefined
              ? deriveStatus(progress, input.status)
              : input.status,
        });

        if (error) {
          toastError(getSupabaseErrorMessage(error, "Failed to update goal"));
          return;
        }

        success("Goal updated successfully");
        await refreshGoals();
      })();

      return true;
    },
    [refreshGoals, success, supabase, toastError, user]
  );

  const updateProgress = useCallback(
    (id: string, progress: number) => {
      const clamped = Math.min(100, Math.max(0, progress));
      updateGoal(id, {
        progress: clamped,
        status:
          clamped >= 100 ? "completed" : clamped > 0 ? "in-progress" : "not-started",
      });
    },
    [updateGoal]
  );

  const deleteGoal = useCallback(
    (id: string) => {
      if (!user) return;

      void (async () => {
        const { error } = await deleteGoalRepo(supabase, id);
        if (error) {
          toastError(getSupabaseErrorMessage(error, "Failed to delete goal"));
          return;
        }
        success("Goal deleted");
        await refreshGoals();
      })();
    },
    [refreshGoals, success, supabase, toastError, user]
  );

  const stats = useMemo(
    () => ({
      total: goals.length,
      active: goals.filter((g) => g.status === "in-progress").length,
      completed: goals.filter((g) => g.status === "completed").length,
    }),
    [goals]
  );

  const overallProgress = useMemo(() => {
    if (!goals.length) return 0;
    const sum = goals.reduce((acc, g) => acc + g.progress, 0);
    return Math.round(sum / goals.length);
  }, [goals]);

  const activeGoals = useMemo(
    () =>
      goals
        .filter((g) => g.status !== "completed")
        .sort((a, b) => b.progress - a.progress)
        .slice(0, 3),
    [goals]
  );

  const value = useMemo(
    () => ({
      goals,
      isLoaded,
      stats,
      overallProgress,
      activeGoals,
      createGoal,
      updateGoal,
      updateProgress,
      deleteGoal,
      refreshGoals,
    }),
    [
      goals,
      isLoaded,
      stats,
      overallProgress,
      activeGoals,
      createGoal,
      updateGoal,
      updateProgress,
      deleteGoal,
      refreshGoals,
    ]
  );

  return <GoalsContext.Provider value={value}>{children}</GoalsContext.Provider>;
}

export function useGoals() {
  const ctx = useContext(GoalsContext);
  if (!ctx) throw new Error("useGoals must be used within GoalsProvider");
  return ctx;
}

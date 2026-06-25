"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { useToast } from "@/contexts/ToastContext";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { generateId } from "@/lib/id";
import { STORAGE_KEYS } from "@/lib/storage";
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
};

const GoalsContext = createContext<GoalsContextValue | null>(null);

export function GoalsProvider({ children }: { children: React.ReactNode }) {
  const [goals, setGoals, isLoaded] = useLocalStorage<Goal[]>(STORAGE_KEYS.GOALS, []);
  const { success, error } = useToast();

  const createGoal = useCallback(
    (input: CreateGoalInput) => {
      if (!input.title.trim()) {
        error("Goal title is required");
        return null;
      }

      const progress = Math.min(100, Math.max(0, input.progress ?? 0));
      const goal: Goal = {
        id: generateId(),
        title: input.title.trim(),
        description: input.description?.trim() ?? "",
        progress,
        deadline: input.deadline,
        status: deriveStatus(progress, input.status),
        category: input.category,
        createdAt: new Date().toISOString(),
      };

      setGoals((prev) => [goal, ...prev]);
      success("Goal created successfully");
      return goal;
    },
    [setGoals, success, error]
  );

  const updateGoal = useCallback(
    (id: string, input: UpdateGoalInput) => {
      let updated = false;

      setGoals((prev) =>
        prev.map((goal) => {
          if (goal.id !== id) return goal;
          updated = true;
          const progress =
            input.progress !== undefined
              ? Math.min(100, Math.max(0, input.progress))
              : goal.progress;
          const status = input.status ?? deriveStatus(progress, goal.status);

          return {
            ...goal,
            ...input,
            title: input.title !== undefined ? input.title.trim() : goal.title,
            description:
              input.description !== undefined
                ? input.description.trim()
                : goal.description,
            progress,
            status,
          };
        })
      );

      if (updated) success("Goal updated successfully");
      return updated;
    },
    [setGoals, success]
  );

  const updateProgress = useCallback(
    (id: string, progress: number) => {
      const clamped = Math.min(100, Math.max(0, progress));
      setGoals((prev) =>
        prev.map((goal) => {
          if (goal.id !== id) return goal;
          return {
            ...goal,
            progress: clamped,
            status:
              clamped >= 100
                ? "completed"
                : clamped > 0
                  ? "in-progress"
                  : "not-started",
          };
        })
      );
    },
    [setGoals]
  );

  const deleteGoal = useCallback(
    (id: string) => {
      setGoals((prev) => prev.filter((g) => g.id !== id));
      success("Goal deleted");
    },
    [setGoals, success]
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
    ]
  );

  return <GoalsContext.Provider value={value}>{children}</GoalsContext.Provider>;
}

export function useGoals() {
  const ctx = useContext(GoalsContext);
  if (!ctx) throw new Error("useGoals must be used within GoalsProvider");
  return ctx;
}

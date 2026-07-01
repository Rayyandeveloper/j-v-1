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
  createTask as createTaskRepo,
  deleteTask as deleteTaskRepo,
  fetchTasks,
  updateTask as updateTaskRepo,
} from "@/repositories/tasks.repository";
import type {
  CreateTaskInput,
  Task,
  TaskFilter,
  TaskPriority,
  TaskSort,
  UpdateTaskInput,
} from "@/types/task";

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export function filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
  switch (filter) {
    case "completed":
      return tasks.filter((t) => t.completed);
    case "pending":
      return tasks.filter((t) => !t.completed);
    case "high":
      return tasks.filter((t) => t.priority === "high" && !t.completed);
    default:
      return tasks;
  }
}

export function sortTasks(tasks: Task[], sort: TaskSort): Task[] {
  const sorted = [...tasks];

  switch (sort) {
    case "priority":
      return sorted.sort(
        (a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]
      );
    case "createdAt":
      return sorted.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    case "dueDate":
    default:
      return sorted.sort(
        (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      );
  }
}

export function searchTasks(tasks: Task[], query: string): Task[] {
  const q = query.trim().toLowerCase();
  if (!q) return tasks;
  return tasks.filter(
    (t) =>
      t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
  );
}

export function getHighestPriorityPendingTask(tasks: Task[]): Task | null {
  const pending = tasks.filter((t) => !t.completed);
  if (!pending.length) return null;

  return [...pending].sort((a, b) => {
    const priorityDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
    if (priorityDiff !== 0) return priorityDiff;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  })[0];
}

type TasksContextValue = {
  tasks: Task[];
  isLoaded: boolean;
  stats: { total: number; completed: number; pending: number };
  highestPriorityTask: Task | null;
  createTask: (input: CreateTaskInput) => Task | null;
  updateTask: (id: string, input: UpdateTaskInput) => boolean;
  deleteTask: (id: string) => void;
  toggleComplete: (id: string) => void;
  refreshTasks: () => Promise<void>;
};

const TasksContext = createContext<TasksContextValue | null>(null);

export function TasksProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const { success, error: toastError } = useToast();

  const refreshTasks = useCallback(async () => {
    if (!user) {
      setTasks([]);
      setIsLoaded(true);
      return;
    }

    const { tasks: nextTasks, error } = await fetchTasks(supabase, user.id);
    if (error) {
      toastError(getSupabaseErrorMessage(error, "Failed to load tasks"));
    } else {
      setTasks(nextTasks);
    }
    setIsLoaded(true);
  }, [supabase, toastError, user]);

  useEffect(() => {
    setIsLoaded(false);
    void refreshTasks();
  }, [refreshTasks]);

  useEffect(() => {
    if (!user) return;

    const channel = subscribeToTable(supabase, "tasks", user.id, () => {
      void refreshTasks();
    });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase, user, refreshTasks]);

  const createTask = useCallback(
    (input: CreateTaskInput) => {
      if (!user) {
        toastError("You must be signed in to create tasks");
        return null;
      }

      if (!input.title.trim()) {
        toastError("Task title is required");
        return null;
      }

      void (async () => {
        const { task, error } = await createTaskRepo(supabase, user.id, {
          ...input,
          title: input.title.trim(),
          description: input.description?.trim() ?? "",
        });

        if (error || !task) {
          toastError(getSupabaseErrorMessage(error, "Failed to create task"));
          return;
        }

        success("Task created successfully");
        await refreshTasks();
      })();

      return null;
    },
    [refreshTasks, success, supabase, toastError, user]
  );

  const updateTask = useCallback(
    (id: string, input: UpdateTaskInput) => {
      if (!user) return false;

      void (async () => {
        const { error } = await updateTaskRepo(supabase, id, {
          ...input,
          title: input.title?.trim(),
          description: input.description?.trim(),
        });

        if (error) {
          toastError(getSupabaseErrorMessage(error, "Failed to update task"));
          return;
        }

        success("Task updated successfully");
        await refreshTasks();
      })();

      return true;
    },
    [refreshTasks, success, supabase, toastError, user]
  );

  const deleteTask = useCallback(
    (id: string) => {
      if (!user) return;

      void (async () => {
        const { error } = await deleteTaskRepo(supabase, id);
        if (error) {
          toastError(getSupabaseErrorMessage(error, "Failed to delete task"));
          return;
        }
        success("Task deleted");
        await refreshTasks();
      })();
    },
    [refreshTasks, success, supabase, toastError, user]
  );

  const toggleComplete = useCallback(
    (id: string) => {
      const task = tasks.find((t) => t.id === id);
      if (!task) return;
      updateTask(id, { completed: !task.completed });
      success("Task status updated");
    },
    [tasks, updateTask, success]
  );

  const stats = useMemo(
    () => ({
      total: tasks.length,
      completed: tasks.filter((t) => t.completed).length,
      pending: tasks.filter((t) => !t.completed).length,
    }),
    [tasks]
  );

  const highestPriorityTask = useMemo(
    () => getHighestPriorityPendingTask(tasks),
    [tasks]
  );

  const value = useMemo(
    () => ({
      tasks,
      isLoaded,
      stats,
      highestPriorityTask,
      createTask,
      updateTask,
      deleteTask,
      toggleComplete,
      refreshTasks,
    }),
    [
      tasks,
      isLoaded,
      stats,
      highestPriorityTask,
      createTask,
      updateTask,
      deleteTask,
      toggleComplete,
      refreshTasks,
    ]
  );

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

export function useTasks() {
  const ctx = useContext(TasksContext);
  if (!ctx) throw new Error("useTasks must be used within TasksProvider");
  return ctx;
}

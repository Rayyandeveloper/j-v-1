"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { useToast } from "@/contexts/ToastContext";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { generateId } from "@/lib/id";
import { STORAGE_KEYS } from "@/lib/storage";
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
};

const TasksContext = createContext<TasksContextValue | null>(null);

export function TasksProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks, isLoaded] = useLocalStorage<Task[]>(STORAGE_KEYS.TASKS, []);
  const { success, error } = useToast();

  const createTask = useCallback(
    (input: CreateTaskInput) => {
      if (!input.title.trim()) {
        error("Task title is required");
        return null;
      }

      const task: Task = {
        id: generateId(),
        title: input.title.trim(),
        description: input.description?.trim() ?? "",
        priority: input.priority,
        dueDate: input.dueDate,
        completed: false,
        createdAt: new Date().toISOString(),
      };

      setTasks((prev) => [task, ...prev]);
      success("Task created successfully");
      return task;
    },
    [setTasks, success, error]
  );

  const updateTask = useCallback(
    (id: string, input: UpdateTaskInput) => {
      let updated = false;

      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== id) return task;
          updated = true;
          return {
            ...task,
            ...input,
            title: input.title !== undefined ? input.title.trim() : task.title,
            description:
              input.description !== undefined
                ? input.description.trim()
                : task.description,
          };
        })
      );

      if (updated) success("Task updated successfully");
      return updated;
    },
    [setTasks, success]
  );

  const deleteTask = useCallback(
    (id: string) => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
      success("Task deleted");
    },
    [setTasks, success]
  );

  const toggleComplete = useCallback(
    (id: string) => {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id ? { ...task, completed: !task.completed } : task
        )
      );
      success("Task status updated");
    },
    [setTasks, success]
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
    ]
  );

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

export function useTasks() {
  const ctx = useContext(TasksContext);
  if (!ctx) throw new Error("useTasks must be used within TasksProvider");
  return ctx;
}

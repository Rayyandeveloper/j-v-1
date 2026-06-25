"use client";

import { ToastProvider } from "@/contexts/ToastContext";
import { TasksProvider } from "@/contexts/TasksContext";
import { GoalsProvider } from "@/contexts/GoalsContext";
import { NotesProvider } from "@/contexts/NotesContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <TasksProvider>
        <GoalsProvider>
          <NotesProvider>{children}</NotesProvider>
        </GoalsProvider>
      </TasksProvider>
    </ToastProvider>
  );
}

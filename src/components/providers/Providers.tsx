"use client";

import { ToastProvider } from "@/contexts/ToastContext";
import { GeminiProvider } from "@/contexts/GeminiContext";
import { TasksProvider } from "@/contexts/TasksContext";
import { GoalsProvider } from "@/contexts/GoalsContext";
import { NotesProvider } from "@/contexts/NotesContext";
import { VoiceProvider } from "@/contexts/VoiceContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <GeminiProvider>
        <TasksProvider>
          <GoalsProvider>
            <NotesProvider>
              <VoiceProvider>{children}</VoiceProvider>
            </NotesProvider>
          </GoalsProvider>
        </TasksProvider>
      </GeminiProvider>
    </ToastProvider>
  );
}

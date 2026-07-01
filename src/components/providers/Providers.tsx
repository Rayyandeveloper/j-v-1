"use client";

import { ToastProvider } from "@/contexts/ToastContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { GeminiProvider } from "@/contexts/GeminiContext";
import { TasksProvider } from "@/contexts/TasksContext";
import { GoalsProvider } from "@/contexts/GoalsContext";
import { NotesProvider } from "@/contexts/NotesContext";
import { RoadmapsProvider } from "@/contexts/RoadmapsContext";
import { VoiceProvider } from "@/contexts/VoiceContext";
import { MigrationPrompt } from "@/components/auth/MigrationPrompt";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <GeminiProvider>
          <TasksProvider>
            <GoalsProvider>
              <NotesProvider>
                <RoadmapsProvider>
                  <VoiceProvider>
                    {children}
                    <MigrationPrompt />
                  </VoiceProvider>
                </RoadmapsProvider>
              </NotesProvider>
            </GoalsProvider>
          </TasksProvider>
        </GeminiProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

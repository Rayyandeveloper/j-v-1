"use client";

import { useMemo } from "react";
import { ModuleLayout } from "@/components/layout/ModuleLayout";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { useLocalStorage } from "@/hooks/useLocalStorage";

export default function SettingsPage() {
  const [theme, setTheme] = useLocalStorage<"dark" | "light">("jarvis-theme", "dark");
  const [voiceEnabled, setVoiceEnabled] = useLocalStorage<boolean>("jarvis-voice-enabled", true);
  const [aiMode, setAiMode] = useLocalStorage<"balanced" | "creative" | "precise">("jarvis-ai-mode", "balanced");
  const [notificationsEnabled, setNotificationsEnabled] = useLocalStorage<boolean>("jarvis-notifications-enabled", true);

  const themeDescription = useMemo(() => {
    if (theme === "dark") return "Dark mode with neon UI.";
    return "Light mode with bright backgrounds.";
  }, [theme]);

  return (
    <ModuleLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Settings</h1>
          <p className="mt-1 text-sm text-slate-500">Configure your profile, UI, voice, AI, and notification experience.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <GlassCard className="space-y-4">
            <p className="text-lg font-semibold text-white">Theme settings</p>
            <div className="space-y-3">
              <div className="rounded-2xl border border-white/[0.06] bg-[#020617]/70 p-4">
                <p className="text-sm text-slate-300">Mode</p>
                <div className="mt-3 flex gap-2">
                  <Button variant={theme === "dark" ? "primary" : "secondary"} size="sm" onClick={() => setTheme("dark")}>Dark</Button>
                  <Button variant={theme === "light" ? "primary" : "secondary"} size="sm" onClick={() => setTheme("light")}>Light</Button>
                </div>
                <p className="mt-2 text-xs text-slate-500">{themeDescription}</p>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="space-y-4">
            <p className="text-lg font-semibold text-white">Voice settings</p>
            <div className="rounded-2xl border border-white/[0.06] bg-[#020617]/70 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-300">Voice assistant</p>
                  <p className="text-xs text-slate-500">Toggle spoken responses and commands.</p>
                </div>
                <Button variant={voiceEnabled ? "primary" : "secondary"} size="sm" onClick={() => setVoiceEnabled((prev) => !prev)}>
                  {voiceEnabled ? "Enabled" : "Disabled"}
                </Button>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="space-y-4">
            <p className="text-lg font-semibold text-white">AI settings</p>
            <div className="rounded-2xl border border-white/[0.06] bg-[#020617]/70 p-4 space-y-3">
              {[
                { key: "balanced", label: "Balanced" },
                { key: "creative", label: "Creative" },
                { key: "precise", label: "Precise" },
              ].map((option) => (
                <Button
                  key={option.key}
                  variant={aiMode === option.key ? "primary" : "secondary"}
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => setAiMode(option.key as "balanced" | "creative" | "precise")}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="space-y-4">
            <p className="text-lg font-semibold text-white">Notification settings</p>
            <div className="rounded-2xl border border-white/[0.06] bg-[#020617]/70 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-300">Browser notifications</p>
                  <p className="text-xs text-slate-500">Enable task reminders and deadline alerts.</p>
                </div>
                <Button variant={notificationsEnabled ? "primary" : "secondary"} size="sm" onClick={() => setNotificationsEnabled((prev) => !prev)}>
                  {notificationsEnabled ? "On" : "Off"}
                </Button>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </ModuleLayout>
  );
}

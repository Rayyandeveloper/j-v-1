"use client";

import { useEffect, useMemo, useState } from "react";
import { ModuleLayout } from "@/components/layout/ModuleLayout";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useLocalStorage } from "@/hooks/useLocalStorage";

type FocusMode = "focus" | "break";

type FocusSession = {
  id: string;
  mode: FocusMode;
  duration: number;
  completedAt: string;
};

export default function FocusPage() {
  const [mode, setMode] = useState<FocusMode>("focus");
  const [focusDuration, setFocusDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);
  const [secondsLeft, setSecondsLeft] = useState(focusDuration * 60);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useLocalStorage<FocusSession[]>("jarvis-focus-history", []);

  useEffect(() => {
    setSecondsLeft((mode === "focus" ? focusDuration : breakDuration) * 60);
  }, [focusDuration, breakDuration, mode]);

  useEffect(() => {
    if (!running) return;

    const interval = window.setInterval(() => {
      setSecondsLeft((current) => current - 1);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [running]);

  useEffect(() => {
    if (!running || secondsLeft > 0) return;

    const nextMode: FocusMode = mode === "focus" ? "break" : "focus";
    const completedSession: FocusSession = {
      id: crypto.randomUUID(),
      mode,
      duration: (mode === "focus" ? focusDuration : breakDuration) * 60,
      completedAt: new Date().toISOString(),
    };

    setSessions((prev) => [completedSession, ...prev].slice(0, 10));
    setMode(nextMode);
    setRunning(false);
  }, [running, secondsLeft, mode, focusDuration, breakDuration, setSessions]);

  const progress = useMemo(() => {
    const total = (mode === "focus" ? focusDuration : breakDuration) * 60;
    return total ? Math.round(((total - secondsLeft) / total) * 100) : 0;
  }, [focusDuration, breakDuration, mode, secondsLeft]);

  const formatTime = (value: number) => `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;

  return (
    <ModuleLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Focus Mode</h1>
          <p className="mt-1 text-sm text-slate-500">Use Pomodoro-style sessions to stay productive and avoid burnout.</p>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
          <GlassCard className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-lg font-semibold text-white">{mode === "focus" ? "Focus Session" : "Break Session"}</p>
                <p className="text-sm text-slate-500">{mode === "focus" ? "Stay in flow with a focused work block." : "Pause and recharge with a quick break."}</p>
              </div>
              <span className="rounded-full border border-[#00E5FF]/20 bg-[#00E5FF]/10 px-3 py-1 text-sm text-[#00E5FF]">
                {mode === "focus" ? "Focus" : "Break"}
              </span>
            </div>

            <div className="rounded-3xl border border-white/[0.08] bg-[#020617]/70 p-8 text-center">
              <p className="text-7xl font-semibold tracking-[0.2em] text-white">{formatTime(secondsLeft)}</p>
              <div className="mx-auto mt-6 h-2 w-full max-w-md rounded-full bg-white/[0.06]">
                <div className="h-2 rounded-full bg-gradient-to-r from-[#00E5FF] to-[#00BFFF]" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <Button onClick={() => setRunning(true)} disabled={running}>
                <Icon name="play" size={16} />
                Start
              </Button>
              <Button variant="secondary" onClick={() => setRunning(false)} disabled={!running}>
                Pause
              </Button>
              <Button variant="ghost" onClick={() => {
                setRunning(false);
                setSecondsLeft((mode === "focus" ? focusDuration : breakDuration) * 60);
              }}>
                Reset
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-sm text-slate-400">
                Focus minutes
                <input
                  type="number"
                  min={10}
                  max={60}
                  value={focusDuration}
                  onChange={(event) => setFocusDuration(Number(event.target.value))}
                  className="w-full rounded-xl border border-white/[0.08] bg-[#020617]/70 px-3 py-2 text-sm text-white"
                />
              </label>
              <label className="space-y-1 text-sm text-slate-400">
                Break minutes
                <input
                  type="number"
                  min={3}
                  max={30}
                  value={breakDuration}
                  onChange={(event) => setBreakDuration(Number(event.target.value))}
                  className="w-full rounded-xl border border-white/[0.08] bg-[#020617]/70 px-3 py-2 text-sm text-white"
                />
              </label>
            </div>
          </GlassCard>

          <GlassCard className="space-y-4">
            <div>
              <p className="text-lg font-semibold text-white">Focus statistics</p>
              <p className="text-sm text-slate-500">Session history and consistency.</p>
            </div>
            <div className="rounded-2xl border border-white/[0.06] bg-[#020617]/70 p-4">
              <div className="grid gap-3">
                <div className="flex items-center justify-between text-sm text-slate-400">
                  <span>Completed sessions</span>
                  <span>{sessions.filter((session) => session.mode === "focus").length}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-slate-400">
                  <span>Total break sessions</span>
                  <span>{sessions.filter((session) => session.mode === "break").length}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-slate-400">
                  <span>Last session</span>
                  <span>{sessions[0] ? new Date(sessions[0].completedAt).toLocaleDateString() : "None"}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {sessions.length === 0 ? (
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-4 text-sm text-slate-500">
                  Your recent focus sessions will appear here.
                </div>
              ) : (
                sessions.slice(0, 5).map((session) => (
                  <div key={session.id} className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-white">{session.mode === "focus" ? "Focus" : "Break"} session</p>
                        <p className="text-xs text-slate-500">Completed on {new Date(session.completedAt).toLocaleString()}</p>
                      </div>
                      <span className="text-sm text-slate-400">{Math.round(session.duration / 60)} min</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </ModuleLayout>
  );
}

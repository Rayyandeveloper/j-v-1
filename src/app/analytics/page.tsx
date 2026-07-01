"use client";

import { useMemo } from "react";
import { ModuleLayout } from "@/components/layout/ModuleLayout";
import { GlassCard } from "@/components/ui/GlassCard";
import { useGoals } from "@/hooks/useGoals";
import { useTasks } from "@/hooks/useTasks";
import { useNotes } from "@/hooks/useNotes";
import { useRoadmaps } from "@/hooks/useRoadmaps";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { Project } from "@/types/project";

const weeklyActivity = [
  { day: "Mon", value: 3 },
  { day: "Tue", value: 5 },
  { day: "Wed", value: 4 },
  { day: "Thu", value: 6 },
  { day: "Fri", value: 5 },
  { day: "Sat", value: 2 },
  { day: "Sun", value: 3 },
];

export default function AnalyticsPage() {
  const { tasks } = useTasks();
  const { goals } = useGoals();
  const { notes } = useNotes();
  const { roadmaps } = useRoadmaps();
  const [projects] = useLocalStorage<Project[]>("jarvis-projects", []);

  const taskCompletionRate = useMemo(
    () => (tasks.length ? Math.round((tasks.filter((task) => task.completed).length / tasks.length) * 100) : 0),
    [tasks]
  );

  const goalCompletionRate = useMemo(
    () => (goals.length ? Math.round((goals.filter((goal) => goal.status === "completed").length / goals.length) * 100) : 0),
    [goals]
  );

  const activeProjects = useMemo(() => projects.filter((project) => project.status === "active").length, [projects]);

  return (
    <ModuleLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Analytics</h1>
          <p className="mt-1 text-sm text-slate-500">Track productivity, project momentum, and AI usage across your workspace.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Task completion", value: `${taskCompletionRate}%`, description: `${tasks.filter((task) => task.completed).length} of ${tasks.length}` },
            { label: "Goal completion", value: `${goalCompletionRate}%`, description: `${goals.filter((goal) => goal.status === "completed").length} completed` },
            { label: "Active projects", value: `${activeProjects}`, description: `${projects.length} total` },
            { label: "AI sessions", value: "18", description: "Gemini interactions" },
          ].map((metric) => (
            <GlassCard key={metric.label}>
              <p className="text-sm text-slate-400">{metric.label}</p>
              <p className="mt-2 text-2xl font-semibold text-white">{metric.value}</p>
              <p className="mt-2 text-xs text-slate-500">{metric.description}</p>
            </GlassCard>
          ))}
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
          <GlassCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg font-semibold text-white">Weekly activity</p>
                <p className="text-sm text-slate-500">Hours of focus and task momentum.</p>
              </div>
              <span className="text-xs text-slate-400">Bar chart</span>
            </div>
            <div className="mt-5 flex items-end gap-3">
              {weeklyActivity.map((item) => (
                <div key={item.day} className="flex-1 text-center">
                  <div
                    className="mx-auto h-40 rounded-2xl bg-gradient-to-t from-[#00E5FF]/60 to-transparent"
                    style={{ height: `${item.value * 12 + 20}px` }}
                  />
                  <p className="mt-2 text-sm text-slate-400">{item.day}</p>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="space-y-4">
            <div>
              <p className="text-lg font-semibold text-white">Usage trends</p>
              <p className="text-sm text-slate-500">AI vs voice vs focus sessions.</p>
            </div>
            <div className="space-y-3">
              {[
                { label: "AI usage", value: 45, color: "bg-cyan-500" },
                { label: "Voice assistant", value: 25, color: "bg-violet-500" },
                { label: "Focus sessions", value: 30, color: "bg-orange-500" },
              ].map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-sm text-slate-400">
                    <span>{item.label}</span>
                    <span>{item.value}%</span>
                  </div>
                  <div className="h-3 rounded-full bg-white/[0.08]">
                    <div className={`${item.color} h-full rounded-full`} style={{ width: `${item.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <GlassCard>
            <p className="text-lg font-semibold text-white">Monthly summary</p>
            <div className="mt-4 grid gap-3">
              <div className="rounded-2xl border border-white/[0.06] bg-[#020617]/70 p-4">
                <p className="text-sm text-slate-400">Completed tasks</p>
                <p className="mt-2 text-2xl font-semibold text-white">{tasks.filter((task) => task.completed).length}</p>
              </div>
              <div className="rounded-2xl border border-white/[0.06] bg-[#020617]/70 p-4">
                <p className="text-sm text-slate-400">New goals</p>
                <p className="mt-2 text-2xl font-semibold text-white">{goals.length}</p>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <p className="text-lg font-semibold text-white">Project and roadmap health</p>
            <div className="mt-4 grid gap-3">
              <div className="rounded-2xl border border-white/[0.06] bg-[#020617]/70 p-4">
                <p className="text-sm text-slate-400">Roadmaps added</p>
                <p className="mt-2 text-2xl font-semibold text-white">{roadmaps.length}</p>
              </div>
              <div className="rounded-2xl border border-white/[0.06] bg-[#020617]/70 p-4">
                <p className="text-sm text-slate-400">Projects tracked</p>
                <p className="mt-2 text-2xl font-semibold text-white">{projects.length}</p>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </ModuleLayout>
  );
}

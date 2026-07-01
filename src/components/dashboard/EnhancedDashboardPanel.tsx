"use client";

import { useMemo } from "react";
import { useGoals } from "@/hooks/useGoals";
import { useNotes } from "@/hooks/useNotes";
import { useTasks } from "@/hooks/useTasks";
import { useRoadmaps } from "@/contexts/RoadmapsContext";
import { buildInsights } from "@/lib/insights";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { Project } from "@/types/project";

export function EnhancedDashboardPanel() {
  const { tasks } = useTasks();
  const { goals } = useGoals();
  const { notes } = useNotes();
  const { roadmaps } = useRoadmaps();
  const [projects] = useLocalStorage<Project[]>("jarvis-projects", []);

  const insights = useMemo(() => buildInsights(tasks, goals, notes, roadmaps, projects), [tasks, goals, notes, roadmaps, projects]);
  const upcomingDeadlines = useMemo(() => {
    return [...goals]
      .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
      .slice(0, 3);
  }, [goals]);

  const focusSummary = useMemo(() => {
    const pendingTasks = tasks.filter((task) => !task.completed).length;
    const completedTasks = tasks.filter((task) => task.completed).length;
    return {
      pendingTasks,
      completedTasks,
      completionRate: tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0,
    };
  }, [tasks]);

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <GlassCard className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-white">Recent activity</p>
            <p className="text-xs text-slate-500">Fresh signals from your workspace</p>
          </div>
          <div className="rounded-full border border-[#00E5FF]/20 bg-[#00E5FF]/10 p-2 text-[#00E5FF]">
            <Icon name="sparkles" size={16} />
          </div>
        </div>
        <div className="space-y-3">
          {insights.map((item, index) => (
            <div key={`${item.title}-${index}`} className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
              <div className="flex items-start gap-2">
                <span className="mt-0.5 rounded-full bg-[#00E5FF]/15 p-1.5 text-[#00E5FF]">
                  <Icon name="lightbulb" size={14} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <p className="text-xs text-slate-500">{item.detail}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-white">Upcoming deadlines</p>
            <p className="text-xs text-slate-500">The next important milestones</p>
          </div>
          <div className="rounded-full border border-orange-500/20 bg-orange-500/10 p-2 text-orange-400">
            <Icon name="clock" size={16} />
          </div>
        </div>
        <div className="space-y-3">
          {upcomingDeadlines.map((goal) => (
            <div key={goal.id} className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-white">{goal.title}</p>
                <span className="text-[11px] text-slate-400">{new Date(goal.deadline).toLocaleDateString()}</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">Progress {goal.progress}%</p>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-white">Focus session summary</p>
            <p className="text-xs text-slate-500">Progress snapshot</p>
          </div>
          <div className="rounded-full border border-green-500/20 bg-green-500/10 p-2 text-green-400">
            <Icon name="play" size={16} />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Completed</p>
            <p className="mt-1 text-lg font-semibold text-white">{focusSummary.completedTasks}</p>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Pending</p>
            <p className="mt-1 text-lg font-semibold text-white">{focusSummary.pendingTasks}</p>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Rate</p>
            <p className="mt-1 text-lg font-semibold text-white">{focusSummary.completionRate}%</p>
          </div>
        </div>
      </GlassCard>

      <GlassCard className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-white">Calendar preview</p>
            <p className="text-xs text-slate-500">Today’s priorities</p>
          </div>
          <div className="rounded-full border border-[#00E5FF]/20 bg-[#00E5FF]/10 p-2 text-[#00E5FF]">
            <Icon name="calendar" size={16} />
          </div>
        </div>
        <div className="space-y-2">
          {tasks.slice(0, 3).map((task) => (
            <div key={task.id} className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3 text-sm text-slate-300">
              {task.title}
              <div className="mt-1 text-xs text-slate-500">{new Date(task.dueDate).toLocaleDateString()}</div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

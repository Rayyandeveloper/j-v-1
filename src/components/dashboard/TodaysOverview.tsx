"use client";

import Link from "next/link";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { LoadingState } from "@/components/ui/LoadingState";
import { useGoals } from "@/hooks/useGoals";
import { useNotes } from "@/hooks/useNotes";
import { useTasks } from "@/hooks/useTasks";
import { cn } from "@/lib/utils";

const colorMap = {
  cyan: {
    bg: "bg-[#00E5FF]/10",
    text: "text-[#00E5FF]",
    border: "border-[#00E5FF]/20",
  },
  green: {
    bg: "bg-[#22C55E]/10",
    text: "text-[#22C55E]",
    border: "border-[#22C55E]/20",
  },
  purple: {
    bg: "bg-[#8B5CF6]/10",
    text: "text-[#8B5CF6]",
    border: "border-[#8B5CF6]/20",
  },
  orange: {
    bg: "bg-[#F59E0B]/10",
    text: "text-[#F59E0B]",
    border: "border-[#F59E0B]/20",
  },
};

export function TodaysOverview() {
  const { stats: taskStats, isLoaded: tasksLoaded } = useTasks();
  const { stats: goalStats, isLoaded: goalsLoaded } = useGoals();
  const { stats: noteStats, isLoaded: notesLoaded } = useNotes();

  const isLoaded = tasksLoaded && goalsLoaded && notesLoaded;

  const stats = [
    {
      id: "total-tasks",
      label: "Total Tasks",
      value: String(taskStats.total),
      icon: "check-square",
      color: "cyan" as const,
    },
    {
      id: "completed-tasks",
      label: "Completed Tasks",
      value: String(taskStats.completed),
      icon: "check-circle",
      color: "green" as const,
    },
    {
      id: "active-goals",
      label: "Active Goals",
      value: String(goalStats.active),
      icon: "target",
      color: "purple" as const,
    },
    {
      id: "total-notes",
      label: "Total Notes",
      value: String(noteStats.total),
      icon: "file-text",
      color: "orange" as const,
    },
  ];

  return (
    <GlassCard>
      <h3 className="mb-4 text-sm font-semibold text-white">Today&apos;s Overview</h3>
      {!isLoaded ? (
        <LoadingState label="Loading overview..." />
      ) : (
        <div className="space-y-3">
          {stats.map((stat) => {
            const colors = colorMap[stat.color];
            return (
              <div
                key={stat.id}
                className="flex items-center gap-3 rounded-xl border border-white/[0.04] bg-white/[0.02] p-3 transition-colors hover:bg-white/[0.04]"
              >
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-lg border",
                    colors.bg,
                    colors.border
                  )}
                >
                  <Icon name={stat.icon} size={16} className={colors.text} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-bold leading-none text-white">{stat.value}</p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500">{stat.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </GlassCard>
  );
}

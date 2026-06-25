"use client";

import Link from "next/link";
import { GlassCard } from "@/components/ui/GlassCard";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { LoadingState } from "@/components/ui/LoadingState";
import { useTasks } from "@/hooks/useTasks";
import { capitalize, formatDueDate } from "@/lib/utils";

export function CurrentTaskCard() {
  const { highestPriorityTask, isLoaded } = useTasks();

  if (!isLoaded) {
    return (
      <GlassCard glow>
        <LoadingState label="Loading current task..." />
      </GlassCard>
    );
  }

  if (!highestPriorityTask) {
    return (
      <GlassCard glow>
        <div className="flex flex-col items-center py-6 text-center">
          <Icon name="check-circle" size={28} className="mb-2 text-slate-600" />
          <p className="text-sm font-medium text-slate-400">No pending tasks</p>
          <Link
            href="/tasks?action=create"
            className="mt-3 text-xs font-medium text-[#00E5FF] hover:underline"
          >
            Add a task
          </Link>
        </div>
      </GlassCard>
    );
  }

  const task = highestPriorityTask;

  return (
    <GlassCard glow>
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#22C55E]/10">
            <Icon name="check" size={16} className="text-[#22C55E]" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">{task.title}</h3>
            {task.description && (
              <p className="text-[11px] text-slate-500 line-clamp-1">{task.description}</p>
            )}
          </div>
        </div>
        <Link href="/tasks" className="text-xs font-medium text-[#00E5FF] hover:underline">
          View
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-[11px] text-slate-500">{formatDueDate(task.dueDate)}</span>
        <Badge
          variant={task.priority === "high" ? "danger" : task.priority === "medium" ? "warning" : "default"}
          dot
        >
          {capitalize(task.priority)} Priority
        </Badge>
        <Badge variant="info" dot>
          Pending
        </Badge>
      </div>
    </GlassCard>
  );
}

"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { formatShortDate } from "@/lib/utils";
import { GOAL_CATEGORIES, GOAL_STATUSES } from "@/types/goal";
import type { Goal } from "@/types/goal";

type GoalCardProps = {
  goal: Goal;
  colorIndex?: number;
  onEdit: (goal: Goal) => void;
  onDelete: (id: string) => void;
  onProgressChange: (id: string, progress: number) => void;
};

const barColors = ["green", "purple", "orange", "cyan"] as const;

const statusVariant = {
  "not-started": "default" as const,
  "in-progress": "info" as const,
  completed: "success" as const,
};

export function GoalCard({
  goal,
  colorIndex = 0,
  onEdit,
  onDelete,
  onProgressChange,
}: GoalCardProps) {
  const categoryLabel =
    GOAL_CATEGORIES.find((c) => c.value === goal.category)?.label ?? goal.category;
  const statusLabel =
    GOAL_STATUSES.find((s) => s.value === goal.status)?.label ?? goal.status;

  return (
    <GlassCard hover={false} className="group">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-white">{goal.title}</h3>
          {goal.description && (
            <p className="mt-1 text-xs text-slate-500 line-clamp-2">{goal.description}</p>
          )}
        </div>
        <div className="flex shrink-0 gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <Button variant="ghost" size="sm" onClick={() => onEdit(goal)} aria-label="Edit goal">
            <Icon name="edit" size={14} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(goal.id)}
            aria-label="Delete goal"
            className="hover:text-red-400"
          >
            <Icon name="trash" size={14} />
          </Button>
        </div>
      </div>

      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs text-slate-400">Progress</span>
        <span className="text-xs font-bold text-[#00E5FF]">{goal.progress}%</span>
      </div>
      <ProgressBar
        value={goal.progress}
        color={barColors[colorIndex % barColors.length]}
        height="md"
      />

      <input
        type="range"
        min={0}
        max={100}
        value={goal.progress}
        onChange={(e) => onProgressChange(goal.id, Number(e.target.value))}
        className="mt-3 w-full accent-[#00E5FF]"
        aria-label="Update goal progress"
      />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Badge variant={statusVariant[goal.status]} dot>
          {statusLabel}
        </Badge>
        <Badge variant="default">{categoryLabel}</Badge>
        <span className="text-[11px] text-slate-500">
          Deadline {formatShortDate(goal.deadline)}
        </span>
      </div>
    </GlassCard>
  );
}

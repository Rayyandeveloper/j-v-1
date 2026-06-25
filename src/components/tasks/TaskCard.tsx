"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { formatShortDate, capitalize } from "@/lib/utils";
import type { Task } from "@/types/task";
import { cn } from "@/lib/utils";

type TaskCardProps = {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
};

const priorityVariant = {
  low: "default" as const,
  medium: "warning" as const,
  high: "danger" as const,
};

export function TaskCard({ task, onToggle, onEdit, onDelete }: TaskCardProps) {
  return (
    <GlassCard hover={false} className="group">
      <div className="flex items-start gap-3">
        <button
          onClick={() => onToggle(task.id)}
          className={cn(
            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all",
            task.completed
              ? "border-[#22C55E]/50 bg-[#22C55E]/20 text-[#22C55E]"
              : "border-white/20 hover:border-[#00E5FF]/50"
          )}
          aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
        >
          {task.completed && <Icon name="check" size={12} />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3
                className={cn(
                  "text-sm font-semibold text-white",
                  task.completed && "text-slate-500 line-through"
                )}
              >
                {task.title}
              </h3>
              {task.description && (
                <p className="mt-1 text-xs text-slate-500 line-clamp-2">{task.description}</p>
              )}
            </div>
            <div className="flex shrink-0 gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
              <Button variant="ghost" size="sm" onClick={() => onEdit(task)} aria-label="Edit task">
                <Icon name="edit" size={14} />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(task.id)}
                aria-label="Delete task"
                className="hover:text-red-400"
              >
                <Icon name="trash" size={14} />
              </Button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge variant={priorityVariant[task.priority]} dot>
              {capitalize(task.priority)} Priority
            </Badge>
            <span className="text-[11px] text-slate-500">
              Due {formatShortDate(task.dueDate)}
            </span>
            {task.completed && (
              <Badge variant="success" dot>
                Completed
              </Badge>
            )}
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

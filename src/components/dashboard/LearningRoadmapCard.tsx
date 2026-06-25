"use client";

import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { roadmapSteps } from "@/data/dashboard";
import { cn } from "@/lib/utils";

export function LearningRoadmapCard() {
  return (
    <GlassCard>
      <h3 className="mb-4 text-sm font-semibold text-white">Learning Roadmap</h3>

      <div className="space-y-1">
        {roadmapSteps.map((step, i) => (
          <motion.div
            key={step.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.1 }}
            className="flex items-center gap-3 rounded-lg p-2.5 transition-colors hover:bg-white/[0.03]"
          >
            {/* Step indicator */}
            <div
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                step.status === "completed" &&
                  "bg-[#22C55E]/15 text-[#22C55E] ring-1 ring-[#22C55E]/30",
                step.status === "in-progress" &&
                  "bg-[#00E5FF]/15 text-[#00E5FF] ring-1 ring-[#00E5FF]/40 shadow-[0_0_12px_rgba(0,229,255,0.2)]",
                step.status === "locked" &&
                  "bg-white/5 text-slate-600 ring-1 ring-white/10"
              )}
            >
              {step.status === "completed" ? (
                <Icon name="check" size={14} />
              ) : step.status === "locked" ? (
                <Icon name="lock" size={12} />
              ) : (
                step.id
              )}
            </div>

            {/* Step content */}
            <div className="flex-1 min-w-0">
              <p
                className={cn(
                  "text-[13px] font-medium",
                  step.status === "locked" ? "text-slate-600" : "text-slate-200"
                )}
              >
                {step.title}
              </p>
            </div>

            {/* Status label */}
            <span
              className={cn(
                "shrink-0 text-[10px] font-medium uppercase tracking-wider",
                step.status === "completed" && "text-[#22C55E]",
                step.status === "in-progress" && "text-[#00E5FF]",
                step.status === "locked" && "text-slate-600"
              )}
            >
              {step.status === "completed"
                ? "Done"
                : step.status === "in-progress"
                  ? "Active"
                  : "Locked"}
            </span>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  );
}

"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { CircularProgress } from "@/components/ui/CircularProgress";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { LoadingState } from "@/components/ui/LoadingState";
import { useGoals } from "@/hooks/useGoals";

const barColors = ["green", "purple", "orange"] as const;

export function GoalsProgressCard() {
  const { overallProgress, activeGoals, goals, isLoaded } = useGoals();

  const displayGoals = activeGoals.length > 0 ? activeGoals : goals.slice(0, 3);

  return (
    <GlassCard>
      <h3 className="mb-4 text-sm font-semibold text-white">Goals Progress</h3>

      {!isLoaded ? (
        <LoadingState label="Loading goals..." />
      ) : goals.length === 0 ? (
        <div className="py-6 text-center">
          <p className="text-sm text-slate-500">No goals yet</p>
          <Link
            href="/goals?action=create"
            className="mt-2 inline-block text-xs font-medium text-[#00E5FF] hover:underline"
          >
            Create your first goal
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-5 flex justify-center">
            <CircularProgress
              value={overallProgress}
              size={130}
              strokeWidth={9}
              label="Overall"
              sublabel="Progress"
            />
          </div>

          <div className="space-y-3">
            {displayGoals.map((goal, i) => (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 + i * 0.1 }}
              >
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[12px] font-medium text-slate-300">{goal.title}</span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {goal.progress}%
                  </span>
                </div>
                <ProgressBar
                  value={goal.progress}
                  color={barColors[i % barColors.length]}
                />
              </motion.div>
            ))}
          </div>

          <Link href="/goals">
            <motion.span
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="mt-4 block w-full rounded-xl border border-white/[0.08] bg-white/[0.02] py-2.5 text-center text-xs font-medium text-slate-400 transition-colors hover:border-[#00E5FF]/20 hover:text-[#00E5FF]"
            >
              View All Goals
            </motion.span>
          </Link>
        </>
      )}
    </GlassCard>
  );
}

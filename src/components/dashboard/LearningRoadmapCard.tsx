"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { LoadingState } from "@/components/ui/LoadingState";
import { useRoadmaps } from "@/hooks/useRoadmaps";
import { cn } from "@/lib/utils";

export function LearningRoadmapCard() {
  const { roadmaps, isLoaded } = useRoadmaps();
  const displayRoadmaps = roadmaps.slice(0, 4);

  return (
    <GlassCard>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">Learning Roadmaps</h3>
        <Link href="/planner" className="text-[11px] font-medium text-[#00E5FF] hover:underline">
          Generate
        </Link>
      </div>

      {!isLoaded ? (
        <LoadingState label="Loading roadmaps..." />
      ) : displayRoadmaps.length === 0 ? (
        <div className="py-6 text-center">
          <p className="text-sm text-slate-500">No roadmaps saved yet</p>
          <Link
            href="/planner"
            className="mt-2 inline-block text-xs font-medium text-[#00E5FF] hover:underline"
          >
            Create your first roadmap
          </Link>
        </div>
      ) : (
        <div className="space-y-1">
          {displayRoadmaps.map((roadmap, i) => (
            <motion.div
              key={roadmap.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              className="flex items-center gap-3 rounded-lg p-2.5 transition-colors hover:bg-white/[0.03]"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#00E5FF]/15 text-[#00E5FF] ring-1 ring-[#00E5FF]/40">
                <Icon name="map" size={13} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-slate-200">{roadmap.title}</p>
                <p className="truncate text-[11px] text-slate-500">
                  {new Date(roadmap.createdAt).toLocaleDateString()}
                </p>
              </div>

              <span
                className={cn(
                  "shrink-0 text-[10px] font-medium uppercase tracking-wider text-[#00E5FF]"
                )}
              >
                Saved
              </span>
            </motion.div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}

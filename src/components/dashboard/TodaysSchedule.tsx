"use client";

import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { scheduleEvents } from "@/data/dashboard";
import { cn } from "@/lib/utils";

const dotColors = {
  green: "bg-[#22C55E] shadow-[0_0_8px_rgba(34,197,94,0.5)]",
  cyan: "bg-[#00E5FF] shadow-[0_0_8px_rgba(0,229,255,0.5)]",
  orange: "bg-[#F59E0B] shadow-[0_0_8px_rgba(245,158,11,0.5)]",
  purple: "bg-[#8B5CF6] shadow-[0_0_8px_rgba(139,92,246,0.5)]",
};

export function TodaysSchedule() {
  return (
    <GlassCard>
      <h3 className="mb-4 text-sm font-semibold text-white">Today&apos;s Schedule</h3>

      <div className="relative space-y-0">
        {/* Timeline line */}
        <div className="absolute left-[52px] top-2 bottom-8 w-px bg-gradient-to-b from-[#00E5FF]/30 via-white/10 to-transparent" />

        {scheduleEvents.map((event, i) => (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 + i * 0.1 }}
            className="relative flex items-start gap-3 py-2.5"
          >
            <span className="w-[48px] shrink-0 text-right text-[11px] font-medium text-slate-500">
              {event.time}
            </span>
            <div className="relative flex flex-col items-center">
              <div className={cn("z-10 h-2.5 w-2.5 rounded-full", dotColors[event.color])} />
            </div>
            <div className="flex-1 min-w-0 pt-0.5">
              <p className="text-[13px] font-medium text-slate-200">{event.title}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="mt-3 w-full rounded-xl border border-white/[0.08] bg-white/[0.02] py-2.5 text-xs font-medium text-slate-400 transition-colors hover:border-[#00E5FF]/20 hover:text-[#00E5FF]"
      >
        View Full Calendar
      </motion.button>
    </GlassCard>
  );
}

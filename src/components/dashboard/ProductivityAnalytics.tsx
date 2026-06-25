"use client";

import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { focusHoursGrowth, focusHoursTotal, weeklyProductivity } from "@/data/dashboard";

export function ProductivityAnalytics() {
  const maxHours = Math.max(...weeklyProductivity.map((d) => d.hours));

  return (
    <GlassCard>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">Productivity</h3>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-500">Focus Hours</span>
          <span className="text-sm font-bold text-white">{focusHoursTotal}h</span>
          <span className="rounded-full bg-[#22C55E]/10 px-2 py-0.5 text-[10px] font-semibold text-[#22C55E]">
            +{focusHoursGrowth}%
          </span>
        </div>
      </div>

      {/* Bar chart */}
      <div className="flex items-end justify-between gap-1.5 h-[100px] px-1">
        {weeklyProductivity.map((day, i) => {
          const heightPercent = (day.hours / maxHours) * 100;
          return (
            <div key={day.day} className="flex flex-1 flex-col items-center gap-1.5">
              <motion.div
                className="w-full rounded-t-md bg-gradient-to-t from-[#00BFFF]/40 to-[#00E5FF]"
                style={{
                  boxShadow: "0 0 8px rgba(0,229,255,0.2)",
                }}
                initial={{ height: 0 }}
                animate={{ height: `${heightPercent}%` }}
                transition={{ duration: 0.8, delay: 0.3 + i * 0.08, ease: "easeOut" }}
              />
              <span className="text-[10px] font-medium text-slate-500">{day.day}</span>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}

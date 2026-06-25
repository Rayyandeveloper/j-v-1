"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type ProgressBarProps = {
  value: number;
  color?: "cyan" | "green" | "purple" | "orange";
  height?: "sm" | "md";
  animated?: boolean;
  className?: string;
};

const colorMap = {
  cyan: "bg-gradient-to-r from-[#00BFFF] to-[#00E5FF]",
  green: "bg-gradient-to-r from-emerald-600 to-[#22C55E]",
  purple: "bg-gradient-to-r from-violet-600 to-[#8B5CF6]",
  orange: "bg-gradient-to-r from-amber-600 to-[#F59E0B]",
};

export function ProgressBar({
  value,
  color = "cyan",
  height = "sm",
  animated = true,
  className,
}: ProgressBarProps) {
  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-full bg-white/5",
        height === "sm" ? "h-1.5" : "h-2.5",
        className
      )}
    >
      <motion.div
        className={cn("h-full rounded-full", colorMap[color])}
        initial={animated ? { width: 0 } : { width: `${value}%` }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
        style={{ boxShadow: `0 0 8px ${color === "cyan" ? "rgba(0,229,255,0.4)" : "rgba(255,255,255,0.1)"}` }}
      />
    </div>
  );
}

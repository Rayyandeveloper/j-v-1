"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type AudioWaveformProps = {
  bars?: number;
  variant?: "horizontal" | "vertical";
  className?: string;
  color?: string;
  animated?: boolean;
};

export function AudioWaveform({
  bars = 24,
  variant = "horizontal",
  className,
  color = "#00E5FF",
  animated = true,
}: AudioWaveformProps) {
  const barArray = Array.from({ length: bars }, (_, i) => i);

  return (
    <div
      className={cn(
        "flex items-center gap-[2px]",
        variant === "vertical" ? "flex-row h-full" : "flex-row w-full h-6",
        className
      )}
    >
      {barArray.map((i) => {
        const baseHeight = variant === "vertical"
          ? 20 + Math.sin(i * 0.8) * 30 + Math.random() * 20
          : 4 + Math.sin(i * 0.6) * 8 + Math.random() * 6;

        return (
          <motion.div
            key={i}
            className="rounded-full"
            style={{
              backgroundColor: color,
              width: variant === "vertical" ? 3 : 2,
              opacity: 0.5 + (i % 3) * 0.15,
            }}
            initial={{
              height: variant === "vertical" ? baseHeight * 0.3 : 2,
            }}
            animate={
              animated
                ? {
                    height:
                      variant === "vertical"
                        ? [baseHeight * 0.3, baseHeight, baseHeight * 0.5, baseHeight * 0.8]
                        : [2, baseHeight, 4, baseHeight * 0.7],
                  }
                : { height: variant === "vertical" ? baseHeight : baseHeight }
            }
            transition={{
              duration: 0.8 + (i % 5) * 0.1,
              repeat: animated ? Infinity : 0,
              repeatType: "reverse",
              ease: "easeInOut",
              delay: i * 0.04,
            }}
          />
        );
      })}
    </div>
  );
}

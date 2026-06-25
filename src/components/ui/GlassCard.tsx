"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

type GlassCardProps = HTMLMotionProps<"div"> & {
  children: React.ReactNode;
  hover?: boolean;
  glow?: boolean;
  className?: string;
};

export function GlassCard({
  children,
  hover = true,
  glow = false,
  className,
  ...props
}: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={cn(
        "glass-card p-4 sm:p-5",
        hover && "glass-card-hover",
        glow && "neon-glow-cyan",
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}

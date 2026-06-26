"use client";

import { cn } from "@/lib/utils";
import type { VoiceStatus } from "@/types/voice";

const STATUS_CONFIG: Record<
  VoiceStatus,
  { label: string; color: string; pulse?: boolean }
> = {
  idle: { label: "Ready", color: "text-slate-400" },
  listening: { label: "Listening", color: "text-[#00E5FF]", pulse: true },
  processing: { label: "Processing", color: "text-[#F59E0B]", pulse: true },
  speaking: { label: "Speaking", color: "text-[#22C55E]", pulse: true },
  error: { label: "Error", color: "text-red-400" },
};

type VoiceStatusIndicatorProps = {
  status: VoiceStatus;
  className?: string;
};

export function VoiceStatusIndicator({ status, className }: VoiceStatusIndicatorProps) {
  const config = STATUS_CONFIG[status];

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5",
        className
      )}
    >
      <span className="relative flex h-2 w-2">
        {config.pulse && (
          <span
            className={cn(
              "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
              status === "listening" && "bg-[#00E5FF]",
              status === "processing" && "bg-[#F59E0B]",
              status === "speaking" && "bg-[#22C55E]"
            )}
          />
        )}
        <span
          className={cn(
            "relative inline-flex h-2 w-2 rounded-full",
            status === "idle" && "bg-slate-500",
            status === "listening" && "bg-[#00E5FF]",
            status === "processing" && "bg-[#F59E0B]",
            status === "speaking" && "bg-[#22C55E]",
            status === "error" && "bg-red-500"
          )}
        />
      </span>
      <span className={cn("text-xs font-medium", config.color)}>{config.label}</span>
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

type MicrophoneButtonProps = {
  listening: boolean;
  disabled?: boolean;
  onClick: () => void;
  size?: "md" | "lg";
};

export function MicrophoneButton({
  listening,
  disabled,
  onClick,
  size = "lg",
}: MicrophoneButtonProps) {
  const dimensions = size === "lg" ? "h-36 w-36 sm:h-44 sm:w-44" : "h-20 w-20";

  return (
    <div className="relative flex items-center justify-center">
      {listening && (
        <>
          <motion.span
            className="absolute rounded-full border border-[#00E5FF]/30"
            animate={{ scale: [1, 1.35, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            style={{ width: size === "lg" ? 220 : 120, height: size === "lg" ? 220 : 120 }}
          />
          <motion.span
            className="absolute rounded-full border border-[#00E5FF]/20"
            animate={{ scale: [1, 1.55, 1], opacity: [0.35, 0, 0.35] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
            style={{ width: size === "lg" ? 260 : 140, height: size === "lg" ? 260 : 140 }}
          />
        </>
      )}

      <motion.button
        type="button"
        onClick={onClick}
        disabled={disabled}
        whileHover={{ scale: disabled ? 1 : 1.04 }}
        whileTap={{ scale: disabled ? 1 : 0.96 }}
        className={cn(
          "relative flex items-center justify-center rounded-full border shadow-[0_0_40px_rgba(0,229,255,0.2)] transition-all disabled:cursor-not-allowed disabled:opacity-50",
          dimensions,
          listening
            ? "border-[#00E5FF]/50 bg-gradient-to-br from-[#00E5FF]/25 to-[#00BFFF]/10 text-[#00E5FF]"
            : "border-[#00E5FF]/30 bg-gradient-to-br from-[#0B1220] to-[#030712] text-[#00E5FF] hover:border-[#00E5FF]/50 hover:shadow-[0_0_50px_rgba(0,229,255,0.35)]"
        )}
        aria-label={listening ? "Stop listening" : "Start listening"}
        aria-pressed={listening}
      >
        <Icon name={listening ? "stop" : "mic"} size={size === "lg" ? 42 : 28} />
      </motion.button>
    </div>
  );
}

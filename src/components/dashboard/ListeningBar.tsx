"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useVoiceAssistant } from "@/hooks/useVoiceAssistant";
import { Icon } from "@/components/ui/Icon";
import { AudioWaveform } from "@/components/ui/AudioWaveform";
import { cn } from "@/lib/utils";

type ListeningBarProps = {
  compact?: boolean;
};

export function ListeningBar({ compact = false }: ListeningBarProps) {
  const router = useRouter();
  const {
    listening,
    transcript,
    status,
    settings,
    startListening,
    stopListening,
    error,
  } = useVoiceAssistant();

  const handleToggle = () => {
    if (!settings.enabled) {
      router.push("/voice");
      return;
    }

    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const statusLabel =
    status === "processing"
      ? "Processing..."
      : status === "speaking"
        ? "Speaking..."
        : listening
          ? "Listening..."
          : error
            ? "Voice error"
            : "Tap to speak";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6, duration: 0.5 }}
      className={cn(
        "mx-auto flex w-full items-center gap-4 rounded-full border bg-white/[0.03] px-5 py-3 backdrop-blur-sm",
        listening ? "border-[#00E5FF]/40" : "border-[#00E5FF]/20",
        compact ? "max-w-md" : "max-w-lg"
      )}
    >
      <button
        type="button"
        onClick={handleToggle}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
        aria-label={listening ? "Stop listening" : "Start voice assistant"}
      >
        <div className="flex shrink-0 items-center gap-2">
          <span className="relative flex h-2 w-2">
            {(listening || status === "processing" || status === "speaking") && (
              <span
                className={cn(
                  "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
                  status === "speaking" ? "bg-[#22C55E]" : "bg-[#00E5FF]"
                )}
              />
            )}
            <span
              className={cn(
                "relative inline-flex h-2 w-2 rounded-full",
                listening || status === "processing"
                  ? "bg-[#00E5FF]"
                  : status === "speaking"
                    ? "bg-[#22C55E]"
                    : error
                      ? "bg-red-500"
                      : "bg-slate-500"
              )}
            />
          </span>
          <span
            className={cn(
              "text-sm font-medium",
              listening || status === "processing"
                ? "text-[#00E5FF]"
                : status === "speaking"
                  ? "text-[#22C55E]"
                  : error
                    ? "text-red-400"
                    : "text-slate-400"
            )}
          >
            {statusLabel}
          </span>
        </div>

        {transcript && listening ? (
          <span className="truncate text-xs text-slate-500">{transcript}</span>
        ) : (
          <AudioWaveform
            bars={compact ? 20 : 30}
            className={cn("h-5", compact ? "w-24" : "flex-1")}
            color="#00E5FF"
          />
        )}
      </button>

      {listening ? (
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={stopListening}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 transition-colors hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400"
          aria-label="Stop listening"
        >
          <Icon name="stop" size={14} />
        </motion.button>
      ) : (
        <Link
          href="/voice"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 transition-colors hover:border-[#00E5FF]/30 hover:text-[#00E5FF]"
          aria-label="Open voice assistant"
        >
          <Icon name="mic" size={14} />
        </Link>
      )}
    </motion.div>
  );
}

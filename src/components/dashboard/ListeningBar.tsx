"use client";

import { motion } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { AudioWaveform } from "@/components/ui/AudioWaveform";

export function ListeningBar() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6, duration: 0.5 }}
      className="mx-auto flex w-full max-w-lg items-center gap-4 rounded-full border border-[#00E5FF]/20 bg-white/[0.03] px-5 py-3 backdrop-blur-sm"
    >
      <div className="flex items-center gap-2 shrink-0">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00E5FF] opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#00E5FF]" />
        </span>
        <span className="text-sm font-medium text-[#00E5FF]">Listening...</span>
      </div>

      <AudioWaveform bars={30} className="flex-1 h-5" color="#00E5FF" />

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 transition-colors hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400"
        aria-label="Stop listening"
      >
        <Icon name="stop" size={14} />
      </motion.button>
    </motion.div>
  );
}

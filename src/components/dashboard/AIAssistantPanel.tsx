"use client";

import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { aiSuggestions } from "@/data/dashboard";

export function AIAssistantPanel() {
  return (
    <GlassCard className="flex flex-col">
      <h3 className="mb-4 text-sm font-semibold text-white">AI Assistant</h3>

      {/* Chat bubble */}
      <div className="mb-4 rounded-2xl rounded-tl-sm border border-[#00E5FF]/15 bg-gradient-to-br from-[#00E5FF]/10 to-transparent p-4">
        <p className="text-[13px] leading-relaxed text-slate-300">
          What can I help you with today?
        </p>
      </div>

      {/* Suggestions */}
      <div className="mb-4 space-y-2">
        {aiSuggestions.map((suggestion, i) => (
          <motion.button
            key={suggestion.id}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 + i * 0.08 }}
            whileHover={{ x: 4, borderColor: "rgba(0,229,255,0.3)" }}
            className="flex w-full items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-left text-[13px] text-slate-400 transition-all hover:bg-white/[0.04] hover:text-slate-200"
          >
            <Icon name={suggestion.icon} size={15} className="text-[#00E5FF]/60 shrink-0" />
            {suggestion.label}
          </motion.button>
        ))}
      </div>

      {/* Input */}
      <div className="mt-auto flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] p-1.5">
        <input
          type="text"
          placeholder="Ask anything..."
          className="flex-1 bg-transparent px-3 py-2 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none"
        />
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#00BFFF] to-[#00E5FF] text-[#030712] shadow-[0_0_15px_rgba(0,229,255,0.3)]"
          aria-label="Send message"
        >
          <Icon name="send" size={15} />
        </motion.button>
      </div>
    </GlassCard>
  );
}

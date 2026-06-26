"use client";

import { motion } from "framer-motion";
import { useGemini } from "@/hooks/useGemini";
import { Icon } from "@/components/ui/Icon";

export function FloatingChatButton() {
  const { toggleChat, chatOpen } = useGemini();

  return (
    <motion.button
      type="button"
      onClick={toggleChat}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1.2, type: "spring", stiffness: 200 }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      className={`fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full border bg-gradient-to-br from-[#0B1220] to-[#030712] text-[#00E5FF] shadow-[0_0_30px_rgba(0,229,255,0.25)] transition-shadow hover:shadow-[0_0_40px_rgba(0,229,255,0.4)] ${
        chatOpen
          ? "border-[#00E5FF]/60 shadow-[0_0_40px_rgba(0,229,255,0.4)]"
          : "border-[#00E5FF]/30"
      }`}
      aria-label="Open AI chat"
      aria-pressed={chatOpen}
    >
      <Icon name="bot" size={24} />
      {!chatOpen && (
        <span className="absolute inset-0 rounded-full border border-[#00E5FF]/20 animate-ping opacity-20" />
      )}
    </motion.button>
  );
}

"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useGemini } from "@/hooks/useGemini";
import { ChatPanel } from "@/components/ai/ChatPanel";
import { Icon } from "@/components/ui/Icon";
import { aiSuggestions } from "@/data/dashboard";

export function ChatDrawer() {
  const { chatOpen, closeChat } = useGemini();

  return (
    <AnimatePresence>
      {chatOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm"
            onClick={closeChat}
          />

          <motion.aside
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="fixed bottom-24 right-6 z-[70] flex h-[min(640px,calc(100vh-7rem))] w-[min(420px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-[#00E5FF]/20 bg-[#030712]/95 shadow-[0_0_60px_rgba(0,229,255,0.15)] backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00E5FF]/10">
                  <Icon name="bot" size={16} className="text-[#00E5FF]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">JARVIS Chat</p>
                  <p className="text-[10px] text-slate-500">Powered by Gemini</p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeChat}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
                aria-label="Close chat"
              >
                <Icon name="x" size={18} />
              </button>
            </div>

            <div className="flex flex-1 flex-col overflow-hidden p-4">
              <ChatPanel suggestions={aiSuggestions} showHeader={false} />
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

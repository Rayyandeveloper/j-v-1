"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useGemini } from "@/hooks/useGemini";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

type ChatPanelProps = {
  compact?: boolean;
  showHeader?: boolean;
  suggestions?: { id: string; label: string; icon: string }[];
  className?: string;
};

export function ChatPanel({
  compact = false,
  showHeader = true,
  suggestions = [],
  className,
}: ChatPanelProps) {
  const { messages, isLoading, isStreaming, error, sendMessage, clearHistory } = useGemini();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isStreaming]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading || isStreaming) return;
    const text = input;
    setInput("");
    await sendMessage(text);
  };

  const handleSuggestion = async (label: string) => {
    if (isLoading || isStreaming) return;
    await sendMessage(label);
  };

  const visibleMessages = messages.filter((m) => m.content.length > 0 || m.role === "user");
  const showWelcome = visibleMessages.length === 0;

  return (
    <div className={cn("flex flex-col", className)}>
      {showHeader && (
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">AI Assistant</h3>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={clearHistory}
              className="flex items-center gap-1 text-[11px] text-slate-500 transition-colors hover:text-red-400"
            >
              <Icon name="trash" size={12} />
              Clear
            </button>
          )}
        </div>
      )}

      <div
        ref={scrollRef}
        className={cn(
          "flex flex-col gap-3 overflow-y-auto pr-1",
          compact ? "max-h-[280px] min-h-[180px]" : "max-h-[420px] min-h-[240px]"
        )}
      >
        {showWelcome && (
          <div className="rounded-2xl rounded-tl-sm border border-[#00E5FF]/15 bg-gradient-to-br from-[#00E5FF]/10 to-transparent p-4">
            <p className="text-[13px] leading-relaxed text-slate-300">
              What can I help you with today?
            </p>
          </div>
        )}

        {visibleMessages.map((message) => (
          <div
            key={message.id}
            className={cn(
              "max-w-[92%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed",
              message.role === "user"
                ? "ml-auto rounded-tr-sm border border-[#00E5FF]/20 bg-[#00E5FF]/10 text-slate-100"
                : "mr-auto rounded-tl-sm border border-white/[0.06] bg-white/[0.03] text-slate-300"
            )}
          >
            <p className="whitespace-pre-wrap">{message.content}</p>
            {message.role === "assistant" && isStreaming && message === messages.at(-1) && (
              <span className="ml-0.5 inline-block h-3 w-1.5 animate-pulse rounded-full bg-[#00E5FF]" />
            )}
          </div>
        ))}

        {isLoading && messages.at(-1)?.role !== "assistant" && (
          <div className="mr-auto flex items-center gap-2 rounded-2xl rounded-tl-sm border border-white/[0.06] bg-white/[0.03] px-3.5 py-2.5">
            <span className="h-2 w-2 animate-bounce rounded-full bg-[#00E5FF]" />
            <span
              className="h-2 w-2 animate-bounce rounded-full bg-[#00E5FF]"
              style={{ animationDelay: "0.15s" }}
            />
            <span
              className="h-2 w-2 animate-bounce rounded-full bg-[#00E5FF]"
              style={{ animationDelay: "0.3s" }}
            />
          </div>
        )}
      </div>

      {showWelcome && suggestions.length > 0 && (
        <div className="mb-4 mt-3 space-y-2">
          {suggestions.map((suggestion, i) => (
            <motion.button
              key={suggestion.id}
              type="button"
              disabled={isLoading || isStreaming}
              onClick={() => handleSuggestion(suggestion.label)}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.08 }}
              whileHover={{ x: 4, borderColor: "rgba(0,229,255,0.3)" }}
              className="flex w-full items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-left text-[13px] text-slate-400 transition-all hover:bg-white/[0.04] hover:text-slate-200 disabled:opacity-50"
            >
              <Icon name={suggestion.icon} size={15} className="shrink-0 text-[#00E5FF]/60" />
              {suggestion.label}
            </motion.button>
          ))}
        </div>
      )}

      {error && (
        <p className="mb-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-auto flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] p-1.5">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything..."
          disabled={isLoading || isStreaming}
          className="flex-1 bg-transparent px-3 py-2 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none disabled:opacity-50"
        />
        <motion.button
          type="submit"
          disabled={!input.trim() || isLoading || isStreaming}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#00BFFF] to-[#00E5FF] text-[#030712] shadow-[0_0_15px_rgba(0,229,255,0.3)] disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Send message"
        >
          <Icon name="send" size={15} />
        </motion.button>
      </form>
    </div>
  );
}

"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { ChatPanel } from "@/components/ai/ChatPanel";
import { aiSuggestions } from "@/data/dashboard";

export function AIAssistantPanel() {
  return (
    <GlassCard className="flex flex-col">
      <ChatPanel compact suggestions={aiSuggestions} />
    </GlassCard>
  );
}

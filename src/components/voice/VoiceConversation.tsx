"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import type { VoiceTurn } from "@/types/voice";

type VoiceConversationProps = {
  history: VoiceTurn[];
  currentResponse: string;
  onClear: () => void;
};

export function VoiceConversation({
  history,
  currentResponse,
  onClear,
}: VoiceConversationProps) {
  const displayHistory = history.length > 0 ? history : [];

  return (
    <GlassCard className="flex flex-col">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">Conversation</h3>
        {displayHistory.length > 0 && (
          <Button variant="ghost" size="sm" onClick={onClear}>
            <Icon name="trash" size={14} />
            Clear
          </Button>
        )}
      </div>

      {currentResponse && !displayHistory.some((t) => t.assistantResponse === currentResponse) && (
        <div className="mb-4 rounded-xl border border-[#00E5FF]/15 bg-[#00E5FF]/5 p-4">
          <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-[#00E5FF]">
            JARVIS
          </p>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
            {currentResponse}
          </p>
        </div>
      )}

      <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
        {displayHistory.length === 0 && !currentResponse ? (
          <p className="py-8 text-center text-sm text-slate-600">
            Your voice conversations will appear here.
          </p>
        ) : (
          displayHistory.map((turn) => (
            <div key={turn.id} className="space-y-2">
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                  You
                </p>
                <p className="text-sm text-slate-300">{turn.userTranscript}</p>
              </div>
              <div className="rounded-xl border border-[#00E5FF]/10 bg-[#00E5FF]/5 p-3">
                <div className="mb-1 flex items-center gap-2">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-[#00E5FF]">
                    JARVIS
                  </p>
                  <Badge variant={turn.source === "gemini" ? "info" : "success"}>
                    {turn.source === "gemini" ? "AI" : "Command"}
                  </Badge>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
                  {turn.assistantResponse}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </GlassCard>
  );
}

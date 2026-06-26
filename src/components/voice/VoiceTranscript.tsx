"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { AudioWaveform } from "@/components/ui/AudioWaveform";

type VoiceTranscriptProps = {
  transcript: string;
  listening: boolean;
  label?: string;
};

export function VoiceTranscript({
  transcript,
  listening,
  label = "Live Transcript",
}: VoiceTranscriptProps) {
  return (
    <GlassCard>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">{label}</h3>
        {listening && <AudioWaveform bars={16} className="h-4 w-24" color="#00E5FF" />}
      </div>

      <div className="min-h-[100px] rounded-xl border border-white/[0.06] bg-[#030712]/50 p-4">
        {transcript ? (
          <p className="text-sm leading-relaxed text-slate-300">{transcript}</p>
        ) : (
          <p className="text-sm text-slate-600">
            {listening
              ? "Speak now — JARVIS is listening..."
              : "Tap the microphone and start speaking."}
          </p>
        )}
      </div>
    </GlassCard>
  );
}

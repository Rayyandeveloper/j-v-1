"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ModuleLayout } from "@/components/layout/ModuleLayout";
import { MicrophoneButton } from "@/components/voice/MicrophoneButton";
import { VoiceConversation } from "@/components/voice/VoiceConversation";
import { VoiceSettingsPanel } from "@/components/voice/VoiceSettingsPanel";
import { VoiceStatusIndicator } from "@/components/voice/VoiceStatusIndicator";
import { VoiceTranscript } from "@/components/voice/VoiceTranscript";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { LoadingState } from "@/components/ui/LoadingState";
import { useVoiceAssistant } from "@/hooks/useVoiceAssistant";

function VoiceContent() {
  const searchParams = useSearchParams();
  const {
    status,
    transcript,
    listening,
    speaking,
    currentResponse,
    history,
    error,
    isSupported,
    isSettingsLoaded,
    isHistoryLoaded,
    settings,
    startListening,
    stopListening,
    clearHistory,
    clearError,
    stopSpeaking,
  } = useVoiceAssistant();

  useEffect(() => {
    if (searchParams.get("action") === "start" && isSettingsLoaded && settings.enabled) {
      startListening();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, isSettingsLoaded]);

  const handleMicClick = () => {
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  };

  if (!isSettingsLoaded || !isHistoryLoaded) {
    return <LoadingState label="Loading voice assistant..." />;
  }

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#00E5FF]/20 bg-[#00E5FF]/10">
            <Icon name="mic" size={20} className="text-[#00E5FF]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Voice Assistant</h1>
            <p className="mt-1 text-sm text-slate-500">
              Talk naturally with JARVIS using free browser speech APIs
            </p>
          </div>
        </div>
        <VoiceStatusIndicator status={status} />
      </div>

      {!isSupported && (
        <GlassCard className="mb-6 border-amber-500/20 bg-amber-500/5">
          <p className="text-sm text-amber-300">
            Voice features work best in Chrome or Edge. Speech recognition or synthesis may be
            limited in this browser.
          </p>
        </GlassCard>
      )}

      {error && (
        <GlassCard className="mb-6 border-red-500/20 bg-red-500/5">
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm text-red-300">{error}</p>
            <Button variant="ghost" size="sm" onClick={clearError}>
              Dismiss
            </Button>
          </div>
        </GlassCard>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="flex flex-col items-center gap-6 xl:col-span-5">
          <GlassCard className="flex w-full flex-col items-center py-8">
            <MicrophoneButton
              listening={listening}
              disabled={!settings.enabled || status === "processing"}
              onClick={handleMicClick}
            />

            <p className="mt-6 text-center text-sm text-slate-400">
              {listening
                ? "Listening... tap to stop and send"
                : status === "processing"
                  ? "Processing your request..."
                  : speaking
                    ? "JARVIS is speaking..."
                    : "Tap to start speaking"}
            </p>

            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {listening && (
                <Button variant="danger" size="sm" onClick={stopListening}>
                  <Icon name="stop" size={14} />
                  Stop
                </Button>
              )}
              {speaking && (
                <Button variant="secondary" size="sm" onClick={stopSpeaking}>
                  Stop Speaking
                </Button>
              )}
            </div>
          </GlassCard>

          <VoiceTranscript transcript={transcript} listening={listening} />

          {currentResponse && (
            <GlassCard glow className="w-full">
              <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-[#00E5FF]">
                JARVIS Response
              </p>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
                {currentResponse}
              </p>
            </GlassCard>
          )}
        </div>

        <div className="space-y-6 xl:col-span-4">
          <VoiceConversation
            history={history}
            currentResponse={currentResponse}
            onClear={clearHistory}
          />
        </div>

        <div className="xl:col-span-3">
          <VoiceSettingsPanel />

          <GlassCard className="mt-4">
            <h3 className="mb-3 text-sm font-semibold text-white">Example Commands</h3>
            <ul className="space-y-2 text-[12px] leading-relaxed text-slate-500">
              <li>&quot;Create task finish portfolio&quot;</li>
              <li>&quot;Show my tasks&quot;</li>
              <li>&quot;Create goal learn Next.js&quot;</li>
              <li>&quot;Create note meeting summary&quot;</li>
              <li>&quot;Open planner&quot;</li>
              <li>&quot;How can I become a full stack AI engineer?&quot;</li>
            </ul>
          </GlassCard>
        </div>
      </div>
    </>
  );
}

export default function VoicePage() {
  return (
    <ModuleLayout>
      <Suspense fallback={<LoadingState label="Loading voice assistant..." />}>
        <VoiceContent />
      </Suspense>
    </ModuleLayout>
  );
}

"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { useVoiceAssistant } from "@/hooks/useVoiceAssistant";
import { DEFAULT_VOICE_SETTINGS } from "@/lib/voice/constants";

export function VoiceSettingsPanel() {
  const {
    settings,
    voices,
    speaking,
    updateSettings,
    resetSettings,
    stopSpeaking,
    pauseSpeaking,
    resumeSpeaking,
  } = useVoiceAssistant();

  return (
    <GlassCard>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">Voice Settings</h3>
        <Button variant="ghost" size="sm" onClick={resetSettings}>
          Reset
        </Button>
      </div>

      <div className="space-y-4">
        <label className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
          <span className="text-sm text-slate-300">Voice enabled</span>
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={(e) => updateSettings({ enabled: e.target.checked })}
            className="h-4 w-4 rounded border-white/20 bg-transparent accent-[#00E5FF]"
          />
        </label>

        <label className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
          <span className="text-sm text-slate-300">Auto-speak responses</span>
          <input
            type="checkbox"
            checked={settings.autoSpeak}
            onChange={(e) => updateSettings({ autoSpeak: e.target.checked })}
            className="h-4 w-4 rounded border-white/20 bg-transparent accent-[#00E5FF]"
          />
        </label>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-400">
            Speech rate: {settings.rate.toFixed(1)}x
          </label>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.1"
            value={settings.rate}
            onChange={(e) => updateSettings({ rate: Number(e.target.value) })}
            className="w-full accent-[#00E5FF]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-400">
            Speech pitch: {settings.pitch.toFixed(1)}
          </label>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.1"
            value={settings.pitch}
            onChange={(e) => updateSettings({ pitch: Number(e.target.value) })}
            className="w-full accent-[#00E5FF]"
          />
        </div>

        <Select
          label="Voice"
          value={settings.voiceURI ?? ""}
          onChange={(e) =>
            updateSettings({ voiceURI: e.target.value || null })
          }
          options={[
            { value: "", label: "System default" },
            ...voices.map((voice) => ({
              value: voice.voiceURI,
              label: `${voice.name} (${voice.lang})`,
            })),
          ]}
        />

        {speaking && (
          <div className="flex flex-wrap gap-2 pt-1">
            <Button variant="secondary" size="sm" onClick={pauseSpeaking}>
              Pause
            </Button>
            <Button variant="secondary" size="sm" onClick={resumeSpeaking}>
              Resume
            </Button>
            <Button variant="danger" size="sm" onClick={stopSpeaking}>
              Stop
            </Button>
          </div>
        )}

        <p className="text-[11px] leading-relaxed text-slate-600">
          Defaults: rate {DEFAULT_VOICE_SETTINGS.rate}, pitch{" "}
          {DEFAULT_VOICE_SETTINGS.pitch}. Uses free browser speech APIs only.
        </p>
      </div>
    </GlassCard>
  );
}

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useGemini } from "@/hooks/useGemini";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { LoadingState } from "@/components/ui/LoadingState";
import { Textarea } from "@/components/ui/Textarea";
import type { PlannerType } from "@/types/ai";

const PLANNER_OPTIONS: {
  type: PlannerType;
  label: string;
  description: string;
  icon: string;
  placeholder: string;
}[] = [
  {
    type: "learning-roadmap",
    label: "Learning Roadmap",
    description: "Structured path to master a new skill",
    icon: "map",
    placeholder: "e.g. I want to learn Next.js and TypeScript in 8 weeks...",
  },
  {
    type: "project-plan",
    label: "Project Plan",
    description: "Phases, milestones, and deliverables",
    icon: "folder",
    placeholder: "e.g. Build a SaaS dashboard with auth and analytics...",
  },
  {
    type: "goal-breakdown",
    label: "Goal Breakdown",
    description: "Turn a big goal into actionable steps",
    icon: "target",
    placeholder: "e.g. Run a half marathon within 6 months...",
  },
  {
    type: "weekly-action-plan",
    label: "Weekly Action Plan",
    description: "Day-by-day schedule for the week ahead",
    icon: "calendar",
    placeholder: "e.g. Balance work, study, gym, and side project this week...",
  },
];

export function PlannerPanel() {
  const { generatePlanner, isLoading, plannerHistory, clearPlannerHistory } = useGemini();
  const [activeType, setActiveType] = useState<PlannerType>("learning-roadmap");
  const [prompt, setPrompt] = useState("");
  const [latestResult, setLatestResult] = useState<string | null>(null);

  const activeOption = PLANNER_OPTIONS.find((o) => o.type === activeType)!;

  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading) return;

    const result = await generatePlanner({
      type: activeType,
      prompt: prompt.trim(),
    });

    if (result) {
      setLatestResult(result.content);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-5 space-y-4">
        <GlassCard>
          <h2 className="mb-4 text-sm font-semibold text-white">Plan Type</h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {PLANNER_OPTIONS.map((option) => (
              <motion.button
                key={option.type}
                type="button"
                onClick={() => setActiveType(option.type)}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className={`rounded-xl border p-3 text-left transition-all ${
                  activeType === option.type
                    ? "border-[#00E5FF]/40 bg-[#00E5FF]/10 shadow-[0_0_20px_rgba(0,229,255,0.1)]"
                    : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12]"
                }`}
              >
                <div className="mb-2 flex items-center gap-2">
                  <Icon
                    name={option.icon}
                    size={16}
                    className={activeType === option.type ? "text-[#00E5FF]" : "text-slate-500"}
                  />
                  <span className="text-sm font-medium text-white">{option.label}</span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-500">{option.description}</p>
              </motion.button>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <Textarea
            label={`Describe your ${activeOption.label.toLowerCase()}`}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={activeOption.placeholder}
            rows={6}
          />
          <div className="mt-4 flex gap-2">
            <Button onClick={handleGenerate} disabled={!prompt.trim() || isLoading}>
              <Icon name="brain" size={16} />
              Generate Plan
            </Button>
            {plannerHistory.length > 0 && (
              <Button variant="secondary" onClick={clearPlannerHistory} disabled={isLoading}>
                Clear History
              </Button>
            )}
          </div>
        </GlassCard>
      </div>

      <div className="lg:col-span-7">
        <GlassCard className="min-h-[480px]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Generated Plan</h2>
            {latestResult && (
              <span className="text-[10px] uppercase tracking-wider text-[#00E5FF]">
                {activeOption.label}
              </span>
            )}
          </div>

          {isLoading ? (
            <LoadingState label="JARVIS is generating your plan..." />
          ) : latestResult ? (
            <div className="prose prose-invert max-w-none">
              <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
                {latestResult}
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[360px] flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#00E5FF]/20 bg-[#00E5FF]/5">
                <Icon name="brain" size={24} className="text-[#00E5FF]/70" />
              </div>
              <p className="text-sm font-medium text-slate-300">No plan generated yet</p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Choose a plan type, describe what you want to achieve, and JARVIS will build a
                structured plan for you.
              </p>
            </div>
          )}
        </GlassCard>

        {plannerHistory.length > 1 && (
          <div className="mt-4 space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Recent Plans
            </p>
            {plannerHistory.slice(1, 5).map((plan) => (
              <button
                key={plan.generatedAt}
                type="button"
                onClick={() => setLatestResult(plan.content)}
                className="w-full rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-left transition-colors hover:border-[#00E5FF]/20 hover:bg-white/[0.04]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-200">
                    {PLANNER_OPTIONS.find((o) => o.type === plan.type)?.label ?? plan.type}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {new Date(plan.generatedAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500">{plan.content}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

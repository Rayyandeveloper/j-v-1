"use client";

import { ModuleLayout } from "@/components/layout/ModuleLayout";
import { PlannerPanel } from "@/components/ai/PlannerPanel";
import { Icon } from "@/components/ui/Icon";

export default function PlannerPage() {
  return (
    <ModuleLayout>
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#00E5FF]/20 bg-[#00E5FF]/10">
            <Icon name="brain" size={20} className="text-[#00E5FF]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">AI Planner</h1>
            <p className="mt-1 text-sm text-slate-500">
              Generate learning roadmaps, project plans, goal breakdowns, and weekly schedules
            </p>
          </div>
        </div>
      </div>

      <PlannerPanel />
    </ModuleLayout>
  );
}

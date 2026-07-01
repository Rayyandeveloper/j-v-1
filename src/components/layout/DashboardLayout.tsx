"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopNav } from "@/components/layout/TopNav";
import { FloatingChatButton } from "@/components/layout/FloatingChatButton";
import { FloatingVoiceButton } from "@/components/layout/FloatingVoiceButton";
import { ChatDrawer } from "@/components/ai/ChatDrawer";
import { HeroSection } from "@/components/dashboard/HeroSection";
import { TodaysOverview } from "@/components/dashboard/TodaysOverview";
import { TodaysSchedule } from "@/components/dashboard/TodaysSchedule";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { CurrentTaskCard } from "@/components/dashboard/CurrentTaskCard";
import { LearningRoadmapCard } from "@/components/dashboard/LearningRoadmapCard";
import { AIAssistantPanel } from "@/components/dashboard/AIAssistantPanel";
import { GoalsProgressCard } from "@/components/dashboard/GoalsProgressCard";
import { ProductivityAnalytics } from "@/components/dashboard/ProductivityAnalytics";
import { MotivationWidget } from "@/components/dashboard/MotivationWidget";
import { EnhancedDashboardPanel } from "@/components/dashboard/EnhancedDashboardPanel";
import { GlobalSearch } from "@/components/layout/GlobalSearch";

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="relative flex min-h-screen">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col min-w-0">
        <TopNav onMenuClick={() => setSidebarOpen(true)} />

        <main className="relative z-10 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[1600px] px-4 py-4 sm:px-6 lg:px-8">
            <HeroSection />

            <div className="mt-2 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
              <div className="flex flex-col gap-4 lg:col-span-3">
                <TodaysOverview />
                <TodaysSchedule />
              </div>

              <div className="flex flex-col gap-4 lg:col-span-5">
                <QuickActions />
                <CurrentTaskCard />
                <LearningRoadmapCard />
              </div>

              <div className="flex flex-col gap-4 lg:col-span-4">
                <AIAssistantPanel />
                <GoalsProgressCard />
                <ProductivityAnalytics />
                <MotivationWidget />
              </div>
            </div>

            <div className="mt-4">
              <EnhancedDashboardPanel />
            </div>
          </div>
        </main>
      </div>

      <FloatingVoiceButton />
      <FloatingChatButton />
      <ChatDrawer />
      <GlobalSearch />
    </div>
  );
}

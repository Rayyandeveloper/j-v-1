"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopNav } from "@/components/layout/TopNav";
import { FloatingChatButton } from "@/components/layout/FloatingChatButton";
import { FloatingVoiceButton } from "@/components/layout/FloatingVoiceButton";
import { ChatDrawer } from "@/components/ai/ChatDrawer";

type ModuleLayoutProps = {
  children: React.ReactNode;
};

export function ModuleLayout({ children }: ModuleLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="relative flex min-h-screen">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav onMenuClick={() => setSidebarOpen(true)} />

        <main className="relative z-10 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>

      <FloatingVoiceButton />
      <FloatingChatButton />
      <ChatDrawer />
    </div>
  );
}

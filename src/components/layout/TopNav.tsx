"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { weather } from "@/data/dashboard";
import { formatDate, formatTime } from "@/lib/utils";

type TopNavProps = {
  onMenuClick?: () => void;
};

export function TopNav({ onMenuClick }: TopNavProps) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-white/[0.04] bg-[#030712]/80 px-4 py-3 backdrop-blur-xl sm:gap-4 sm:px-6">
      {/* Mobile menu */}
      <button
        onClick={onMenuClick}
        className="rounded-lg p-2 text-slate-400 hover:bg-white/5 lg:hidden"
        aria-label="Open menu"
      >
        <Icon name="menu" size={20} />
      </button>

      {/* Search */}
      <div className="relative flex-1 max-w-2xl">
        <Icon
          name="search"
          size={16}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
        />
        <input
          type="text"
          placeholder="Type a command or ask Jarvis..."
          className="w-full rounded-xl border border-white/[0.06] bg-white/[0.03] py-2.5 pl-11 pr-20 text-sm text-slate-200 placeholder:text-slate-500 transition-all focus:border-[#00E5FF]/30 focus:bg-white/[0.05] focus:outline-none focus:ring-1 focus:ring-[#00E5FF]/20"
        />
        <kbd className="absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-0.5 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-400 sm:flex">
          ⌘ K
        </kbd>
      </div>

      {/* Right utilities */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Notifications */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="relative rounded-xl border border-white/[0.06] bg-white/[0.03] p-2.5 text-slate-400 transition-colors hover:border-[#00E5FF]/20 hover:text-slate-200"
          aria-label="Notifications"
        >
          <Icon name="bell" size={18} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-[#030712]" />
        </motion.button>

        {/* Time */}
        <div className="hidden text-right sm:block">
          <p className="text-lg font-semibold leading-tight text-white">
            {now ? formatTime(now) : "--:--"}
          </p>
          <p className="text-[11px] text-slate-500">
            {now ? formatDate(now) : "Loading..."}
          </p>
        </div>

        {/* Divider */}
        <div className="hidden h-8 w-px bg-white/10 sm:block" />

        {/* Weather */}
        <div className="hidden items-center gap-2 sm:flex">
          <Icon name="moon" size={18} className="text-[#00E5FF]/70" />
          <div>
            <p className="text-sm font-semibold text-white">{weather.temperature}</p>
            <p className="text-[11px] text-slate-500">{weather.condition}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

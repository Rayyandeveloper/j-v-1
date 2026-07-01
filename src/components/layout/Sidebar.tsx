"use client";

import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { AudioWaveform } from "@/components/ui/AudioWaveform";
import { useAuth } from "@/hooks/useAuth";
import { navItems } from "@/data/dashboard";
import { cn } from "@/lib/utils";

type SidebarProps = {
  isOpen?: boolean;
  onClose?: () => void;
};

export function Sidebar({ isOpen = true, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { profile, signOut } = useAuth();

  const displayName = profile?.fullName || "JARVIS User";
  const avatarSrc = profile?.avatarUrl ?? "/avatar.svg";

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-white/[0.06] bg-[#030712]/95 backdrop-blur-xl transition-transform duration-300 lg:static lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center gap-3 px-5 pt-6 pb-4">
          <Icon name="logo" size={32} />
          <div>
            <h1 className="text-sm font-bold tracking-[0.2em] text-white">JARVIS</h1>
            <p className="text-[10px] font-medium tracking-[0.3em] text-[#00E5FF]/70">OS</p>
          </div>
          <button
            onClick={onClose}
            className="ml-auto rounded-lg p-1.5 text-slate-400 hover:bg-white/5 lg:hidden"
            aria-label="Close sidebar"
          >
            <Icon name="x" size={18} />
          </button>
        </div>

        <Link
          href="/profile"
          onClick={onClose}
          className="mx-4 mb-4 flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] p-3 transition-colors hover:border-[#00E5FF]/20"
        >
          <div className="relative h-10 w-10 overflow-hidden rounded-full ring-2 ring-[#00E5FF]/30">
            <Image
              src={avatarSrc}
              alt={displayName}
              fill
              className="object-cover"
              sizes="40px"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{displayName}</p>
            <p className="truncate text-xs text-slate-500">{profile?.email ?? "View profile"}</p>
          </div>
        </Link>

        <nav className="flex-1 overflow-y-auto px-3">
          <ul className="space-y-0.5">
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200",
                      isActive
                        ? "bg-gradient-to-r from-[#00E5FF]/15 to-[#00BFFF]/5 text-[#00E5FF] shadow-[0_0_20px_rgba(0,229,255,0.1)]"
                        : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                    )}
                  >
                    <Icon
                      name={item.icon}
                      size={17}
                      className={cn(
                        isActive ? "text-[#00E5FF]" : "text-slate-500 group-hover:text-slate-300"
                      )}
                    />
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href="/profile"
                onClick={onClose}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200",
                  pathname.startsWith("/profile")
                    ? "bg-gradient-to-r from-[#00E5FF]/15 to-[#00BFFF]/5 text-[#00E5FF]"
                    : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                )}
              >
                <Icon name="settings" size={17} className="text-slate-500 group-hover:text-slate-300" />
                Profile
              </Link>
            </li>
          </ul>
        </nav>

        <div className="mx-4 mb-3">
          <button
            type="button"
            onClick={() => void signOut()}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-slate-400 transition-colors hover:border-red-500/30 hover:text-red-400"
          >
            <Icon name="x-circle" size={16} />
            Sign Out
          </button>
        </div>

        <div className="mx-4 mb-5 rounded-xl border border-[#00E5FF]/20 bg-gradient-to-b from-[#00E5FF]/5 to-transparent p-4">
          <div className="mb-3 flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22C55E] opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#22C55E]" />
            </span>
            <span className="text-xs font-semibold text-[#22C55E]">JARVIS Online</span>
          </div>
          <AudioWaveform bars={20} className="h-5 opacity-70" color="#00E5FF" />
        </div>
      </aside>
    </>
  );
}

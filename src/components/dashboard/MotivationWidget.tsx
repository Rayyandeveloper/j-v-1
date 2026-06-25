"use client";

import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { motivationQuote } from "@/data/dashboard";

export function MotivationWidget() {
  return (
    <GlassCard className="relative overflow-hidden p-0">
      {/* Background gradient mimicking mountain/starry sky */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0B1220] via-[#0a1628] to-[#030712]" />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `
            radial-gradient(1px 1px at 20% 30%, white, transparent),
            radial-gradient(1px 1px at 40% 70%, white, transparent),
            radial-gradient(1px 1px at 60% 20%, white, transparent),
            radial-gradient(1px 1px at 80% 50%, white, transparent),
            radial-gradient(1px 1px at 10% 80%, white, transparent),
            radial-gradient(1px 1px at 90% 10%, white, transparent),
            radial-gradient(1px 1px at 50% 50%, white, transparent),
            radial-gradient(1px 1px at 70% 90%, white, transparent)
          `,
        }}
      />
      <div className="absolute bottom-0 inset-x-0 h-1/2 bg-gradient-to-t from-[#0B1220] via-[#0B1220]/80 to-transparent" />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="relative p-5 sm:p-6"
      >
        <div className="mb-3 text-[#00E5FF]/60">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" opacity="0.5">
            <path d="M4.583 17.321C3.553 16.227 3 15 3 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311 1.804.167 3.226 1.648 3.226 3.489a3.5 3.5 0 0 1-3.5 3.5c-1.073 0-2.099-.49-2.748-1.179Z" />
            <path d="M14.176 17.321C13.146 16.227 12.593 15 12.593 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311 1.804.167 3.226 1.648 3.226 3.489a3.5 3.5 0 0 1-3.5 3.5c-1.073 0-2.099-.49-2.748-1.179Z" />
          </svg>
        </div>
        <blockquote className="text-[13px] leading-relaxed text-slate-300 italic sm:text-sm">
          &ldquo;{motivationQuote.text}&rdquo;
        </blockquote>
        <p className="mt-3 text-[11px] font-medium text-[#00E5FF]/70">
          — {motivationQuote.author}
        </p>
      </motion.div>
    </GlassCard>
  );
}

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useVoiceAssistant } from "@/hooks/useVoiceAssistant";
import { Icon } from "@/components/ui/Icon";

export function FloatingVoiceButton() {
  const { listening, status } = useVoiceAssistant();
  const active = listening || status === "processing" || status === "speaking";

  return (
    <Link href="/voice?action=start" aria-label="Open voice assistant">
      <motion.span
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1.4, type: "spring", stiffness: 200 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        className={`fixed bottom-6 right-24 z-50 flex h-14 w-14 items-center justify-center rounded-full border bg-gradient-to-br from-[#0B1220] to-[#030712] shadow-[0_0_30px_rgba(245,158,11,0.2)] transition-shadow hover:shadow-[0_0_40px_rgba(245,158,11,0.35)] ${
          active
            ? "border-[#F59E0B]/60 text-[#F59E0B]"
            : "border-[#F59E0B]/30 text-[#F59E0B]"
        }`}
      >
        <Icon name="mic" size={22} />
        {active && (
          <span className="absolute inset-0 rounded-full border border-[#F59E0B]/20 animate-ping opacity-20" />
        )}
      </motion.span>
    </Link>
  );
}

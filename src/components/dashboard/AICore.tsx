"use client";

import { motion } from "framer-motion";
import { AudioWaveform } from "@/components/ui/AudioWaveform";

export function AICore() {
  return (
    <div className="relative mx-auto flex h-[220px] w-[220px] items-center justify-center sm:h-[280px] sm:w-[280px] lg:h-[320px] lg:w-[320px]">
      {/* Outer ambient glow */}
      <div className="absolute inset-0 rounded-full bg-[#00E5FF]/5 blur-3xl" />

      {/* Ring 1 - outermost dashed */}
      <motion.div
        className="absolute inset-0 rounded-full border border-dashed border-[#00E5FF]/20"
        animate={{ rotate: 360 }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
      />

      {/* Ring 2 */}
      <motion.div
        className="absolute inset-[12%] rounded-full border border-[#00E5FF]/15"
        animate={{ rotate: -360 }}
        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
      >
        {/* Tick marks */}
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="absolute left-1/2 top-0 h-2 w-0.5 -translate-x-1/2 bg-[#00E5FF]/40"
            style={{ transform: `rotate(${i * 30}deg) translateY(-2px)`, transformOrigin: "50% 140px" }}
          />
        ))}
      </motion.div>

      {/* Ring 3 - glowing segments */}
      <motion.div
        className="absolute inset-[22%] rounded-full"
        style={{
          background: `conic-gradient(from 0deg, transparent, rgba(0,229,255,0.3), transparent, rgba(0,191,255,0.2), transparent)`,
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
      />

      {/* Ring 4 - inner dashed */}
      <motion.div
        className="absolute inset-[32%] rounded-full border border-dashed border-[#00E5FF]/25"
        animate={{ rotate: -360 }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
      />

      {/* Ring 5 - pulse ring */}
      <motion.div
        className="absolute inset-[38%] rounded-full border-2 border-[#00E5FF]/40"
        animate={{ scale: [1, 1.05, 1], opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Center core */}
      <div className="absolute inset-[42%] flex items-center justify-center rounded-full bg-gradient-to-br from-[#00E5FF]/20 to-[#00BFFF]/10 shadow-[0_0_40px_rgba(0,229,255,0.3)]">
        <div className="flex h-full w-full items-center justify-center rounded-full border border-[#00E5FF]/30 bg-[#030712]/80 backdrop-blur-sm">
          <AudioWaveform bars={12} variant="vertical" className="h-12 w-16" color="#00E5FF" />
        </div>
      </div>

      {/* Orbiting dots */}
      {[0, 90, 180, 270].map((angle, i) => (
        <motion.div
          key={angle}
          className="absolute h-2 w-2 rounded-full bg-[#00E5FF]"
          style={{
            boxShadow: "0 0 10px rgba(0,229,255,0.8)",
            top: "50%",
            left: "50%",
          }}
          animate={{
            x: Math.cos((angle * Math.PI) / 180) * 100,
            y: Math.sin((angle * Math.PI) / 180) * 100,
            opacity: [0.4, 1, 0.4],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            delay: i * 0.5,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Scan line effect */}
      <motion.div
        className="absolute inset-[20%] overflow-hidden rounded-full"
        style={{ clipPath: "circle(50%)" }}
      >
        <motion.div
          className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-[#00E5FF]/60 to-transparent"
          animate={{ top: ["0%", "100%", "0%"] }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        />
      </motion.div>
    </div>
  );
}

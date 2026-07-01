"use client";

import { motion } from "framer-motion";
import { AICore } from "@/components/dashboard/AICore";
import { ListeningBar } from "@/components/dashboard/ListeningBar";
import { useAuth } from "@/hooks/useAuth";

export function HeroSection() {
  const { profile, isLoading } = useAuth();
  const name = profile?.fullName || "there";

  return (
    <section className="flex flex-col items-center py-6 sm:py-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-6 text-center"
      >
        <h2 className="text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
          Hello, {isLoading ? "..." : name.split(" ")[0]}{" "}
          <motion.span
            animate={{ rotate: [0, 14, -8, 14, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 3 }}
            className="inline-block"
          >
            👋
          </motion.span>
        </h2>
        <p className="mt-1 text-sm text-slate-500 sm:text-base">
          How can I assist you today?
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <AICore />
      </motion.div>

      <div className="mt-6 w-full px-4">
        <ListeningBar />
      </div>
    </section>
  );
}

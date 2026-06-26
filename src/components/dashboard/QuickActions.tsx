"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

const actions = [
  {
    id: "add-task",
    label: "Add Task",
    icon: "plus",
    color: "green" as const,
    href: "/tasks?action=create",
  },
  {
    id: "create-goal",
    label: "Create Goal",
    icon: "target",
    color: "blue" as const,
    href: "/goals?action=create",
  },
  {
    id: "create-note",
    label: "Create Note",
    icon: "file-text",
    color: "cyan" as const,
    href: "/notes?action=create",
  },
  {
    id: "start-voice",
    label: "Start Voice",
    icon: "mic",
    color: "orange" as const,
    href: "/voice?action=start",
  },
];

const colorMap = {
  green:
    "border-[#22C55E]/30 text-[#22C55E] hover:bg-[#22C55E]/10 hover:shadow-[0_0_15px_rgba(34,197,94,0.15)]",
  blue: "border-[#00BFFF]/30 text-[#00BFFF] hover:bg-[#00BFFF]/10 hover:shadow-[0_0_15px_rgba(0,191,255,0.15)]",
  cyan: "border-[#00E5FF]/30 text-[#00E5FF] hover:bg-[#00E5FF]/10 hover:shadow-[0_0_15px_rgba(0,229,255,0.15)]",
  orange:
    "border-[#F59E0B]/30 text-[#F59E0B] hover:bg-[#F59E0B]/10 hover:shadow-[0_0_15px_rgba(245,158,11,0.15)]",
};

export function QuickActions() {
  const router = useRouter();

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
      {actions.map((action, i) => (
        <motion.button
          key={action.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 + i * 0.08 }}
          whileHover={{ scale: 1.03, y: -2 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => router.push(action.href)}
          className={cn(
            "flex items-center justify-center gap-2 rounded-xl border bg-white/[0.02] px-3 py-3 text-xs font-medium transition-all sm:text-[13px]",
            colorMap[action.color]
          )}
        >
          <Icon name={action.icon} size={15} />
          <span className="truncate">{action.label}</span>
        </motion.button>
      ))}
    </div>
  );
}

"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import type { Toast } from "@/contexts/ToastContext";
import { cn } from "@/lib/utils";

type ToastContainerProps = {
  toasts: Toast[];
  onDismiss: (id: string) => void;
};

const typeStyles = {
  success: "border-[#22C55E]/30 bg-[#22C55E]/10 text-[#22C55E]",
  error: "border-red-500/30 bg-red-500/10 text-red-400",
  info: "border-[#00E5FF]/30 bg-[#00E5FF]/10 text-[#00E5FF]",
};

const typeIcons = {
  success: "check-circle",
  error: "x-circle",
  info: "zap",
};

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[200] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.95 }}
            className={cn(
              "pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur-xl",
              typeStyles[toast.type]
            )}
          >
            <Icon name={typeIcons[toast.type]} size={18} className="mt-0.5 shrink-0" />
            <p className="flex-1 text-sm font-medium text-slate-100">{toast.message}</p>
            <button
              onClick={() => onDismiss(toast.id)}
              className="shrink-0 rounded p-0.5 opacity-70 hover:opacity-100"
              aria-label="Dismiss"
            >
              <Icon name="x" size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

import { cn } from "@/lib/utils";

type BadgeProps = {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "danger" | "info";
  dot?: boolean;
  className?: string;
};

const variantStyles = {
  default: "border-white/10 bg-white/5 text-slate-300",
  success: "border-[#22C55E]/30 bg-[#22C55E]/10 text-[#22C55E]",
  warning: "border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#F59E0B]",
  danger: "border-red-500/30 bg-red-500/10 text-red-400",
  info: "border-[#00E5FF]/30 bg-[#00E5FF]/10 text-[#00E5FF]",
};

const dotColors = {
  default: "bg-slate-400",
  success: "bg-[#22C55E]",
  warning: "bg-[#F59E0B]",
  danger: "bg-red-500",
  info: "bg-[#00E5FF]",
};

export function Badge({ children, variant = "default", dot = false, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
        variantStyles[variant],
        className
      )}
    >
      {dot && (
        <span className={cn("h-1.5 w-1.5 rounded-full", dotColors[variant])} />
      )}
      {children}
    </span>
  );
}

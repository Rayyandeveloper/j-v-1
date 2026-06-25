export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#030712]">
      <div className="flex flex-col items-center gap-6">
        {/* Animated logo rings */}
        <div className="relative h-20 w-20">
          <div className="absolute inset-0 animate-spin-slow rounded-full border border-dashed border-[#00E5FF]/30" />
          <div className="absolute inset-2 animate-spin-reverse rounded-full border border-[#00E5FF]/20" />
          <div className="absolute inset-4 rounded-full bg-[#00E5FF]/10 shadow-[0_0_30px_rgba(0,229,255,0.3)]" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-3 w-3 rounded-full bg-[#00E5FF] animate-pulse" />
          </div>
        </div>

        <div className="text-center">
          <p className="text-sm font-bold tracking-[0.3em] text-[#00E5FF]">JARVIS OS</p>
          <p className="mt-2 text-xs text-slate-500">Initializing systems...</p>
        </div>

        {/* Loading bar */}
        <div className="h-1 w-48 overflow-hidden rounded-full bg-white/5">
          <div className="h-full w-1/2 animate-[shimmer_1.5s_infinite] rounded-full bg-gradient-to-r from-[#00BFFF] to-[#00E5FF]" />
        </div>
      </div>
    </div>
  );
}

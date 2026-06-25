export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#00E5FF]/20 border-t-[#00E5FF]" />
      <p className="mt-4 text-sm text-slate-500">{label}</p>
    </div>
  );
}

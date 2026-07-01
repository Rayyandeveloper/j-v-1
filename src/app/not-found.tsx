import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#030712] px-6 text-center text-slate-200">
      <h1 className="text-4xl font-semibold">Page not found</h1>
      <p className="mt-3 max-w-md text-sm text-slate-500">The module you requested is not available yet. Head back to the dashboard and continue from there.</p>
      <Link href="/" className="mt-6 rounded-xl border border-[#00E5FF]/20 bg-[#00E5FF]/10 px-4 py-2 text-sm text-[#00E5FF]">
        Return home
      </Link>
    </div>
  );
}

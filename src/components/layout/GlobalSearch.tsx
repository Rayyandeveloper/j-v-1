"use client";

import { useEffect, useMemo, useState } from "react";
import { useGoals } from "@/hooks/useGoals";
import { useNotes } from "@/hooks/useNotes";
import { useTasks } from "@/hooks/useTasks";
import { useRoadmaps } from "@/contexts/RoadmapsContext";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { searchWorkspace } from "@/lib/search";
import { Modal } from "@/components/ui/Modal";
import Link from "next/link";
import type { Project } from "@/types/project";

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { tasks } = useTasks();
  const { goals } = useGoals();
  const { notes } = useNotes();
  const { roadmaps } = useRoadmaps();
  const [projects] = useLocalStorage<Project[]>("jarvis-projects", []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const results = useMemo(() => searchWorkspace(query, tasks, goals, notes, roadmaps, projects), [query, tasks, goals, notes, roadmaps, projects]);

  return (
    <Modal open={open} onClose={() => setOpen(false)} title="Global search">
      <div className="space-y-3">
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search tasks, goals, notes, projects, and roadmaps"
          className="w-full rounded-xl border border-white/[0.08] bg-[#020617]/70 px-3 py-2 text-sm text-white"
        />
        <div className="space-y-2">
          {results.length === 0 ? (
            <p className="text-sm text-slate-500">No results yet. Try a different query.</p>
          ) : (
            results.map((result) => (
              <Link key={result.id} href={result.href} onClick={() => setOpen(false)} className="block rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">{result.title}</p>
                    <p className="text-xs text-slate-500">{result.description}</p>
                  </div>
                  <span className="rounded-full border border-[#00E5FF]/20 bg-[#00E5FF]/10 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-[#00E5FF]">{result.category}</span>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
}

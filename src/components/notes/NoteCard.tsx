"use client";

import { Icon } from "@/components/ui/Icon";
import { formatRelativeTime } from "@/lib/utils";
import type { Note } from "@/types/note";
import { cn } from "@/lib/utils";

type NoteCardProps = {
  note: Note;
  active?: boolean;
  onClick: (note: Note) => void;
};

export function NoteCard({ note, active, onClick }: NoteCardProps) {
  return (
    <button
      onClick={() => onClick(note)}
      className={cn(
        "w-full rounded-xl border p-4 text-left transition-all",
        active
          ? "border-[#00E5FF]/30 bg-[#00E5FF]/5 shadow-[0_0_15px_rgba(0,229,255,0.1)]"
          : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12] hover:bg-white/[0.04]"
      )}
    >
      <div className="flex items-start gap-3">
        <Icon name="file-text" size={16} className="mt-0.5 shrink-0 text-[#00E5FF]/60" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-white">{note.title}</h3>
          <p className="mt-1 line-clamp-2 text-xs text-slate-500">
            {note.content || "No content yet"}
          </p>
          <p className="mt-2 text-[10px] text-slate-600">
            {formatRelativeTime(note.updatedAt)}
          </p>
        </div>
      </div>
    </button>
  );
}

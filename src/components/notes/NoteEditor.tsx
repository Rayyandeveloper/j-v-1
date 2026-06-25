"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Icon } from "@/components/ui/Icon";
import { formatRelativeTime } from "@/lib/utils";
import type { Note } from "@/types/note";
import { cn } from "@/lib/utils";

type NoteEditorProps = {
  note: Note | null;
  onSave: (id: string, data: { title: string; content: string }) => void;
  onDelete: (id: string) => void;
  onCreate: (data: { title: string; content: string }) => void;
};

export function NoteEditor({ note, onSave, onDelete, onCreate }: NoteEditorProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isInitialMount = useRef(true);
  const isNew = !note;

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setSaveStatus("idle");
      isInitialMount.current = true;
    } else {
      setTitle("");
      setContent("");
      setSaveStatus("idle");
    }
  }, [note]);

  useEffect(() => {
    if (!note) return;

    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    setSaveStatus("saving");
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      onSave(note.id, { title, content });
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    }, 600);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [title, content, note, onSave]);

  const handleCreate = () => {
    if (!title.trim()) return;
    onCreate({ title: title.trim(), content });
    setTitle("");
    setContent("");
  };

  if (isNew) {
    return (
      <div className="glass-card flex h-full flex-col p-5">
        <h3 className="mb-4 text-sm font-semibold text-white">New Note</h3>
        <Input
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note title"
        />
        <Textarea
          label="Content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Start writing..."
          rows={12}
          className="mt-4 flex-1"
        />
        <Button onClick={handleCreate} className="mt-4" disabled={!title.trim()}>
          Create Note
        </Button>
      </div>
    );
  }

  return (
    <div className="glass-card flex h-full flex-col p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] text-slate-500">
            Updated {formatRelativeTime(note.updatedAt)}
          </p>
          <p
            className={cn(
              "text-[11px] font-medium",
              saveStatus === "saving" && "text-[#F59E0B]",
              saveStatus === "saved" && "text-[#22C55E]",
              saveStatus === "idle" && "text-transparent"
            )}
          >
            {saveStatus === "saving" ? "Saving..." : "Saved"}
          </p>
        </div>
        <Button
          variant="danger"
          size="sm"
          onClick={() => onDelete(note.id)}
        >
          <Icon name="trash" size={14} />
          Delete
        </Button>
      </div>

      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Note title"
        className="mb-4 text-base font-semibold"
      />
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Start writing..."
        rows={16}
        className="flex-1 min-h-[300px]"
      />
    </div>
  );
}

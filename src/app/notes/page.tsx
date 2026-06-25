"use client";

import { useMemo, useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ModuleLayout } from "@/components/layout/ModuleLayout";
import { NoteCard } from "@/components/notes/NoteCard";
import { NoteEditor } from "@/components/notes/NoteEditor";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { LoadingState } from "@/components/ui/LoadingState";
import { Icon } from "@/components/ui/Icon";
import { searchNotes, useNotes } from "@/hooks/useNotes";
import type { Note } from "@/types/note";

function NotesContent() {
  const searchParams = useSearchParams();
  const { notes, isLoaded, createNote, updateNote, deleteNote } = useNotes();

  const [search, setSearch] = useState("");
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (searchParams.get("action") === "create") {
      setSelectedNote(null);
      setIsCreating(true);
    }
  }, [searchParams]);

  const filteredNotes = useMemo(
    () => searchNotes(notes, search),
    [notes, search]
  );

  const handleCreate = (data: { title: string; content: string }) => {
    const note = createNote(data);
    if (note) {
      setSelectedNote(note);
      setIsCreating(false);
    }
  };

  const handleAutoSave = (id: string, data: { title: string; content: string }) => {
    updateNote(id, data, true);
    setSelectedNote((prev) =>
      prev?.id === id ? { ...prev, ...data, updatedAt: new Date().toISOString() } : prev
    );
  };

  const handleDelete = (id: string) => {
    deleteNote(id);
    setSelectedNote(null);
    setIsCreating(false);
  };

  const startCreating = () => {
    setSelectedNote(null);
    setIsCreating(true);
  };

  if (!isLoaded) {
    return <LoadingState label="Loading notes..." />;
  }

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Notes</h1>
          <p className="mt-1 text-sm text-slate-500">
            Capture ideas with auto-saving notes
          </p>
        </div>
        <Button onClick={startCreating}>
          <Icon name="plus" size={16} />
          New Note
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <div className="relative mb-4">
            <Icon
              name="search"
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes..."
              className="pl-10"
            />
          </div>

          {filteredNotes.length === 0 ? (
            <EmptyState
              icon="file-text"
              title={notes.length === 0 ? "No notes yet" : "No notes found"}
              description={
                notes.length === 0
                  ? "Create your first note to get started."
                  : "Try a different search term."
              }
              actionLabel={notes.length === 0 ? "New Note" : undefined}
              onAction={notes.length === 0 ? startCreating : undefined}
            />
          ) : (
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {filteredNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  active={selectedNote?.id === note.id}
                  onClick={(n) => {
                    setSelectedNote(n);
                    setIsCreating(false);
                  }}
                />
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-3">
          {isCreating || selectedNote ? (
            <NoteEditor
              note={isCreating ? null : selectedNote}
              onSave={handleAutoSave}
              onDelete={handleDelete}
              onCreate={handleCreate}
            />
          ) : (
            <div className="glass-card flex h-full min-h-[400px] flex-col items-center justify-center p-8 text-center">
              <Icon name="file-text" size={32} className="mb-3 text-slate-600" />
              <p className="text-sm text-slate-500">
                Select a note to edit or create a new one
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default function NotesPage() {
  return (
    <ModuleLayout>
      <Suspense fallback={<LoadingState label="Loading notes..." />}>
        <NotesContent />
      </Suspense>
    </ModuleLayout>
  );
}

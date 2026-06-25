"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { useToast } from "@/contexts/ToastContext";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { generateId } from "@/lib/id";
import { STORAGE_KEYS } from "@/lib/storage";
import type { CreateNoteInput, Note, UpdateNoteInput } from "@/types/note";

export function searchNotes(notes: Note[], query: string): Note[] {
  const q = query.trim().toLowerCase();
  if (!q) return notes;
  return notes.filter(
    (n) =>
      n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
  );
}

type NotesContextValue = {
  notes: Note[];
  isLoaded: boolean;
  stats: { total: number };
  createNote: (input: CreateNoteInput) => Note | null;
  updateNote: (id: string, input: UpdateNoteInput, silent?: boolean) => boolean;
  deleteNote: (id: string) => void;
};

const NotesContext = createContext<NotesContextValue | null>(null);

export function NotesProvider({ children }: { children: React.ReactNode }) {
  const [notes, setNotes, isLoaded] = useLocalStorage<Note[]>(STORAGE_KEYS.NOTES, []);
  const { success, error } = useToast();

  const createNote = useCallback(
    (input: CreateNoteInput) => {
      if (!input.title.trim()) {
        error("Note title is required");
        return null;
      }

      const note: Note = {
        id: generateId(),
        title: input.title.trim(),
        content: input.content?.trim() ?? "",
        updatedAt: new Date().toISOString(),
      };

      setNotes((prev) => [note, ...prev]);
      success("Note created successfully");
      return note;
    },
    [setNotes, success, error]
  );

  const updateNote = useCallback(
    (id: string, input: UpdateNoteInput, silent = false) => {
      let updated = false;

      setNotes((prev) =>
        prev.map((note) => {
          if (note.id !== id) return note;
          updated = true;
          return {
            ...note,
            ...input,
            title: input.title !== undefined ? input.title.trim() : note.title,
            content: input.content !== undefined ? input.content : note.content,
            updatedAt: new Date().toISOString(),
          };
        })
      );

      if (updated && !silent) success("Note saved");
      return updated;
    },
    [setNotes, success]
  );

  const deleteNote = useCallback(
    (id: string) => {
      setNotes((prev) => prev.filter((n) => n.id !== id));
      success("Note deleted");
    },
    [setNotes, success]
  );

  const stats = useMemo(() => ({ total: notes.length }), [notes]);

  const value = useMemo(
    () => ({
      notes,
      isLoaded,
      stats,
      createNote,
      updateNote,
      deleteNote,
    }),
    [notes, isLoaded, stats, createNote, updateNote, deleteNote]
  );

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}

export function useNotes() {
  const ctx = useContext(NotesContext);
  if (!ctx) throw new Error("useNotes must be used within NotesProvider");
  return ctx;
}

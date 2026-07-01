"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseErrorMessage, subscribeToTable } from "@/lib/supabase/realtime";
import {
  createNote as createNoteRepo,
  deleteNote as deleteNoteRepo,
  fetchNotes,
  updateNote as updateNoteRepo,
} from "@/repositories/notes.repository";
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
  refreshNotes: () => Promise<void>;
};

const NotesContext = createContext<NotesContextValue | null>(null);

export function NotesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const { success, error: toastError } = useToast();

  const refreshNotes = useCallback(async () => {
    if (!user) {
      setNotes([]);
      setIsLoaded(true);
      return;
    }

    const { notes: nextNotes, error } = await fetchNotes(supabase, user.id);
    if (error) {
      toastError(getSupabaseErrorMessage(error, "Failed to load notes"));
    } else {
      setNotes(nextNotes);
    }
    setIsLoaded(true);
  }, [supabase, toastError, user]);

  useEffect(() => {
    setIsLoaded(false);
    void refreshNotes();
  }, [refreshNotes]);

  useEffect(() => {
    if (!user) return;

    const channel = subscribeToTable(supabase, "notes", user.id, () => {
      void refreshNotes();
    });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase, user, refreshNotes]);

  const createNote = useCallback(
    (input: CreateNoteInput) => {
      if (!user) {
        toastError("You must be signed in to create notes");
        return null;
      }

      if (!input.title.trim()) {
        toastError("Note title is required");
        return null;
      }

      void (async () => {
        const { error } = await createNoteRepo(supabase, user.id, {
          title: input.title.trim(),
          content: input.content?.trim() ?? "",
        });

        if (error) {
          toastError(getSupabaseErrorMessage(error, "Failed to create note"));
          return;
        }

        success("Note created successfully");
        await refreshNotes();
      })();

      return null;
    },
    [refreshNotes, success, supabase, toastError, user]
  );

  const updateNote = useCallback(
    (id: string, input: UpdateNoteInput, silent = false) => {
      if (!user) return false;

      void (async () => {
        const { error } = await updateNoteRepo(supabase, id, {
          title: input.title?.trim(),
          content: input.content,
        });

        if (error) {
          toastError(getSupabaseErrorMessage(error, "Failed to save note"));
          return;
        }

        if (!silent) success("Note saved");
        await refreshNotes();
      })();

      return true;
    },
    [refreshNotes, success, supabase, toastError, user]
  );

  const deleteNote = useCallback(
    (id: string) => {
      if (!user) return;

      void (async () => {
        const { error } = await deleteNoteRepo(supabase, id);
        if (error) {
          toastError(getSupabaseErrorMessage(error, "Failed to delete note"));
          return;
        }
        success("Note deleted");
        await refreshNotes();
      })();
    },
    [refreshNotes, success, supabase, toastError, user]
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
      refreshNotes,
    }),
    [notes, isLoaded, stats, createNote, updateNote, deleteNote, refreshNotes]
  );

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}

export function useNotes() {
  const ctx = useContext(NotesContext);
  if (!ctx) throw new Error("useNotes must be used within NotesProvider");
  return ctx;
}

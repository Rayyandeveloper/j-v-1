import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { readStorage, STORAGE_KEYS, writeStorage } from "@/lib/storage";
import { toGoalInsert, toNoteInsert, toTaskInsert } from "@/lib/supabase/mappers";
import type { Goal } from "@/types/goal";
import type { Note } from "@/types/note";
import type { Task } from "@/types/task";

export const MIGRATION_FLAG_KEY = "jarvis_cloud_migrated";

export type LocalMigrationPayload = {
  tasks: Task[];
  goals: Goal[];
  notes: Note[];
};

export function getLocalMigrationPayload(): LocalMigrationPayload {
  return {
    tasks: readStorage<Task[]>(STORAGE_KEYS.TASKS, []),
    goals: readStorage<Goal[]>(STORAGE_KEYS.GOALS, []),
    notes: readStorage<Note[]>(STORAGE_KEYS.NOTES, []),
  };
}

export function hasLocalDataToMigrate(): boolean {
  if (typeof window === "undefined") return false;
  if (readStorage<boolean>(MIGRATION_FLAG_KEY, false)) return false;

  const { tasks, goals, notes } = getLocalMigrationPayload();
  return tasks.length > 0 || goals.length > 0 || notes.length > 0;
}

export function markMigrationComplete(): void {
  writeStorage(MIGRATION_FLAG_KEY, true);
  writeStorage(STORAGE_KEYS.TASKS, []);
  writeStorage(STORAGE_KEYS.GOALS, []);
  writeStorage(STORAGE_KEYS.NOTES, []);
}

export async function migrateLocalDataToSupabase(
  client: SupabaseClient<Database>,
  userId: string
): Promise<{ migrated: number; error: string | null }> {
  const { tasks, goals, notes } = getLocalMigrationPayload();
  let migrated = 0;

  if (tasks.length) {
    const rows = tasks.map((task) => ({
      ...toTaskInsert(userId, {
        title: task.title,
        description: task.description,
        priority: task.priority,
        dueDate: task.dueDate,
        completed: task.completed,
      }),
      completed: task.completed,
    }));

    const { error } = await client.from("tasks").insert(rows);
    if (error) return { migrated, error: error.message };
    migrated += tasks.length;
  }

  if (goals.length) {
    const rows = goals.map((goal) =>
      toGoalInsert(userId, {
        title: goal.title,
        description: goal.description,
        progress: goal.progress,
        deadline: goal.deadline,
        status: goal.status,
        category: goal.category,
      })
    );

    const { error } = await client.from("goals").insert(rows);
    if (error) return { migrated, error: error.message };
    migrated += goals.length;
  }

  if (notes.length) {
    const rows = notes.map((note) => ({
      ...toNoteInsert(userId, { title: note.title, content: note.content }),
      updated_at: note.updatedAt,
    }));

    const { error } = await client.from("notes").insert(rows);
    if (error) return { migrated, error: error.message };
    migrated += notes.length;
  }

  markMigrationComplete();
  return { migrated, error: null };
}

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { mapNoteRow, toNoteInsert } from "@/lib/supabase/mappers";
import type { CreateNoteInput, Note, UpdateNoteInput } from "@/types/note";

type Client = SupabaseClient<Database>;

export async function fetchNotes(client: Client, userId: string) {
  const { data, error } = await client
    .from("notes")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) return { notes: [] as Note[], error };
  return { notes: data.map(mapNoteRow), error: null };
}

export async function createNote(
  client: Client,
  userId: string,
  input: CreateNoteInput
) {
  const { data, error } = await client
    .from("notes")
    .insert(toNoteInsert(userId, input))
    .select("*")
    .single();

  if (error) return { note: null as Note | null, error };
  return { note: mapNoteRow(data), error: null };
}

export async function updateNote(
  client: Client,
  id: string,
  input: UpdateNoteInput
) {
  const { data, error } = await client
    .from("notes")
    .update({
      title: input.title,
      content: input.content,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) return { note: null as Note | null, error };
  return { note: mapNoteRow(data), error: null };
}

export async function deleteNote(client: Client, id: string) {
  const { error } = await client.from("notes").delete().eq("id", id);
  return { error };
}

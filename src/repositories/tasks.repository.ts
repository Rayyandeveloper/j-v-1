import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { mapTaskRow, toTaskInsert } from "@/lib/supabase/mappers";
import type { CreateTaskInput, Task, UpdateTaskInput } from "@/types/task";

type Client = SupabaseClient<Database>;

export async function fetchTasks(client: Client, userId: string) {
  const { data, error } = await client
    .from("tasks")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) return { tasks: [] as Task[], error };
  return { tasks: data.map(mapTaskRow), error: null };
}

export async function createTask(
  client: Client,
  userId: string,
  input: CreateTaskInput
) {
  const { data, error } = await client
    .from("tasks")
    .insert(toTaskInsert(userId, input))
    .select("*")
    .single();

  if (error) return { task: null as Task | null, error };
  return { task: mapTaskRow(data), error: null };
}

export async function updateTask(
  client: Client,
  id: string,
  input: UpdateTaskInput
) {
  const { data, error } = await client
    .from("tasks")
    .update({
      title: input.title,
      description: input.description,
      priority: input.priority,
      due_date: input.dueDate,
      completed: input.completed,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) return { task: null as Task | null, error };
  return { task: mapTaskRow(data), error: null };
}

export async function deleteTask(client: Client, id: string) {
  const { error } = await client.from("tasks").delete().eq("id", id);
  return { error };
}

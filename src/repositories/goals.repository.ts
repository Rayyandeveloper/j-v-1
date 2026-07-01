import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { mapGoalRow, toGoalInsert } from "@/lib/supabase/mappers";
import type { CreateGoalInput, Goal, UpdateGoalInput } from "@/types/goal";

type Client = SupabaseClient<Database>;

export async function fetchGoals(client: Client, userId: string) {
  const { data, error } = await client
    .from("goals")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) return { goals: [] as Goal[], error };
  return { goals: data.map(mapGoalRow), error: null };
}

export async function createGoal(
  client: Client,
  userId: string,
  input: CreateGoalInput
) {
  const { data, error } = await client
    .from("goals")
    .insert(toGoalInsert(userId, input))
    .select("*")
    .single();

  if (error) return { goal: null as Goal | null, error };
  return { goal: mapGoalRow(data), error: null };
}

export async function updateGoal(
  client: Client,
  id: string,
  input: UpdateGoalInput
) {
  const { data, error } = await client
    .from("goals")
    .update({
      title: input.title,
      description: input.description,
      progress: input.progress,
      deadline: input.deadline,
      status: input.status,
      category: input.category,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) return { goal: null as Goal | null, error };
  return { goal: mapGoalRow(data), error: null };
}

export async function deleteGoal(client: Client, id: string) {
  const { error } = await client.from("goals").delete().eq("id", id);
  return { error };
}

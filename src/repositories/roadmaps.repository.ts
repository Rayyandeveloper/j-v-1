import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { mapRoadmapRow } from "@/lib/supabase/mappers";
import type { CreateRoadmapInput, Roadmap } from "@/types/roadmap";

type Client = SupabaseClient<Database>;

export async function fetchRoadmaps(client: Client, userId: string) {
  const { data, error } = await client
    .from("roadmaps")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) return { roadmaps: [] as Roadmap[], error };
  return { roadmaps: data.map(mapRoadmapRow), error: null };
}

export async function createRoadmap(
  client: Client,
  userId: string,
  input: CreateRoadmapInput
) {
  const { data, error } = await client
    .from("roadmaps")
    .insert({
      user_id: userId,
      title: input.title,
      content: input.content,
    })
    .select("*")
    .single();

  if (error) return { roadmap: null as Roadmap | null, error };
  return { roadmap: mapRoadmapRow(data), error: null };
}

export async function deleteRoadmap(client: Client, id: string) {
  const { error } = await client.from("roadmaps").delete().eq("id", id);
  return { error };
}

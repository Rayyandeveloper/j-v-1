import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { mapProfileRow } from "@/lib/supabase/mappers";
import type { Profile, UpdateProfileInput } from "@/types/profile";

type Client = SupabaseClient<Database>;

export async function fetchProfile(client: Client, userId: string) {
  const { data, error } = await client
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) return { profile: null as Profile | null, error };
  return { profile: mapProfileRow(data), error: null };
}

export async function updateProfile(
  client: Client,
  userId: string,
  input: UpdateProfileInput
) {
  const { data, error } = await client
    .from("profiles")
    .update({
      full_name: input.fullName,
      avatar_url: input.avatarUrl,
    })
    .eq("id", userId)
    .select("*")
    .single();

  if (error) return { profile: null as Profile | null, error };
  return { profile: mapProfileRow(data), error: null };
}

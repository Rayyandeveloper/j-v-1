import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { mapChatRow } from "@/lib/supabase/mappers";
import type { ChatMessage } from "@/types/ai";

type Client = SupabaseClient<Database>;

export async function fetchChatMessages(client: Client, userId: string) {
  const { data, error } = await client
    .from("chat_history")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) return { messages: [] as ChatMessage[], error };
  return { messages: data.map(mapChatRow), error: null };
}

export async function insertChatMessage(
  client: Client,
  userId: string,
  message: Pick<ChatMessage, "role" | "content">
) {
  const { data, error } = await client
    .from("chat_history")
    .insert({
      user_id: userId,
      role: message.role,
      content: message.content,
    })
    .select("*")
    .single();

  if (error) return { message: null as ChatMessage | null, error };
  return { message: mapChatRow(data), error: null };
}

export async function updateChatMessage(
  client: Client,
  id: string,
  content: string
) {
  const { data, error } = await client
    .from("chat_history")
    .update({ content })
    .eq("id", id)
    .select("*")
    .single();

  if (error) return { message: null as ChatMessage | null, error };
  return { message: mapChatRow(data), error: null };
}

export async function deleteChatHistory(client: Client, userId: string) {
  const { error } = await client.from("chat_history").delete().eq("user_id", userId);
  return { error };
}

export async function deleteChatMessage(client: Client, id: string) {
  const { error } = await client.from("chat_history").delete().eq("id", id);
  return { error };
}

import type { SupabaseClient } from "@supabase/supabase-js";
import type { RealtimeChannel } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

type TableName = "tasks" | "goals" | "notes" | "chat_history" | "roadmaps";

export function subscribeToTable(
  client: SupabaseClient<Database>,
  table: TableName,
  userId: string,
  onChange: () => void
): RealtimeChannel {
  const channelName = `${table}:${userId}:${Date.now()}:${Math.random().toString(36).slice(2)}`;
  const channel = client.channel(channelName);

  channel.on(
    "postgres_changes",
    {
      event: "*",
      schema: "public",
      table,
      filter: `user_id=eq.${userId}`,
    },
    () => onChange()
  );

  void channel.subscribe();
  return channel;
}

export function getSupabaseErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object" && "message" in error) {
    const message = String((error as { message: string }).message);
    if (message.toLowerCase().includes("jwt")) {
      return "Your session expired. Please sign in again.";
    }
    return message;
  }
  return fallback;
}

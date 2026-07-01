import type { Tables } from "@/lib/supabase/database.types";
import type { Goal, GoalCategory, GoalStatus } from "@/types/goal";
import type { Note } from "@/types/note";
import type { Task, TaskPriority } from "@/types/task";
import type { ChatMessage } from "@/types/ai";
import type { Profile } from "@/types/profile";
import type { Roadmap } from "@/types/roadmap";

export function mapTaskRow(row: Tables<"tasks">): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    priority: row.priority as TaskPriority,
    dueDate: row.due_date ?? new Date().toISOString().split("T")[0],
    completed: row.completed,
    createdAt: row.created_at,
  };
}

export function mapGoalRow(row: Tables<"goals">): Goal {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    progress: row.progress,
    deadline: row.deadline ?? new Date().toISOString().split("T")[0],
    status: row.status as GoalStatus,
    category: row.category as GoalCategory,
    createdAt: row.created_at,
  };
}

export function mapNoteRow(row: Tables<"notes">): Note {
  return {
    id: row.id,
    title: row.title ?? "",
    content: row.content ?? "",
    updatedAt: row.updated_at,
  };
}

export function mapChatRow(row: Tables<"chat_history">): ChatMessage {
  return {
    id: row.id,
    role: row.role as ChatMessage["role"],
    content: row.content,
    createdAt: row.created_at,
  };
}

export function mapRoadmapRow(row: Tables<"roadmaps">): Roadmap {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    createdAt: row.created_at,
  };
}

export function mapProfileRow(row: Tables<"profiles">): Profile {
  return {
    id: row.id,
    email: row.email ?? "",
    fullName: row.full_name ?? "",
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
  };
}

export function toTaskInsert(
  userId: string,
  input: {
    title: string;
    description?: string;
    priority: TaskPriority;
    dueDate: string;
    completed?: boolean;
  }
) {
  return {
    user_id: userId,
    title: input.title,
    description: input.description ?? "",
    priority: input.priority,
    due_date: input.dueDate,
    completed: input.completed ?? false,
  };
}

export function toGoalInsert(
  userId: string,
  input: {
    title: string;
    description?: string;
    progress?: number;
    deadline: string;
    status?: GoalStatus;
    category: GoalCategory;
  }
) {
  return {
    user_id: userId,
    title: input.title,
    description: input.description ?? "",
    progress: input.progress ?? 0,
    deadline: input.deadline,
    status: input.status ?? "not-started",
    category: input.category,
  };
}

export function toNoteInsert(
  userId: string,
  input: { title: string; content?: string }
) {
  return {
    user_id: userId,
    title: input.title,
    content: input.content ?? "",
    updated_at: new Date().toISOString(),
  };
}

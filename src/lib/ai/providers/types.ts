import type { AIProviderName, ChatMessage } from "@/types/ai";

export type ChatGenerateParams = {
  messages: Pick<ChatMessage, "role" | "content">[];
  systemPrompt?: string;
};

export type PlannerGenerateParams = {
  prompt: string;
};

export interface AIProviderAdapter {
  readonly name: AIProviderName;
  generateChat(params: ChatGenerateParams): Promise<string>;
  streamChat(params: ChatGenerateParams): AsyncGenerator<string, void, unknown>;
  generatePlanner(params: PlannerGenerateParams): Promise<string>;
}
